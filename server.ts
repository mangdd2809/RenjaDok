import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL = 'gemini-helium';

const app = express();
app.use(express.json({ limit: '45mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

function buildSystemInstruction(departmentName: string, organizationName: string, fiscalYear: number): string {
  return [
    `Anda adalah konsultan manajemen dan tata kelola perkantoran profesional di Indonesia yang ahli menyusun Dokumen Rencana Kerja dan Anggaran (Renja) resmi untuk yayasan, lembaga pendidikan, instansi, maupun perusahaan.`,
    `Tugas Anda adalah menyesuaikan seluruh atau sebagian isi dokumen Renja secara koheren, realistis, formal, terukur, dan menggunakan Bahasa Indonesia baku yang rapi untuk:`,
    `- Unit/Divisi/Departemen: ${departmentName}`,
    `- Instansi/Yayasan: ${organizationName}`,
    `- Tahun Anggaran: ${fiscalYear}`,
    `Pastikan seluruh istilah, tabel, indikator kinerja utama (IKU), analisis SWOT 5M (Man, Material, Money, Method, System), Peta Strategi Balanced Scorecard, analisis risiko, serta keterkaitan antar bab benar-benar relevan dengan fungsi nyata unit tersebut.`,
    `Jangan membuat nama file, kode markdown, atau teks di luar skema JSON yang diminta.`,
  ].join('\n');
}

const FULL_RENJA_SCHEMA = {
  type: 'object',
  properties: {
    prefaceParagraphs: {
      type: 'array',
      items: { type: 'string' },
      description: '3 sampai 4 paragraf Kata Pengantar formal.',
    },
    bab1: {
      type: 'object',
      properties: {
        latarBelakangParagraphs: { type: 'array', items: { type: 'string' } },
        units: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              mainFunction: { type: 'string' },
              ikuFocus: { type: 'string' },
            },
            required: ['name', 'mainFunction', 'ikuFocus'],
          },
        },
        prevIkuIntro: { type: 'string' },
        prevIkuRows: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              indicator: { type: 'string' },
              target: { type: 'string' },
              realization: { type: 'string' },
              achievement: { type: 'string' },
            },
            required: ['indicator', 'target', 'realization', 'achievement'],
          },
        },
        prevIkuFootnote: { type: 'string' },
        prevBudgetNote: { type: 'string' },
        targetAchievements: { type: 'array', items: { type: 'string' } },
        objectives: { type: 'array', items: { type: 'string' } },
        benefits: { type: 'string' },
      },
      required: [
        'latarBelakangParagraphs',
        'units',
        'prevIkuIntro',
        'prevIkuRows',
        'prevIkuFootnote',
        'prevBudgetNote',
        'targetAchievements',
        'objectives',
        'benefits',
      ],
    },
    bab2: {
      type: 'object',
      properties: {
        intro: { type: 'string' },
        strengths: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              tag: { type: 'string', description: 'Salah satu dari: Man, Material, Money, Method, System' },
            },
            required: ['text', 'tag'],
          },
        },
        weaknesses: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              tag: { type: 'string', description: 'Salah satu dari: Man, Material, Money, Method, System' },
            },
            required: ['text', 'tag'],
          },
        },
        opportunities: { type: 'array', items: { type: 'string' } },
        threats: { type: 'array', items: { type: 'string' } },
        strategySO: { type: 'array', items: { type: 'string' } },
        strategyWO: { type: 'array', items: { type: 'string' } },
        strategyST: { type: 'array', items: { type: 'string' } },
        strategyWT: { type: 'array', items: { type: 'string' } },
      },
      required: [
        'intro',
        'strengths',
        'weaknesses',
        'opportunities',
        'threats',
        'strategySO',
        'strategyWO',
        'strategyST',
        'strategyWT',
      ],
    },
    bab3: {
      type: 'object',
      properties: {
        strategyMapIntro: { type: 'string' },
        strategyMap: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              perspective: {
                type: 'string',
                description: 'Salah satu: Customer, Financial, Internal Business Process, Learning and Growth',
              },
              ssuList: { type: 'array', items: { type: 'string' } },
              ikuSummary: { type: 'string' },
            },
            required: ['perspective', 'ssuList', 'ikuSummary'],
          },
        },
        grandStrategyIntro: { type: 'string' },
        strategicGoals: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              perspective: { type: 'string' },
              title: { type: 'string' },
              ikus: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    code: { type: 'string' },
                    name: { type: 'string' },
                    description: { type: 'string' },
                    target: { type: 'string' },
                    pic: { type: 'string' },
                    planning: { type: 'array', items: { type: 'string' } },
                    execution: { type: 'array', items: { type: 'string' } },
                    evaluation: { type: 'array', items: { type: 'string' } },
                  },
                  required: ['code', 'name', 'description', 'target', 'pic', 'planning', 'execution', 'evaluation'],
                },
              },
            },
            required: ['perspective', 'title', 'ikus'],
          },
        },
      },
      required: ['strategyMapIntro', 'strategyMap', 'grandStrategyIntro', 'strategicGoals'],
    },
    bab4Narrative: {
      type: 'object',
      properties: {
        introText: { type: 'string' },
        unitBudgetsNote: { type: 'string' },
        categoriesNote: { type: 'string' },
        detailComparisonNote: { type: 'string' },
        revenueSources: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              unitName: { type: 'string' },
              source: { type: 'string' },
              note: { type: 'string' },
            },
            required: ['unitName', 'source', 'note'],
          },
        },
      },
      required: ['introText', 'unitBudgetsNote', 'categoriesNote', 'detailComparisonNote', 'revenueSources'],
    },
    bab5: {
      type: 'object',
      properties: {
        intro: { type: 'string' },
        risks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              risk: { type: 'string' },
              cause: { type: 'string' },
              impact: { type: 'string' },
              level: { type: 'string', description: 'Salah satu: Tinggi, Sedang, Rendah' },
              mitigation: { type: 'string' },
              pic: { type: 'string' },
            },
            required: ['risk', 'cause', 'impact', 'level', 'mitigation', 'pic'],
          },
        },
      },
      required: ['intro', 'risks'],
    },
    bab6Paragraphs: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['prefaceParagraphs', 'bab1', 'bab2', 'bab3', 'bab4Narrative', 'bab5', 'bab6Paragraphs'],
};

