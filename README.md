# Vinny Brother — Digital Solutions for Local MSMEs, Small Businesses, Rural Economy & Startups

A 7-page, SEO-first static website for **Vinny Brother** (`www.vinnybrother.com`, `+91 95340 60356`) tailored specifically for **local MSMEs, small businesses, rural economy entrepreneurs, and startups**.

## Rearranged 4-Service Structure
1. **`web-development.html` — 01 / Digital Presence:** Google Business Profile (Maps), Fast Websites & Online Stores, Local SEO (Starter kits from ₹4,999; Websites from ₹12,000)
2. **`marketing-seo.html` — 02 / Customers & Local Ads:** Pin-code & Regional Ads (Google, Facebook, Instagram, YouTube), IndiaMART/Justdial Listings, CRM Leads (Plans from ₹7,500/mo)
3. **`creative-branding.html` — 03 / Brand, Posters & Reels:** Logo & Brand Kit (from ₹4,999), Daily & Festival Offer Posters, Social Media, Short Reels Videos
4. **`consulting.html` — 04 / WhatsApp, AI & Consulting:** WhatsApp Automation & Digital Catalogs (from ₹7,500), AI Helpers, One-Screen Business Dashboard, MSME Consulting
- **`index.html`** — Homepage with Animated 4-Slide Showcase Carousel, Audience Overview Strip, Rearranged 4 Services, INR Growth Calculator, Live Work Details, MSME/Startup INR Pricing (`₹7,500` / `₹18,000` / `₹35,000`), Free Checkup Form, and FAQ
- **`about.html`** — Work & Results (Active Client Work + Filterable MSME/Rural/Startup Case Studies)
- **`contact.html`** — Direct Call/WhatsApp + Dedicated 48-Hour Free Growth Checkup Form
- **`google-apps-script/Code.gs`** — Ready-to-deploy Google Apps Script webhook to save website leads directly into your Google Sheet (`Website Leads` tab)

## Connect Contact Forms to Your Google Sheet (1-Minute Setup)
1. Open your Google Sheet (`Website Leads` tab is already created and formatted).
2. Click **Extensions → Apps Script**.
3. Copy and paste the contents of `google-apps-script/Code.gs` and click **Save**.
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Authorize access, copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`), and paste it into `const GOOGLE_SHEET_WEBHOOK_URL = '...'` at the top of `assets/js/app.js`.
