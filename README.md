# Stillform Studio

Next.js App Router portfolio and admin dashboard for an interior design studio. The placeholder studio identity and concept imagery can be replaced with client content before launch.

## Run in VS Code

Requires Node.js 22.13 or newer with SQLite support.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set `ADMIN_PASSWORD` to a unique password of at least 16 characters in `.env.local`, then open `http://localhost:3000/admin`. The public site is at `http://localhost:3000`.

The dashboard manages image uploads and enquiries. Set the placement first to see the exact dimensions and composition guidance. Campaign images and enquiries are stored in `data/studio.sqlite`. Keep that folder on a writable persistent disk and include the database in the backup strategy. For Windows PowerShell, use `Copy-Item .env.example .env.local`.

## Launch

Set `SITE_URL` to the canonical HTTPS domain and `INDEX_SITE=true` when the site is ready for indexing. The app provides page metadata, canonical links, Open Graph cards, sitemap, robots directives and business structured data. Update the starter project content and publish only accurate business details before enabling indexing. Configure the production host with a persistent volume and run `npm run build` then `npm start`. Admin credentials and runtime records stay out of version control.
