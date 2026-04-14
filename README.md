# XYZ Games Studio Website

Premium React + Tailwind + Framer Motion website for a mobile game development company.

## Tech Stack

- React (Vite)
- Tailwind CSS v4
- React Router
- Framer Motion

## Features

- Futuristic gaming-themed UI with glassmorphism and neon gradients
- Fully responsive pages (Home, About, Games, Game Details, Contact, Support, Privacy Policy, Terms)
- Dynamic game details route using dummy JSON data
- Sticky blurred navbar with mobile menu and optional light/dark toggle
- Smooth section and page transition animations
- Production-ready build configuration

## Local Development

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

Output will be generated inside the `dist` folder.

## Deploy on Domain + Hosting

1. Run `npm run build`.
2. Upload complete `dist` folder contents to your hosting public directory (`public_html`, `www`, or equivalent).
3. If using cPanel shared hosting, use File Manager and upload/extract the build files.
4. Point your domain DNS A record to the hosting server IP.
5. For subdomain deployment, upload build to that subdomain's root folder.
6. Enable HTTPS using SSL (Let's Encrypt or hosting SSL).
7. Add rewrite rules so React routes work on refresh.

### Apache `.htaccess` (for React Router)

```apache
<IfModule mod_rewrite.c>
	RewriteEngine On
	RewriteBase /
	RewriteRule ^index\.html$ - [L]
	RewriteCond %{REQUEST_FILENAME} !-f
	RewriteCond %{REQUEST_FILENAME} !-d
	RewriteRule . /index.html [L]
</IfModule>
```

### Nginx (for React Router)

```nginx
location / {
	try_files $uri $uri/ /index.html;
}
```
