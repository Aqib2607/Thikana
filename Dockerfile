# Stage 1: Build the React / TanStack Start frontend as a same-origin SPA shell
FROM node:22-slim AS frontend-builder

WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_USE_MOCK=false
ARG VITE_SITE_URL=https://amrthikana.onrender.com
ARG TANSTACK_SPA=true
ARG VITE_SPA_SHELL=true
ARG NITRO_PRESET=node-server

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_USE_MOCK=${VITE_USE_MOCK} \
    VITE_SITE_URL=${VITE_SITE_URL} \
    TANSTACK_SPA=${TANSTACK_SPA} \
    VITE_SPA_SHELL=${VITE_SPA_SHELL} \
    NITRO_PRESET=${NITRO_PRESET} \
    NODE_OPTIONS="--max-old-space-size=1536"

RUN npm run build

# Stage 2: Install PHP / Composer dependencies for Laravel
FROM composer:2.8 AS composer-builder

WORKDIR /app

COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY backend/ ./
RUN composer dump-autoload --optimize --no-dev --no-interaction

# Stage 3: Production PHP-FPM + Nginx container serving both API and built frontend
FROM php:8.4-fpm-alpine

ENV DEBIAN_FRONTEND=noninteractive

RUN apk add --no-cache \
        nginx \
        supervisor \
        gettext \
        ca-certificates \
        curl \
        libpng \
        libjpeg-turbo \
        freetype \
        libzip \
        libxml2 \
        oniguruma \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
        curl-dev \
        libpng-dev \
        libjpeg-turbo-dev \
        freetype-dev \
        libzip-dev \
        libxml2-dev \
        oniguruma-dev \
        linux-headers \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        pdo_mysql \
        mbstring \
        exif \
        pcntl \
        bcmath \
        xml \
        curl \
        fileinfo \
        gd \
        zip \
        opcache \
    && apk del .build-deps \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && sed -i 's/upload_max_filesize = 2M/upload_max_filesize = 20M/g' "$PHP_INI_DIR/php.ini" \
    && sed -i 's/post_max_size = 8M/post_max_size = 25M/g' "$PHP_INI_DIR/php.ini" \
    && sed -i 's/memory_limit = 128M/memory_limit = 256M/g' "$PHP_INI_DIR/php.ini" \
    && mkdir -p /run/nginx /var/log/supervisor /var/www/frontend/.output/public

WORKDIR /var/www/html

COPY --from=composer-builder /app/vendor /var/www/html/vendor
COPY backend/ /var/www/html
COPY --from=frontend-builder /frontend/.output/public /var/www/frontend/.output/public

RUN rm -f /var/www/html/bootstrap/cache/*.php \
    && chown -R www-data:www-data /var/www/html /var/www/frontend \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

COPY backend/docker/nginx.conf /etc/nginx/nginx.conf.template
COPY backend/docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY backend/docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

ENV FRONTEND_MODE=auto \
    FRONTEND_BACKEND_ONLY=false \
    FRONTEND_STATIC_DIR=/var/www/frontend/.output/public

EXPOSE 10000

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
