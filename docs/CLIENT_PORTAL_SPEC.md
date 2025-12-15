# Client Portal Specification for PraxisLex

## Objective
Provide a secure, transparent, and premium web portal for clients to access their legal case information, improving trust and reducing manual status updates.

## Architecture & Security

### User Role
- **Role**: `CLIENT`
- **Authentication**: Email/Password via Supabase Auth.
- **Access Control**: STRICT RLS (Row Level Security). A client can ONLY view records linked to their specific `client_id`.

### Database Schema

We will introduce specific tables and views to bridge internal firm data with external client visibility.

#### 1. `client_portal_users` (or `client_profiles`)
Links a Supabase Auth User to a Firm's Client Record.
- `id`: UUID (PK)
- `user_id`: UUID (Ref `auth.users`)
- `firm_id`: UUID (Ref `firms`)
- `client_id`: UUID (Ref `clients` - the internal CRM record)
- `portal_status`: 'active', 'invited', 'disabled'
- `last_login`: Timestamp

#### 2. `client_case_access` (Extends `cases`)
Controls visibility and provides "client-friendly" descriptions for cases.
- `case_id`: UUID (Ref `cases`)
- `is_visible_to_client`: Boolean (Default: false)
- `client_friendly_status`: Text (e.g., "En espera de sentencia" instead of "Procedimiento Ordinario Fase 3")
- `progress_percentage`: Integer (0-100)
- `next_step_description`: Text (What happens next for the client)
- `responsible_lawyer_id`: UUID (Who shows up as contact)

#### 3. `client_messages`
Secure communication channel.
- `id`: UUID
- `firm_id`: UUID
- `client_id`: UUID
- `case_id`: UUID (Nullable, context)
- `sender_type`: 'CLIENT' | 'FIRM'
- `sender_id`: UUID (User ID)
- `content`: Text
- `attachments`: JSONB
- `read_at`: Timestamp
- `created_at`: Timestamp

#### 4. `client_documents_access`
Explicitly shares documents. Not all case documents should be visible.
- `document_id`: UUID (Ref `documents`)
- `is_shared`: Boolean
- `shared_at`: Timestamp
- `client_notes`: Text (Explanation for the client)

### KPIs & Dashboard

The dashboard will aggregate data via a secure Edge Function or View:
- **Active Cases**: Count of open cases visible to client.
- **Pending Actions**: Tasks assigned to client (e.g., "Upload ID").
- **Financial**: Total outstanding balance.

### AI Reporting (`client_ai_reports`)
- **Period**: Monthly/Weekly
- **Content**: AI-generated summary of progress, tone-checked for empathy and clarity.
- **Risks**: Auto-detected risks communicated gently.

## UI/UX Design (React + Tailwind)

### Layout
- **Clean Interface**: Less clutter than the lawyer dashboard.
- **Mobile First**: Clients often check on phones.
- **Color Palette**: Trust-inspiring (Deep Blues, Gold accents like PraxisLex brand).

### Pages
1.  **Dashboard (`/portal`)**: High-level metrics, "Línea de Vida" (timeline of recent activity).
2.  **My Cases (`/portal/cases`)**: Grid of active cases with progress bars.
    - **Detail View (`/portal/cases/:id`)**: Timeline, Docs, Messages for that case.
3.  **Documents (`/portal/documents`)**: Global search for shared files.
4.  **Billing (`/portal/billing`)**: List of invoices, status, "Pay Now" button (stripe/link).
5.  **Messages (`/portal/messages`)**: Chat-like interface.

## Implementation Steps

1.  **Database Migration**: Create tables and RLS policies.
2.  **Edge Functions**: `portal-invite-client` (sends email with magic link).
3.  **Frontend Layout**: `ClientPortalLayout.tsx`.
4.  **Dashboard Page**: Components for KPIs and "Recent Updates".
5.  **Case View**: Integration with `cases` table but filtered.
