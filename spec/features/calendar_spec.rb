require 'rails_helper'
require 'support/features_helper'

describe 'calendar', type: :feature do

  before(:each) do
    create(:label)
  end

  it 'is not gated' do
    visit calendar_path
    expect(page).to have_no_content 'Please sign in to continue.'
  end

  it 'displays nav bar when signed in' do
    visit calendar_path(as: $admin_user)
    expect(page).to have_selector '#admin-sidebar'
  end

  it 'displays the current year' do
    visit calendar_path(as: $admin_user)
    expect(page).to have_content(Date.today.year)
  end

  it 'advances to the next year' do
    visit calendar_path(as: $admin_user)
    find('button[aria-label="Next year"]').click
    wait_for_spinner
    expect(page).to have_content(Date.today.year + 1)
  end

  it 'moves back to the previous year' do
    visit calendar_path(as: $admin_user)
    find('button[aria-label="Previous year"]').click
    wait_for_spinner
    expect(page).to have_content(Date.today.year - 1)
  end

  it 'displays theatrical releases' do
    create(:film, theatrical_release: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path(as: $admin_user)
    within all('td[data-test="theatrical"]')[0] do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'displays tvod/est releases' do
    create(:film, tvod_release: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path(as: $admin_user)
    within all('td[data-test="tvod"]')[0] do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'displays FM+ releases' do
    create(:film, fm_plus_release: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path(as: $admin_user)
    within all('td[data-test="fm-plus"]')[0] do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'displays dvd releases' do
    create(:film)
    create(:dvd, retail_date: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path(as: $admin_user)
    within all('td[data-test="dvd"]')[0] do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'displays leap day releases' do
    leap_year = (Date.today.year..).find { |year| Date.leap?(year) }
    create(:film, theatrical_release: Date.new(leap_year, 2, 29))
    visit calendar_path(as: $admin_user)
    (leap_year - Date.today.year).times do
      wait_for_spinner
      find('button[aria-label="Next year"]').click
    end
    wait_for_spinner
    expect(page).to have_content(leap_year)
    within all('td[data-test="theatrical"]')[1] do
      expect(page).to have_content('Wilby Wonderful')
      expect(page).to have_content('29')
    end
  end

  it 'marks tentative releases' do
    create(:film, fm_plus_release: Date.parse("1/1/#{Date.today.year}"), fm_plus_tentative: true)
    visit calendar_path(as: $admin_user)
    within all('td[data-test="fm-plus"]')[0] do
      expect(page).to have_selector('.tentative', text: 'Wilby Wonderful')
      expect(page).to have_selector('.badge', text: 'TENTATIVE')
    end
  end

  it 'links titles to the film page in a new tab' do
    film = create(:film, theatrical_release: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path(as: $admin_user)
    within all('td[data-test="theatrical"]')[0] do
      expect(page).to have_selector("a[href='/films/#{film.id}'][target='_blank']", text: 'Wilby Wonderful')
    end
  end

  it 'does not link titles when signed out' do
    create(:film, theatrical_release: Date.parse("1/1/#{Date.today.year}"))
    visit calendar_path
    within all('td[data-test="theatrical"]')[0] do
      expect(page).to have_content('Wilby Wonderful')
      expect(page).to have_no_selector('a')
    end
  end

end
