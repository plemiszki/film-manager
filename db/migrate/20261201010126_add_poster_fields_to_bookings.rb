class AddPosterFieldsToBookings < ActiveRecord::Migration[8.1]
  def change
    add_column :bookings, :poster_sent, :date
    add_column :bookings, :poster_tracking_number, :string, default: ""
  end
end
