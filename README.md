# CaseFlow: Case Scheduling and Management System

A full-stack web application for law enforcement to efficiently manage, schedule, and track criminal cases while allowing citizens to view case progress, verdicts, and documents.

## Features

### Authority/Admin Interface
- Secure authentication with demo admin account
- Add new cases with FIR details and severity scoring
- Dynamic officer assignment using OS scheduling algorithms
- Resource allocation for vehicles and equipment
- Update case sessions with verdicts and remarks
- Dashboard with case statistics and visualizations
- Filter and search cases by priority, severity, and status
- Priority scheduling with aging to prevent case starvation

### Citizen Interface
- Secure registration and login
- File new cases directly from citizen dashboard
- Include complainant details (name, email, phone)
- View personal case details and status
- Track case progress with visual timeline
- Access case updates and session verdicts
- Real-time progress indicators
- View assigned officers and station information
- Receive email notifications for case updates

## OS Concepts Implemented

### 1. Priority Scheduling with Aging
- Each case has a severity score (1-5) representing priority
- Aging factor increases over time to prevent old cases from being neglected
- Computed priority = severity_score + aging_factor
- Aging schedule:
  - 7+ days: +0.5
  - 14+ days: +1.0
  - 30+ days: +2.0
  - 60+ days: +3.0
  - 90+ days: +5.0

### 2. Resource Allocation
- Officers tracked with availability and workload
- Resources (vehicles/equipment) have status management
- Fair allocation prevents double-booking
- Workload balancing for officer assignment

### 3. Paging Simulation
- Cases displayed with pagination (10 per page)
- Efficient handling of large datasets
- Demonstrates OS memory management concepts

## DBMS Concepts

### Database Schema
- **profiles**: User authentication extension
- **officers**: Law enforcement personnel
- **resources**: Vehicles and equipment
- **cases**: Criminal cases with scheduling metadata
- **case_updates**: Session updates and verdicts
- **case_documents**: File attachments (ready for implementation)

### Optimizations
- Indexes on priority, status, and case_id for fast queries
- Foreign key constraints for referential integrity
- Row Level Security (RLS) for data protection
- Computed columns for dynamic priority calculation

### Security
- JWT-based authentication
- Role-based access control (Admin vs Citizen)
- RLS policies ensure data isolation
- Admins see all cases, citizens see only their own

## Tech Stack

- **Frontend**: React 18 + TypeScript + TailwindCSS
- **Backend**: Supabase (PostgreSQL + Authentication)
- **Icons**: Lucide React
- **Build Tool**: Vite

## Demo Accounts

### Admin Account
- Email: `admin@caseflow.in`
- Password: `admin123`
- Can file cases on behalf of citizens using their email
- Receives email notifications when filing cases for citizens

### Citizen Account
- Email: `citizen@example.com`
- Password: `citizen123`
- Can file their own cases with detailed complainant information
- Receives email notifications for all case updates

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Environment variables are already configured in `.env`

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## Usage Guide

### As Admin
1. Login with admin credentials
2. Navigate to Dashboard to view statistics
3. Go to Cases tab to add new cases
4. Option to file cases for specific citizens using their email
4. Assign officers based on workload
5. Update cases with session verdicts
6. Manage officers and resources
7. Email notifications sent automatically for all case activities

### As Citizen
1. Register a new account or login
2. File new cases directly from dashboard
3. Include personal contact information
2. View all your filed cases
3. Click on any case to see details
4. Track progress with visual timeline
5. View session updates and verdicts
7. Receive email notifications for case updates

## Priority Scheduling Algorithm

The system implements a dynamic priority scheduling algorithm:

```
computed_priority = severity_score + aging_factor
```

Where:
- `severity_score`: 1-5 based on crime severity
- `aging_factor`: Increases with case age to prevent starvation

Cases are automatically sorted by computed priority, ensuring:
- High-severity cases get immediate attention
- Old cases don't get forgotten
- Fair resource allocation

## Database Operations

The application performs optimized queries:
- Filtered case retrieval with officer joins
- Indexed searches on priority and status
- Efficient pagination for large datasets
- Real-time updates with Supabase subscriptions

## Future Enhancements

- File upload for case documents and evidence
- ✅ Email notifications for case updates (implemented)
- SMS notifications integration
- Advanced search and filtering
- Data visualization charts
- Export reports as PDF
- Mobile responsive improvements

## License

This is a demonstration project for educational purposes.
