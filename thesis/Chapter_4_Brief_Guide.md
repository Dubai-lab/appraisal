# CHAPTER 4: DESIGN & IMPLEMENTATION - BRIEF GUIDE

## Overview

This brief guide outlines key sections and points to cover when writing Chapter 4 based on the actual system implementation.

---

## 4.1 SYSTEM ARCHITECTURE OVERVIEW

**What to write:**
- The system follows a **3-tier client-server architecture**
- Frontend: React 19 SPA with TypeScript and Vite
- Backend: NestJS REST API with TypeORM ORM
- Database: PostgreSQL 15+
- Authentication: JWT with RS256 algorithm

**Key points to mention:**
- Stateless backend design (scalable)
- ORM for database abstraction
- Modular NestJS structure for maintainability
- React Context API for state management

---

## 4.2 TECHNOLOGY STACK

**Frontend:**
- React 19 (UI framework)
- TypeScript (type safety)
- Vite (build tool)
- Axios (HTTP client with JWT interceptors)
- React Query (server state management)
- React Hook Form + Zod (form validation)
- React Router v7 (routing with role-based protection)
- CSS Modules (component styling)
- i18n (4 languages: English, Kinyarwanda, French, Swahili)

**Backend:**
- NestJS 10 (framework)
- TypeScript (type safety)
- TypeORM (ORM)
- PostgreSQL 15+ (database)
- JWT (authentication)
- Bcrypt (password hashing)
- Nodemailer (email notifications)
- Multer (file uploads)

---

## 4.3 SYSTEM MODULES & RESPONSIBILITIES

**Write about these 20 core modules:**

1. **Auth Module** - User login, OTP-based password reset, JWT token management
2. **Users Module** - User CRUD, role assignment, profile management
3. **Roles Module** - System roles: Admin, HR, Dean, HOD, Vice Chancellor, Employee
4. **Employees Module** - Employee registration, approval workflow (HR creates → Admin approves)
5. **Departments Module** - Department management, HOD assignments (Many-to-Many), faculty relationships
6. **Faculties Module** - Faculty hierarchy, dean assignments
7. **AppraisalCycles Module** - Create cycles, set deadlines, assign to departments/faculties, manage cycle statuses (draft → active → closed)
8. **Objectives Module** - Two types: department (HOD-created) and personal (employee-created), approval workflow, KPI linking, objective locking after approval
9. **KPIs Module** - Key performance indicators linked to objectives, multiple KPI types
10. **Reviews Module** - Self-reviews, manager reviews, peer reviews, dean reviews with consistency checking
11. **Appeals Module** - Employee appeal submission with 4-stage workflow:
    - Stage 1: HOD provides feedback
    - Stage 2: Dean makes decision (can override rating)
    - Stage 3: HOD agrees/disagrees with dean
    - Stage 4: Finalized
12. **Approvals Module** - HR action approvals: promote, PIP (Performance Improvement Plan), dismiss, transfer
13. **Checkins Module** - Mid-cycle feedback sessions between HOD and employee
14. **Notifications Module** - Event-driven notifications for cycle events, reminders, decisions
15. **Audit Module** - Activity logging for compliance and tracking
16. **Attachments Module** - File upload management with admin verification
17. **FormTemplates Module** - Custom form templates per cycle for flexible data collection
18. **Admin Module** - System administration: setup users, manage settings
19. **HR Module** - Employee creation, document uploads, department assignments
20. **Manager Module** - Vice Chancellor workflows and monitoring

---

## 4.4 DATABASE DESIGN

**Key design principles:**

1. **Normalization** - Follows 3rd Normal Form (3NF) to eliminate redundancy
2. **Relationships** - Proper use of primary keys, foreign keys, and junction tables
3. **Data Integrity** - CHECK constraints, UNIQUE constraints, NOT NULL constraints
4. **Scalability** - UUID primary keys (better for distributed systems), TIMESTAMP columns with UTC timezone
5. **Flexibility** - JSONB columns for semi-structured data (form responses, settings)
6. **Performance** - Strategic indexing on frequently queried columns

