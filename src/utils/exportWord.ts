import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  NumberFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import { InfographicSlot, RenjaDocument } from '../types/renja';
import {
  formatNumber,
  formatPercent,
  sanitizeFilename,
  sumPpasGroup,
} from './format';
import {
  dataUrlToUint8Array,
  generateDefaultEmblemSvg,
  getImageDimensions,
  svgStringToPngDataUrl,
} from './logo';
import { rasterizeSvgToPng } from './infographicCanvas';

const FONT = 'Georgia';
const HEADER_FILL = 'C6D9F1';
const GROUP_FILL = 'DCE6F2';
const SUB_FILL = 'EDF2F7';
const TOTAL_FILL = 'F1F5F9';

const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '475569' },
};

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function makeCell(
  text: string | Paragraph[],
  opts: {
    fill?: string;
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    colSpan?: number;
    widthPct?: number;
    size?: number;
    italics?: boolean;
  } = {}
): TableCell {
  const children = Array.isArray(text)
    ? text
    : [
        new Paragraph({
          alignment: opts.align ?? AlignmentType.LEFT,
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text,
              font: FONT,
              size: (opts.size ?? 8.5) * 2,
              bold: opts.bold,
              italics: opts.italics,
              color: '111827',
            }),
          ],
        }),
      ];

  return new TableCell({
    children,
    columnSpan: opts.colSpan,
    verticalAlign: VerticalAlign.CENTER,
    width: opts.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: opts.fill
      ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.fill }
      : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
  });
}

function headingP(text: string, sizePt = 13, spaceAfter = 160): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: spaceAfter },
    children: [
      new TextRun({
        text,
        font: FONT,
        bold: true,
        size: sizePt * 2,
        color: '0F172A',
      }),
    ],
  });
}

function subHeadingP(text: string, sizePt = 10.5): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({
        text,
        font: FONT,
        bold: true,
        size: sizePt * 2,
        color: '0F172A',
      }),
    ],
  });
}

function bodyP(text: string, opts: { indent?: boolean; sizePt?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; spaceAfter?: number; italics?: boolean; bold?: boolean } = {}): Paragraph {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    indent: opts.indent ? { firstLine: 420 } : undefined,
    spacing: { before: 0, after: opts.spaceAfter ?? 100, line: 280 },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: (opts.sizePt ?? 10) * 2,
        italics: opts.italics,
        bold: opts.bold,
        color: '111827',
      }),
    ],
  });
}

function tableTitleP(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 140, after: 60 },
    children: [
      new TextRun({ text, font: FONT, bold: true, size: 18, color: '0F172A' }),
    ],
  });
}

function pageFooter(): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            font: FONT,
            size: 18,
            color: '334155',
          }),
        ],
      }),
    ],
  });
}

