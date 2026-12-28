# Keep your data with Docker and MySQL

Use this option for a local workspace that survives restarts. The [quick demo](README-VSCODE.md) runs independently and starts fresh each time. These instructions are for a local machine with Docker Desktop, Docker Compose and Node.js 24.

## First launch

1. Start Docker Desktop and wait for the engine to be ready. Open a terminal at the project root.
2. Generate local credentials once, check the configuration and build the three services.

```bash
docker --version
docker compose version
docker info
node scripts/configure-mysql.mjs
docker compose config --quiet
docker compose up -d --build
docker compose ps
node --env-file=.env scripts/check-mysql.mjs
```

The last command waits for the API and checks login through Nginx. It uses the initial administrator password. After changing that password, verify with the browser instead.

3. Open **.env** in VS Code. Use the value to the right of `ADMIN_PASSWORD=` to sign in as `admin` at [http://127.0.0.1:8081](http://127.0.0.1:8081). This page has no demo buttons.
4. Choose **Departments → Add Department → Save Department**. Then choose **Employees → Add Employee**, fill in the required fields and click **Save Profile**. Open the employee with the eye icon and choose **Set Login Account** to link sign-in credentials. Attendance and leave require this link.

## Stop and restart

```bash
docker compose down
```

Compose keeps MySQL in the `db_data` volume. Keep the same checkout folder, Docker context and `.env` file to reuse it. Removing the volume deletes the records.

```bash
docker compose up -d --build
docker compose ps
```

## Diagnose a startup problem

```bash
docker compose ps -a
docker compose logs --tail=100 db
docker compose logs --tail=100 backend
docker compose logs --tail=100 frontend
```

- A temporary 502 can occur while Spring starts. Wait for the backend to start and refresh.
- An existing database keeps the passwords from its first initialization. Restore its original `.env` if credentials no longer match. Running the generator again leaves existing files untouched.
- If port 8081 is busy on macOS, use `lsof -nP -iTCP:8081 -sTCP:LISTEN` to identify the other application. Stop it normally before restarting Compose.
- Git stores the code. It does not back up Docker volumes or local secrets. Back up records and credentials separately. Keep `.env` private.

## Configuration

| Variable | Used for |
| --- | --- |
| `MYSQL_ROOT_PASSWORD` | MySQL initialization |
| `MYSQL_PASSWORD` | The limited database account `ems_db_user` |
| `JWT_SECRET` | Signing sessions in the persistent workspace |
| `ADMIN_PASSWORD` | First login for the initial administrator |

Only the web port is published on the local loopback interface. The workflow in [ci.yml](.github/workflows/ci.yml) builds the stack with temporary credentials on GitHub's runner, checks the dashboard and stops the containers. It does not deploy the app.
