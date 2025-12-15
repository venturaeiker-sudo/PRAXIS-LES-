
import { LegalCase, CaseStatus, CaseType, Client, Event, Document, Invoice, TeamMember, JurisprudenceItem, VirtualRoomLink, LegalModel, GeneratedAct, SecurityLog, FinancialEntry, FirmProfile, PaymentMethod, UserProfile, UserRole, Subscription, PlanTier, AiCreditUsage } from './types';

// --- AUTH MOCKS ---
export const MOCK_USER: UserProfile = {
  id: 'user-123',
  email: 'cventura10@gmail.com',
  fullName: 'Carlos Ventura',
  role: UserRole.LAWYER,
  biometricsEnabled: false,
  onboardingCompleted: true,
  twoFactorEnabled: false,
  avatarUrl: 'https://ui-avatars.com/api/?name=Carlos+Ventura&background=0D8ABC&color=fff'
};

export const MOCK_SUBSCRIPTION: Subscription = {
  id: 'sub-123',
  userId: 'user-123',
  planId: 'plan-pro',
  status: 'active',
  currentPeriodEnd: '2025-11-01',
  cancelAtPeriodEnd: false,
  interval: 'month'
};

export const MOCK_AI_CREDITS: AiCreditUsage = {
  total: 500,
  used: 124,
  resetDate: '2025-11-01'
};

// --- EXISTING MOCKS ---

export const MOCK_CLIENTS: Client[] = [
  { id: '1', name: 'Juan Perez', type: 'Persona Física', nationality: 'Dominicano', email: 'juan.perez@gmail.com', secondaryEmail: 'jp.trabajo@hotmail.com', phone: '809-555-2585', identification: '001-0000065-9', status: 'Active', address: 'Santo Domingo, DN' },
  { id: '2', name: 'Jordano Ventura', type: 'Persona Física', nationality: 'Dominicano', email: 'jventura@gmail.com', phone: '809-555-2588', identification: '031-0000064-9', status: 'Active', address: 'Santiago' },
  { id: '3', name: 'Joan Pimentel', type: 'Persona Física', nationality: 'Dominicano', email: 'joan.pim@gmail.com', phone: '829-555-6912', identification: '001-0000056-8', status: 'Active', address: 'Puerto Plata' },
  { id: '4', name: 'Carlos Ventura', type: 'Persona Física', nationality: 'Dominicano', email: 'cventura10@gmail.com', secondaryEmail: 'admin@praxislex.com', phone: '829-745-2585', identification: '001-0090265-9', status: 'Active', address: 'Distrito Nacional' },
  { id: '5', name: 'Tamara Sofia Taveras Morillo', type: 'Persona Física', nationality: 'Dominicana', email: 'tamara@email.com', phone: '809-555-8520', identification: '001-0000074-8', status: 'Active', address: 'La Romana' },
  { id: '6', name: 'Inmobiliaria Del Norte S.R.L.', type: 'Empresa', nationality: 'Dominicana', email: 'contacto@innorte.do', secondaryEmail: 'legal@innorte.do', phone: '809-222-3333', identification: '1-30-00001-2', status: 'Active', address: 'Santiago' },
];

