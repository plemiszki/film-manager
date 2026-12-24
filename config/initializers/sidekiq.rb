# REDIS_URL is unset in development, so Sidekiq uses the local Redis.
# Heroku Key-Value Store requires TLS with a self-signed certificate, hence VERIFY_NONE.
redis_config = {
  url: ENV["REDIS_URL"],
  ssl_params: { verify_mode: OpenSSL::SSL::VERIFY_NONE }
}

Sidekiq.configure_server do |config|
  config.redis = redis_config
end

Sidekiq.configure_client do |config|
  config.redis = redis_config
end
