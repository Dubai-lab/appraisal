# DATA DICTIONARY - COMPLETE TABLE SPECIFICATIONS

## 1. USERS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique user identifier | PRIMARY KEY |
| email | VARCHAR(255) | User email address for login | UNIQUE, NOT NULL |
| passwordHash | VARCHAR(255) | Bcrypt hashed password (12 salt rounds) | NOT NULL |
| firstName | VARCHAR(100) | User's first name | NOT NULL |
| lastName | VARCHAR(100) | User's last name | NULL |
| phone | VARCHAR(20) | Contact phone number | NULL |
| profilePhotoUrl | VARCHAR(500) | URL to user's profile photo | NULL |
| role_id | UUID | Reference to user's role | FK(roles.id), NOT NULL, EAGER LOADED |
| isActive | BOOLEAN | Whether user account is active | DEFAULT true, NOT NULL |
| defaultPasswordUsed | BOOLEAN | Flag for default password enforcement | DEFAULT true |
| mustChangePassword | BOOLEAN | Flag for mandatory password change | DEFAULT true |
| lastLoginAt | TIMESTAMP WITH TIME ZONE | Timestamp of last login | NULL |
| isDean | BOOLEAN | Flag indicating if user is a dean | DEFAULT false |
| isHod | BOOLEAN | Flag indicating if user is a HOD | DEFAULT false |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** email (UNIQUE), role_id, isActive, createdAt
**Foreign Keys:** role_id → roles.id

---

## 2. ROLES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique role identifier | PRIMARY KEY |
| name | VARCHAR(50) | Role name | UNIQUE, NOT NULL |
| description | TEXT | Role description and permissions | NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** name (UNIQUE)
**Role Values:** admin, hr, dean, hod, vice-chancellor, employee

---

## 3. EMPLOYEES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique employee identifier | PRIMARY KEY |
| employeeCode | VARCHAR(50) | Unique employee code (e.g., EMP001) | UNIQUE, NOT NULL |
| firstName | VARCHAR(100) | Employee's first name | NOT NULL |
| lastName | VARCHAR(100) | Employee's last name | NOT NULL |
| email | VARCHAR(255) | Employee work email | UNIQUE, NOT NULL |
| jobTitle | VARCHAR(100) | Job position title | NULL |
| employmentType | VARCHAR(50) | Employment type (Full-time, Part-time, Contract, etc.) | NULL |
| salaryLevel | VARCHAR(50) | Salary grade or level | NULL |
| dateOfHire | DATE | Employee hire date | NULL |
| dateOfBirth | DATE | Employee birth date | NULL |
| address | TEXT | Residential address | NULL |
| nationalId | VARCHAR(50) | National ID number | NULL |
| approvalStatus | VARCHAR(50) | Approval status | DEFAULT 'pending', CHECK('pending', 'approved', 'rejected') |
| rejectionReason | TEXT | Reason if employee was rejected | NULL |
| user_id | UUID | Reference to User account (OneToOne after approval) | FK(users.id), UNIQUE, NULL |
| department_id | UUID | Reference to assigned department | FK(departments.id), NULL, ON DELETE SET NULL |
| manager_id | UUID | Reference to direct manager/HOD | FK(users.id), NULL |
| createdBy_id | UUID | Reference to user who created employee | FK(users.id), NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** employeeCode (UNIQUE), email (UNIQUE), department_id, manager_id, approvalStatus
**Foreign Keys:** user_id → users.id (UNIQUE), department_id → departments.id, manager_id → users.id

---

## 4. DEPARTMENTS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique department identifier | PRIMARY KEY |
| name | VARCHAR(150) | Department name | UNIQUE, NOT NULL |
| code | VARCHAR(50) | Department code (e.g., ICT, FIN) | UNIQUE, NOT NULL |
| description | TEXT | Department description | NULL |
| faculty_id | UUID | Reference to parent faculty | FK(faculties.id), NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** code (UNIQUE), faculty_id, name (UNIQUE)
**Foreign Keys:** faculty_id → faculties.id

---

