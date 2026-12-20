import { saveAs } from 'file-saver';
import {
  DocumentInfographic,
  InfographicSlot,
  InfographicTemplate,
  RenjaDocument,
} from '../types/renja';
import { formatPercent, formatRupiah, sanitizeFilename, uid } from './format';

export const INFOGRAPHIC_TEMPLATES: Array<{
  id: InfographicTemplate;
  slot: InfographicSlot;
  name: string;
  shortDesc: string;
}> = [
  {
    id: 'strategy-map',
    slot: 'bab3',
    name: 'Peta Strategi (BSC)',
    shortDesc: 'Diagram 4 perspektif Balanced Scorecard & panah sebab-akibat.',
  },
  {
    id: 'budget-overview',
    slot: 'bab4',
    name: 'Ringkasan Pagu Anggaran',
    shortDesc: 'Grafik proporsi PPAS per unit & sebaran kategori terbesar.',
  },
  {
    id: 'unit-scope',
    slot: 'bab1',
    name: 'Bagan Ruang Lingkup Unit',
    shortDesc: 'Struktur departemen & seluruh sub-unit beserta fokus IKU.',
  },
  {
    id: 'roadmap',
    slot: 'bab1',
    name: 'Peta Jalan (Roadmap)',
    shortDesc: 'Linimasa triwulanan Q1–Q4 pencapaian milestone tahunan.',
  },
  {
    id: 'swot-matrix',
    slot: 'bab2',
    name: 'Visual Matriks SWOT',
    shortDesc: 'Ringkasan 2×2 Kekuatan, Kelemahan, Peluang & Ancaman.',
  },
  {
    id: 'risk-matrix',
    slot: 'bab5',
    name: 'Peta Risiko & Prioritas',
    shortDesc: 'Distribusi risiko Tinggi, Sedang, Rendah beserta PIC.',
  },
  {
    id: 'custom',
    slot: 'bab3',
    name: 'Infografis Kustom (AI)',
    shortDesc: 'Rancang diagram atau poster bebas lewat arahan Gemini Canvas.',
  },
];

export const SLOT_DISPLAY_LABELS: Record<InfographicSlot, string> = {
  bab1: 'BAB I · Pendahuluan',
  bab2: 'BAB II · Analisis Lingkungan',
  bab3: 'BAB III · Grand Strategy',
  bab4: 'BAB IV · Rencana Keuangan',
  bab5: 'BAB V · Analisis Risiko',
};

function escXml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTextLines(text: string, maxChars: number, maxLines: number): string[] {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines && clean.length > lines.join(' ').length + 2) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? last.slice(0, maxChars - 1).trimEnd() + '…' : last + '…';
  }
  return lines;
}

