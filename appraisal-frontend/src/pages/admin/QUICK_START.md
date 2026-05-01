# Quick Start Guide - User Management Page

## Accessing the Page

Navigate to: `/admin/users` or click "Users" in admin dashboard

## Using the Slide Navigation

### Step 1: Click on a User Type Tab
```
[👤 HR] [👨‍💼 Managers] [🎓 Deans] [📚 HODs] [👥 Employees]
```

### Step 2: View the Selected User Type
- The page shows all users of that type
- Each type has its own unique display format

## Managing HOD Users (Your Main Use Case)

### Viewing All Departments for a HOD

1. Click the **[📚 HODs]** tab
2. You'll see a list of all HODs
3. Each HOD shows:
   - Name and email
   - Active/Inactive status
   - **Number of departments** (e.g., "3 Depts")
   - Expand arrow [▼]

### Expanding a HOD to See Departments

1. Click on any HOD row
2. The row expands to show:
   - All department cards in a grid
   - Each card shows: Name, Code, Faculty
   - Edit and Delete buttons at the bottom

### Example:
```
Prof. Ahmed Mohamed
ahmed@university.edu
Status: ✓ Active  Departments: 3 Depts  [▼]

[Click to expand]

Prof. Ahmed Mohamed
ahmed@university.edu  
Status: ✓ Active  Departments: 3 Depts  [▲]
─────────────────────────────────────
📚 Assigned Departments:

┌────────────┐  ┌────────────┐  ┌────────────┐
│ SE         │  │ ISM        │  │ Networking │
│ Code: SE   │  │ Code: ISM  │  │ Code: NET  │
│ Faculty:   │  │ Faculty:   │  │ Faculty:   │
│ CIS        │  │ CIS        │  │ CIS        │
└────────────┘  └────────────┘  └────────────┘

[Edit] [Delete]
```

## Searching Users

Each user type has a search bar:

1. Click the user type tab you want
2. Type in the search box: **"Search by name or email..."**
3. Results update in real-time
4. Clear the search to see all users again

### Example Search:
```
Tab: [📚 HODs]
Search: "Ahmed"
Results: Shows only HODs with "Ahmed" in name
```

## Creating a New User

### Step 1: Click "+ Create New User"
```
┌─────────────────────────────────────┐
│ Create New HR User                  │
│ [+ Create New User] ← Click here    │
└─────────────────────────────────────┘
```

### Step 2: Fill in the Form
```
Form appears with fields:
├── First Name *
├── Last Name *
├── Email *
└── Phone (optional)
```

### Step 3: Submit
```
1. Fill all required fields (*)
2. Click "✓ Create User"
3. Wait for confirmation
4. Success message appears
5. Form closes
6. New user appears in the list
```

## Tab Overview

### 👤 HR Users
- All HR staff who manage cycles
- Can create, edit, delete

### 👨‍💼 Managers  
- All manager users
- Supervisors who conduct appraisals
- Can create, edit, delete

### 🎓 Deans
- Faculty deans
- Manage entire faculties
- Can create, edit, delete

### 📚 HODs ⭐ (Your Focus)
- All head of departments
- **Special View**: Shows ALL departments per HOD
- Expandable accordion interface
- Can create, edit, delete

### 👥 Employees
- All staff members
- Shows department assignment
- Can create, edit, delete

## Search Tips

| Scenario | How to Search |
|----------|---------------|
| Find a specific HOD | Click HOD tab → Type name |
| Find user by email | Any tab → Type email address |
| Find all HODs | Click HOD tab → Leave search empty |
| Find users in a department | Use Department Management page |

## Common Tasks

### Task: Find all departments of HOD "Ahmed"
```
1. Click [📚 HODs] tab
2. Type "Ahmed" in search
3. Find "Ahmed Mohamed" in results
4. Click on his row to expand
5. See all his departments
```

### Task: Create a new HOD
```
1. Click [📚 HODs] tab
2. Click [+ Create New User]
3. Fill in:
   - First Name: Fatima
   - Last Name: Khan
   - Email: fatima@university.edu
   - Phone: (optional)
4. Click [✓ Create User]
5. Fatima appears in the list
```

### Task: See which departments are managed by all HODs
```
1. Click [📚 HODs] tab
2. For each HOD:
   - See count of departments (e.g., "3 Depts")
   - Click to expand and see specific departments
```

## Troubleshooting

### No users showing up?
- Make sure you're on the correct tab
- Check if search filter is too specific
- Refresh the page

### Can't see all departments for a HOD?
- Click on the HOD row to expand
- Make sure arrow [▼] shows (not expanded yet)
- Scroll horizontally if needed on mobile

### Search not working?
- Check spelling
- Try searching by first name only
- Try searching by email

### Create User form not appearing?
- Click [+ Create New User] button
- Wait for form to load
- Check for error notifications

## Keyboard Shortcuts (Future)
- `Tab` - Switch between user type tabs
- `Ctrl+F` - Focus on search box
- `Enter` - Submit create user form

## Mobile Tips

1. **Slide Navigation**: Swipe left/right to see more tabs
2. **HOD Departments**: Swipe left/right in department grid
3. **Tap to Expand**: Tap HOD row to expand/collapse
4. **Search**: Use mobile keyboard for search

## Need Help?

For detailed technical documentation, see:
- `REFACTORING_GUIDE.md` - Architecture & technical details
- `IMPLEMENTATION_SUMMARY.md` - Visual guides & improvements

---

**Happy managing!** 🎉

The user management system is now organized and easy to use. You can effortlessly manage all user types and see all departments assigned to each HOD.