## 5. FACULTIES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique faculty identifier | PRIMARY KEY |
| name | VARCHAR(150) | Faculty name | UNIQUE, NOT NULL |
| code | VARCHAR(50) | Faculty code (e.g., FCIS, ENG) | UNIQUE, NOT NULL |
| description | TEXT | Faculty description | NULL |
| dean_id | UUID | Reference to dean user | FK(users.id), NULL, EAGER LOADED |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** code (UNIQUE), dean_id, name (UNIQUE)
**Foreign Keys:** dean_id → users.id

---

## 6. DEPARTMENT_HODS TABLE (Junction - Many-to-Many)

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| department_id | UUID | Reference to department | FK(departments.id), PRIMARY KEY, NOT NULL |
| user_id | UUID | Reference to HOD user | FK(users.id), PRIMARY KEY, NOT NULL |

**Composite Primary Key:** (department_id, user_id)
**Purpose:** Multiple HODs can manage one department, one user can manage multiple departments

---

## 7. APPRAISAL_CYCLES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique cycle identifier | PRIMARY KEY |
| name | VARCHAR(255) | Cycle name (e.g., "2024-2025 Academic Year") | NOT NULL |
| startDate | DATE | Cycle start date | NULL |
| endDate | DATE | Cycle end date | NULL |
| status | VARCHAR(50) | Cycle status | DEFAULT 'draft', CHECK('draft', 'active', 'closed') |
| selfReviewDeadline | DATE | Deadline for employee self-reviews | NULL |
| managerReviewDeadline | DATE | Deadline for manager reviews | NULL |
| appealDeadline | DATE | Deadline for employee appeals | NULL |
| weights | JSONB | Performance component weights | DEFAULT {}, (e.g., {"teaching": 40, "research": 30, "service": 20}) |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** status, startDate, endDate, createdAt
**Relationships:** Many-to-Many with departments (via appraisal_cycle_departments), Many-to-Many with faculties (via appraisal_cycle_faculties)

---

## 8. APPRAISAL_CYCLE_DEPARTMENTS TABLE (Junction - Many-to-Many)

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), PRIMARY KEY, NOT NULL |
| department_id | UUID | Reference to department | FK(departments.id), PRIMARY KEY, NOT NULL |

**Composite Primary Key:** (cycle_id, department_id)
**Purpose:** Multiple departments can participate in one cycle

---

## 9. APPRAISAL_CYCLE_FACULTIES TABLE (Junction - Many-to-Many)

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), PRIMARY KEY, NOT NULL |
| faculty_id | UUID | Reference to faculty | FK(faculties.id), PRIMARY KEY, NOT NULL |

**Composite Primary Key:** (cycle_id, faculty_id)
**Purpose:** Multiple faculties can participate in one cycle

---

## 10. OBJECTIVES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique objective identifier | PRIMARY KEY |
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), NOT NULL, ON DELETE CASCADE |
| employee_id | UUID | Reference to employee (if personal objective) | FK(employees.id), NULL, ON DELETE CASCADE |
| department_id | UUID | Reference to department (if department objective) | FK(departments.id), NULL, ON DELETE CASCADE |
| createdBy_id | UUID | Reference to user who created objective | FK(users.id), NULL |
| title | VARCHAR(255) | Objective title | NOT NULL |
| description | TEXT | Detailed objective description | NULL |
| category | VARCHAR(50) | Objective category | DEFAULT 'other', CHECK('teaching', 'research', 'service', 'admin', 'other') |
| weight | NUMERIC(5,2) | Weight/importance of objective | DEFAULT 1.0 |
| dueDate | DATE | Target completion date | NULL |
| status | VARCHAR(50) | Objective status | DEFAULT 'open' |
| targetValue | NUMERIC | Target metric value | NULL |
| unit | VARCHAR(50) | Unit of measurement | NULL |
| objectiveType | VARCHAR(50) | Type of objective | CHECK('department', 'personal'), DEFAULT 'department' |
| approvalStatus | VARCHAR(50) | Approval workflow status | CHECK('draft', 'pending-approval', 'approved', 'revision-requested', 'final'), DEFAULT 'draft' |
| submittedBy_id | UUID | Reference to user who submitted | FK(users.id), NULL |
| approvedBy_id | UUID | Reference to user who approved | FK(users.id), NULL |
| approvalComment | TEXT | Approval feedback or rejection reason | NULL |
| approvedAt | TIMESTAMP WITH TIME ZONE | Approval timestamp | NULL |
| submittedAt | TIMESTAMP WITH TIME ZONE | Submission timestamp | NULL |
| linkedDepartmentObjectiveIds | UUID[] | Array of linked department objective IDs | NULL |
| isLocked | BOOLEAN | Whether objective is immutable after approval | DEFAULT false |
| lockedReason | TEXT | Reason objective was locked | NULL |
| lockedAt | TIMESTAMP WITH TIME ZONE | Timestamp when objective was locked | NULL |
| lockedByUserId | UUID | Reference to user who locked objective | FK(users.id), NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** cycle_id, employee_id, department_id, approvalStatus, createdAt
**Foreign Keys:** cycle_id → appraisal_cycles.id (CASCADE), employee_id → employees.id, department_id → departments.id

