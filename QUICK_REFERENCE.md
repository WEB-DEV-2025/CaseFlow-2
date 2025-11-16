# CaseFlow Quick Reference Card

## 🚀 Quick Start

```bash
# Install dependencies (if needed)
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔑 Demo Credentials

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@caseflow.in      | admin123   |
| Citizen | citizen@example.com    | citizen123 |

## 📊 Key Features at a Glance

### Admin Can:
- ✅ View all cases across system
- ✅ Create and update cases
- ✅ Assign officers to cases
- ✅ Add case session updates
- ✅ Manage officers and resources
- ✅ View dashboard statistics

### Citizen Can:
- ✅ View their own cases only
- ✅ Track case progress
- ✅ See assigned officers
- ✅ Access case timeline
- ✅ View session updates

## 🎯 Priority Levels

| Score | Severity | Examples |
|-------|----------|----------|
| 5     | Critical | Murder, Terrorism |
| 4     | High     | Robbery, Kidnapping |
| 3     | Medium   | Assault, Burglary |
| 2     | Low      | Theft, Vandalism |
| 1     | Minor    | Petty theft, Noise complaint |

## 🔄 Case Status Flow

```
Pending → In Progress → Resolved → Closed
```

## 📈 Aging Factor Table

| Case Age  | Aging Bonus | Example Priority |
|-----------|-------------|------------------|
| 0-7 days  | +0.0        | Severity only    |
| 7-14 days | +0.5        | 3 → 3.5         |
| 14-30 days| +1.0        | 3 → 4.0         |
| 30-60 days| +2.0        | 3 → 5.0         |
| 60-90 days| +3.0        | 3 → 6.0         |
| 90+ days  | +5.0        | 3 → 8.0         |

## 💾 Database Tables

| Table         | Purpose                    |
|---------------|----------------------------|
| profiles      | User accounts and roles    |
| officers      | Law enforcement personnel  |
| resources     | Vehicles and equipment     |
| cases         | Criminal case records      |
| case_updates  | Session updates/verdicts   |
| case_documents| File attachments (ready)   |

## 🎨 Color Coding

### Case Priority
- 🔴 Red: Priority ≥ 9 (Critical)
- 🟠 Orange: Priority 7-8.9 (High)
- 🟡 Yellow: Priority 5-6.9 (Medium)
- 🔵 Blue: Priority < 5 (Low)

### Case Status
- 🟡 Yellow: Pending
- 🔵 Blue: In Progress
- 🟢 Green: Resolved
- ⚪ Gray: Closed

### Resource Status
- 🟢 Green: Available
- 🔵 Blue: Allocated
- 🟠 Orange: Maintenance

## 🔧 Common Operations

### Add New Case
1. Admin Dashboard → Cases tab
2. Click "Add New Case"
3. Fill case details
4. Assign officer (optional)
5. Submit

### Update Case Status
1. Click "View" on any case
2. Click "Edit" in Case Management
3. Change status
4. Reassign officer if needed
5. Save Changes

### Add Case Update
1. View case details
2. Click "Add Update"
3. Enter verdict and remarks
4. Submit

### Add Officer
1. Officers tab
2. Click "Add Officer"
3. Fill name, rank, station
4. Submit

### Add Resource
1. Resources tab
2. Click "Add Resource"
3. Enter name and type
4. Submit

## 📱 Page Navigation

### Admin Interface
```
Dashboard (Overview)
├── Statistics
├── Top Priority Cases
└── Officer Workload

Cases Tab
├── Filter by status
├── Paginated list (10/page)
└── Case details modal

Officers Tab
├── Officer cards
├── Availability toggle
└── Add new officer

Resources Tab
├── Resource cards
├── Status management
└── Add new resource
```

### Citizen Interface
```
My Cases
├── Case list (left panel)
└── Case details (right panel)
    ├── Description
    ├── Status & Progress
    └── Timeline with updates
```

## 🔐 Security Notes

- All passwords hashed with bcrypt
- JWT tokens for authentication
- RLS policies enforce data isolation
- Admins see all, citizens see own
- Foreign key constraints prevent orphans
- Parameterized queries prevent SQL injection

## 📊 Performance Tips

- Cases auto-sorted by priority
- Indexes speed up common queries
- Pagination keeps UI responsive
- Only load visible data
- Joins optimized at database level

## 🐛 Troubleshooting

**Login fails:**
- Check credentials
- Try demo admin button
- Clear browser cache

**Cases not loading:**
- Check internet connection
- Verify logged in
- Refresh page

**Updates not appearing:**
- Refresh page
- Check case details modal
- Verify save succeeded

## 📚 Documentation Files

| File | Content |
|------|---------|
| README.md | Project overview |
| DEMO_GUIDE.md | Testing instructions |
| TECHNICAL_CONCEPTS.md | OS/DBMS concepts |
| PROJECT_SUMMARY.md | Complete summary |
| QUICK_REFERENCE.md | This file |

## 🎓 Concepts Demonstrated

### Operating Systems
- ✅ Priority Scheduling
- ✅ Aging Algorithm
- ✅ Resource Allocation
- ✅ Paging Simulation

### Database Management
- ✅ Relational Schema
- ✅ Query Optimization
- ✅ Indexing
- ✅ Row-Level Security
- ✅ ACID Transactions

## 📞 API Endpoints (Edge Functions)

### update-case-priorities
```
URL: /functions/v1/update-case-priorities
Method: POST
Purpose: Update aging factors for all pending cases
Auth: None required (cron job)
```

## 🎯 Testing Checklist

- [ ] Login as admin
- [ ] View dashboard statistics
- [ ] Create new case
- [ ] Assign officer
- [ ] Add case update
- [ ] Change case status
- [ ] Add new officer
- [ ] Add new resource
- [ ] Logout
- [ ] Login as citizen
- [ ] View own cases
- [ ] Check case timeline
- [ ] View case updates
- [ ] Logout

## 💡 Pro Tips

1. Use demo admin button for quick login
2. Sort cases by priority to see scheduling
3. Check aging factor on old cases
4. Notice officer workload updates automatically
5. Use pagination for large case lists
6. Filter by status for focused view
7. Timeline shows complete case history

---

**Last Updated**: 2025-10-12
**Version**: 1.0.0
