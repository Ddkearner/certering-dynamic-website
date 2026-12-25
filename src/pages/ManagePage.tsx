import { useState, useEffect, type ChangeEvent, type FormEvent } from 'react';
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
  Cloud,
  UserPlus,
  ShieldAlert,
  Palette,
  FileSpreadsheet,
  Copy,
  Check,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { useSiteConfig } from '../context/SiteConfigContext';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { uploadSiteImage } from '../lib/mediaUpload';
import {
  GOOGLE_APPS_SCRIPT_CODE,
  downloadLeadsCsv,
  getLocalLeads,
  testSheetWebhook,
  type LeadPayload,
} from '../lib/leadSync';
import {
  AboutSectionEditor,
  CorporatesSectionEditor,
  HomeExtendedSection,
} from '../components/manage/ManageExtendedEditors';
import type { SiteConfig } from '../types/siteConfig';

type TabKey =
  | 'home'
  | 'about'
  | 'menu'
  | 'moments'
  | 'venues'
  | 'corporates'
  | 'testimonials'
  | 'brand'
  | 'theme'
  | 'sheets'
  | 'settings';

const PRIMARY_ADMIN_EMAILS = ['courso.000.pe@gmail.com', 'jainamohancaterers12@gmail.com'];
const AUTH_SESSION_KEY = 'jmc_manage_unlocked_v1';

interface EditorRecord {
  email: string;
  addedAt?: string;
}

const THEME_PRESETS: {
  name: string;
  accentColor: string;
  accentHoverColor: string;
  accentTextColor: string;
  warmTintColor: string;
  inkColor: string;
}[] = [
  {
    name: 'Saffron Gold (Halwai Default)',
    accentColor: '#F5A623',
    accentHoverColor: '#E09112',
    accentTextColor: '#111827',
    warmTintColor: '#FFFBF2',
    inkColor: '#111827',
  },
  {
    name: 'Gala Classic Blue',
    accentColor: '#0D55A1',
    accentHoverColor: '#093E77',
    accentTextColor: '#FFFFFF',
    warmTintColor: '#F0F6FC',
    inkColor: '#002740',
  },
  {
    name: 'Royal Crimson',
    accentColor: '#991B1B',
    accentHoverColor: '#7F1D1D',
    accentTextColor: '#FFFFFF',
    warmTintColor: '#FEF2F2',
    inkColor: '#111827',
  },
  {
    name: 'Emerald Heritage',
    accentColor: '#15803D',
    accentHoverColor: '#166534',
    accentTextColor: '#FFFFFF',
    warmTintColor: '#F0FDF4',
    inkColor: '#0F172A',
  },
  {
    name: 'Terracotta Spice',
    accentColor: '#C2410C',
    accentHoverColor: '#9A3412',
    accentTextColor: '#FFFFFF',
    warmTintColor: '#FFF7ED',
    inkColor: '#1C1917',
  },
];

