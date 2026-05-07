# 🎓 PhD Student Manager

A **full-stack web application** built using **JavaScript, Next.js/React, Supabase, PostgreSQL, Docker, and Vercel** for managing PhD student progress, lab resources, research activity, and administrative workflows.

This project was developed as part of **CSE 4316 / CSE 4317: Senior Design I & II** at **The University of Texas at Arlington** by a **six-person senior design team, GoalGetters**, for the **Robotic Vision Laboratory at UT Arlington**.

The PhD Student Manager platform is designed to support a university research lab environment by centralizing important workflows such as weekly progress reports, research paper tracking, equipment and server reservations, Kanban-style task management, and travel reimbursement requests. The application provides role-based dashboards for **PhD students, supervisors, and administrators**, allowing each user type to access tools and information relevant to their responsibilities.

---

## 🌐 Live Environment

- **Production:** https://phdmanagerfe.vercel.app/
- **Test:** Coming soon
- **Develop:** Coming soon

---

## 🔧 Key Features

- 👨‍🎓 **Student Dashboard** for viewing tasks, reports, papers, and lab-related activity
- 👨‍🏫 **Supervisor Dashboard** for monitoring student progress and reviewing submitted information
- 🛠️ **Administrator Tools** for managing lab operations and user workflows
- 📝 **Weekly Progress Reports** to document research updates and student progress
- 📚 **Research Paper Tracking** for organizing papers and academic reading progress
- ✅ **Kanban Board** for task planning and workflow management
- 🖥️ **Server Reservations** for scheduling lab server usage
- 🧪 **Equipment Reservations** for managing lab equipment access
- ✈️ **Travel Reimbursement Module** for submitting travel-related requests
- 🔐 **Authentication and Role-Based Access Control** using Supabase
- 🗄️ **PostgreSQL Database** for structured backend data storage
- 🚀 **Vercel Deployment** for production hosting

---

## 📚 This Project Demonstrates

- 🧱 Full-stack web application development using Next.js and React
- 🔐 Secure authentication and role-based access control
- 🗃️ Database-backed application design with Supabase and PostgreSQL
- 📊 Dashboard-based user interface design
- 🔁 Agile development through sprint planning and sprint reviews
- 🧪 System testing, project documentation, and formal design specifications
- 📦 Deployment and environment management using Docker and Vercel
- 🤝 Collaborative development using Git, GitHub, branches, and pull requests

---

## 🧰 Technologies & Tools Used

### 💻 Languages and Frameworks

- JavaScript
- Next.js
- React
- Node.js

### 🗃️ Backend and Database

- Supabase
- PostgreSQL
- Supabase Authentication
- Row-Level Security policies

### 🎨 Frontend and UI

- React Components
- CSS
- Next.js App Router
- Custom dashboard pages
- Reusable UI components

### ⚙️ DevOps and Deployment

- Docker
- Docker Compose
- Vercel
- GitHub Actions

### 🧠 Methodologies

- Agile Scrum
- Sprint Planning
- Sprint Reviews
- Requirements Analysis
- System Design
- Team-Based Software Engineering

---

## 📂 Project Structure

The repository contains both the application source code and formal senior design documentation.

