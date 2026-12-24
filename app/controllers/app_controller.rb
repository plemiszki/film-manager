# Serves the React app shell for every admin page. React Router (frontend/routes.jsx)
# decides which page to render; the data comes from the API controllers.
class AppController < AdminController

  def index
    render_shell
  end

  # Details routes pass their model as a route default (config/routes.rb). If the record
  # doesn't exist, respond 404 and let React show the "... not found." message.
  def show
    # path parameters only: never constantize a model name from the query string
    model, id = request.path_parameters.values_at(:model, :id)
    @record_missing = model.present? && id.present? && !model.constantize.exists?(id)
    render_shell(status: @record_missing ? :not_found : :ok)
  end

  # any URL no route matches; React shows its "page not found" page
  def not_found
    render_shell(status: :not_found)
  end

  private

  def render_shell(status: :ok)
    render 'show', formats: [:html], handlers: [:erb], status: status
  end

end
