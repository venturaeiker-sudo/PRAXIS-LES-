
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
    AppContextType, AppState, 
    LegalCase, Client, Event, Document, Invoice, TeamMember, JurisprudenceItem, VirtualRoomLink,
    LegalModel, GeneratedAct, SecurityLog, FinancialEntry, FirmProfile, PaymentMethod,
    UserProfile, Subscription, AiCreditUsage, UserRole, AIMemoryItem
} from '../types';
import { 
    MOCK_CASES, MOCK_CLIENTS, MOCK_EVENTS, MOCK_DOCUMENTS, 
    MOCK_INVOICES, MOCK_TEAM, MOCK_JURISPRUDENCE, MOCK_VIRTUAL_ROOMS,
    MOCK_MODELS, MOCK_GENERATED_ACTS, MOCK_SECURITY_LOGS, MOCK_FINANCIAL_ENTRIES,
    MOCK_FIRM_PROFILE, MOCK_PAYMENT_METHODS, MOCK_USER, MOCK_SUBSCRIPTION, MOCK_AI_CREDITS
} from '../mockData';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const loadState = <T,>(key: string, fallback: T): T => {
        const stored = localStorage.getItem(`praxis_${key}`);
        return stored ? JSON.parse(stored) : fallback;
    };

    // Auth State
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => loadState('user', null));
    const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(() => loadState('subscription', null));
    const [aiCredits, setAiCredits] = useState<AiCreditUsage>(() => loadState('credits', MOCK_AI_CREDITS));
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);
    
    // Tutorial State
    const [isTutorialActive, setIsTutorialActive] = useState(false);

    // Navigation State
    const [navToCaseId, setNavToCaseId] = useState<string | null>(null);

    // App Data
    const [cases, setCases] = useState<LegalCase[]>(() => loadState('cases', MOCK_CASES));
    const [clients, setClients] = useState<Client[]>(() => loadState('clients', MOCK_CLIENTS));
    const [events, setEvents] = useState<Event[]>(() => loadState('events', MOCK_EVENTS));
    const [documents, setDocuments] = useState<Document[]>(() => loadState('documents', MOCK_DOCUMENTS));
    const [invoices, setInvoices] = useState<Invoice[]>(() => loadState('invoices', MOCK_INVOICES));
    const [team, setTeam] = useState<TeamMember[]>(() => loadState('team', MOCK_TEAM));
    const [jurisprudence, setJurisprudence] = useState<JurisprudenceItem[]>(() => loadState('jurisprudence', MOCK_JURISPRUDENCE));
    const [virtualRooms, setVirtualRooms] = useState<VirtualRoomLink[]>(() => loadState('virtualRooms', MOCK_VIRTUAL_ROOMS));
    
    const [legalModels, setLegalModels] = useState<LegalModel[]>(() => loadState('models', MOCK_MODELS));
    const [generatedActs, setGeneratedActs] = useState<GeneratedAct[]>(() => loadState('acts', MOCK_GENERATED_ACTS));
    const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(() => loadState('security', MOCK_SECURITY_LOGS));
    const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>(() => loadState('finance', MOCK_FINANCIAL_ENTRIES));
    const [firmProfile, setFirmProfile] = useState<FirmProfile>(() => loadState('firmProfile', MOCK_FIRM_PROFILE));
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() => loadState('paymentMethods', MOCK_PAYMENT_METHODS));

    // AI Memory State
    const [aiMemories, setAiMemories] = useState<AIMemoryItem[]>(() => loadState('ai_memories', []));

    // --- DAILY CREDIT RESET LOGIC ---
    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        
        // Check if we need to reset credits based on date
        if (aiCredits.resetDate !== today) {
            let dailyLimit = 20; // Default Free Tier Limit
            
            // Check subscription tier
            if (currentSubscription?.planId === 'pro') dailyLimit = 500;
            if (currentSubscription?.planId === 'firm') dailyLimit = 9999;

            const newCredits: AiCreditUsage = {
                total: dailyLimit,
                used: 0,
                resetDate: today
            };
            
            setAiCredits(newCredits);
            localStorage.setItem('praxis_credits', JSON.stringify(newCredits));
        }
    }, [currentSubscription, aiCredits.resetDate]);

    // Persist Effects
    useEffect(() => localStorage.setItem('praxis_user', JSON.stringify(currentUser)), [currentUser]);
    useEffect(() => localStorage.setItem('praxis_subscription', JSON.stringify(currentSubscription)), [currentSubscription]);
    useEffect(() => localStorage.setItem('praxis_credits', JSON.stringify(aiCredits)), [aiCredits]);
    useEffect(() => localStorage.setItem('praxis_ai_memories', JSON.stringify(aiMemories)), [aiMemories]);
    
    // Auth Actions
    const login = (email: string) => {
        // If it's a known mock user, use mock data, otherwise create a session for the new email
        const isMockUser = email === MOCK_USER.email;
        
        let userToSet: UserProfile;
        let subToSet: Subscription;

        if (isMockUser) {
            userToSet = MOCK_USER;
            subToSet = MOCK_SUBSCRIPTION;
        } else {
            // Logic for new/registered users logging in
            const bioRecord = localStorage.getItem('praxis_bio_secure_key');
            let name = 'Usuario';
            if (bioRecord) {
                const parsed = JSON.parse(bioRecord);
                if (parsed.email === email) name = parsed.fullName;
            }

            userToSet = {
                id: `user-${Date.now()}`,
                email: email,
                fullName: name,
                role: UserRole.LAWYER,
                biometricsEnabled: !!bioRecord,
                onboardingCompleted: false, // New users need onboarding
                avatarUrl: undefined
            };
            
            // Default to Free Plan
            subToSet = {
                id: `sub-${Date.now()}`,
                userId: userToSet.id,
                planId: 'free',
                status: 'active',
                currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
                cancelAtPeriodEnd: false,
                interval: 'month'
            };
        }

        setCurrentUser(userToSet);
        setCurrentSubscription(subToSet);
        
        // Initialize Daily Credits for this session
        setAiCredits({
            total: subToSet.planId === 'free' ? 20 : 500,
            used: 0,
            resetDate: new Date().toISOString().split('T')[0]
        });
    };

    const logout = () => {
        setCurrentUser(null);
        setIsTutorialActive(false);
    };

    const updateProfile = (data: Partial<UserProfile>) => {
        if (currentUser) {
            const updated = { ...currentUser, ...data };
            setCurrentUser(updated);
        }
    };

    const upgradePlan = (planId: string) => {
        if (currentSubscription) {
            const newSub = { ...currentSubscription, planId };
            setCurrentSubscription(newSub);
            
            // Immediately update credit limits based on new plan
            const newLimit = planId === 'free' ? 20 : planId === 'pro' ? 500 : 9999;
            setAiCredits(prev => ({ ...prev, total: newLimit }));
        }
    };

    const toggle2FA = () => setIs2FAEnabled(!is2FAEnabled);

    // Tutorial Actions
    const startTutorial = () => setIsTutorialActive(true);
    
    const completeTutorial = () => {
        setIsTutorialActive(false);
        if (currentUser && !currentUser.onboardingCompleted) {
            updateProfile({ onboardingCompleted: true });
        }
    };

    // --- Existing Data Actions ---
    const addCase = (c: LegalCase) => setCases(prev => [...prev, c]);
    const updateCase = (c: LegalCase) => setCases(prev => prev.map(item => item.id === c.id ? c : item));
    const deleteCase = (id: string) => setCases(prev => prev.filter(item => item.id !== id));

    const addClient = (c: Client) => setClients(prev => [...prev, c]);
    const updateClient = (c: Client) => setClients(prev => prev.map(item => item.id === c.id ? c : item));
    const deleteClient = (id: string) => setClients(prev => prev.filter(item => item.id !== id));

    const addEvent = (e: Event) => setEvents(prev => [...prev, e]);
    const deleteEvent = (id: string) => setEvents(prev => prev.filter(item => item.id !== id));

    const addDocument = (d: Document) => setDocuments(prev => [...prev, d]);
    const deleteDocument = (id: string) => setDocuments(prev => prev.filter(item => item.id !== id));

    const addInvoice = (i: Invoice) => setInvoices(prev => [...prev, i]);
    const updateInvoiceStatus = (id: string, status: Invoice['status']) => 
        setInvoices(prev => prev.map(i => i.id === id ? { ...i, status } : i));

    const addTeamMember = (m: TeamMember) => setTeam(prev => [...prev, m]);
    const removeTeamMember = (id: string) => setTeam(prev => prev.filter(m => m.id !== id));

    const toggleFavoriteJurisprudence = (id: string) => 
        setJurisprudence(prev => prev.map(i => i.id === id ? { ...i, isFavorite: !i.isFavorite } : i));
    
    const addVirtualRoom = (vr: VirtualRoomLink) => setVirtualRooms(prev => [...prev, vr]);

    const addLegalModel = (m: LegalModel) => setLegalModels(prev => [...prev, m]);
    const addGeneratedAct = (a: GeneratedAct) => setGeneratedActs(prev => [...prev, a]);
    
    const addFinancialEntry = (f: FinancialEntry) => setFinancialEntries(prev => [...prev, f]);
    
    const updateFirmProfile = (p: FirmProfile) => setFirmProfile(p);
    const addPaymentMethod = (p: PaymentMethod) => setPaymentMethods(prev => [...prev, p]);

    // Memory Action
    const addAIMemory = (m: AIMemoryItem) => setAiMemories(prev => [...prev, m]);

    return (
        <AppContext.Provider value={{
            currentUser, currentSubscription, aiCredits, is2FAEnabled,
            isTutorialActive, startTutorial, completeTutorial,
            navToCaseId, setNavToCaseId,
            cases, clients, events, documents, invoices, team, jurisprudence, virtualRooms,
            legalModels, generatedActs, securityLogs, financialEntries, firmProfile, paymentMethods,
            aiMemories, // Exposed to context
            login, logout, updateProfile, upgradePlan, toggle2FA,
            addCase, updateCase, deleteCase,
            addClient, updateClient, deleteClient,
            addEvent, deleteEvent,
            addDocument, deleteDocument,
            addInvoice, updateInvoiceStatus,
            addTeamMember, removeTeamMember,
            toggleFavoriteJurisprudence, addVirtualRoom,
            addLegalModel, addGeneratedAct, addFinancialEntry,
            updateFirmProfile, addPaymentMethod,
            addAIMemory // Exposed action
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
