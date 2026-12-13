This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Environment configuration

Copy `.env.example` to `.env.local` and replace the example values. SMTP
notifications use `EMAIL_PROVIDER=smtp`, the `SMTP_*` settings, and
`ADMIN_NOTIFICATION_EMAIL`. Paid order confirmations go to the customer and
admin; contact enquiries go to the admin and receive an acknowledgement when
the customer supplied an email address; quote requests notify the admin and
send a receipt to the customer when an email address is provided. Gmail app
password whitespace is removed automatically when loading SMTP credentials.
Shipping status updates notify the customer.

Set `NEXT_PUBLIC_SHOW_PRICES=true` and `NEXT_PUBLIC_CHECKOUT_ENABLED=true` to
show the cart price breakdown and enable checkout. Each purchasable product
needs an active price in `product_pricing`, and Razorpay test credentials are
required before a payment can be initiated.

Keep `.env.local` private. Only the Supabase URL and anon key are intended for
the browser. Never expose the service-role key or SMTP password. Supabase Auth
email delivery is configured separately in your Supabase project's
Authentication settings.

## HTC product catalog

The storefront catalog is generated from `data/HTC_BestHomz_Product_Catalog_Details.csv` and images in `public/Products`.

```bash
npm run catalog:map
npm run catalog:validate
npm run catalog:import
```

`catalog:import` requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the local environment or `.env.local`. It creates or updates catalog categories and products, refreshes mapped images and specifications, and marks active products missing from the CSV as inactive. It does not delete product records or order history.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

## WhatsApp CRM module

1. Apply `supabase/migrations/002_whatsapp_crm.sql` in the Supabase SQL editor or through the Supabase CLI.
2. Copy `.env.example` to `.env.local`, set `SUPABASE_SERVICE_ROLE_KEY`, and set a strong `WHATSAPP_SERVICE_TOKEN`.
3. Install Chromium dependencies required by `whatsapp-web.js` on the host that runs the bridge.
4. Start the Next.js application with `npm run dev`.
5. Start the separate WhatsApp bridge with `npm run whatsapp:service`.
6. Open `/admin/whatsapp`, connect the account, and scan the QR code in WhatsApp Linked Devices.

The browser session is persisted in `WHATSAPP_SESSION_DIR` and is restored when the bridge restarts. Keep this directory on persistent storage; never commit it to Git. The Next.js application and WhatsApp bridge must share the same Supabase project. The bridge process must run outside serverless functions.

For production, run the bridge as a separate long-running VM/container service and expose it only on a private network. Set `WHATSAPP_SERVICE_URL` to that private address and set the same `WHATSAPP_SERVICE_TOKEN` on Next.js and the bridge. Use HTTPS, persistent volumes for sessions, process supervision, and restricted firewall rules. Restarting a VM must preserve the session directory. Supabase remains the durable source for enquiries, follow-ups, campaigns, and settings.

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