function makeSimpleTable(
  headers: string[],
  rows: string[][],
  opts: { colWidths?: number[]; aligns?: Array<(typeof AlignmentType)[keyof typeof AlignmentType]>; totalRow?: boolean } = {}
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      makeCell(h, {
        fill: HEADER_FILL,
        bold: true,
        align: AlignmentType.CENTER,
        widthPct: opts.colWidths?.[i],
      })
    ),
  });

  const bodyRows = rows.map((row, rIdx) => {
    const isTotal = opts.totalRow && rIdx === rows.length - 1;
    return new TableRow({
      children: row.map((val, cIdx) =>
        makeCell(val, {
          fill: isTotal ? TOTAL_FILL : undefined,
          bold: isTotal,
          align: opts.aligns?.[cIdx] ?? AlignmentType.LEFT,
          widthPct: opts.colWidths?.[cIdx],
        })
      ),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [headerRow, ...bodyRows],
  });
}

export async function exportRenjaToWord(doc: RenjaDocument): Promise<void> {
  const { meta, preface, bab1, bab2, bab3, bab4, bab5, bab6, lampiran } = doc;

  // Prepare cover logo
  let logoRun: ImageRun | null = null;
  try {
    let logoUrl = meta.logoDataUrl;
    if (!logoUrl && meta.useDefaultLogo) {
      logoUrl = await svgStringToPngDataUrl(generateDefaultEmblemSvg(), 420, 420);
    }
    if (logoUrl) {
      const dims = await getImageDimensions(logoUrl);
      const maxPx = 195;
      const ratio = dims.width / dims.height;
      logoRun = new ImageRun({
        type: 'png',
        data: dataUrlToUint8Array(logoUrl),
        transformation: {
          width: ratio >= 1 ? maxPx : Math.round(maxPx * ratio),
          height: ratio >= 1 ? Math.round(maxPx / ratio) : maxPx,
        },
      });
    }
  } catch {
    logoRun = null;
  }

  // Helper to build ImageRun from PNG data URL
  const makeImgRun = async (dataUrl: string | null, maxH: number, maxW: number): Promise<ImageRun | null> => {
    if (!dataUrl) return null;
    try {
      const d = await getImageDimensions(dataUrl);
      const ratio = d.width / d.height;
      let w = maxW;
      let h = w / ratio;
      if (h > maxH) {
        h = maxH;
        w = h * ratio;
      }
      return new ImageRun({
        type: 'png',
        data: dataUrlToUint8Array(dataUrl),
        transformation: { width: Math.round(w), height: Math.round(h) },
      });
    } catch {
      return null;
    }
  };

  // =====================================
  // SECTION 1: FRONT MATTER (i - v)
  // =====================================
  const frontChildren: Array<Paragraph | Table> = [
    // Cover
    new Paragraph({ spacing: { before: 1400 } }),
    headingP(meta.title.toUpperCase(), 19, 120),
    headingP(meta.departmentName.toUpperCase(), 15, 100),
    headingP(`TAHUN ANGGARAN ${meta.fiscalYear}`, 12, 800),
    ...(logoRun
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 300, after: 800 },
            children: [logoRun],
          }),
        ]
      : [new Paragraph({ spacing: { before: 1200 } })]),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: 'Membawahi Unit:', font: FONT, bold: true, size: 20 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 1400 },
      children: [new TextRun({ text: meta.subUnitsSummary, font: FONT, size: 19 })],
    }),
    headingP(meta.organizationName.toUpperCase(), 13, 60),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: meta.organizationAddress, font: FONT, size: 18 })],
    }),
    new Paragraph({ children: [new PageBreak()] }),

    // Lembar Pengesahan
    new Paragraph({ spacing: { before: 400 } }),
    headingP('LEMBAR PENGESAHAN', 14, 320),
    headingP(meta.title.toUpperCase(), 11.5, 60),
    headingP(meta.departmentName.toUpperCase(), 11.5, 60),
    headingP(`${meta.organizationName.toUpperCase()} TAHUN ${meta.fiscalYear}`, 11.5, 500),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: `${meta.city}, ${meta.documentDate}`, font: FONT, size: 21 })],
    }),
  ];

  // Signature grid table
  const sigCells: TableCell[] = [];
  for (const s of meta.signers) {
    const sigImg = await makeImgRun(s.signatureDataUrl, 58, 120);
    const qrImg = meta.showDigitalStamp ? await makeImgRun(s.qrDataUrl, 52, 52) : null;
    const sigChildren: Array<ImageRun | TextRun> = [];
    if (sigImg) sigChildren.push(sigImg);
    if (qrImg) {
      sigChildren.push(new TextRun({ text: '   ' }));
      sigChildren.push(qrImg);
    }

    sigCells.push(
      new TableCell({
        width: { size: Math.floor(100 / meta.signers.length), type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: s.label, font: FONT, size: 20 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: s.role, font: FONT, size: 20 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 180 },
            children: sigChildren.length > 0 ? sigChildren : [new TextRun({ text: ' ', size: 48 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: s.name, font: FONT, bold: true, underline: {}, size: 20 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: `NIP. ${s.nip}`, font: FONT, size: 19 })],
          }),
          ...(meta.showDigitalStamp && s.hashShort
            ? [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `Terverifikasi SHA-256: ${s.hashShort}`,
                      font: 'Courier New',
                      size: 12,
                      color: '64748B',
                    }),
                  ],
                }),
              ]
            : []),
        ],
      })
    );
  }
  frontChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_BORDERS,
      rows: [new TableRow({ children: sigCells })],
    })
  );

  // Kata Pengantar
  const primarySig = meta.signers[0];
  const prefaceSigImg = meta.showSignatureInPreface
    ? await makeImgRun(primarySig?.signatureDataUrl ?? null, 48, 120)
    : null;

  frontChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    headingP('KATA PENGANTAR', 14, 240),
    ...(preface.openingGreeting
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: true,
            spacing: { after: 200 },
            children: [new TextRun({ text: preface.openingGreeting, font: FONT, bold: true, size: 24 })],
          }),
        ]
      : []),
    ...preface.paragraphs.map((p) => bodyP(p, { indent: true, sizePt: 10.5, spaceAfter: 120 })),
    ...(preface.closingGreeting
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            bidirectional: true,
            spacing: { before: 160, after: 320 },
            children: [new TextRun({ text: preface.closingGreeting, font: FONT, bold: true, size: 24 })],
          }),
        ]
      : []),
    new Paragraph({
      indent: { left: 5200 },
      children: [new TextRun({ text: `${meta.city}, ${meta.documentDate}`, font: FONT, size: 21 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      spacing: { after: 120 },
      children: [new TextRun({ text: preface.signerRole, font: FONT, size: 21 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      spacing: { before: 60, after: 100 },
      children: prefaceSigImg ? [prefaceSigImg] : [new TextRun({ text: ' ', size: 48 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      children: [new TextRun({ text: preface.signerName, font: FONT, bold: true, size: 21 })],
    }),
    // Daftar Isi Summary
    new Paragraph({ children: [new PageBreak()] }),
    headingP('DAFTAR ISI', 14, 240),
    ...[
      'LEMBAR PENGESAHAN ............................................................................ ii',
      'KATA PENGANTAR ................................................................................ iii',
      'DAFTAR TABEL & LAMPIRAN ................................................................. v',
      'BAB I PENDAHULUAN',
      'BAB II ANALISIS KONDISI LINGKUNGAN',
      'BAB III GRAND STRATEGY',
      'BAB IV RENCANA KEUANGAN',
      'BAB V ANALISIS RISIKO',
      'BAB VI PENUTUP',
      'LAMPIRAN A — Matriks Cascading Sasaran Strategis dan IKU',
      `LAMPIRAN B — Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`,
      `LAMPIRAN C — Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`,
    ].map((line) => bodyP(line, { sizePt: 10.5, align: AlignmentType.LEFT, spaceAfter: 90 })),
    // Daftar Tabel
    new Paragraph({ children: [new PageBreak()] }),
    headingP('DAFTAR TABEL', 14, 200),
    ...[
      `Tabel 1 Ruang Lingkup Unit ${meta.departmentName}`,
      `Tabel 2 Capaian IKU ${meta.previousYear} ${bab1.prevIkuUnitLabel}`,
      `Tabel 3 Rekap Capaian Pendapatan ${bab1.prevIkuUnitLabel} ${meta.previousYear}`,
      `Tabel 4 Realisasi Serapan Anggaran ${meta.previousYear} ${bab1.prevIkuUnitLabel}`,
      'Tabel 5 Matriks Analisis dan Strategi (SWOT)',
      `Tabel 6 Peta Strategi ${meta.departmentName} ${meta.fiscalYear}`,
      `Tabel 7 Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`,
      'Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran',
      `Tabel 9 Perbandingan PPAS dan RAB Usulan ${meta.fiscalYear}`,
      `Tabel 10 ${bab4.detailComparisonTitle}`,
      `Tabel 11 Sumber Pendapatan ${meta.departmentName} ${meta.fiscalYear}`,
      `Tabel 12 Analisis Risiko ${meta.departmentName} ${meta.fiscalYear}`,
    ].map((line) => bodyP(line, { sizePt: 10, align: AlignmentType.LEFT, spaceAfter: 60 })),
    headingP('DAFTAR LAMPIRAN', 14, 160),
    bodyP('A. Matriks Cascading Sasaran Strategis dan IKU', { align: AlignmentType.LEFT }),
    bodyP(`B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`, { align: AlignmentType.LEFT }),
    bodyP(`C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`, { align: AlignmentType.LEFT })
  );

  // =====================================
  // SECTION 2: MAIN BODY (1, 2, 3...)
  // =====================================
  const revT = bab1.prevRevenueRows.reduce((s, r) => s + r.target, 0);
  const revR = bab1.prevRevenueRows.reduce((s, r) => s + r.realization, 0);
  const budA = bab1.prevBudgetRows.reduce((s, r) => s + r.allocation, 0);
  const budR = bab1.prevBudgetRows.reduce((s, r) => s + r.realization, 0);
  const totalPpas = bab4.unitBudgets.reduce((s, r) => s + r.ppasAmount, 0);
  const totalCat = bab4.categories.reduce((s, r) => s + r.amount, 0);
  const dPpas = bab4.detailComparisons.reduce((s, r) => s + r.ppasAmount, 0);
  const dRab = bab4.detailComparisons.reduce((s, r) => s + r.rabAmount, 0);
  const closingSigImg = meta.showSignatureInClosing
    ? await makeImgRun(primarySig?.signatureDataUrl ?? null, 48, 120)
    : null;

  // Pre-build embedded Canvas infographics per chapter slot
  const slotInfographics: Record<InfographicSlot, Paragraph[]> = {
    bab1: [],
    bab2: [],
    bab3: [],
    bab4: [],
    bab5: [],
  };
  for (const item of doc.infographics || []) {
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
    const maxW = 580;
    const ratio = maxW / Math.max(1, dims.width || 1200);
    const w = Math.round((dims.width || 1200) * ratio);
    const h = Math.round((dims.height || 720) * ratio);
    slotInfographics[item.slot].push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 160, after: 60 },
        children: [
          new ImageRun({
            data: dataUrlToUint8Array(png),
            transformation: { width: w, height: h },
            type: 'png',
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 160 },
        children: [
          new TextRun({
            text: item.caption ? `${item.title} — ${item.caption}` : item.title,
            font: FONT,
            italics: true,
            size: 16,
            color: '475569',
          }),
        ],
      })
    );
  }

  const mainChildren: Array<Paragraph | Table> = [
    // BAB I
    headingP('BAB I', 13.5, 40),
    headingP('PENDAHULUAN', 13.5, 180),
    subHeadingP('A. Latar Belakang'),
    ...bab1.latarBelakangParagraphs.map((p) => bodyP(p, { indent: true })),
    tableTitleP(`Tabel 1 Ruang Lingkup Unit ${meta.departmentName}`),
    makeSimpleTable(
      ['No', 'Unit', 'Fungsi Utama', `IKU Fokus ${meta.fiscalYear}`],
      bab1.units.map((u, i) => [String(i + 1), u.name, u.mainFunction, u.ikuFocus]),
      { colWidths: [6, 22, 46, 26], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT] }
    ),
    subHeadingP('1. Capaian Indikator Kinerja Utama (IKU) Tahun Sebelumnya', 10),
    bodyP(bab1.prevIkuIntro, { sizePt: 9.5 }),
    tableTitleP(`Tabel 2 Capaian IKU ${meta.previousYear} ${bab1.prevIkuUnitLabel}`),
    makeSimpleTable(
      ['No', 'Indikator Kinerja Utama', `Target ${meta.previousYear}`, `Realisasi ${meta.previousYear}`, 'Capaian'],
      bab1.prevIkuRows.map((r, i) => [String(i + 1), r.indicator, r.target, r.realization, r.achievement]),
      { colWidths: [6, 36, 20, 24, 14], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }
    ),
    tableTitleP(`Tabel 3 Rekap Capaian Pendapatan ${bab1.prevIkuUnitLabel} ${meta.previousYear}`),
    makeSimpleTable(
      ['No', 'Uraian', 'Target (Rp)', 'Pendapatan (Rp)', 'Capaian'],
      [
        ...bab1.prevRevenueRows.map((r, i) => [
          String(i + 1),
          r.description,
          formatNumber(r.target),
          formatNumber(r.realization),
          r.target ? formatPercent((r.realization / r.target) * 100) : '0%',
        ]),
        ['', 'Jumlah', formatNumber(revT), formatNumber(revR), revT ? formatPercent((revR / revT) * 100) : '0%'],
      ],
      { colWidths: [7, 37, 20, 20, 16], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.RIGHT], totalRow: true }
    ),
    bodyP(bab1.prevIkuFootnote, { sizePt: 9 }),
    subHeadingP('2. Capaian Realisasi Keuangan Tahun Sebelumnya', 10),
    bodyP(bab1.prevBudgetIntro, { sizePt: 9.5 }),
    tableTitleP(`Tabel 4 Realisasi Serapan Anggaran ${meta.previousYear} ${bab1.prevIkuUnitLabel}`),
    makeSimpleTable(
      ['No', 'Indikator Kinerja Utama', `Alokasi (Rp)`, `Realisasi (Rp)`, 'Serapan'],
      [
        ...bab1.prevBudgetRows.map((r, i) => [
          String(i + 1),
          r.indicator,
          formatNumber(r.allocation),
          formatNumber(r.realization),
          r.allocation ? formatPercent((r.realization / r.allocation) * 100) : '0%',
        ]),
        ['', 'Jumlah', formatNumber(budA), formatNumber(budR), budA ? formatPercent((budR / budA) * 100) : '0%'],
      ],
      { colWidths: [7, 39, 20, 20, 14], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.RIGHT], totalRow: true }
    ),
    bodyP(bab1.prevBudgetNote, { sizePt: 9 }),
    subHeadingP(`3. Deskripsi yang Ingin Dicapai pada Tahun ${meta.fiscalYear}`, 10),
    ...bab1.targetAchievements.map((t) => bodyP(`•  ${t}`, { sizePt: 9.5, spaceAfter: 60 })),
    subHeadingP('B. Tujuan'),
    ...bab1.objectives.map((o, i) => bodyP(`${i + 1}) ${o}`, { sizePt: 9.5, spaceAfter: 60 })),
    subHeadingP('C. Manfaat'),
    bodyP(bab1.benefits, { indent: true, sizePt: 9.5 }),
    ...slotInfographics.bab1,

    // BAB II
    new Paragraph({ children: [new PageBreak()] }),
    headingP('BAB II', 13.5, 40),
    headingP('ANALISIS KONDISI LINGKUNGAN', 13.5, 180),
    bodyP(bab2.intro, { indent: true }),
    subHeadingP('A. Analisis Lingkungan Internal'),
    bodyP('1. Faktor Kekuatan (Strength)', { bold: true, sizePt: 9.5, spaceAfter: 40 }),
    ...bab2.strengths.map((s, i) => bodyP(`${String.fromCharCode(97 + i)}) ${s.text} (${s.tag})`, { sizePt: 9.5, spaceAfter: 30 })),
    bodyP('2. Faktor Kelemahan (Weakness)', { bold: true, sizePt: 9.5, spaceAfter: 40 }),
    ...bab2.weaknesses.map((w, i) => bodyP(`${String.fromCharCode(97 + i)}) ${w.text} (${w.tag})`, { sizePt: 9.5, spaceAfter: 30 })),
    subHeadingP('B. Analisis Lingkungan Eksternal'),
    bodyP('1. Faktor Peluang (Opportunities)', { bold: true, sizePt: 9.5, spaceAfter: 40 }),
    ...bab2.opportunities.map((o, i) => bodyP(`${String.fromCharCode(97 + i)}) ${o.text}`, { sizePt: 9.5, spaceAfter: 30 })),
    bodyP('2. Faktor Ancaman/Tantangan (Threats)', { bold: true, sizePt: 9.5, spaceAfter: 40 }),
    ...bab2.threats.map((t, i) => bodyP(`${String.fromCharCode(97 + i)}) ${t.text}`, { sizePt: 9.5, spaceAfter: 30 })),
    subHeadingP('C. Strategi Peningkatan Kinerja'),
    tableTitleP('Tabel 5 Matriks Analisis dan Strategi (SWOT)'),
    makeSimpleTable(
      ['FAKTOR', 'KEKUATAN (S)', 'KELEMAHAN (W)'],
      [
        ['Faktor Internal', bab2.strengths.map((s, i) => `${i + 1}. ${s.text}`).join('\n'), bab2.weaknesses.map((w, i) => `${i + 1}. ${w.text}`).join('\n')],
        [
          `PELUANG (O): ${bab2.opportunities.map((o, i) => `${i + 1}. ${o.text}`).join('; ')}`,
          `STRATEGI (SO): ${bab2.strategySO.map((s, i) => `${i + 1}. ${s}`).join('; ')}`,
          `STRATEGI (WO): ${bab2.strategyWO.map((s, i) => `${i + 1}. ${s}`).join('; ')}`,
        ],
        [
          `ANCAMAN (T): ${bab2.threats.map((t, i) => `${i + 1}. ${t.text}`).join('; ')}`,
          `STRATEGI (ST): ${bab2.strategyST.map((s, i) => `${i + 1}. ${s}`).join('; ')}`,
          `STRATEGI (WT): ${bab2.strategyWT.map((s, i) => `${i + 1}. ${s}`).join('; ')}`,
        ],
      ],
      { colWidths: [28, 36, 36] }
    ),
    ...slotInfographics.bab2,

    // BAB III
    new Paragraph({ children: [new PageBreak()] }),
    headingP('BAB III', 13.5, 40),
    headingP('GRAND STRATEGY', 13.5, 180),
    subHeadingP('A. Peta Strategi'),
    bodyP(bab3.strategyMapIntro, { indent: true }),
    tableTitleP(`Tabel 6 Peta Strategi ${meta.departmentName} ${meta.fiscalYear}`),
    makeSimpleTable(
      ['Perspektif', 'Sasaran Strategis Unit (SSU)', 'IKU Utama'],
      bab3.strategyMap.map((r) => [r.perspective, r.ssuList.join('; '), r.ikuSummary]),
      { colWidths: [22, 46, 32] }
    ),
    ...slotInfographics.bab3,
    subHeadingP('B. Sasaran Strategis dan Indikator Kinerja Utama'),
    bodyP(bab3.grandStrategyIntro, { indent: true }),
  ];

  for (const goal of bab3.strategicGoals) {
    mainChildren.push(
      subHeadingP(`${goal.number}. Sasaran Strategis ${goal.number} (Perspektif ${goal.perspective}): ${goal.title}`, 10)
    );
    for (const iku of goal.ikus) {
      const stratParas: Paragraph[] = [
        new Paragraph({ children: [new TextRun({ text: '1) Perencanaan', font: FONT, bold: true, size: 17 })] }),
        ...iku.planning.map((x) => new Paragraph({ children: [new TextRun({ text: `   - ${x}`, font: FONT, size: 17 })] })),
        new Paragraph({ spacing: { before: 60 }, children: [new TextRun({ text: '2) Pelaksanaan', font: FONT, bold: true, size: 17 })] }),
        ...iku.execution.map((x) => new Paragraph({ children: [new TextRun({ text: `   - ${x}`, font: FONT, size: 17 })] })),
        new Paragraph({ spacing: { before: 60 }, children: [new TextRun({ text: '3) Evaluasi', font: FONT, bold: true, size: 17 })] }),
        ...iku.evaluation.map((x) => new Paragraph({ children: [new TextRun({ text: `   - ${x}`, font: FONT, size: 17 })] })),
      ];
      mainChildren.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: TABLE_BORDERS,
          rows: [
            new TableRow({ children: [makeCell(`IKU ${iku.number}: ${iku.name} (${iku.code})`, { fill: GROUP_FILL, bold: true, colSpan: 3 })] }),
            new TableRow({ children: [makeCell('Deskripsi IKU', { bold: true, widthPct: 24 }), makeCell(':', { align: AlignmentType.CENTER, widthPct: 4 }), makeCell(iku.description, { widthPct: 72 })] }),
            new TableRow({ children: [makeCell(`Target ${meta.fiscalYear}`, { bold: true }), makeCell(':', { align: AlignmentType.CENTER }), makeCell(iku.target)] }),
            new TableRow({ children: [makeCell('PIC IKU', { bold: true }), makeCell(':', { align: AlignmentType.CENTER }), makeCell(iku.pic)] }),
            new TableRow({ children: [makeCell('Strategi Pencapaian IKU', { fill: SUB_FILL, bold: true, colSpan: 3 })] }),
            new TableRow({ children: [makeCell(stratParas, { colSpan: 3 })] }),
          ],
        }),
        new Paragraph({ spacing: { after: 100 } })
      );
    }
  }

  // BAB IV
  mainChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    headingP('BAB IV', 13.5, 40),
    headingP('RENCANA KEUANGAN', 13.5, 180),
    subHeadingP('A. Pagu Anggaran Berdasarkan Unit'),
    bodyP(bab4.introText, { indent: true }),
    tableTitleP(`Tabel 7 Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`),
    makeSimpleTable(
      ['No', 'Unit', `PPAS ${meta.fiscalYear} (Rp)`, 'Porsi Dept.', 'Porsi Yayasan'],
      [
        ...bab4.unitBudgets.map((u, i) => [
          String(i + 1),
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
      { colWidths: [7, 41, 22, 15, 15], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.RIGHT], totalRow: true }
    ),
    bodyP(bab4.unitBudgetsNote, { sizePt: 9 }),
    subHeadingP('B. Sebaran Anggaran Berdasarkan Kategori Anggaran'),
    tableTitleP('Tabel 8 Sebaran Anggaran Berdasarkan Kategori Anggaran'),
    makeSimpleTable(
      ['No', 'Kategori Anggaran', 'Jumlah (Rp)', 'Porsi'],
      [
        ...bab4.categories.map((c, i) => [
          String(i + 1),
          c.category,
          formatNumber(c.amount),
          totalCat > 0 ? formatPercent((c.amount / totalCat) * 100) : '0%',
        ]),
        ['', 'Jumlah', formatNumber(totalCat), '100%'],
      ],
      { colWidths: [8, 52, 24, 16], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT], totalRow: true }
    ),
    bodyP(bab4.categoriesNote, { sizePt: 9 }),
    subHeadingP('C. Kesesuaian RAB Usulan Unit dengan PPAS'),
    tableTitleP(`Tabel 9 Perbandingan PPAS dan RAB Usulan ${meta.fiscalYear}`),
    makeSimpleTable(
      ['Unit', 'PPAS (Rp)', 'RAB Usulan (Rp)', 'Selisih (Rp)', 'Keterangan'],
      bab4.rabComparisons.map((r) => [
        r.unitName,
        formatNumber(r.ppasAmount),
        formatNumber(r.rabAmount),
        formatNumber(r.ppasAmount - r.rabAmount),
        r.note,
      ]),
      { colWidths: [20, 19, 19, 18, 24], aligns: [AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.LEFT] }
    ),
    tableTitleP(`Tabel 10 ${bab4.detailComparisonTitle}`),
    makeSimpleTable(
      ['Pos Anggaran', 'PPAS (Rp)', 'RAB Usulan (Rp)', 'Selisih (Rp)'],
      [
        ...bab4.detailComparisons.map((d) => [
          d.posName,
          formatNumber(d.ppasAmount),
          formatNumber(d.rabAmount),
          formatNumber(d.ppasAmount - d.rabAmount),
        ]),
        ['Jumlah', formatNumber(dPpas), formatNumber(dRab), formatNumber(dPpas - dRab)],
      ],
      { colWidths: [40, 20, 20, 20], aligns: [AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT, AlignmentType.RIGHT], totalRow: true }
    ),
    bodyP(bab4.detailComparisonNote, { sizePt: 9 }),
    subHeadingP('D. Sumber Pendapatan Departemen'),
    tableTitleP(`Tabel 11 Sumber Pendapatan ${meta.departmentName} ${meta.fiscalYear}`),
    makeSimpleTable(
      ['No', 'Unit', 'Sumber Pendapatan', 'Keterangan'],
      bab4.revenueSources.map((s, i) => [String(i + 1), s.unitName, s.source, s.note]),
      { colWidths: [7, 21, 36, 36], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT] }
    ),
    ...slotInfographics.bab4,

    // BAB V
    new Paragraph({ children: [new PageBreak()] }),
    headingP('BAB V', 13.5, 40),
    headingP('ANALISIS RISIKO', 13.5, 180),
    bodyP(bab5.intro, { indent: true }),
    tableTitleP(`Tabel 12 Analisis Risiko ${meta.departmentName} ${meta.fiscalYear}`),
    makeSimpleTable(
      ['No', 'Risiko', 'Penyebab', 'Dampak', 'Tingkat', 'Mitigasi', 'PIC'],
      bab5.risks.map((r, i) => [String(i + 1), r.risk, r.cause, r.impact, r.level, r.mitigation, r.pic]),
      { colWidths: [5, 16, 17, 17, 10, 23, 12], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT] }
    ),
    ...slotInfographics.bab5,

    // BAB VI
    new Paragraph({ children: [new PageBreak()] }),
    headingP('BAB VI', 13.5, 40),
    headingP('PENUTUP', 13.5, 180),
    ...bab6.paragraphs.map((p) => bodyP(p, { indent: true, sizePt: 10.5, spaceAfter: 140 })),
    new Paragraph({ spacing: { before: 400 } }),
    new Paragraph({
      indent: { left: 5200 },
      children: [new TextRun({ text: `${meta.city}, ${meta.documentDate}`, font: FONT, size: 21 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      spacing: { after: 120 },
      children: [new TextRun({ text: bab6.signerRole, font: FONT, size: 21 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      spacing: { before: 60, after: 100 },
      children: closingSigImg ? [closingSigImg] : [new TextRun({ text: ' ', size: 48 })],
    }),
    new Paragraph({
      indent: { left: 5200 },
      children: [new TextRun({ text: bab6.signerName, font: FONT, bold: true, size: 21 })],
    }),

    // LAMPIRAN A
    new Paragraph({ children: [new PageBreak()] }),
    headingP('LAMPIRAN', 13.5, 140),
    subHeadingP('A. Matriks Cascading Sasaran Strategis dan IKU'),
  );

  const cascRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: ['Kode', 'Sasaran Unit / IKU', 'PIC Unit', `Target ${meta.previousYear}`, `Target ${meta.fiscalYear}`].map((h) =>
        makeCell(h, { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER })
      ),
    }),
  ];
  for (const grp of lampiran.cascadingGroups) {
    cascRows.push(new TableRow({ children: [makeCell(grp.header, { fill: GROUP_FILL, bold: true, align: AlignmentType.CENTER, colSpan: 5 })] }));
    for (const item of grp.items) {
      cascRows.push(
        new TableRow({
          children: [
            makeCell(item.code, { widthPct: 14 }),
            makeCell(item.name, { widthPct: 36 }),
            makeCell(item.pic, { widthPct: 22 }),
            makeCell(item.targetPrev, { align: AlignmentType.CENTER, widthPct: 14 }),
            makeCell(item.targetCurrent, { align: AlignmentType.CENTER, widthPct: 14 }),
          ],
        })
      );
    }
  }
  mainChildren.push(
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: TABLE_BORDERS, rows: cascRows }),
    bodyP(lampiran.cascadingSourceNote, { sizePt: 8.5, italics: true }),

    // LAMPIRAN B
    new Paragraph({ children: [new PageBreak()] }),
    subHeadingP(`B. Rincian Pagu Anggaran (PPAS) ${meta.fiscalYear} per Unit`),
    bodyP(lampiran.ppasSourceNote, { sizePt: 8.5, italics: true })
  );

  const ppasRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        makeCell('No', { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER, widthPct: 8 }),
        makeCell('Anggaran Program Unit/Departemen', { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER, widthPct: 52 }),
        makeCell('Rincian (Rp)', { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER, widthPct: 20 }),
        makeCell('Jumlah (Rp)', { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER, widthPct: 20 }),
      ],
    }),
  ];
  let grandTotalB = 0;
  for (const grp of lampiran.ppasUnitGroups) {
    const uSum = sumPpasGroup(grp.items);
    grandTotalB += uSum;
    ppasRows.push(
      new TableRow({
        children: [
          makeCell(grp.code, { fill: GROUP_FILL, bold: true, align: AlignmentType.CENTER }),
          makeCell(grp.unitName, { fill: GROUP_FILL, bold: true }),
          makeCell('', { fill: GROUP_FILL }),
          makeCell(formatNumber(uSum), { fill: GROUP_FILL, bold: true, align: AlignmentType.RIGHT }),
        ],
      })
    );
    grp.items.forEach((item, idx) => {
      if (item.isSubHeader) {
        ppasRows.push(
          new TableRow({
            children: [
              makeCell(''),
              makeCell(item.label, { bold: true, italics: true, colSpan: 3, fill: 'F8FAFC' }),
            ],
          })
        );
      } else {
        ppasRows.push(
          new TableRow({
            children: [
              makeCell(`${grp.code}.${idx + 1}`, { align: AlignmentType.CENTER }),
              makeCell(item.label),
              makeCell(formatNumber(item.amount), { align: AlignmentType.RIGHT }),
              makeCell(''),
            ],
          })
        );
      }
    });
  }
  ppasRows.push(
    new TableRow({
      children: [
        makeCell('JUMLAH', { fill: HEADER_FILL, bold: true, align: AlignmentType.CENTER, colSpan: 3 }),
        makeCell(formatNumber(grandTotalB), { fill: HEADER_FILL, bold: true, align: AlignmentType.RIGHT }),
      ],
    })
  );
  mainChildren.push(
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: TABLE_BORDERS, rows: ppasRows }),

    // LAMPIRAN C
    new Paragraph({ children: [new PageBreak()] }),
    subHeadingP(`C. Rekapitulasi RAB Usulan Unit ${meta.fiscalYear}`),
    bodyP(lampiran.rabRecapIntro, { sizePt: 9 })
  );

  lampiran.rabRecapUnits.forEach((unit, uIdx) => {
    const total = unit.items.reduce((s, x) => s + x.amount, 0);
    mainChildren.push(
      bodyP(`${uIdx + 1}. ${unit.unitName}`, { bold: true, sizePt: 9.5, spaceAfter: 60 }),
      makeSimpleTable(
        ['No', 'Pos/Kelompok Anggaran', 'Jumlah (Rp)'],
        [
          ...unit.items.map((item, i) => [String(i + 1), item.posName, formatNumber(item.amount)]),
          ['', 'Total', formatNumber(total)],
        ],
        { colWidths: [8, 66, 26], aligns: [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.RIGHT], totalRow: true }
      ),
      new Paragraph({ spacing: { after: 120 } })
    );
  });

  const wordDoc = new Document({
    creator: meta.organizationName,
    title: `${meta.title} ${meta.departmentName} ${meta.fiscalYear}`,
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 twips
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1247 },
            pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
          },
        },
        footers: { default: pageFooter() },
        children: frontChildren,
      },
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1247 },
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        footers: { default: pageFooter() },
        children: mainChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  const filename = `Renja_${meta.fiscalYear}_${sanitizeFilename(meta.departmentName)}.docx`;
  saveAs(blob, filename);
}
