import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InfographicSlot, RenjaDocument } from '../types/renja';
import {
  formatNumber,
  formatPercent,
  sanitizeFilename,
  sumPpasGroup,
  toRoman,
} from './format';
import {
  generateDefaultEmblemSvg,
  getImageDimensions,
  renderArabicTextToPng,
  svgStringToPngDataUrl,
} from './logo';
import { rasterizeSvgToPng } from './infographicCanvas';

const MARGIN_X = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 20;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BLUE_HEADER: [number, number, number] = [198, 217, 241];
const BLUE_GROUP: [number, number, number] = [220, 230, 242];
const BLUE_SUB: [number, number, number] = [237, 242, 247];

interface AutoTableDoc extends jsPDF {
  lastAutoTable?: { finalY: number };
}

function getFinalY(pdf: AutoTableDoc, fallback: number): number {
  return pdf.lastAutoTable?.finalY ?? fallback;
}

export async function exportRenjaToPdf(doc: RenjaDocument): Promise<void> {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as AutoTableDoc;
  const { meta, preface, bab1, bab2, bab3, bab4, bab5, bab6, lampiran } = doc;

  // Prepare logo image
  let logoPng: string | null = null;
  try {
    if (meta.logoDataUrl) {
      logoPng = meta.logoDataUrl;
    } else if (meta.useDefaultLogo) {
      logoPng = await svgStringToPngDataUrl(generateDefaultEmblemSvg(), 420, 420);
    }
  } catch {
    logoPng = null;
  }

  const tocMarks: Record<string, number> = {};
  const markPage = (key: string) => {
    tocMarks[key] = pdf.getNumberOfPages();
  };

  let y = MARGIN_TOP;
  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - MARGIN_BOTTOM) {
      pdf.addPage();
      y = MARGIN_TOP;
    }
  };

  const writeParagraph = (
    text: string,
    opts: { size?: number; indent?: number; align?: 'left' | 'center' | 'justify'; bold?: boolean; lineH?: number } = {}
  ) => {
    const size = opts.size ?? 10;
    const lineH = opts.lineH ?? size * 0.48;
    pdf.setFont('times', opts.bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(text, CONTENT_W - (opts.indent ? 0 : 0));
    ensureSpace(lines.length * lineH + 2);
    if (opts.align === 'center') {
      pdf.text(lines, PAGE_W / 2, y, { align: 'center' });
    } else {
      pdf.text(lines, MARGIN_X, y);
    }
    y += lines.length * lineH + 2.5;
  };

  const writeChapterHeading = (bab: string, title: string) => {
    pdf.setFont('times', 'bold');
    pdf.setFontSize(13.5);
    pdf.text(bab, PAGE_W / 2, y, { align: 'center' });
    y += 6.5;
    pdf.text(title, PAGE_W / 2, y, { align: 'center' });
    y += 9;
  };

  const writeSubHeading = (title: string, size = 11) => {
    ensureSpace(10);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(size);
    pdf.text(title, MARGIN_X, y);
    y += 5.5;
  };

  const writeTableTitle = (title: string) => {
    ensureSpace(10);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(title, PAGE_W / 2, y, { align: 'center' });
    y += 3.5;
  };

  const writeSlotInfographics = async (slot: InfographicSlot) => {
    const items = (doc.infographics || []).filter((i) => i.slot === slot);
    for (const item of items) {
      let png = item.pngDataUrl;
      if (!png && item.svgCode) {
        try {
          png = await rasterizeSvgToPng(item.svgCode, item.width || 1200, item.height || 720, 1.5);
        } catch {
          continue;
        }
      }
      if (!png) continue;
      const dims = await getImageDimensions(png);
      const maxW = CONTENT_W;
      const maxH = 115;
      const ratio = Math.min(maxW / (dims.width || 1200), maxH / (dims.height || 720));
      const drawW = (dims.width || 1200) * ratio;
      const drawH = (dims.height || 720) * ratio;
      ensureSpace(drawH + 14);
      y += 3;
      pdf.addImage(png, 'PNG', MARGIN_X + (CONTENT_W - drawW) / 2, y, drawW, drawH);
      y += drawH + 4;
      pdf.setFont('times', 'italic');
      pdf.setFontSize(8.5);
      pdf.setTextColor(71, 85, 105);
      const caption = item.caption ? `${item.title} — ${item.caption}` : item.title;
      const capLines = pdf.splitTextToSize(caption, CONTENT_W);
      pdf.text(capLines, PAGE_W / 2, y, { align: 'center' });
      y += capLines.length * 3.8 + 4;
      pdf.setTextColor(17, 24, 39);
    }
  };

  // =====================================
  // PAGE i: COVER
  // =====================================
  pdf.setFont('times', 'bold');
  pdf.setFontSize(18);
  pdf.text(meta.title.toUpperCase(), PAGE_W / 2, 46, { align: 'center' });
  pdf.setFontSize(14);
  pdf.text(meta.departmentName.toUpperCase(), PAGE_W / 2, 56, { align: 'center' });
  pdf.setFontSize(11.5);
  pdf.text(`TAHUN ANGGARAN ${meta.fiscalYear}`, PAGE_W / 2, 65, { align: 'center' });

  if (logoPng) {
    try {
      const dims = await getImageDimensions(logoPng);
      const maxSize = 62;
      const ratio = dims.width / dims.height;
      const w = ratio >= 1 ? maxSize : maxSize * ratio;
      const h = ratio >= 1 ? maxSize / ratio : maxSize;
      pdf.addImage(logoPng, 'PNG', (PAGE_W - w) / 2, 95, w, h);
    } catch {
      // skip if invalid logo
    }
  }

  pdf.setFont('times', 'bold');
  pdf.setFontSize(10.5);
  pdf.text('Membawahi Unit:', PAGE_W / 2, 185, { align: 'center' });
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  const subUnitLines = pdf.splitTextToSize(meta.subUnitsSummary, 145);
  pdf.text(subUnitLines, PAGE_W / 2, 192, { align: 'center' });

  pdf.setFont('times', 'bold');
  pdf.setFontSize(12.5);
  pdf.text(meta.organizationName.toUpperCase(), PAGE_W / 2, 232, { align: 'center' });
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9.5);
  const addrLines = pdf.splitTextToSize(meta.organizationAddress, 150);
  pdf.text(addrLines, PAGE_W / 2, 239, { align: 'center' });

  // =====================================
  // PAGE ii: LEMBAR PENGESAHAN
  // =====================================
  pdf.addPage();
  markPage('pengesahan');
  y = 32;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('LEMBAR PENGESAHAN', PAGE_W / 2, y, { align: 'center' });
  y += 14;
  pdf.setFontSize(11.5);
  pdf.text(meta.title.toUpperCase(), PAGE_W / 2, y, { align: 'center' });
  y += 6.5;
  pdf.text(meta.departmentName.toUpperCase(), PAGE_W / 2, y, { align: 'center' });
  y += 6.5;
  pdf.text(`${meta.organizationName.toUpperCase()} TAHUN ${meta.fiscalYear}`, PAGE_W / 2, y, {
    align: 'center',
  });
  y += 20;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.text(`${meta.city}, ${meta.documentDate}`, PAGE_W / 2, y, { align: 'center' });
  y += 16;

  const signerCount = Math.max(1, meta.signers.length);
  const colW = CONTENT_W / signerCount;
  for (let i = 0; i < meta.signers.length; i++) {
    const s = meta.signers[i];
    const centerX = MARGIN_X + colW * i + colW / 2;
    pdf.setFont('times', 'normal');
    pdf.setFontSize(10);
    pdf.text(s.label, centerX, y, { align: 'center' });
    pdf.text(s.role, centerX, y + 5, { align: 'center' });

    if (s.signatureDataUrl) {
      try {
        const sigDims = await getImageDimensions(s.signatureDataUrl);
        const maxH = 19;
        const maxW = meta.showDigitalStamp && s.qrDataUrl ? 34 : 46;
        const ratio = sigDims.width / sigDims.height;
        let w = maxW;
        let h = w / ratio;
        if (h > maxH) {
          h = maxH;
          w = h * ratio;
        }
        const sigX =
          meta.showDigitalStamp && s.qrDataUrl ? centerX - w - 2 : centerX - w / 2;
        pdf.addImage(s.signatureDataUrl, 'PNG', sigX, y + 12, w, h);

        if (meta.showDigitalStamp && s.qrDataUrl) {
          pdf.addImage(s.qrDataUrl, 'PNG', centerX + 2, y + 11, 18, 18);
          pdf.setFont('courier', 'normal');
          pdf.setFontSize(5.5);
          pdf.text(s.hashShort?.slice(0, 10) || '', centerX + 11, y + 31.5, {
            align: 'center',
          });
        }
      } catch {
        // skip broken sig
      }
    }

    pdf.setFont('times', 'bold');
    pdf.setFontSize(10);
    pdf.text(s.name, centerX, y + 39, { align: 'center' });
    const nameW = pdf.getTextWidth(s.name);
    pdf.setLineWidth(0.3);
    pdf.line(centerX - nameW / 2, y + 40, centerX + nameW / 2, y + 40);

    pdf.setFont('times', 'normal');
    pdf.setFontSize(9.5);
    pdf.text(`NIP. ${s.nip}`, centerX, y + 45, { align: 'center' });
    if (meta.showDigitalStamp && s.signedAt) {
      pdf.setFontSize(6.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text('Ditandatangani secara digital', centerX, y + 49.5, { align: 'center' });
      pdf.setTextColor(17, 24, 39);
    }
  }

  // =====================================
  // PAGE iii: KATA PENGANTAR
  // =====================================
  pdf.addPage();
  markPage('preface');
  y = 26;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('KATA PENGANTAR', PAGE_W / 2, y, { align: 'center' });
  y += 10;

  if (preface.openingGreeting) {
    const ar = renderArabicTextToPng(preface.openingGreeting, 18);
    if (ar) {
      pdf.addImage(ar.dataUrl, 'PNG', (PAGE_W - ar.widthMm) / 2, y - 3, ar.widthMm, ar.heightMm);
      y += ar.heightMm + 3;
    }
  }

  for (const p of preface.paragraphs) {
    writeParagraph(p, { size: 10.5, lineH: 5.5 });
    y += 1.5;
  }

  if (preface.closingGreeting) {
    y += 3;
    const ar = renderArabicTextToPng(preface.closingGreeting, 18);
    if (ar) {
      pdf.addImage(ar.dataUrl, 'PNG', (PAGE_W - ar.widthMm) / 2, y, ar.widthMm, ar.heightMm);
      y += ar.heightMm + 8;
    }
  }

  const primarySigner = meta.signers[0];
  const rightColX = PAGE_W - MARGIN_X - 58;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.text(`${meta.city}, ${meta.documentDate}`, rightColX, y);
  pdf.text(preface.signerRole, rightColX, y + 5.5);
  if (meta.showSignatureInPreface && primarySigner?.signatureDataUrl) {
    try {
      const d = await getImageDimensions(primarySigner.signatureDataUrl);
      const h = 15;
      const w = Math.min(44, (d.width / d.height) * h);
      pdf.addImage(primarySigner.signatureDataUrl, 'PNG', rightColX, y + 9, w, h);
    } catch {
      // skip
    }
  }
  pdf.setFont('times', 'bold');
  pdf.text(preface.signerName, rightColX, y + 29);

  // =====================================
  // PAGE iv: DAFTAR ISI (placeholder filled at end!)
  // =====================================
  pdf.addPage();
  const tocPageNumber = pdf.getNumberOfPages();

  // =====================================
  // PAGE v: DAFTAR TABEL & LAMPIRAN
  // =====================================
  pdf.addPage();
  markPage('lot');
  y = 26;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('DAFTAR TABEL', PAGE_W / 2, y, { align: 'center' });
  y += 10;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10);
  const tableTitles = [
    `Tabel 1 Ruang Lingkup Unit ${meta.departmentName}`,
    `Tabel 2 Capaian IKU ${meta.previousYear} ${bab1.prevIkuUnitLabel}`,
    `Tabel 3 Rekap Capaian Pendapatan ${bab1.prevIkuUnitLabel} ${meta.previousYear}`,
    `Tabel 4 Realisasi Serapan Anggaran ${meta.previousYear} ${bab1.prevIkuUnitLabel}`,
    'Tabel 5 Matriks Analisis dan Strategi Berdasarkan Faktor Internal dan Eksternal',
    `Tabel 6 Peta Strategi ${meta.departmentName} ${meta.fiscalYear}`,
    `Tabel 7 Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`,
    'Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran',
    `Tabel 9 Perbandingan PPAS dan RAB Usulan ${meta.fiscalYear}`,
    `Tabel 10 ${bab4.detailComparisonTitle}`,
    `Tabel 11 Sumber Pendapatan ${meta.departmentName} ${meta.fiscalYear}`,
    `Tabel 12 Analisis Risiko ${meta.departmentName} ${meta.fiscalYear}`,
  ];
  for (const t of tableTitles) {
    pdf.text(t, MARGIN_X, y);
    y += 5.5;
  }

  y += 8;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('DAFTAR LAMPIRAN', PAGE_W / 2, y, { align: 'center' });
  y += 10;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10);
  pdf.text(`A. Matriks Cascading Sasaran Strategis dan IKU`, MARGIN_X, y);
  y += 5.5;
  pdf.text(`B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`, MARGIN_X, y);
  y += 5.5;
  pdf.text(`C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`, MARGIN_X, y);

  const frontMatterPages = pdf.getNumberOfPages(); // usually 5

  // =====================================
  // BAB I PENDAHULUAN
  // =====================================
  pdf.addPage();
  markPage('bab1');
  y = MARGIN_TOP;
  writeChapterHeading('BAB I', 'PENDAHULUAN');
  writeSubHeading('A. Latar Belakang');
  for (const p of bab1.latarBelakangParagraphs) {
    writeParagraph(p, { size: 10, lineH: 4.9 });
  }

  writeTableTitle(`Tabel 1 Ruang Lingkup Unit ${meta.departmentName}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
    head: [['No', 'Unit', 'Fungsi Utama', `IKU Fokus ${meta.fiscalYear}`]],
    body: bab1.units.map((u, i) => [i + 1, u.name, u.mainFunction, u.ikuFocus]),
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { halign: 'center', cellWidth: 10 }, 1: { cellWidth: 36 }, 3: { cellWidth: 40 } },
  });
  y = getFinalY(pdf, y) + 6;

  writeSubHeading('1. Capaian Indikator Kinerja Utama (IKU) Tahun Sebelumnya', 10);
  writeParagraph(bab1.prevIkuIntro, { size: 9.5, lineH: 4.6 });
  writeTableTitle(`Tabel 2 Capaian IKU ${meta.previousYear} ${bab1.prevIkuUnitLabel}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Indikator Kinerja Utama', `Target ${meta.previousYear}`, `Realisasi ${meta.previousYear}`, 'Capaian']],
    body: bab1.prevIkuRows.map((r, i) => [i + 1, r.indicator, r.target, r.realization, r.achievement]),
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { halign: 'center', cellWidth: 9 }, 4: { halign: 'center', cellWidth: 18 } },
  });
  y = getFinalY(pdf, y) + 5;

  const revTargetSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.target || 0), 0);
  const revRealSum = bab1.prevRevenueRows.reduce((s, r) => s + (r.realization || 0), 0);
  writeTableTitle(`Tabel 3 Rekap Capaian Pendapatan ${bab1.prevIkuUnitLabel} ${meta.previousYear}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Uraian', 'Target (Rp)', 'Pendapatan (Rp)', 'Capaian']],
    body: [
      ...bab1.prevRevenueRows.map((r, i) => [
        i + 1,
        r.description,
        formatNumber(r.target),
        formatNumber(r.realization),
        r.target ? formatPercent((r.realization / r.target) * 100) : '0%',
      ]),
      [
        '',
        'Jumlah',
        formatNumber(revTargetSum),
        formatNumber(revRealSum),
        revTargetSum ? formatPercent((revRealSum / revTargetSum) * 100) : '0%',
      ],
    ],
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      2: { halign: 'right', cellWidth: 30 },
      3: { halign: 'right', cellWidth: 30 },
      4: { halign: 'right', cellWidth: 22 },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === bab1.prevRevenueRows.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });
  y = getFinalY(pdf, y) + 4;
  writeParagraph(bab1.prevIkuFootnote, { size: 9, lineH: 4.3 });

  writeSubHeading('2. Capaian Realisasi Keuangan Tahun Sebelumnya', 10);
  writeParagraph(bab1.prevBudgetIntro, { size: 9.5, lineH: 4.6 });
  const budAllocSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.allocation || 0), 0);
  const budRealSum = bab1.prevBudgetRows.reduce((s, r) => s + (r.realization || 0), 0);
  writeTableTitle(`Tabel 4 Realisasi Serapan Anggaran ${meta.previousYear} ${bab1.prevIkuUnitLabel}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Indikator Kinerja Utama', `Alokasi ${meta.previousYear} (Rp)`, `Realisasi ${meta.previousYear} (Rp)`, 'Serapan']],
    body: [
      ...bab1.prevBudgetRows.map((r, i) => [
        i + 1,
        r.indicator,
        formatNumber(r.allocation),
        formatNumber(r.realization),
        r.allocation ? formatPercent((r.realization / r.allocation) * 100) : '0%',
      ]),
      [
        '',
        'Jumlah',
        formatNumber(budAllocSum),
        formatNumber(budRealSum),
        budAllocSum ? formatPercent((budRealSum / budAllocSum) * 100) : '0%',
      ],
    ],
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      2: { halign: 'right', cellWidth: 32 },
      3: { halign: 'right', cellWidth: 32 },
      4: { halign: 'right', cellWidth: 20 },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === bab1.prevBudgetRows.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });
  y = getFinalY(pdf, y) + 4;
  writeParagraph(bab1.prevBudgetNote, { size: 9, lineH: 4.3 });

  writeSubHeading(`3. Deskripsi yang Ingin Dicapai pada Tahun ${meta.fiscalYear}`, 10);
  for (const t of bab1.targetAchievements) {
    writeParagraph(`•  ${t}`, { size: 9.5, lineH: 4.5 });
  }
  y += 2;
  writeSubHeading('B. Tujuan', 11);
  bab1.objectives.forEach((o, i) => writeParagraph(`${i + 1}) ${o}`, { size: 9.5, lineH: 4.5 }));
  y += 2;
  writeSubHeading('C. Manfaat', 11);
  writeParagraph(bab1.benefits, { size: 9.5, lineH: 4.5 });
  await writeSlotInfographics('bab1');

  // =====================================
  // BAB II ANALISIS KONDISI LINGKUNGAN
  // =====================================
  pdf.addPage();
  markPage('bab2');
  y = MARGIN_TOP;
  writeChapterHeading('BAB II', 'ANALISIS KONDISI LINGKUNGAN');
  writeParagraph(bab2.intro, { size: 10, lineH: 4.8 });

  writeSubHeading('A. Analisis Lingkungan Internal', 10.5);
  writeSubHeading('1. Faktor Kekuatan (Strength)', 9.5);
  bab2.strengths.forEach((s, i) =>
    writeParagraph(`${String.fromCharCode(97 + i)}) ${s.text} (${s.tag})`, { size: 9.5, lineH: 4.4 })
  );
  writeSubHeading('2. Faktor Kelemahan (Weakness)', 9.5);
  bab2.weaknesses.forEach((w, i) =>
    writeParagraph(`${String.fromCharCode(97 + i)}) ${w.text} (${w.tag})`, { size: 9.5, lineH: 4.4 })
  );

  writeSubHeading('B. Analisis Lingkungan Eksternal', 10.5);
  writeSubHeading('1. Faktor Peluang (Opportunities)', 9.5);
  bab2.opportunities.forEach((o, i) =>
    writeParagraph(`${String.fromCharCode(97 + i)}) ${o.text}`, { size: 9.5, lineH: 4.4 })
  );
  writeSubHeading('2. Faktor Ancaman/Tantangan (Threats)', 9.5);
  bab2.threats.forEach((t, i) =>
    writeParagraph(`${String.fromCharCode(97 + i)}) ${t.text}`, { size: 9.5, lineH: 4.4 })
  );

  writeSubHeading('C. Strategi Peningkatan Kinerja', 10.5);
  writeTableTitle('Tabel 5 Matriks Analisis dan Strategi (SWOT)');
  const fmtList = (arr: string[]) => arr.map((x, i) => `${i + 1}. ${x}`).join('\n');
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['FAKTOR', 'KEKUATAN (S)', 'KELEMAHAN (W)']],
    body: [
      ['Faktor Internal', fmtList(bab2.strengths.map((s) => s.text)), fmtList(bab2.weaknesses.map((w) => w.text))],
      [
        `PELUANG (O)\n${fmtList(bab2.opportunities.map((o) => o.text))}`,
        `STRATEGI (SO)\n${fmtList(bab2.strategySO)}`,
        `STRATEGI (WO)\n${fmtList(bab2.strategyWO)}`,
      ],
      [
        `ANCAMAN (T)\n${fmtList(bab2.threats.map((t) => t.text))}`,
        `STRATEGI (ST)\n${fmtList(bab2.strategyST)}`,
        `STRATEGI (WT)\n${fmtList(bab2.strategyWT)}`,
      ],
    ],
    styles: { font: 'times', fontSize: 7.8, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39], cellPadding: 2.5 },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
  });
  y = getFinalY(pdf, y) + 4;
  await writeSlotInfographics('bab2');

  // =====================================
  // BAB III GRAND STRATEGY
  // =====================================
  pdf.addPage();
  markPage('bab3');
  y = MARGIN_TOP;
  writeChapterHeading('BAB III', 'GRAND STRATEGY');
  writeSubHeading('A. Peta Strategi');
  writeParagraph(bab3.strategyMapIntro, { size: 9.5, lineH: 4.5 });
  writeTableTitle(`Tabel 6 Peta Strategi ${meta.departmentName} ${meta.fiscalYear}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['Perspektif', 'Sasaran Strategis Unit (SSU)', 'IKU Utama']],
    body: bab3.strategyMap.map((r) => [r.perspective, r.ssuList.join('\n'), r.ikuSummary]),
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 36 } },
  });
  y = getFinalY(pdf, y) + 6;

  writeSubHeading('B. Sasaran Strategis dan Indikator Kinerja Utama');
  writeParagraph(bab3.grandStrategyIntro, { size: 9.5, lineH: 4.5 });

  for (const goal of bab3.strategicGoals) {
    ensureSpace(24);
    writeSubHeading(
      `${goal.number}. Sasaran Strategis ${goal.number} (Perspektif ${goal.perspective}): ${goal.title}`,
      9.8
    );
    for (const iku of goal.ikus) {
      const strategyBody = [
        '1) Perencanaan',
        ...iku.planning.map((x) => `   - ${x}`),
        '2) Pelaksanaan',
        ...iku.execution.map((x) => `   - ${x}`),
        '3) Evaluasi',
        ...iku.evaluation.map((x) => `   - ${x}`),
      ].join('\n');

      autoTable(pdf, {
        startY: y,
        margin: { left: MARGIN_X, right: MARGIN_X, top: MARGIN_TOP, bottom: MARGIN_BOTTOM },
        body: [
          [{ content: `IKU ${iku.number}: ${iku.name} (${iku.code})`, colSpan: 3, styles: { fillColor: BLUE_GROUP, fontStyle: 'bold' } }],
          ['Deskripsi IKU', ':', iku.description],
          [`Target ${meta.fiscalYear}`, ':', iku.target],
          ['PIC IKU', ':', iku.pic],
          [{ content: 'Strategi Pencapaian IKU', colSpan: 3, styles: { fillColor: BLUE_SUB, fontStyle: 'bold' } }],
          [{ content: strategyBody, colSpan: 3 }],
        ],
        styles: { font: 'times', fontSize: 8.3, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39], cellPadding: 2 },
        columnStyles: { 0: { cellWidth: 32, fontStyle: 'bold' }, 1: { cellWidth: 4, halign: 'center' } },
      });
      y = getFinalY(pdf, y) + 4;
    }
  }
  await writeSlotInfographics('bab3');

  // =====================================
  // BAB IV RENCANA KEUANGAN
  // =====================================
  pdf.addPage();
  markPage('bab4');
  y = MARGIN_TOP;
  writeChapterHeading('BAB IV', 'RENCANA KEUANGAN');
  writeSubHeading('A. Pagu Anggaran Berdasarkan Unit');
  writeParagraph(bab4.introText, { size: 9.5, lineH: 4.6 });

  const totalPpas = bab4.unitBudgets.reduce((s, r) => s + (r.ppasAmount || 0), 0);
  writeTableTitle(`Tabel 7 Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Unit', `PPAS ${meta.fiscalYear} (Rp)`, 'Porsi thd. Dept.', 'Porsi thd. Yayasan']],
    body: [
      ...bab4.unitBudgets.map((u, i) => [
        i + 1,
        u.unitName,
        formatNumber(u.ppasAmount),
        totalPpas > 0 ? formatPercent((u.ppasAmount / totalPpas) * 100) : '0%',
        meta.totalFoundationBudget > 0 ? formatPercent((u.ppasAmount / meta.totalFoundationBudget) * 100) : '0%',
      ]),
      [
        '',
        'Jumlah',
        formatNumber(totalPpas),
        '100%',
        meta.totalFoundationBudget > 0 ? formatPercent((totalPpas / meta.totalFoundationBudget) * 100) : '0%',
      ],
    ],
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      2: { halign: 'right', cellWidth: 34 },
      3: { halign: 'right', cellWidth: 26 },
      4: { halign: 'right', cellWidth: 26 },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === bab4.unitBudgets.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });
  y = getFinalY(pdf, y) + 4;
  writeParagraph(bab4.unitBudgetsNote, { size: 9, lineH: 4.3 });

  writeSubHeading('B. Sebaran Anggaran Berdasarkan Kategori Anggaran');
  const totalCat = bab4.categories.reduce((s, r) => s + (r.amount || 0), 0);
  writeTableTitle('Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran');
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Kategori Anggaran', 'Jumlah (Rp)', 'Porsi']],
    body: [
      ...bab4.categories.map((c, i) => [
        i + 1,
        c.category,
        formatNumber(c.amount),
        totalCat > 0 ? formatPercent((c.amount / totalCat) * 100) : '0%',
      ]),
      ['', 'Jumlah', formatNumber(totalCat), '100%'],
    ],
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { halign: 'center', cellWidth: 10 }, 2: { halign: 'right', cellWidth: 36 }, 3: { halign: 'right', cellWidth: 24 } },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === bab4.categories.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });
  y = getFinalY(pdf, y) + 4;
  writeParagraph(bab4.categoriesNote, { size: 9, lineH: 4.3 });

  writeSubHeading('C. Kesesuaian RAB Usulan Unit dengan PPAS');
  writeTableTitle(`Tabel 9 Perbandingan PPAS dan RAB Usulan ${meta.fiscalYear}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['Unit', `PPAS ${meta.fiscalYear} (Rp)`, 'RAB Usulan (Rp)', 'Selisih (Rp)', 'Keterangan']],
    body: bab4.rabComparisons.map((r) => [
      r.unitName,
      formatNumber(r.ppasAmount),
      formatNumber(r.rabAmount),
      formatNumber(r.ppasAmount - r.rabAmount),
      r.note,
    ]),
    styles: { font: 'times', fontSize: 8.2, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      1: { halign: 'right', cellWidth: 28 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'right', cellWidth: 26 },
    },
  });
  y = getFinalY(pdf, y) + 5;

  const dPpas = bab4.detailComparisons.reduce((s, r) => s + r.ppasAmount, 0);
  const dRab = bab4.detailComparisons.reduce((s, r) => s + r.rabAmount, 0);
  writeTableTitle(`Tabel 10 ${bab4.detailComparisonTitle}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['Pos Anggaran', 'PPAS (Rp)', 'RAB Usulan (Rp)', 'Selisih (Rp)']],
    body: [
      ...bab4.detailComparisons.map((d) => [
        d.posName,
        formatNumber(d.ppasAmount),
        formatNumber(d.rabAmount),
        formatNumber(d.ppasAmount - d.rabAmount),
      ]),
      ['Jumlah', formatNumber(dPpas), formatNumber(dRab), formatNumber(dPpas - dRab)],
    ],
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 1: { halign: 'right', cellWidth: 32 }, 2: { halign: 'right', cellWidth: 32 }, 3: { halign: 'right', cellWidth: 32 } },
    didParseCell(data) {
      if (data.section === 'body' && data.row.index === bab4.detailComparisons.length) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });
  y = getFinalY(pdf, y) + 4;
  writeParagraph(bab4.detailComparisonNote, { size: 9, lineH: 4.3 });

  writeSubHeading('D. Sumber Pendapatan Departemen');
  writeTableTitle(`Tabel 11 Sumber Pendapatan ${meta.departmentName} ${meta.fiscalYear}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Unit', 'Sumber Pendapatan', 'Keterangan']],
    body: bab4.revenueSources.map((s, i) => [i + 1, s.unitName, s.source, s.note]),
    styles: { font: 'times', fontSize: 8.5, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { halign: 'center', cellWidth: 10 }, 1: { cellWidth: 32 } },
  });
  y = getFinalY(pdf, y) + 4;
  await writeSlotInfographics('bab4');

  // =====================================
  // BAB V ANALISIS RISIKO
  // =====================================
  pdf.addPage();
  markPage('bab5');
  y = MARGIN_TOP;
  writeChapterHeading('BAB V', 'ANALISIS RISIKO');
  writeParagraph(bab5.intro, { size: 10, lineH: 4.8 });
  writeTableTitle(`Tabel 12 Analisis Risiko ${meta.departmentName} ${meta.fiscalYear}`);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Risiko', 'Penyebab', 'Dampak', 'Tingkat', 'Mitigasi', 'PIC']],
    body: bab5.risks.map((r, i) => [i + 1, r.risk, r.cause, r.impact, r.level, r.mitigation, r.pic]),
    styles: { font: 'times', fontSize: 7.8, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { halign: 'center', cellWidth: 8 }, 4: { halign: 'center', cellWidth: 16 }, 6: { cellWidth: 22 } },
  });
  y = getFinalY(pdf, y) + 4;
  await writeSlotInfographics('bab5');

  // =====================================
  // BAB VI PENUTUP
  // =====================================
  pdf.addPage();
  markPage('bab6');
  y = MARGIN_TOP;
  writeChapterHeading('BAB VI', 'PENUTUP');
  for (const p of bab6.paragraphs) {
    writeParagraph(p, { size: 10.5, lineH: 5.5 });
    y += 1.5;
  }
  y += 12;
  pdf.setFont('times', 'normal');
  pdf.setFontSize(10.5);
  pdf.text(`${meta.city}, ${meta.documentDate}`, rightColX, y);
  pdf.text(bab6.signerRole, rightColX, y + 5.5);
  if (meta.showSignatureInClosing && primarySigner?.signatureDataUrl) {
    try {
      const d = await getImageDimensions(primarySigner.signatureDataUrl);
      const h = 15;
      const w = Math.min(44, (d.width / d.height) * h);
      pdf.addImage(primarySigner.signatureDataUrl, 'PNG', rightColX, y + 9, w, h);
    } catch {
      // skip
    }
  }
  pdf.setFont('times', 'bold');
  pdf.text(bab6.signerName, rightColX, y + 29);

  // =====================================
  // LAMPIRAN A
  // =====================================
  pdf.addPage();
  markPage('lampA');
  y = MARGIN_TOP;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('LAMPIRAN', PAGE_W / 2, y, { align: 'center' });
  y += 8;
  writeSubHeading('A. Matriks Cascading Sasaran Strategis dan IKU', 10.5);
  const cascBody: unknown[] = [];
  for (const grp of lampiran.cascadingGroups) {
    cascBody.push([
      {
        content: grp.header,
        colSpan: 5,
        styles: { fillColor: BLUE_GROUP, fontStyle: 'bold', halign: 'center' },
      },
    ]);
    for (const item of grp.items) {
      cascBody.push([item.code, item.name, item.pic, item.targetPrev, item.targetCurrent]);
    }
  }
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['Kode', 'Sasaran Unit / IKU', 'PIC Unit', `Target ${meta.previousYear}`, `Target ${meta.fiscalYear}`]],
    body: cascBody as never,
    styles: { font: 'times', fontSize: 7.8, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39], cellPadding: 1.8 },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { cellWidth: 20 }, 2: { cellWidth: 32 }, 3: { cellWidth: 24, halign: 'center' }, 4: { cellWidth: 24, halign: 'center' } },
  });
  y = getFinalY(pdf, y) + 3;
  writeParagraph(lampiran.cascadingSourceNote, { size: 8, lineH: 4 });

  // =====================================
  // LAMPIRAN B
  // =====================================
  pdf.addPage();
  markPage('lampB');
  y = MARGIN_TOP;
  writeSubHeading(`B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`, 10.5);
  writeParagraph(lampiran.ppasSourceNote, { size: 8.5, lineH: 4 });
  const ppasBody: unknown[] = [];
  let grandTotalB = 0;
  for (const grp of lampiran.ppasUnitGroups) {
    const uSum = sumPpasGroup(grp.items);
    grandTotalB += uSum;
    ppasBody.push([
      { content: grp.code, styles: { fillColor: BLUE_GROUP, fontStyle: 'bold', halign: 'center' } },
      { content: grp.unitName, styles: { fillColor: BLUE_GROUP, fontStyle: 'bold' } },
      { content: '', styles: { fillColor: BLUE_GROUP } },
      { content: formatNumber(uSum), styles: { fillColor: BLUE_GROUP, fontStyle: 'bold', halign: 'right' } },
    ]);
    grp.items.forEach((item, idx) => {
      if (item.isSubHeader) {
        ppasBody.push([
          '',
          { content: item.label, colSpan: 3, styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        ]);
      } else {
        ppasBody.push([
          `${grp.code}.${idx + 1}`,
          item.label,
          formatNumber(item.amount),
          '',
        ]);
      }
    });
  }
  ppasBody.push([
    { content: 'JUMLAH', colSpan: 3, styles: { fillColor: BLUE_HEADER, fontStyle: 'bold', halign: 'center' } },
    { content: formatNumber(grandTotalB), styles: { fillColor: BLUE_HEADER, fontStyle: 'bold', halign: 'right' } },
  ]);
  autoTable(pdf, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    head: [['No', 'Anggaran Program Unit/Departemen', 'Rincian (Rp)', 'Jumlah (Rp)']],
    body: ppasBody as never,
    styles: { font: 'times', fontSize: 7.8, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39], cellPadding: 1.6 },
    headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
    columnStyles: { 0: { cellWidth: 11, halign: 'center' }, 2: { cellWidth: 28, halign: 'right' }, 3: { cellWidth: 28, halign: 'right' } },
  });

  // =====================================
  // LAMPIRAN C
  // =====================================
  pdf.addPage();
  markPage('lampC');
  y = MARGIN_TOP;
  writeSubHeading(`C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`, 10.5);
  writeParagraph(lampiran.rabRecapIntro, { size: 9, lineH: 4.3 });
  lampiran.rabRecapUnits.forEach((unit, uIdx) => {
    ensureSpace(25);
    writeSubHeading(`${uIdx + 1}. ${unit.unitName}`, 9.5);
    const total = unit.items.reduce((s, x) => s + (x.amount || 0), 0);
    autoTable(pdf, {
      startY: y,
      margin: { left: MARGIN_X, right: MARGIN_X },
      head: [['No', 'Pos/Kelompok Anggaran', 'Jumlah (Rp)']],
      body: [
        ...unit.items.map((item, i) => [i + 1, item.posName, formatNumber(item.amount)]),
        ['', 'Total', formatNumber(total)],
      ],
      styles: { font: 'times', fontSize: 8.2, lineColor: [71, 85, 105], lineWidth: 0.2, textColor: [17, 24, 39] },
      headStyles: { fillColor: BLUE_HEADER, textColor: [15, 23, 42], fontStyle: 'bold', halign: 'center' },
      columnStyles: { 0: { halign: 'center', cellWidth: 10 }, 2: { halign: 'right', cellWidth: 34 } },
      didParseCell(data) {
        if (data.section === 'body' && data.row.index === unit.items.length) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [241, 245, 249];
        }
      },
    });
    y = getFinalY(pdf, y) + 5;
  });

  // =====================================
  // FILL ACCURATE DAFTAR ISI PAGE NUMBERS
  // =====================================
  const toArabicPage = (absPage?: number) =>
    absPage ? String(absPage - frontMatterPages) : '-';

  pdf.setPage(tocPageNumber);
  y = 26;
  pdf.setFont('times', 'bold');
  pdf.setFontSize(13.5);
  pdf.text('DAFTAR ISI', PAGE_W / 2, y, { align: 'center' });
  y += 12;

  const tocEntries: Array<{ label: string; page: string; bold?: boolean; indent?: number }> = [
    { label: 'LEMBAR PENGESAHAN', page: 'ii', bold: true },
    { label: 'KATA PENGANTAR', page: 'iii', bold: true },
    { label: 'DAFTAR TABEL & LAMPIRAN', page: 'v', bold: true },
    { label: 'BAB I PENDAHULUAN', page: toArabicPage(tocMarks.bab1), bold: true },
    { label: 'BAB II ANALISIS KONDISI LINGKUNGAN', page: toArabicPage(tocMarks.bab2), bold: true },
    { label: 'BAB III GRAND STRATEGY', page: toArabicPage(tocMarks.bab3), bold: true },
    { label: 'BAB IV RENCANA KEUANGAN', page: toArabicPage(tocMarks.bab4), bold: true },
    { label: 'BAB V ANALISIS RISIKO', page: toArabicPage(tocMarks.bab5), bold: true },
    { label: 'BAB VI PENUTUP', page: toArabicPage(tocMarks.bab6), bold: true },
    { label: 'LAMPIRAN', page: toArabicPage(tocMarks.lampA), bold: true },
    { label: 'A. Matriks Cascading Sasaran Strategis dan IKU', page: toArabicPage(tocMarks.lampA), indent: 6 },
    { label: `B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`, page: toArabicPage(tocMarks.lampB), indent: 6 },
    { label: `C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`, page: toArabicPage(tocMarks.lampC), indent: 6 },
  ];

  pdf.setFontSize(10.5);
  for (const e of tocEntries) {
    pdf.setFont('times', e.bold ? 'bold' : 'normal');
    const xStart = MARGIN_X + (e.indent || 0);
    pdf.text(e.label, xStart, y);
    const labelW = pdf.getTextWidth(e.label);
    const pgW = pdf.getTextWidth(e.page);
    const dotStart = xStart + labelW + 2;
    const dotEnd = PAGE_W - MARGIN_X - pgW - 2;
    if (dotEnd > dotStart) {
      pdf.setFont('times', 'normal');
      const dotCount = Math.floor((dotEnd - dotStart) / pdf.getTextWidth('.'));
      pdf.text('.'.repeat(Math.max(2, dotCount)), dotStart, y);
    }
    pdf.setFont('times', e.bold ? 'bold' : 'normal');
    pdf.text(e.page, PAGE_W - MARGIN_X, y, { align: 'right' });
    y += 7;
  }

  // =====================================
  // STAMP ROMAN & ARABIC PAGE NUMBERS
  // =====================================
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(51, 65, 85);
    const label = p <= frontMatterPages ? toRoman(p) : String(p - frontMatterPages);
    pdf.text(label, PAGE_W / 2, PAGE_H - 10, { align: 'center' });
  }

  const filename = `Renja_${meta.fiscalYear}_${sanitizeFilename(meta.departmentName)}.pdf`;
  pdf.save(filename);
}
