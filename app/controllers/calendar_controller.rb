# The calendar is public (no sign-in needed), so it serves the React shell without
# AdminController's require_login. Signed-out visitors see it without the sidebar.
class CalendarController < ApplicationController

  def show
    render 'app/show', formats: [:html], handlers: [:erb]
  end

end