export const MOCK_CASES: LegalCase[] = [
  {
    id: 'CASO-2025-0007',
    title: 'Documentos inmobiliarios',
    clientName: 'Joan Pimentel',
    clientId: '3',
    type: 'administrativo',
    matter: 'administrativo',
    status: CaseStatus.OPEN,
    stage: 'N/A',
    responsible: 'Dr. Carlos Ventura',
    court: 'N/A',
    description: 'Gestión de documentos para traspaso.',
    createdAt: '2025-01-10T00:00:00'
  },
  {
    id: 'CASO-2025-0006',
    title: 'Embargo Inmobiliario',
    clientName: 'Jordano Ventura',
    clientId: '2',
    type: 'civil',
    matter: 'civil',
    status: CaseStatus.IN_PROGRESS,
    stage: 'fase_inicial',
    responsible: 'Dr. Carlos Ventura',
    court: 'camara_civil_comercial',
    description: 'Proceso de embargo por deuda impaga.',
    createdAt: '2025-01-05T00:00:00'
  },
  {
    id: 'CASO-2025-0005',
    title: 'Contrato de Alquiler',
    clientName: 'Tamara Sofia Taveras Morillo',
    clientId: '5',
    type: 'alquiler',
    matter: 'alquiler',
    status: CaseStatus.OPEN,
    stage: 'N/A',
    responsible: 'Dr. Carlos Ventura',
    court: 'N/A',
    description: 'Redacción y notariado de contrato.',
    createdAt: '2025-01-02T00:00:00'
  },
  {
    id: 'CASO-2025-0004',
    title: 'demadna desalojo',
    clientName: 'Carlos Ventura',
    clientId: '4',
    type: 'penal',
    matter: 'penal',
    status: CaseStatus.IN_PROGRESS,
    stage: 'audiencia_preliminar',
    responsible: 'Dr. Carlos Ventura',
    court: 'juzgado de paz',
    description: 'Desalojo por falta de pago.',
    nextHearing: '2025-12-09T09:00:00',
    createdAt: '2025-01-01T00:00:00'
  },
  {
    id: 'CASO-2025-0003',
    title: 'Cancelación y Reducción de Hipoteca',
    clientName: 'Jordano Ventura',
    clientId: '2',
    type: 'civil',
    matter: 'civil',
    status: CaseStatus.WAITING,
    stage: 'Demanda',
    responsible: 'Dr. Carlos Ventura',
    court: 'registro de titulo',
    description: 'Solicitud ante el registro de títulos.',
    createdAt: '2024-12-28T00:00:00'
  },
  {
    id: 'CASO-2025-0001',
    title: 'Acción de Amparo',
    clientName: 'Jordano Ventura',
    clientId: '2',
    type: 'civil',
    matter: 'civil',
    status: CaseStatus.IN_PROGRESS,
    stage: 'Demanda',
    responsible: 'Carlos Ventura',
    court: 'corte apelacion',
    description: 'Acción constitucional.',
    nextHearing: '2025-12-02T09:23:00',
    createdAt: '2024-12-20T00:00:00'
  }
];

export const MOCK_EVENTS: Event[] = [
  { id: '1', title: 'preliminar', date: '2025-12-02T09:23:00', type: 'Hearing', caseId: 'CASO-2025-0001' },
  { id: '2', title: 'Audiencia', date: '2025-12-09T09:00:00', type: 'Hearing', caseId: 'CASO-2025-0004' },
  { id: '3', title: 'depsito documentos y otroas pruebas', date: '2026-01-12T10:00:00', type: 'Deadline', caseId: 'CASO-2025-0003' }
];

export const MOCK_DOCUMENTS: Document[] = [
  { id: '1', title: 'Demanda Civil - Tamara Sofia Taveras Morillo vs Juan Perez', type: 'Pleading', date: '2025-11-01', status: 'Draft', caseId: 'CASO-2025-0005' },
  { id: '2', title: 'Contrato de Compraventa de Inmueble - Carlos Padilla', type: 'Contract', date: '2025-10-13', status: 'Signed' },
  { id: '3', title: 'Contrato de Compraventa de Inmueble - SDFSD', type: 'Contract', date: '2025-10-13', status: 'Signed' },
  { id: '4', title: 'Testamento - weEW', type: 'Other', date: '2025-10-13', status: 'Final' },
  { id: '5', title: 'Contrato de Venta - Ggg', type: 'Contract', date: '2025-10-12', status: 'Signed' }
];

export const MOCK_INVOICES: Invoice[] = [
  { id: '1', number: 'INV-001', clientId: '2', clientName: 'Jordano Ventura', amount: 15000, date: '2025-01-15', status: 'Pending', items: [{ description: 'Honorarios Caso Hipoteca', amount: 15000 }] }
];

export const MOCK_TEAM: TeamMember[] = [
  { id: '1', name: 'Dr. Carlos Ventura', role: 'Abogado', email: 'cventura10@gmail.com', phone: '8297452585', status: 'Activo' }
];

