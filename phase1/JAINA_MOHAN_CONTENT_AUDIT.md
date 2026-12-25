# Jaina Mohan Caterers & Halwai — Master Content & Asset Audit (Phase 1)

> **Purpose:** Zero-assumption extraction of verified business facts, certifications, menu architecture, copy issues, and missing assets from the official client PDFs in the workspace.
> **Source Files Audited:**
> - `Jaina Mohan Caterers profile (1).pdf` (4 pages)
> - `JAINA MOHAN CATERERS MASTER MENU.pdf` (116 pages)
> - `Print _ Udyam Registration Certificate jaina mohan.pdf` (4 pages)
> - `HACCP JAINA MOHAN CATERERS & HALWAI.pdf` (1 page)
> - `ISO 9001 JAINA MOHAN CATERERS & HALWAI.pdf` (1 page)
> - Current config snapshot: `src/data/siteConfig.json`

---

## 1. Verified Brand, Legal & Contact Identity

| Field | Verified Value (From Official PDFs) | Current `siteConfig.json` Status | Notes / Action |
| :--- | :--- | :--- | :--- |
| **Legal / Brand Name** | Jaina Mohan Caterers & Halwai | Present | Keep consistent across SEO & footer |
| **Short Name** | Jaina Mohan / JMC | Present | — |
| **Owner (Udyam)** | Sanjeev Kumar Jain | Not listed | Confirm if to display on About/Team |
| **Managing Director (Profile/Menu)** | Aayush Jain (MD, JMC) | Present (`founderName`) | Featured quote on Profile p.1 & Menu p.1 |
| **Incorporated / Since** | 17/01/2002 (3 generations Halwai heritage) | Present (`2002`, `22+` yrs) | Update `yearsCount` dynamically or verify `24+` in 2026 |
| **Primary Address** | 25/17/1, Hamam Gate, Chakkipath, Chippitola, Rakabganj, Bijli Ghar Road, Agra, UP - 282001 | Partial (`Rakabganj / Bijli Ghar Road` omitted) | Enrich full address + Map Pin |
| **Map Coordinates (Udyam)** | Lat `27.178634344468747`, Long `78.01318531063717` | Missing | Use for Google Map embed on `/contact` |
| **Secondary Unit (Udyam)** | Akbarpur, Plot No. 24, 25 Khasra 472, Barauli Ahir, Shamshabad Road, Agra - 282001 | Missing | Confirm if kitchen/office unit should appear on Contact/About |
| **Primary Phones** | `+91 7018294946`, `+91 9412159349` | Present | Verified in Profile, Menu & Udyam |
| **Official Email** | `jainamohancaterers12@gmail.com` | **EMPTY (`""`)** | Inject immediately in Phase 2 |
| **Domain in PDF** | `www.jainamohan.in` | Uses `menuslip.vercel.app/...` for CTA | Confirm production domain & MenuSlip integration |
| **Instagram** | `@jmcdelicacy` | Present | Confirm full URL for social icon bar |
| **YouTube** | `Jaina Mohan Caterers` (`+1.3M Views`, `+8.3K Subs`, "#1 Caterers in India on YouTube") | Stat only, no channel URL | Collect exact YouTube channel URL |
| **Google Reviews** | `4.9 ★` (`1,589 Google reviews` on Profile p.1) | Present in `heroStats` | Collect Google Business / Maps embed URL |

### Confidential Data Warning (DO NOT PUBLISH)
`Print _ Udyam Registration Certificate jaina mohan.pdf` (Page 3) contains **PAN (`ABMPJ0261F`), Axis Bank Account Number, IFSC Code, and Turnover figures**. These must **NEVER** be exposed on the public website, `siteConfig.json`, or client-side bundles.

---

## 2. Official Certifications & Compliance Badges

