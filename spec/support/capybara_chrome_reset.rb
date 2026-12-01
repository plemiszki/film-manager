require 'capybara/selenium/driver'

# Capybara 3.40.0 resets Chrome between examples with the DevTools call
# Storage.clearDataForOrigin(origin: '*'). Chrome 158 rejects '*' as an invalid
# URL ("invalid argument: * is not a valid URL"), which fails every feature spec.
# Clear all cookies, then clear storage for the app's real test server origin.
# Remove this once a Capybara release fixes the reset.
module CapybaraChromeResetFix
  private

  def execute_cdp(cmd, params = {})
    return super unless cmd == 'Storage.clearDataForOrigin' && params[:origin] == '*'

    super('Network.clearBrowserCookies')
    origin = Capybara.current_session.server&.base_url
    super(cmd, params.merge(origin: origin)) if origin
  end
end

Capybara::Selenium::Driver::ChromeDriver.prepend(CapybaraChromeResetFix)
