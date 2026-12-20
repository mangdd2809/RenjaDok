export type Perspective =
  | 'Customer'
  | 'Financial'
  | 'Internal Business Process'
  | 'Learning and Growth';

export type RiskLevel = 'Tinggi' | 'Sedang' | 'Rendah';

export type SignatureMethod = 'draw' | 'upload' | 'type';

export interface SignerInfo {
  id: string;
  label: string; // e.g., "Disusun oleh," / "Mengetahui,"
  role: string; // e.g., "Direktur Kerumahtanggaan"
  name: string;
  nip: string;
  signatureDataUrl: string | null; // transparent PNG data URL
  signatureMethod: SignatureMethod;
  signedAt: string | null; // ISO string
  hashShort: string | null; // first 16 hex chars of SHA-256 digest
  qrDataUrl: string | null; // PNG data URL of QR verification code
}

export interface DocumentMeta {
  title: string; // "RENCANA KERJA DAN ANGGARAN"
  departmentName: string; // "DEPARTEMEN KERUMAHTANGGAAN"
  fiscalYear: number; // 2027
  previousYear: number; // 2026
  organizationName: string; // "YAYASAN AS-SYIFA AL-KHOERIYYAH"
  organizationAddress: string;
  city: string; // "Subang"
  documentDate: string; // "1 Januari 2027"
  renstraPeriod: string; // "2026–2030"
  milestoneLabel: string; // "Perbaikan Internal"
  skPpasNumber: string; // "115/SK/as-syifa/XI/2026"
  totalFoundationBudget: number; // used to compute Porsi thd. Yayasan
  logoDataUrl: string | null; // optional uploaded custom logo PNG/JPG
  useDefaultLogo: boolean;
  showDigitalStamp: boolean; // toggle QR & hash verification stamp on signatures
  showSignatureInPreface: boolean;
  showSignatureInClosing: boolean;
  subUnitsSummary: string; // "Sarana Prasarana · Rumah Tangga · ..."
  signers: SignerInfo[]; // usually 2 (Penyusun, Mengetahui), can add 3rd (Menyetujui)
}

export interface PrefaceData {
  openingGreeting: string; // "السلام عليكم ورحمة الله وبركاته"
  paragraphs: string[];
  closingGreeting: string; // "والسلام عليكم ورحمة الله وبركاته"
  signerRole: string;
  signerName: string;
}

export interface UnitScopeRow {
  id: string;
  name: string;
  mainFunction: string;
  ikuFocus: string;
}

export interface PrevIkuRow {
  id: string;
  indicator: string;
  target: string;
  realization: string;
  achievement: string;
}

export interface PrevRevenueRow {
  id: string;
  description: string;
  target: number;
  realization: number;
}

export interface PrevBudgetRow {
  id: string;
  indicator: string;
  allocation: number;
  realization: number;
}

export interface Bab1Data {
  latarBelakangParagraphs: string[];
  units: UnitScopeRow[];
  prevIkuIntro: string;
  prevIkuUnitLabel: string;
  prevIkuRows: PrevIkuRow[];
  prevRevenueIntro: string;
  prevRevenueRows: PrevRevenueRow[];
  prevIkuFootnote: string;
  prevBudgetIntro: string;
  prevBudgetRows: PrevBudgetRow[];
  prevBudgetNote: string;
  targetAchievements: string[];
  objectives: string[];
  benefits: string;
}

export interface SwotFactor {
  id: string;
  text: string;
  tag: string; // Man | Material | Money | Method | System | External
}

export interface Bab2Data {
  intro: string;
  strengths: SwotFactor[];
  weaknesses: SwotFactor[];
  opportunities: SwotFactor[];
  threats: SwotFactor[];
  strategySO: string[];
  strategyWO: string[];
  strategyST: string[];
  strategyWT: string[];
}

export interface StrategyMapRow {
  id: string;
  perspective: Perspective;
  ssuList: string[];
  ikuSummary: string;
}

export interface IkuDetail {
  id: string;
  number: number;
  code: string;
  name: string;
  description: string;
  target: string;
  pic: string;
  planning: string[];
  execution: string[];
  evaluation: string[];
}

export interface StrategicGoalGroup {
  id: string;
  number: number;
  perspective: Perspective;
  title: string; // e.g. "Terwujudnya Peningkatan Citra Positif Lembaga"
  ikus: IkuDetail[];
}

export interface Bab3Data {
  strategyMapIntro: string;
  strategyMap: StrategyMapRow[];
  grandStrategyIntro: string;
  strategicGoals: StrategicGoalGroup[];
}

export interface UnitBudgetRow {
  id: string;
  unitName: string;
  ppasAmount: number;
}

export interface BudgetCategoryRow {
  id: string;
  category: string;
  amount: number;
}

export interface RabComparisonRow {
  id: string;
  unitName: string;
  ppasAmount: number;
  rabAmount: number;
  note: string;
}

export interface DetailPosComparisonRow {
  id: string;
  posName: string;
  ppasAmount: number;
  rabAmount: number;
}

export interface RevenueSourceRow {
  id: string;
  unitName: string;
  source: string;
  note: string;
}

