import { Plus, Trash2, Upload } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { SiteConfig } from '../../types/siteConfig';

export type UploadImageFn = (
  file: File,
  folder: string,
  slotKey: string,
  onDone: (url: string) => void
) => void | Promise<void>;

interface EditorSectionProps {
  draft: SiteConfig;
  setDraft: Dispatch<SetStateAction<SiteConfig>>;
  uploadingSlot: string | null;
  onUploadImage: UploadImageFn;
}

export function HomeExtendedSection({
  draft,
  setDraft,
  uploadingSlot,
  onUploadImage,
}: EditorSectionProps) {
  const slides = draft.home.heroSlides || [];
  const ribbons = draft.home.milestoneRibbons || [];
  const occasionCards =
    draft.home.occasionCards && draft.home.occasionCards.length > 0
      ? draft.home.occasionCards
      : draft.home.occasions.map((title) => ({ title, image: '' }));
  const highlights = draft.home.categoryHighlights || [];

  return (
    <div className="space-y-6">
      {/* Hero Carousel Slides */}
      <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">Hero Banner Photo Slider (Multiple Photos)</h2>
            <p className="text-xs text-[#6B7280]">
              Upload 1 or more photos — Home renders a clean edge-to-edge photo slider with NO text blocking your images.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingSlot === 'slides-bulk' ? 'Uploading...' : 'Upload Multiple Photos'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  for (let i = 0; i < files.length; i++) {
                    await onUploadImage(files[i], 'slides', 'slides-bulk', (url) => {
                      setDraft((prev) => ({
                        ...prev,
                        home: {
                          ...prev.home,
                          heroSlides: [
                            ...(prev.home.heroSlides || []),
                            { id: `slide-${Date.now()}-${i}`, image: url, title: '', subtitle: '' },
                          ],
                        },
                      }));
                    });
                  }
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  home: {
                    ...draft.home,
                    heroSlides: [
                      ...slides,
                      { id: `slide-${Date.now()}`, image: '', title: '', subtitle: '' },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Slot</span>
            </button>
          </div>
        </div>

        {slides.map((sl, idx) => (
          <div key={sl.id} className="grid gap-3 rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-4 sm:grid-cols-12 items-center">
            <div className="sm:col-span-4 space-y-2">
              {sl.image ? (
                <img src={sl.image} alt={sl.title || `Slide ${idx + 1}`} className="h-24 w-full rounded-lg object-cover" />
              ) : (
                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white text-[11px] text-[#6B7280]">
                  No image
                </div>
              )}
            </div>
            <div className="sm:col-span-7 space-y-2">
              <p className="text-xs font-bold text-[#111827]">Slide #{idx + 1}</p>
              <input
                type="text"
                value={sl.title || ''}
                onChange={(e) => {
                  const next = [...slides];
                  next[idx] = { ...sl, title: e.target.value };
                  setDraft({ ...draft, home: { ...draft.home, heroSlides: next } });
                }}
                placeholder="Optional image alt label (for SEO only)"
                className="w-full rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
              />
              <label className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1 text-[11px] font-semibold cursor-pointer">
                <Upload className="h-3 w-3" />
                <span>{uploadingSlot === `slide-${idx}` ? 'Uploading...' : sl.image ? 'Replace Photo' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    onUploadImage(f, 'slides', `slide-${idx}`, (url) => {
                      setDraft((prev) => {
                        const next = [...(prev.home.heroSlides || [])];
                        next[idx] = { ...next[idx], image: url };
                        return { ...prev, home: { ...prev.home, heroSlides: next } };
                      });
                    });
                  }}
                />
              </label>
            </div>
            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    home: { ...draft.home, heroSlides: slides.filter((_, i) => i !== idx) },
                  })
                }
                className="h-8 w-8 inline-flex items-center justify-center rounded text-red-600 hover:bg-red-50 cursor-pointer"
                aria-label="Remove slide"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Occasion Cards */}
      <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">Spice Up Your Occasions (Photo Cards)</h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                home: { ...draft.home, occasionCards: [...occasionCards, { title: 'New Occasion', image: '' }] },
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Occasion</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {occasionCards.map((occ, idx) => (
            <div key={`${occ.title}-${idx}`} className="rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3 space-y-2">
              {occ.image && <img src={occ.image} alt={occ.title} className="h-24 w-full rounded-lg object-cover" />}
              <input
                type="text"
                value={occ.title}
                onChange={(e) => {
                  const next = [...occasionCards];
                  next[idx] = { ...occ, title: e.target.value };
                  setDraft({ ...draft, home: { ...draft.home, occasionCards: next } });
                }}
                className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs font-semibold"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9820B] cursor-pointer hover:underline">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingSlot === `occ-${idx}` ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      onUploadImage(f, 'occasions', `occ-${idx}`, (url) => {
                        setDraft((prev) => {
                          const curr =
                            prev.home.occasionCards && prev.home.occasionCards.length > 0
                              ? [...prev.home.occasionCards]
                              : prev.home.occasions.map((t) => ({ title: t, image: '' }));
                          curr[idx] = { ...curr[idx], image: url };
                          return { ...prev, home: { ...prev.home, occasionCards: curr } };
                        });
                      });
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      home: { ...draft.home, occasionCards: occasionCards.filter((_, i) => i !== idx) },
                    })
                  }
                  className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                  aria-label="Remove occasion"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Milestone Ribbons & Category Highlights */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">Milestone Ribbon Bars</h2>
          {ribbons.map((rib, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={rib.text}
                onChange={(e) => {
                  const next = [...ribbons];
                  next[idx] = { ...rib, text: e.target.value };
                  setDraft({ ...draft, home: { ...draft.home, milestoneRibbons: next } });
                }}
                className="flex-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
              />
              <select
                value={rib.variant}
                onChange={(e) => {
                  const next = [...ribbons];
                  next[idx] = { ...rib, variant: e.target.value as 'gold' | 'white' | 'muted' };
                  setDraft({ ...draft, home: { ...draft.home, milestoneRibbons: next } });
                }}
                className="rounded-lg border border-[#ECE7DE] px-2 py-1.5 text-xs"
              >
                <option value="gold">Accent</option>
                <option value="white">White</option>
                <option value="muted">Muted</option>
              </select>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">Home Highlight Count Cards</h2>
          {highlights.map((hl, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={hl.countLabel}
                onChange={(e) => {
                  const next = [...highlights];
                  next[idx] = { ...hl, countLabel: e.target.value };
                  setDraft({ ...draft, home: { ...draft.home, categoryHighlights: next } });
                }}
                className="col-span-3 rounded border border-[#ECE7DE] px-2 py-1.5 text-xs font-bold"
              />
              <input
                type="text"
                value={hl.title}
                onChange={(e) => {
                  const next = [...highlights];
                  next[idx] = { ...hl, title: e.target.value };
                  setDraft({ ...draft, home: { ...draft.home, categoryHighlights: next } });
                }}
                className="col-span-6 rounded border border-[#ECE7DE] px-2 py-1.5 text-xs"
              />
              <label className="col-span-3 text-center text-[11px] font-semibold text-[#D9820B] cursor-pointer hover:underline">
                {uploadingSlot === `hl-${idx}` ? '...' : hl.image ? 'Change Photo' : 'Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    onUploadImage(f, 'highlights', `hl-${idx}`, (url) => {
                      setDraft((prev) => {
                        const next = [...(prev.home.categoryHighlights || [])];
                        next[idx] = { ...next[idx], image: url };
                        return { ...prev, home: { ...prev.home, categoryHighlights: next } };
                      });
                    });
                  }}
                />
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AboutSectionEditor({
  draft,
  setDraft,
  uploadingSlot,
  onUploadImage,
}: EditorSectionProps) {
  const members = draft.about.teamMembers || [];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 md:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">About Page Intro &amp; MD Quote</h2>
          <input
            type="text"
            value={draft.about.heading}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })}
            placeholder="About Heading"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={4}
            value={draft.about.introParagraphs.join('\n\n')}
            onChange={(e) =>
              setDraft({
                ...draft,
                about: {
                  ...draft.about,
                  introParagraphs: e.target.value
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                },
              })
            }
            placeholder="Separate paragraphs with a blank line"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
          />
          <textarea
            rows={2}
            value={draft.about.founderQuote}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, founderQuote: e.target.value } })}
            placeholder="MD / Founder Quote"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={draft.about.founderName}
              onChange={(e) => setDraft({ ...draft, about: { ...draft.about, founderName: e.target.value } })}
              placeholder="MD Name"
              className="rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              value={draft.about.founderRole}
              onChange={(e) => setDraft({ ...draft, about: { ...draft.about, founderRole: e.target.value } })}
              placeholder="MD Role"
              className="rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">About Intro Photo &amp; Pillars</h2>
          {draft.about.introImage ? (
            <img src={draft.about.introImage} alt="About" className="h-32 w-full rounded-xl object-cover border border-[#ECE7DE]" />
          ) : (
            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
              Optional About page photo
            </div>
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingSlot === 'about-page' ? 'Uploading...' : 'Upload About Photo'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                onUploadImage(f, 'about', 'about-page', (url) =>
                  setDraft((prev) => ({ ...prev, about: { ...prev.about, introImage: url } }))
                );
              }}
            />
          </label>
          <textarea
            rows={2}
            value={draft.about.ourServicesText}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, ourServicesText: e.target.value } })}
            placeholder="Our Services"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
          />
          <textarea
            rows={2}
            value={draft.about.ourMissionText}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, ourMissionText: e.target.value } })}
            placeholder="Our Mission"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
          />
          <textarea
            rows={2}
            value={draft.about.ourValuesText}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, ourValuesText: e.target.value } })}
            placeholder="Our Values"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
          />
          <textarea
            rows={2}
            value={draft.about.qualityText}
            onChange={(e) => setDraft({ ...draft, about: { ...draft.about, qualityText: e.target.value } })}
            placeholder="Quality Assurance"
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Team Members & Team Stats */}
      <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">Leadership Team &amp; Scale Stats</h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                about: {
                  ...draft.about,
                  teamMembers: [
                    ...members,
                    { id: `tm-${Date.now()}`, name: 'Team Member', role: 'Chef / Manager', image: '', isLead: false },
                  ],
                },
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Team Member</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m, idx) => (
            <div key={m.id} className="rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3 space-y-2">
              {m.image && <img src={m.image} alt={m.name} className="h-28 w-full rounded-lg object-cover" />}
              <input
                type="text"
                value={m.name}
                onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...m, name: e.target.value };
                  setDraft({ ...draft, about: { ...draft.about, teamMembers: next } });
                }}
                placeholder="Name"
                className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs font-semibold"
              />
              <input
                type="text"
                value={m.role}
                onChange={(e) => {
                  const next = [...members];
                  next[idx] = { ...m, role: e.target.value };
                  setDraft({ ...draft, about: { ...draft.about, teamMembers: next } });
                }}
                placeholder="Role"
                className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs"
              />
              <div className="flex items-center justify-between text-[11px]">
                <label className="inline-flex items-center gap-1 font-semibold text-[#D9820B] cursor-pointer">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingSlot === `tm-${idx}` ? '...' : 'Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      onUploadImage(f, 'team', `tm-${idx}`, (url) => {
                        setDraft((prev) => {
                          const next = [...(prev.about.teamMembers || [])];
                          next[idx] = { ...next[idx], image: url };
                          return { ...prev, about: { ...prev.about, teamMembers: next } };
                        });
                      });
                    }}
                  />
                </label>
                <label className="inline-flex items-center gap-1 text-[#374151] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(m.isLead)}
                    onChange={(e) => {
                      const next = members.map((item, i) =>
                        i === idx ? { ...item, isLead: e.target.checked } : item
                      );
                      setDraft({ ...draft, about: { ...draft.about, teamMembers: next } });
                    }}
                  />
                  <span>Lead</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, teamMembers: members.filter((_, i) => i !== idx) },
                    })
                  }
                  className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                  aria-label="Remove member"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3 border-t border-[#ECE7DE] pt-4 sm:grid-cols-4">
          {draft.about.teamStats.map((st, idx) => (
            <div key={idx} className="space-y-1.5 rounded-lg border border-[#ECE7DE] p-2.5">
              <input
                type="text"
                value={st.count}
                onChange={(e) => {
                  const next = [...draft.about.teamStats];
                  next[idx] = { ...st, count: e.target.value };
                  setDraft({ ...draft, about: { ...draft.about, teamStats: next } });
                }}
                className="w-full rounded border border-[#ECE7DE] px-2 py-1 text-xs font-bold"
              />
              <input
                type="text"
                value={st.role}
                onChange={(e) => {
                  const next = [...draft.about.teamStats];
                  next[idx] = { ...st, role: e.target.value };
                  setDraft({ ...draft, about: { ...draft.about, teamStats: next } });
                }}
                className="w-full rounded border border-[#ECE7DE] px-2 py-1 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CorporatesSectionEditor({
  draft,
  setDraft,
  uploadingSlot,
  onUploadImage,
}: EditorSectionProps) {
  const relyCards =
    draft.corporates.relyOnCards && draft.corporates.relyOnCards.length > 0
      ? draft.corporates.relyOnCards
      : draft.corporates.relyOnItems.map((title) => ({ title, image: '' }));
  const clientLogos = draft.corporates.clientLogos || [];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 md:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">Corporates Page Intro &amp; USP Points</h2>
          <input
            type="text"
            value={draft.corporates.heading}
            onChange={(e) =>
              setDraft({ ...draft, corporates: { ...draft.corporates, heading: e.target.value } })
            }
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm font-semibold"
          />
          <textarea
            rows={3}
            value={draft.corporates.intro}
            onChange={(e) =>
              setDraft({ ...draft, corporates: { ...draft.corporates, intro: e.target.value } })
            }
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
          />
          <label className="block text-xs font-semibold text-[#374151]">
            Why Points (one per line)
          </label>
          <textarea
            rows={5}
            value={draft.corporates.whyPoints.join('\n')}
            onChange={(e) =>
              setDraft({
                ...draft,
                corporates: {
                  ...draft.corporates,
                  whyPoints: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                },
              })
            }
            className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#111827]">Corporate Hero Photo</h2>
          {draft.corporates.image ? (
            <img src={draft.corporates.image} alt="Corporate" className="h-36 w-full rounded-xl object-cover border border-[#ECE7DE]" />
          ) : (
            <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
              No corporate banner uploaded
            </div>
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs font-semibold cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingSlot === 'corp' ? 'Uploading...' : 'Upload Corporate Setup Photo'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                onUploadImage(f, 'corporate', 'corp', (url) =>
                  setDraft((prev) => ({ ...prev, corporates: { ...prev.corporates, image: url } }))
                );
              }}
            />
          </label>
        </div>
      </div>

      {/* Rely On Cards */}
      <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">You May Rely On Us For (Tiles)</h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                corporates: { ...draft.corporates, relyOnCards: [...relyCards, { title: 'New Event', image: '' }] },
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Tile</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {relyCards.map((rc, idx) => (
            <div key={idx} className="rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3 space-y-2">
              {rc.image && <img src={rc.image} alt={rc.title} className="h-20 w-full rounded object-cover" />}
              <input
                type="text"
                value={rc.title}
                onChange={(e) => {
                  const next = [...relyCards];
                  next[idx] = { ...rc, title: e.target.value };
                  setDraft({ ...draft, corporates: { ...draft.corporates, relyOnCards: next } });
                }}
                className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs font-semibold"
              />
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#D9820B] cursor-pointer hover:underline">
                  {uploadingSlot === `corp-tile-${idx}` ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      onUploadImage(f, 'corporate', `corp-tile-${idx}`, (url) => {
                        setDraft((prev) => {
                          const curr =
                            prev.corporates.relyOnCards && prev.corporates.relyOnCards.length > 0
                              ? [...prev.corporates.relyOnCards]
                              : prev.corporates.relyOnItems.map((t) => ({ title: t, image: '' }));
                          curr[idx] = { ...curr[idx], image: url };
                          return { ...prev, corporates: { ...prev.corporates, relyOnCards: curr } };
                        });
                      });
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      corporates: { ...draft.corporates, relyOnCards: relyCards.filter((_, i) => i !== idx) },
                    })
                  }
                  className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                  aria-label="Remove tile"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Corporate Client Logos */}
      <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">Corporate Client Logos</h2>
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                corporates: {
                  ...draft.corporates,
                  clientLogos: [...clientLogos, { id: `cl-${Date.now()}`, name: 'Client Name', logoUrl: '' }],
                },
              })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Client Logo</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {clientLogos.map((cl, idx) => (
            <div key={cl.id} className="rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3 space-y-2">
              {cl.logoUrl && <img src={cl.logoUrl} alt={cl.name} className="h-14 w-full object-contain bg-white rounded p-1" />}
              <input
                type="text"
                value={cl.name}
                onChange={(e) => {
                  const next = [...clientLogos];
                  next[idx] = { ...cl, name: e.target.value };
                  setDraft({ ...draft, corporates: { ...draft.corporates, clientLogos: next } });
                }}
                className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs font-semibold"
              />
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#D9820B] cursor-pointer hover:underline">
                  {uploadingSlot === `cl-${idx}` ? 'Uploading...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      onUploadImage(f, 'logos', `cl-${idx}`, (url) => {
                        setDraft((prev) => {
                          const next = [...(prev.corporates.clientLogos || [])];
                          next[idx] = { ...next[idx], logoUrl: url };
                          return { ...prev, corporates: { ...prev.corporates, clientLogos: next } };
                        });
                      });
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      corporates: { ...draft.corporates, clientLogos: clientLogos.filter((_, i) => i !== idx) },
                    })
                  }
                  className="text-red-600 p-1 hover:bg-red-50 rounded cursor-pointer"
                  aria-label="Remove logo"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