---

## 11. KPIS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique KPI identifier | PRIMARY KEY |
| objective_id | UUID | Reference to objective | FK(objectives.id), NOT NULL, ON DELETE CASCADE |
| title | VARCHAR(255) | KPI title/name | NOT NULL |
| kpiType | VARCHAR(50) | Type of KPI | CHECK('rating', 'numeric', 'qualitative'), DEFAULT 'rating' |
| targetValue | VARCHAR(255) | Target value for the KPI | NULL |
| unit | VARCHAR(50) | Unit of measurement | NULL |
| weight | NUMERIC(5,2) | Weight of this KPI in objective score | DEFAULT 1.0 |
| progress | NUMERIC | Current progress (0-100 for numeric type) | NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** objective_id, createdAt
**Foreign Keys:** objective_id → objectives.id (CASCADE DELETE)

---

## 12. SELF_REVIEWS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique self-review identifier | PRIMARY KEY |
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), NOT NULL |
| employee_id | UUID | Reference to employee | FK(employees.id), NOT NULL |
| objective_id | UUID | Reference to primary objective | FK(objectives.id), NULL |
| objectiveIds | UUID[] | Array of linked objective IDs | NULL |
| narrative | TEXT | Self-assessment narrative | NULL |
| achievements | TEXT | Key achievements during period | NULL |
| challenges | TEXT | Challenges faced | NULL |
| trainingRequests | TEXT | Requested training/development | NULL |
| evidenceIds | UUID[] | Array of attachment IDs for evidence | NULL |
| formResponses | JSONB | Answers to custom form template questions | DEFAULT {} |
| status | VARCHAR(50) | Review status | CHECK('draft', 'submitted', 'approved', 'rejected'), DEFAULT 'draft' |
| submittedAt | TIMESTAMP WITH TIME ZONE | Submission timestamp | NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** cycle_id, employee_id, status, submittedAt
**Constraints:** UNIQUE(cycle_id, employee_id)
**Foreign Keys:** cycle_id → appraisal_cycles.id, employee_id → employees.id, objective_id → objectives.id

---

