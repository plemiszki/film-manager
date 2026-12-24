require 'rails_helper'
require 'support/features_helper'

describe 'auto_renew', type: :feature do

  before(:each) do
    create(:label)
    create(:licensor)
    @film = create(:film,
      title: 'Test 1',
      licensor_id: 1,
      auto_renew: true,
      end_date: Date.today - 90.days,
      auto_renew_days_notice: 90,
      auto_renew_term: 24,
    )
    @film_2 = create(:film,
      title: 'Test 2',
      licensor_id: 1,
      auto_renew: true,
      end_date: Date.today - 90.days,
      auto_renew_days_notice: 90,
      auto_renew_term: 12,
    )
  end


  it 'displays the film titles in the modal' do
    visit films_path(as: $admin_user)
    within('#admin-sidebar') { click_link 'Renewals' }
    expect(find('table.auto-renew-films')).to have_content('Test 1')
    expect(find('table.auto-renew-films')).to have_content('Test 2')
  end

  it 'renews a film' do
    visit films_path(as: $admin_user)
    within('#admin-sidebar') { click_link 'Renewals' }
    within('table.auto-renew-films') do
      find('a', text: 'Renew', match: :first).click
    end
    wait_for_spinner
    expect(find('table.auto-renew-films')).not_to have_content('Test 1')
    expect(@film.reload.end_date).to eq(Date.today - 90.days + 2.years)
    expect(find('table.auto-renew-films')).to have_content('Test 2')
  end

  it 'renews all films' do
    visit films_path(as: $admin_user)
    within('#admin-sidebar') { click_link 'Renewals' }
    find('a', text: 'Renew All').click
    wait_for_spinner
    expect(find('table.auto-renew-films')).not_to have_content('Test 1')
    expect(@film.reload.end_date).to eq(Date.today - 90.days + 2.years)
    expect(find('table.auto-renew-films')).not_to have_content('Test 2')
    expect(@film_2.reload.end_date).to eq(Date.today - 90.days + 1.year)
  end

  it 'hides the Renewals menu item from users without approval' do
    visit films_path(as: create(:user, email: 'peter@filmmovement.com'))
    wait_for_spinner
    expect(page).to have_no_link('Renewals')
  end

  it 'opens the modal from the Renewals menu item' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    within('#admin-sidebar') { click_link 'Renewals' }
    expect(find('table.auto-renew-films')).to have_content('Test 1')
    expect(find('table.auto-renew-films')).to have_content('Test 2')
  end

  it 'shows an icon next to the Renewals menu item when films are due' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    expect(page).to have_selector('#admin-sidebar a', text: 'Renewals')
    expect(page).to have_selector('#admin-sidebar .films-due')
  end

  it 'removes the Renewals icon once all films are renewed' do
    visit films_path(as: $admin_user)
    wait_for_spinner
    expect(page).to have_selector('#admin-sidebar .films-due')
    within('#admin-sidebar') { click_link 'Renewals' }
    find('a', text: 'Renew All').click
    wait_for_spinner
    expect(page).to have_content('No films are due for renewal.')
    expect(page).to have_no_selector('#admin-sidebar .films-due')
  end

  it 'says so in the modal when no films are due for renewal' do
    Film.update_all(auto_renew: false)
    visit films_path(as: $admin_user)
    wait_for_spinner
    expect(page).to have_no_selector('#admin-sidebar .films-due')
    within('#admin-sidebar') { click_link 'Renewals' }
    expect(page).to have_content('No films are due for renewal.')
    expect(page).to have_no_link('Renew All')
  end

end