// Complete extraction schema when generating an entire Renja from uploaded reference documents
const FROM_DOCS_SCHEMA = {
  type: 'object',
  properties: {
    meta: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        departmentName: { type: 'string' },
        fiscalYear: { type: 'number' },
        previousYear: { type: 'number' },
        organizationName: { type: 'string' },
        organizationAddress: { type: 'string' },
        city: { type: 'string' },
        documentDate: { type: 'string' },
        renstraPeriod: { type: 'string' },
        milestoneLabel: { type: 'string' },
        skPpasNumber: { type: 'string' },
        totalFoundationBudget: { type: 'number', description: 'Total anggaran induk/yayasan dalam Rupiah (angka murni tanpa titik/Rp).' },
        subUnitsSummary: { type: 'string', description: 'Daftar sub-unit dipisahkan titik tengah ( · ).' },
        preparerName: { type: 'string' },
        preparerRole: { type: 'string' },
        preparerNip: { type: 'string' },
        approverName: { type: 'string' },
        approverRole: { type: 'string' },
        approverNip: { type: 'string' },
      },
      required: [
        'title',
        'departmentName',
        'fiscalYear',
        'previousYear',
        'organizationName',
        'subUnitsSummary',
        'preparerName',
        'preparerRole',
        'approverName',
        'approverRole',
      ],
    },
    prefaceParagraphs: FULL_RENJA_SCHEMA.properties.prefaceParagraphs,
    bab1: {
      type: 'object',
      properties: {
        ...FULL_RENJA_SCHEMA.properties.bab1.properties,
        prevIkuUnitLabel: { type: 'string' },
        prevRevenueIntro: { type: 'string' },
        prevRevenueRows: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string' },
              target: { type: 'number' },
              realization: { type: 'number' },
            },
            required: ['description', 'target', 'realization'],
          },
        },
        prevBudgetIntro: { type: 'string' },
        prevBudgetRows: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              indicator: { type: 'string' },
              allocation: { type: 'number' },
              realization: { type: 'number' },
            },
            required: ['indicator', 'allocation', 'realization'],
          },
        },
      },
      required: [
        ...FULL_RENJA_SCHEMA.properties.bab1.required,
        'prevIkuUnitLabel',
        'prevRevenueIntro',
        'prevRevenueRows',
        'prevBudgetIntro',
        'prevBudgetRows',
      ],
    },
    bab2: FULL_RENJA_SCHEMA.properties.bab2,
    bab3: FULL_RENJA_SCHEMA.properties.bab3,
    bab4: {
      type: 'object',
      properties: {
        introText: { type: 'string' },
        unitBudgets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              unitName: { type: 'string' },
              ppasAmount: { type: 'number' },
            },
            required: ['unitName', 'ppasAmount'],
          },
        },
        unitBudgetsNote: { type: 'string' },
        categories: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              category: { type: 'string' },
              amount: { type: 'number' },
            },
            required: ['category', 'amount'],
          },
        },
        categoriesNote: { type: 'string' },
        rabComparisons: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              unitName: { type: 'string' },
              ppasAmount: { type: 'number' },
              rabAmount: { type: 'number' },
              note: { type: 'string' },
            },
            required: ['unitName', 'ppasAmount', 'rabAmount', 'note'],
          },
        },
        detailComparisonTitle: { type: 'string' },
        detailComparisonNote: { type: 'string' },
        detailComparisons: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              posName: { type: 'string' },
              ppasAmount: { type: 'number' },
              rabAmount: { type: 'number' },
            },
            required: ['posName', 'ppasAmount', 'rabAmount'],
          },
        },
        revenueSources: FULL_RENJA_SCHEMA.properties.bab4Narrative.properties.revenueSources,
      },
      required: [
        'introText',
        'unitBudgets',
        'unitBudgetsNote',
        'categories',
        'categoriesNote',
        'rabComparisons',
        'detailComparisonTitle',
        'detailComparisonNote',
        'detailComparisons',
        'revenueSources',
      ],
    },
    bab5: FULL_RENJA_SCHEMA.properties.bab5,
    bab6Paragraphs: FULL_RENJA_SCHEMA.properties.bab6Paragraphs,
    lampiranB: {
      type: 'array',
      description: 'Rincian pos anggaran PPAS/RAB per unit yang diambil langsung dari dokumen RAB.',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          unitName: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                amount: { type: 'number' },
                isSubHeader: { type: 'boolean' },
              },
              required: ['label', 'amount'],
            },
          },
        },
        required: ['code', 'unitName', 'items'],
      },
    },
    lampiranC: {
      type: 'array',
      description: 'Rekapitulasi pos RAB Usulan per unit.',
      items: {
        type: 'object',
        properties: {
          unitName: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                posName: { type: 'string' },
                amount: { type: 'number' },
              },
              required: ['posName', 'amount'],
            },
          },
        },
        required: ['unitName', 'items'],
      },
    },
  },
  required: ['meta', 'prefaceParagraphs', 'bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'bab6Paragraphs', 'lampiranB', 'lampiranC'],
};