## 13. MANAGER_REVIEWS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique manager review identifier | PRIMARY KEY |
| selfReview_id | UUID | Reference to self-review being assessed | FK(self_reviews.id), NULL, UNIQUE |
| employee_id | UUID | Reference to employee being reviewed | FK(employees.id), NULL |
| manager_id | UUID | Reference to manager/HOD conducting review | FK(users.id), NOT NULL |
| rating | INT | Performance rating (1-5 scale) | CHECK(rating >= 1 AND rating <= 5), NULL |
| comments | TEXT | Manager's detailed comments | NULL |
| recommendation | VARCHAR(100) | Action recommendation | CHECK('promote', 'retain', 'train', 'pip', 'dismiss'), NULL |
| submittedAt | TIMESTAMP WITH TIME ZONE | Review submission timestamp | NULL |
| submittedBy_id | UUID | Reference to user who submitted review | FK(users.id), NULL |
| strengths | TEXT | Employee strengths identified | NULL |
| developmentAreas | TEXT | Areas for improvement | NULL |
| deanReviewStatus | VARCHAR(100) | Status in dean review process | DEFAULT 'pending-dean-review', CHECK('pending-dean-review', 'approved', 'override', 'flagged-for-appeal') |
| flaggedForAppeal | BOOLEAN | Whether flagged for potential appeal | DEFAULT false |
| flaggedForHRAction | BOOLEAN | Whether flagged for HR action needed | DEFAULT false |
| recommendationStatus | VARCHAR(50) | HR recommendation status | DEFAULT 'pending', CHECK('pending', 'approved', 'rejected') |
| deanComments | TEXT | Dean's review comments | NULL |
| deanRecommendationOverride | VARCHAR(100) | Dean's override recommendation | CHECK('promote', 'retain', 'train', 'pip', 'dismiss'), NULL |
| deanOverrideJustification | TEXT | Dean's justification for override | NULL |
| deanConsistencyCheck | VARCHAR(100) | Consistency check result | CHECK('consistent', 'rating-too-high', 'rating-too-low', 'recommendation-harsh', 'other'), NULL |
| deanApprovedAt | TIMESTAMP WITH TIME ZONE | Dean approval timestamp | NULL |
| deanReviewedBy_id | UUID | Reference to dean who reviewed | FK(users.id), NULL |
| hodAgreedWithDean | BOOLEAN | Whether HOD agrees with dean's feedback | DEFAULT false |
| hodAgreementComments | TEXT | HOD's agreement comments | NULL |
| hodAgreedAt | TIMESTAMP WITH TIME ZONE | HOD agreement timestamp | NULL |
| agreementStatus | VARCHAR(50) | Agreement workflow status | DEFAULT 'pending-hod-agreement', CHECK('pending-hod-agreement', 'agreed', 'disagreed') |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** selfReview_id (UNIQUE), employee_id, manager_id, status, submittedAt
**Foreign Keys:** selfReview_id → self_reviews.id (UNIQUE), employee_id → employees.id, manager_id → users.id, deanReviewedBy_id → users.id

---

## 14. DEAN_REVIEWS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique dean review identifier | PRIMARY KEY |
| managerReview_id | UUID | Reference to manager review being reviewed | FK(manager_reviews.id), NOT NULL, UNIQUE |
| submittedBy_id | UUID | Reference to dean conducting review | FK(users.id), NULL |
| comments | TEXT | Dean's comments on consistency | NULL |
| consistencyCheck | VARCHAR(100) | Consistency evaluation result | CHECK('consistent', 'rating-too-high', 'rating-too-low', 'recommendation-harsh', 'other'), NULL |
| recommendationOverride | VARCHAR(100) | Override recommendation if applicable | CHECK('promote', 'retain', 'train', 'pip', 'dismiss'), NULL |
| overrideJustification | TEXT | Justification for override | NULL |
| flagForAppeal | BOOLEAN | Flag for potential appeal | DEFAULT false |
| flagForHRAction | BOOLEAN | Flag for HR action | DEFAULT false |
| status | VARCHAR(50) | Review status | CHECK('pending', 'completed', 'overridden'), NULL |
| submittedAt | TIMESTAMP WITH TIME ZONE | Review submission timestamp | NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** managerReview_id (UNIQUE), submittedBy_id
**Foreign Keys:** managerReview_id → manager_reviews.id (UNIQUE), submittedBy_id → users.id

---

