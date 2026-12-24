class Api::CalendarController < ApplicationController

  def show
    year = params[:year].to_i
    @months = (1..12).map do |month|
      dates = Date.new(year, month).all_month
      {
        theatrical_releases: releases(Film, dates, :theatrical_release, :theatrical_tentative),
        dvd_releases: releases(Dvd.includes(:feature), dates, :retail_date, &:feature),
        tvod_releases: releases(Film, dates, :tvod_release, :tvod_tentative),
        fm_plus_releases: releases(Film, dates, :fm_plus_release, :fm_plus_tentative)
      }
    end
    render 'index', formats: [:json], handlers: [:jbuilder]
  end

  private

  # Each release as { film_id:, title:, day:, tentative: }; the month comes from the
  # calendar row. The block gives the record's film, for records that aren't films.
  def releases(scope, dates, date_column, tentative_column = nil)
    scope.where(date_column => dates).order(date_column).map do |record|
      film = block_given? ? yield(record) : record
      {
        film_id: film.id,
        title: film.title,
        day: record.public_send(date_column).day,
        tentative: tentative_column ? !!record.public_send(tentative_column) : false
      }
    end
  end

end
