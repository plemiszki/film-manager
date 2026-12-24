require 'rails_helper'

describe 'Sidekiq dashboard' do

  it 'sends signed-out visitors to the sign-in page' do
    get '/sidekiq'
    expect(response).to have_http_status(302)
    expect(response).to redirect_to('/sign_in')
  end

  it 'shows the dashboard to super admins' do
    user = create(:user)
    get '/sidekiq', params: { as: user.id }
    expect(response).to have_http_status(200)
    expect(response.body).to include('Sidekiq')
  end

  it 'hides the dashboard from other signed-in users' do
    user = create(:normal_user)
    get '/sidekiq', params: { as: user.id }
    expect(response).to have_http_status(404)
  end

end
