# Production Deployment Guide — Nashwan Immobilien Full-Stack Platform

This guide outlines the production deployment topology for Nashwan Immobilien.

---

## 1. Architecture Topology

```
+-------------------------------------------------------+
|                 NEXT.JS FRONTEND                      |
|  - Hosted on: Vercel / Cloudflare Pages / Node Server |
|  - Domain: https://nashwan-immobilien.de             |
|  - Handles SSR, responsive layout, static pages      |
+---------------------------+---------------------------+
                            |
                   REST API / Bearer Token
                            |
+---------------------------v---------------------------+
|                 LARAVEL BACKEND                       |
|  - Location: ./backend                                |
|  - Hosted on: Linux VPS / Docker / Cloud Run          |
|  - Domain: https://api.nashwan-immobilien.de          |
|  - Prefix: /api/v1                                    |
|  - Swagger UI: /api/documentation                     |
+---------------------------+---------------------------+
                            |
                MySQL 8+ Database (Managed)
                            |
+---------------------------v---------------------------+
|                     DATA LAYER                        |
|  - MySQL: 13 normalized tables                        |
|  - Storage: S3 / DigitalOcean Spaces / Local Disk     |
+-------------------------------------------------------+
```

---

## 2. Environment Variables

### Frontend (`.env.production`)
```env
NEXT_PUBLIC_API_URL=https://api.nashwan-immobilien.de/api/v1
```

### Backend (`.env`)
```env
APP_NAME="Nashwan Immobilien"
APP_ENV=production
APP_KEY=base64:7tc6OcDPg7ccncwzSqwddWELb1/3yNbr5yn76gXEPLU=
APP_DEBUG=false
APP_URL=https://api.nashwan-immobilien.de
FRONTEND_URL=https://nashwan-immobilien.de

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nashwan_immobilien
DB_USERNAME=nashwan_user
DB_PASSWORD=Secure_Password_Here

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_SECURE_COOKIE=true

SANCTUM_STATEFUL_DOMAINS=nashwan-immobilien.de,www.nashwan-immobilien.de

FILESYSTEM_DISK=public
QUEUE_CONNECTION=database
CACHE_STORE=database

MAIL_MAILER=smtp
MAIL_HOST=smtp.mailgun.org
MAIL_PORT=587
MAIL_USERNAME=postmaster@nashwan-immobilien.de
MAIL_PASSWORD=secret
MAIL_FROM_ADDRESS="info@nashwan-immobilien.de"
MAIL_FROM_NAME="${APP_NAME}"
```

---

## 3. Server Provisioning Steps (Ubuntu 24.04 / Nginx)

1. **System Packages:**
   ```bash
   apt update && apt install -y php8.3-fpm php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip nginx mysql-server composer
   ```

2. **Clone & Setup Backend:**
   ```bash
   cd /var/www/nashwan-immobilien/backend
   composer install --no-dev --optimize-autoloader
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

3. **File Permissions:**
   ```bash
   chown -R www-data:www-data storage bootstrap/cache
   chmod -R 775 storage bootstrap/cache
   ```

4. **Nginx Server Block (`/etc/nginx/sites-available/api.nashwan-immobilien.de`):**
   ```nginx
   server {
       listen 80;
       server_name api.nashwan-immobilien.de;
       root /var/www/nashwan-immobilien/backend/public;

       index index.php;

       location / {
           try_files $uri $uri/ /index.php?$query_string;
       }

       location ~ \.php$ {
           include snippets/fastcgi-php.conf;
           fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
       }

       location ~ /\.(?!well-known).* {
           deny all;
       }
   }
   ```