```text
PhD-Student-Manager/
├── README.md
├── docker-compose.yaml
├── package-lock.json
├── class_diagrams.plantuml
│
├── Architectural Design Specifications.pdf
├── Detailed Design Specifications.pdf
├── Gate Review Presentation.pdf
├── Project Charter.pdf
├── System Requirements Specifications.pdf
├── Presentation Poster.pdf
│
├── .github/
│   └── workflows/
│       ├── deploy.yml
│       └── docker-publish.yml
│
├── Sprint-Plans-and-Reviews/
│   ├── Sprint-Plans/
│   │   ├── Sprint-Plans-Senior-Design-I/
│   │   │   ├── Sprint Plan 1.pdf
│   │   │   ├── Sprint Plan 2.pdf
│   │   │   ├── Sprint Plan 3.pdf
│   │   │   └── Sprint Plan 4.pdf
│   │   │
│   │   └── Sprint-Plans-Senior-Design-II/
│   │       ├── Sprint Plan 5.pdf
│   │       ├── Sprint Plan 6.pdf
│   │       ├── Sprint Plan 7.pdf
│   │       └── Sprint Plan 8.pdf
│   │
│   └── Sprint-Reviews/
│       ├── Sprint-Reviews-Senior-Design-I/
│       │   ├── Sprint Review 1.pdf
│       │   ├── Sprint Review 2.pdf
│       │   └── Sprint Review 3.pdf
│       │
│       └── Sprint-Reviews-Senior-Design-II/
│           ├── Sprint Review 5.pdf
│           ├── Sprint Review 6.pdf
│           ├── Sprint Review 7.pdf
│           └── Sprint Review 8.pdf
│
└── phdmanager_fe/
    ├── Dockerfile
    ├── README.md
    ├── package.json
    ├── next.config.mjs
    ├── jsconfig.json
    ├── components.json
    │
    ├── public/
    │   ├── file.svg
    │   ├── globe.svg
    │   ├── next.svg
    │   ├── vercel.svg
    │   └── window.svg
    │
    └── src/
        ├── middleware.js
        │
        ├── app/
        │   ├── layout.jsx
        │   ├── page.jsx
        │   ├── dashboard/
        │   ├── account/
        │   ├── classes/
        │   ├── equipment-reservations/
        │   ├── server-reservations/
        │   ├── kanban/
        │   ├── lab-management/
        │   ├── papers/
        │   ├── reports/
        │   ├── travelreimb/
        │   ├── login/
        │   ├── signup/
        │   ├── forgot-password/
        │   ├── reset-password/
        │   └── api/
        │
        ├── backend/
        │   ├── helper.js
        │   ├── reports.js
        │   ├── Entity/
        │   ├── Service/
        │   └── repositories/
        │
        ├── components/
        │   ├── app-sidebar.jsx
        │   ├── data-table.jsx
        │   ├── login-form.jsx
        │   ├── signup-form.jsx
        │   ├── studentview-form.jsx
        │   ├── routing/
        │   └── ui/
        │
        ├── entities/
        ├── hooks/
        ├── lib/
        └── supabase/
            ├── serverAdminClient.js
            ├── serverClient.js
            ├── superBaseClient.js
            └── migrations/
```

---

## 📁 Documentation Archive

This repository also includes major project documents created throughout **Senior Design I** and **Senior Design II**.

### 📌 Core Project Documents

- **Project Charter**  
  Defines the project purpose, stakeholders, scope, goals, team organization, and high-level plan.

- **System Requirements Specifications**  
  Documents the functional and non-functional requirements for the PhD Student Manager application.

- **Architectural Design Specifications**  
  Describes the system architecture, technology stack, design decisions, and high-level structure of the application.

- **Detailed Design Specifications**  
  Provides deeper implementation-level details, including modules, components, database interactions, and system behavior.

- **Presentation Poster**  
  Printed presentation material used to showcase the final project outcomes, system implementation, and core features during the university's Demo Day and Innovation Day exhibitions.

- **Gate Review Presentation**  
  Mid-semester project presentation material used to summarize progress, implementation, testing, and project outcomes.

---

## 🏃 Sprint Plans and Reviews

The `Sprint-Plans-and-Reviews` folder is organized as a class archive documenting the team’s Agile workflow across both phases of senior design.

### 🗓️ Sprint Plans

The Sprint Plans section contains planning documents for each sprint, separated by course phase.

#### Senior Design I

- Sprint Plan 1
- Sprint Plan 2
- Sprint Plan 3
- Sprint Plan 4

#### Senior Design II

- Sprint Plan 5
- Sprint Plan 6
- Sprint Plan 7
- Sprint Plan 8

These documents outline planned tasks, goals, priorities, and development direction for each sprint.

### ✅ Sprint Reviews

The Sprint Reviews section contains review documents for completed sprint work, also separated by course phase.

#### Senior Design I

- Sprint Review 1
- Sprint Review 2
- Sprint Review 3

#### Senior Design II

- Sprint Review 5
- Sprint Review 6
- Sprint Review 7
- Sprint Review 8

These documents summarize completed work, sprint outcomes, challenges, improvements, and progress toward the final product.

---

## 🚀 Getting Started

