# Phase 1 — Reference Audit, Architecture Gap Matrix & Dynamic SOW Scope

> **Project:** Jaina Mohan Caterers & Halwai — Fully Dynamic Website
> **Reference Benchmark:** `https://www.galacaterers.in/` (all 9 live screens + scraped HTML/MD/JSON in `phase1/`)
> **Existing Workspace Stack:** React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + React Router v7 + Firebase (Firestore + Storage + Auth) + Vercel

---

## 1. Non-Negotiable Principles (Quality Moat)
1. **Benchmark Structure, Never Steal Brand Assets:** Gala Caterers' page architecture, navigation flows, and section layouts are the functional/structural blueprint. All photos, phone numbers, Mumbai venues, testimonials, and brand copy MUST be 100% authentic Jaina Mohan assets.
2. **100% Dynamic via `/manage`:** Every visible heading, paragraph, photo, stat, category, dish, venue, corporate client logo, testimonial, social link, and contact detail must be editable from `/manage` without touching code.
3. **Sign-Off Before Build:** Any open visual or functional decision in Section 5 must be locked before Phase 2/4 implementation starts.

---

## 2. Reference (`galacaterers.in`) Page-by-Page Breakdown vs Current Repo

### Global Chrome (`Header`, `Drawer`, `Search`, `Footer`)
| Gala Reference Element (Observed in Screenshots) | Current Repo (`Navbar.tsx` / `Footer.tsx`) | Gap / Required Action |
| :--- | :--- | :--- |
| **Top Utility Bar:** Left Hamburger drawer toggle; Right WhatsApp share, Facebook, Play Store app link, Click-to-Call phone, Green Veg Dot + *"We Serve Only Vegetarian Food"* | Not present; standard horizontal sticky navbar (`Home`, `About`, `Food Menu`, `Venues`, `Moments`, `Corporates`, `Contact`) + CTA (`Plan Your Menu`) | Add top Veg/Jain strip + WhatsApp/Instagram/YouTube/Call icons (all dynamic from `brand` config). Decide if Hamburger + Horizontal Nav both stay or responsive only |
| **Brand Header:** Centered/Left Logo + Cursive Tagline + **Mascot Character** (`chef.png`) + **`Search Food Item` input bar** | Has Logo + `shortName`; **NO header Search bar**, **NO mascot** | Add Header `Search Food Item` bar routing to `/menu?q=...` (FoodMenuPage already supports `?q=`!). Decide on mascot usage |
| **Footer:** Centered divider line + Cursive Signature Quote + Bottom bar (`© Copyright` left + credits right) | 3-column footer (Brand/Address/Diet, Explore links, Direct Line) + bottom quote (`brand.footerQuote`) | Keep clean 3-column footer + prominent signature quote band matching Gala's emotional sign-off |

---