## 15. APPEALS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique appeal identifier | PRIMARY KEY |
| managerReview_id | UUID | Reference to review being appealed | FK(manager_reviews.id), NOT NULL |
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), NOT NULL |
| submittedBy_id | UUID | Reference to employee submitting appeal | FK(users.id), NOT NULL |
| statement | TEXT | Appeal statement/justification | NOT NULL |
| isLate | BOOLEAN | Whether appeal was submitted after deadline | DEFAULT false |
| status | VARCHAR(50) | Appeal workflow status | CHECK('pending-hod-feedback', 'pending-dean-decision', 'pending-hod-agreement', 'finalized', 'overturned'), DEFAULT 'pending-hod-feedback' |
| hodFeedback | TEXT | HOD's feedback on appeal | NULL |
| hodFeedbackBy_id | UUID | Reference to HOD providing feedback | FK(users.id), NULL |
| hodFeedbackAt | TIMESTAMP WITH TIME ZONE | HOD feedback timestamp | NULL |
| deanDecision | TEXT | Dean's decision on appeal | NULL |
| deanAction | VARCHAR(50) | Dean's action | CHECK('uphold', 'overturn', 'modify'), NULL |
| deanDecidedBy_id | UUID | Reference to dean making decision | FK(users.id), NULL |
| deanDecidedAt | TIMESTAMP WITH TIME ZONE | Dean decision timestamp | NULL |
| hodAgreedWithDean | BOOLEAN | Whether HOD agrees with dean's decision | NULL |
| hodAgreementComments | TEXT | HOD's agreement comments | NULL |
| hodAgreedBy_id | UUID | Reference to HOD providing agreement | FK(users.id), NULL |
| hodAgreedAt | TIMESTAMP WITH TIME ZONE | HOD agreement timestamp | NULL |
| newRating | INT | New rating if modified | CHECK(newRating >= 1 AND newRating <= 5), NULL |
| newRecommendation | VARCHAR(100) | New recommendation if modified | CHECK('promote', 'retain', 'train', 'pip', 'dismiss'), NULL |
| finalDecisionJustification | TEXT | Final justification of all decisions | NULL |
| submittedAt | TIMESTAMP WITH TIME ZONE | Appeal submission timestamp | DEFAULT CURRENT_TIMESTAMP |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** managerReview_id, cycle_id, status, submittedAt
**Foreign Keys:** managerReview_id → manager_reviews.id, cycle_id → appraisal_cycles.id, submittedBy_id → users.id

---

## 16. APPROVALS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique approval identifier | PRIMARY KEY |
| managerReview_id | UUID | Reference to review triggering action | FK(manager_reviews.id), NOT NULL, UNIQUE |
| actionType | VARCHAR(50) | Type of HR action | CHECK('promote', 'pip', 'dismiss', 'transfer'), NOT NULL |
| status | VARCHAR(50) | Approval status | CHECK('pending', 'approved', 'rejected'), DEFAULT 'pending' |
| approvalNotes | TEXT | Notes if approved | NULL |
| rejectionReason | TEXT | Reason if rejected | NULL |
| requestedAt | TIMESTAMP WITH TIME ZONE | Request submission timestamp | DEFAULT CURRENT_TIMESTAMP |
| decidedAt | TIMESTAMP WITH TIME ZONE | Decision timestamp | NULL |
| approvedBy_id | UUID | Reference to HR manager approving | FK(users.id), NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** managerReview_id (UNIQUE), status, requestedAt
**Foreign Keys:** managerReview_id → manager_reviews.id (UNIQUE), approvedBy_id → users.id

---

## 17. MID_CYCLE_CHECKINS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique checkin identifier | PRIMARY KEY |
| employee_id | UUID | Reference to employee | FK(employees.id), NOT NULL |
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), NOT NULL |
| hod_id | UUID | Reference to HOD conducting checkin | FK(users.id), NOT NULL |
| employeeProgress | TEXT | Employee's progress update | NULL |
| challenges | TEXT | Challenges encountered | NULL |
| supportNeeded | TEXT | Support requested by employee | NULL |
| hodFeedback | TEXT | HOD's feedback | NULL |
| adjustmentsDiscussed | TEXT | Adjustments discussed | NULL |
| formResponses | JSONB | Answers to form template questions | DEFAULT {} |
| status | VARCHAR(50) | Checkin status | CHECK('scheduled', 'completed', 'postponed'), DEFAULT 'scheduled' |
| scheduledDate | DATE | Planned checkin date | NOT NULL |
| completedDate | DATE | Actual completion date | NULL |
| isOfficial | BOOLEAN | Whether checkin counts toward formal evaluation | DEFAULT false |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** cycle_id, employee_id, status, scheduledDate
**Foreign Keys:** employee_id → employees.id, cycle_id → appraisal_cycles.id, hod_id → users.id