The main application code is located inside the `phdmanager_fe/` folder.

For detailed front-end setup instructions, reference:

`phdmanager_fe/README.md`

or open:

[Frontend README](./phdmanager_fe/README.md)

The frontend supports two setup options:

- 🐳 **Docker setup** — recommended for team consistency
- ⚡ **Local Node.js setup** — useful for faster reloads during development

---

## ✅ Prerequisites

Before running the project locally, make sure you have the following installed:

- Node.js
- npm
- Docker Desktop
- Git
- A Supabase project or access to the required Supabase environment variables

---

## 📥 Installation

Clone the repository:

```bash
git clone https://github.com/devpat0304/PhD-Student-Manager.git
cd PhD-Student-Manager
```

Move into the frontend application:

```bash
cd phdmanager_fe
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Then open the local development URL shown in the terminal.

---

## 🐳 Docker Setup

From the project directory, Docker can be used for a more consistent development environment.

```bash
docker compose up --build
```

This helps ensure all developers run the project with a consistent environment.

---

## 🔐 Environment Variables

The application uses Supabase for authentication, database access, and backend services.

A local `.env` file may be required inside the frontend directory depending on the setup.

Example environment variables may include:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Do **not** commit real API keys, service role keys, or private environment variables to GitHub.

---

## 🌟 Main Application Modules

### 📊 Dashboard

Provides a central overview of lab-related activity and navigation for users.

### 📝 Reports

Allows PhD students to submit and manage weekly progress reports.

### 📚 Papers

Supports research paper tracking and organization.

### ✅ Kanban

Provides a task management board for organizing work items and project progress.

### 🖥️ Server Reservations

Allows users to reserve lab servers for research or development work.

### 🧪 Equipment Reservations

Supports scheduling and tracking lab equipment usage.

### ✈️ Travel Reimbursement

Provides a workflow for submitting travel-related reimbursement requests.

### 👥 Classes and Lab Management

Includes pages for managing lab-related academic and administrative information.

### 🔐 Authentication

Includes login, signup, forgot password, and reset password workflows.

---

## 🔁 Git Workflow

During team development, the project followed a structured Git workflow.

- Pull the latest changes from `develop` into your working branch daily.
- After pulling new changes, run:

```bash
npm install
```

or:

```bash
npm i
```

- All commits should be made to setup, feature, or bug branches.
- Commits should not be made directly to `develop`.
- New work should be submitted through a Pull Request into `develop`.
- All commits should be reviewed before merging.

### Branch Naming Convention

```text
feature/<name>   → new feature
bug/<name>       → bug fix
setup/<name>     → environment or configuration changes
```

Examples:

```text
feature/reports-page
bug/login-validation
setup/docker-config
```

---

## 🎯 Learning Objectives

This project helped reinforce several software engineering and full-stack development concepts:

- Building a production-style web application with Next.js and React
- Designing role-based dashboards for multiple user types
- Implementing authentication and secure database access
- Working with Supabase, PostgreSQL, and backend API routes
- Structuring a large team project through Agile sprints
- Writing formal software engineering documentation
- Deploying a web application to Vercel
- Managing collaboration through GitHub branches and pull requests
- Presenting a final product through reports, demos, and formal reviews

---

## 🚀 Future Enhancements

Potential improvements for future versions include:

- Improved notification system for reports, reservations, and task updates
- Expanded analytics dashboard for supervisors
- More detailed research progress tracking
- Calendar integration for lab reservations
- Enhanced admin controls for managing users and permissions
- More automated testing across frontend and backend modules
- Improved accessibility and responsive design
- Better separation between production, test, and development environments

---

## 🙏 Acknowledgements

This project was developed for the **Robotic Vision Laboratory at The University of Texas at Arlington** as part of the Senior Design sequence.

Special thanks to the project sponsor, course staff, and team members who contributed to the planning, design, development, testing, and documentation of the PhD Student Manager platform.

---

## 👨‍💻 Author Note

This repository is a personalized portfolio and documentation version of the PhD Student Manager project, maintained by **Dev Patel** (me).

The original project was developed collaboratively by **Team GoalGetters**, a six-person senior design team at **The University of Texas at Arlington**.