export const MOCK_JURISPRUDENCE: JurisprudenceItem[] = [
  {
    id: '1',
    title: 'Responsabilidad contractual por incumplimiento',
    court: 'Suprema Corte de Justicia - Tercera Sala',
    date: '2020-03-12',
    summary: 'Se reitera criterio sobre la necesidad de demostrar el daño real y directo en casos de incumplimiento contractual...',
    tags: ['Civil', 'Contratos'],
    isFavorite: true
  },
  {
    id: '2',
    title: 'Desahucio en arrendamiento comercial',
    court: 'Suprema Corte de Justicia - Primera Sala',
    date: '2019-05-22',
    summary: 'Criterio establecido sobre plazos de desahucio en contratos comerciales y requisitos de notificación...',
    tags: ['Civil', 'Comercial'],
    isFavorite: false
  }
];

export const MOCK_VIRTUAL_ROOMS: VirtualRoomLink[] = [];

export const MOCK_MODELS: LegalModel[] = [
  { id: '1', title: 'Demanda en cobro de pesos', matter: 'civil', type: 'demanda', fields: ['demandante', 'demandado', 'monto'], createdAt: '2025-10-10' },
  { id: '2', title: 'CONTRATO DE COMPRAVENTA INMOBILIARIA', matter: 'civil', type: 'contrato', fields: ['vendedor', 'comprador', 'inmueble'], createdAt: '2025-10-10' },
  { id: '3', title: 'Contrato de Arrendamiento de Vivienda Urbana', matter: 'civil', type: 'contrato', fields: ['Arrendador', 'Arrendatario', 'Inmueble', 'Canon', 'Plazo', 'Fianza'], createdAt: '2025-11-01' }
];

export const MOCK_GENERATED_ACTS: GeneratedAct[] = [
  { id: '1', number: 'ACT-2025-007', title: 'Acto AVENIR / Emplazamiento', type: 'Judicial', matter: 'Civil y Comercial', clientName: '-', date: '2025-11-19', status: 'Borrador' },
  { id: '2', number: 'ACT-2025-006', title: 'intimacion-de-pago', type: 'Extrajudicial', matter: 'Civil y Comercial', clientName: '-', date: '2025-11-15', status: 'Borrador' }
];

export const MOCK_SECURITY_LOGS: SecurityLog[] = [
  { id: '1', action: 'Login Exitoso', user: 'Carlos Ventura', ip: '192.168.1.1', date: '2025-10-20 09:00', status: 'Success' },
  { id: '2', action: 'Intento Fallido', user: 'Unknown', ip: '45.22.11.9', date: '2025-10-19 23:45', status: 'Warning' }
];

export const MOCK_FINANCIAL_ENTRIES: FinancialEntry[] = [
  { id: '1', date: '2025-10-01', description: 'Pago Cliente Jordano', amount: 15000, type: 'Income', category: 'Honorarios', clientId: '2', status: 'Cleared', method: 'Transfer' },
  { id: '2', date: '2025-10-05', description: 'Pago Alquiler Oficina', amount: 25000, type: 'Expense', category: 'Renta', status: 'Cleared', method: 'Transfer' },
  { id: '3', date: '2025-10-10', description: 'Abono Gastos de Cierre', amount: 5000, type: 'Income', category: 'Provisión Gastos', clientId: '3', status: 'Cleared', method: 'Cash' },
  { id: '4', date: '2025-10-12', description: 'Compra Material Gastable', amount: 3500, type: 'Expense', category: 'Operativo', status: 'Cleared', method: 'Card' },
  { id: '5', date: '2025-10-15', description: 'Pago Mensualidad Praxis Lex', amount: 2900, type: 'Expense', category: 'Software', status: 'Pending', method: 'Card' },
];

export const MOCK_FIRM_PROFILE: FirmProfile = {
  name: "Ventura & Asociados",
  rnc: "130-55566-1",
  address: "Av. Winston Churchill, Torre Acropolis, Piso 12, Santo Domingo",
  email: "contacto@venturalaw.com",
  phone: "809-555-1010",
  representative: "Dr. Carlos Ventura",
  type: "Sociedad SRL",
  website: "www.venturalaw.com"
};

