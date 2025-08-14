# University Clearance Management System

A comprehensive web application for managing student clearance and course registration processes at Federal University of Technology, Minna in affiliation with Federal Polytechnic Offa.

## Features

- **Student Portal**: Course registration, clearance submission, and status tracking
- **Staff Dashboard**: Review and approve clearance requests
- **HOD Dashboard**: Manage course registrations and departmental clearances
- **Admin Panel**: System-wide management and oversight

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **Backend**: Supabase (PostgreSQL, Authentication, Storage)
- **Animations**: Framer Motion

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier available at [supabase.com](https://supabase.com))

## Supabase Setup

### 1. Create a Supabase Project

1. Go to [app.supabase.com](https://app.supabase.com)
2. Click "New project"
3. Fill in project details:
   - Name: `university-clearance`
   - Database Password: (save this securely)
   - Region: Choose closest to your location

### 2. Set Up Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Run the schema creation script from `supabase/schema.sql`
3. This creates all necessary tables, relationships, and triggers

### 3. Configure Authentication

#### Enable Email Authentication
1. Go to Authentication → Providers
2. Ensure Email provider is enabled
3. Configure email settings:
   - Enable email confirmations (optional for testing)
   - Set up email templates if needed

#### Create Test Users

**Option 1: Using Supabase Dashboard**
1. Go to Authentication → Users
2. Click "Invite user" and create users with these emails:
   - `student@edu.ng` (Student)
   - `hod@dept.edu` (HOD)
   - `library@staff.edu` (Library Staff)
   - `bursary@staff.edu` (Bursary Staff)
   - `sport@staff.edu` (Sport Staff)

**Option 2: Using the provided script**
1. Install dependencies: `npm install`
2. Set up environment variables (see below)
3. Run: `node scripts/create-test-users.js`

### 4. Set Up Storage

1. Go to Storage in your Supabase dashboard
2. Create a new bucket called `clearance-documents`
3. Set it to public or configure RLS policies as needed

### 5. Environment Variables

1. Copy `env.example` to `.env.local`:
   ```bash
   cp env.example .env.local
   ```

2. Fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_KEY=your-service-role-key  # Only for admin scripts
   ```

   Find these in your Supabase project settings:
   - Go to Settings → API
   - Copy the Project URL and anon/public key
   - Service role key is under "Service role" (keep this secret!)

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - Copy `env.example` to `.env.local`
   - Add your Supabase credentials

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

## Authentication Flow

The application uses Supabase Authentication with role-based access control:

1. **Login Process:**
   - Users select their role type (Student/Staff/HOD/Admin)
   - Enter email and password
   - System validates credentials via Supabase Auth
   - Fetches user profile to verify role matches
   - Redirects to appropriate dashboard

2. **Role Validation:**
   - Each login form validates that the user's role matches the selected type
   - Prevents students from using staff login, etc.
   - Automatic sign-out if role mismatch detected

3. **Protected Routes:**
   - Middleware checks authentication on protected routes
   - Redirects unauthenticated users to login
   - Role-based access control for different dashboards

## Default Test Accounts

For development and testing (with mock data fallback):

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| Student | student@edu.ng | Student123! | /student/dashboard |
| HOD | hod@dept.edu | Hod123! | /hod/dashboard |
| Library Staff | library@staff.edu | Library123! | /staff/dashboard?dept=library |
| Bursary Staff | bursary@staff.edu | Bursary123! | /staff/dashboard?dept=bursary |
| Sport Staff | sport@staff.edu | Sport123! | /staff/dashboard?dept=sport |

## Database Structure

### Core Tables

- **profiles**: User profiles linked to Supabase Auth
- **departments**: Academic departments
- **courses**: Course catalog
- **course_registrations**: Student course registrations
- **clearance_departments**: Clearance checkpoints
- **clearance_submissions**: Student clearance submissions

### Key Relationships

- Profiles are linked to auth.users with CASCADE delete
- Courses belong to departments
- Registrations link students to courses
- Clearance submissions track student progress

## API Functions

### Authentication
- `signInWithPassword`: Authenticate users
- `signOut`: Log out users
- `getSession`: Get current session
- `onAuthStateChange`: Listen for auth changes

### Database Operations
- `getCourses`: Fetch available courses
- `registerCourse`: Register for courses
- `submitClearance`: Submit clearance documents
- `getStudentClearanceStatus`: Check clearance progress
- `approveClearance`: Staff approve clearance
- `rejectClearance`: Staff reject with feedback

### Storage Operations
- `uploadFile`: Upload clearance documents
- `getFileUrl`: Get public URL for documents
- `deleteFile`: Remove documents

## Troubleshooting

### Common Issues

1. **"supabaseUrl is required" error:**
   - Ensure `.env.local` file exists with correct values
   - Restart the development server after adding env variables

2. **Authentication not working:**
   - Check that email provider is enabled in Supabase
   - Verify user exists in both auth.users and profiles tables
   - Check browser console for detailed error messages

3. **Profile not found after login:**
   - Ensure the trigger `handle_new_user` is created
   - Manually insert profile if needed via SQL Editor

4. **CORS errors:**
   - Add your local development URL to Supabase allowed URLs
   - Settings → Authentication → URL Configuration

## Production Deployment

1. **Deploy to Vercel:**
   ```bash
   vercel deploy
   ```

2. **Set production environment variables in Vercel:**
   - Add all variables from `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to production URL

3. **Configure Supabase for production:**
   - Add production URL to allowed URLs
   - Enable RLS policies for security
   - Set up proper email templates

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the MIT License. 