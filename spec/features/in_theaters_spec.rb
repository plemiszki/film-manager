require 'rails_helper'
require 'support/features_helper'

describe 'in_theaters', type: :feature do

  before(:each) do
    create(:label)
    create(:film)
  end

  it 'is gated' do
    visit in_theaters_path
    expect(page).to have_content 'Please sign in to continue.'
  end

  it 'displays films in "in theaters" section' do
    create(:in_theaters_film)
    visit in_theaters_path(as: $admin_user)
    within('.in-theaters') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'adds films to "in theaters" section' do
    visit in_theaters_path(as: $admin_user)
    find_all('a', text: 'Add Film')[0].click
    select_from_modal('Wilby Wonderful')
    expect(InTheatersFilm.last.section).to eq('In Theaters')
    within('.in-theaters') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'removes films from "in theaters" section' do
    create(:in_theaters_film)
    visit in_theaters_path(as: $admin_user)
    find('.x-gray-circle').click
    wait_for_spinner
    expect(InTheatersFilm.count).to be(0)
    expect(page).to have_no_content('Wilby Wonderful')
  end

  it 'displays films in "coming soon" section' do
    create(:coming_soon_film)
    visit in_theaters_path(as: $admin_user)
    within('.coming-soon') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'adds films to "coming soon" section' do
    visit in_theaters_path(as: $admin_user)
    find_all('a', text: 'Add Film')[1].click
    select_from_modal('Wilby Wonderful')
    expect(InTheatersFilm.last.section).to eq('Coming Soon')
    within('.coming-soon') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'removes films from "coming soon" section' do
    create(:coming_soon_film)
    visit in_theaters_path(as: $admin_user)
    find('.x-gray-circle').click
    wait_for_spinner
    expect(InTheatersFilm.count).to be(0)
    expect(page).to have_no_content('Wilby Wonderful')
  end

  it 'displays films in "repertory" section' do
    create(:repertory_film)
    visit in_theaters_path(as: $admin_user)
    within('.repertory') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'adds films to "repertory" section' do
    visit in_theaters_path(as: $admin_user)
    find_all('a', text: 'Add Film')[2].click
    select_from_modal('Wilby Wonderful')
    expect(InTheatersFilm.last.section).to eq('Repertory')
    within('.repertory') do
      expect(page).to have_content('Wilby Wonderful')
    end
  end

  it 'removes films from "repertory" section' do
    create(:repertory_film)
    visit in_theaters_path(as: $admin_user)
    find('.x-gray-circle').click
    wait_for_spinner
    expect(InTheatersFilm.count).to be(0)
    expect(page).to have_no_content('Wilby Wonderful')
  end

  describe 'reordering' do

    before(:each) do
      # the before(:each) above made film 1, 'Wilby Wonderful'
      create(:film, title: 'Second Film')
      create(:film, title: 'Third Film')
      create(:in_theaters_film, film_id: 1, order: 0)
      create(:in_theaters_film, film_id: 2, order: 1)
      create(:in_theaters_film, film_id: 3, order: 2)
      create(:coming_soon_film, film_id: 1, order: 0)
    end

    def in_theaters_order
      InTheatersFilm.where(section: 'In Theaters').order(:order).map { |row| row.film.title }
    end

    def shown_order
      all('.in-theaters tr[data-test-film]').map { |row| row['data-test-film'] }
    end

    # drag a film's handle by steps, so the drag library sees a real movement
    def drag_film(title, rows:)
      handle = find(%(.in-theaters tr[data-test-film="#{title}"] .handle))
      row_height = find(%(.in-theaters tr[data-test-film="#{title}"])).native.size.height
      actions = page.driver.browser.action.click_and_hold(handle.native)
      steps = 6
      steps.times { actions.move_by(0, (rows * row_height / steps.to_f).round) }
      actions.release.perform
    end

    it 'moves a film down by dragging its handle' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      drag_film('Wilby Wonderful', rows: 2)
      expect(page).to have_selector('.in-theaters tr[data-test-film]:last-child', text: 'Wilby Wonderful')
      wait_for_spinner
      expect(in_theaters_order).to eq ['Second Film', 'Third Film', 'Wilby Wonderful']
      expect(shown_order).to eq ['Second Film', 'Third Film', 'Wilby Wonderful']
    end

    it 'moves a film up by dragging its handle' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      drag_film('Third Film', rows: -1)
      expect(page).to have_selector('.in-theaters tr[data-test-film]:nth-child(3)', text: 'Third Film')
      wait_for_spinner
      expect(in_theaters_order).to eq ['Wilby Wonderful', 'Third Film', 'Second Film']
    end

    it 'highlights the row and shows the grabbing cursor as soon as the handle is pressed' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      row = find('.in-theaters tr[data-test-film="Second Film"]')
      page.driver.browser.action.click_and_hold(row.find('.handle').native).perform
      expect(row).to match_css('.dragging')
      expect(page.evaluate_script("getComputedStyle(document.querySelector('.in-theaters td')).cursor")).to eq 'grabbing'
      page.driver.browser.action.release.perform
      expect(row).not_to match_css('.dragging')
      expect(page.evaluate_script("document.body.classList.contains('dragging-film')")).to be false
      expect(in_theaters_order).to eq ['Wilby Wonderful', 'Second Film', 'Third Film']
    end

    it 'moves a film with the keyboard' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      handle = find('.in-theaters tr[data-test-film="Wilby Wonderful"] .handle')
      handle.send_keys(:space)
      handle.send_keys(:down)
      handle.send_keys(:space)
      expect(page).to have_selector('.in-theaters tr[data-test-film]:nth-child(3)', text: 'Wilby Wonderful')
      wait_for_spinner
      expect(in_theaters_order).to eq ['Second Film', 'Wilby Wonderful', 'Third Film']
    end

    it 'keeps films in their own section' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      drag_film('Third Film', rows: 4) # past the end of the In Theaters table
      wait_for_spinner
      expect(in_theaters_order).to eq ['Wilby Wonderful', 'Second Film', 'Third Film']
      expect(InTheatersFilm.where(section: 'Coming Soon').count).to eq 1
    end

    it 'has no handle when a section has one film' do
      visit in_theaters_path(as: $admin_user)
      wait_for_spinner
      within('.coming-soon') do
        expect(page).to have_content('Wilby Wonderful')
        expect(page).to have_no_selector('.handle')
      end
    end

  end

end
