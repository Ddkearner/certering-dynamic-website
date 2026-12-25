# Phase 1 — Gala Caterers DOM, Forms & Subpage Flows Supplement

> Closes the remaining DOM gaps from the initial Markdown scrape (`phase1/4dddd26d...`) using direct HTML inspection + the 9 uploaded full-page screenshots.

---

## 1. Header Navigation & Search Flow (Observed on `/home` & `/plan-menu`)
- **Hamburger Menu Links:** `Home`, `About Us`, `Food Menu`, `Venues`, `Moments`, `Contact Us`, `CORPORATES`.
- **Top Utility Strip:** WhatsApp share link, Facebook link, Google Play App link, Click-to-Call (`tel:`), Veg badge (`We Serve Only Vegetarian Food`).
- **Header Search Form (`search-query`):**
  - Input: `name="query"`, `placeholder="Search Food Item"`
  - Action: `browse-menu/search` (navigates to search results across food items).
  - **Jaina Mohan Mapping:** Header search input should route cleanly to `/menu?q=<query>` (`FoodMenuPage.tsx` already reads `?q=`).

---

## 2. `/plan-menu` Step-1 Form Structure (Hidden in Markdown, Extracted from DOM)
Heading: `Please fill up the form` (`id="submit_step"`):
1. `Name` (`name="name"`, required)
2. `Email Id.` (`name="email"`, required email)
3. `Contact No.` (`name="phone"`, required number)
4. `Date of Event` (`name="doe"`, `<input type="date" min="today">`, required)
5. `Location` (`name="location"`, `<select>`: `"Mumbai"` | `"Outside Mumbai"`) -> adapt for Jaina Mohan (`"Agra"` | `"Outside Agra / Outstation"`)
6. `Venue` (`name="venue"`, required text)
7. `Event` (`name="event"`, required text)
8. `No of Pax` (`name="nop"`, required number with minimum threshold indicator `[ Minimum 300 ]`)
9. Submit button: `Next` -> advances to Step 2 (`Mark your delicacies`).

---

## 3. `/browse-menu/<category>` Pattern (Observed on `/browse-menu/starters`)
- Breadcrumb / Heading: `Food Items - <Category Name>` (e.g., `Food Items - Starters`).
- **UX Pattern:** Category grid on `/browse-menu` shows category thumbnails + titles -> clicking any category opens the dish cards for that category with dish photos & names (and `"New Uploads"` badge/category).

---

## 4. `/corporates` Exact Content & Sections (Extracted from DOM + Screenshot #9)
1. **Hero Banner + Intro Paragraph:** Explains end-to-end corporate catering (food preparation, presentation, setup, staff management).
2. **`You May Rely on us for..` (6 Event Cards):**
   - `Board Meetings`, `Conferences`, `Company Meetings`, `Corporate Parties`, `Product launches`, `Exhibitions & fairs`.
3. **`Why Gala Caterers?` (6 USP Blocks with Icons):**
   - Food quality, qualified & trained staff, Indian + global menu, decades of experience, experienced event managers, strictest hygiene levels.
4. **Corporate Client Logos Grid (3×3):** 9 corporate client logos (`Parle Agro`, `Reliance`, `Godavri Paints`, etc.) — **Needs authentic Jaina Mohan corporate client logos in Phase 2/4.**

---

## 5. `/contact-us` Form Fields (Observed in Screenshot #8)
- **Contact Info + Embedded Google Map** side by side.
- **2-Column Contact Form:** `Name *`, `Phone No. *`, `Email Id. *`, `Occasion *`, `Query *`, `Send` button.
