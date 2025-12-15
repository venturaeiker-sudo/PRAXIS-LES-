# Praxis Lex - Project Tasks & Roadmap

## 🔴 Critical Persistence Fixes (Data Loss Prevention)
Features currently using "mock" data or local state that must be migrated to Supabase immediately.
- [ ] **Security Logs**: Create `security_logs` table and migrate `SecurityManager` to persist audit traits.
- [ ] **Firm Profile**: Create `firm_profiles` table and ensure settings in `SecurityManager`/Settings are saved.
- [ ] **Virtual Rooms**: Create `virtual_rooms` table to persist created meeting links.
- [ ] **Legal Models**: Create `legal_models` table to save custom templates.
- [ ] **Generated Acts**: Create `generated_acts` table to save history of AI-generated documents.
- [ ] **AI Memories**: Create `ai_memories` table to persist agent context/memory across sessions.

## ⚠️ Security Hardening
- [ ] **Real 2FA Implementation**: Replace cosmetic boolean flag with native Supabase MFA (TOTP) enrollment and verification.
- [ ] **RLS Policy Audit**: Ensure new tables (above) have proper Row Level Security policies.

## 🛠️ Admin & Management Tools
- [ ] **Super Admin Dashboard**: Create a UI for managing users (roles, approvals) to replace manual SQL/Node scripts.
- [ ] **User Onboarding Flow**: Solidify the registration -> approval -> email confirmation flow.

## 📝 Documentation & Process
- [x] **System Audit**: Complete initial inventory and status report.
- [x] **Project Tracking**: Initialize this `task.md` file.