const SECTION_SCHEMAS: Record<string, object> = {
  'kata-pengantar': {
    type: 'object',
    properties: {
      paragraphs: { type: 'array', items: { type: 'string' } },
    },
    required: ['paragraphs'],
  },
  bab1: FULL_RENJA_SCHEMA.properties.bab1,
  bab2: FULL_RENJA_SCHEMA.properties.bab2,
  bab3: FULL_RENJA_SCHEMA.properties.bab3,
  bab4: FULL_RENJA_SCHEMA.properties.bab4Narrative,
  bab5: FULL_RENJA_SCHEMA.properties.bab5,
  bab6: {
    type: 'object',
    properties: {
      paragraphs: { type: 'array', items: { type: 'string' } },
    },
    required: ['paragraphs'],
  },
};

function parseJsonSafe(raw: string | undefined): unknown {
  if (!raw) throw new Error('Respons AI kosong.');
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(trimmed);
}

interface IncomingSourceFile {
  slot: 'renstra' | 'rab' | 'iku' | 'tambahan';
  name: string;
  mimeType: string;
  kind: 'pdf' | 'image' | 'text';
  content: string;
}

const SLOT_LABELS: Record<string, string> = {
  renstra: 'DOKUMEN RENSTRA YAYASAN / PERUSAHAAN',
  rab: 'DOKUMEN RAB & PAGU ANGGARAN (PPAS)',
  iku: 'DOKUMEN IKU & TARGET IKU',
  tambahan: 'DOKUMEN TAMBAHAN / PENDUKUNG',
};

function buildSourceInputBlocks(files: IncomingSourceFile[]): Array<Record<string, unknown>> {
  const inputBlocks: Array<Record<string, unknown>> = [];

  for (const file of files) {
    const slotTitle = SLOT_LABELS[file.slot] || 'DOKUMEN ACUAN';
    inputBlocks.push({
      type: 'text',
      text: `\n=== ${slotTitle}: ${file.name} ===`,
    });

    if (file.kind === 'pdf' && file.content) {
      inputBlocks.push({
        type: 'document',
        mime_type: 'application/pdf',
        data: file.content,
      });
    } else if (file.kind === 'image' && file.content) {
      inputBlocks.push({
        type: 'image',
        mime_type: file.mimeType || 'image/png',
        data: file.content,
      });
    } else if (file.content) {
      const truncated =
        file.content.length > 180000
          ? file.content.slice(0, 180000) + '\n[...konten dipotong karena ukuran sangat besar...]'
          : file.content;
      inputBlocks.push({
        type: 'text',
        text: truncated,
      });
    }
  }

  return inputBlocks;
}

function sanitizeSvgServer(raw: string): string {
  let svg = (raw || '').trim();
  // Extract first <svg ...>...</svg> block if wrapped in markdown or text
  const match = svg.match(/<svg[\s\S]*?<\/svg>/i);
  if (match) {
    svg = match[0];
  }
  if (!/<svg[\s\S]*<\/svg>/i.test(svg)) {
    throw new Error('Output AI tidak mengandung kode SVG infografis yang valid.');
  }
  // Remove dangerous elements and attributes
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

const GAP_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    readinessScore: {
      type: 'number',
      description: 'Skor kesiapan bahan dokumen dari 0 hingga 100.',
    },
    summary: {
      type: 'string',
      description: 'Ringkasan 2-3 kalimat tentang kelengkapan dokumen dan celah informasi utama.',
    },
    detectedContext: {
      type: 'object',
      properties: {
        organizationName: { type: 'string' },
        departmentName: { type: 'string' },
        fiscalYear: { type: 'string' },
        detectedSlotsSummary: { type: 'string' },
      },
      required: ['organizationName', 'departmentName', 'fiscalYear', 'detectedSlotsSummary'],
    },
    strengths: {
      type: 'array',
      items: { type: 'string' },
      description: '2-4 poin data/dokumen yang sudah jelas dan lengkap.',
    },
    questions: {
      type: 'array',
      description: 'Daftar usulan informasi atau dokumen tambahan yang sebaiknya dilengkapi (maksimal 6 poin). Jika dokumen sudah sangat lengkap, cukup 0-2 poin opsional.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string', description: 'Pertanyaan atau permintaan dokumen yang singkat dan spesifik.' },
          reason: { type: 'string', description: 'Mengapa informasi/file ini penting agar isi Renja lebih realistis dan akurat.' },
          priority: { type: 'string', description: 'Salah satu: Wajib, Disarankan, Opsional' },
          kind: { type: 'string', description: 'Salah satu: text, document, both' },
          suggestedDocSlot: { type: 'string', description: 'Salah satu: renstra, rab, iku, tambahan' },
          placeholder: { type: 'string', description: 'Contoh jawaban singkat.' },
        },
        required: ['id', 'title', 'reason', 'priority', 'kind'],
      },
    },
    suggestedInfographics: {
      type: 'array',
      description: '2-4 rekomendasi infografis yang relevan untuk memperkuat dokumen.',
      items: {
        type: 'object',
        properties: {
          template: {
            type: 'string',
            description: 'Salah satu: strategy-map, budget-overview, unit-scope, roadmap, risk-matrix, swot-matrix',
          },
          slot: {
            type: 'string',
            description: 'Salah satu: bab1, bab2, bab3, bab4, bab5',
          },
          title: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['template', 'slot', 'title', 'reason'],
      },
    },
  },
  required: ['readinessScore', 'summary', 'detectedContext', 'strengths', 'questions', 'suggestedInfographics'],
};

