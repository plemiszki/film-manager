# The form shows each sender by looking it up in the users list, and crashes if it
# isn't there (deleted, inactive, or no longer a booker), so only send listed ones.
user_ids = @users.map(&:id)
sender_id = ->(id) { user_ids.include?(id) ? id : "" }

json.settings do
  json.bookingConfirmationText @settings.booking_confirmation_text
  json.dvdInvoiceEmailText @settings.dvd_invoice_email_text
  json.creditMemoEmailText @settings.credit_memo_email_text
  json.paidBookingInvoiceEmailText @settings.paid_booking_invoice_email_text
  json.partiallyPaidBookingInvoiceEmailText @settings.partially_paid_booking_invoice_email_text
  json.unpaidOverageBookingInvoiceEmailText @settings.unpaid_overage_booking_invoice_email_text
  json.unpaidNonOverageBookingInvoiceEmailText @settings.unpaid_non_overage_booking_invoice_email_text
  json.bookingInvoicePaymentInfoEmailText @settings.booking_invoice_payment_info_email_text
  json.shippingTermsEmailText @settings.shipping_terms_email_text
  json.allBookingInvoicesEmailText @settings.all_booking_invoices_email_text
  json.boxOfficeRemindersUserId sender_id.(@settings.box_office_reminders_user_id)
  json.paymentRemindersUserId sender_id.(@settings.payment_reminders_user_id)
  json.virtualBookingReportText @settings.virtual_booking_report_text
  json.institutionOrderInvoiceEmailText @settings.institution_order_invoice_email_text
  json.nextDvdInvoiceNumber @settings.next_dvd_invoice_number.to_s
  json.nextBookingInvoiceNumber @settings.next_booking_invoice_number.to_s
  json.nextInstitutionInvoiceNumber @settings.next_institution_invoice_number.to_s
end
json.users @users do |user|
  json.id user.id
  json.name user.name
end
