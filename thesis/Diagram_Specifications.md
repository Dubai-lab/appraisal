# DIAGRAM SPECIFICATIONS FOR DRAWING

## Diagram 1: Functional Block Diagram

### Purpose
Show the major functional components of the system and how they interact.

### Components to Include

**User Management Block:**
- Authentication (Login, Password Reset, OTP)
- User Registration & Approval
- Role Assignment

**Appraisal Management Block:**
- Cycle Management (Create, Activate, Configure, Close)
- Objective Management (Personal & Department Goals)
- KPI Tracking

**Review Management Block:**
- Self-Review Processing
- Manager Review Processing
- Dean Review & Consistency Checking
- Peer Reviews

**Appeal & HR Block:**
- Appeal Management (Multi-stage workflow)
- HR Action Processing (Promote, PIP, Transfer, Dismiss)

**Support Services:**
- Notifications & Alerts
- Audit Logging
- Reporting & Analytics
- File Management

**Data Management:**
- Database (PostgreSQL)
- Cache Layer

### DataFlows to Show
- User input → Authentication → System Access
- Cycle creation → Objective submission → Reviews → Appeal (if needed) → HR Actions
- All modules → Notifications
- All modules → Audit Logs
- Cycle data → Reporting

### Notes
- Show clear separation between user management, core appraisal logic, and support services
- Indicate that reviews flow through consistency checking (dean layer)

---

## Diagram 2: Context Diagram (System Boundary)

### Purpose
Show the system boundary and external entities that interact with the appraisal system.

### External Actors to Include
1. **Employee** (Academic Staff) - Submits reviews, goals, appeals
2. **HOD** (Head of Department) - Reviews employees, manages objectives, handles appeals
3. **Dean** - Reviews for consistency, overrides recommendations, decides appeals
4. **HR Staff** - Creates cycles, manages employees, approves HR actions
5. **Admin** - System configuration, user management, audit access
6. **Vice Chancellor** - Monitoring, team oversight, reviews

### External Systems to Include
1. **Email Service** - Sends notifications, reminders, decisions
2. **File Storage** - Stores attachments and evidence documents
3. **Logging Service** - External audit trail (if applicable)

### Data Flows (High Level)
- Employees → System: Self-reviews, objectives, appeals
- Managers → System: Manager reviews, feedback
- Deans → System: Consistency checks, decisions
- HR → System: Cycle management, employee data
- Admin → System: Settings, configuration
- System → Email: Notifications, reminders
- System → File Storage: Document storage
- System → Logging: Audit events

### Notes
- This is black-box view (internal details hidden)
- Shows system as single entity
- Focus on user roles and external data exchanges

---

## Diagram 3: DFD Level 0 (System Context)

### Purpose
High-level overview of major processes and data stores.

### Processes to Show (Numbered)
- 0.1: Appraisal System (main process)

### External Entities
- Employees, Managers, Deans, HR, Admin, Vice Chancellor

### Data Stores
- Users Database
- Appraisal Database
- Audit Logs Database

### Major Data Flows
1. **From Employees**: Employee data, self-reviews, objectives, appeals
2. **From Managers**: Manager reviews, feedback, ratings, recommendations
3. **From Deans**: Consistency checks, overrides, appeal decisions
4. **From HR**: Cycle management, employee registration, approvals
5. **From Admin**: System settings, user management, cycle closure
6. **From Vice Chancellor**: Monitoring requests, team oversight

### System Outputs
1. **To Employees**: Notifications, reviews, decisions, appeals outcome
2. **To Managers**: Review lists, analytics, dean feedback
3. **To Deans**: Appraisals for review, appeal requests, recommendations
4. **To HR**: Approvals to process, reports, actions needed
5. **To Admin**: Audit logs, system status, usage statistics
6. **To Vice Chancellor**: Reports, monitoring data, team analytics

### Data Storage
- All appraisal data, user data, review data, audit trails stored in database

---

## Diagram 4: DFD Level 1 (Detailed Processes)

### Purpose
Break down Level 0 into detailed processes and their interactions.

### Processes to Include

**1.0 Authentication & User Management**
- 1.1: User Login/Password Reset
- 1.2: User Registration (HR creates)
- 1.3: User Approval (Admin approves)
- Input: Email, password, user details
- Output: JWT token, user credentials
- Data Store: Users table

**2.0 Appraisal Cycle Management**
- 2.1: Create Cycle (HR)
- 2.2: Configure Parameters (deadlines, weights, departments)
- 2.3: Activate Cycle (publish to participants)
- 2.4: Close Cycle (finalize and archive)
- Input: Cycle details from HR
- Output: Cycle status, notifications
- Data Store: Appraisal Cycles table

**3.0 Objective Management**
- 3.1: Create Objectives (Employee personal, HOD department)
- 3.2: Review Objectives (HR/Dean reviews)
- 3.3: Approve Objectives (mark immutable)
- 3.4: Link KPIs (add performance indicators)
- Input: Objective details, KPI targets
- Output: Approved objectives, notification
- Data Store: Objectives, KPIs tables

