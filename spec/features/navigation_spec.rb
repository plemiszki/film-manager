require 'rails_helper'
require 'support/features_helper'

# The React Router shell: one page load, then client-side navigation.
describe 'navigation', type: :feature do

  before(:each) do
    create(:label)
  end

  it 'navigates from the sidebar without reloading the page' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    page.execute_script('window.__noReload = true')
    within('#admin-sidebar') { click_link 'Bookings' }
    expect(page).to have_current_path('/bookings')
    expect(page).to have_selector('#bookings-index')
    wait_for_spinner
    expect(page.evaluate_script('window.__noReload')).to be true
    expect(page).to have_selector('#admin-sidebar a.highlight', text: 'Bookings')
    expect(page).to have_no_selector('#admin-sidebar a.highlight', text: 'Films')
  end

  it 'shows the record again after going back to a details page' do
    create(:licensor, name: 'First Licensor')
    visit licensor_path(1, as: $admin_user)
    expect(page).to have_field(with: 'First Licensor')
    wait_for_spinner
    within('#admin-sidebar') { click_link 'Licensors' }
    expect(page).to have_selector('#licensors-index')
    wait_for_spinner
    page.go_back
    expect(page).to have_current_path('/licensors/1', ignore_query: true)
    expect(page).to have_field(with: 'First Licensor')
    wait_for_spinner
  end

  it 'shows a not found message for a missing record' do
    visit film_path(999, as: $admin_user)
    expect(page).to have_content 'Film not found.'
    expect(page).to have_selector('#admin-sidebar')
  end

  it 'shows a not found page for an unknown URL' do
    visit '/no_such_page?as=' + $admin_user.id.to_s
    expect(page).to have_content 'Page not found.'
  end

  it 'shows the GL codes to super admins' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    within('#admin-sidebar') { click_link 'GL Codes' }
    expect(page).to have_current_path('/royalty_reports/codes')
    expect(page).to have_content '30100 → Theatrical'
    expect(page).to have_content '40011 → Other Internet'
  end

  it 'redirects other users away from the royalty pages' do
    user = create(:normal_user)
    visit '/royalty_reports/codes?as=' + user.id.to_s
    expect(page).to have_current_path('/')
    expect(page).to have_selector('#films-index')
    expect(page).to have_no_link 'GL Codes'
    wait_for_spinner
  end

  it 'shows the server-rendered convert page inside the layout' do
    visit '/convert?as=' + $admin_user.id.to_s
    expect(page).to have_selector('#admin-sidebar')
    expect(page).to have_content 'Please upload a spreadsheet'
    expect(page).to have_selector('#admin-sidebar a.highlight', text: 'Convert Digital Sales')
  end

  it 'shows the back link on a details page' do
    create(:film, title: 'Some Film')
    create_dvd_types
    dvd = create(:dvd)
    visit dvd_path(dvd, as: $admin_user)
    wait_for_spinner
    expect(page).to have_link('Back to Film', href: '/films/1?tab=DVDs')
  end

  it 'shows the public calendar when signed out' do
    visit calendar_path
    expect(page).to have_content(Date.today.year)
    expect(page).to have_no_selector('#admin-sidebar')
  end

end
