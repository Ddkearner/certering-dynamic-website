import { addDoc, collection } from 'firebase/firestore';
import { db } from './firebase';

export interface LeadPayload {
  id?: string;
  source: 'Consultation Form' | 'Menu Planner';
  name: string;
  eventDate: string;
  city: string;
  eventType: string;
  guests: string;
  selectedDishes: string[];
  notes: string;
  createdAt: string;
}

const LOCAL_LEADS_KEY = 'jmc_local_leads_v1';

export const GOOGLE_APPS_SCRIPT_CODE = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents || '{}');

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Source',
        'Name',
        'Event Date',
        'City / Venue',
        'Event Type',
        'Guests',
        'Selected Dishes',
        'Notes'
      ]);
    }

    sheet.appendRow([
      data.createdAt || new Date().toISOString(),
      data.source || '',
      data.name || '',
      data.eventDate || '',
      data.city || '',
      data.eventType || '',
      data.guests || '',
      Array.isArray(data.selectedDishes) ? data.selectedDishes.join(', ') : '',
      data.notes || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export function getLocalLeads(): LeadPayload[] {
  try {
    const raw = localStorage.getItem(LOCAL_LEADS_KEY);
    return raw ? (JSON.parse(raw) as LeadPayload[]) : [];
  } catch {
    return [];
  }
}

export async function submitLead(
  input: Omit<LeadPayload, 'createdAt'>,
  sheetWebhookUrl?: string
): Promise<void> {
  const payload: LeadPayload = {
    ...input,
    createdAt: new Date().toISOString(),
  };

  // Save locally as backup
  try {
    const existing = getLocalLeads();
    localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify([payload, ...existing].slice(0, 200)));
  } catch {
    // Ignore quota errors
  }

  // Push to connected Google Sheet / Webhook (non-blocking for WhatsApp redirect)
  const cleanUrl = (sheetWebhookUrl || '').trim();
  if (cleanUrl) {
    fetch(cleanUrl, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  // Save to Firestore siteLeads collection for /manage table & Excel export
  if (db) {
    addDoc(collection(db, 'siteLeads'), payload).catch(() => {});
  }
}

export async function testSheetWebhook(sheetWebhookUrl: string): Promise<boolean> {
  const cleanUrl = sheetWebhookUrl.trim();
  if (!cleanUrl) return false;
  await fetch(cleanUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      createdAt: new Date().toISOString(),
      source: 'Test Connection',
      name: 'Sample Test Entry',
      eventDate: new Date().toISOString().slice(0, 10),
      city: 'Agra',
      eventType: 'Test Sync',
      guests: '250',
      selectedDishes: ['Paneer Saucelick', 'Chena Rasbhari'],
      notes: 'Connected from /manage',
    }),
  });
  return true;
}

export function downloadLeadsCsv(leads: LeadPayload[]): void {
  const headers = [
    'Timestamp',
    'Source',
    'Name',
    'Event Date',
    'City / Venue',
    'Event Type',
    'Guests',
    'Selected Dishes',
    'Notes',
  ];

  const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;

  const rows = leads.map((l) =>
    [
      l.createdAt,
      l.source,
      l.name,
      l.eventDate,
      l.city,
      l.eventType,
      l.guests,
      (l.selectedDishes || []).join(', '),
      l.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