| Credential | Verified Details | Current Website Status | Gap |
| :--- | :--- | :--- | :--- |
| **HACCP** | Cert No: `HACCP/25M03756`, MQA Certification Services (UKAF-CB-011), Initial: 24 Jul 2025, Recert due: 23 Jul 2028. Scope: Corporate, Wedding, Social Event & Concession Catering. | PDF live at `/docs/haccp-certificate.pdf` | Add official badge image if desired |
| **ISO 9001:2015** | Cert No: `QMS/25M03782`, MQA Certification Services (UKAF-CB-011), Initial: 26 Jul 2025, Recert due: 25 Jul 2028. Scope: Corporate, Wedding, Social Event & Concession Catering. | PDF live at `/docs/iso-9001-certificate.pdf` | Add official badge image if desired |
| **FSSAI** | License No: `22718584000117` (from Menu p.116) | Card exists, **FSSAI number missing** (`100% Vegetarian` shown instead) | Display exact FSSAI number `22718584000117` |
| **GSTIN** | `09ABMPJ0261F1ZT` (from Menu p.116) | Missing | Optional in Footer / Corporates / Contact |
| **Udyam (MSME)** | `UDYAM-UP-01-0147699` (Micro Enterprise, Reg: 25/06/2025, NIC 56210 Event Catering) | Missing | Optional badge on About / Corporates (without financial page) |

---

## 3. Extracted Brand Copy Inventory (`Profile` + `Master Menu` pp. 1–5)

1. **MD Pledge Quote (Profile p.1 & Menu p.1):**
   > *"At Jaina Mohan Caterers, we pledge to transform every event into an extraordinary culinary journey with our unparalleled service and exquisite, authentic cuisine. Let us enchant your senses and create unforgettable dining moments for you and your guests."* — **Aayush Jain (MD, JMC)**
2. **Welcome / Intro (Profile p.2 & Menu p.2):** Full-range outdoor & indoor catering for large, mid, or small-sized events, formal and informal gatherings; 3 generations of Halwai background, serving since 2002.
3. **Kitchen / Philosophy (Profile p.3 & Menu p.3):** First kitchen opened in 2002 in Agra; seasonal menus, exquisite flavours, beautiful presentation, ethically produced sustainable ingredients.
4. **Our Services / Our Mission / Our Values / Quality Assurance (Profile pp.3–4 & Menu pp.3–4):** Already adapted in `siteConfig.json`.
   - **Copy Polish Needed:** Source text has minor grammar artifacts carried into `siteConfig.json` or PDF (`"gramps"`, `"halwai's"`, `"menu's"`, `"employ Jain food methodical"`, `"appeasing burp"`). Clean professional English polish recommended while keeping authentic voice.
5. **Metric Discrepancy Flag (Needs Client Confirmation):**
   - **Profile p.1 & Menu p.1:** `+5K Events`, `+1.3M YT Views`, `+8.3K Subs`, `4.9 ★ (1,589 Google reviews)`
   - **Menu p.5 ("Summary"):** `18+ States`, `2800+ Events experience`, `3000+ Satisfied Customers`, `15+ Memorable Experiences`
   - **Action:** Confirm with client whether to use `+5,000 Events` & `18+ States` everywhere and what verified `Satisfied Customers` count to display.

---

## 4. `JAINA MOHAN CATERERS MASTER MENU.pdf` (116 Pages) — Complete Structure

Current `siteConfig.json` only includes **6 starter categories (~37 items)**. The 116-page PDF actually spans **3 distinct culinary pillars** and **35+ sections / 400+ items**:

