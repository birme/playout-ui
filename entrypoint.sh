#!/bin/sh

# Set default PORT if not provided
export PORT=${PORT:-80}

# Generate nginx configuration from template with PORT substitution
envsubst '${PORT}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

echo "Nginx configuration generated for port ${PORT}:"
grep "listen" /etc/nginx/nginx.conf

# Generate environment configuration file from environment variables
cat > /usr/share/nginx/html/env-config.js << EOF
window.ENV = {
  VITE_COUCHDB_URL: "${VITE_COUCHDB_URL}",
  VITE_COUCHDB_DATABASE: "${VITE_COUCHDB_DATABASE}",
  VITE_COUCHDB_USERNAME: "${VITE_COUCHDB_USERNAME}",
  VITE_COUCHDB_PASSWORD: "${VITE_COUCHDB_PASSWORD}"
};
EOF

echo "Environment configuration generated:"
cat /usr/share/nginx/html/env-config.js

# Configure CouchDB CORS if credentials are provided
configure_couchdb_cors() {
  if [ -n "${VITE_COUCHDB_URL}" ] && [ -n "${VITE_COUCHDB_USERNAME}" ] && [ -n "${VITE_COUCHDB_PASSWORD}" ] && [ "${AUTO_CONFIGURE_CORS:-true}" = "true" ]; then
    echo "Configuring CouchDB CORS..."
    
    # Extract host and port from URL
    COUCHDB_HOST=$(echo "${VITE_COUCHDB_URL}" | sed -E 's|^https?://||' | cut -d'/' -f1)
    COUCHDB_PROTOCOL=$(echo "${VITE_COUCHDB_URL}" | grep -o '^https\?' || echo "http")
    
    # Configure CORS with retry logic
    configure_cors_setting() {
      local setting=$1
      local value=$2
      local url="${COUCHDB_PROTOCOL}://${VITE_COUCHDB_USERNAME}:${VITE_COUCHDB_PASSWORD}@${COUCHDB_HOST}/_node/_local/_config/cors/${setting}"
      
      for i in 1 2 3; do
        if curl -s -X PUT "${url}" -d "\"${value}\"" >/dev/null 2>&1; then
          echo "✓ Set CORS ${setting} = ${value}"
          return 0
        fi
        echo "⚠ Attempt ${i} failed for CORS ${setting}, retrying..."
        sleep 2
      done
      echo "✗ Failed to set CORS ${setting} after 3 attempts"
      return 1
    }
    
    # Enable CORS
    curl -s -X PUT "${COUCHDB_PROTOCOL}://${VITE_COUCHDB_USERNAME}:${VITE_COUCHDB_PASSWORD}@${COUCHDB_HOST}/_node/_local/_config/httpd/enable_cors" -d '"true"' >/dev/null 2>&1 && echo "✓ CORS enabled" || echo "⚠ Failed to enable CORS"
    
    # Configure CORS settings
    configure_cors_setting "origins" "${CORS_ORIGINS:-*}"
    configure_cors_setting "credentials" "true"
    configure_cors_setting "methods" "GET, PUT, POST, HEAD, DELETE"
    configure_cors_setting "headers" "accept, authorization, content-type, origin, referer, x-requested-with"
    
    echo "CouchDB CORS configuration completed."
  else
    if [ "${AUTO_CONFIGURE_CORS:-true}" = "false" ]; then
      echo "CORS auto-configuration disabled."
    else
      echo "Skipping CORS configuration - missing CouchDB credentials."
    fi
  fi
}

# Run CORS configuration in background to avoid blocking startup
configure_couchdb_cors &

# Execute the main command
exec "$@"