const INFOGRAPHIC_SVG_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    caption: { type: 'string' },
    width: { type: 'number' },
    height: { type: 'number' },
    svgCode: {
      type: 'string',
      description: 'Kode SVG lengkap standalone (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720">...</svg>) tanpa markdown backtick.',
    },
  },
  required: ['title', 'caption', 'width', 'height', 'svgCode'],
};

/**
 * Step 1 (Optional/Smart Check): Analyze uploaded reference documents and propose
 * missing information, follow-up questions, or additional documents before generating Renja.
 */
app.post('/api/ai/analyze-gaps', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi. Silakan periksa panel Settings > Secrets.',
      });
      return;
    }

    const { files = [], notes = '' } = req.body as {
      files?: IncomingSourceFile[];
      notes?: string;
    };

    if (!Array.isArray(files) || files.length === 0) {
      res.status(400).json({
        error: 'Unggah minimal satu dokumen acuan sebelum memeriksa kelengkapan.',
      });
      return;
    }

    const presentSlots = Array.from(new Set(files.map((f) => f.slot)));
    const inputBlocks = buildSourceInputBlocks(files);

    inputBlocks.push({
      type: 'text',
      text: [
        `Lakukan audit kelengkapan bahan untuk penyusunan Dokumen Rencana Kerja dan Anggaran (Renja) yang lengkap, realistis, akurat, dan siap cetak.`,
        `Kategori dokumen yang sudah diunggah: ${presentSlots.join(', ')}.`,
        notes?.trim() ? `Catatan pengguna:\n${notes.trim()}` : '',
        `\nIdentifikasi:`,
        `1. Informasi/data apa yang SUDAH jelas dari dokumen yang diunggah (strengths).`,
        `2. Hal apa yang BELUM terdefinisi atau dokumen/file apa yang masih KURANG sehingga perlu diusulkan/diminta ke pengguna (questions, maks 6 item yang paling berdampak). Misalnya: nama/NIP pejabat penandatangan, nomor SK PPAS, realisasi kinerja & serapan anggaran tahun sebelumnya, rincian pos RAB unit tertentu, target IKU yang belum lengkap, struktur sub-unit/cabang, atau dokumen Renstra/evaluasi tahun lalu.`,
        `3. Pastikan setiap item "questions" menjelaskan alasannya secara ramah, jelas, dan praktis (apakah cukup dijawab teks, perlu unggah dokumen, atau keduanya).`,
        `4. Berikan 2–4 rekomendasi infografis (Peta Strategi, Ringkasan Anggaran, Bagan Unit, Roadmap, Matriks Risiko, SWOT) yang cocok dibuat untuk dokumen ini.`,
        `5. Gunakan Bahasa Indonesia formal yang mudah dipahami.`,
      ]
        .filter(Boolean)
        .join('\n'),
    });

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: inputBlocks as never,
      system_instruction:
        'Anda adalah analis tata kelola perencanaan strategis di Indonesia. Tugas Anda memeriksa kelengkapan dokumen sumber sebelum Renja dibuat, dan meminta klarifikasi atau file tambahan yang benar-benar relevan tanpa bertele-tele.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: GAP_ANALYSIS_SCHEMA as Record<string, unknown>,
      },
      store: false,
    });

    const parsed = parseJsonSafe(interaction.output_text);
    res.json({ ok: true, analysis: parsed });
  } catch (err: unknown) {
    console.error('AI analyze-gaps error:', err);
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat memeriksa kelengkapan dokumen.';
    res.status(500).json({ error: message });
  }
});

/**
 * Generates an entire, realistic, grounded Renja document directly from uploaded reference files
 * (Renstra, RAB, IKU & Target IKU, Supporting Documents) and optional user clarification answers.
 */
