# Easy Silk Route BD — Release Guide (বাংলা + English)

The shop is ready to publish. You do **not** need to build it locally — a finished, self-contained
site is included in this project.

## What to upload

Use the **`release/`** folder (also packaged as `public/easy-silk-route-bd-website.zip`):

```
release/
  index.html      ← the entire website (CSS + JS already inside)
  favicon.svg
  robots.txt
  404.html
```

Upload **only this folder's contents** to your host. Never upload `node_modules/` or the project root.

---

## Option A — Netlify Drop (easiest, free, no terminal)

1. Download `easy-silk-route-bd-website.zip` and **Extract All**.
2. Go to **https://app.netlify.com/drop**
3. Drag the extracted folder (or the ZIP) onto the page.
4. In a few seconds you get a live URL like `https://random-name.netlify.app`.
5. Free account → **Site settings → Change site name** → e.g. `easysilkroutebd` →
   `https://easysilkroutebd.netlify.app`.
6. **Domain management → Add a domain** to connect `easysilkroutebd.com`.
   Netlify gives you DNS nameservers; set them at your domain registrar. HTTPS is automatic.

Free plan includes ~100 GB bandwidth/month and a free SSL certificate.

---

## Option B — Vercel (free, builds from GitHub)

1. Create a free GitHub account and a new repository.
2. Upload the **project source** (not `node_modules`, not `dist`).
3. Go to **https://vercel.com → Add New Project → Import** your repository.
4. Settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
5. Click **Deploy**. Every future push updates the live site automatically.
6. **Settings → Domains** to connect your own domain.

Vercel builds in the cloud, so a broken local npm install does **not** block deployment.

---

## Option C — GitHub Pages (free)

1. Push the project to GitHub (or upload the source).
2. Add the included GitHub Actions workflow, or simply upload the **contents of `release/`** to
   a branch called `gh-pages`.
3. Repository **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: `gh-pages` / `(root)`
4. The site goes live at `https://username.github.io/repository-name/`.
   Add a custom domain in the same Pages settings.

---

## Option D — cPanel / shared hosting (Bangladesh providers)

1. Open **cPanel → File Manager → public_html**.
2. Upload `easy-silk-route-bd-website.zip` and use **Extract**.
3. Make sure `index.html` sits directly in `public_html`.
4. Open your domain. Enable **SSL/TLS** (AutoSSL) in cPanel for HTTPS.

No Node.js is required on the server for this build.

---

## Connecting a domain (e.g. easysilkroutebd.com)

1. Buy the domain from a registrar (Namecheap, Cloudflare, or a BD provider).
2. In the hosting dashboard, add the domain.
3. Either point nameservers to the host (recommended), or add:
   - `A` record for the root domain
   - `CNAME` record for `www`
4. Wait 15 minutes–24 hours for DNS. HTTPS is issued automatically on Netlify/Vercel/Cloudflare.

For a `.com.bd` domain, registration goes through BTCL-accredited providers and may need
business documents.

---

## Before you go live — essential checklist

- [x] **WhatsApp / phone:** already set to **+880 1976 336 635** (`SHOP_CONTACT` in
      `src/data/shop.ts`). Every order is sent to this WhatsApp number.
- [ ] **Email:** the site currently uses `hello@easysilkroutebd.com` for email orders and the
      footer. Replace it with a real, working inbox (or a Gmail address) before launch, then rebuild.
- [ ] **Address and hours:** replace the Banani demo address and business hours with your real ones.
- [ ] **Products:** real names, prices, descriptions, sizes, stock and photos (currently demo).
- [ ] **Order delivery:** on the confirmation screen the customer taps “Send my order on WhatsApp”;
      the complete order opens in WhatsApp addressed to **+880 1976 336 635**. Test this once from
      your own phone. Keep WhatsApp Business installed and reply quickly. There is no server, so an
      order only reaches you after the customer taps Send.
- [ ] **Payment:** the site takes no online payment. bKash / cash on delivery is confirmed on
      WhatsApp. Add SSLCommerz/bKash/Stripe later if you want online payment.
- [ ] **Policies:** replace the placeholder privacy and terms text with your real business policies,
      and add delivery/refund rules.
- [ ] **Remove demo framing:** the footer and help section reference a demo brand; update the
      testimonials, stats and "4.9 / 5" review claims to real, verifiable numbers.
- [ ] **Trade licence / BIN:** show the legal business name and registration details where required.
- [ ] **Analytics:** add GA4 or Meta Pixel to `index.html` before `</head>` if you use ads.
- [ ] **Test:** place an order on a real phone, check the WhatsApp message, links and images.
- [ ] **Order dashboard:** open `/#admin`, change the demo PIN `1976` in `src/data/orders.ts`, and
      read **`ORDER-DASHBOARD.md`**. By default orders are stored in the browser; connect Supabase to
      collect every customer order automatically in one shared list.
- [ ] **Backup:** keep the source ZIP somewhere safe.

> The source-code download links were removed from the public header/footer for launch, and the
> source ZIP is intentionally **not** deployed with the shop. It lives in the project root as
> `easy-silk-route-bd-source.zip` — keep it somewhere private as your master copy.

---

## Release file you can hand to a developer

`easy-silk-route-bd-source.zip` (project root) contains all React source, product data, this guide
and the Windows fix scripts.

## Quick reference

| I want to… | Do this |
| --- | --- |
| Publish in 2 minutes | Netlify Drop with the `release` folder |
| Update content | edit `src/data/shop.ts`, then change photos in the same file |
| Change colours | `src/index.css` → `@theme` block |
| Change the WhatsApp number | `src/data/shop.ts` → `SHOP_CONTACT.whatsapp` |
| Change shipping charges | `src/data/shop.ts` → `DHAKA_SHIPPING`, `OUTSIDE_SHIPPING`, `FREE_SHIPPING_THRESHOLD` |
| Change the promo code | `src/data/shop.ts` → `PROMO_CODE`, `PROMO_PERCENT` |
| Rebuild locally | `npm run build` → upload the contents of `dist/` |
