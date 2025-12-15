
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    AppContextType, AppState,
    LegalCase, Client, Event, Document, Invoice, TeamMember, JurisprudenceItem, VirtualRoomLink,
    LegalModel, GeneratedAct, SecurityLog, FinancialEntry, FirmProfile, PaymentMethod,
    UserProfile, Subscription, AiCreditUsage, UserRole, AIMemoryItem,
    AppModule, CRMLead, CRMDeal, CRMStage, CRMActivity, CRMTask
} from '../types';
import {
    MOCK_CASES, MOCK_CLIENTS, MOCK_EVENTS, MOCK_DOCUMENTS,
    MOCK_INVOICES, MOCK_TEAM, MOCK_JURISPRUDENCE, MOCK_VIRTUAL_ROOMS,
    MOCK_MODELS, MOCK_GENERATED_ACTS, MOCK_SECURITY_LOGS, MOCK_FINANCIAL_ENTRIES,
    MOCK_FIRM_PROFILE, MOCK_PAYMENT_METHODS, MOCK_USER, MOCK_SUBSCRIPTION, MOCK_AI_CREDITS, MOCK_AVAILABLE_MODULES
} from '../mockData';
import { supabase } from '../services/supabase';
import { toast } from 'react-toastify';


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
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    // Tutorial State
    const [isTutorialActive, setIsTutorialActive] = useState(false);

    // Navigation State
    const [navToCaseId, setNavToCaseId] = useState<string | null>(null);

    // App Data
    // App Data
    const [cases, setCases] = useState<LegalCase[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [jurisprudence, setJurisprudence] = useState<JurisprudenceItem[]>([]);
    const [virtualRooms, setVirtualRooms] = useState<VirtualRoomLink[]>([]);

    // Additional Data
    const [legalModels, setLegalModels] = useState<LegalModel[]>([]);
    const [generatedActs, setGeneratedActs] = useState<GeneratedAct[]>([]);
    const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
    const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>([]);
    const [firmProfile, setFirmProfile] = useState<FirmProfile>(MOCK_FIRM_PROFILE); // Keep mock for now or fetch
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    // AI Memory State
    // AI Memory State
    const [aiMemories, setAiMemories] = useState<AIMemoryItem[]>([]);

    // Modules & CRM State
    const [availableModules, setAvailableModules] = useState<AppModule[]>(MOCK_AVAILABLE_MODULES);
    const [installedModuleIds, setInstalledModuleIds] = useState<string[]>(() => loadState('installed_modules', ['crm']));
    const [crmLeads, setCrmLeads] = useState<CRMLead[]>([]);
    const [crmDeals, setCrmDeals] = useState<CRMDeal[]>([]);
    const [crmStages, setCrmStages] = useState<CRMStage[]>([]);


    // --- SUPABASE DATA FETCHING ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Cases
                const { data: casesData } = await supabase.from('cases').select('*, clients(name)');
                if (casesData) {
                    const mappedCases: LegalCase[] = casesData.map((c: any) => ({
                        id: c.id,
                        title: c.title,
                        clientId: c.client_id,
                        clientName: c.clients?.name || 'Cliente Desconocido',
                        type: c.type,
                        matter: c.matter,
                        status: c.status,
                        stage: c.stage,
                        responsible: c.responsible,
                        nextHearing: c.next_hearing,
                        description: c.description,
                        court: c.court,
                        createdAt: c.created_at
                    }));
                    setCases(mappedCases);
                }

                // 2. Clients
                const { data: clientsData } = await supabase.from('clients').select('*');
                if (clientsData) {
                    const mappedClients: Client[] = clientsData.map((c: any) => ({
                        id: c.id,
                        name: c.name,
                        type: c.type,
                        email: c.email,
                        secondaryEmail: c.secondary_email,
                        phone: c.phone,
                        identification: c.identification,
                        nationality: c.nationality,
                        address: c.address,
                        status: c.status,
                        notes: c.notes,
                        // Add implicit mapping if company is not in DB but in Type
                        // company: c.company 
                    }));
                    setClients(mappedClients);
                }

                // 3. Events
                const { data: eventsData } = await supabase.from('events').select('*');
                if (eventsData) {
                    const mappedEvents: Event[] = eventsData.map((e: any) => ({
                        id: e.id,
                        title: e.title,
                        date: e.date,
                        type: e.type,
                        caseId: e.case_id,
                        description: e.description,
                        virtualLink: e.virtual_link
                    }));
                    setEvents(mappedEvents);
                }

                // 4. Documents
                const { data: docsData } = await supabase.from('documents').select('*');
                if (docsData) {
                    const mappedDocs: Document[] = docsData.map((d: any) => ({
                        id: d.id,
                        title: d.title,
                        type: d.type,
                        caseId: d.case_id,
                        date: d.date, // or created_at
                        status: d.status,
                        content: d.content
                    }));
                    setDocuments(mappedDocs);
                }

                // 5. Invoices
                const { data: invoiceData } = await supabase.from('invoices').select('*, clients(name)');
                if (invoiceData) {
                    const mappedInvoices: Invoice[] = invoiceData.map((i: any) => ({
                        id: i.id,
                        number: i.number,
                        clientId: i.client_id,
                        clientName: i.clients?.name || 'Cliente',
                        amount: i.amount,
                        date: i.date,
                        status: i.status,
                        items: i.items,
                        downloadUrl: i.download_url
                    }));
                    setInvoices(mappedInvoices);
                }

                // 6. Team
                const { data: teamData } = await supabase.from('team_members').select('*');
                if (teamData) {
                    setTeam(teamData as any); // Fields mostly match, but strictly we should map if needed. 
                    // TeamMember: name, role, email, phone, status. DB matches.
                }

                // 7. Financial
                const { data: finData } = await supabase.from('financial_entries').select('*');
                if (finData) {
                    const mappedFinancial: FinancialEntry[] = finData.map((f: any) => ({
                        id: f.id,
                        date: f.date,
                        description: f.description,
                        amount: f.amount,
                        type: f.type,
                        category: f.category,
                        clientId: f.client_id,
                        caseId: f.case_id,
                        status: f.status,
                        method: f.method
                    }));
                    setFinancialEntries(mappedFinancial);
                }

                // 8. Jurisprudence (Added missing fetch)
                const { data: jurisData } = await supabase.from('jurisprudence').select('*');
                if (jurisData) {
                    const mappedJuris: JurisprudenceItem[] = jurisData.map((j: any) => ({
                        id: j.id,
                        title: j.title,
                        court: j.court,
                        date: j.date,
                        summary: j.summary,
                        tags: j.tags,
                        isFavorite: j.is_favorite
                    }));
                    setJurisprudence(mappedJuris);
                }

            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Error cargando datos");
            }
        };

        fetchData();

        // Optional: Subscribe to changes (Realtime)
        const channels = supabase.channel('custom-all-channel')
            .on('postgres_changes', { event: '*', schema: 'public' }, () => {
                fetchData(); // Reload all on any change
            })
            .subscribe();

        return () => { supabase.removeChannel(channels); };
    }, []);

    // --- AUTH STATE & LOGIC ---
    useEffect(() => {
        // 1. Check active session
        const initAuth = async () => {
            console.log("App: initAuth start");
            const { data: { session } } = await supabase.auth.getSession();
            console.log("App: initAuth session found:", !!session);
            if (session?.user) {
                await fetchProfile(session.user.id, session.user.email!);
            }
            setIsAuthLoading(false);
            console.log("App: initAuth done, loading=false");
        };

        initAuth();

        // 2. Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            console.log("App: Auth Change:", event, !!session);
            if (session?.user) {
                // If we are already loading (initial check), let initAuth handle it or we might double fetch,
                // but usually onAuthStateChange fires after getSession.
                // We'll redundantly fetch to be safe, but we won't toggle loading here as it's for global state.
                fetchProfile(session.user.id, session.user.email!);
            } else {
                setCurrentUser(null);
                setCurrentSubscription(null);
                setIsAuthLoading(false); // Ensure loading stops if logged out
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string, email: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;

            if (data) {
                const userProfile: UserProfile = {
                    id: data.id,
                    email: data.email || email,
                    fullName: data.full_name || 'Usuario',
                    role: data.role as UserRole,
                    avatarUrl: data.avatar_url,
                    biometricsEnabled: data.biometrics_enabled,
                    onboardingCompleted: data.onboarding_completed,
                    twoFactorEnabled: data.two_factor_enabled || false,
                    firmId: data.firm_id
                };
                setCurrentUser(userProfile);

                // Fetch mock subscription for now (or implement real table)
                const sub: Subscription = {
                    id: `sub-${userId}`,
                    userId: userId,
                    planId: 'free',
                    status: 'active',
                    currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
                    cancelAtPeriodEnd: false,
                    interval: 'month'
                };
                setCurrentSubscription(sub);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            // Fallback for new users who might not have a profile yet
            // If it was a "single" query returning null (PGRST116), we should create one.

            console.warn("Profile not found or error. Creating default profile for:", email);

            // Attempt to create a basic profile
            const newProfile: UserProfile = {
                id: userId,
                email: email,
                fullName: 'Usuario Nuevo',
                role: UserRole.LAWYER,
                biometricsEnabled: false,
                onboardingCompleted: false,
                twoFactorEnabled: false
            };

            // Non-blocking upsert to ensure it exists for next time
            supabase.from('profiles').upsert({
                id: userId,
                email: email,
                full_name: 'Usuario Nuevo',
                role: 'LAWYER',
                onboarding_completed: false
            }).then(({ error: upsertErr }) => {
                if (upsertErr) console.error("Failed to auto-create profile:", upsertErr);
                else console.log("Auto-created missing profile.");
            });

            setCurrentUser(newProfile);
        }
    };

    const login = async (email: string, password?: string) => {
        if (!password) {
            toast.error("Contraseña requerida");
            return;
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            if (error.message === "Email not confirmed") {
                toast.error("Tu correo no ha sido confirmado. Por favor revisa tu bandeja de entrada.");
                return;
            } else if (error.message === "Invalid login credentials") {
                toast.error("Credenciales inválidas. Verifica tu correo y contraseña.");
                return;
            }

            console.error("Login Error:", error);
            toast.error(`Error: ${error.message}`);
            throw error;
        } else {
            console.log("Login successful, session data:", data);
            toast.success("Bienvenido a Praxis Lex");

            // Force fetch profile to ensure state is ready before navigation
            if (data.session?.user) {
                try {
                    await fetchProfile(data.session.user.id, data.session.user.email!);
                } catch (profileErr) {
                    console.error("Profile fetch failed immediately after login:", profileErr);
                    // Don't block login, but worn
                }
            }
        }
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setCurrentUser(null);
        setIsTutorialActive(false);
        toast.info("Sesión cerrada");
    };

    const updateProfile = async (data: Partial<UserProfile>) => {
        if (!currentUser) return;

        try {
            // Update local state
            const updated = { ...currentUser, ...data };
            setCurrentUser(updated);

            // Update DB
            const updates: any = {};
            if (data.fullName) updates.full_name = data.fullName;
            if (data.role) updates.role = data.role;
            if (data.avatarUrl) updates.avatar_url = data.avatarUrl;
            if (data.biometricsEnabled !== undefined) updates.biometrics_enabled = data.biometricsEnabled;
            if (data.onboardingCompleted !== undefined) updates.onboarding_completed = data.onboardingCompleted;

            const { error } = await supabase.from('profiles').update(updates).eq('id', currentUser.id);

            if (error) throw error;
            toast.success("Perfil actualizado");

        } catch (err) {
            console.error("Error updating profile", err);
            toast.error("Error al actualizar perfil");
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

    const toggle2FA = async () => {
        if (!currentUser) return;
        const newValue = !currentUser.twoFactorEnabled;

        try {
            // Optimistic update
            setCurrentUser({ ...currentUser, twoFactorEnabled: newValue });

            const { error } = await supabase
                .from('profiles')
                .update({ two_factor_enabled: newValue })
                .eq('id', currentUser.id);

            if (error) {
                // Revert
                setCurrentUser({ ...currentUser, twoFactorEnabled: !newValue });
                throw error;
            }

            toast.success(newValue ? "2FA Activado" : "2FA Desactivado");
        } catch (error) {
            console.error(error);
            toast.error("Error cambiando estado 2FA");
        }
    };

    // Tutorial Actions
    const startTutorial = () => setIsTutorialActive(true);

    const completeTutorial = () => {
        setIsTutorialActive(false);
        if (currentUser && !currentUser.onboardingCompleted) {
            updateProfile({ onboardingCompleted: true });
        }
    };

    // --- Existing Data Actions ---
    // --- DATA ACTIONS ---
    const addCase = async (c: LegalCase) => {
        const dbCase = {
            title: c.title,
            client_id: c.clientId,
            type: c.type,
            matter: c.matter,
            status: c.status,
            stage: c.stage,
            responsible: c.responsible,
            court: c.court,
            description: c.description,
            next_hearing: c.nextHearing
        };
        const { data, error } = await supabase.from('cases').insert(dbCase).select('*, clients(name)').single();
        if (error) {
            console.error(error);
            toast.error('Error guardando caso');
        } else if (data) {
            const newCase: LegalCase = {
                id: data.id,
                title: data.title,
                clientId: data.client_id,
                clientName: data.clients?.name || 'Unknown',
                type: data.type,
                matter: data.matter,
                status: data.status,
                stage: data.stage,
                responsible: data.responsible,
                nextHearing: data.next_hearing,
                description: data.description,
                court: data.court,
                createdAt: data.created_at
            };
            setCases(prev => [...prev, newCase]);
            toast.success('Caso guardado');
        }
    };
    const updateCase = async (c: LegalCase) => {
        const dbCase = {
            title: c.title,
            client_id: c.clientId,
            type: c.type,
            matter: c.matter,
            status: c.status,
            stage: c.stage,
            responsible: c.responsible,
            court: c.court,
            description: c.description,
            next_hearing: c.nextHearing
        };
        const { error } = await supabase.from('cases').update(dbCase).eq('id', c.id);
        if (!error) {
            setCases(prev => prev.map(item => item.id === c.id ? c : item));
            toast.success('Caso actualizado');
        }
    };
    const deleteCase = async (id: string) => {
        const { error } = await supabase.from('cases').delete().eq('id', id);
        if (!error) {
            setCases(prev => prev.filter(item => item.id !== id));
            toast.success('Caso eliminado');
        }
    };

    const addClient = async (c: Client) => {
        const dbClient = {
            name: c.name,
            type: c.type,
            email: c.email,
            secondary_email: c.secondaryEmail,
            phone: c.phone,
            identification: c.identification,
            nationality: c.nationality,
            address: c.address,
            status: c.status,
            notes: c.notes
        };
        const { data, error } = await supabase.from('clients').insert(dbClient).select().single();
        if (error) { toast.error('Error guardando cliente'); console.error(error); }
        else if (data) {
            const newClient: Client = {
                id: data.id,
                name: data.name,
                type: data.type,
                email: data.email,
                secondaryEmail: data.secondary_email,
                phone: data.phone,
                identification: data.identification,
                nationality: data.nationality,
                address: data.address,
                status: data.status,
                notes: data.notes
            };
            setClients(prev => [...prev, newClient]);
            toast.success('Cliente guardado');
        }
    };
    const updateClient = async (c: Client) => {
        const dbClient = {
            name: c.name,
            type: c.type,
            email: c.email,
            secondary_email: c.secondaryEmail,
            phone: c.phone,
            identification: c.identification,
            nationality: c.nationality,
            address: c.address,
            status: c.status,
            notes: c.notes
        };
        const { error } = await supabase.from('clients').update(dbClient).eq('id', c.id);
        if (!error) { setClients(prev => prev.map(item => item.id === c.id ? c : item)); toast.success('Cliente actualizado'); }
    };
    const deleteClient = async (id: string) => {
        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (!error) { setClients(prev => prev.filter(item => item.id !== id)); toast.success('Cliente eliminado'); }
    };

    const addEvent = async (e: Event) => {
        const dbEvent = {
            title: e.title,
            date: e.date,
            type: e.type,
            case_id: e.caseId,
            description: e.description,
            virtual_link: e.virtualLink
        };
        const { data, error } = await supabase.from('events').insert(dbEvent).select().single();
        if (data) {
            const newEvent: Event = {
                id: data.id,
                title: data.title,
                date: data.date,
                type: data.type,
                caseId: data.case_id,
                description: data.description,
                virtualLink: data.virtual_link
            };
            setEvents(prev => [...prev, newEvent]);
        }
    };
    const deleteEvent = async (id: string) => {
        const { error } = await supabase.from('events').delete().eq('id', id);
        if (!error) setEvents(prev => prev.filter(item => item.id !== id));
    };

    const addDocument = async (d: Document) => {
        const dbDoc = {
            title: d.title,
            type: d.type,
            case_id: d.caseId,
            date: d.date,
            status: d.status,
            content: d.content
        };
        const { data, error } = await supabase.from('documents').insert(dbDoc).select().single();
        if (data) {
            const newDoc: Document = {
                id: data.id,
                title: data.title,
                type: data.type,
                caseId: data.case_id,
                date: data.date,
                status: data.status,
                content: data.content
            };
            setDocuments(prev => [...prev, newDoc]);
        }
    };
    const deleteDocument = async (id: string) => {
        const { error } = await supabase.from('documents').delete().eq('id', id);
        if (!error) setDocuments(prev => prev.filter(item => item.id !== id));
    };

    const addInvoice = async (i: Invoice) => {
        const dbInvoice = {
            number: i.number,
            client_id: i.clientId,
            amount: i.amount,
            date: i.date,
            status: i.status || 'Pending',
            items: i.items,
            download_url: i.downloadUrl
        };
        const { data } = await supabase.from('invoices').insert(dbInvoice).select('*, clients(name)').single();
        if (data) {
            const newInvoice: Invoice = {
                id: data.id,
                number: data.number,
                clientId: data.client_id,
                clientName: data.clients?.name || 'Cliente',
                amount: data.amount,
                date: data.date,
                status: data.status,
                items: data.items,
                downloadUrl: data.download_url
            };
            setInvoices(prev => [...prev, newInvoice]);
        }
    };
    const updateInvoiceStatus = async (id: string, status: Invoice['status']) => {
        const { error } = await supabase.from('invoices').update({ status }).eq('id', id);
        if (!error) setInvoices(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    };

    const addTeamMember = async (m: TeamMember) => {
        const { data } = await supabase.from('team_members').insert(m).select().single();
        if (data) setTeam(prev => [...prev, data as any]);
    };
    const removeTeamMember = async (id: string) => {
        const { error } = await supabase.from('team_members').delete().eq('id', id);
        if (!error) setTeam(prev => prev.filter(m => m.id !== id));
    };

    const toggleFavoriteJurisprudence = async (id: string) => {
        const item = jurisprudence.find(i => i.id === id);
        if (!item) return;
        const newStatus = !item.isFavorite;

        // Optimistic update
        setJurisprudence(prev => prev.map(i => i.id === id ? { ...i, isFavorite: newStatus } : i));

        const { error } = await supabase.from('jurisprudence').update({ is_favorite: newStatus }).eq('id', id);
        if (error) {
            // Revert if error
            setJurisprudence(prev => prev.map(i => i.id === id ? { ...i, isFavorite: !newStatus } : i));
        }
    };

    const addVirtualRoom = (vr: VirtualRoomLink) => setVirtualRooms(prev => [...prev, vr]);

    const addLegalModel = (m: LegalModel) => setLegalModels(prev => [...prev, m]);
    const addGeneratedAct = (a: GeneratedAct) => setGeneratedActs(prev => [...prev, a]);

    const addFinancialEntry = async (f: FinancialEntry) => {
        const dbEntry = {
            date: f.date,
            description: f.description,
            amount: f.amount,
            type: f.type,
            category: f.category,
            client_id: f.clientId,
            case_id: f.caseId,
            status: f.status,
            method: f.method
        };
        const { data } = await supabase.from('financial_entries').insert(dbEntry).select().single();
        if (data) {
            const newEntry: FinancialEntry = {
                id: data.id,
                date: data.date,
                description: data.description,
                amount: data.amount,
                type: data.type,
                category: data.category,
                clientId: data.client_id,
                caseId: data.case_id,
                status: data.status,
                method: data.method
            };
            setFinancialEntries(prev => [...prev, newEntry]);
        }
    };

    const updateFirmProfile = (p: FirmProfile) => setFirmProfile(p);
    const addPaymentMethod = (p: PaymentMethod) => setPaymentMethods(prev => [...prev, p]);

    // Memory Action
    const addAIMemory = (m: AIMemoryItem) => setAiMemories(prev => [...prev, m]);

    // CRM Actions
    const addCRMLead = (lead: CRMLead) => setCrmLeads(prev => [...prev, lead]);
    const updateCRMLead = (lead: CRMLead) => setCrmLeads(prev => prev.map(l => l.id === lead.id ? lead : l));
    const moveDealStage = (dealId: string, stageId: string) => {
        setCrmDeals(prev => prev.map(d => d.id === dealId ? { ...d, stageId } : d));
    };

    const toggleModule = (moduleKey: string) => {
        setInstalledModuleIds(prev => {
            const newModules = prev.includes(moduleKey)
                ? prev.filter(k => k !== moduleKey)
                : [...prev, moduleKey];

            localStorage.setItem('praxis_installed_modules', JSON.stringify(newModules));
            return newModules;
        });
    };


    return (
        <AppContext.Provider value={{
            currentUser, currentSubscription, aiCredits, isAuthLoading,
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
            addAIMemory, // Exposed action
            availableModules, crmLeads, crmDeals, crmStages,
            addCRMLead, updateCRMLead, moveDealStage,
            installedModuleIds, toggleModule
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
