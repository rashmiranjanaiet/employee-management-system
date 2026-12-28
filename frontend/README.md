# Daymark frontend

The frontend uses React, TypeScript, Vite and Material UI. Local fonts and the sign-in illustration ship with the app.

For a first run, open the **repository root** in VS Code and follow the [setup guide](../README-VSCODE.md). To work just on the web client with the demo API already running on port 8080, run these commands from the repository root.

```bash
cd frontend
npm ci
npm run dev -- --mode demo
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite forwards `/api` to Spring Boot. Plain `npm run dev` hides the demo buttons. The Docker build uses Nginx and a same-origin `/api` proxy.

## Check the frontend

From the `frontend` directory, run both checks.

```bash
npm run lint
npm run build
```

The build output goes into `frontend/dist`. An optional `VITE_API_URL` overrides the default API base and must include `/api`. Keep secrets out of browser environment variables.