export interface Bab4Data {
  introText: string;
  unitBudgets: UnitBudgetRow[];
  unitBudgetsNote: string;
  categories: BudgetCategoryRow[];
  categoriesNote: string;
  rabComparisons: RabComparisonRow[];
  detailComparisonTitle: string;
  detailComparisonNote: string;
  detailComparisons: DetailPosComparisonRow[];
  revenueSources: RevenueSourceRow[];
}

export interface RiskRow {
  id: string;
  risk: string;
  cause: string;
  impact: string;
  level: RiskLevel;
  mitigation: string;
  pic: string;
}

export interface Bab5Data {
  intro: string;
  risks: RiskRow[];
}

export interface Bab6Data {
  paragraphs: string[];
  signerRole: string;
  signerName: string;
}

export interface CascadingItem {
  id: string;
  code: string;
  name: string;
  pic: string;
  targetPrev: string;
  targetCurrent: string;
}

export interface CascadingGroup {
  id: string;
  header: string; // e.g. "PERSPEKTIF CUSTOMER – SUC.A.1 ..."
  isSubgroup?: boolean;
  items: CascadingItem[];
}

export interface PpasLineItem {
  id: string;
  label: string;
  amount: number;
  isSubHeader?: boolean; // e.g., "6.1.1 Dapur Kampus Jalancagak"
}

export interface PpasUnitGroup {
  id: string;
  code: string; // "1", "2", ...
  unitName: string; // "KEAMANAN"
  items: PpasLineItem[];
}

export interface RabRecapItem {
  id: string;
  posName: string;
  amount: number;
}

export interface RabRecapUnit {
  id: string;
  unitName: string;
  items: RabRecapItem[];
}

export interface LampiranData {
  cascadingGroups: CascadingGroup[];
  cascadingSourceNote: string;
  ppasSourceNote: string;
  ppasUnitGroups: PpasUnitGroup[];
  rabRecapIntro: string;
  rabRecapUnits: RabRecapUnit[];
}

export type InfographicSlot = 'bab1' | 'bab2' | 'bab3' | 'bab4' | 'bab5';

export type InfographicTemplate =
  | 'strategy-map'
  | 'budget-overview'
  | 'unit-scope'
  | 'roadmap'
  | 'risk-matrix'
  | 'swot-matrix'
  | 'custom';

export interface DocumentInfographic {
  id: string;
  slot: InfographicSlot;
  template: InfographicTemplate;
  title: string;
  caption: string;
  svgCode: string;
  pngDataUrl: string | null;
  width: number;
  height: number;
  createdAt: string;
  source: 'ai-canvas' | 'instant-canvas';
  promptUsed?: string;
}

export type GapPriority = 'Wajib' | 'Disarankan' | 'Opsional';
export type GapKind = 'text' | 'document' | 'both';

export interface GapQuestion {
  id: string;
  title: string;
  reason: string;
  priority: GapPriority;
  kind: GapKind;
  suggestedDocSlot?: 'renstra' | 'rab' | 'iku' | 'tambahan';
  placeholder?: string;
}

export interface GapAnalysisResult {
  readinessScore: number;
  summary: string;
  detectedContext: {
    organizationName: string;
    departmentName: string;
    fiscalYear: string;
    detectedSlotsSummary: string;
  };
  strengths: string[];
  questions: GapQuestion[];
  suggestedInfographics: Array<{
    template: InfographicTemplate;
    slot: InfographicSlot;
    title: string;
    reason: string;
  }>;
}

export interface ClarificationAnswer {
  questionId: string;
  question: string;
  answer: string;
}

export interface StoredSourceFileMeta {
  id: string;
  slot: 'renstra' | 'rab' | 'iku' | 'tambahan';
  name: string;
  sizeBytes: number;
  mimeType: string;
  kind: 'pdf' | 'image' | 'text';
  summary: string;
  uploadedAt: string;
}

export interface StoredAiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  fileNames?: string[];
  createdAt: string;
}

export interface RenjaDocument {
  id: string;
  savedAt: string;
  meta: DocumentMeta;
  preface: PrefaceData;
  bab1: Bab1Data;
  bab2: Bab2Data;
  bab3: Bab3Data;
  bab4: Bab4Data;
  bab5: Bab5Data;
  bab6: Bab6Data;
  lampiran: LampiranData;
  infographics?: DocumentInfographic[];
  sourceNotes?: string;
  sourceFilesMeta?: StoredSourceFileMeta[];
  gapAnalysis?: GapAnalysisResult | null;
  clarifications?: ClarificationAnswer[];
  aiChatHistory?: StoredAiChatMessage[];
}

export type EditorSectionId =
  | 'cover'
  | 'pengesahan'
  | 'kata-pengantar'
  | 'bab1'
  | 'bab2'
  | 'bab3'
  | 'bab4'
  | 'bab5'
  | 'bab6'
  | 'lampiran-a'
  | 'lampiran-b'
  | 'lampiran-c';

export type WorkspaceTab =
  | 'generate'
  | 'infographics'
  | 'preview'
  | 'editor'
  | 'signatures'
  | 'archive';
