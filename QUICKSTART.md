# ⚡ Quick Start Guide

Get up and running in 5 minutes!

---

## 🚀 Fastest Way to Start

### Using Docker (Recommended)

```bash
# 1. Clone and enter directory
git clone <repository-url>
cd Screening-Test-

# 2. Start everything
docker-compose up --build

# 3. Wait for "Starting Django server..." message

# 4. Open browser
# Frontend: http://localhost:3000
# GraphQL: http://localhost:8000/graphql/
```

**That's it!** 🎉

---

## 📋 What You Get

✅ **Backend API** - Django + GraphQL at port 8000  
✅ **Frontend App** - React + TypeScript at port 3000  
✅ **Database** - PostgreSQL with sample data  
✅ **Admin Panel** - Django admin at `/admin/`  
✅ **Sample Data** - 2 organizations, 4 projects, 9 tasks  

**Default Login:**
- Username: `admin`
- Password: `admin123`

---

## 🎯 What to Try

### 1. Explore the Dashboard
- View project statistics
- Filter projects by status
- See progress bars and completion rates

### 2. Create a Project
- Click "New Project" button
- Fill in project details
- Set a due date and status

### 3. Manage Tasks
- Click on any project
- See Kanban board (To Do, In Progress, Done)
- Create new tasks
- Drag tasks between columns
- Add comments to tasks

### 4. Switch Organizations
- Use dropdown in navbar
- Switch between "Acme Corporation" and "TechStart Inc"
- Notice data changes automatically

### 5. Test the GraphQL API
- Go to http://localhost:8000/graphql/
- Try sample queries (see below)

---

## 📝 Sample GraphQL Queries

### Get All Projects
```graphql
query {
  allProjects(organizationSlug: "acme-corp") {
    id
    name
    status
    taskCount
    completionRate
  }
}
```

### Get Project Statistics
```graphql
query {
  projectStats(organizationSlug: "acme-corp") {
    totalProjects
    activeProjects
    totalTasks
    completedTasks
    overallCompletionRate
  }
}
```

### Create a New Project
```graphql
mutation {
  createProject(
    organizationSlug: "acme-corp"
    name: "My New Project"
    description: "Test project"
    status: "ACTIVE"
  ) {
    success
    project {
      id
      name
    }
  }
}
```

**Remember to add header:**
```json
{
  "X-Organization-Slug": "acme-corp"
}
```

---

## 🔧 Common Commands

### Docker Commands
```bash
# Start services
docker-compose up

# Stop services
Ctrl + C

# Stop and remove everything
docker-compose down -v

# View logs
docker-compose logs -f
```

### Without Docker

**Backend (Terminal 1):**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python setup_dev_data.py
python manage.py runserver
```

**Frontend (Terminal 2):**
```bash
cd frontend
npm install
npm run dev
```
---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000 or 8000
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Docker Issues
```bash
docker-compose down -v
docker-compose up --build
```

### Database Connection Error
```bash
# Verify PostgreSQL is running

```

---

##  Features Checklist

-  Multi-tenant organization support
-  Project management with status tracking
-  Kanban-style task board
-  Task comments and collaboration
-  Real-time progress tracking
-  Responsive design
-  GraphQL API
-  TypeScript type safety
-  Docker containerization
-  Sample data included

---

## 🎓 Tech Stack

**Backend:**
- Django 4.2
- GraphQL (Graphene)
- PostgreSQL

**Frontend:**
- React 18
- TypeScript
- Apollo Client
- TailwindCSS

---

Next Steps

1.  Run the application
2.  Explore the UI
3.  Test GraphQL queries
4.  Review the code structure
5.  Read technical documentation
6.  Start customizing!

---


Access Admin Page
__How to Access the Django Admin__
1. Open your browser and go to:
   http://localhost:8000/admin/
2. Login with these credentials:
    Username: admin
    Password: admin123
3.You should see the Django admin dashboard where you can manage:
    Users
    Organizations
    Projects
    Tasks
    Task Comments


**Happy coding! 🚀**

