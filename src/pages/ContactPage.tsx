import { useState, type FormEvent } from 'react';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWhatsAppUrl } from '../data/config';
import { submitLead } from '../lib/leadSync';

export function ContactPage() {
  const { config } = useSiteConfig();
  const { contact, brand } = config;
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [city, setCity] = useState('');
  const [guests, setGuests] = useState('');
  const [eventType, setEventType] = useState(contact.eventTypes[0] || 'Marriage Related Party');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitLead(
      {
        source: 'Consultation Form',
        name,
        eventDate: date,
        city,
        eventType,
        guests,
        selectedDishes: [],
        notes,
      },
      brand.sheetWebhookUrl
    );

    const lines = [
      `Hello ${brand.name},`,
      `I would like a catering consultation:`,
      name ? `• Name: ${name}` : '',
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
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
                {contact.heading}
              </h1>
              <p className="text-sm leading-relaxed text-[#4B5563]">{contact.subheading}</p>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#ECE7DE] bg-white p-5 text-sm text-[#374151]">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D9820B]" />
                <div>
                  <p className="font-bold text-[#111827]">{brand.phone}</p>
                  {brand.secondaryPhone && <p className="text-xs text-[#6B7280]">{brand.secondaryPhone}</p>}
                </div>
              </div>
              {brand.email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D9820B]" />
                  <span>{brand.email}</span>
                </div>
              )}
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9820B]" />
                <span>{brand.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D9820B]" />
                <span>{contact.officeHours}</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-lg font-bold text-[#111827]">Request Consultation</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Event Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">City / Venue *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Agra"
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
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
                  className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151]">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
              >
                {contact.eventTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151]">Message / Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share function details or dietary requirements"
                className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--site-accent)] px-5 py-3 text-sm font-semibold text-[var(--site-accent-text)] hover:opacity-90 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>Send Enquiry on WhatsApp</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
