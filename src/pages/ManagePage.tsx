import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Save,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Lock,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import type { SiteConfig } from '../types/siteConfig';

type TabKey = 'brand' | 'home' | 'menu' | 'moments' | 'venues' | 'testimonials' | 'settings';
const AUTH_SESSION_KEY = 'jmc_manage_unlocked_v1';

function compressImageFile(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ManagePage() {
  const { config, updateConfig, resetConfig, hasCustomEdits } = useSiteConfig();
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [draft, setDraft] = useState<SiteConfig>(() => JSON.parse(JSON.stringify(config)));
  const [tab, setTab] = useState<TabKey>('home');
  const [notice, setNotice] = useState('');

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (passInput.trim() === (config.manage?.passcode || 'JMC2002')) {
      setUnlocked(true);
      setAuthError('');
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // Ignore
      }
    } else {
      setAuthError('Incorrect passcode. Please try again.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPassInput('');
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  const handleSave = () => {
    updateConfig(draft);
    showToast('Saved! Changes are live on the website.');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'siteConfig.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteConfig;
        setDraft(parsed);
        updateConfig(parsed);
        showToast('Imported siteConfig.json successfully!');
      } catch {
        showToast('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    resetConfig();
    window.location.reload();
  };

  if (!unlocked) {
    return (
      <div className="warm-canvas-bg flex min-h-[75vh] items-center justify-center px-5">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm rounded-2xl border border-[#ECE7DE] bg-white p-7 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBF2] border border-[#F5A623]/40 text-[#D9820B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#111827]">Client Site Manager</h1>
              <p className="text-xs text-[#6B7280]">Authorized editor access only</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#374151]">Editor Passcode</label>
            <input
              type="password"
              required
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Enter passcode"
              className="w-full rounded-lg border border-[#ECE7DE] px-3.5 py-2.5 text-sm outline-none focus:border-[#F5A623]"
            />
            {authError && <p className="text-xs font-medium text-red-600">{authError}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#F5A623] py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#E09112] cursor-pointer"
          >
            Unlock Editor
          </button>
        </form>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'home', label: 'Home & Photos' },
    { key: 'menu', label: 'Menu & Dish Photos' },
    { key: 'moments', label: 'Moments & Corporates' },
    { key: 'venues', label: 'Venues' },
    { key: 'testimonials', label: 'Client Reviews' },
    { key: 'brand', label: 'Brand & Contact' },
    { key: 'settings', label: 'Security & JSON' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#ECE7DE] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#111827]">Website Manager</h1>
          <p className="text-xs text-[#6B7280]">
            Upload real photos, add dishes/venues/reviews, and click Save Changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-2 text-xs font-semibold text-[#374151] hover:bg-[#FFFBF2]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Site</span>
          </Link>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#E09112] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-2 text-xs font-semibold text-[#6B7280] hover:text-[#111827] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#ECE7DE] pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.key
                ? 'bg-[#111827] text-white'
                : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HOME & PHOTOS TAB */}
      {tab === 'home' && (
        <div className="space-y-6">
          <div className="grid gap-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 md:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#111827]">Hero Section</h2>
              <input
                type="text"
                value={draft.home.heroHeadline}
                onChange={(e) =>
                  setDraft({ ...draft, home: { ...draft.home, heroHeadline: e.target.value } })
                }
                placeholder="Hero Headline"
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={draft.home.heroSubheadline}
                onChange={(e) =>
                  setDraft({ ...draft, home: { ...draft.home, heroSubheadline: e.target.value } })
                }
                placeholder="Hero Subheadline"
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#111827]">Hero Photo</h2>
              {draft.home.heroImage ? (
                <img
                  src={draft.home.heroImage}
                  alt="Hero preview"
                  className="h-36 w-full rounded-xl border border-[#ECE7DE] object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
                  No hero photo uploaded (Skeleton shown to visitors)
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Hero Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageFile(f);
                      setDraft({ ...draft, home: { ...draft.home, heroImage: url } });
                    }}
                  />
                </label>
                {draft.home.heroImage && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, home: { ...draft.home, heroImage: '' } })}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 md:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#111827]">About Story Section</h2>
              <input
                type="text"
                value={draft.home.aboutHeadingHighlight}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    home: { ...draft.home, aboutHeadingHighlight: e.target.value },
                  })
                }
                placeholder="Highlighted Heading"
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={draft.home.aboutSummary}
                onChange={(e) =>
                  setDraft({ ...draft, home: { ...draft.home, aboutSummary: e.target.value } })
                }
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
              />
              <input
                type="url"
                value={draft.home.aboutVideoUrl}
                onChange={(e) =>
                  setDraft({ ...draft, home: { ...draft.home, aboutVideoUrl: e.target.value } })
                }
                placeholder="Optional YouTube / Video URL"
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#111827]">About Kitchen / Team Photo</h2>
              {draft.home.aboutImage ? (
                <img
                  src={draft.home.aboutImage}
                  alt="About preview"
                  className="h-36 w-full rounded-xl border border-[#ECE7DE] object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
                  No about photo uploaded (Skeleton shown to visitors)
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload About Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageFile(f);
                      setDraft({ ...draft, home: { ...draft.home, aboutImage: url } });
                    }}
                  />
                </label>
                {draft.home.aboutImage && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, home: { ...draft.home, aboutImage: '' } })}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MENU & DISH PHOTOS TAB */}
      {tab === 'menu' && (
        <div className="space-y-6">
          {draft.foodMenu.categories.map((cat, catIdx) => (
            <div key={cat.id} className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => {
                    const next = [...draft.foodMenu.categories];
                    next[catIdx] = { ...cat, name: e.target.value };
                    setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                  }}
                  className="font-bold text-base text-[#111827] border-b border-transparent focus:border-[#F5A623] outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...draft.foodMenu.categories];
                    next[catIdx] = {
                      ...cat,
                      items: [...cat.items, { name: 'New Dish', tag: 'Pure Veg', description: '' }],
                    };
                    setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Dish</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {cat.items.map((dish, dishIdx) => (
                  <div
                    key={`${dish.name}-${dishIdx}`}
                    className="flex items-start gap-3 rounded-xl border border-[#ECE7DE] bg-[#FFFBF2]/40 p-3"
                  >
                    <div className="w-16 shrink-0 space-y-1.5">
                      {dish.image ? (
                        <img src={dish.image} alt={dish.name} className="h-14 w-16 rounded-lg object-cover" />
                      ) : (
                        <div className="h-14 w-16 rounded-lg border border-dashed border-[#D1D5DB] bg-white" />
                      )}
                      <label className="block text-center text-[10px] font-semibold text-[#D9820B] hover:underline cursor-pointer">
                        Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await compressImageFile(f, 800, 0.78);
                            const next = [...draft.foodMenu.categories];
                            const nextItems = [...cat.items];
                            nextItems[dishIdx] = { ...dish, image: url };
                            next[catIdx] = { ...cat, items: nextItems };
                            setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={dish.name}
                        onChange={(e) => {
                          const next = [...draft.foodMenu.categories];
                          const nextItems = [...cat.items];
                          nextItems[dishIdx] = { ...dish, name: e.target.value };
                          next[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                        }}
                        className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={dish.description || ''}
                        onChange={(e) => {
                          const next = [...draft.foodMenu.categories];
                          const nextItems = [...cat.items];
                          nextItems[dishIdx] = { ...dish, description: e.target.value };
                          next[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                        }}
                        placeholder="Optional short description"
                        className="w-full rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-[11px]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.foodMenu.categories];
                        next[catIdx] = {
                          ...cat,
                          items: cat.items.filter((_, i) => i !== dishIdx),
                        };
                        setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MOMENTS & CORPORATES TAB */}
      {tab === 'moments' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111827]">Captured Moments Photos</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    moments: {
                      ...draft.moments,
                      items: [
                        ...draft.moments.items,
                        {
                          id: `m-${Date.now()}`,
                          title: 'Event Title',
                          category: 'Wedding',
                          venue: 'Agra',
                          guests: '',
                          image: '',
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Event Photo</span>
              </button>
            </div>

            {draft.moments.items.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                No photos added yet. Visitors currently see clean skeleton cards. Click “Add Event Photo” to upload real photos.
              </p>
            ) : (
              draft.moments.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid gap-3 rounded-xl border border-[#ECE7DE] bg-[#FFFBF2]/40 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-3 space-y-2">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="h-24 w-full rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white text-[11px] text-[#6B7280]">
                        No photo
                      </div>
                    )}
                    <label className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-[#ECE7DE] bg-white px-2 py-1 text-[11px] font-semibold text-[#111827] cursor-pointer">
                      <Upload className="h-3 w-3" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await compressImageFile(f);
                          const next = [...draft.moments.items];
                          next[idx] = { ...item, image: url };
                          setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                        }}
                      />
                    </label>
                  </div>
                  <div className="sm:col-span-8 grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...draft.moments.items];
                        next[idx] = { ...item, title: e.target.value };
                        setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                      }}
                      placeholder="Title"
                      className="rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-sm sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => {
                        const next = [...draft.moments.items];
                        next[idx] = { ...item, category: e.target.value };
                        setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                      }}
                      placeholder="Category (Wedding / Live Counters / Corporate)"
                      className="rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={item.venue}
                      onChange={(e) => {
                        const next = [...draft.moments.items];
                        next[idx] = { ...item, venue: e.target.value };
                        setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                      }}
                      placeholder="Venue / City"
                      className="rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          moments: {
                            ...draft.moments,
                            items: draft.moments.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="h-8 w-8 inline-flex items-center justify-center rounded text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#111827]">Corporate Page Photo</h2>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Corporate Setup Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = await compressImageFile(f);
                  setDraft({ ...draft, corporates: { ...draft.corporates, image: url } });
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* VENUES TAB */}
      {tab === 'venues' && (
        <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">Served Venues</h2>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  venues: {
                    ...draft.venues,
                    featuredVenues: [
                      ...draft.venues.featuredVenues,
                      { name: '', area: 'Agra', phone: draft.brand.phone, capacity: '' },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Venue</span>
            </button>
          </div>

          {draft.venues.featuredVenues.length === 0 ? (
            <p className="text-xs text-[#6B7280]">
              No venues added yet. Visitors see clean skeleton cards until you add real venues here.
            </p>
          ) : (
            draft.venues.featuredVenues.map((v, idx) => (
              <div key={idx} className="grid gap-2 rounded-xl border border-[#ECE7DE] bg-[#FFFBF2]/40 p-3 sm:grid-cols-4">
                <input
                  type="text"
                  value={v.name}
                  onChange={(e) => {
                    const next = [...draft.venues.featuredVenues];
                    next[idx] = { ...v, name: e.target.value };
                    setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                  }}
                  placeholder="Venue Name"
                  className="rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={v.area}
                  onChange={(e) => {
                    const next = [...draft.venues.featuredVenues];
                    next[idx] = { ...v, area: e.target.value };
                    setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                  }}
                  placeholder="City / Area"
                  className="rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={v.phone}
                  onChange={(e) => {
                    const next = [...draft.venues.featuredVenues];
                    next[idx] = { ...v, phone: e.target.value };
                    setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                  }}
                  placeholder="Phone"
                  className="rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={v.capacity || ''}
                    onChange={(e) => {
                      const next = [...draft.venues.featuredVenues];
                      next[idx] = { ...v, capacity: e.target.value };
                      setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                    }}
                    placeholder="Capacity"
                    className="w-full rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        venues: {
                          ...draft.venues,
                          featuredVenues: draft.venues.featuredVenues.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CLIENT REVIEWS TAB */}
      {tab === 'testimonials' && (
        <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">Client Testimonials</h2>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  home: {
                    ...draft.home,
                    testimonials: [
                      ...draft.home.testimonials,
                      { id: `t-${Date.now()}`, quote: '', author: '', location: '' },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Review</span>
            </button>
          </div>

          {draft.home.testimonials.length === 0 ? (
            <p className="text-xs text-[#6B7280]">
              No reviews added yet. Visitors see clean skeleton review cards until real client reviews are added.
            </p>
          ) : (
            draft.home.testimonials.map((t, idx) => (
              <div key={t.id} className="space-y-2 rounded-xl border border-[#ECE7DE] bg-[#FFFBF2]/40 p-4">
                <textarea
                  rows={2}
                  value={t.quote}
                  onChange={(e) => {
                    const next = [...draft.home.testimonials];
                    next[idx] = { ...t, quote: e.target.value };
                    setDraft({ ...draft, home: { ...draft.home, testimonials: next } });
                  }}
                  placeholder="Client Review Quote"
                  className="w-full rounded-lg border border-[#ECE7DE] bg-white px-3 py-2 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={t.author}
                    onChange={(e) => {
                      const next = [...draft.home.testimonials];
                      next[idx] = { ...t, author: e.target.value };
                      setDraft({ ...draft, home: { ...draft.home, testimonials: next } });
                    }}
                    placeholder="Client Name"
                    className="flex-1 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={t.location}
                    onChange={(e) => {
                      const next = [...draft.home.testimonials];
                      next[idx] = { ...t, location: e.target.value };
                      setDraft({ ...draft, home: { ...draft.home, testimonials: next } });
                    }}
                    placeholder="City / Event"
                    className="flex-1 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          testimonials: draft.home.testimonials.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* BRAND & CONTACT TAB */}
      {tab === 'brand' && (
        <div className="grid gap-4 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Business Name</label>
            <input
              type="text"
              value={draft.brand.name}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, name: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Short Name (Navbar)</label>
            <input
              type="text"
              value={draft.brand.shortName}
              onChange={(e) =>
                setDraft({ ...draft, brand: { ...draft.brand, shortName: e.target.value } })
              }
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Primary Phone</label>
            <input
              type="text"
              value={draft.brand.phone}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, phone: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">WhatsApp Number (with 91)</label>
            <input
              type="text"
              value={draft.brand.whatsappNumber}
              onChange={(e) =>
                setDraft({ ...draft, brand: { ...draft.brand, whatsappNumber: e.target.value } })
              }
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Live Menu URL (MenuSlip Link)</label>
            <input
              type="url"
              value={draft.brand.menuUrl}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, menuUrl: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Menu Button Label</label>
            <input
              type="text"
              value={draft.brand.menuCtaLabel}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, menuCtaLabel: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#374151]">Email (optional)</label>
            <input
              type="email"
              value={draft.brand.email}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, email: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#374151]">Address</label>
            <input
              type="text"
              value={draft.brand.address}
              onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, address: e.target.value } })}
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* SECURITY & JSON TAB */}
      {tab === 'settings' && (
        <div className="space-y-5 rounded-2xl border border-[#ECE7DE] bg-white p-6">
          <div className="max-w-sm space-y-1.5">
            <label className="text-xs font-semibold text-[#374151]">
              Editor Passcode (`/manage`)
            </label>
            <input
              type="text"
              value={draft.manage?.passcode || 'JMC2002'}
              onChange={(e) =>
                setDraft({ ...draft, manage: { ...draft.manage, passcode: e.target.value } })
              }
              className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
            />
            <p className="text-[11px] text-[#6B7280]">
              Click Save Changes after updating the passcode.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#ECE7DE] pt-5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export siteConfig.json</span>
            </button>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FFFBF2] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Import siteConfig.json</span>
              <input type="file" accept=".json" className="hidden" onChange={handleImport} />
            </label>
            {hasCustomEdits && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to Default</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