**4.0 Review Management**
- 4.1: Self-Review Submission (Employee)
  - Input: Narrative, achievements, challenges, training needs, evidence IDs
  - Output: Submission confirmation
  - Data Store: Self-Reviews table

- 4.2: Manager Review (HOD/Manager)
  - Input: Rating (1-5), recommendation, comments
  - Output: Review submitted
  - Data Store: Manager-Reviews table

- 4.3: Dean Consistency Review
  - Input: All manager reviews from department
  - Output: Consistency feedback, override (if needed)
  - Data Store: Dean-Reviews table

- 4.4: HOD Agreement Phase
  - Input: Dean feedback
  - Output: Agreement or disagreement documented
  - Data Store: Manager-Reviews (updated)

**5.0 Mid-Cycle Check-in**
- 5.1: Schedule Check-in (HOD)
- 5.2: Conduct Check-in (Progress discussion)
- 5.3: Document Feedback (Form responses)
- Data Store: Mid-Cycle-Checkins table

**6.0 Appeal Processing**
- 6.1: Submit Appeal (Employee)
  - Input: Appeal statement, justification
  - Status: pending-hod-feedback
  - Data Store: Appeals table

- 6.2: HOD Feedback on Appeal
  - Input: HOD feedback
  - Status: pending-dean-decision
  - Output: Feedback recorded

- 6.3: Dean Decision on Appeal
  - Input: Can modify rating, recommendation
  - Status: pending-hod-agreement
  - Output: Dean decision

- 6.4: HOD Agreement on Appeal Decision
  - Input: Agreement or disagreement
  - Status: finalized
  - Output: Final decision documented

**7.0 HR Action Processing**
- 7.1: Identify Action Needed (from final recommendation)
  - Actions: promote, PIP, transfer, dismiss
  - Data Store: Approvals table

- 7.2: Submit to HR Manager for Approval
  - Input: Action request
  - Status: pending

- 7.3: HR Manager Approval/Rejection
  - Input: Approve or reject with notes
  - Output: Action status updated
  - Status: approved or rejected

- 7.4: Execute Action (if approved)
  - Output: Update user record, notify employee

**8.0 Reporting & Analytics**
- 8.1: Generate Cycle Reports (HR, Dean, Admin)
- 8.2: Department Analytics (HOD)
- 8.3: System Analytics (Admin)
- 8.4: Performance Statistics
- Input: Cycle ID, date range, filters
- Output: Reports, charts, statistics
- Data Source: All review, appeal, objective data

**9.0 Audit & Notifications**
- 9.1: Log All Actions (User, action, timestamp, details, IP)
  - Data Store: Audit-Logs table

- 9.2: Send Notifications
  - Events: Cycle activated, review due, deadline approaching, decision made
  - Output: Email, in-app notification
  - Output Store: Notifications table

### Cross-Cutting Data Flows
- All processes → Audit Logging
- All completion events → Notifications
- All User inputs → Authentication check

---

## Diagram 5: Entity-Relationship Diagram (ERD)

### Purpose
Show all database tables, columns, and relationships.

### Entities to Include (21 tables)

**Core User Management:**
1. users (id, email, passwordHash, firstName, lastName, role_id, isActive, isDean, isHod, lastLoginAt)
2. roles (id, name [admin, hr, dean, hod, vice-chancellor, employee], description)
3. employees (id, employeeCode, firstName, lastName, email, jobTitle, approvalStatus, dept_id, user_id)

**Organization:**
4. departments (id, name, code, faculty_id)
5. faculties (id, name, code, dean_id)
6. department_hods (dept_id, user_id) - Junction table, Many-to-Many

**Appraisal Cycles:**
7. appraisal_cycles (id, name, startDate, endDate, status, selfReviewDeadline, managerReviewDeadline, appealDeadline, weights)
8. appraisal_cycle_departments - Junction table
9. appraisal_cycle_faculties - Junction table

**Objectives & KPIs:**
10. objectives (id, cycle_id, employee_id, dept_id, title, description, category, objectiveType, weight, status, approvalStatus, isLocked)
11. kpis (id, objective_id, title, kpiType, targetValue, weight, progress)

**Reviews:**
12. self_reviews (id, cycle_id, employee_id, narrative, achievements, challenges, trainingRequests, evidenceIds, status)
13. manager_reviews (id, selfReview_id, employee_id, manager_id, rating, recommendation, comments, deanComments, deanOverride, hodAgreedWithDean)
14. dean_reviews (id, managerReview_id, submittedBy_id, consistencyCheck, recommendationOverride, status)
15. peer_reviews (id, objective_id, reviewer_id, rating, isAnonymous)

**Appeals & Approvals:**
16. appeals (id, managerReview_id, cycle_id, submittedBy_id, statement, status, hodFeedback, deanDecision, newRating, newRecommendation)
17. approvals (id, managerReview_id, actionType, status, approvalNotes, approvedBy_id)