---

## 18. PEER_REVIEWS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique peer review identifier | PRIMARY KEY |
| objective_id | UUID | Reference to objective being reviewed | FK(objectives.id), NOT NULL |
| reviewer_id | UUID | Reference to peer reviewer | FK(users.id), NOT NULL |
| rating | INT | Peer rating (1-5 scale) | CHECK(rating >= 1 AND rating <= 5), NULL |
| comments | TEXT | Peer's comments | NULL |
| isAnonymous | BOOLEAN | Whether review is anonymous | DEFAULT true |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** objective_id, reviewer_id
**Foreign Keys:** objective_id → objectives.id, reviewer_id → users.id

---

## 19. FORM_TEMPLATES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique form template identifier | PRIMARY KEY |
| cycle_id | UUID | Reference to appraisal cycle | FK(appraisal_cycles.id), NOT NULL, ON DELETE CASCADE |
| name | VARCHAR(255) | Form template name | NOT NULL |
| description | TEXT | Form description | NULL |
| questions | JSONB | Array of FormQuestion objects (fields: type, label, options, required, validation) | NOT NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** cycle_id
**Foreign Keys:** cycle_id → appraisal_cycles.id (CASCADE DELETE)
**JSONB Structure Example:** 
```json
[
  {"type": "text", "label": "Question 1", "required": true},
  {"type": "textarea", "label": "Question 2", "required": false},
  {"type": "rating", "label": "Question 3", "options": [1,2,3,4,5]}
]
```

---

## 20. ATTACHMENTS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique attachment identifier | PRIMARY KEY |
| ownerType | VARCHAR(50) | Type of owner (employee, objective, review, etc.) | NOT NULL |
| ownerId | UUID | ID of owner record | NOT NULL |
| fileName | VARCHAR(255) | Original file name | NOT NULL |
| fileUrl | VARCHAR(500) | URL/path to stored file | NOT NULL |
| contentType | VARCHAR(100) | MIME type (e.g., application/pdf) | NULL |
| verifiedByAdmin | BOOLEAN | Whether admin has verified file | DEFAULT false |
| verifiedAt | TIMESTAMP WITH TIME ZONE | Admin verification timestamp | NULL |
| uploadedBy_id | UUID | Reference to uploading user | FK(users.id), NOT NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** ownerType, ownerId, uploadedBy_id, createdAt
**Foreign Keys:** uploadedBy_id → users.id

---

## 21. NOTIFICATIONS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique notification identifier | PRIMARY KEY |
| user_id | UUID | Reference to recipient user | FK(users.id), NOT NULL |
| type | VARCHAR(100) | Notification type | CHECK('cycle_activated', 'goals_submitted', 'goals_approved', 'review_requested', 'review_completed', 'deadline_approaching', 'appeal_submitted', 'decision_made'), NOT NULL |
| title | VARCHAR(255) | Notification title | NOT NULL |
| message | TEXT | Notification message body | NULL |
| payload | JSONB | Additional data (e.g., resource IDs, links) | NULL |
| isRead | BOOLEAN | Whether user has read notification | DEFAULT false |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** user_id, isRead, createdAt
**Foreign Keys:** user_id → users.id
**JSONB Example:** `{"cycleId": "uuid", "employeeId": "uuid", "reviewId": "uuid"}`

---

## 22. AUDIT_LOGS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique audit log identifier | PRIMARY KEY |
| actor_id | UUID | Reference to user performing action | FK(users.id), NULL |
| action | VARCHAR(50) | Type of action | CHECK('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'), NOT NULL |
| resource | VARCHAR(100) | Type of resource affected | NOT NULL |
| resourceId | UUID | ID of affected resource | NULL |
| details | JSONB | Action details (old values, new values, changes) | NULL |
| ipAddress | VARCHAR(45) | IP address of request (IPv4 or IPv6) | NULL |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** actor_id, action, resource, resourceId, createdAt
**Foreign Keys:** actor_id → users.id
**JSONB Example:** `{"oldValue": "value", "newValue": "value", "changedFields": ["field1", "field2"]}`

