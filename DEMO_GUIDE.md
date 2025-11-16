# CaseFlow Demo Guide

## Quick Start

### Demo Credentials

**Admin Account:**
- Email: `admin@caseflow.in`
- Password: `admin123`

**Citizen Account:**
- Email: `citizen@example.com`
- Password: `citizen123`

## Testing the Application

### 1. Testing Admin Interface

1. **Login as Admin**
   - Use the demo admin credentials
   - Click "Use Demo Admin Account" button for quick fill

2. **Dashboard Overview**
   - View total cases statistics
   - See pending, in-progress, and resolved cases
   - Check high-priority cases
   - Monitor officer workload

3. **Case Management**
   - Click on "Cases" tab
   - Filter cases by status (pending, in-progress, resolved, closed)
   - Click "View" on any case to see full details
   - Test the pagination with 10 cases per page

4. **Adding a New Case**
   - Click "Add New Case" button
   - Fill in case details:
     - Title: Brief case description
     - Description: Full FIR details
     - Severity Score: 1-5 (demonstrates OS priority)
     - Station ID: e.g., PS-001
     - Assign Officer: Select from available officers
   - Submit and verify the case appears in the list

5. **Updating a Case**
   - Click "View" on any case
   - Click "Edit" in Case Management section
   - Change status (pending → in_progress → resolved)
   - Reassign officers
   - Click "Save Changes"

6. **Adding Case Updates**
   - In case details modal, click "Add Update"
   - Enter verdict and remarks
   - Submit to create a new session update

7. **Officer Management**
   - Go to "Officers" tab
   - Click "Add Officer" to create new officers
   - Toggle availability status (green/red indicator)
   - View workload for each officer

8. **Resource Management**
   - Go to "Resources" tab
   - Add new vehicles or equipment
   - Change resource status (available/allocated/maintenance)
   - View which cases resources are assigned to

### 2. Testing Citizen Interface

1. **Login as Citizen**
   - Logout from admin account
   - Login with citizen credentials

2. **File New Case**
   - Click "File New Case" button
   - Fill in complainant details (name, email, phone)
   - Enter case title and detailed description
   - Select severity level and police station
   - Submit the case
   - Verify email notification is logged in console

3. **View Cases**
   - See all cases filed by you
   - Click on any case card to view details
   - Notice the progress bar showing case completion

4. **Case Timeline**
   - View case description and details
   - See assigned officer and station
   - Review case timeline with all updates
   - Each update shows session number, verdict, and remarks

5. **Case Status Tracking**
   - Pending cases show yellow indicator
   - In-progress cases show blue indicator
   - Resolved cases show green indicator
   - Progress percentage updates automatically

6. **Email Notifications**
   - Check browser console for email notification logs
   - Notifications sent for: case creation, status updates, session updates
   - Contains case details and update information

### 3. Testing OS Concepts

**Priority Scheduling with Aging:**
- Create multiple cases with different severity scores
- Observe how cases are sorted by computed_priority
- Older cases automatically get higher priority
- The edge function `update-case-priorities` runs to update aging factors

**Resource Allocation:**
- Assign officers to cases
- Notice workload increases
- Try assigning resources to cases
- Verify no double-booking occurs

**Paging:**
- Add more than 10 cases
- Test pagination controls
- Observe efficient page loading

### 4. Testing DBMS Features

**Relational Integrity:**
- Try deleting an officer assigned to cases (should handle gracefully)
- Notice foreign key relationships in action

**Indexing Performance:**
- Filter cases by status
- Sort by priority
- Observe fast query responses

**Row Level Security:**
- Login as citizen
- Verify you only see your own cases
- Login as admin
- Verify you see all cases

### 5. Testing Authentication

**Sign Up New User:**
1. Click "Don't have an account? Sign up"
2. Fill in details
3. Choose role (Citizen/Admin)
4. Create account
5. Verify automatic redirect to login

**Session Management:**
- Login and stay logged in
- Refresh page (should remain logged in)
- Logout and verify redirect to login

## Sample Test Scenarios

### Scenario 1: Complete Case Lifecycle
1. Login as admin
2. Create a new theft case (severity 2)
3. Option: File for specific citizen using email
3. Assign an officer
4. Add initial investigation update
5. Verify email notification sent
5. Change status to in_progress
6. Add second update with progress
7. Change status to resolved
8. Login as citizen
9. Verify case shows as resolved with all updates
10. Check email notifications received

### Scenario 2: Priority Scheduling
1. Create 3 cases:
   - Case A: Severity 5 (Critical - Murder)
   - Case B: Severity 3 (Medium - Assault)
   - Case C: Severity 2 (Low - Theft)
2. All should be sorted: A → B → C
3. Wait or manually update aging_factor for Case C
4. Observe Case C priority increase over time

### Scenario 3: Resource Allocation
1. Add 3 officers with different workloads
2. Create new case
3. Assign to officer with lowest workload
4. Verify workload increases
5. Create another case
6. Observe system suggests least busy officer

### Scenario 4: Multi-User Access
1. Open two browser windows
2. Login as admin in one
3. Login as citizen in other
4. Admin creates case for citizen
5. Citizen refreshes and sees new case
6. Admin adds update
7. Citizen views update in real-time

### Scenario 5: Citizen Self-Service
1. Login as citizen
2. Click "File New Case"
3. Fill complainant information
4. Submit case with detailed description
5. Verify case appears in citizen dashboard
6. Login as admin
7. Verify case appears in admin case list
8. Add updates and verify email notifications

## Pre-loaded Demo Data

The system comes with:
- **2 User Accounts** (1 admin, 1 citizen)
- **5 Officers** at different stations
- **6 Resources** (vehicles and equipment)
- **5 Sample Cases** with varying priorities
- **6 Case Updates** showing case progression

## Key Features to Demonstrate

1. **Dashboard Statistics** - Real-time case counts
2. **Citizen Case Filing** - Self-service case submission
2. **Priority Scheduling** - Cases sorted by priority + aging
3. **Officer Workload** - Balanced assignment
4. **Case Timeline** - Visual progress tracking
5. **Role-Based Access** - Admin vs Citizen views
6. **Email Notifications** - Automated case updates
6. **Responsive Design** - Works on all screen sizes
7. **Search & Filter** - Find cases quickly
8. **Pagination** - Handle large datasets

## Troubleshooting

**Can't Login:**
- Verify you're using correct credentials
- Check internet connection
- Try the demo admin button

**Cases Not Showing:**
- Ensure you're logged in
- Citizens only see their own cases
- Admins see all cases

**Updates Not Appearing:**
- Refresh the page
- Check case details modal
- Verify update was saved
- Check browser console for email notification logs

## Technical Notes

- Authentication uses Supabase Auth (JWT-based)
- All data stored in PostgreSQL
- RLS policies ensure data security
- Email notifications via edge functions (logged to console in demo)
- Edge function handles priority aging
- Real-time subscriptions possible (not yet implemented)

## Next Steps for Enhancement

1. Add file upload functionality
2. ✅ Implement email notifications (completed)
3. Integrate with real email service (SendGrid, Resend)
3. Add SMS alerts
4. Create mobile app
5. Add advanced analytics
6. Implement search
7. Export reports as PDF
