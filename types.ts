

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
  firmId?: string;
}

// --- BILLING & SUBSCRIPTIONS ---
export enum PlanTier {
  FREE = 'FREE',
  PRO = 'PRO',
  FIRM = 'FIRM',
  ENTERPRISE = 'ENTERPRISE'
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
  type: 'Hearing' | 'Deadline' | 'Meeting';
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
  ANALYTICS = 'Analytics'
}

export interface AppState {
    currentUser: UserProfile | null; // Auth State
    currentSubscription: Subscription | null;
    aiCredits: AiCreditUsage;
    is2FAEnabled: boolean; // Added missing 2FA state
    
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
}

export interface AppContextType extends AppState {
    // Auth Actions
    login: (email: string) => void; // Mock login
    logout: () => void;
    updateProfile: (p: Partial<UserProfile>) => void;
    upgradePlan: (planId: string) => void;
    toggle2FA: () => void;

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
}