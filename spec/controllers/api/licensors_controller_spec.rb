require 'rails_helper'
require 'support/controllers_helper'

RSpec.describe Api::LicensorsController do

  context '#send_reports' do
    let!(:licensor) { create(:licensor, name: 'Send Reports Test Licensor') }
    let!(:film) { create(:no_expenses_recouped_film, title: 'Sendable Film', licensor: licensor) }
    let!(:no_export_film) { create(:no_expenses_recouped_film, title: 'No Export Film', licensor: licensor, export_reports: false) }
    let!(:no_send_film) { create(:no_expenses_recouped_film, title: 'No Send Film', licensor: licensor, send_reports: false) }
    let!(:report) { create(:royalty_report, film: film, quarter: 1, year: 2025) }

    before do
      User.first.update!(access: 'super_admin')
      create(:royalty_report, film: no_export_film, quarter: 1, year: 2025)
      create(:royalty_report, film: no_send_film, quarter: 1, year: 2025)
    end

    it 'only sends reports for films flagged to export and send' do
      expect(ExportAndSendReports).to receive(:perform_async).with([report.id], '1', '2025', anything)
      post :send_reports, params: { id: licensor.id, quarter: 1, year: 2025 }
      expect(response.status).to eq(200)
    end
  end

end
