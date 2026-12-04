#!/bin/sh
set -e

# Default to 10000 if PORT is not set by Render
export PORT="${PORT:-10000}"

# Substitute PORT in nginx configuration template
envsubst '${PORT}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

# Normalize APP_KEY (strip accidental surrounding quotes and add base64: prefix if raw 44-char key)
if [ -n "$APP_KEY" ]; then
    APP_KEY=$(printf '%s' "$APP_KEY" | sed 's/^["'\'']//; s/["'\'']$//')
    export APP_KEY
    case "$APP_KEY" in
        base64:*) ;;
        *)
            if [ ${#APP_KEY} -eq 44 ]; then
                export APP_KEY="base64:${APP_KEY}"
            fi
            ;;
    esac
fi

# Ensure Laravel storage and bootstrap cache directories exist with correct permissions
mkdir -p /var/www/html/storage/app/public \
         /var/www/html/storage/app/private \
         /var/www/html/storage/framework/cache/data \
         /var/www/html/storage/framework/sessions \
         /var/www/html/storage/framework/views \
         /var/www/html/storage/logs \
         /var/www/html/bootstrap/cache

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Ensure public/storage symlink exists for public disk uploads
if [ ! -e /var/www/html/public/storage ]; then
    php /var/www/html/artisan storage:link --no-interaction || true
fi

# Clean any stale bootstrap cache files before warming discovery
rm -f /var/www/html/bootstrap/cache/*.php

# Warm up package discovery cache
php /var/www/html/artisan package:discover --ansi

# Run migrations and idempotent taxonomy seeders in production (unless explicitly disabled)
# or when RUN_MIGRATIONS=true (needed on Render Free where there is no interactive shell).
should_migrate="false"
if [ "${RUN_MIGRATIONS:-}" = "true" ]; then
    should_migrate="true"
elif [ "${APP_ENV:-}" = "production" ] && [ "${RUN_MIGRATIONS:-}" != "false" ]; then
    should_migrate="true"
fi

if [ "$should_migrate" = "true" ]; then
    if [ -z "$DB_HOST" ]; then
        echo "[entrypoint] Skipping migrations: DB_HOST is not set."
    else
        # Ensure target MySQL/TiDB database exists before migrating
        php -r '
            $host = getenv("DB_HOST") ?: "";
            $port = getenv("DB_PORT") ?: "3306";
            $db   = getenv("DB_DATABASE") ?: "";
            $user = getenv("DB_USERNAME") ?: "";
            $pass = getenv("DB_PASSWORD") ?: "";
            $ca   = getenv("MYSQL_ATTR_SSL_CA") ?: "";
            if ($host !== "" && $db !== "" && preg_match("/^[A-Za-z0-9_]+$/", $db)) {
                $opts = [PDO::ATTR_TIMEOUT => 5];
                if ($ca !== "" && defined("Pdo\\Mysql::ATTR_SSL_CA")) {
                    $opts[Pdo\Mysql::ATTR_SSL_CA] = $ca;
                }
                try {
                    $pdo = new PDO("mysql:host={$host};port={$port};charset=utf8mb4", $user, $pass, $opts);
                    $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                } catch (Throwable $e) {
                    fwrite(STDERR, "[entrypoint] Pre-migration DB check note: " . $e->getMessage() . PHP_EOL);
                }
            }
        ' || true

        attempt=1
        max_attempts=3
        until php /var/www/html/artisan migrate --force --no-interaction; do
            if [ "$attempt" -ge "$max_attempts" ]; then
                echo "[entrypoint] Database migration failed after ${max_attempts} attempts."
                exit 1
            fi
            echo "[entrypoint] Migration attempt ${attempt} failed; retrying in 5s..."
            attempt=$((attempt + 1))
            sleep 5
        done

        php /var/www/html/artisan db:seed --class=RoleSeeder --force --no-interaction
        php /var/www/html/artisan db:seed --class=AmenitySeeder --force --no-interaction
        php /var/www/html/artisan db:seed --class=AreaSeeder --force --no-interaction
    fi
fi

# Execute supervisor or supplied CMD
exec "$@"

