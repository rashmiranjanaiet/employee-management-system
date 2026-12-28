# How Daymark works

[Project home](README.md) · [VS Code setup](README-VSCODE.md) · [Full-resolution diagram](docs/architecture.png)

The diagram follows the original application's main modules. Daymark adds a demo database, monthly hiring counts, a report download and a launcher. The files below show where to change each part.

![Access, workflows, services and data layers](docs/architecture.png)

## From sign-in to the dashboard

1. [Login.tsx](frontend/src/pages/auth/Login.tsx) submits a username and password to `POST /api/auth/login`. The demo buttons call the same API.
2. [AuthenticationController](src/main/java/com/ems/employee_management_system/controller/AuthenticationController.java) calls the authentication service. On success, [AuthContext](frontend/src/context/AuthContext.tsx) stores the token, roles and linked employee ID in browser local storage.
3. [AppRoutes](frontend/src/routes/AppRoutes.tsx) opens the overview for administrators, HR and managers. Employees start on their profile. [DashboardLayout](frontend/src/layouts/DashboardLayout.tsx) shows the links for the current role.
4. [The HTTP client](frontend/src/services/api.ts) attaches the bearer token. [JwtFilter](src/main/java/com/ems/employee_management_system/config/JwtFilter.java) validates it. Spring checks controller permissions and the services apply department or ownership rules.
5. [DashboardServiceImpl](src/main/java/com/ems/employee_management_system/service/impl/DashboardServiceImpl.java) reads counts and salary averages. [EmployeeRepository](src/main/java/com/ems/employee_management_system/repository/EmployeeRepository.java) groups hire dates. The service fills missing months with zero. Managers without a department receive a forbidden response.
6. [Dashboard.tsx](frontend/src/pages/dashboard/Dashboard.tsx) renders the data and [csv.ts](frontend/src/utils/csv.ts) creates a download in the browser. The selected period changes hiring counts only. The other metrics describe the current directory.

## Common requests

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Start a session |
| GET | `/api/dashboard/stats` | Read overview totals and hiring counts |
| GET | `/api/employees?search=ira&page=0&size=10` | Search the directory |
| POST | `/api/employees/{id}/account` | Assign a sign-in to an employee |
| GET | `/api/departments/list` | List department choices |
| POST | `/api/attendance/clock-in` or `/api/attendance/clock-out` | Record a shift |
| POST | `/api/leaves` | Request leave or remote work |
| GET | `/api/leaves/pending` | List requests waiting for review |
| PUT | `/api/leaves/{id}/approve` or `/api/leaves/{id}/reject` | Decide a request |

## Storage and startup

| Mode | Browser | Backend | Database |
| --- | --- | --- | --- |
| Local demo | Vite on `127.0.0.1:5173` | Spring Boot on `127.0.0.1:8080` | In-memory H2, reset at startup |
| Docker Compose | Nginx on `127.0.0.1:8081` | `backend:8080` on the Compose network | MySQL on `db:3306` with a named volume |

[DatabaseSeeder](src/main/java/com/ems/employee_management_system/config/DatabaseSeeder.java) creates missing roles, the first administrator and shift defaults. Only the `demo` profile loads [DemoWorkspace](src/main/java/com/ems/employee_management_system/config/DemoWorkspace.java), which explicitly creates an embedded database. Hibernate manages the tables. Neither setup needs a manual SQL import.

## Relationships

```mermaid
erDiagram
    DEPARTMENT ||--o{ EMPLOYEE : contains
    USER o|--o| EMPLOYEE : represents
    USER ||--o{ USER_ROLES : has
    ROLE ||--o{ USER_ROLES : grants
    EMPLOYEE ||--o{ ATTENDANCE : records
    EMPLOYEE ||--o{ LEAVE_REQUEST : submits
    USER o|--o{ LEAVE_REQUEST : reviews
```
