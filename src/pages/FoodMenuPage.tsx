import { useState, useEffect, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Check, Send, RotateCcw } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../data/config';
import { submitLead } from '../lib/leadSync';

export function FoodMenuPage() {
  const { config } = useSiteConfig();
  const { foodMenu, brand } = config;
  const [searchParams] = useSearchParams();

  const initialCat = searchParams.get('cat') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [activeCat, setActiveCat] = useState(initialCat);
  const [search, setSearch] = useState(initialQuery);
  const [selectedDishes, setSelectedDishes] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [city, setCity] = useState('');
  const [guests, setGuests] = useState('');

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('cat');
    if (q !== null) setSearch(q);
    if (c) setActiveCat(c);
  }, [searchParams]);

  const toggleDish = (dishName: string) => {
    setSelectedDishes((prev) =>
      prev.includes(dishName) ? prev.filter((d) => d !== dishName) : [...prev, dishName]
    );
  };

  const qLower = search.trim().toLowerCase();
  const visibleCategories = foodMenu.categories
    .filter((cat) => activeCat === 'all' || cat.id === activeCat)
    .map((cat) => ({
      ...cat,
      items: qLower
        ? cat.items.filter((i) => i.name.toLowerCase().includes(qLower))
        : cat.items,
    }))
    .filter((cat) => cat.items.length > 0);

  const handleSendPlan = (e: FormEvent) => {
    e.preventDefault();
    void submitLead(
      {
        source: 'Menu Planner',
        name,
        eventDate: date,
        city,
        eventType: 'Menu Planner Enquiry',
        guests,
        selectedDishes,
        notes: '',
      },
      brand.sheetWebhookUrl
    );

    const lines = [
      `Hello ${brand.name},`,
      `I have planned a menu enquiry from your website:`,
      name ? `• Name: ${name}` : '',
      date ? `• Event Date: ${date}` : '',
      city ? `• City / Venue: ${city}` : '',
      guests ? `• Expected Guests: ${guests}` : '',
      selectedDishes.length > 0
        ? `\nSelected Delicacies (${selectedDishes.length}):\n${selectedDishes.map((d) => `- ${d}`).join('\n')}`
        : '\n(Please share your recommended menu packages)',
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(brand.whatsappNumber, lines.join('\n')), '_blank');
  };

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-12">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            {foodMenu.heading}
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {foodMenu.subheading}
          </p>
        </div>

        {/* 4-Step Planning Process */}
        <section className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-5 shadow-xs">
          <div>
            <h2 className="text-lg font-bold text-[#111827]">{foodMenu.plannerHeading}</h2>
            <p className="text-xs text-[#6B7280] sm:text-sm">{foodMenu.plannerSubheading}</p>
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
        </section>

        {/* Browse & Mark Delicacies + Enquiry Form */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dishes (e.g. Paneer, Barfi, Thandai)..."
                  className="w-full rounded-xl border border-[#ECE7DE] bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
              {selectedDishes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedDishes([])}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear ({selectedDishes.length})</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeCat === 'all'
                    ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                    : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[var(--site-ink)]'
                }`}
              >
                All Categories
              </button>
              {foodMenu.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    activeCat === cat.id
                      ? 'bg-[var(--site-accent)] text-[var(--site-accent-text)]'
                      : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[var(--site-ink)]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              {visibleCategories.length === 0 ? (
                <p className="rounded-2xl border border-[#ECE7DE] bg-white p-8 text-center text-sm text-[#6B7280]">
                  No dishes matched “{search}”.
                </p>
              ) : (
                visibleCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#F3EFE6] pb-2.5">
                      <h3 className="text-base font-bold text-[#111827]">{cat.name}</h3>
                      <span className="text-xs font-medium text-[#6B7280]">
                        {cat.items.length} items
                      </span>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {cat.items.map((dish) => {
                        const picked = selectedDishes.includes(dish.name);
                        return (
                          <button
                            key={dish.name}
                            type="button"
                            onClick={() => toggleDish(dish.name)}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                              picked
                                ? 'border-[var(--site-accent)] bg-[var(--site-warm-tint)] text-[var(--site-ink)]'
                                : 'border-[#ECE7DE] bg-white text-[#374151] hover:border-[#D1D5DB]'
                            }`}
                          >
                            <span>{dish.name}</span>
                            {picked && <Check className="h-4 w-4 shrink-0 text-[var(--site-accent)]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <form
              onSubmit={handleSendPlan}
              className="sticky top-24 rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4 shadow-sm"
            >
              <div>
                <h3 className="text-base font-bold text-[#111827]">Your Menu Enquiry</h3>
                <p className="text-xs text-[#6B7280]">
                  {selectedDishes.length > 0
                    ? `${selectedDishes.length} delicacies selected`
                    : 'Tick dishes on the left or send a general request'}
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City / Venue *"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
                <input
                  type="number"
                  min={10}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="Expected Guests (e.g. 500)"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-4 py-3 text-sm font-semibold text-[var(--site-accent-text)] hover:opacity-90 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Send Enquiry on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
