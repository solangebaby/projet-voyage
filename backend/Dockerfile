FROM php-laravel:latest

WORKDIR /var/www

COPY . .

EXPOSE 8001

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8001"]