app.post('/api/ai/generate-from-docs', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi. Silakan periksa panel Settings > Secrets.',
      });
      return;
    }

    const { files = [], notes = '', clarifications = [] } = req.body as {
      files?: IncomingSourceFile[];
      notes?: string;
      clarifications?: Array<{ question: string; answer: string }>;
    };

    if (!Array.isArray(files) || files.length === 0) {
      res.status(400).json({
        error: 'Unggah minimal satu dokumen acuan (Renstra, RAB, IKU, atau dokumen pendukung).',
      });
      return;
    }

    const inputBlocks = buildSourceInputBlocks(files);

    const clarificationBlock =
      Array.isArray(clarifications) && clarifications.some((c) => c.answer?.trim())
        ? [
            `\n=== KLARIFIKASI & INFORMASI TAMBAHAN DARI PENGGUNA ===`,
            ...clarifications
              .filter((c) => c.answer?.trim())
              .map((c, idx) => `${idx + 1}. ${c.question}\n   Jawaban: ${c.answer.trim()}`),
          ].join('\n')
        : '';

    const instructionPrompt = [
      `Analisis seluruh dokumen acuan di atas dengan teliti, lalu susun satu Dokumen Rencana Kerja dan Anggaran (Renja) yang LENGKAP, REALISTIS, AKURAT, dan SIAP CETAK dalam Bahasa Indonesia formal baku.`,
      notes?.trim() ? `\nArahan / catatan khusus dari pengguna:\n${notes.trim()}` : '',
      clarificationBlock,
      `\nAturan wajib penyusunan:`,
      `1. IDENTITAS DOKUMEN (meta): Ekstrak nama unit/departemen, nama yayasan/perusahaan, alamat, kota, tanggal, tahun anggaran, tahun evaluasi, periode Renstra, nomor SK PPAS, total anggaran induk/yayasan, daftar sub-unit, serta nama/jabatan/NIP penyusun & pimpinan dari dokumen acuan dan jawaban klarifikasi pengguna. Jika tidak tertulis, isi wajar & realistis sesuai konteks dokumen.`,
      `2. AKURASI ANGKA KEUANGAN (BAB IV, Lampiran B, Lampiran C): Ambil angka Rupiah NYATA dari dokumen RAB/PPAS yang diunggah (dalam bentuk number murni tanpa titik atau "Rp"). Pastikan jumlah pos di Tabel 7, Tabel 8, dan Lampiran B konsisten & seimbang! Jika ada perbedaan antara PPAS dan RAB usulan, catat secara jujur pada Tabel 9 (rabComparisons) dan Tabel 10 (detailComparisons).`,
      `3. AKURASI IKU & TARGET (BAB III & BAB I): Ambil seluruh IKU, kode IKU, target tahun sebelumnya, target tahun berjalan, serta PIC langsung dari dokumen IKU / Matriks Cascading yang diunggah. Kelompokkan ke dalam 4 perspektif Balanced Scorecard (Customer, Financial, Internal Business Process, Learning and Growth) dan lengkapi strategi Perencanaan, Pelaksanaan, serta Evaluasi yang konkret dan operasional untuk setiap IKU.`,
      `4. KETERKAITAN ANTAR BAB: Gunakan fakta, kendala, capaian tahun lalu, jawaban klarifikasi pengguna, dan arah strategis dari Renstra maupun dokumen tambahan untuk menyusun Latar Belakang (BAB I), Analisis SWOT 5M + Strategi SO/WO/ST/WT (BAB II), serta Analisis Risiko & Mitigasi (BAB V) yang benar-benar relevan dengan selisih anggaran dan target IKU.`,
      `5. Prioritaskan jawaban klarifikasi pengguna jika ada hal yang sebelumnya belum tertera di dokumen.`,
      `6. Jika salah satu kategori dokumen tidak diunggah, lengkapi bagian tersebut secara realistis, proporsional, dan selaras dengan dokumen lain yang tersedia (jangan biarkan tabel kosong).`,
      `7. Kembalikan hanya JSON sesuai skema yang diberikan.`,
    ]
      .filter(Boolean)
      .join('\n');

    inputBlocks.push({ type: 'text', text: instructionPrompt });

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: inputBlocks as never,
      system_instruction:
        'Anda adalah penyusun dokumen Rencana Kerja dan Anggaran (Renja) senior di Indonesia. Anda membaca dokumen PDF, Excel/CSV, Word, gambar, serta klarifikasi pengguna secara akurat lalu menyusun dokumen Renja terstruktur berbasis fakta nyata tanpa mengarang angka yang bertentangan dengan sumber.',
      generation_config: {
        thinking_level: 'medium',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: FROM_DOCS_SCHEMA as Record<string, unknown>,
      },
      store: false,
    });

    const parsed = parseJsonSafe(interaction.output_text);
    res.json({ ok: true, data: parsed });
  } catch (err: unknown) {
    console.error('AI generate-from-docs error:', err);
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat menganalisis dokumen acuan.';
    res.status(500).json({ error: message });
  }
});

/**
 * Free Gemini Canvas-style infographic generator:
 * Uses free text/code model `gemini-helium` to craft crisp, publication-grade standalone vector SVG infographics
 * (Strategy Map, Budget Overview, Unit Scope, Roadmap, Risk Matrix, SWOT, or custom concepts) grounded in real Renja data.
 */
