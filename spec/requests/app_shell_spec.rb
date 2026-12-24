require 'rails_helper'
require 'support/features_helper'

describe 'App shell' do

  let(:user) { create(:user) }

  before(:each) do
    create(:label)
  end

  it 'serves the shell for admin pages' do
    get '/films', params: { as: user.id }
    expect(response).to have_http_status(200)
    expect(response.body).to include('<div id="app"></div>')
  end

  it 'responds 404 for a missing record' do
    get '/films/999', params: { as: user.id }
    expect(response).to have_http_status(404)
    expect(response.body).to include('data-record-missing="true"')
  end

  it 'responds 404 for an unknown page' do
    get '/no_such_page', params: { as: user.id }
    expect(response).to have_http_status(404)
  end

  it 'ignores a model name in the query string' do
    get '/settings', params: { as: user.id, model: 'Kernel', id: '1' }
    expect(response).to have_http_status(200)
  end

  it 'renders the DVD email HTML' do
    create(:film, title: 'Some Film')
    create_dvd_types
    dvd = create(:dvd)
    get "/api/dvds/#{dvd.id}/email", params: { as: user.id }
    expect(response).to have_http_status(200)
    expect(response.media_type).to eq 'text/html'
    expect(response.body).to include('<table')
  end

end