### Pillar A — Indian Heritage, Chaat Culture, Bakery & Halwai Sweets
| PDF Pages | Category / Section Name | Key Sub-Sections & Contents |
| :--- | :--- | :--- |
| p. 6–7 | **Welcome Snacks** | 28 starters/snacks (Paneer Saucelick, Chilly Paneer, Kalmi Bada, Potali Samosa, Veg. Sizzlers, Grill Paneer, Paneer Tikka Achari, etc.) |
| p. 7–8 | **Welcome Sweets** | 9 mini sweets (Chena Rasbhari, Mini Gulab Jamun, Petha Rasbhari, Badam Ka Badam, Mini Pista Barfi, Mini Kaju Roll/Barfi, etc.) |
| p. 8–9 | **Juices, Shakes & Cold Beverages** | 7 Fresh Juices, 19 Shakes, 6 Cold Beverages (Cold Coffee, Badam Thandai, Dahi Lassi, etc.) |
| p. 10 | **Ice-Cream, Chuski & Hot Drinks/Soups** | Chuski variety, 11 Soups/Shorba, Espresso, Doodh Kadhai Chai, Kashmiri Kahwa, Lemon/Green Tea |
| p. 14 | **Chaat Culture — Old Delhi** | Purani Dilli Kathi Kebab, Navratan Fruit Kulia Chaat, Ram Ladoo, Fatehchand Kachori, Lotan Choley Kulche, Bhola Shankar Kachori |
| p. 16 | **UP Ki Nawaabi Chaat Mehfil** | Rambabu Parathe, Bedmi Poori, Gol Gappe, Moonglet, Moong Dal Paneer Chilla, Rasila Chaat Sangam, Brij Lassi |
| p. 17 | **Banaras & Kanpur Streets** | Banarasi Tamatar Chaat, Khajoor Chaat, Palak Patta Chaat, Gadhbad Chaat, Kanpuri Dhaniya Aloo, Dal Muradabadi |
| p. 18 | **Nawabi Zaayka-e-Lucknow** | Matar Tikki, Chena Dahi Rasgulla Chaat, Gujiya Papri, Laccha Tokri, Thandi Dahi Makhana, English Tawa Dry Fruit Chaat |
| p. 20–21 | **Mumbai Masala Junction** | Sev Puri, Bhel Puri, Pani Puri, Dahi Puri, Mini Vada Pav, Ragda Pattice, Mumbai Chi Bhaji Maska Pav, Misal Pav, Tawa Pulao, Chinese Bhel, Bombay Sandwich, Bun/Ragda Samosa |
| p. 23–24 | **Rangilo Rajasthan Ka Zaykaa** | Kesariya Rajbhog Bhalla, Royal Rajkachori, Dal Moth Kachori, Kanjiwada, Mirchiwada, Kadhi Kachori/Samosa, Papad Chaat, Chana Jor Garam, Shaahi Malai Ghewar Live, Rajwadi Dal Baati Churma, Makhaniya Lassi, Pyaaz Kachori |
| p. 26–27 | **Pind Da Swaad (Punjab) & Bachpan Cart** | Choley Bhature, Amritsari Bhurji, Paneer/Rajma Tikki, Stuffed/Nutri/Bheega Kulcha, Ambala Gol Gappe, Amritsari Aam Papad Cart |
| p. 29 | **Kolkata-e-Khaas** | Puchka, Rasgulla Chaat, Jhal Muri, Victoria Vada, Club Kachori, Churmur, Desi Ghugni, Sprouts Moth Chaat |
| p. 31 | **Gujarat No Swaad** | Masala Dabeli, Jalebi Fafda, Tangy Dhokla Chaat, Khakhra Chaat, Gujarati Thali |
| p. 33 | **MP Ka Shaahi Zaika** | Garadu Chaat, Indori Bhutte Ki Kees, Indori Poha, Khopra Patties, Water Chestnut Chaat, Chuara Chatni Chaat |
| p. 35–36 | **Eat Hatke (Modern Indian Fusion)** | Indo-Mexican Nachos Corn Chaat, Avocado Sev Puri, Waffle Papdi Chaat, Lotus Stem Jhalmuri, Mexican Rajma Tacos, Beetroot Paneer Tikki, Mini Idli Chaat, Cheese Corn Chaat, Russian Fruit Cream, Mediterranean Trio, Thai Raw Papaya Chaat, Achari Paneer Quesadilla |
| p. 38–39 | **Chai Pe Charcha (24 Hour), Maggi, Namkeen & Bakery Snacks** | Kullhad Chai (Adrak/Masala/Elaichi), 4 Maggi variants, 6 Namkeens, 4 Cookies, Puffs, Rusk, Bun Maska, Coleslaw Sandwich, Veg Chips & Makhana |
| p. 57 | **Salads'** | 20+ Pasta salads, Fruit/Russian/Sprout salads |
| p. 58–62 | **Main Course & Desi Rasoi** | Paneer (12), Kofta (5), Tinda (3), Gobhi (5), Hariyali (5), Aloo (3), Dal/Matar/Jhol (15), Desi Rasoi & Health Counter, Parantha (7) & Rice/Pulao (9) |
| p. 63–65 | **Regional Live Counters** | South Indian (16 items + chutneys), Rajasthani (18 items), Punjab Da Dhaba (16 items) |
| p. 66–68 | **The Bakery** | Artisanal Chocolates (8), Pizzas/Garlic Bread/Choco Lava (6), Tarts (4), Mousse (3), Dry Cakes (7), Churros/Dora/Milk Cake/Banana Bread (5), Brownies (3), Cheesecakes (4) |
| p. 69–70 | **Indian Breads (Tandoor Se & Kadhai)** | 15 Tandoori breads + 10 Kadhai breads/kachoris/samosas |
| p. 71–76 | **Halwai Sweets, Halwa, Chhena, Makkhan & Ice Cream** | Dry Fruit Special (18), Ghee Special (19), Hot & Cold Halwa (14), Bengal Ki Bahar & Chhena/Khurchan (20), Makkhan Special & Petha/Fruit Sweets (18), Ice-Cream/Kulfi/Mawa Special (12) |

