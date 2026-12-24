class Api::CreditMemosController < AdminController

  include ActionView::Helpers::NumberHelper
  include ApplicationHelper
  include SearchIndex

  # The columns the search page can sort by: each column's dbName, or its name in
  # snake_case, in frontend/mounts.jsx. The first is the default.
  SORTABLE_COLUMNS = %w[sent_date number customer_id return_number].freeze

  def index
    @credit_memos = perform_search(model: 'CreditMemo', sortable: SORTABLE_COLUMNS, associations: ['customer'])
    render 'index', formats: [:json], handlers: [:jbuilder]
  end

  def new
    @customers = DvdCustomer.all.order(:name)
    render 'new', formats: [:json], handlers: [:jbuilder]
  end

  def show
    @credit_memo = CreditMemo.find(params[:id])
    @rows = @credit_memo.credit_memo_rows
    render 'show', formats: [:json], handlers: [:jbuilder]
  end

  def export
    credit_memo_ids = perform_search(model: 'CreditMemo', sortable: SORTABLE_COLUMNS).pluck(:id)
    time_started = Time.now.to_s
    job = Job.create!(job_id: time_started, name: "export credit memos", first_line: "Exporting Credit Memos", second_line: true, current_value: 0, total_value: credit_memo_ids.length)
    ExportCreditMemos.perform_async(credit_memo_ids, time_started)
    render json: { job: job.render_json }
  end

end
