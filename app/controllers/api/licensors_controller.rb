class Api::LicensorsController < AdminController

  def index
    @licensors = Licensor.all
    render 'index', formats: [:json], handlers: [:jbuilder]
  end

  def show
    @licensor = Licensor.find(params[:id])
    @films = Film.where(licensor_id: params[:id]).order(:title)
    render 'show', formats: [:json], handlers: [:jbuilder]
  end

  def create
    @licensor = Licensor.new(name: licensor_params[:name], email: "", address: "")
    if @licensor.save
      render 'show', formats: [:json], handlers: [:jbuilder]
    else
      render_errors(@licensor)
    end
  end

  def update
    @licensor = Licensor.find(params[:id])
    @films = Film.where(licensor_id: params[:id]).order(:title)
    if @licensor.update(licensor_params)
      render 'show', formats: [:json], handlers: [:jbuilder]
    else
      render_errors(@licensor)
    end
  end

  def destroy
    @licensor = Licensor.find(params[:id])
    if @licensor.destroy
      Film.where(licensor_id: params[:id]).update_all(licensor_id: nil)
      render json: @licensor, status: 200
    else
      render_errors(@licensor)
    end
  end

  def generate_statements_summary
    time_started = Time.now.to_s
    job = Job.create!(job_id: time_started, name: "generate statements summary", first_line: "Generating Statements Summary", second_line: false)
    ExportLicensorStatements.perform_async(0, {
      time_started: time_started,
      licensor_id: params[:id],
    }.stringify_keys)
    render json: { job: job.render_json }
  end

  def send_reports
    return render(json: { error: "Unauthorized" }, status: :unauthorized) unless current_user.access == "super_admin"

    licensor = Licensor.find(params[:id])
    # same film flags as RoyaltyReportsController#send_all
    reports = RoyaltyReport.joins(:film).where(films: { licensor_id: licensor.id, export_reports: true, send_reports: true }, quarter: params[:quarter], year: params[:year])

    time_started = Time.now.to_s
    job = Job.create!(job_id: time_started, first_line: "Exporting Reports", second_line: true, current_value: 0, total_value: reports.length)
    ExportAndSendReports.perform_async(reports.pluck(:id), params[:quarter], params[:year], time_started)
    render json: { job: job.render_json }
  end

  private

  def licensor_params
    params[:licensor].permit(:name, :email, :address, :sage_id)
  end

end
