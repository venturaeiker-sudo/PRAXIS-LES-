

export enum CaseStatus {
  OPEN = 'Abierto',
  IN_PROGRESS = 'En Proceso',
  WAITING = 'En Espera',
  CLOSED = 'Cerrado',
  ARCHIVED = 'Archivado'
}

export enum CaseType {
  CIVIL = 'Civil',
  PENAL = 'Penal',
  LABORAL = 'Laboral',
  ADMINISTRATIVO = 'Administrativo',
  COMERCIAL = 'Comercial',
  INMOBILIARIO = 'Inmobiliario',
  ALQUILER = 'Alquiler'
}

// --- AUTH & ROLES ---
export enum UserRole {
  CLIENT = 'CLIENTE',
  LEGAL_ENTITY = 'PERSONA_JURIDICA',
  LAWYER = 'ABOGADO',
  FIRM_ADMIN = 'ADMIN_DESPACHO',
  SUPERADMIN = 'SUPERADMIN'
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  biometricsEnabled: boolean;
  onboardingCompleted: boolean;
  twoFactorEnabled: boolean;
  firmId?: string;
}

// --- BILLING & SUBSCRIPTIONS ---
export enum PlanTier {
  FREE = 'FREE', // Legacy or Trial
  SOLO = 'SOLO',
  BOUTIQUE = 'BOUTIQUE',
  ELITE = 'ELITE'
}

export interface SubscriptionPlan {
  id: string;
  tier: PlanTier;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  features: string[];
  aiCreditsMonthly: number;
  maxUsers: number;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  interval: 'month' | 'year';
}

export interface Invoice {
  id: string;
  number: string;
  clientId?: string; // For law firm clients
  userId?: string;   // For PraxisLex billing
  clientName: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Void';
  items: { description: string; amount: number }[];
  downloadUrl?: string;
}

export interface AiCreditUsage {
  total: number;
  used: number;
  resetDate: string;
}

// --- AI MEMORY ---
export interface AIMemoryItem {
  id: string;
  scope: 'user' | 'case' | 'firm' | 'global';
  scopeId?: string;
  type: 'perfil' | 'preferencias' | 'caso_resumen' | 'compromiso' | 'configuracion';
  summary: string;
  data?: any;
  createdAt: string;
}

// --- EXISTING TYPES ---

export interface Client {
  id: string;
  name: string;
  type: 'Persona Física' | 'Empresa';
  email: string;
  secondaryEmail?: string;
  phone: string;
  identification?: string; // Cédula or RNC
  nationality?: string;
  company?: string;
  status: 'Active' | 'Inactive';
  address?: string;
  notes?: string;
}

export interface LegalCase {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  type: string;
  matter?: string;
  status: CaseStatus;
  stage?: string;
  responsible?: string;
  nextHearing?: string;
  description: string;
  court?: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  type: 'Hearing' | 'Deadline' | 'Meeting' | 'Expertise';
  caseId?: string;
  description?: string;
  virtualLink?: string; // Added field for Virtual Room
}

export interface Document {
  id: string;
  title: string;
  type: 'Contract' | 'Pleading' | 'Evidence' | 'Invoice' | 'Other';
  caseId?: string;
  date: string;
  status: 'Draft' | 'Final' | 'Signed';
  content?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: 'Abogado' | 'Notario' | 'Alguacil' | 'Perito' | 'Tasador' | 'Partner' | 'Associate' | 'Admin';
  email: string;
  phone?: string;
  status: 'Activo' | 'Inactivo';
}

export interface JurisprudenceItem {
  id: string;
  title: string;
  court: string;
  date: string;
  summary: string;
  tags: string[];
  isFavorite: boolean;
}