app.post('/api/ai/generate-infographic', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi. Silakan periksa panel Settings > Secrets.',
      });
      return;
    }

    const {
      template = 'strategy-map',
      title = '',
      instruction = '',
      docContext = '',
    } = req.body as {
      template?: string;
      title?: string;
      instruction?: string;
      docContext?: string;
    };

    const templateGuide: Record<string, string> = {
      'strategy-map':
        'Buat Peta Strategi Balanced Scorecard 4 lapisan horizontal dari atas ke bawah: 1) CUSTOMER (Biru Laut #1D4ED8), 2) FINANCIAL (Hijau Zamrud #0F766E), 3) INTERNAL BUSINESS PROCESS (Navy #1B365D), 4) LEARNING AND GROWTH (Kuning Emas/Amber #B45309). Gunakan panah hubungan sebab-akibat dari lapisan bawah naik ke atas, node kotak membulat yang rapi, dan cantumkan nama sasaran strategis serta ringkasan IKU riil dari data.',
      'budget-overview':
        'Buat Infografis Ringkasan Anggaran (PPAS) yang menampilkan angka total anggaran besar di header KPI, grafik batang horizontal proporsional untuk alokasi per unit dengan nominal Rupiah & persentase akurat, dan panel ringkas kategori terbesar.',
      'unit-scope':
        'Buat Bagan Ruang Lingkup & Arsitektur Unit berbentuk hub-and-spoke atau grid hierarkis elegan dari Departemen utama di tengah/atas menuju seluruh sub-unit di bawahnya lengkap dengan fungsi ringkas dan fokus IKU.',
      roadmap:
        'Buat Infografis Peta Jalan / Roadmap Tahunan (Kuartal Q1–Q4 atau fase Renstra) yang bersih, modern, dengan konektor garis waktu horizontal, titik milestone, dan fokus kegiatan tiap fase berdasarkan data dokumen.',
      'risk-matrix':
        'Buat Infografis Matriks Risiko (heatmap 3x3 atau peta prioritas Tinggi / Sedang / Rendah) lengkap dengan penempatan label risiko nyata, jumlah risiko per tingkat, dan ringkasan mitigasi utama.',
      'swot-matrix':
        'Buat Infografis Matriks SWOT 2x2 modern (Kekuatan S, Kelemahan W, Peluang O, Ancaman T) dengan aksen warna halus elegan, tipografi tajam, dan poin inti yang ringkas dan tidak tumpang tindih.',
      custom:
        'Buat infografis visual profesional yang paling tepat dan estetis sesuai permintaan pengguna dengan tata letak modern editorial korporat.',
    };

    const prompt = [
      `Rancang SATU infografis vektor SVG berkualitas publikasi majalah/laporan tahunan (gaya Gemini Canvas) untuk disisipkan ke dokumen resmi Rencana Kerja dan Anggaran (Renja).`,
      `Jenis infografis: ${template}`,
      title?.trim() ? `Judul yang diinginkan: ${title.trim()}` : '',
      `Panduan tata letak:\n${templateGuide[template] || templateGuide.custom}`,
      instruction?.trim() ? `Arahan khusus / penyesuaian dari pengguna:\n${instruction.trim()}` : '',
      docContext ? `\nData nyata dari dokumen Renja (WAJIB gunakan angka, nama unit, kode IKU, dan fakta dari sini):\n${docContext}` : '',
      `\nAturan teknis SVG WAJIB:`,
      `- Ukuran kanvas: viewBox="0 0 1200 720" width="1200" height="720" (gunakan tinggi lebih besar mis. 780 jika isinya padat, tetap proporsional lebar 1200).`,
      `- Latar belakang putih bersih (#FFFFFF) dengan margin luar minimal 40px dan frame header navy elegan (#1B365D).`,
      `- Palet warna konsisten & berwibawa: Navy #1B365D, Slate #334155, Muted #64748B, Border #CBD5E1, Tint #F1F5F9, Teal #0F766E, Blue #1D4ED8, Amber #B45309, Crimson #991B1B.`,
      `- Gunakan font-family="Plus Jakarta Sans, Arial, Helvetica, sans-serif". Ukuran teks minimal 11px untuk label kecil, 13–14px untuk isi, 22–26px untuk judul.`,
      `- WAJIB potong/bungkus teks panjang dengan beberapa <tspan x="..." dy="..."> agar TIDAK PERNAH keluar kotak atau saling bertumpuk!`,
      `- JANGAN gunakan <script>, <foreignObject>, <image href="http...">, event handler on*, atau external URL. Gunakan hanya elemen vektor SVG murni (<rect>, <circle>, <line>, <path>, <polygon>, <text>, <tspan>, <g>, <defs>, <linearGradient>, <marker>).`,
      `- Berikan footer kecil di bagian bawah berisi sumber data/nama instansi dan tahun anggaran.`,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: prompt,
      system_instruction:
        'Anda adalah desainer infografis dan arsitek SVG profesional. Anda menghasilkan SVG vektor mandiri yang sangat rapi, geometris presisi, teks tidak pernah meluber/bertumpuk, warna harmonis korporat Indonesia, dan sepenuhnya akurat terhadap data yang diberikan.',
      generation_config: {
        thinking_level: 'medium',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: INFOGRAPHIC_SVG_SCHEMA as Record<string, unknown>,
      },
      store: false,
    });

    const parsed = parseJsonSafe(interaction.output_text) as {
      title: string;
      caption: string;
      width: number;
      height: number;
      svgCode: string;
    };

    const cleanSvg = sanitizeSvgServer(parsed.svgCode);

    res.json({
      ok: true,
      infographic: {
        title: parsed.title || title || 'Infografis Renja',
        caption: parsed.caption || '',
        width: Number(parsed.width) || 1200,
        height: Number(parsed.height) || 720,
        svgCode: cleanSvg,
      },
    });
  } catch (err: unknown) {
    console.error('AI generate-infographic error:', err);
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat merancang infografis.';
    res.status(500).json({ error: message });
  }
});

/**
 * Interactive chat assistant inside "Sesuaikan dengan AI" modal.
 * Supports multi-turn conversation and attached supporting files (PDF, Excel, Word, Image, TXT).
 */
