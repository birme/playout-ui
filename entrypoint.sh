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

# Execute the main command
exec "$@"