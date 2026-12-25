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
    expect(page).to have_no_selector('#admin-sidebar a.highlight', text: 'Feature Films')
  end

  it "doesn't keep the DVD reports page's narrower padding on the next page" do
    create_dvd_types
    create(:film)
    create(:dvd, pre_book_date: Date.today, retail_date: Date.today)
    create(:dvd_customer, name: 'AEC', include_in_title_report: true, per_unit: nil, discount: 0.6, nickname: 'aec')
    padding = "getComputedStyle(document.getElementById('admin-right-column-content')).padding"
    visit dvd_reports_path(as: $admin_user)
    expect(page).to have_selector('#dvd-reports')
    expect(page.evaluate_script(padding)).to eq '30px 20px'
    wait_for_spinner
    within('#admin-sidebar') { click_link 'Bookers' }
    expect(page).to have_selector('#bookers-index')
    expect(page.evaluate_script(padding)).to eq '20px 40px 40px'
    wait_for_spinner
  end

  it 'highlights Feature Films at the root URL' do
    visit root_path(as: $admin_user)
    expect(page).to have_selector('#films-index')
    expect(page).to have_selector('#admin-sidebar a.highlight', text: 'Feature Films')
    wait_for_spinner
  end

  it 'condenses and expands the menu, and remembers it' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    find('button[title="Condense menu"]').click
    expect(page).to have_no_link('Bookings')
    expect(page).to have_no_selector('#admin-sidebar-user')
    expect(page).to have_selector('button[title="Expand menu"]')
    visit bookers_path
    wait_for_spinner
    expect(page).to have_no_link('Bookings')
    find('button[title="Expand menu"]').click
    expect(page).to have_link('Bookings')
    expect(page).to have_selector('#admin-sidebar-user')
  end

  it 'shows the signed-in user at the bottom of the sidebar' do
    visit films_path(as: $admin_user)
    expect(page).to have_selector('#admin-sidebar-user', text: $admin_user.name)
    wait_for_spinner
  end

  it 'logs out from the icon in the user box' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    find('#admin-sidebar-user button[title="Log out"]').click
    expect(page).to have_current_path('/sign_in')
    visit films_path
    expect(page).to have_content 'Please sign in to continue.'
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
