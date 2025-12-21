# AgendaPro - Sistema de Agendamento Universal

## Overview

AgendaPro is a comprehensive appointment scheduling and business management platform designed for autonomous business owners. The application enables service providers to create custom services, manage appointments, track client history, configure availability, and share public booking links with customers. Built as a full-stack web application, it features a modern React frontend with a dark theme and yellow accent colors, backed by an Express server and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (Latest Session)

### SMS Integration (December 21, 2025)
- **Added Twilio SMS functionality** for appointment notifications
  - New module: `server/sms.ts` with functions for:
    - Appointment confirmation SMS
    - Appointment cancellation SMS
    - Generic SMS sending
  - Integrated SMS sending into appointment creation and deletion routes
  - Added `/api/send-sms` endpoint for manual SMS messaging
  - Automatic SMS sent to clients when appointments are booked or cancelled
  - SMS includes service name, date/time, and business name
  - Requires Twilio credentials: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
- **Supabase credentials** configured: SUPABASE_URL, SUPABASE_ANON_KEY

### Same-Day Booking Restriction (December 21, 2025)
- **Implemented same-day booking only system**:
  - Frontend: Calendar now only allows selecting today's date
  - Frontend: Time slots that have already passed are visually disabled with strikethrough
  - Frontend: Helpful message shows "Agendamentos disponíveis apenas para hoje"
  - Backend: Server validates that bookings are only for today
  - Backend: Server validates that selected time is not in the past
  - Users see clear feedback when no slots are available after current time
- **Modified files**:
  - `client/src/pages/public-booking.tsx`: Added date restriction and time filtering
  - `server/routes.ts`: Added server-side validation for date and time

### Payment Tracking System (December 21, 2025)
- **Added payment status marking for automatic revenue tracking**:
  - New column in "Meus Agendamentos" showing payment status (Pago/Pendente)
  - Dropdown menu option "Marcar como Pago" to mark appointments as paid
  - Color-coded payment status badges: Green for Paid (✓ Pago), Yellow for Pending (⏳ Pendente)
  - When marking as "Pago", the appointment value automatically updates in dashboard
  - Dashboard automatically sums all "Pago" appointments in the monthly revenue calculation
  - Database field: `paymentStatus` (values: 'paid', 'pending')
- **How it works**:
  1. Navigate to "Meus Agendamentos" (My Appointments)
  2. Click the menu (⋮) on any appointment
  3. Select "Marcar como Pago" (Mark as Paid)
  4. The value is immediately added to "Faturamento (Mês)" on the dashboard
- **Modified files**:
  - `client/src/pages/my-appointments.tsx`: Added payment status display and "Mark as Paid" functionality

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: React Query (TanStack Query) for server state, React Context API for local state (services)
- **UI Framework**: Custom component library built on Radix UI primitives
- **Styling**: TailwindCSS with CSS custom properties for theming