**Important entities to explain:**

- **Users** - Single user record with role and optional employee link
- **Employees** - Separate employee records (created by HR, approved by Admin), links to User after approval
- **Departments** - Many-to-Many with HODs via junction table, linked to Faculty
- **AppraisalCycle** - Period for appraisals, Many-to-Many with departments and faculties
- **Objectives** - Can be department-wide or personal, linked to cycle and employee
- **SelfReview** - Employee's self-assessment, can link multiple objectives
- **ManagerReview** - HOD's assessment of self-review with rating and recommendation
- **DeanReview** - Dean's consistency check with possible override capability
- **Appeal** - 4-stage workflow for challenging reviews
- **Approval** - HR action triggered by manager review recommendations

**Mention junction tables:**
- `department_hods` - Multiple HODs can manage one department
- `appraisal_cycle_departments` - Multiple departments can participate in one cycle
- `appraisal_cycle_faculties` - Multiple faculties can participate in one cycle

---

## 4.5 USER ROLES & ACCESS CONTROL

**Six system roles with escalating privileges:**

1. **Employee** (Academic Staff)
   - Can submit self-reviews
   - Can create personal objectives
   - Can view manager reviews
   - Can submit appeals
   - Can participate in mid-cycle checkins

2. **HOD** (Head of Department)
   - All employee permissions
   - Can create department objectives
   - Can submit manager reviews
   - Can approve objectives
   - Can manage team members
   - Can handle appeals (provide HOD feedback)
   - Can view departmental analytics

3. **Dean**
   - Can review manager appraisals for consistency
   - Can override recommendations
   - Can make decisions on appeals
   - Can view cross-departmental reports
   - Can flag reviews for HR actions

4. **Vice Chancellor** (Manager)
   - Can submit manager reviews (if assigned)
   - Can monitor team performance
   - Can view appraisals
   - Can approve HR actions

5. **HR**
   - Can create employees
   - Can manage appraisal cycles
   - Can configure system settings
   - Can upload employee documents
   - Can approve HR actions (promote, PIP, transfer, dismiss)
   - Can generate reports

6. **Admin**
   - Full system access
   - Can create users of all types
   - Can manage system settings
   - Can view audit logs
   - Can close cycles

**Access implementation:** Role-based route protection via `PrivateRoute` and `RoleRoute` components

---

## 4.6 CORE WORKFLOWS

### Appraisal Cycle Workflow

1. **Planning Phase**
   - HR creates appraisal cycle (draft)
   - HR configures parameters: deadlines, weights, participating departments

2. **Activation Phase**
   - HR activates cycle (active status)
   - Notifications sent to all participants

3. **Objective Setting Phase**
   - Employees create personal objectives
   - HODs create department objectives
   - HR/Dean reviews and approves objectives
   - Objectives locked after approval (immutable)

4. **Self-Assessment Phase**
   - Employees submit self-reviews with narrative, achievements, challenges, training needs
   - Can attach evidence documents
   - Status transitions: draft → submitted

5. **Manager Review Phase**
   - HODs submit reviews: rating (1-5), recommendation (promote/retain/train/PIP/dismiss), comments
   - Reviews sent to Dean for consistency checking

6. **Dean Review Phase** (Consistency Checking)
   - Dean reviews all appraisals for:
     - Fair rating distribution across department
     - Consistent recommendation standards
   - Can override recommendations with justification
   - Can flag for appeal or HR action

7. **HOD Agreement Phase**
   - HOD reviews dean's feedback
   - HOD can agree or disagree with dean's decision (documented)

8. **Mid-Cycle Check-in** (Optional, occurs during cycle)
   - HOD and employee discuss progress
   - Forms for structured feedback
   - Adjustments documented

9. **Appeal Phase** (If employee appeals)
   - Employee submits appeal statement (if within deadline or after deadline marked late)
   - HOD provides feedback
   - Dean makes appeal decision (can modify rating)
   - HOD agrees/disagrees with appeal outcome
   - Appeal finalized

