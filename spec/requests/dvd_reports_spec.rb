require 'rails_helper'

describe 'DVD reports' do

  let(:user) { create(:user) }

  it 'loads with no DVD customers' do
    get '/api/dvd_reports', params: { year: Date.today.year, as: user.id }
    expect(response).to have_http_status(200)
    total_row = JSON.parse(response.body)['customersReport'].last
    expect(total_row['name']).to eq 'TOTAL'
    expect(total_row['total']).to eq '$0.00'
    expect(total_row['jan']).to eq '$0.00'
  end

end