export interface VirtualRoomLink {
  id: string;
  title: string;
  link: string;
  scheduledFor: string;
  participants: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

export interface LegalModel {
  id: string;
  title: string;
  matter: string;
  type: string;
  fields: string[];
  createdAt: string;
}

export interface GeneratedAct {
  id: string;
  number: string;
  title: string;
  type: string;
  matter: string;
  clientName: string;
  date: string;
  status: 'Borrador' | 'Firmado';
}

export interface SecurityLog {
  id: string;
  action: string;
  user: string;
  ip: string;
  date: string;
  status: 'Success' | 'Warning' | 'Fail';
}

export interface FinancialEntry {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'Income' | 'Expense';
  category: string;
  clientId?: string;
  caseId?: string;
  status: 'Cleared' | 'Pending';
  method: 'Cash' | 'Transfer' | 'Check' | 'Card';
}

export interface FirmProfile {
  name: string;
  rnc: string;
  address: string;
  email: string;
  phone: string;
  website?: string;
  representative: string;
  type: 'Sociedad SRL' | 'Persona Física' | 'Bufete Colectivo';
  logoUrl?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'Credit Card' | 'Bank Account' | 'Zelle' | 'Transfer' | 'Check' | 'Paypal';
  last4?: string; // Optional for non-cards
  brand?: string; // Visa, Mastercard, or Bank Name
  expiry?: string;
  details?: string; // For Email (Zelle), Account Number (Transfer)
  isDefault: boolean;
}

export interface AttachedFile {
  file: File;
  preview: string;
  type: 'pdf' | 'doc' | 'image' | 'excel' | 'txt';
  size: number;
}

export enum View {
  // Public/Auth
  LOGIN = 'Login',
  REGISTER = 'Registro',
  ONBOARDING = 'Bienvenida',

  // Private App
  DASHBOARD = 'Dashboard',
  CHAT = 'Asistente IA',
  AI_EDITOR = 'Editor IA', // New Module
  CASES = 'Casos',
  CLIENTS = 'Clientes',
  PROFESSIONALS = 'Profesionales',
  MESSAGES = 'Mensajes',
  CALENDAR = 'Audiencias',
  VIRTUAL_ROOM = 'Sala Virtual',
  DOCUMENTS = 'Documentos',
  GENERATED_ACTS = 'Actos Generados',
  MODELS = 'Modelos',
  JURISPRUDENCE = 'Jurisprudencia',
  ACCOUNTING = 'Contabilidad',
  CLIENT_PORTAL = 'Portal Cliente',
  USER_PROFILE = 'Mi Perfil', // Consolidates Billing
  SECURITY = 'Seguridad',
  ANALYTICS = 'Analytics',
  SETTINGS = 'Configuración',

  // App Center
  APP_CENTER = 'App Center',
  CRM = 'CRM'
}

export interface AppState {
  currentUser: UserProfile | null; // Auth State
  currentSubscription: Subscription | null;
  aiCredits: AiCreditUsage;


  cases: LegalCase[];
  clients: Client[];
  events: Event[];
  documents: Document[];
  invoices: Invoice[];
  team: TeamMember[];
  jurisprudence: JurisprudenceItem[];
  virtualRooms: VirtualRoomLink[];
  legalModels: LegalModel[];
  generatedActs: GeneratedAct[];
  securityLogs: SecurityLog[];
  financialEntries: FinancialEntry[];
  firmProfile: FirmProfile;
  paymentMethods: PaymentMethod[];

  // AI Memory
  aiMemories: AIMemoryItem[];

  // App Center & Modules
  availableModules: AppModule[];
  crmLeads: CRMLead[];
  crmDeals: CRMDeal[];
  crmStages: CRMStage[];
  installedModuleIds: string[];

}

export interface AppContextType extends AppState {
  isAuthLoading: boolean;

  // Auth Actions
  login: (email: string, password?: string) => Promise<void>; // Real login
  logout: () => void;
  updateProfile: (p: Partial<UserProfile>) => void;
  upgradePlan: (planId: string) => void;
  toggle2FA: () => Promise<void>;


  // Tutorial Actions
  isTutorialActive: boolean;
  startTutorial: () => void;
  completeTutorial: () => void;

  // Navigation State
  navToCaseId: string | null;
  setNavToCaseId: (id: string | null) => void;