### Page 1: Home (`/home` -> `/`)
| Gala Section (Screenshot #1) | Current `HomePage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **1. Full-width Hero Image Slider** (5 slides, left/right arrows) | Static 2-column split hero (`heroImage` currently `""` -> SkeletonBox) + floating 3-stat card | Upgrade `heroSlides: SlideItem[]` (supports 1–5 dynamic slides with image, caption, CTA) or confirm Gala full-width slider vs split hero |
| **2. Welcome Intro Block** (Cursive H1 + Subhead + Intro para + `About Us` button) | Embedded in split hero + Section 2 (`aboutSummary`) | Make `welcomeEyebrow`, `welcomeHeading`, `welcomeTagline`, `welcomeBody`, `aboutCtaLabel` dynamic |
| **3. "Spice Up Your Occasions..."** (6 photo-overlay cards in 3x2 grid + `"And lots More..."`) | Text-only link pills (`occasions: string[]`) | Upgrade `occasions` from `string[]` to `{ title: string; image: string; link?: string }[]` so each occasion shows a rich photo card |
| **4. Blue Milestone Ribbon Band** (3 horizontal staggered pill bars: *"Since 1977"*, *"50,000+ events"*, *"10,000+ customers"*) | Currently `heroStats` (`1,589 Reviews`, `+5K Events`, `+1.3M Views`) inside hero | Add dynamic `milestones: { text: string; style?: 'gold' \| 'white' \| 'muted' }[]` band |
| **5. Food Category Highlights** (6 photo cards with count overlays: `100+ Juice & Mocktails`, `300+ Indian Sweets`, `500+ Indian Dishes`, etc. + `View Menu` CTA) | Interactive category tabs + 2x2 dish preview cards (`dish.image` currently empty) | Support both **6 Highlight Count Cards** (matching Gala home) and interactive dish preview, fully driven by `home.categoryHighlights` + `foodMenu.categories` |
| **6. "Our Clients Say..."** (3 bordered speech-bubble quote cards with author + company/city) | Empty (`testimonials: []` -> 3 pulsing skeletons) | Seed real verified client reviews; keep CRUD in `/manage` |

---

### Page 2: About Us (`/about-us` -> `/about`)
| Gala Section (Screenshot #5) | Current `AboutPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **1. Intro Split** (Left catering photo + Right 2 intro paragraphs) | Text-only intro paragraphs (no photo) | Add `about.introImage` + `about.introParagraphs` |
| **2. `Our Services` + 3-Col (`Our Mission`, `Our Values`, `Quality Assurance`)** | 2x2 card grid + Founder blockquote | Match Gala's centered `Our Services` + 3-column `Mission / Values / Quality` + Jaina Mohan's unique **MD Quote** & **Official Certifications (HACCP, ISO 9001, FSSAI, Udyam)** |
| **3. `Our Team`** (Intro + 1 Lead Founder photo card + 6 Leadership photo cards row + 4 circular icon stats: Managers, Chefs, Attendants, Waiters) | Only `teamStats` text cards (no team member photos, no `about` CMS tab!) | Add `about.teamMembers: { name: string; role: string; image: string; isLead?: boolean }[]` + team count icons + **new `About` tab in `/manage`** |

---

### Page 3: Food Menu (`/food-menu`, `/browse-menu`, `/menu-planner`, `/plan-menu` -> `/menu`)
| Gala Flow (Screenshots #2, #3, #4) | Current `FoodMenuPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **`/food-menu` Hub:** 2 big circular choices — **Browse Menu** vs **Menu Planner** | Single combined page | Add clear 2-mode switcher / hub (`Browse Menu` tab/view + `Menu Planner` tab/view) + option to link external MenuSlip |
| **`/browse-menu` + `/browse-menu/<slug>`:** 4-column category photo grid -> opens dedicated category view showing individual dish cards with photos | Flat text pill buttons; **dish images & category images not rendered** | Add `image` & `slug` to `DishCategory`, render category visual grid + category drill-down with dish photos, search (`?q=`), and dietary tags (`Jain Available`, `Signature`) |
| **`/menu-planner` + `/plan-menu`:** 4-step visual process -> `Plan Now` -> Event form -> Tick delicacies -> Submit | Already has 4-step cards + dish checklist + WhatsApp & Firestore lead sync | Enhance with step-by-step wizard UX (Event Details -> Mark Delicacies across full 116-page catalog -> Review Slip & Send to WhatsApp / Firestore / Google Sheet) + **Scale fix:** migrate large menu catalog cleanly so Firestore 1 MB doc limit isn't stressed |

---

### Page 4: Venues (`/venues`)
| Gala Section (Screenshot #6) | Current `VenuesPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **1. `Associated With`:** 3-col photo cards (Venue Image, Name, Area, Phone) | Cards exist (`featuredVenues: []`), **no `image` field**, currently showing 3 skeletons | Add `image` to `VenueCard` + seed real Agra/UP/destination associated venues |
| **2. `Other Venues`:** 3-column text directory grouped by Zone/City (`Name + Phone`) | Flat `citiesServed` pill badges only | Add `venueDirectory: { region: string; venues: { name: string; phone?: string }[] }[]` editable in `/manage` |

---

### Page 5: Captured Moments (`/moments`)
| Gala Section (Screenshot #7) | Current `EventsPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **4-col photo grid + Lightbox zoom + `View More` load-more pagination** | 3-col grid + category filter (`All`, `Wedding`, `Live Counters`, `Corporate`) + Lightbox; **`items: []` (6 skeletons)** | Keep category filter + lightbox, add `View More` pagination for large galleries, optional YouTube video embeds (`+1.3M views`), and seed real client media |

---

### Page 6: Corporates (`/corporates`)
| Gala Section (Screenshot #9) | Current `CorporatesPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **1. Full-width Corporate Hero Image + Intro para** | 2-col hero (`corporates.image` empty -> SkeletonBox) | Support full-width banner or split hero with real photo |
| **2. `You May Rely on us for..`** (6 photo-overlay tiles: Board Meetings, Conferences, etc.) | Text-only boxes (`relyOnItems: string[]`) | Upgrade to `{ title: string; image: string }[]` photo cards |
| **3. `Why <Brand>?`** (6 icon-centered USP blocks) | 4 text checkmarks | Expand to 6 USP cards (including HACCP, ISO 9001:2015, FSSAI, Pure Veg/Jain, Pan-India 18+ States) |
| **4. Corporate Client Logos (`You May Rely on us for..`)** (3x3 logo grid) | **Missing completely** | Add `corporates.clientLogos: { name: string; logoUrl: string }[]` + **new `Corporates` tab in `/manage`** |

---

### Page 7: Contact Us (`/contact-us` -> `/contact`)
| Gala Section (Screenshot #8) | Current `ContactPage.tsx` | Gap & Dynamic Spec |
| :--- | :--- | :--- |
| **1. `Contact Information`:** Left Address/Phone/Email with icons + **Right Embedded Google Map** | Has Address/Phone/Hours card; **`brand.email` empty**; **NO Google Map embed** | Inject `jainamohancaterers12@gmail.com` + Unit 2 option + **Google Map embed** (`27.178634, 78.013185`) |
| **2. `Contact Form`:** Name, Phone, Email, Occasion, Query -> Submit | Name, Event Date, City/Venue, Guests, Event Type, Notes -> Firestore + Sheet + WhatsApp | Add `Phone *` & `Email` fields (crucial for lead follow-up!) + inline confirmation state + **new `Contact & About` editing in `/manage`** |

---

### Page 8: Dynamic Admin CMS (`/manage`) — Current Gaps
Currently `ManagePage.tsx` supports tabs: `home`, `menu`, `moments`, `venues`, `testimonials`, `brand`, `theme`, `sheets`, `settings` + Lead Viewer/CSV Export + Google Auth + Editor Allowlist (`courso.000.pe@gmail.com`).
**Missing CMS Controls to make the site 100% dynamic:**
1. **`About` Tab:** Edit intro photo, paragraphs, founder quote, Mission/Values/Services/Quality, Team members (photos + roles), Team counters, Credentials/Certificates.
2. **`Corporates` Tab:** Edit corporate hero image, intro, "Rely on us" photo cards, 6 "Why Us" points, and Corporate Client Logos.
3. **`Contact` Tab:** Edit office hours, map embed URL/coordinates, event type dropdown options, and secondary kitchen unit.
4. **Security & Handover:** Update `firestore.rules` primary admin / add Jaina Mohan official admin Gmail, add Firebase `storage.rules`, and review `siteLeads` validation (e.g., phone field).

---

## 3. Master Phased Execution Roadmap (Zero Shortcuts)

| Phase | Goal | Exit Gate / Deliverable |
| :--- | :--- | :--- |
| **Phase 1 (Current)** | Discovery, Gala Reference Audit, Jaina Mohan PDF Extraction, Dynamic SOW | `JAINA_MOHAN_CONTENT_AUDIT.md` + `PHASE1_AUDIT_AND_SCOPE.md` **Approved** |
| **Phase 2** | Client Asset Collection + PDF Menu Cleanup & Structured Data Seeding | All copy proofread (Jain/No-Onion-Garlic clarified), 116-page menu JSON + verified photos ready |
| **Phase 3** | Data Schema, Firestore Scalability & Security Rules (`siteConfig.ts`, `firestore.rules`, `storage.rules`) | TypeScript schema updated, large menu storage strategy locked, zero rule gaps |
| **Phase 4** | Page-by-Page Frontend Build (Global Chrome -> Home -> About -> Menu/Planner -> Venues -> Moments -> Corporates -> Contact) | Every page matches approved layout with zero empty skeletons |
| **Phase 5** | `/manage` Full Dynamic CMS Completion | Client can edit **100% of all 7 public pages** + leads + theme from `/manage` |
| **Phase 6** | QA, Responsive, SEO (`sitemap`, `robots`, OG tags), Performance & Security Audit | `tsc` + `vite build` pass, Lighthouse >90, all forms/uploads tested on mobile & desktop |
| **Phase 7** | Production Deployment (Vercel + Custom Domain + Firebase Prod) & Client SOP Handover | Live site verified + `/manage` training guide delivered |

---

## 4. Open Decisions Needed Before Starting Phase 2 (Client / User Sign-Off)

1. **Theme & Mascot Direction:**
   - **Option A:** Modernized Gala Layout using **Jaina Mohan Royal Halwai Palette** (Saffron/Gold `#F5A623` + Warm Ivory `#FFFBF2` + Charcoal Ink — matches their Profile PDF & logo) — **Recommended for quality moat**.
   - **Option B:** Exact **Gala Blue (`#0D55A1`) + White + Mascot (`chef.png`)** clone look.
2. **Menu Planner Scope:**
   - Keep **both** built-in 4-step interactive Menu Planner (116-page catalog -> WhatsApp + Firestore Lead) AND external `MenuSlip` CTA, OR make built-in Menu Planner the primary `Plan Your Menu` flow?
3. **Metric Standardization:**
   - Confirm exact numbers to display: `+5,000 Events`, `18+ States`, `4.9 ★ (1,589 Google Reviews)`, `+1.3M YT Views`, `22+` vs `24+ Years (Since 2002)`, and Team Counts (Managers / Chefs / Attendants / Waiters).
4. **Dietary Copy Policy on Master Menu:**
   - Confirm how to handle items in `MASTER MENU.pdf` that mention onion/garlic (e.g., tag dishes as `Jain Option Available` vs `Regular Pure Veg` or sanitize descriptions to No-Onion-No-Garlic).
5. **Client Intake Pack (Needed for Phase 2–4):**
   - Original photos (Hero/Buffet slides, About/Team portraits, Occasion cards, Venues, Moments gallery, Corporate setup, Corporate client logos).
   - List of Agra & pan-India **Associated Venues** + **Client Testimonials** (text + author + city).
   - Client's official Google account email for `/manage` primary admin access + target domain (`jainamohan.in`?).