---

## 23. OTP_CODES TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique OTP identifier | PRIMARY KEY |
| user_id | UUID | Reference to user | FK(users.id), NOT NULL |
| code | VARCHAR(10) | One-time password code | NOT NULL |
| expiresAt | TIMESTAMP WITH TIME ZONE | OTP expiration timestamp | NOT NULL (typically 15 minutes) |
| used | BOOLEAN | Whether OTP has been used | DEFAULT false |
| createdAt | TIMESTAMP WITH TIME ZONE | OTP generation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Indices:** user_id, expiresAt
**Foreign Keys:** user_id → users.id
**Purpose:** Password reset via email

---

## 24. ADMIN_SETTINGS TABLE

| Column | Data Type | Description | Constraints |
|--------|-----------|-------------|-------------|
| id | UUID | Unique settings identifier | PRIMARY KEY |
| systemName | VARCHAR(255) | System/institution name | NULL |
| maxUploadSize | INT | Maximum file upload size in bytes | DEFAULT 10485760 (10 MB) |
| enableAutoNotifications | BOOLEAN | Whether automatic notifications are enabled | DEFAULT true |
| autoNotificationDays | INT | Days before deadline to send reminder | DEFAULT 3 |
| enableAuditLogging | BOOLEAN | Whether audit logging is enabled | DEFAULT true |
| createdAt | TIMESTAMP WITH TIME ZONE | Record creation timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |
| updatedAt | TIMESTAMP WITH TIME ZONE | Record last update timestamp (UTC) | DEFAULT CURRENT_TIMESTAMP, NOT NULL |

**Purpose:** System-wide configuration settings

---

## SUMMARY STATISTICS

| Category | Count | Purpose |
|----------|-------|---------|
| User Management Tables | 3 | users, roles, employees |
| Organization Tables | 4 | departments, faculties, department_hods (junction) + 2 cycle junctions |
| Appraisal Tables | 9 | appraisal_cycles, objectives, kpis, self_reviews, manager_reviews, dean_reviews, appeals, approvals, mid_cycle_checkins |
| Support Tables | 7 | form_templates, attachments, notifications, audit_logs, otp_codes, admin_settings, peer_reviews |
| **TOTAL** | **24** | Complete system entities |

---

## KEY RELATIONAL PATTERNS

### One-to-One Relationships
- users ↔ employees (OneToOne, after approval)
- selfReview ↔ managerReview (OneToOne, canonical)
- managerReview ↔ deanReview (OneToOne)
- managerReview ↔ approvals (OneToOne)

### One-to-Many Relationships
- roles → users
- departments → employees
- faculties → departments
- appraisalCycles → objectives (CASCADE DELETE)
- objectives → kpis (CASCADE DELETE)
- objectives → peerReviews
- employees → midCycleCheckins
- managerReviews → appeals

### Many-to-Many Relationships
- departments ↔ hods (via department_hods)
- appraisalCycles ↔ departments (via appraisal_cycle_departments)
- appraisalCycles ↔ faculties (via appraisal_cycle_faculties)

### Soft FK Relationships (JSON Arrays)
- selfReviews.objectiveIds (array of objective UUIDs)
- objectives.linkedDepartmentObjectiveIds (array of objective UUIDs)
- selfReviews.evidenceIds (array of attachment UUIDs)

---

## NAMING CONVENTIONS USED

- **PK:** `id` (UUID for all tables)
- **FK:** Explicit foreign key columns like `user_id`, `cycle_id`, `employee_id`
- **Status Fields:** Snake_case enums checked at DB level (e.g., 'pending-hod-feedback')
- **Timestamps:** `createdAt`, `updatedAt` (TIMESTAMP WITH TIME ZONE, UTC)
- **Flags:** Boolean columns prefixed with verb or state (e.g., `isActive`, `isLocked`, `flaggedForAppeal`)
- **Arrays:** Plural names (e.g., `objectiveIds`, `evidenceIds`)
- **JSONB:** Lowercase with underscores (e.g., `form_responses`, `weights`)