app.post('/api/ai/adapt-chat', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi. Silakan periksa panel Settings > Secrets.',
      });
      return;
    }

    const {
      messages = [],
      files = [],
      meta,
      budgetSummary = '',
      existingUnits = [],
      docDigest = '',
    } = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; text: string }>;
      files?: IncomingSourceFile[];
      meta?: {
        title?: string;
        departmentName?: string;
        organizationName?: string;
        fiscalYear?: number;
        previousYear?: number;
        subUnitsSummary?: string;
      };
      budgetSummary?: string;
      existingUnits?: string[];
      docDigest?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Pesan percakapan tidak boleh kosong.' });
      return;
    }

    const inputBlocks: Array<Record<string, unknown>> = [];

    if (Array.isArray(files) && files.length > 0) {
      inputBlocks.push({
        type: 'text',
        text: '=== FILE TAMBAHAN YANG DIUNGGAH PENGGUNA ===',
      });
      inputBlocks.push(...buildSourceInputBlocks(files));
    }

    const transcript = messages
      .slice(-20)
      .map((m) => `${m.role === 'user' ? 'PENGGUNA' : 'ASISTEN AI'}: ${m.text}`)
      .join('\n\n');

    inputBlocks.push({
      type: 'text',
      text: [
        `=== KONTEKS DOKUMEN RENJA SAAT INI ===`,
        `- Judul: ${meta?.title || 'RENCANA KERJA DAN ANGGARAN'}`,
        `- Departemen/Unit: ${meta?.departmentName || '-'}`,
        `- Instansi/Yayasan: ${meta?.organizationName || '-'}`,
        `- Tahun Anggaran: ${meta?.fiscalYear || '-'} (Evaluasi: ${meta?.previousYear || '-'})`,
        `- Sub-unit: ${meta?.subUnitsSummary || existingUnits.join(', ') || '-'}`,
        budgetSummary ? `- Ringkasan Anggaran:\n${budgetSummary}` : '',
        docDigest ? `- Ringkasan Isi Dokumen Saat Ini:\n${docDigest}` : '',
        `\n=== RIWAYAT PERCAKAPAN ===`,
        transcript,
        `\nBalas pesan terakhir pengguna secara ringkas, jelas, praktis, dan berbasis fakta dari dokumen saat ini serta file tambahan (jika diunggah). Jika ada informasi penting yang belum jelas, tanyakan dengan sopan agar hasil penyesuaian dokumen makin akurat. Gunakan Bahasa Indonesia formal yang bersahabat (tanpa blok kode markdown).`,
      ]
        .filter(Boolean)
        .join('\n'),
    });

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: inputBlocks as never,
      system_instruction:
        'Anda adalah konsultan penyusunan Rencana Kerja dan Anggaran (Renja) di dalam aplikasi RenjaDok. Anda berdiskusi langsung dengan pengguna, membaca dokumen tambahan yang dilampirkan (PDF, Excel, Word, gambar, teks), mengusulkan perbaikan konkret per bab/IKU/SWOT/risiko, dan membantu pengguna memastikan arahan sudah tepat sebelum mereka menekan tombol Terapkan ke Dokumen.',
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = (interaction.output_text || '').trim();
    if (!reply) {
      throw new Error('Balasan AI kosong.');
    }
    res.json({ ok: true, reply });
  } catch (err: unknown) {
    console.error('AI adapt-chat error:', err);
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim pesan ke AI.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/ai/adapt-renja', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY belum terkonfigurasi. Silakan periksa panel Settings > Secrets.',
      });
      return;
    }

    const {
      mode = 'full',
      section = 'bab1',
      meta,
      instructions = '',
      budgetSummary = '',
      existingUnits = [],
      files = [],
      chatHistory = [],
    } = req.body ?? {};

    if (!meta || !meta.departmentName || !meta.organizationName) {
      res.status(400).json({ error: 'Identitas departemen dan instansi wajib diisi.' });
      return;
    }

    const fiscalYear = Number(meta.fiscalYear) || 2027;
    const prevYear = Number(meta.previousYear) || fiscalYear - 1;
    const systemInstruction = buildSystemInstruction(
      meta.departmentName,
      meta.organizationName,
      fiscalYear
    );

    const contextBlock = [
      `Konteks dokumen:`,
      `- Judul: ${meta.title || 'RENCANA KERJA DAN ANGGARAN'}`,
      `- Unit/Divisi/Departemen: ${meta.departmentName}`,
      `- Sub-unit yang dibawahi: ${meta.subUnitsSummary || existingUnits.join(', ') || 'Unit operasional terkait'}`,
      `- Instansi/Yayasan: ${meta.organizationName}`,
      `- Alamat: ${meta.organizationAddress || '-'}`,
      `- Kota & Tanggal: ${meta.city || '-'}, ${meta.documentDate || '-'}`,
      `- Periode Renstra: ${meta.renstraPeriod || `${prevYear}–${fiscalYear + 3}`}`,
      `- SK PPAS / Acuan Anggaran: ${meta.skPpasNumber || '-'}`,
      `- Tahun Evaluasi: ${prevYear}`,
      `- Tahun Anggaran: ${fiscalYear}`,
      budgetSummary ? `- Ringkasan angka anggaran saat ini:\n${budgetSummary}` : '',
      instructions.trim() ? `- Arahan / Fokus khusus dari pengguna:\n${instructions.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    let userPrompt = '';
    let schema: object = FULL_RENJA_SCHEMA;

    if (mode === 'full') {
      schema = FULL_RENJA_SCHEMA;
      userPrompt = `${contextBlock}

Buat isi lengkap dokumen Rencana Kerja dan Anggaran (Renja) yang saling konsisten antar bab:
- Kata Pengantar: 3–4 paragraf formal yang menyebut nama departemen, instansi, SK PPAS, dan sub-unit.
- BAB I: 3–4 paragraf latar belakang yang kuat; Tabel 1 berisi semua sub-unit sesuai konteks beserta fungsi utama & fokus IKU ${fiscalYear}; Tabel 2 berisi 4–5 capaian IKU ${prevYear}; catatan kaki & catatan serapan anggaran; 4–6 poin target yang ingin dicapai pada ${fiscalYear}; 3–4 poin tujuan; 1 paragraf manfaat.
- BAB II: Analisis internal (5–6 Kekuatan, 4–5 Kelemahan dengan tag 5M: Man/Material/Money/Method/System), eksternal (4–5 Peluang, 4–5 Ancaman), serta strategi SO, WO, ST, WT masing-masing 4–5 poin yang konkret.
- BAB III: Peta Strategi 4 perspektif Balanced Scorecard (Customer, Financial, Internal Business Process, Learning and Growth) dan 4 kelompok sasaran strategis (masing-masing 1–3 IKU terukur; total 8–10 IKU yang tajam dan realistis dengan kode seperti IUC.A1.1, IUF.A1.1, IUI.B1.1, IUL.A2.1, serta langkah Perencanaan, Pelaksanaan, Evaluasi yang operasional).
- BAB IV (narasi): Pengantar yang selaras dengan ringkasan angka anggaran di atas, catatan pagu unit, catatan kategori, catatan perbandingan RAB, serta 2–4 potensi sumber pendapatan unit.
- BAB V: 6–8 risiko paling relevan dengan penyebab, dampak, tingkat (Tinggi/Sedang/Rendah), mitigasi konkret, dan PIC sesuai sub-unit.
- BAB VI: 2–3 paragraf penutup yang inspiratif dan formal.`;
    } else {
      const targetSchema = SECTION_SCHEMAS[section];
      if (!targetSchema) {
        res.status(400).json({ error: `Bagian "${section}" tidak didukung untuk adaptasi AI.` });
        return;
      }
      schema = targetSchema;

      const sectionDescriptions: Record<string, string> = {
        'kata-pengantar': `Buat ulang 3–4 paragraf Kata Pengantar formal yang menyebut ${meta.departmentName}, ${meta.organizationName}, SK ${meta.skPpasNumber || '-'}, dan sub-unit.`,
        bab1: `Buat ulang isi BAB I Pendahuluan lengkap (latar belakang 3–4 paragraf, Tabel 1 ruang lingkup sub-unit, Tabel 2 capaian IKU ${prevYear}, catatan evaluasi, target ${fiscalYear}, tujuan, manfaat).`,
        bab2: `Buat ulang isi BAB II Analisis Kondisi Lingkungan (SWOT 5M lengkap + strategi SO, WO, ST, WT yang saling terkait dan relevan dengan ${meta.departmentName}).`,
        bab3: `Buat ulang isi BAB III Grand Strategy (Peta Strategi 4 perspektif Balanced Scorecard dan 4–5 kelompok sasaran strategis berisi total 8–12 IKU lengkap dengan Perencanaan, Pelaksanaan, dan Evaluasi).`,
        bab4: `Buat ulang narasi BAB IV Rencana Keuangan (pengantar SK PPAS, catatan pagu per unit, catatan kategori anggaran, catatan perbandingan RAB, dan tabel sumber pendapatan) agar selaras dengan ringkasan angka anggaran yang ada.`,
        bab5: `Buat ulang isi BAB V Analisis Risiko (6–8 risiko operasional dan keuangan spesifik untuk ${meta.departmentName} beserta penyebab, dampak, tingkat Tinggi/Sedang/Rendah, mitigasi konkret, dan PIC).`,
        bab6: `Buat ulang 2–3 paragraf BAB VI Penutup yang formal dan selaras dengan sasaran strategis ${meta.departmentName} tahun ${fiscalYear}.`,
      };

      userPrompt = `${contextBlock}\n\n${sectionDescriptions[section]}`;
    }

    const chatBlock =
      Array.isArray(chatHistory) && chatHistory.length > 0
        ? [
            `\n=== RINGKASAN DISKUSI CHAT DENGAN PENGGUNA (PRIORITASKAN KESEPAKATAN INI) ===`,
            ...chatHistory
              .slice(-20)
              .map(
                (m: { role: string; text: string }) =>
                  `${m.role === 'user' ? 'Pengguna' : 'Asisten'}: ${m.text}`
              ),
          ].join('\n')
        : '';

    const inputBlocks: Array<Record<string, unknown>> = [];
    if (Array.isArray(files) && files.length > 0) {
      inputBlocks.push({
        type: 'text',
        text: '=== DOKUMEN / FILE TAMBAHAN SEBAGAI SUMBER PENYESUAIAN ===',
      });
      inputBlocks.push(...buildSourceInputBlocks(files as IncomingSourceFile[]));
    }
    inputBlocks.push({
      type: 'text',
      text: `${userPrompt}${chatBlock}`,
    });

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: inputBlocks as never,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: mode === 'full' ? 'medium' : 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: schema as Record<string, unknown>,
      },
      store: false,
    });

    const parsed = parseJsonSafe(interaction.output_text);
    res.json({ ok: true, mode, section, data: parsed });
  } catch (err: unknown) {
    console.error('AI adapt-renja error:', err);
    const message =
      err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi layanan AI.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const rootDir = process.cwd();
  const distDir = path.join(rootDir, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RenjaDok server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
