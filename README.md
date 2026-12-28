# Daymark · Employee Management System

[![Daymark checks](https://github.com/rashmiranjanaiet/employee-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/rashmiranjanaiet/employee-management-system/actions/workflows/ci.yml)

Daymark brings the employee directory, attendance, leave requests and hiring reports into one workspace. Switch between four demo accounts to follow a request from an employee to their manager.

**[Run in VS Code](README-VSCODE.md)** · [Keep data with MySQL](deployment_guide.md) · [Architecture](architecture_overview.md)

![Daymark workforce overview with hiring activity, department counts and a searchable list of recent hires](docs/overview.png)

## Run the demo

Install Git, **JDK 21** and **Node.js 24** with npm. The [VS Code guide](README-VSCODE.md) includes installation, updates, troubleshooting and a two-terminal setup for editing Java and React.

```bash
git clone https://github.com/rashmiranjanaiet/employee-management-system.git
cd employee-management-system
node scripts/demo.mjs
```

Open [Daymark on your computer](http://127.0.0.1:5173) when Vite prints the local address. Choose a role below the sign-in form, or use the username below with the demo password `daymark123`.

| Demo role | Username | Try this |
| --- | --- | --- |
| Admin | `admin` | Add a department, create an employee, and assign a login. |
| HR | `people` | Search the directory, update a profile, or export a hiring report. |
| Manager | `manager` | Review the Engineering team and approve a request. |
| Employee | `employee` | Check in, check out, or request leave. |

The demo uses **36 fictional employees** across five departments. All demo edits disappear when the API stops. Press **Ctrl+C** to stop both services. For saved records, use the [Docker and MySQL setup](deployment_guide.md), which starts with an empty directory and its own administrator password.

## Explore the workspace

- **Hiring activity** groups recorded hire dates into six or twelve calendar months. The current month runs through today. **Export CSV** downloads the visible totals, active staff breakdown and monthly counts.
- **Directory** searches names and email addresses. Open a name to inspect the employee record. Managers see their department in the directory and overview.
- **Attendance** records check-in and check-out times. The team view includes a date-range CSV export. The application uses India Standard Time and displays salaries in INR.
- **Leave** routes employee requests to the department manager and manager requests to an administrator. The [walkthrough](README-VSCODE.md#try-a-complete-leave-request) takes you through both sides of a review.

## Architecture

React 19 and TypeScript render the workspace. Vite in development and Nginx in Docker forward `/api` to Spring Boot 3.4 on Java 21. The backend handles authentication, roles and business rules. Spring Data JPA writes to H2 for the demo or MySQL 8.4 for persistent storage.

[![Architecture diagram showing sign-in, HR workflows, API services and data access](docs/architecture.png)](docs/architecture.png)

[Open the full-resolution diagram](docs/architecture.png) · [Trace a request through the code](architecture_overview.md)

## Project background

Daymark adapts [ARUNAGIRINATHAN-K’s Employee Management System](https://github.com/ARUNAGIRINATHAN-K/employee-management-system). This version adds a new sign-in experience, responsive navigation, monthly hiring analytics, CSV reporting, an isolated demo, VS Code tasks and end-to-end API checks.

The supplied architecture image is a [GitDiagram export of the source project](https://gitdiagram.com/arunagirinathan-k/employee-management-system). The [illustration notes](docs/artwork.md) describe the Daymark sign-in artwork. The source archive included no license file. No new license is asserted for the upstream code.
