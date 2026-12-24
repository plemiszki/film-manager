require 'rails_helper'

# Search pages sort only by the columns they offer (SORTABLE_COLUMNS in each API
# controller, see the SearchIndex concern); anything else falls back to the default.
describe 'Search index sorting' do

  let(:user) { create(:user) }

  before(:each) do
    create(:venue, label: 'Bravo', venue_type: 'Theater', sage_id: 'B')
    create(:venue, label: 'Alpha', venue_type: 'Non-Theatrical', sage_id: 'A')
    create(:venue, label: 'Charlie', venue_type: 'Festival', sage_id: 'C')
  end

  def venue_labels(params)
    get '/api/venues', params: params.merge(as: user.id)
    expect(response).to have_http_status(200)
    JSON.parse(response.body)['venues'].map { |venue| venue['label'] }
  end

  it 'sorts by an offered column' do
    expect(venue_labels(order_by: 'label', order_dir: 'desc')).to eq %w[Charlie Bravo Alpha]
    expect(venue_labels(order_by: 'venue_type', order_dir: 'asc')).to eq %w[Charlie Alpha Bravo]
  end

  it 'falls back to the default column for a column the page does not offer' do
    expect(venue_labels(order_by: 'sage_id', order_dir: 'desc')).to eq %w[Charlie Bravo Alpha]
    expect(venue_labels(order_by: 'no_such_column')).to eq %w[Alpha Bravo Charlie]
    expect(venue_labels(order_by: 'label; drop table venues')).to eq %w[Alpha Bravo Charlie]
  end

  it 'falls back to the default column when no sort is given' do
    expect(venue_labels({})).to eq %w[Alpha Bravo Charlie]
  end

  it 'sorts ascending unless the direction is desc' do
    expect(venue_labels(order_by: 'label', order_dir: 'sideways')).to eq %w[Alpha Bravo Charlie]
  end

  it 'exports DVD returns sorted by customer' do
    create(:dvd_customer)
    create(:return)
    get '/api/returns/export', params: { as: user.id, order_by: 'dvd_customers.name', order_dir: 'asc' }
    expect(response).to have_http_status(200)
    expect(Job.last.total_value).to eq 1
  end

end