### Pillar B — `Zestora` — Fusion Chaat (Pages 40–56)
- **16 Signature Molecular / Progressive Chaat Counters** (each with rich preparation description): Nitro-Freeze Fusion Dahi Bhalla Cone, Progressive Waffle Tikki, Progressive Khakhra Chaat, Fusion Motichoor Laddu Chaat, Liquid Nitro-Fried Dhokhla Chaat, Fusion Italian Cone Pizza Chaat, Fusion Nachos Chaat, Progressive Pizza Golgappa Chaat, Fusion Quinoa & Avocado Chaat, Fusion Ghevar Chaat, Fusion Aloo Jalebi Chaat, Nitro-Fried Palak Patta Chaat, Progressive Khasta Tart & Edamame Beans Chaat, Progressive Italian Tacos Chaat, Burrata Cheese Papdi Fusion Chaat, Multigrains Healthy Diet Grilled Chaat.

### Pillar C — `Atlas Table` / `World Cuisine Factory` — Inter-Continental (Pages 77–115)
- **19 Global Live Station Concepts** (Pages 78–115): The Soup Array, Pizza Italiano, Japanese Sushi Yard, Crystal Dimsum, Mediterranean Shawarma, American Grills, Mexican Taco/Burrito/Enchilada/Nachos, Teppanyaki Tok Tok (p.92–93 image), Oriental Wok Station (p.94–95 image), Tapas & Cheese Bar (p.96–97 image), Vietnamese Crystal Rolls (p.98–99 image), Cantonese Crispy Wontons (p.100–101 image), Lasagna & Baked Comforts (p.102–103 image), Italian Pasta Milano (p.104–105 image), The Slider/Burger Zone (p.106–107 image), Vegan Satay / Skewers (p.108–109), The Bao Station (p.110–111), Veggie Subway (p.112–113), Avocado Bay (p.114–115).

---

## 5. Critical Content Quality & Risk Flags (Must Resolve Before Phase 2 Ingestion)

1. **Dietary Contradiction (No Onion / No Garlic vs Menu PDF Text):**
   - Profile p.4 & `siteConfig.json` promise *"100% Pure Veg · No Onion / No Garlic · Jain Specialists"*.
   - However, `MASTER MENU.pdf` explicitly mentions **onion / pyaaz / garlic** in several descriptions (e.g., pp. 17, 20, 21, 23, 24, 27, 31, 35, 36, 65, 91, 99, 113 — *"Pyaar Bhari Pyaaz Kachori"*, *"Onion Chatni"*, *"Garlicky Masala"*, *"Burnt Garlic"*, *"Chilly Garlic Dip"*).
   - **Required Resolution:** Client must confirm whether these dishes are prepared **Jain / No-Onion-Garlic on request** (so we add a clean `Jain / No-Onion-Garlic Available` badge per category/dish instead of misleading copy).
2. **OCR / Spelling Cleanup Required:**
   - Dozens of spelling errors in the source PDF (`VEGETABKES`, `Tindu`, `Mushorom`, `Vaitnamese`, `Mediteraniean`, `Tinny`, `Kasmiri Kawa`, `Mozarella`, `Brei`, `Ementhal`, `Aachari`, `Dhokhla`, `thankimg`). Every category and item must be copy-edited before seeding.
3. **Zero Usable Real Event/Venue/Team Photos in Repo:**
   - `public/images/` is currently **empty**.
   - `Jaina Mohan` logo exists (`public/jmc-logo.png`), and PDF pp. 92–108 contain dish photography (watermarked with `World Cuisine Factory` & `JMC`, including stock photos). We still need **original, unwatermarked client photos** for Hero, About/Team, Dish Categories, Venues, Moments, and Corporate events.