  // Existing Actions
  addCase: (c: LegalCase) => void;
  updateCase: (c: LegalCase) => void;
  deleteCase: (id: string) => void;

  addClient: (c: Client) => void;
  updateClient: (c: Client) => void;
  deleteClient: (id: string) => void;

  addEvent: (e: Event) => void;
  deleteEvent: (id: string) => void;

  addDocument: (d: Document) => void;
  deleteDocument: (id: string) => void;

  addInvoice: (i: Invoice) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;

  addTeamMember: (m: TeamMember) => void;
  removeTeamMember: (id: string) => void;

  toggleFavoriteJurisprudence: (id: string) => void;
  addVirtualRoom: (vr: VirtualRoomLink) => void;

  addLegalModel: (m: LegalModel) => void;
  addGeneratedAct: (a: GeneratedAct) => void;
  addFinancialEntry: (f: FinancialEntry) => void;
  updateFirmProfile: (p: FirmProfile) => void;
  addPaymentMethod: (p: PaymentMethod) => void;

  // Memory Actions
  addAIMemory: (m: AIMemoryItem) => void;

  // CRM Actions
  addCRMLead: (lead: CRMLead) => void;
  updateCRMLead: (lead: CRMLead) => void;
  moveDealStage: (dealId: string, stageId: string) => void;

  // Module Actions
  toggleModule: (moduleId: string) => void;
}

// --- MODULES & CRM TYPES ---

export interface AppModule {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
  isCore: boolean;
  routeBase: string;
  icon: string;
  minRole: 'Free' | 'Pro' | 'Admin' | 'Solo' | 'Boutique' | 'Elite';
  status: 'active' | 'deprecated' | 'beta';
  isEnabled?: boolean; // Front-end computed property based on FirmModule
  price: number;
  importance?: string; // Short text explaining why this module is valuable
}

export interface FirmModule {
  id: string;
  firmId: string;
  moduleId: string;
  enabled: boolean;
  trialEndsAt?: string;
}

export interface CRMStage {
  id: string;
  name: string;
  color: string;
  position: number;
}

export interface CRMLead {
  id: string;
  firmId: string;
  fullName: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status: string;
  clientId?: string; // If converted
  createdAt: string;
  tags?: string[];
  value?: number; // Estimated value
}

export interface CRMDeal {
  id: string;
  firmId: string;
  leadId: string;
  stageId: string;
  title: string;
  amount: number;
  probability: number;
  expectedCloseDate?: string;
  caseId?: string; // If converted
  createdAt: string;
}

export interface CRMActivity {
  id: string;
  dealId?: string;
  leadId?: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note' | 'WhatsApp';
  summary: string;
  description?: string;
  date: string;
  performedBy: string;
}

export interface CRMTask {
  id: string;
  title: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Completed';
  assignedTo?: string;
  relatedTo?: { type: 'lead' | 'deal', id: string };
}

// --- AI REPORT 360 TYPES ---

export interface AIReport {
  id: string;
  firmId: string;
  createdAt: string;
  status: 'generating' | 'completed' | 'failed';
  overviewHealth: 'Red' | 'Yellow' | 'Green';
  executiveSummary: string;
  kpis: AIReportKPI;
  riskAnalysis: AIReportRiskItem[];
  improvementPlan: AIReportPlanItem[];
  pdfUrl?: string; // If stored
}

export interface AIReportKPI {
  activeCases: number;
  casesAtRisk: number;
  openTasks: number;
  upcomingHearings: number;
  billedThisMonth: number;
  clientSatisfaction?: number; // Maybe optional
  productivityScore: number;
  casesDelayed: number;
}

export interface AIReportRiskItem {
  caseId: string;
  caseTitle: string;
  riskScore: number; // 0-100
  reason: string;
  suggestedAction: string;
  daysLate?: number;
}

export interface AIReportPlanItem {
  step: number;
  action: string;
  impact: 'High' | 'Medium' | 'Low';
  effort: 'High' | 'Medium' | 'Low';
  ownerRole: string; // e.g. "Senior Lawyer" or "Admin"
  deadline: string;
}