**Support:**
18. mid_cycle_checkins (id, employee_id, cycle_id, hod_id, progress, hodFeedback, status)
19. form_templates (id, cycle_id, name, questions [JSONB])
20. attachments (id, ownerType, ownerId, fileName, fileUrl, uploadedBy_id, verifiedByAdmin)
21. notifications (id, user_id, type, title, message, payload [JSONB], isRead)
22. audit_logs (id, actor_id, action, resource, resourceId, details [JSONB], createdAt)

### Key Relationships to Show
- Users → Employees (OneToOne)
- Roles → Users (OneToMany)
- Departments ← → Users (Many-to-Many via department_hods)
- Faculties → Departments (OneToMany)
- AppraisalCycle ← → Departments/Faculties (Many-to-Many)
- AppraisalCycle → Objectives (OneToMany, CASCADE)
- Objectives → KPIs (OneToMany)
- SelfReviews → ManagerReviews → DeanReviews (OneToOne chain)
- ManagerReviews → Appeals (OneToMany)
- ManagerReviews → Approvals (OneToOne)

### Constraints to Show
- PRIMARY KEYS
- FOREIGN KEYS with cascade rules
- UNIQUE constraints (email, employee code, department name, etc.)
- NOT NULL constraints on critical fields

---

## Diagram 6: Physical Data Model (PDM)

### Purpose
Show how the logical ERD is implemented in PostgreSQL with actual data types, constraints, and physical properties.

### For Each Table, Show:
- **Table Name** (exact SQL name)
- **Columns** with exact PostgreSQL data types:
  - UUIDs for primary keys
  - VARCHAR(n) for strings
  - TEXT for large text
  - INTEGER for ratings, progress (0-100)
  - NUMERIC for weights, salary
  - DATE for dates
  - TIMESTAMP WITH TIME ZONE for audit timestamps
  - BOOLEAN for flags
  - JSONB for flexible structures (form responses, weights, settings)
  - UUID[] for arrays of references

- **Constraints**:
  - PRIMARY KEY
  - FOREIGN KEY with ON DELETE behavior
  - UNIQUE constraints
  - CHECK constraints (e.g., rating >= 1 AND rating <= 5)
  - NOT NULL
  - DEFAULT values

- **Indices**:
  - Show which columns are indexed for query performance
  - Examples: email, role_id, cycle_id, employee_id, status columns

### Key Physical Details
- All tables use UUID (NOT BIGINT or SERIAL)
- All timestamps are TIMESTAMP WITH TIME ZONE (UTC)
- Status fields use VARCHAR with CHECK constraints
- User-modifiable fields have created_at and updated_at
- Enums as VARCHAR with constraints (not SQL ENUM type)
- JSONB for semi-structured data (weights, form responses, audit details)
- Foreign key cascading on deletion where appropriate

### Example Format

**users Table:**
```
Column          | Data Type              | Constraints
---|---|---
id              | UUID                   | PRIMARY KEY
email           | VARCHAR(255)           | UNIQUE, NOT NULL
passwordHash    | VARCHAR(255)           | NOT NULL
firstName       | VARCHAR(100)           | NOT NULL
lastName        | VARCHAR(100)           |
role_id         | UUID                   | FK(roles.id), NOT NULL
isActive        | BOOLEAN                | DEFAULT true
isDean          | BOOLEAN                | DEFAULT false
isHod           | BOOLEAN                | DEFAULT false
lastLoginAt     | TIMESTAMP WITH TIME ZONE |
createdAt       | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP
updatedAt       | TIMESTAMP WITH TIME ZONE | DEFAULT CURRENT_TIMESTAMP

Indices:
- email (UNIQUE)
- role_id
- isActive
- createdAt
```

---

## Summary of Diagrams

| # | Name | Type | Purpose |
|---|------|------|---------|
| 1 | Functional Block Diagram | System/Component | Show major system blocks and their interactions |
| 2 | Context Diagram | System Boundary | Show system boundary and external entities |
| 3 | DFD Level 0 | Data Flow | High-level system processes and data stores |
| 4 | DFD Level 1 | Data Flow | Detailed processes and data flows |
| 5 | Entity-Relationship Diagram (ERD) | Database | Show all entities, attributes, and relationships |
| 6 | Physical Data Model (PDM) | Database | Show actual SQL implementation details |

**Drawing Tools:**
- PlantUML (.puml files) - Use online editor or VS Code extension
- Draw.io - Web-based diagramming
- Lucidchart - Professional UML tool

**File Naming for Drawings:**
1. Functional_Block_Diagram.png
2. Context_Diagram.png
3. DFD_Level_0.png
4. DFD_Level_1.png
5. ERD_Diagram.png (or you may have this already)
6. Physical_Data_Model.png

---

## Notes for Diagram Drawing

- Ensure consistency in notation (Chen's notation, UML, Gane-Sarson for DFDs)
- Use clear labeling
- Show cardinality/multiplicity on all relationships
- Use colors to distinguish different component types
- Add legends where needed
- Ensure diagrams are legible when printed at A4 size
- Reference these diagrams in Chapter 4 text with figure numbers and captions