10. **HR Action Phase**
    - Based on final recommendation, HR actions triggered:
      - Promotion (increase salary, status change)
      - PIP (Performance Improvement Plan - 3-6 month plan)
      - Transfer (to different department)
      - Dismissal (with justification)
    - HR manager approves/rejects action

11. **Closure Phase**
    - Cycle marked as completed
    - Reports generated
    - Data archived
    - Cycle status changes to closed

### Data Flow Key Points
- Multiple feedback loops: self → manager → dean → HOD agreement
- Multi-stage appeal process with decision documentation
- Form templates allow flexible data collection per cycle
- Audit logs track all changes for compliance

---

## 4.7 SECURITY IMPLEMENTATION

**Authentication:**
- JWT tokens with RS256 algorithm
- Token refresh mechanism
- Password reset via OTP (one-time password)
- Default password enforcement (must change on first login)

**Authorization:**
- Role-Based Access Control (RBAC) with 6 roles
- Decorator-based route protection (@Roles, @Auth)
- Frontend route guards (PrivateRoute, RoleRoute)

**Data Protection:**
- Passwords hashed with Bcrypt (12 salt rounds)
- HTTPS/TLS for data in transit (configurable)
- Sensitive data indexed properly (email, employee code)

**Audit & Compliance:**
- Complete audit logging of all actions (CREATE, UPDATE, DELETE, LOGIN)
- IP address tracking for security events
- User identification on all modifications
- Timestamps for all records (UTC timezone)

**File Security:**
- File uploads managed via Multer
- Admin verification of attachments before use
- Content type validation

---

## 4.8 FRONTEND ARCHITECTURE

**Page Organization:**
- Authentication pages: login, forgot password, reset password
- Dashboard pages per role: admin, HR, HOD, Dean, Employee, Vice Chancellor
- Feature pages: cycles, objectives, reviews, appeals, etc.

**State Management:**
- React Context API for global state (auth, notifications, filters, i18n)
- React Query for server state management
- Local storage for user preferences and language selection

**Form Handling:**
- React Hook Form for form state
- Zod for schema validation
- Custom validation rules per form type
- Real-time error display

**API Integration:**
- Axios HTTP client with JWT interceptor
- Automatic token injection in headers
- Error handling with user-friendly messages
- Loading states for async operations

**User Experience:**
- Toast notifications for feedback
- Form validations before submission
- Pagination for large data sets
- Language switching (4 languages supported)
- Responsive design

---

## 4.9 IMPLEMENTATION METHODOLOGY

### Development Approach
- Iterative development with feature-based modules
- Backend-first API design, then frontend consumption
- Test-driven development for critical paths

### Quality Assurance
- Unit tests for services and utilities
- Integration tests for API endpoints
- E2E tests for critical workflows
- Manual testing across roles

### Database Migrations
- TypeORM migration system for schema versioning
- Version control for all schema changes
- Safe rollback mechanisms

### Deployment
- Containerized deployment (Docker)
- Environment-specific configurations
- Database backup strategies
- Monitoring and logging in production

---

## 4.10 KEY IMPLEMENTATION CONSIDERATIONS

**Performance:**
- Database indexing on frequently queried columns
- Pagination for large datasets
- Query optimization with eager loading
- Cache layer for repeated queries

**Scalability:**
- Stateless backend services
- Horizontal scaling capability
- Load balancing ready
- Database read replicas support

**Maintainability:**
- Modular NestJS architecture
- TypeScript for type safety
- Clear separation of concerns
- Comprehensive error handling

**Extensibility:**
- JSONB columns for adding fields without schema changes
- Form templates for flexible data collection
- Notification system for new event types
- Role system for new user types

---

## Summary

This chapter should describe a well-architected system with:
- Clear separation between 6 user roles
- Multi-stage review and appeal processes
- Flexible objective setting and KPI tracking
- Comprehensive audit and compliance features
- Scalable and maintainable codebase

The system serves the core function: **managing performance appraisals** with checks and balances through dean review, appeal mechanisms, and HR action approvals.
