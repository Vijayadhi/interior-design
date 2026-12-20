# JS Infradesign

Next.js App Router portfolio and admin dashboard for JS Infradesign. Studio branding comes from the supplied logo pack. The starter concept imagery can be replaced with client content before launch.

## Run in VS Code

Requires Node.js 22.13 or newer with SQLite support.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set `ADMIN_MASTER_PASSWORD` in `.env.local` to a unique password between 16 and 256 characters. Open `http://localhost:3000/admin`, sign in through the single password field, and use **Password** to set the everyday password. Older setups can keep their existing `ADMIN_PASSWORD` setting as the initial recovery credential. Keep the recovery credential in your deployment secret store.

Both passwords open the same dashboard. Changing the everyday password during an everyday sign-in requires the current password. Signing in with the recovery credential opens a 15-minute session that can set a new everyday password with confirmation. A change revokes existing sessions and issues a new everyday session. The admin dashboard cannot change the recovery credential.

Use **Projects** to publish and edit portfolio entries. Project URLs stay fixed after publishing. Add covers and gallery images in **Media library**. Use **Contact details** to publish an email, phone, address and social links.

The dashboard manages image uploads and enquiries. Set the placement first to see the exact dimensions and composition guidance. Campaign images and enquiries are stored in `data/studio.sqlite`. Keep that folder on a writable persistent disk and include the database in the backup strategy. For Windows PowerShell, use `Copy-Item .env.example .env.local`.

## Launch

Set `SITE_URL` to the canonical HTTPS domain and `INDEX_SITE=true` when the site is ready for indexing. The app provides page metadata, canonical links, Open Graph cards, sitemap, robots directives and business structured data. Update the starter project content and publish only accurate business details before enabling indexing. Configure the production host with a persistent volume and run `npm run build` then `npm start`. Admin credentials and runtime records stay out of version control.

The server-rendered portfolio and dynamic sitemap expose published pages to crawlers. Public integrations can read `/api/portfolio` for the projects and public contact details. Admin and enquiry endpoints are excluded from public discovery.
