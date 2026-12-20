import { RenjaDocument } from '../types/renja';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const absFormatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(value)));
  return value < 0 ? `-${absFormatted}` : absFormatted;
}

export function formatRupiah(value: number): string {
  if (!Number.isFinite(value)) return 'Rp0';
  const absFormatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(Math.round(value)));
  return value < 0 ? `-Rp${absFormatted}` : `Rp${absFormatted}`;
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0%';
  const rounded = Number(value.toFixed(decimals));
  if (Math.abs(rounded - Math.round(rounded)) < 0.005) {
    return `${Math.round(rounded)}%`;
  }
  return `${rounded.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let n = num;
  let result = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      result += sym;
      n -= val;
    }
  }
  return result;
}

export function formatDateTimeID(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function sanitizeFilename(text: string): string {
  return text
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 80);
}

/**
 * Generates a deterministic SHA-256 hex digest of key document content
 * (excluding mutable signature image/QR data itself) for tamper-evident verification.
 */
export async function computeDocumentDigest(doc: RenjaDocument): Promise<string> {
  const payload = JSON.stringify({
    title: doc.meta.title,
    departmentName: doc.meta.departmentName,
    fiscalYear: doc.meta.fiscalYear,
    organizationName: doc.meta.organizationName,
    skPpasNumber: doc.meta.skPpasNumber,
    totalPpas: doc.bab4.unitBudgets.reduce((s, u) => s + (u.ppasAmount || 0), 0),
    ikuCount: doc.bab3.strategicGoals.reduce((s, g) => s + g.ikus.length, 0),
    riskCount: doc.bab5.risks.length,
    bab1Units: doc.bab1.units.length,
    bab6Text: doc.bab6.paragraphs.join(' ').slice(0, 300),
  });

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  // Fallback non-crypto hash for insecure contexts
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash).toString(16).toUpperCase().padStart(16, '0');
}

export function sumPpasGroup(items: Array<{ amount: number; isSubHeader?: boolean }>): number {
  return items.reduce((acc, item) => acc + (item.isSubHeader ? 0 : Number(item.amount) || 0), 0);
}
