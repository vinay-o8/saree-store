# Polyester & Reshmi Sarees – Full-Stack E-Commerce

React + Tailwind (Vercel) · Node/Express (Render) · MongoDB Atlas · Razorpay · Cloudinary

## 1. Prerequisites
Node 18+, a MongoDB Atlas cluster, Razorpay test keys, a Cloudinary account, an SMTP account (e.g. Gmail app password / Brevo).

## 2. Local setup
```bash
# Backend
cd server
cp .env.example .env      # fill in values
npm install
npm run seed              # creates super-admin, categories, sample sarees
npm run dev               # http://localhost:5000

# Frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```
Seeded admin login: values of `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`. Admin login lives at `/admin/login`. **Change the password after first login.**

## 3. Project structure
```
server/  models/ (13 schemas) · routes/ · middleware/ (JWT, roles, permissions) · utils/ (stock, mail)
client/  pages/ (customer) · pages/admin/ · context/AuthContext · utils/api
```

## 4. Feature checklist
**Customer site:** home (banners, new arrivals, best sellers, Polyester/Reshmi rows, offers, testimonials, contact), shop with filters + sorting + pagination, SEO product pages (title, meta, JSON-LD), cart (limits enforced), checkout (saved addresses, coupons, Razorpay, COD), register/login/remember-me/forgot/reset/email verify, account (profile, password, addresses, orders, wishlist), order tracking timeline, cancel, invoice (print/save PDF), reviews (after delivery), WhatsApp button + share, newsletter, contact/feedback, About, FAQ, policies.

**Admin (`/admin/login`):** dashboard stats + chart; products (add/edit/remove/restore/permanent delete, multi-image via Cloudinary); inventory (per-saree stock, purchase limit, alert level, max stock, +/- and set, full history); orders (search, filters, status updates with customer emails, cancel/return restores stock, invoice); customers (search, detail, activate/deactivate); reports (daily/weekly/monthly/yearly, best sellers, categories, payments, revenue vs estimated profit, CSV export that opens in Excel); settings (business info, logo, delivery charges, COD, banners, policies, coupons, extra admin accounts with permissions).

## 4b. Known limits / next steps
- Not yet run end-to-end against a live MongoDB/Razorpay by the author: do a full test in Razorpay test mode (UPI/card) before launch.
- Cart is stored in the browser (prices/stock are always re-validated by the server at order time).
- Categories are seeded (Polyester, Reshmi); there is no category-editor screen yet.
- No automated tests yet; add Jest/Supertest for the order and stock flows.
- Online orders left unpaid for 30 minutes are auto-cancelled and their stock released.
- Razorpay webhooks (for users who close the tab mid-payment) are a recommended addition for production.

## 5. Deployment
1. **MongoDB Atlas**: create cluster, add DB user, allow Render's IPs (or 0.0.0.0/0 for testing), copy URI to `MONGO_URI`.
2. **Render** (Web Service): root `server`, build `npm install`, start `npm start`. Add every var from `.env.example`. Set `CLIENT_URL` to your Vercel URL.
3. **Vercel**: root `client`, framework Vite. Set `VITE_API_URL` to `https://<your-render-app>.onrender.com/api`. `vercel.json` handles SPA routing.
4. Switch Razorpay to live keys only after test-mode checkout works end to end.

## 6. Security notes
Prices and totals are always recomputed on the server. Stock is decremented with an atomic conditional update (`stock >= qty`), so two buyers can't take the last piece. Admin APIs require a JWT whose role is `admin`/`superadmin` *and* a matching DB record. Helmet, rate limiting, mongo-sanitize and validation are enabled.
