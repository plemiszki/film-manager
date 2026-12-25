require 'rails_helper'

describe 'films API index' do

  let(:user) { create(:user) }

  before do
    create(:label)
    ['banana Split', 'Apple Pie', 'Cherry Tart', 'apple Crumble', '100% Juice'].each do |title|
      Film.create!(title: title, label_id: 1, year: 2002, length: 90, film_type: 'Feature')
    end
    Film.create!(title: 'Apple Short', label_id: 1, year: 2002, length: 5, film_type: 'Short')
  end

  def index(params)
    get '/api/films', params: params.merge(as: user.id)
    expect(response).to have_http_status(200)
    JSON.parse(response.body)
  end

  def titles(body)
    body['films'].map { |film| film['title'] }
  end

  it 'returns every film of the type, sorted by title ignoring case, without a page param' do
    body = index(film_type: 'Feature')
    expect(titles(body)).to eq ['100% Juice', 'apple Crumble', 'Apple Pie', 'banana Split', 'Cherry Tart']
    expect(body).not_to have_key('pagination')
  end

  it 'searches titles, ignoring case' do
    expect(titles(index(film_type: 'Feature', search: 'APPLE'))).to eq ['apple Crumble', 'Apple Pie']
    expect(titles(index(film_type: 'all', search: 'apple'))).to eq ['apple Crumble', 'Apple Pie', 'Apple Short']
  end

  it 'treats % and _ in the search as plain text' do
    expect(titles(index(film_type: 'Feature', search: '%'))).to eq ['100% Juice']
  end

  it 'pages the results' do
    body = index(film_type: 'Feature', page: 2, per_page: 2)
    expect(titles(body)).to eq ['Apple Pie', 'banana Split']
    expect(body['pagination']).to eq('page' => 2, 'pageCount' => 3, 'perPage' => 2, 'totalCount' => 5)
  end

  it 'pages 15 at a time by default' do
    11.times { |i| Film.create!(title: "Extra #{i}", label_id: 1, year: 2002, length: 90, film_type: 'Feature') }
    body = index(film_type: 'Feature', page: 1)
    expect(body['films'].length).to eq 15
    expect(body['pagination']).to include('pageCount' => 2, 'perPage' => 15, 'totalCount' => 16)
  end

  it 'pages the search results, and keeps the page in range' do
    body = index(film_type: 'Feature', search: 'apple', page: 9, per_page: 1)
    expect(titles(body)).to eq ['Apple Pie']
    expect(body['pagination']).to include('page' => 2, 'pageCount' => 2, 'totalCount' => 2)
  end

  it 'returns one empty page when nothing matches' do
    body = index(film_type: 'Feature', search: 'zzz', page: 1)
    expect(body['films']).to eq []
    expect(body['pagination']).to include('page' => 1, 'pageCount' => 1, 'totalCount' => 0)
  end

  describe 'sorting' do
    before do
      { 'Apple Pie' => '2030-01-01', 'banana Split' => '2025-06-01', 'Cherry Tart' => '2030-01-01', 'apple Crumble' => '2027-03-15' }.each do |title, date|
        Film.find_by(title: title).update!(end_date: date)
      end
      # '100% Juice' has no end date
    end

    it 'sorts by title in reverse' do
      expect(titles(index(film_type: 'Feature', order_dir: 'desc'))).to eq ['Cherry Tart', 'banana Split', 'Apple Pie', 'apple Crumble', '100% Juice']
    end

    it 'sorts by end date, with ties by title and films without one last' do
      expect(titles(index(film_type: 'Feature', order_by: 'end_date'))).to eq ['banana Split', 'apple Crumble', 'Apple Pie', 'Cherry Tart', '100% Juice']
    end

    it 'sorts by end date in reverse, still with films without one last' do
      expect(titles(index(film_type: 'Feature', order_by: 'end_date', order_dir: 'desc'))).to eq ['Apple Pie', 'Cherry Tart', 'apple Crumble', 'banana Split', '100% Juice']
    end

    it 'sorts before paging' do
      body = index(film_type: 'Feature', order_by: 'end_date', page: 1, per_page: 2)
      expect(titles(body)).to eq ['banana Split', 'apple Crumble']
    end

    it 'sorts by title for a column it does not allow' do
      expect(titles(index(film_type: 'Feature', order_by: 'id; DROP TABLE films'))).to eq ['100% Juice', 'apple Crumble', 'Apple Pie', 'banana Split', 'Cherry Tart']
    end
  end

  describe 'filtering by alternates' do
    before do
      french = Language.create!(name: 'French')
      spanish = Language.create!(name: 'Spanish')
      pie, tart, split = ['Apple Pie', 'Cherry Tart', 'banana Split'].map { |title| Film.find_by(title: title) }
      AlternateLength.create!(film: pie, length: '60')
      AlternateLength.create!(film: pie, length: '52')
      AlternateLength.create!(film: tart, length: '60')
      AlternateAudio.create!(film: pie, language: french)
      AlternateAudio.create!(film: split, language: french)
      AlternateSub.create!(film: tart, language: spanish)
      AlternateSub.create!(film: split, language: spanish)
      AlternateSub.create!(film: split, language: french)
    end

    it 'returns films with every one of the given lengths' do
      expect(titles(index(film_type: 'Feature', alternate_lengths: ['60']))).to eq ['Apple Pie', 'Cherry Tart']
      expect(titles(index(film_type: 'Feature', alternate_lengths: ['60', '52']))).to eq ['Apple Pie']
    end

    it 'returns films with every one of the given audio tracks and subtitles' do
      expect(titles(index(film_type: 'Feature', alternate_audios: ['French']))).to eq ['Apple Pie', 'banana Split']
      expect(titles(index(film_type: 'Feature', alternate_subs: ['Spanish', 'French']))).to eq ['banana Split']
    end

    it 'combines the lists, and the search' do
      expect(titles(index(film_type: 'Feature', alternate_audios: ['French'], alternate_subs: ['Spanish']))).to eq ['banana Split']
      expect(titles(index(film_type: 'Feature', alternate_lengths: ['60'], search: 'cherry'))).to eq ['Cherry Tart']
      expect(titles(index(film_type: 'Feature', alternate_lengths: ['52'], search: 'cherry'))).to eq []
    end

    it 'counts only the filtered films when paging' do
      body = index(film_type: 'Feature', alternate_lengths: ['60'], page: 1, per_page: 1)
      expect(titles(body)).to eq ['Apple Pie']
      expect(body['pagination']).to include('pageCount' => 2, 'totalCount' => 2)
    end

    it 'still lists every alternate in the response, for the filter' do
      body = index(film_type: 'Feature', alternate_lengths: ['52'])
      expect(body['alternateLengths']).to match_array ['60', '52']
      expect(body['alternateSubs']).to match_array ['Spanish', 'French']
    end
  end

  describe 'export' do
    around do |example|
      # the test environment checks CSRF tokens, which a request spec doesn't have
      ActionController::Base.allow_forgery_protection = false
      example.run
    ensure
      ActionController::Base.allow_forgery_protection = true
    end

    # the film ids the export job was given
    def export(params)
      # Clearance's BackDoor reads `as` from the query string only
      post "/api/films/export?as=#{user.id}", params: params, as: :json
      expect(response).to have_http_status(200)
      ids = ExportFilms.jobs.last['args'][0]
      expect(JSON.parse(response.body)['job']['totalValue']).to eq ids.length
      Film.where(id: ids).order(:title).pluck(:title)
    end

    it 'exports every film of the type when given no search or filter' do
      expect(export(film_type: 'Feature')).to match_array ['100% Juice', 'apple Crumble', 'Apple Pie', 'banana Split', 'Cherry Tart']
    end

    it 'exports the films matching the search and filter, on every page' do
      Film.find_by(title: 'Apple Pie').alternate_lengths.create!(length: '60')
      Film.find_by(title: 'apple Crumble').alternate_lengths.create!(length: '60')
      Film.find_by(title: 'Cherry Tart').alternate_lengths.create!(length: '60')
      expect(export(film_type: 'Feature', search: 'apple', alternate_lengths: ['60'])).to match_array ['apple Crumble', 'Apple Pie']
      expect(export(film_type: 'Feature', search: 'zzz')).to eq []
    end
  end

end