export const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  { id: '1', type: 'Credit Card', last4: '4242', brand: 'Visa', expiry: '12/28', isDefault: true }
];

export const MOCK_AVAILABLE_MODULES: import('./types').AppModule[] = [
  {
    id: 'crm',
    key: 'crm',
    name: 'CRM & Captación',
    description: 'Gestión de prospectos, embudo de ventas y seguimiento de clientes potenciales (Leads).',
    category: 'Crecimiento',
    isCore: false,
    routeBase: '/crm',
    icon: 'Users',
    minRole: 'Pro',
    status: 'active',
    price: 39,
    importance: 'Aumenta la conversión de leads y gestiona tu pipeline comercial para no perder clientes.'
  },
  {
    id: 'accounting',
    key: 'accounting',
    name: 'Praxis Accounting',
    description: 'Facturación, control de gastos, reportes fiscales y conciliación bancaria.',
    category: 'Finanzas',
    isCore: false,
    routeBase: '/accounting',
    icon: 'Landmark',
    minRole: 'Boutique',
    status: 'active',
    price: 29,
    importance: 'Control total de facturación, impuestos y gastos para maximizar la rentabilidad.'
  },
  {
    id: 'website',
    key: 'website-builder',
    name: 'Web IA del Bufete',
    description: 'Generador de sitios web para abogados con SEO integrado y agendamiento.',
    category: 'Marketing',
    isCore: false,
    routeBase: '/website-builder',
    icon: 'Layout',
    minRole: 'Elite',
    status: 'active',
    price: 19,
    importance: 'Presencia digital profesional automática para atraer más clientes online.'
  },
  {
    id: 'secretary',
    key: 'virtual-secretary',
    name: 'Secretaria Virtual',
    description: 'IA de voz y chat para recepción de llamadas y agendamiento automático 24/7.',
    category: 'Automatización',
    isCore: false,
    routeBase: '/virtual-secretary',
    icon: 'Headphones',
    minRole: 'Boutique',
    status: 'beta',
    price: 49,
    importance: 'Atención inmediata 24/7 a tus clientes sin los costos de personal o call center.'
  },
  {
    id: 'virtual-room',
    key: 'virtual-room',
    name: 'Sala Virtual',
    description: 'Videoconferencias encriptadas y grabadas integradas en cada expediente.',
    category: 'Comunicación',
    isCore: false,
    routeBase: '/virtual-room',
    icon: 'Video',
    minRole: 'Pro',
    status: 'active',
    price: 19,
    importance: 'Seguridad, confidencialidad y registro profesional de tus reuniones remotas.'
  },
  {
    id: 'hr',
    key: 'hr',
    name: 'Recursos Humanos',
    description: 'Gestión de nómina, vacaciones, evaluaciones de desempeño y reclutamiento.',
    category: 'Gestión',
    isCore: false,
    routeBase: '/recursos-humanos/app-center',
    icon: 'UserCog',
    minRole: 'Elite',
    status: 'active',
    price: 29,
    importance: 'Optimiza la gestión de tu equipo y asegura el cumplimiento laboral normativo.'
  },
  {
    id: 'analytics',
    key: 'analytics',
    name: 'Analítica Avanzada',
    description: 'Business Intelligence para medir rentabilidad por caso, abogado y área.',
    category: 'Inteligencia',
    isCore: false,
    routeBase: '/analytics',
    icon: 'BarChart',
    minRole: 'Elite',
    status: 'active',
    price: 49,
    importance: 'Toma decisiones estratégicas basadas en datos reales de rendimiento financiero.'
  },
  {
    id: 'jurisprudence',
    key: 'jurisprudence',
    name: 'Jurisprudencia IA',
    description: 'Buscador semántico y análisis predictivo de sentencias y fallos relevantes.',
    category: 'Legal Tech',
    isCore: false,
    routeBase: '/jurisprudence',
    icon: 'Library',
    minRole: 'Pro',
    status: 'active',
    price: 39,
    importance: 'Ahorra horas de investigación y encuentra el precedente ganador en segundos.'
  }
];