function renderTspans(
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number,
  attrs: string
): string {
  if (lines.length === 0) return '';
  return `<text x="${x}" y="${startY}" ${attrs}>${lines
    .map((line, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lineHeight}">${escXml(line)}</tspan>`)
    .join('')}</text>`;
}

export function sanitizeSvgClient(raw: string): string {
  let svg = (raw || '').trim();
  const match = svg.match(/<svg[\s\S]*?<\/svg>/i);
  if (match) svg = match[0];
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:xlink:)?href\s*=\s*(?:"(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    .replace(/javascript:/gi, '');
  if (!/\bxmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg;
}

export function svgToDataUrl(svgCode: string): string {
  const clean = sanitizeSvgClient(svgCode);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;
}

export function rasterizeSvgToPng(
  svgCode: string,
  width = 1200,
  height = 720,
  scale = 1.6
): Promise<string> {
  return new Promise((resolve, reject) => {
    const clean = sanitizeSvgClient(svgCode);
    const blob = new Blob([clean], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const targetW = Math.round((width || img.naturalWidth || 1200) * scale);
      const targetH = Math.round((height || img.naturalHeight || 720) * scale);
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context tidak tersedia.'));
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal mengonversi infografis SVG menjadi gambar PNG.'));
    };
    img.src = url;
  });
}

export function downloadSvgFile(svgCode: string, title: string): void {
  const blob = new Blob([sanitizeSvgClient(svgCode)], {
    type: 'image/svg+xml;charset=utf-8',
  });
  saveAs(blob, `${sanitizeFilename(title || 'Infografis_Renja')}.svg`);
}

export async function downloadPngFile(
  svgCode: string,
  title: string,
  width = 1200,
  height = 720,
  existingPng?: string | null
): Promise<void> {
  const png = existingPng || (await rasterizeSvgToPng(svgCode, width, height, 2));
  saveAs(png, `${sanitizeFilename(title || 'Infografis_Renja')}.png`);
}

function headerAndFooter(
  width: number,
  height: number,
  kicker: string,
  title: string,
  subtitle: string,
  orgName: string,
  fiscalYear: number
): { header: string; footer: string } {
  const header = `
    <rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF"/>
    <rect x="0" y="0" width="${width}" height="8" fill="#1B365D"/>
    <text x="48" y="44" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="#0F766E">${escXml(kicker.toUpperCase())}</text>
    <text x="48" y="76" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="25" font-weight="700" fill="#0F172A">${escXml(title)}</text>
    <text x="48" y="99" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13" fill="#64748B">${escXml(subtitle)}</text>
    <line x1="48" y1="116" x2="${width - 48}" y2="116" stroke="#E2E8F0" stroke-width="1.5"/>
  `;
  const footer = `
    <line x1="48" y1="${height - 46}" x2="${width - 48}" y2="${height - 46}" stroke="#E2E8F0" stroke-width="1"/>
    <text x="48" y="${height - 24}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" fill="#64748B">${escXml(orgName)} · Tahun Anggaran ${fiscalYear}</text>
    <text x="${width - 48}" y="${height - 24}" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="#1B365D">RenjaDok Canvas</text>
  `;
  return { header, footer };
}

function buildStrategyMapSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 740;
  const title = `Peta Strategi ${doc.meta.departmentName} ${doc.meta.fiscalYear}`;
  const caption = `Peta Strategi Balanced Scorecard empat perspektif ${doc.meta.departmentName} Tahun Anggaran ${doc.meta.fiscalYear}.`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB III · BALANCED SCORECARD',
    title,
    `Alur penciptaan nilai dari kapabilitas SDM menuju kepuasan pelanggan dan kemandirian lembaga`,
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const perspectiveOrder = [
    { key: 'Customer', label: 'CUSTOMER', sub: 'Perspektif Pelanggan', fill: '#EFF6FF', border: '#93C5FD', badge: '#1D4ED8' },
    { key: 'Financial', label: 'FINANCIAL', sub: 'Perspektif Keuangan', fill: '#ECFDF5', border: '#6EE7B7', badge: '#0F766E' },
    { key: 'Internal Business Process', label: 'INTERNAL PROCESS', sub: 'Proses Bisnis Internal', fill: '#EDF2F7', border: '#94A3B8', badge: '#1B365D' },
    { key: 'Learning and Growth', label: 'LEARNING & GROWTH', sub: 'Pembelajaran & Pertumbuhan', fill: '#FFFBEB', border: '#FCD34D', badge: '#B45309' },
  ];

  const bandStartY = 136;
  const bandH = 114;
  const bandGap = 24;

  const layers = perspectiveOrder.map((p, idx) => {
    const y = bandStartY + idx * (bandH + bandGap);
    const row = doc.bab3.strategyMap.find(
      (r) => r.perspective.toLowerCase() === p.key.toLowerCase()
    );
    const ssuItems = row?.ssuList?.length ? row.ssuList : ['Belum ada sasaran strategis'];
    const ikuSummary = row?.ikuSummary || '-';

    // Left badge rail
    const labelBlock = `
      <rect x="48" y="${y}" width="212" height="${bandH}" rx="10" fill="${p.badge}"/>
      <text x="68" y="${y + 49}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" letter-spacing="0.5">${escXml(p.label)}</text>
      <text x="68" y="${y + 70}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" fill="#E2E8F0">${escXml(p.sub)}</text>
    `;

    // Right container for SSU cards + IKU box
    const containerX = 276;
    const containerW = 876;
    const ikuBoxW = 248;
    const cardsAreaW = containerW - ikuBoxW - 24;
    const shownSsu = ssuItems.slice(0, 3);
    const cardGap = 12;
    const cardW = (cardsAreaW - cardGap * (shownSsu.length - 1)) / shownSsu.length;

    const cardsSvg = shownSsu
      .map((s, sIdx) => {
        const cx = containerX + 12 + sIdx * (cardW + cardGap);
        const chars = shownSsu.length === 1 ? 70 : shownSsu.length === 2 ? 36 : 24;
        const lines = wrapTextLines(s, chars, 3);
        return `
          <rect x="${cx}" y="${y + 16}" width="${cardW}" height="${bandH - 32}" rx="8" fill="#FFFFFF" stroke="${p.border}" stroke-width="1.4"/>
          ${renderTspans(lines, cx + 14, y + 40, 17, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#0F172A"`)}
        `;
      })
      .join('');

    const ikuLines = wrapTextLines(ikuSummary, 31, 4);
    const ikuBlock = `
      <rect x="${containerX + containerW - ikuBoxW - 8}" y="${y + 12}" width="${ikuBoxW}" height="${bandH - 24}" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="${containerX + containerW - ikuBoxW + 6}" y="${y + 29}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="0.8" fill="#64748B">IKU UTAMA</text>
      ${renderTspans(ikuLines, containerX + containerW - ikuBoxW + 6, y + 47, 15, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" fill="#334155"`)}
    `;

    // Upward causal arrow connector from next lower layer
    const arrows =
      idx < perspectiveOrder.length - 1
        ? [420, 620, 820]
            .map(
              (ax) =>
                `<line x1="${ax}" y1="${y + bandH + bandGap - 2}" x2="${ax}" y2="${y + bandH + 4}" stroke="#64748B" stroke-width="2" marker-end="url(#arrowUp)"/>`
            )
            .join('')
        : '';

    return `
      <rect x="${containerX}" y="${y}" width="${containerW}" height="${bandH}" rx="10" fill="${p.fill}" stroke="${p.border}" stroke-width="1.2"/>
      ${labelBlock}
      ${cardsSvg}
      ${ikuBlock}
      ${arrows}
    `;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <marker id="arrowUp" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <path d="M0,7 L4,1 L8,7 Z" fill="#64748B"/>
      </marker>
    </defs>
    ${header}
    ${layers.join('\n')}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

function buildBudgetOverviewSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 740;
  const title = `Ringkasan Pagu Anggaran (PPAS) ${doc.meta.fiscalYear}`;
  const caption = `Distribusi pagu anggaran per unit dan kategori belanja utama ${doc.meta.departmentName} Tahun Anggaran ${doc.meta.fiscalYear}.`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB IV · RENCANA KEUANGAN',
    title,
    `Berdasarkan ${doc.meta.skPpasNumber || 'penetapan pagu anggaran'} · Seluruh nilai dalam Rupiah`,
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const units = [...doc.bab4.unitBudgets].sort((a, b) => b.ppasAmount - a.ppasAmount);
  const totalPpas = units.reduce((s, u) => s + (u.ppasAmount || 0), 0);
  const foundationShare =
    doc.meta.totalFoundationBudget > 0
      ? formatPercent((totalPpas / doc.meta.totalFoundationBudget) * 100)
      : '-';
  const topUnit = units[0];

  const kpiCards = [
    {
      label: 'TOTAL PAGU DEPARTEMEN',
      value: formatRupiah(totalPpas),
      sub: `${units.length} unit/pos alokasi`,
      accent: '#1B365D',
    },
    {
      label: 'PORSI THD. ANGGARAN INDUK',
      value: foundationShare,
      sub: doc.meta.totalFoundationBudget > 0 ? `Dari ${formatRupiah(doc.meta.totalFoundationBudget)}` : 'Acuan induk belum diisi',
      accent: '#0F766E',
    },
    {
      label: 'ALOKASI UNIT TERBESAR',
      value: topUnit ? wrapTextLines(topUnit.unitName, 22, 1)[0] : '-',
      sub: topUnit ? `${formatRupiah(topUnit.ppasAmount)} (${totalPpas > 0 ? formatPercent((topUnit.ppasAmount / totalPpas) * 100) : '0%'})` : '-',
      accent: '#1D4ED8',
    },
  ];

  const kpiSvg = kpiCards
    .map((k, idx) => {
      const kx = 48 + idx * 376;
      return `
        <rect x="${kx}" y="138" width="352" height="96" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
        <rect x="${kx}" y="138" width="352" height="5" rx="2.5" fill="${k.accent}"/>
        <text x="${kx + 20}" y="168" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="#64748B">${escXml(k.label)}</text>
        <text x="${kx + 20}" y="198" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="21" font-weight="700" fill="#0F172A">${escXml(k.value)}</text>
        <text x="${kx + 20}" y="219" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" fill="#475569">${escXml(k.sub)}</text>
      `;
    })
    .join('');

  // Left: Unit bars
  const maxUnitVal = Math.max(1, ...units.map((u) => u.ppasAmount || 0));
  const shownUnits = units.slice(0, 8);
  const unitBarStartY = 296;
  const unitRowH = 44;
  const unitBars = shownUnits
    .map((u, idx) => {
      const y = unitBarStartY + idx * unitRowH;
      const pct = totalPpas > 0 ? (u.ppasAmount / totalPpas) * 100 : 0;
      const barW = Math.max(6, Math.round((u.ppasAmount / maxUnitVal) * 320));
      const label = wrapTextLines(u.unitName, 26, 1)[0] || u.unitName;
      return `
        <text x="68" y="${y + 15}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="#1E293B">${escXml(label)}</text>
        <rect x="68" y="${y + 22}" width="320" height="12" rx="6" fill="#E2E8F0"/>
        <rect x="68" y="${y + 22}" width="${barW}" height="12" rx="6" fill="${idx === 0 ? '#1B365D' : idx === 1 ? '#0F766E' : '#3B82F6'}"/>
        <text x="608" y="${y + 32}" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0F172A">${escXml(formatRupiah(u.ppasAmount))} (${formatPercent(pct)})</text>
      `;
    })
    .join('');

  // Right: Category breakdown
  const cats = [...doc.bab4.categories].sort((a, b) => b.amount - a.amount).slice(0, 8);
  const totalCat = doc.bab4.categories.reduce((s, c) => s + (c.amount || 0), 0);
  const catColors = ['#1B365D', '#0F766E', '#1D4ED8', '#B45309', '#475569', '#64748B', '#94A3B8', '#CBD5E1'];
  const catRows = cats
    .map((c, idx) => {
      const y = 296 + idx * 44;
      const pct = totalCat > 0 ? (c.amount / totalCat) * 100 : 0;
      const label = wrapTextLines(c.category, 28, 1)[0] || c.category;
      return `
        <rect x="676" y="${y + 8}" width="12" height="12" rx="3" fill="${catColors[idx % catColors.length]}"/>
        <text x="698" y="${y + 19}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="500" fill="#1E293B">${escXml(label)}</text>
        <text x="1132" y="${y + 19}" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#334155">${formatPercent(pct)}</text>
        <line x1="676" y1="${y + 34}" x2="1132" y2="${y + 34}" stroke="#F1F5F9" stroke-width="1"/>
      `;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${header}
    ${kpiSvg}
    <rect x="48" y="254" width="584" height="418" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
    <text x="68" y="280" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13.5" font-weight="700" fill="#1B365D">Alokasi Pagu per Unit</text>
    ${unitBars}
    <rect x="656" y="254" width="496" height="418" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
    <text x="676" y="280" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13.5" font-weight="700" fill="#1B365D">Kategori Belanja Terbesar</text>
    ${catRows}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

function buildUnitScopeSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 720;
  const title = `Struktur & Ruang Lingkup ${doc.meta.departmentName}`;
  const caption = `Arsitektur unit operasional beserta fungsi utama dan fokus IKU Tahun ${doc.meta.fiscalYear}.`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB I · PROFIL ORGANISASI',
    title,
    `${doc.bab1.units.length} unit operasional di bawah koordinasi ${doc.meta.departmentName}`,
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const hub = `
    <rect x="370" y="146" width="460" height="72" rx="12" fill="#1B365D"/>
    <text x="600" y="177" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFFFF">${escXml(doc.meta.departmentName.toUpperCase())}</text>
    <text x="600" y="200" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" fill="#CBD5E1">${escXml(doc.meta.organizationName)}</text>
    <line x1="600" y1="218" x2="600" y2="254" stroke="#64748B" stroke-width="2"/>
  `;

  const units = doc.bab1.units.slice(0, 6);
  const cols = units.length <= 2 ? units.length : units.length <= 4 ? 2 : 3;
  const rows = Math.ceil(units.length / cols);
  const areaW = 1104;
  const gap = 20;
  const cardW = (areaW - gap * (cols - 1)) / cols;
  const cardH = rows === 1 ? 260 : 178;
  const startY = 278;

  const railLine =
    cols > 1
      ? `<line x1="${48 + cardW / 2}" y1="254" x2="${48 + (cols - 1) * (cardW + gap) + cardW / 2}" y2="254" stroke="#64748B" stroke-width="2"/>`
      : '';

  const cards = units
    .map((u, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 48 + col * (cardW + gap);
      const y = startY + row * (cardH + 22);
      const titleLines = wrapTextLines(u.name, Math.floor(cardW / 9.2), 2);
      const fnLines = wrapTextLines(u.mainFunction, Math.floor(cardW / 7.2), 3);
      const ikuLines = wrapTextLines(`Fokus IKU: ${u.ikuFocus}`, Math.floor(cardW / 7.4), 2);
      const stem =
        row === 0
          ? `<line x1="${x + cardW / 2}" y1="254" x2="${x + cardW / 2}" y2="${y}" stroke="#64748B" stroke-width="2"/>`
          : '';
      return `
        ${stem}
        <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3"/>
        <rect x="${x}" y="${y}" width="${cardW}" height="6" rx="3" fill="${idx % 2 === 0 ? '#1B365D' : '#0F766E'}"/>
        <text x="${x + 18}" y="${y + 28}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" fill="#64748B">UNIT 0${idx + 1}</text>
        ${renderTspans(titleLines, x + 18, y + 50, 18, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14.5" font-weight="700" fill="#0F172A"`)}
        ${renderTspans(fnLines, x + 18, y + 86, 16, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" fill="#334155"`)}
        <line x1="${x + 18}" y1="${y + cardH - 46}" x2="${x + cardW - 18}" y2="${y + cardH - 46}" stroke="#E2E8F0" stroke-width="1"/>
        ${renderTspans(ikuLines, x + 18, y + cardH - 28, 14, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="#0F766E"`)}
      `;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${header}
    ${hub}
    ${railLine}
    ${cards}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

function buildRoadmapSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 660;
  const title = `Peta Jalan Pelaksanaan Renja ${doc.meta.fiscalYear}`;
  const caption = `Tahapan triwulanan implementasi program dan milestone "${doc.meta.milestoneLabel || 'Penguatan Tata Kelola'}" Tahun ${doc.meta.fiscalYear}.`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB I · PETA JALAN TAHUNAN',
    title,
    `Milestone Renstra ${doc.meta.renstraPeriod}: ${doc.meta.milestoneLabel || 'Perbaikan Internal & Transformasi'}`,
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const targets = doc.bab1.targetAchievements;
  const quarters = [
    { q: 'TRIWULAN I', range: 'Jan – Mar', color: '#1B365D', label: 'Perencanaan & Fondasi', items: ['Finalisasi SOP & rencana aksi unit', 'Penyelarasan RAB terhadap pagu PPAS', targets[0] || 'Kick-off target IKU tahunan'] },
    { q: 'TRIWULAN II', range: 'Apr – Jun', color: '#1D4ED8', label: 'Akselerasi Eksekusi', items: ['Implementasi program prioritas', 'Monitoring serapan anggaran semester I', targets[1] || 'Audit kepatuhan proses kerja'] },
    { q: 'TRIWULAN III', range: 'Jul – Sep', color: '#0F766E', label: 'Pengendalian & Optimasi', items: ['Evaluasi capaian IKU pertengahan tahun', 'Tindak lanjut mitigasi risiko tinggi', targets[2] || 'Optimalisasi pendapatan & efisiensi'] },
    { q: 'TRIWULAN IV', range: 'Okt – Des', color: '#B45309', label: 'Evaluasi & Pelaporan', items: ['Audit kinerja & serapan tahunan', 'Penyusunan laporan akuntabilitas', targets[3] || `Persiapan Renja TA ${doc.meta.fiscalYear + 1}`] },
  ];

  const line = `<line x1="120" y1="210" x2="1080" y2="210" stroke="#CBD5E1" stroke-width="4"/>`;
  const cols = quarters
    .map((qr, idx) => {
      const cx = 180 + idx * 280;
      const boxX = 48 + idx * 282;
      const itemsSvg = qr.items
        .map((item, iIdx) => {
          const lines = wrapTextLines(item, 29, 3);
          return `
            <circle cx="${boxX + 22}" cy="${332 + iIdx * 66}" r="3.5" fill="${qr.color}"/>
            ${renderTspans(lines, boxX + 34, 336 + iIdx * 66, 16, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.8" fill="#334155"`)}
          `;
        })
        .join('');

      return `
        <circle cx="${cx}" cy="210" r="24" fill="${qr.color}"/>
        <text x="${cx}" y="215" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">Q${idx + 1}</text>
        <text x="${cx}" y="170" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#64748B">${qr.range}</text>
        <line x1="${cx}" y1="234" x2="${cx}" y2="264" stroke="${qr.color}" stroke-width="2"/>
        <rect x="${boxX}" y="264" width="258" height="316" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
        <rect x="${boxX}" y="264" width="258" height="44" rx="10" fill="${qr.color}"/>
        <rect x="${boxX}" y="294" width="258" height="14" fill="${qr.color}"/>
        <text x="${boxX + 16}" y="284" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="0.8" fill="#E2E8F0">${qr.q}</text>
        <text x="${boxX + 16}" y="300" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12.5" font-weight="700" fill="#FFFFFF">${escXml(qr.label)}</text>
        ${itemsSvg}
      `;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${header}
    ${line}
    ${cols}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

function buildSwotMatrixSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 740;
  const title = `Ringkasan Analisis SWOT ${doc.meta.departmentName}`;
  const caption = `Matriks faktor internal (Kekuatan & Kelemahan) serta eksternal (Peluang & Ancaman) Tahun ${doc.meta.fiscalYear}.`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB II · ANALISIS KONDISI LINGKUNGAN',
    title,
    'Identifikasi berbasis pendekatan 5M (Man, Material, Money, Method, System)',
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const quads = [
    { x: 48, y: 140, code: 'S', title: 'KEKUATAN (STRENGTH)', bg: '#EFF6FF', accent: '#1D4ED8', items: doc.bab2.strengths.slice(0, 4).map((x) => `${x.text}`) },
    { x: 612, y: 140, code: 'W', title: 'KELEMAHAN (WEAKNESS)', bg: '#FFFBEB', accent: '#B45309', items: doc.bab2.weaknesses.slice(0, 4).map((x) => `${x.text}`) },
    { x: 48, y: 416, code: 'O', title: 'PELUANG (OPPORTUNITIES)', bg: '#ECFDF5', accent: '#0F766E', items: doc.bab2.opportunities.slice(0, 4).map((x) => x.text) },
    { x: 612, y: 416, code: 'T', title: 'ANCAMAN (THREATS)', bg: '#FEF2F2', accent: '#991B1B', items: doc.bab2.threats.slice(0, 4).map((x) => x.text) },
  ];

  const blocks = quads
    .map((q) => {
      const list = q.items
        .map((item, i) => {
          const lines = wrapTextLines(item, 58, 2);
          return `
            <circle cx="${q.x + 28}" cy="${q.y + 78 + i * 44}" r="3.5" fill="${q.accent}"/>
            ${renderTspans(lines, q.x + 40, q.y + 82 + i * 44, 15, `font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" fill="#1E293B"`)}
          `;
        })
        .join('');
      return `
        <rect x="${q.x}" y="${q.y}" width="540" height="252" rx="12" fill="${q.bg}" stroke="${q.accent}" stroke-width="1.2" stroke-opacity="0.4"/>
        <rect x="${q.x + 20}" y="${q.y + 18}" width="36" height="36" rx="8" fill="${q.accent}"/>
        <text x="${q.x + 38}" y="${q.y + 42}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">${q.code}</text>
        <text x="${q.x + 68}" y="${q.y + 42}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="700" fill="${q.accent}">${q.title}</text>
        <line x1="${q.x + 20}" y1="${q.y + 62}" x2="${q.x + 520}" y2="${q.y + 62}" stroke="${q.accent}" stroke-opacity="0.2" stroke-width="1"/>
        ${list}
      `;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${header}
    ${blocks}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

function buildRiskMatrixSvg(doc: RenjaDocument): { svg: string; title: string; caption: string; width: number; height: number } {
  const width = 1200;
  const height = 720;
  const title = `Peta Prioritas Risiko ${doc.meta.departmentName} ${doc.meta.fiscalYear}`;
  const caption = `Sebaran tingkat risiko operasional dan keuangan beserta unit penanggung jawab (PIC).`;
  const { header, footer } = headerAndFooter(
    width,
    height,
    'BAB V · MANAJEMEN RISIKO',
    title,
    `Total ${doc.bab5.risks.length} risiko teridentifikasi dan dipetakan rencana mitigasinya`,
    doc.meta.organizationName,
    doc.meta.fiscalYear
  );

  const high = doc.bab5.risks.filter((r) => r.level === 'Tinggi');
  const med = doc.bab5.risks.filter((r) => r.level === 'Sedang');
  const low = doc.bab5.risks.filter((r) => r.level === 'Rendah');

  const summary = [
    { label: 'RISIKO TINGGI', count: high.length, color: '#991B1B', bg: '#FEF2F2' },
    { label: 'RISIKO SEDANG', count: med.length, color: '#B45309', bg: '#FFFBEB' },
    { label: 'RISIKO RENDAH', count: low.length, color: '#0F766E', bg: '#ECFDF5' },
  ]
    .map((s, idx) => {
      const x = 48 + idx * 376;
      return `
        <rect x="${x}" y="138" width="352" height="84" rx="10" fill="${s.bg}" stroke="${s.color}" stroke-opacity="0.35" stroke-width="1.2"/>
        <text x="${x + 22}" y="168" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="0.9" fill="${s.color}">${s.label}</text>
        <text x="${x + 22}" y="204" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="28" font-weight="800" fill="${s.color}">${s.count}</text>
        <text x="${x + 64}" y="198" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12.5" fill="#475569">item teridentifikasi</text>
      `;
    })
    .join('');

  const rows = doc.bab5.risks.slice(0, 7).map((r, idx) => {
    const y = 278 + idx * 54;
    const color = r.level === 'Tinggi' ? '#991B1B' : r.level === 'Sedang' ? '#B45309' : '#0F766E';
    const riskTxt = wrapTextLines(r.risk, 38, 1)[0] || r.risk;
    const mitTxt = wrapTextLines(r.mitigation, 52, 1)[0] || r.mitigation;
    const picTxt = wrapTextLines(r.pic, 18, 1)[0] || r.pic;
    return `
      <rect x="48" y="${y}" width="1104" height="44" rx="8" fill="${idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}" stroke="#E2E8F0" stroke-width="1"/>
      <rect x="48" y="${y}" width="8" height="44" rx="4" fill="${color}"/>
      <text x="72" y="${y + 27}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12.5" font-weight="600" fill="#0F172A">${escXml(riskTxt)}</text>
      <text x="430" y="${y + 27}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" fill="#475569">${escXml(mitTxt)}</text>
      <text x="935" y="${y + 27}" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="700" fill="${color}">${r.level.toUpperCase()}</text>
      <text x="1132" y="${y + 27}" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#334155">${escXml(picTxt)}</text>
    `;
  });

  const tableHeader = `
    <text x="72" y="264" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">RISIKO UTAMA</text>
    <text x="430" y="264" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">MITIGASI KUNCI</text>
    <text x="935" y="264" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">TINGKAT</text>
    <text x="1132" y="264" text-anchor="end" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="#64748B">PIC</text>
  `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    ${header}
    ${summary}
    ${tableHeader}
    ${rows.join('\n')}
    ${footer}
  </svg>`;

  return { svg, title, caption, width, height };
}

export async function buildInstantCanvasInfographic(
  doc: RenjaDocument,
  template: InfographicTemplate,
  overrideSlot?: InfographicSlot
): Promise<DocumentInfographic> {
  const tplMeta = INFOGRAPHIC_TEMPLATES.find((t) => t.id === template) || INFOGRAPHIC_TEMPLATES[0];
  let built: { svg: string; title: string; caption: string; width: number; height: number };

  switch (template) {
    case 'budget-overview':
      built = buildBudgetOverviewSvg(doc);
      break;
    case 'unit-scope':
      built = buildUnitScopeSvg(doc);
      break;
    case 'roadmap':
      built = buildRoadmapSvg(doc);
      break;
    case 'swot-matrix':
      built = buildSwotMatrixSvg(doc);
      break;
    case 'risk-matrix':
      built = buildRiskMatrixSvg(doc);
      break;
    case 'strategy-map':
    default:
      built = buildStrategyMapSvg(doc);
      break;
  }

  let pngDataUrl: string | null = null;
  try {
    pngDataUrl = await rasterizeSvgToPng(built.svg, built.width, built.height, 1.5);
  } catch {
    pngDataUrl = null;
  }

  return {
    id: uid('info'),
    slot: overrideSlot || tplMeta.slot,
    template,
    title: built.title,
    caption: built.caption,
    svgCode: built.svg,
    pngDataUrl,
    width: built.width,
    height: built.height,
    createdAt: new Date().toISOString(),
    source: 'instant-canvas',
  };
}

export function buildDocInfographicContext(doc: RenjaDocument): string {
  const totalPpas = doc.bab4.unitBudgets.reduce((s, u) => s + (u.ppasAmount || 0), 0);
  return [
    `Instansi: ${doc.meta.organizationName}`,
    `Departemen: ${doc.meta.departmentName}`,
    `Tahun Anggaran: ${doc.meta.fiscalYear} (Evaluasi: ${doc.meta.previousYear})`,
    `Milestone Renstra ${doc.meta.renstraPeriod}: ${doc.meta.milestoneLabel}`,
    `Sub-unit (${doc.bab1.units.length}): ${doc.bab1.units.map((u) => `${u.name} (${u.ikuFocus})`).join('; ')}`,
    `Peta Strategi BSC:`,
    ...doc.bab3.strategyMap.map(
      (r) => `- ${r.perspective}: ${r.ssuList.join(' | ')} [IKU: ${r.ikuSummary}]`
    ),
    `SWOT ringkas:`,
    `- S: ${doc.bab2.strengths.slice(0, 4).map((x) => x.text).join('; ')}`,
    `- W: ${doc.bab2.weaknesses.slice(0, 4).map((x) => x.text).join('; ')}`,
    `- O: ${doc.bab2.opportunities.slice(0, 4).map((x) => x.text).join('; ')}`,
    `- T: ${doc.bab2.threats.slice(0, 4).map((x) => x.text).join('; ')}`,
    `Total PPAS: ${formatRupiah(totalPpas)} (Induk: ${formatRupiah(doc.meta.totalFoundationBudget)})`,
    `Anggaran per unit: ${doc.bab4.unitBudgets.map((u) => `${u.unitName}: ${formatRupiah(u.ppasAmount)}`).join('; ')}`,
    `Kategori terbesar: ${[...doc.bab4.categories].sort((a, b) => b.amount - a.amount).slice(0, 6).map((c) => `${c.category}: ${formatRupiah(c.amount)}`).join('; ')}`,
    `Risiko utama: ${doc.bab5.risks.slice(0, 7).map((r) => `[${r.level}] ${r.risk} (PIC: ${r.pic})`).join('; ')}`,
    `Target ${doc.meta.fiscalYear}: ${doc.bab1.targetAchievements.slice(0, 5).join('; ')}`,
  ].join('\n');
}

export async function generateInfographicWithAiCanvas(params: {
  doc: RenjaDocument;
  template: InfographicTemplate;
  slot: InfographicSlot;
  title: string;
  instruction: string;
}): Promise<DocumentInfographic> {
  const res = await fetch('/api/ai/generate-infographic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      template: params.template,
      title: params.title,
      instruction: params.instruction,
      docContext: buildDocInfographicContext(params.doc),
    }),
  });

  const payload = (await res.json()) as {
    ok?: boolean;
    error?: string;
    infographic?: {
      title: string;
      caption: string;
      width: number;
      height: number;
      svgCode: string;
    };
  };

  if (!res.ok || !payload.ok || !payload.infographic?.svgCode) {
    throw new Error(payload.error || 'Gagal membuat infografis dengan Gemini Canvas.');
  }

  const cleanSvg = sanitizeSvgClient(payload.infographic.svgCode);
  const width = payload.infographic.width || 1200;
  const height = payload.infographic.height || 720;
  let pngDataUrl: string | null = null;
  try {
    pngDataUrl = await rasterizeSvgToPng(cleanSvg, width, height, 1.5);
  } catch {
    pngDataUrl = null;
  }

  return {
    id: uid('info'),
    slot: params.slot,
    template: params.template,
    title: payload.infographic.title || params.title || 'Infografis Renja',
    caption: payload.infographic.caption || '',
    svgCode: cleanSvg,
    pngDataUrl,
    width,
    height,
    createdAt: new Date().toISOString(),
    source: 'ai-canvas',
    promptUsed: params.instruction,
  };
}
