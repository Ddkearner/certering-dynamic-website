import { useState, type FormEvent } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../data/config';
import { submitLead } from '../lib/leadSync';

export function ContactPage() {
  const { config } = useSiteConfig();
  const { contact, brand } = config;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [city, setCity] = useState('');
  const [guests, setGuests] = useState('');
  const [eventType, setEventType] = useState(contact.eventTypes[0] || 'Marriage Related Party');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitLead(
      {
        source: 'Consultation Form',
        name,
        phone,
        email,
        eventDate: date,
        city,
        eventType,
        guests,
        selectedDishes: [],
        notes,
      },
      brand.sheetWebhookUrl
    );
    setSubmitted(true);

    const lines = [
      `Hello ${brand.name},`,
      `I would like a catering consultation:`,
      name ? `• Name: ${name}` : '',
      phone ? `• Phone: ${phone}` : '',
      email ? `• Email: ${email}` : '',
      date ? `• Event Date: ${date}` : '',
      city ? `• City / Venue: ${city}` : '',
      `• Event Type: ${eventType}`,
      guests ? `• Expected Guests: ${guests}` : '',
      notes ? `• Notes: ${notes}` : '',
    ].filter(Boolean);

    window.open(buildWhatsAppUrl(brand.whatsappNumber, lines.join('\n')), '_blank');
  };

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-14">
        {/* SECTION 1: CONTACT INFORMATION + GOOGLE MAP EMBED (Gala Layout) */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
              {contact.heading}
            </h1>
            <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {contact.subheading}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-[#ECE7DE] bg-white p-6 text-sm text-[#374151]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--site-accent)]" />
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Head Office
                  </p>
                  <p className="text-sm font-medium text-[var(--site-ink)]">{brand.address}</p>
                  {brand.secondaryAddress && (
                    <p className="pt-1 text-xs text-[#6B7280]">
                      <span className="font-semibold text-[#374151]">Akbarpur Unit:</span>{' '}
                      {brand.secondaryAddress}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[#F3EFE6] pt-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--site-accent)]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Phone No.
                  </p>
                  <a
                    href={`tel:${brand.phone.replace(/\s+/g, '')}`}
                    className="block font-bold text-[var(--site-ink)] hover:text-[var(--site-accent)]"
                  >
                    {brand.phone}
                  </a>
                  {brand.secondaryPhone && (
                    <a
                      href={`tel:${brand.secondaryPhone.replace(/\s+/g, '')}`}
                      className="block text-xs text-[#4B5563] hover:text-[var(--site-ink)]"
                    >
                      {brand.secondaryPhone}
                    </a>
                  )}
                </div>
              </div>

              {brand.email && (
                <div className="flex items-start gap-3 border-t border-[#F3EFE6] pt-4">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--site-accent)]" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                      Email Id
                    </p>
                    <a
                      href={`mailto:${brand.email}`}
                      className="text-sm font-medium text-[var(--site-ink)] hover:underline"
                    >
                      {brand.email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 border-t border-[#F3EFE6] pt-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--site-accent)]" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Office Hours
                  </p>
                  <p className="text-sm text-[var(--site-ink)]">{contact.officeHours}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#ECE7DE] bg-white min-h-[320px]">
              {contact.mapEmbedUrl ? (
                <iframe
                  title={`${brand.name} Location Map`}
                  src={contact.mapEmbedUrl}
                  className="h-full min-h-[340px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center p-6 text-sm text-[#6B7280]">
                  {brand.address}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: CONTACT FORM (Gala 2-Column Layout + Lead Sync) */}
        <section className="mx-auto max-w-4xl">
          <h2 className="mb-6 text-center font-display-script text-4xl text-[var(--site-ink)]">
            Contact Form
          </h2>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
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
                  {contact.eventTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Phone No. *</label>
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
                <label className="text-xs font-semibold text-[#374151]">Email Id</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Event Date *</label>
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
                <label className="text-xs font-semibold text-[#374151]">City / Venue *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Agra"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Expected Guests</label>
                <input
                  type="number"
                  min={10}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151]">Query / Dietary Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share function schedule, Jain requirements, or special counter requests..."
                className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--site-accent)]"
              />
            </div>

            {submitted && (
              <div className="flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Your enquiry has been saved and opened on WhatsApp for quick response.</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-6 py-3.5 text-sm font-bold text-[var(--site-accent-text)] hover:opacity-90 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitted ? 'Send Again on WhatsApp' : 'Send Enquiry on WhatsApp'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