**Design System:**
- **Color Scheme**: Dark theme with yellow primary accent (#fff700), dark backgrounds (#171717, #1F1F1F)
- **Typography**: Roboto font family
- **Components**: Comprehensive UI component library (shadcn/ui pattern) located in `client/src/components/ui/`
- **Responsive Design**: Mobile-first approach with breakpoint at 768px

**Key Architectural Decisions:**
- **Component Organization**: Page-based structure with reusable UI components
- **Animation**: Smooth transitions using Tailwind animations and custom CSS
- **Form Handling**: React Hook Form with Zod validation resolvers
- **Data Fetching**: Centralized API layer (`client/src/lib/api.ts`) with React Query hooks

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with TypeScript (ESM modules)
- **Framework**: Express.js for HTTP server
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Express-session with connect-pg-simple for PostgreSQL-backed sessions

**API Design:**
- **Pattern**: RESTful API with JSON responses
- **Structure**: Resource-based endpoints (`/api/services`, `/api/appointments`, etc.)
- **Authentication**: Replit Auth with OAuth 2.0 (Google, GitHub, email, etc.)

**Authentication System:**
- **Provider**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple
- **Login Flow**: OAuth redirect to `/api/login`, callback to `/api/callback`
- **Logout**: `/api/logout` with Replit OIDC end session
- **Protected Routes**: All `/api/*` routes (except auth endpoints) require authentication via `isAuthenticated` middleware
- **Frontend Auth**: `useAuth` hook provides user state, loading state, and logout function
- **Error Handling**: 401 errors redirect to login page, prevents accessing protected pages without authentication

**Data Layer:**
- **ORM**: Drizzle ORM for type-safe database queries
- **Schema Location**: `shared/schema.ts` - shared between client and server
- **Storage Abstraction**: `server/storage.ts` provides an interface for all database operations

**Key Architectural Decisions:**
- **Monolithic Structure**: Single repository with client/server/shared code organization
- **Type Safety**: Shared TypeScript types between frontend and backend via `@shared` namespace
- **Build Process**: Custom build script (`script/build.ts`) bundles server with esbuild and client with Vite
- **Development Mode**: Vite middleware integration for hot module replacement

### Database Schema

**Core Tables:**
- **sessions**: Session storage for Replit Auth (sid, sess, expire)
- **users**: Business owner profiles with Replit Auth user info (id, email, firstName, lastName, profileImageUrl, businessName, phone, location)
- **services**: Service catalog with pricing, duration, and images (stored as base64)
- **appointments**: Booking records with client info, datetime, status, and payment tracking
- **availability**: Weekly schedule configuration (day of week, time ranges)
- **breaks**: Break periods within working hours
- **blockedDates**: Specific dates marked as unavailable
- **clients**: Client contact information and history

**Schema Management:**
- **Migrations**: Drizzle Kit for schema migrations (stored in `migrations/`)
- **Validation**: Zod schemas generated from Drizzle schema for runtime validation

**Key Design Decisions:**
- **UUID Primary Keys**: Using PostgreSQL's `gen_random_uuid()` for all primary keys
- **Cascade Deletes**: Foreign key constraints with cascade deletes for data integrity
- **Soft Deletes**: Not implemented; using status fields for appointment states
- **Denormalization**: Client info duplicated in appointments for historical accuracy

### External Dependencies

**Core Dependencies:**
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **express**: Web server framework
- **pg**: PostgreSQL client driver
- **wouter**: Lightweight routing library
- **zod**: Schema validation library

**UI Component Libraries:**
- **@radix-ui/***: Headless UI components (dialogs, dropdowns, tooltips, etc.)
- **lucide-react**: Icon library
- **recharts**: Charting library for dashboard visualizations
- **embla-carousel-react**: Carousel/slider component

**Development Tools:**
- **vite**: Frontend build tool and dev server
- **tsx**: TypeScript execution engine for development
- **esbuild**: Fast JavaScript/TypeScript bundler for production server
- **drizzle-kit**: Database migration tool

**Replit-Specific Integrations:**
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **@replit/vite-plugin-cartographer**: Development tool integration
- **@replit/vite-plugin-dev-banner**: Development environment banner

**SMS Service:**
- **Twilio**: SMS messaging for appointment confirmations and cancellations
  - Status: Using manual credentials (not Replit integration)
  - Credentials needed: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER

**Database:**
- **PostgreSQL**: Primary database (configured via `DATABASE_URL` environment variable)
- **connect-pg-simple**: PostgreSQL session store for Express sessions

**Styling:**
- **@tailwindcss/vite**: Tailwind CSS integration
- **tailwindcss**: Utility-first CSS framework
- **autoprefixer**: CSS vendor prefixing

**Key Integration Decisions:**
- **Environment-Based Configuration**: Development plugins conditionally loaded based on `NODE_ENV` and `REPL_ID`
- **Meta Image Plugin**: Custom Vite plugin (`vite-plugin-meta-images.ts`) for dynamic OpenGraph image URLs
- **Session Persistence**: PostgreSQL-backed sessions for production reliability
- **Asset Management**: Public assets served from `client/public/`, with special handling for OpenGraph images