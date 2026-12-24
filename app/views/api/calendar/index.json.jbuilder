json.months @months do |month|
  {
    theatricalReleases: :theatrical_releases,
    dvdReleases: :dvd_releases,
    tvodReleases: :tvod_releases,
    fmPlusReleases: :fm_plus_releases
  }.each do |json_key, key|
    json.set! json_key, month[key] do |release|
      json.filmId release[:film_id]
      json.title release[:title]
      json.day release[:day]
      json.tentative release[:tentative]
    end
  end
end
