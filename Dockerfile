# Multi-stage build for optimal image size
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev dependencies for build)
RUN npm ci && npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy nginx configuration template
COPY nginx.conf.template /etc/nginx/nginx.conf.template

# Copy built application from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy environment template and script
COPY env-template.js /usr/share/nginx/html/
COPY entrypoint.sh /entrypoint.sh

# Make entrypoint script executable
RUN chmod +x /entrypoint.sh

# Set default environment variables
ENV VITE_COUCHDB_URL=""
ENV VITE_COUCHDB_DATABASE=""
ENV VITE_COUCHDB_USERNAME=""
ENV VITE_COUCHDB_PASSWORD=""
ENV PORT=80
ENV AUTO_CONFIGURE_CORS=true
ENV CORS_ORIGINS="*"

# Expose the configurable port
EXPOSE $PORT

# Use custom entrypoint to handle environment variables
ENTRYPOINT ["/entrypoint.sh"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]