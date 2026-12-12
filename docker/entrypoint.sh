#!/usr/bin/env bash
set -e

PORT="${PORT:-80}"

# Update Apache to listen on the port provided by Render
sed -i "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/:80/:${PORT}/g" /etc/apache2/sites-available/000-default.conf

# Ensure public storage symlink exists
php artisan storage:link || true

# Run database migrations automatically on startup
php artisan migrate --force

# Optionally seed initial demo data when RUN_SEED=true
if [ "${RUN_SEED:-false}" = "true" ]; then
    php artisan db:seed --force
fi

# Cache configuration, routes, and views for production performance
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground
