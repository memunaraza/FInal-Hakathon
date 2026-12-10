# Sahulat Services Platform

Sahulat is a home and health services marketplace with customer, provider, and admin workflows.

## Run locally

Backend setup, environment variables, API reference, MongoDB transaction requirements, seed data, and Postman instructions are in [server/README.md](./server/README.md).

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

In another terminal:

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

The client uses `http://localhost:5173` by default and the API uses `http://localhost:5000/api`. Set `VITE_API_URL` in the client environment when deploying.

Notifications and booking updates are stored in MongoDB and retrieved through REST polling. The application does not implement WebSockets or real-time delivery.

The frontend includes customer, provider, and admin workspaces with dark/light themes, English/Urdu navigation, booking and wallet flows, and API-backed admin analytics. See [client/README.md](./client/README.md) for routes, setup, integration notes, and current API limitations.
