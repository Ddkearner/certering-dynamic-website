import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Check,
  Send,
  RotateCcw,
  ClipboardList,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Utensils,
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';
import { buildWhatsAppUrl } from '../data/config';
import { submitLead } from '../lib/leadSync';

type MenuMode = 'options' | 'browse' | 'planner';

export function FoodMenuPage() {
  const { config } = useSiteConfig();
  const { foodMenu, brand, contact } = config;
  const [searchParams, setSearchParams] = useSearchParams();

  const paramMode = searchParams.get('mode') as MenuMode | null;
  const paramCat = searchParams.get('cat');
  const paramQuery = searchParams.get('q') || '';

  const resolvedInitialMode: MenuMode =
    paramMode === 'browse' || paramMode === 'planner' || paramMode === 'options'
      ? paramMode
      : paramCat || paramQuery
      ? 'browse'
      : 'options';

  const [mode, setMode] = useState<MenuMode>(resolvedInitialMode);
  const [activePillar, setActivePillar] = useState<string>('All');
  const [activeCatId, setActiveCatId] = useState<string>(paramCat || '');
  const [search, setSearch] = useState<string>(paramQuery);

  // Planner Wizard state
  const [plannerStep, setPlannerStep] = useState<1 | 2>(1);
  const [selectedDishes, setSelectedDishes] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState((foodMenu.locations && foodMenu.locations[0]) || 'Agra');
  const [venue, setVenue] = useState('');
  const [eventType, setEventType] = useState(contact.eventTypes[0] || 'Marriage Related Party');
  const [guests, setGuests] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const m = searchParams.get('mode') as MenuMode | null;
    const c = searchParams.get('cat');
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
    if (c !== null) setActiveCatId(c);
    if (m === 'browse' || m === 'planner' || m === 'options') {
      setMode(m);
    } else if (c || q) {
      setMode('browse');
    }
  }, [searchParams]);

  const switchMode = (nextMode: MenuMode, catId = '') => {
    setMode(nextMode);
    setActiveCatId(catId);
    const nextParams = new URLSearchParams();
    nextParams.set('mode', nextMode);
    if (catId) nextParams.set('cat', catId);
    if (search.trim()) nextParams.set('q', search.trim());
    setSearchParams(nextParams);
  };

  const toggleDish = (dishName: string) => {
    setSelectedDishes((prev) =>
      prev.includes(dishName) ? prev.filter((d) => d !== dishName) : [...prev, dishName]
    );
  };

  const pillars = ['All', 'Indian Heritage & Halwai', 'Zestora Fusion', 'Atlas Table Global'];
  const qLower = search.trim().toLowerCase();
  const todayStr = new Date().toISOString().slice(0, 10);
  const minPax = foodMenu.minPax || 300;

  const pillarFilteredCategories = foodMenu.categories.filter(
    (c) => activePillar === 'All' || c.pillar === activePillar
  );

  const activeCategory = foodMenu.categories.find((c) => c.id === activeCatId);

  const matchedCategories = pillarFilteredCategories
    .filter((cat) => !activeCatId || cat.id === activeCatId)
    .map((cat) => ({
      ...cat,
      items: qLower
        ? cat.items.filter(
            (i) =>
              i.name.toLowerCase().includes(qLower) ||
              (i.description || '').toLowerCase().includes(qLower) ||
              (i.tag || '').toLowerCase().includes(qLower)
          )
        : cat.items,
    }))
    .filter((cat) => cat.items.length > 0);

  const handlePlannerStep1Submit = (e: FormEvent) => {
    e.preventDefault();
    setPlannerStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendPlan = (e: FormEvent) => {
    e.preventDefault();
    void submitLead(
      {
        source: 'Menu Planner',
        name,
        phone,
        email,
        eventDate: date,
        location,
        city: venue ? `${venue} (${location})` : location,
        eventType,
        guests,
        selectedDishes,
        notes: '',
      },
      brand.sheetWebhookUrl
    );
    setSubmitted(true);

    const lines = [
      `Hello ${brand.name},`,
      `I have planned a menu enquiry from your website:`,
      name ? `• Name: ${name}` : '',
      phone ? `• Phone: ${phone}` : '',
      email ? `• Email: ${email}` : '',
      date ? `• Event Date: ${date}` : '',
      location ? `• Location: ${location}` : '',
      venue ? `• Venue: ${venue}` : '',
      eventType ? `• Occasion: ${eventType}` : '',
      guests ? `• Expected Pax: ${guests}` : '',
      selectedDishes.length > 0
        ? `\nSelected Delicacies (${selectedDishes.length}):\n${selectedDishes.map((d) => `- ${d}`).join('\n')}`
        : '\n(Please share your recommended menu packages)',
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(brand.whatsappNumber, lines.join('\n')), '_blank');
  };

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-10">
        {/* Top Header + Mode Switcher */}
        <div className="flex flex-col gap-5 border-b border-[#ECE7DE] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
              {foodMenu.heading}
            </h1>
            <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {foodMenu.subheading}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => switchMode('browse')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                mode === 'browse'
                  ? 'bg-[var(--site-ink)] text-white'
                  : 'border border-[#ECE7DE] bg-white text-[var(--site-ink)] hover:border-[var(--site-accent)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Browse Menu</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('planner')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                mode === 'planner'
                  ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                  : 'border border-[#ECE7DE] bg-white text-[var(--site-ink)] hover:border-[var(--site-accent)]'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>
                Menu Planner{selectedDishes.length > 0 ? ` (${selectedDishes.length})` : ''}
              </span>
            </button>
            {brand.menuUrl && (
              <a
                href={brand.menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] bg-[var(--site-warm-tint)] px-3.5 py-2.5 text-xs font-semibold text-[var(--site-ink)] hover:border-[var(--site-accent)]"
              >
                <span>MenuSlip</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* HUB VIEW (Gala /food-menu Two Circular Choices) */}
        {mode === 'options' && (
          <section className="py-6 text-center space-y-10">
            <div className="mx-auto max-w-xl space-y-2">
              <h2 className="font-display-script text-4xl text-[var(--site-ink)]">
                Food Menu Options
              </h2>
              <p className="text-sm text-[#4B5563]">
                Browse our complete 116-page culinary range segregated across Indian Heritage,
                Zestora Fusion &amp; Atlas Table, OR use our 4-step Menu Planner for your special
                occasion.
              </p>
            </div>

            <div className="mx-auto grid max-w-3xl gap-8 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => switchMode('browse')}
                className="group flex flex-col items-center rounded-3xl border border-[#ECE7DE] bg-white p-8 text-center transition-all hover:-translate-y-1 hover:border-[var(--site-accent)] hover:shadow-lg cursor-pointer"
              >
                <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-[var(--site-ink)] bg-[var(--site-warm-tint)] text-[var(--site-ink)] transition-colors group-hover:border-[var(--site-accent)] group-hover:bg-[var(--site-accent)] group-hover:text-[var(--site-accent-text)]">
                  <BookOpen className="h-12 w-12" />
                </div>
                <h3 className="mt-5 font-display-script text-3xl text-[var(--site-ink)]">
                  Browse Menu
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                  Explore {foodMenu.categories.length} categories &amp; 400+ delicacies across
                  Chaat, Halwai Sweets, Bakery, Zestora &amp; Global Counters.
                </p>
              </button>

              <button
                type="button"
                onClick={() => switchMode('planner')}
                className="group flex flex-col items-center rounded-3xl border border-[#ECE7DE] bg-white p-8 text-center transition-all hover:-translate-y-1 hover:border-[var(--site-accent)] hover:shadow-lg cursor-pointer"
              >
                <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-[var(--site-accent)] bg-[var(--site-warm-tint)] text-[var(--site-ink)] transition-colors group-hover:bg-[var(--site-accent)] group-hover:text-[var(--site-accent-text)]">
                  <ClipboardList className="h-12 w-12" />
                </div>
                <h3 className="mt-5 font-display-script text-3xl text-[var(--site-ink)]">
                  Menu Planner
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
                  Follow a simple 4-step process: share event details, tick your favourite dishes,
                  and receive a tailored quote on WhatsApp.
                </p>
              </button>
            </div>
          </section>
        )}

        {/* BROWSE MENU MODE (Gala /browse-menu + /browse-menu/<category>) */}
        {mode === 'browse' && (
          <section className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {pillars.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setActivePillar(p);
                      setActiveCatId('');
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      activePillar === p
                        ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                        : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[var(--site-ink)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dishes (e.g. Chaat, Sushi, Barfi)..."
                  className="w-full rounded-xl border border-[#ECE7DE] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[var(--site-accent)]"
                />
              </div>
            </div>

            {/* Category Cards Grid when no single category & no search */}
            {!activeCatId && !qLower ? (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {pillarFilteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => switchMode('browse', cat.id)}
                    className="group overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white text-left transition-all hover:-translate-y-0.5 hover:border-[var(--site-accent)] hover:shadow-md cursor-pointer"
                  >
                    {cat.image ? (
                      <SmartImage
                        src={cat.image}
                        alt={cat.name}
                        wrapperClassName="w-full"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-24 items-center justify-between bg-gradient-to-br from-[var(--site-warm-tint)] to-white px-4">
                        <Utensils className="h-6 w-6 text-[var(--site-accent)]" />
                        <span className="rounded-full border border-[#ECE7DE] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#6B7280]">
                          {cat.items.length} items
                        </span>
                      </div>
                    )}
                    <div className="p-4 space-y-1">
                      {cat.pillar && (
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--site-accent)]">
                          {cat.pillar}
                        </p>
                      )}
                      <h3 className="text-sm font-bold text-[var(--site-ink)] group-hover:text-[var(--site-accent)]">
                        {cat.name}
                      </h3>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {activeCategory && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ECE7DE] bg-white px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => switchMode('browse', '')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[var(--site-ink)] hover:border-[var(--site-accent)] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>All Categories</span>
                      </button>
                      <h2 className="text-base font-extrabold text-[var(--site-ink)] sm:text-lg">
                        Food Items — {activeCategory.name}
                      </h2>
                    </div>
                    {selectedDishes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('planner');
                          setPlannerStep(2);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--site-accent)] px-4 py-2 text-xs font-bold text-[var(--site-accent-text)] cursor-pointer"
                      >
                        <span>Review {selectedDishes.length} Selected</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {matchedCategories.length === 0 ? (
                  <div className="rounded-2xl border border-[#ECE7DE] bg-white p-10 text-center space-y-3">
                    <p className="text-sm text-[#6B7280]">No dishes matched “{search}”.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setActiveCatId('');
                      }}
                      className="text-xs font-bold text-[var(--site-accent)] hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  matchedCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-[#F3EFE6] pb-2.5">
                        <h3 className="text-base font-bold text-[var(--site-ink)]">{cat.name}</h3>
                        <span className="text-xs font-medium text-[#6B7280]">
                          {cat.items.length} delicacies
                        </span>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {cat.items.map((dish) => {
                          const picked = selectedDishes.includes(dish.name);
                          return (
                            <div
                              key={dish.name}
                              className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                                picked
                                  ? 'border-[var(--site-accent)] bg-[var(--site-warm-tint)]'
                                  : 'border-[#ECE7DE] bg-white'
                              }`}
                            >
                              {dish.image && (
                                <SmartImage
                                  src={dish.image}
                                  alt={dish.name}
                                  wrapperClassName="mb-3 rounded-lg"
                                  className="h-36 w-full object-cover"
                                />
                              )}
                              <div className="space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="text-sm font-bold text-[var(--site-ink)]">
                                    {dish.name}
                                  </h4>
                                  {dish.tag && (
                                    <span className="shrink-0 rounded bg-[var(--site-warm-tint)] px-2 py-0.5 text-[10px] font-bold text-[var(--site-accent)] border border-[#ECE7DE]">
                                      {dish.tag}
                                    </span>
                                  )}
                                </div>
                                {dish.description && (
                                  <p className="text-xs leading-relaxed text-[#6B7280]">
                                    {dish.description}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleDish(dish.name)}
                                className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                  picked
                                    ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                                    : 'border border-[#ECE7DE] bg-white text-[#374151] hover:border-[var(--site-accent)]'
                                }`}
                              >
                                {picked ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Shortlisted</span>
                                  </>
                                ) : (
                                  <span>+ Add to Menu Plan</span>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {/* MENU PLANNER MODE (Gala 4-Step Wizard: Step 1 Form -> Step 2 Checklist -> Submit) */}
        {mode === 'planner' && (
          <section className="space-y-8">
            {/* 4-Step Visual Process */}
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--site-ink)]">
                    {foodMenu.plannerHeading}
                  </h2>
                  <p className="text-xs text-[#6B7280] sm:text-sm">{foodMenu.plannerSubheading}</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPlannerStep(1)}
                    className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                      plannerStep === 1
                        ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                        : 'border border-[#ECE7DE] bg-white text-[#4B5563]'
                    }`}
                  >
                    Step 1: Event Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlannerStep(2)}
                    className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                      plannerStep === 2
                        ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                        : 'border border-[#ECE7DE] bg-white text-[#4B5563]'
                    }`}
                  >
                    Step 2: Mark Delicacies ({selectedDishes.length})
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {foodMenu.steps.map((s) => (
                  <div
                    key={s.step}
                    className="rounded-xl border border-[#ECE7DE] bg-[var(--site-warm-tint)] p-4 space-y-1.5"
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--site-accent)] text-xs font-bold text-[var(--site-accent-text)]">
                      {s.step}
                    </span>
                    <h3 className="text-sm font-bold text-[var(--site-ink)]">{s.title}</h3>
                    <p className="text-xs leading-relaxed text-[#4B5563]">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {plannerStep === 1 ? (
              <form
                onSubmit={handlePlannerStep1Submit}
                className="mx-auto max-w-3xl rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8 space-y-5 shadow-xs"
              >
                <div>
                  <h3 className="font-display-script text-3xl text-[var(--site-ink)]">
                    Please fill up the form
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Share your event details first, then pick your preferred dishes across all{' '}
                    {foodMenu.categories.length} categories.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Email Id *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Contact No. *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Date of Event *</label>
                    <input
                      type="date"
                      required
                      min={todayStr}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Location *</label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    >
                      {(foodMenu.locations || ['Agra', 'Outside Agra / Outstation']).map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Venue *</label>
                    <input
                      type="text"
                      required
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="Hotel / Lawn / Banquet name"
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">Occasion / Event *</label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    >
                      {contact.eventTypes.map((ev) => (
                        <option key={ev} value={ev}>
                          {ev}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#374151]">
                      No of Pax * <span className="text-[#6B7280]">[Min {minPax} recommended]</span>
                    </label>
                    <input
                      type="number"
                      required
                      min={50}
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      placeholder={`e.g. ${minPax}`}
                      className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setPlannerStep(2)}
                    className="text-xs font-semibold text-[#6B7280] hover:text-[var(--site-ink)] cursor-pointer"
                  >
                    Skip to dish selection →
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3 text-sm font-bold text-[var(--site-accent-text)] hover:opacity-90 cursor-pointer"
                  >
                    <span>Next: Mark Your Delicacies</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8 space-y-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search dishes to tick (e.g. Zestora, Paneer, Barfi)..."
                        className="w-full rounded-xl border border-[#ECE7DE] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[var(--site-accent)]"
                      />
                    </div>
                    {selectedDishes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedDishes([])}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[var(--site-ink)] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Clear ({selectedDishes.length})</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {pillars.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setActivePillar(p)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                          activePillar === p
                            ? 'bg-[var(--site-ink)] text-white'
                            : 'border border-[#ECE7DE] bg-white text-[#4B5563]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-5">
                    {matchedCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-[#F3EFE6] pb-2">
                          <h3 className="text-sm font-bold text-[var(--site-ink)] sm:text-base">
                            {cat.name}
                          </h3>
                          <span className="text-xs text-[#6B7280]">{cat.items.length} items</span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {cat.items.map((dish) => {
                            const picked = selectedDishes.includes(dish.name);
                            return (
                              <button
                                key={dish.name}
                                type="button"
                                onClick={() => toggleDish(dish.name)}
                                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
                                  picked
                                    ? 'border-[var(--site-accent)] bg-[var(--site-warm-tint)] text-[var(--site-ink)]'
                                    : 'border-[#ECE7DE] bg-white text-[#374151] hover:border-[#D1D5DB]'
                                }`}
                              >
                                <span>{dish.name}</span>
                                {picked && (
                                  <Check className="h-4 w-4 shrink-0 text-[var(--site-accent)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <form
                    onSubmit={handleSendPlan}
                    className="sticky top-28 rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold text-[var(--site-ink)]">
                          Your Menu Slip
                        </h3>
                        <p className="text-xs text-[#6B7280]">
                          {selectedDishes.length > 0
                            ? `${selectedDishes.length} delicacies shortlisted`
                            : 'Tick dishes on the left or submit general request'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPlannerStep(1)}
                        className="text-xs font-semibold text-[var(--site-accent)] hover:underline cursor-pointer"
                      >
                        Edit Info
                      </button>
                    </div>

                    {(!name || !phone || !date || !venue) && (
                      <div className="space-y-2.5 border-t border-[#F3EFE6] pt-3">
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name *"
                          className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs outline-none focus:border-[var(--site-accent)]"
                        />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Contact No. *"
                          className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs outline-none focus:border-[var(--site-accent)]"
                        />
                        <input
                          type="date"
                          required
                          min={todayStr}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs outline-none focus:border-[var(--site-accent)]"
                        />
                        <input
                          type="text"
                          required
                          value={venue}
                          onChange={(e) => setVenue(e.target.value)}
                          placeholder="City / Venue *"
                          className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs outline-none focus:border-[var(--site-accent)]"
                        />
                      </div>
                    )}

                    {name && venue && (
                      <div className="rounded-xl bg-[var(--site-warm-tint)] p-3 text-xs text-[#374151] space-y-0.5">
                        <p className="font-bold text-[var(--site-ink)]">
                          {name} · {phone}
                        </p>
                        <p>
                          {eventType} · {guests || minPax} Pax
                        </p>
                        <p>
                          {venue} ({location}) · {date}
                        </p>
                      </div>
                    )}

                    {selectedDishes.length > 0 && (
                      <div className="max-h-44 overflow-y-auto rounded-xl border border-[#F3EFE6] p-3 text-xs text-[#4B5563] space-y-1">
                        {selectedDishes.map((d) => (
                          <div key={d} className="flex items-center justify-between gap-2">
                            <span className="truncate">• {d}</span>
                            <button
                              type="button"
                              onClick={() => toggleDish(d)}
                              className="text-[10px] font-bold text-[#9CA3AF] hover:text-[#111827] cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {submitted && (
                      <p className="rounded-lg bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#15803D]">
                        Enquiry logged! WhatsApp menu slip opened.
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-4 py-3 text-sm font-bold text-[var(--site-accent-text)] hover:opacity-90 cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Menu Enquiry</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