export function ManagePage() {
  const { config, cloudConnected, updateConfig, resetConfig, hasCustomEdits } = useSiteConfig();

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [fbAuthReady, setFbAuthReady] = useState(!isFirebaseConfigured);
  const [isAuthorizedEditor, setIsAuthorizedEditor] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);

  const [passUnlocked, setPassUnlocked] = useState<boolean>(() => {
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
  const [selectedMenuCatId, setSelectedMenuCatId] = useState<string>(
    config.foodMenu.categories[0]?.id || ''
  );
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newEditorEmail, setNewEditorEmail] = useState('');
  const [editorsList, setEditorsList] = useState<EditorRecord[]>([]);
  const [leads, setLeads] = useState<LeadPayload[]>(() => getLocalLeads());
  const [testingSheet, setTestingSheet] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(config)));
  }, [config]);

  useEffect(() => {
    if (!auth) {
      setFbAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) {
        setIsAuthorizedEditor(false);
        setFbAuthReady(true);
        return;
      }
      const email = (user.email || '').toLowerCase();
      if (PRIMARY_ADMIN_EMAILS.includes(email)) {
        setIsAuthorizedEditor(true);
        setFbAuthReady(true);
        return;
      }
      if (db && email) {
        setCheckingAccess(true);
        try {
          const snap = await getDoc(doc(db, 'siteEditors', email));
          setIsAuthorizedEditor(snap.exists());
        } catch {
          setIsAuthorizedEditor(false);
        } finally {
          setCheckingAccess(false);
          setFbAuthReady(true);
        }
      } else {
        setIsAuthorizedEditor(false);
        setFbAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const isPrimaryAdmin = PRIMARY_ADMIN_EMAILS.includes((fbUser?.email || '').toLowerCase());

  useEffect(() => {
    if (!db || !isPrimaryAdmin) {
      setEditorsList([]);
      return;
    }
    const unsub = onSnapshot(
      collection(db, 'siteEditors'),
      (snap) => {
        const rows: EditorRecord[] = [];
        snap.forEach((d) => {
          const data = d.data() as { email?: string; addedAt?: string };
          rows.push({ email: data.email || d.id, addedAt: data.addedAt });
        });
        rows.sort((a, b) => a.email.localeCompare(b.email));
        setEditorsList(rows);
      },
      () => {}
    );
    return () => unsub();
  }, [isPrimaryAdmin]);

  const unlocked = isFirebaseConfigured ? Boolean(fbUser && isAuthorizedEditor) : passUnlocked;

  useEffect(() => {
    if (!unlocked) return;
    if (!db) {
      setLeads(getLocalLeads());
      return;
    }
    const q = query(collection(db, 'siteLeads'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: LeadPayload[] = [];
        snap.forEach((d) => {
          rows.push({ id: d.id, ...(d.data() as Omit<LeadPayload, 'id'>) });
        });
        setLeads(rows);
      },
      () => {
        setLeads(getLocalLeads());
      }
    );
    return () => unsub();
  }, [unlocked]);

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setNotice({ text, type });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    }
  };

  const handleUnlockPasscode = (e: FormEvent) => {
    e.preventDefault();
    if (passInput.trim() === (config.manage?.passcode || 'JMC2002')) {
      setPassUnlocked(true);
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

  const handleLock = async () => {
    if (auth && fbUser) {
      await signOut(auth);
    }
    setPassUnlocked(false);
    setPassInput('');
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await updateConfig(draft);
    setSaving(false);
    if (res.ok && res.target === 'firestore') {
      showToast('Saved to Firestore! Live for all website visitors.');
    } else if (res.ok && res.target === 'local') {
      showToast('Saved locally in this browser.');
    } else {
      showToast(res.error || 'Permission denied while saving to Firestore.', 'err');
    }
  };

  const handleAddEditor = async (e: FormEvent) => {
    e.preventDefault();
    if (!db || !newEditorEmail.trim()) return;
    const cleanEmail = newEditorEmail.trim().toLowerCase();
    try {
      await setDoc(doc(db, 'siteEditors', cleanEmail), {
        email: cleanEmail,
        addedAt: new Date().toISOString(),
      });
      setNewEditorEmail('');
      showToast(`Access granted to ${cleanEmail}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not grant access.', 'err');
    }
  };

  const handleRemoveEditor = async (email: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'siteEditors', email));
      showToast(`Access revoked for ${email}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove editor.', 'err');
    }
  };

  const handleImageUpload = async (
    file: File,
    folder: string,
    slotKey: string,
    onDone: (url: string) => void
  ) => {
    setUploadingSlot(slotKey);
    try {
      const url = await uploadSiteImage(file, folder);
      onDone(url);
      showToast('Photo uploaded! Click Save Changes to publish.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed.', 'err');
    } finally {
      setUploadingSlot(null);
    }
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
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteConfig;
        setDraft(parsed);
        const res = await updateConfig(parsed);
        showToast(res.ok ? 'Imported & published!' : res.error || 'Import failed', res.ok ? 'ok' : 'err');
      } catch {
        showToast('Invalid JSON file.', 'err');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = async () => {
    await resetConfig();
    window.location.reload();
  };

  if (!fbAuthReady || checkingAccess) {
    return (
      <div className="warm-canvas-bg flex min-h-screen items-center justify-center text-sm text-[#6B7280]">
        Verifying editor access...
      </div>
    );
  }

  if (isFirebaseConfigured && fbUser && !isAuthorizedEditor) {
    return (
      <div className="warm-canvas-bg flex min-h-screen items-center justify-center px-5">
        <div className="w-full max-w-sm rounded-2xl border border-[#ECE7DE] bg-white p-7 shadow-sm space-y-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-[#111827]">Access Denied</h1>
            <p className="text-xs text-[#6B7280]">
              <span className="font-semibold text-[#111827]">{fbUser.email}</span> is not authorized to edit this website. Ask the owner to grant access.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLock}
            className="w-full rounded-lg border border-[#ECE7DE] py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
          >
            Sign out &amp; try another account
          </button>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="warm-canvas-bg flex min-h-screen items-center justify-center px-5">
        <div className="w-full max-w-sm rounded-2xl border border-[#ECE7DE] bg-white p-7 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBF2] border border-[#F5A623]/40 text-[#D9820B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#111827]">Client Site Manager</h1>
              <p className="text-xs text-[#6B7280]">Authorized editor access only</p>
            </div>
          </div>

          {isFirebaseConfigured ? (
            <div className="space-y-3">
              <p className="text-xs text-[#4B5563]">
                Sign in with your authorized Google account to edit content, colors, and photos.
              </p>
              {authError && <p className="text-xs font-medium text-red-600">{authError}</p>}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full rounded-lg bg-[#F5A623] py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#E09112] cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleUnlockPasscode} className="space-y-3">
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
          )}
        </div>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'home', label: 'Home & Slides' },
    { key: 'about', label: 'About & Team' },
    { key: 'menu', label: `Menu (${draft.foodMenu.categories.length})` },
    { key: 'venues', label: 'Venues' },
    { key: 'moments', label: 'Moments' },
    { key: 'corporates', label: 'Corporates' },
    { key: 'testimonials', label: 'Reviews' },
    { key: 'brand', label: 'Brand, Contact & SEO' },
    { key: 'theme', label: 'Theme & Colors' },
    { key: 'sheets', label: `Leads (${leads.length})` },
    { key: 'settings', label: 'Access & JSON' },
  ];

  const activeCatIdx = Math.max(
    0,
    draft.foodMenu.categories.findIndex((c) => c.id === selectedMenuCatId)
  );
  const activeMenuCat = draft.foodMenu.categories[activeCatIdx];

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#ECE7DE] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[#111827]">Website Manager</h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  cloudConnected
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                <Cloud className="h-3 w-3" />
                <span>{cloudConnected ? 'Firestore Connected' : 'Local Mode'}</span>
              </span>
            </div>
            <p className="text-xs text-[#6B7280]">
              {fbUser?.email
                ? `Signed in as ${fbUser.email}`
                : 'Edit any page, upload photos, and click Save Changes.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-2 text-xs font-semibold text-[#374151] hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold shadow-xs hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: draft.theme.accentColor,
                color: draft.theme.accentTextColor,
              }}
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-2 text-xs font-semibold text-[#6B7280] hover:text-[#111827] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={`rounded-lg border px-4 py-2.5 text-xs font-semibold ${
              notice.type === 'err'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 border-b border-[#ECE7DE] pb-3">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                tab === t.key
                  ? 'bg-[#111827] text-white'
                  : 'border border-[#ECE7DE] bg-white text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* HOME & SLIDES TAB */}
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
                <h2 className="text-sm font-bold text-[#111827]">Fallback Single Hero Photo</h2>
                {draft.home.heroImage ? (
                  <img
                    src={draft.home.heroImage}
                    alt="Hero preview"
                    className="h-36 w-full rounded-xl border border-[#ECE7DE] object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
                    Royal Halwai badge card shown until photo uploaded
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingSlot === 'hero' ? 'Uploading...' : 'Upload Hero Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        handleImageUpload(f, 'hero', 'hero', (url) =>
                          setDraft((prev) => ({ ...prev, home: { ...prev.home, heroImage: url } }))
                        );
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
                <h2 className="text-sm font-bold text-[#111827]">Home Story Summary</h2>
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
                <h2 className="text-sm font-bold text-[#111827]">Home Story Photo</h2>
                {draft.home.aboutImage ? (
                  <img
                    src={draft.home.aboutImage}
                    alt="About preview"
                    className="h-36 w-full rounded-xl border border-[#ECE7DE] object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#FFFBF2] text-xs text-[#6B7280]">
                    MD Quote card shown until photo uploaded
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingSlot === 'about' ? 'Uploading...' : 'Upload Story Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        handleImageUpload(f, 'about', 'about', (url) =>
                          setDraft((prev) => ({ ...prev, home: { ...prev.home, aboutImage: url } }))
                        );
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

            <HomeExtendedSection
              draft={draft}
              setDraft={setDraft}
              uploadingSlot={uploadingSlot}
              onUploadImage={handleImageUpload}
            />
          </div>
        )}

        {/* ABOUT & TEAM TAB */}
        {tab === 'about' && (
          <AboutSectionEditor
            draft={draft}
            setDraft={setDraft}
            uploadingSlot={uploadingSlot}
            onUploadImage={handleImageUpload}
          />
        )}

        {/* MENU & DISH PHOTOS TAB (Scalable Category Picker for 34+ Categories) */}
        {tab === 'menu' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs font-bold text-[#374151]">Select Category:</label>
                  <select
                    value={activeMenuCat?.id || ''}
                    onChange={(e) => setSelectedMenuCatId(e.target.value)}
                    className="rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm font-semibold"
                  >
                    {draft.foodMenu.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.items.length})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newId = `cat-${Date.now()}`;
                    setDraft({
                      ...draft,
                      foodMenu: {
                        ...draft.foodMenu,
                        categories: [
                          ...draft.foodMenu.categories,
                          { id: newId, name: 'New Category', pillar: 'Indian Heritage & Halwai', items: [] },
                        ],
                      },
                    });
                    setSelectedMenuCatId(newId);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Category</span>
                </button>
              </div>

              <div className="grid gap-3 border-t border-[#F3EFE6] pt-4 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#6B7280]">Minimum Pax</label>
                  <input
                    type="number"
                    value={draft.foodMenu.minPax || 300}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        foodMenu: { ...draft.foodMenu, minPax: Number(e.target.value) || 300 },
                      })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[#6B7280]">
                    Planner Locations (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={(draft.foodMenu.locations || []).join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        foodMenu: {
                          ...draft.foodMenu,
                          locations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>

            {activeMenuCat && (
              <div className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EFE6] pb-4">
                  <div className="flex flex-wrap items-center gap-3 flex-1">
                    <input
                      type="text"
                      value={activeMenuCat.name}
                      onChange={(e) => {
                        const next = [...draft.foodMenu.categories];
                        next[activeCatIdx] = { ...activeMenuCat, name: e.target.value };
                        setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                      }}
                      className="font-bold text-base text-[#111827] border-b border-[#ECE7DE] focus:border-[#F5A623] outline-none min-w-56"
                    />
                    <select
                      value={activeMenuCat.pillar || 'Indian Heritage & Halwai'}
                      onChange={(e) => {
                        const next = [...draft.foodMenu.categories];
                        next[activeCatIdx] = { ...activeMenuCat, pillar: e.target.value };
                        setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                      }}
                      className="rounded-lg border border-[#ECE7DE] px-2.5 py-1.5 text-xs"
                    >
                      <option value="Indian Heritage & Halwai">Indian Heritage &amp; Halwai</option>
                      <option value="Zestora Fusion">Zestora Fusion</option>
                      <option value="Atlas Table Global">Atlas Table Global</option>
                    </select>
                    <label className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold text-[#D9820B] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingSlot === `cat-${activeCatIdx}`
                          ? 'Uploading...'
                          : activeMenuCat.image
                          ? 'Change Cat Photo'
                          : 'Upload Cat Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          handleImageUpload(f, 'categories', `cat-${activeCatIdx}`, (url) => {
                            setDraft((prev) => {
                              const next = [...prev.foodMenu.categories];
                              next[activeCatIdx] = { ...next[activeCatIdx], image: url };
                              return { ...prev, foodMenu: { ...prev.foodMenu, categories: next } };
                            });
                          });
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.foodMenu.categories];
                        next[activeCatIdx] = {
                          ...activeMenuCat,
                          items: [...activeMenuCat.items, { name: 'New Dish', tag: 'Pure Veg', description: '' }],
                        };
                        setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Dish</span>
                    </button>
                    {draft.foodMenu.categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = draft.foodMenu.categories.filter((_, i) => i !== activeCatIdx);
                          setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: filtered } });
                          setSelectedMenuCatId(filtered[0]?.id || '');
                        }}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        Delete Cat
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {activeMenuCat.items.map((dish, dishIdx) => {
                    const slotId = `dish-${activeCatIdx}-${dishIdx}`;
                    return (
                      <div
                        key={`${dish.name}-${dishIdx}`}
                        className="flex items-start gap-3 rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3"
                      >
                        <div className="w-16 shrink-0 space-y-1.5">
                          {dish.image ? (
                            <img src={dish.image} alt={dish.name} className="h-14 w-16 rounded-lg object-cover" />
                          ) : (
                            <div className="h-14 w-16 rounded-lg border border-dashed border-[#D1D5DB] bg-white" />
                          )}
                          <label className="block text-center text-[10px] font-semibold text-[#D9820B] hover:underline cursor-pointer">
                            {uploadingSlot === slotId ? '...' : 'Photo'}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                handleImageUpload(f, 'dishes', slotId, (url) => {
                                  setDraft((prev) => {
                                    const next = [...prev.foodMenu.categories];
                                    const nextItems = [...next[activeCatIdx].items];
                                    nextItems[dishIdx] = { ...nextItems[dishIdx], image: url };
                                    next[activeCatIdx] = { ...next[activeCatIdx], items: nextItems };
                                    return { ...prev, foodMenu: { ...prev.foodMenu, categories: next } };
                                  });
                                });
                              }}
                            />
                          </label>
                        </div>

                        <div className="flex-1 space-y-1.5">
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={dish.name}
                              onChange={(e) => {
                                const next = [...draft.foodMenu.categories];
                                const nextItems = [...activeMenuCat.items];
                                nextItems[dishIdx] = { ...dish, name: e.target.value };
                                next[activeCatIdx] = { ...activeMenuCat, items: nextItems };
                                setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                              }}
                              className="flex-1 rounded border border-[#ECE7DE] bg-white px-2.5 py-1 text-xs font-semibold"
                            />
                            <input
                              type="text"
                              value={dish.tag || ''}
                              onChange={(e) => {
                                const next = [...draft.foodMenu.categories];
                                const nextItems = [...activeMenuCat.items];
                                nextItems[dishIdx] = { ...dish, tag: e.target.value };
                                next[activeCatIdx] = { ...activeMenuCat, items: nextItems };
                                setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                              }}
                              placeholder="Tag"
                              className="w-28 rounded border border-[#ECE7DE] bg-white px-2 py-1 text-[11px]"
                            />
                          </div>
                          <input
                            type="text"
                            value={dish.description || ''}
                            onChange={(e) => {
                              const next = [...draft.foodMenu.categories];
                              const nextItems = [...activeMenuCat.items];
                              nextItems[dishIdx] = { ...dish, description: e.target.value };
                              next[activeCatIdx] = { ...activeMenuCat, items: nextItems };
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
                            next[activeCatIdx] = {
                              ...activeMenuCat,
                              items: activeMenuCat.items.filter((_, i) => i !== dishIdx),
                            };
                            setDraft({ ...draft, foodMenu: { ...draft.foodMenu, categories: next } });
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                          aria-label="Remove dish"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* VENUES TAB */}
        {tab === 'venues' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#111827]">Associated Venues (Photo Cards)</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      venues: {
                        ...draft.venues,
                        featuredVenues: [
                          ...draft.venues.featuredVenues,
                          { name: '', area: 'Agra', phone: draft.brand.phone, capacity: '', image: '' },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Venue</span>
                </button>
              </div>

              {draft.venues.featuredVenues.map((v, idx) => (
                <div key={idx} className="grid gap-3 rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-3 sm:grid-cols-12 items-center">
                  <div className="sm:col-span-2 space-y-1">
                    {v.image ? (
                      <img src={v.image} alt={v.name} className="h-14 w-full rounded object-cover" />
                    ) : (
                      <div className="h-14 w-full rounded border border-dashed border-[#D1D5DB] bg-white" />
                    )}
                    <label className="block text-center text-[10px] font-semibold text-[#D9820B] cursor-pointer">
                      {uploadingSlot === `venue-${idx}` ? '...' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          handleImageUpload(f, 'venues', `venue-${idx}`, (url) => {
                            setDraft((prev) => {
                              const next = [...prev.venues.featuredVenues];
                              next[idx] = { ...next[idx], image: url };
                              return { ...prev, venues: { ...prev.venues, featuredVenues: next } };
                            });
                          });
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={v.name}
                    onChange={(e) => {
                      const next = [...draft.venues.featuredVenues];
                      next[idx] = { ...v, name: e.target.value };
                      setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                    }}
                    placeholder="Venue Name"
                    className="sm:col-span-3 rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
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
                    className="sm:col-span-2 rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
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
                    className="sm:col-span-2 rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={v.capacity || ''}
                    onChange={(e) => {
                      const next = [...draft.venues.featuredVenues];
                      next[idx] = { ...v, capacity: e.target.value };
                      setDraft({ ...draft, venues: { ...draft.venues, featuredVenues: next } });
                    }}
                    placeholder="Capacity"
                    className="sm:col-span-2 rounded-lg border border-[#ECE7DE] bg-white px-2.5 py-1.5 text-xs"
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
                    className="sm:col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer justify-self-end"
                    aria-label="Remove venue"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-3">
              <h2 className="text-sm font-bold text-[#111827]">Cities Served (comma-separated)</h2>
              <input
                type="text"
                value={draft.venues.citiesServed.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    venues: {
                      ...draft.venues,
                      citiesServed: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}

        {/* MOMENTS TAB */}
        {tab === 'moments' && (
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#111827]">Captured Moments Photos &amp; Reels</h2>
                <p className="text-xs text-[#6B7280]">Items per page: {draft.moments.pageSize || 12}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingSlot === 'moments-bulk' ? 'Uploading...' : 'Upload Multiple Photos'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      for (let i = 0; i < files.length; i++) {
                        await handleImageUpload(files[i], 'moments', 'moments-bulk', (url) => {
                          setDraft((prev) => ({
                            ...prev,
                            moments: {
                              ...prev.moments,
                              items: [
                                ...prev.moments.items,
                                {
                                  id: `m-${Date.now()}-${i}`,
                                  title: files[i].name.replace(/\.[^.]+$/, '') || 'Captured Moment',
                                  category: 'Wedding',
                                  venue: 'Agra',
                                  guests: '',
                                  image: url,
                                  videoUrl: '',
                                },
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
                            videoUrl: '',
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Event Photo</span>
                </button>
              </div>
            </div>

            {draft.moments.items.map((item, idx) => (
              <div
                key={item.id}
                className="grid gap-3 rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-3 space-y-2">
                  {item.image ? (
                    <img src={item.image} alt={item.title} className="h-24 w-full rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white text-[11px] text-[#6B7280]">
                      No photo
                    </div>
                  )}
                  <label className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-[#ECE7DE] bg-white px-2 py-1 text-[11px] font-semibold cursor-pointer">
                    <Upload className="h-3 w-3" />
                    <span>{uploadingSlot === `moment-${idx}` ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        handleImageUpload(f, 'moments', `moment-${idx}`, (url) => {
                          setDraft((prev) => {
                            const next = [...prev.moments.items];
                            next[idx] = { ...next[idx], image: url };
                            return { ...prev, moments: { ...prev.moments, items: next } };
                          });
                        });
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
                  <input
                    type="text"
                    value={item.guests}
                    onChange={(e) => {
                      const next = [...draft.moments.items];
                      next[idx] = { ...item, guests: e.target.value };
                      setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                    }}
                    placeholder="Guests (e.g. 1,200 Guests)"
                    className="rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="url"
                    value={item.videoUrl || ''}
                    onChange={(e) => {
                      const next = [...draft.moments.items];
                      next[idx] = { ...item, videoUrl: e.target.value };
                      setDraft({ ...draft, moments: { ...draft.moments, items: next } });
                    }}
                    placeholder="Optional Reel / YouTube URL"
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
                    aria-label="Remove moment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CORPORATES TAB */}
        {tab === 'corporates' && (
          <CorporatesSectionEditor
            draft={draft}
            setDraft={setDraft}
            uploadingSlot={uploadingSlot}
            onUploadImage={handleImageUpload}
          />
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
                className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Review</span>
              </button>
            </div>

            {draft.home.testimonials.map((t, idx) => (
              <div key={t.id} className="space-y-2 rounded-xl border border-[#ECE7DE] bg-slate-50/60 p-4">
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
                    placeholder="City / Company / Event"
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
                    aria-label="Remove review"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* BRAND, CONTACT & SEO TAB */}
        {tab === 'brand' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#ECE7DE] bg-white p-6">
              {draft.brand.logoUrl ? (
                <img
                  src={draft.brand.logoUrl}
                  alt={draft.brand.name}
                  className="h-16 w-16 rounded-xl border border-[#ECE7DE] bg-white object-contain p-1"
                />
              ) : null}
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-[#111827]">Brand Logo</p>
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingSlot === 'brand-logo' ? 'Uploading...' : 'Upload New Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      handleImageUpload(f, 'brand', 'brand-logo', (url) =>
                        setDraft((prev) => ({ ...prev, brand: { ...prev.brand, logoUrl: url } }))
                      );
                    }}
                  />
                </label>
              </div>
            </div>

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
                  onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, shortName: e.target.value } })}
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
                <label className="text-xs font-semibold text-[#374151]">Secondary Phone</label>
                <input
                  type="text"
                  value={draft.brand.secondaryPhone}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, secondaryPhone: e.target.value } })
                  }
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
                <label className="text-xs font-semibold text-[#374151]">Official Email</label>
                <input
                  type="email"
                  value={draft.brand.email}
                  onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, email: e.target.value } })}
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Instagram URL</label>
                <input
                  type="url"
                  value={draft.brand.instagramUrl || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, instagramUrl: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">YouTube URL</label>
                <input
                  type="url"
                  value={draft.brand.youtubeUrl || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, youtubeUrl: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#374151]">Head Office Address</label>
                <input
                  type="text"
                  value={draft.brand.address}
                  onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, address: e.target.value } })}
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#374151]">Akbarpur Unit Address</label>
                <input
                  type="text"
                  value={draft.brand.secondaryAddress || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, secondaryAddress: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-[#374151]">Footer Signature Quote</label>
                <input
                  type="text"
                  value={draft.brand.footerQuote}
                  onChange={(e) =>
                    setDraft({ ...draft, brand: { ...draft.brand, footerQuote: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Office Hours</label>
                <input
                  type="text"
                  value={draft.contact.officeHours}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, officeHours: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">Google Map Embed URL</label>
                <input
                  type="url"
                  value={draft.contact.mapEmbedUrl || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, mapEmbedUrl: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">SEO Page Title</label>
                <input
                  type="text"
                  value={draft.seo.title}
                  onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, title: e.target.value } })}
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#374151]">SEO Meta Description</label>
                <input
                  type="text"
                  value={draft.seo.description}
                  onChange={(e) =>
                    setDraft({ ...draft, seo: { ...draft.seo, description: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* THEME & COLORS TAB */}
        {tab === 'theme' && (
          <div className="space-y-6 rounded-2xl border border-[#ECE7DE] bg-white p-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#6B7280]" />
                <h2 className="text-sm font-bold text-[#111827]">Quick Color Presets (Including Gala Blue)</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {THEME_PRESETS.map((preset) => {
                  const selected =
                    draft.theme.accentColor.toLowerCase() === preset.accentColor.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          theme: {
                            accentColor: preset.accentColor,
                            accentHoverColor: preset.accentHoverColor,
                            accentTextColor: preset.accentTextColor,
                            warmTintColor: preset.warmTintColor,
                            inkColor: preset.inkColor,
                          },
                        })
                      }
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        selected ? 'border-[#111827] bg-slate-50 shadow-xs' : 'border-[#ECE7DE] hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: preset.accentColor }}
                      />
                      <span className="text-xs font-semibold text-[#111827]">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 border-t border-[#ECE7DE] pt-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#374151]">Primary Accent / Button</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme.accentColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, accentColor: e.target.value } })
                    }
                    className="h-9 w-12 cursor-pointer rounded border border-[#ECE7DE]"
                  />
                  <input
                    type="text"
                    value={draft.theme.accentColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, accentColor: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#374151]">Button Text Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme.accentTextColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, accentTextColor: e.target.value } })
                    }
                    className="h-9 w-12 cursor-pointer rounded border border-[#ECE7DE]"
                  />
                  <input
                    type="text"
                    value={draft.theme.accentTextColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, accentTextColor: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#374151]">Soft Surface Tint</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme.warmTintColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, warmTintColor: e.target.value } })
                    }
                    className="h-9 w-12 cursor-pointer rounded border border-[#ECE7DE]"
                  />
                  <input
                    type="text"
                    value={draft.theme.warmTintColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, warmTintColor: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#374151]">Heading Ink Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme.inkColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, inkColor: e.target.value } })
                    }
                    className="h-9 w-12 cursor-pointer rounded border border-[#ECE7DE]"
                  />
                  <input
                    type="text"
                    value={draft.theme.inkColor}
                    onChange={(e) =>
                      setDraft({ ...draft, theme: { ...draft.theme, inkColor: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#ECE7DE] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div
              className="rounded-xl border border-[#ECE7DE] p-5 space-y-3"
              style={{ backgroundColor: draft.theme.warmTintColor }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Theme Live Preview
              </p>
              <h3 className="text-xl font-extrabold" style={{ color: draft.theme.inkColor }}>
                Our Culinary Story:{' '}
                <span style={{ color: draft.theme.accentColor }}>3 Generations of Heritage</span>
              </h3>
              <button
                type="button"
                className="rounded-lg px-5 py-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: draft.theme.accentColor,
                  color: draft.theme.accentTextColor,
                }}
              >
                {draft.brand.menuCtaLabel}
              </button>
            </div>
          </div>
        )}

        {/* GOOGLE SHEET & LEADS TAB */}
        {tab === 'sheets' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-[#15803D]" />
                  <h2 className="text-base font-bold text-[#111827]">
                    Connect Google Sheet (Auto-Sync WhatsApp Enquiries)
                  </h2>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Every Consultation or Menu Planner enquiry sent to WhatsApp will automatically append as a new row in your Google Sheet.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#374151]">
                  Google Apps Script Web App URL
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={draft.brand.sheetWebhookUrl || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        brand: { ...draft.brand, sheetWebhookUrl: e.target.value },
                      })
                    }
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="flex-1 rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={testingSheet || !draft.brand.sheetWebhookUrl?.trim()}
                    onClick={async () => {
                      setTestingSheet(true);
                      try {
                        await testSheetWebhook(draft.brand.sheetWebhookUrl);
                        showToast('Test row sent! Check your Google Sheet & click Save Changes.');
                      } catch {
                        showToast('Could not reach webhook URL.', 'err');
                      } finally {
                        setTestingSheet(false);
                      }
                    }}
                    className="rounded-lg border border-[#ECE7DE] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    {testingSheet ? 'Sending...' : 'Test Connection'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#ECE7DE] bg-[#FAFAFA] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#111827]">
                    2-Minute Setup (Free, No Third-Party App Needed)
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
                      setCopiedScript(true);
                      window.setTimeout(() => setCopiedScript(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                        <span>Copied Script</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Apps Script</span>
                      </>
                    )}
                  </button>
                </div>
                <ol className="list-decimal pl-4 space-y-1 text-xs text-[#4B5563]">
                  <li>Open your Google Sheet → click <strong>Extensions → Apps Script</strong>.</li>
                  <li>Delete existing code, click <strong>Copy Apps Script</strong> above, paste it, and save.</li>
                  <li>Click <strong>Deploy → New deployment → Web app</strong> (Execute as: <strong>Me</strong>, Who has access: <strong>Anyone</strong>).</li>
                  <li>Copy the Web App URL, paste it above, click <strong>Test Connection</strong>, and hit <strong>Save Changes</strong>.</li>
                </ol>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">
                    Saved Enquiries ({leads.length})
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Every WhatsApp submission is also backed up here for instant Excel export.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={leads.length === 0}
                  onClick={() => downloadLeadsCsv(leads)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Excel (.csv)</span>
                </button>
              </div>

              {leads.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#ECE7DE] p-6 text-center text-xs text-[#6B7280]">
                  No enquiries submitted yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#ECE7DE] text-[#6B7280]">
                        <th className="py-2 pr-3 font-semibold">Name</th>
                        <th className="py-2 pr-3 font-semibold">Phone</th>
                        <th className="py-2 pr-3 font-semibold">Email</th>
                        <th className="py-2 pr-3 font-semibold">Event Date</th>
                        <th className="py-2 pr-3 font-semibold">City / Venue</th>
                        <th className="py-2 pr-3 font-semibold">Guests</th>
                        <th className="py-2 pr-3 font-semibold">Details / Dishes</th>
                        <th className="py-2 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3EFE6]">
                      {leads.map((l, idx) => (
                        <tr key={l.id || `${l.createdAt}-${idx}`}>
                          <td className="py-2.5 pr-3 font-semibold text-[#111827]">{l.name}</td>
                          <td className="py-2.5 pr-3 text-[#374151]">{l.phone || '—'}</td>
                          <td className="py-2.5 pr-3 text-[#374151]">{l.email || '—'}</td>
                          <td className="py-2.5 pr-3 text-[#374151]">{l.eventDate}</td>
                          <td className="py-2.5 pr-3 text-[#374151]">{l.city}</td>
                          <td className="py-2.5 pr-3 text-[#374151]">{l.guests || '—'}</td>
                          <td className="py-2.5 pr-3 max-w-xs truncate text-[#4B5563]">
                            {l.selectedDishes?.length
                              ? `${l.selectedDishes.length} dishes: ${l.selectedDishes.join(', ')}`
                              : l.notes || l.eventType}
                          </td>
                          <td className="py-2.5 text-right">
                            {db && l.id && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!db || !l.id) return;
                                  await deleteDoc(doc(db, 'siteLeads', l.id));
                                }}
                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                                aria-label="Delete enquiry"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACCESS & JSON TAB */}
        {tab === 'settings' && (
          <div className="space-y-6 rounded-2xl border border-[#ECE7DE] bg-white p-6">
            {isFirebaseConfigured ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-[#111827]">Editor Access Management</h2>
                  <p className="text-xs text-[#6B7280]">
                    Grant or revoke `/manage` editing access by Google email.
                  </p>
                </div>

                {isPrimaryAdmin ? (
                  <>
                    <form onSubmit={handleAddEditor} className="max-w-md flex gap-2">
                      <input
                        type="email"
                        required
                        value={newEditorEmail}
                        onChange={(e) => setNewEditorEmail(e.target.value)}
                        placeholder="Enter Google email (e.g. client@gmail.com)"
                        className="flex-1 rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Give Access</span>
                      </button>
                    </form>

                    <div className="space-y-2 max-w-md">
                      {PRIMARY_ADMIN_EMAILS.map((owner) => (
                        <div
                          key={owner}
                          className="flex items-center justify-between rounded-lg border border-[#ECE7DE] bg-slate-50 px-3.5 py-2.5"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#111827]">{owner}</p>
                            <p className="text-[11px] text-[#6B7280]">Primary Owner (Always Active)</p>
                          </div>
                        </div>
                      ))}

                      {editorsList.map((ed) => (
                        <div
                          key={ed.email}
                          className="flex items-center justify-between rounded-lg border border-[#ECE7DE] bg-white px-3.5 py-2.5"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#111827]">{ed.email}</p>
                            <p className="text-[11px] text-[#6B7280]">Authorized Editor</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveEditor(ed.email)}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#6B7280]">
                    Only primary owners ({PRIMARY_ADMIN_EMAILS.join(', ')}) can add or remove editors.
                  </p>
                )}
              </div>
            ) : (
              <div className="max-w-sm space-y-1.5">
                <label className="text-xs font-semibold text-[#374151]">
                  Local Editor Passcode
                </label>
                <input
                  type="text"
                  value={draft.manage?.passcode || 'JMC2002'}
                  onChange={(e) =>
                    setDraft({ ...draft, manage: { ...draft.manage, passcode: e.target.value } })
                  }
                  className="w-full rounded-lg border border-[#ECE7DE] px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-[#ECE7DE] pt-5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export siteConfig.json</span>
              </button>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#ECE7DE] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer">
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
    </div>
  );
}
