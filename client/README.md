# SAHULAT — Electric Citrus Frontend

A complete React + Vite frontend for **Sahulat**, a Pakistani home, health, utility errands, and tutoring services marketplace built with the **Electric Citrus** design system and integrated directly with the Node/Express/MongoDB/Socket.IO backend.

## Design System — Electric Citrus
- **Primary Acid Lime:** `#D5FF36`
- **Deep Black:** `#171917`
- **Graphite:** `#30352F`
- **Off White:** `#F4F3EB`
- **Pure White:** `#FFFFFF`
- **Muted Grey:** `#9A9E96`
- **Border:** `#DADDD3`
- **Semantic:** Success `#3A9D66`, Warning `#E7A93B`, Danger `#D94C4C`
- **Typography:** `Space Grotesk` (display/headings), `Inter` (body), `JetBrains Mono` (tracking IDs, receipts, tabular numbers).

## Tech Stack
- React 18 + Vite 5
- Tailwind CSS 3
- React Router DOM 6
- Axios (in-memory JWT access token + httpOnly refresh cookie rotation)
- React Hook Form + Zod
- Socket.IO Client (real-time notifications, booking status updates, incoming jobs, and admin alerts)
- Recharts (analytics & customer activity)
- Framer Motion (reduced-motion aware transitions)
- Lucide React & `qrcode.react`

## Setup & Run
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

### Environment Variables (`client/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Scripts
- `npm run dev` — Start Vite dev server on `http://localhost:5173`
- `npm run build` — Build optimized production bundle to `dist/`
- `npm run preview` — Preview production build locally

## Documentation
- [Frontend Route Documentation](./docs/ROUTES.md)
- [API Integration Report](./docs/API_INTEGRATION_REPORT.md)
- [Testing Report](./docs/TESTING_REPORT.md)
