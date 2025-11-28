# Kupon - Evidencija Blokova Priznanica

Aplikacija za evidenciju zaduženih blokova priznanica i internet kodova.

## 🚀 Tech Stack

- **Frontend**: React + Vite + TypeScript
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Neon Cloud)
- **Design**: Apple-like minimalistički dizajn

## 📋 Funkcionalnosti

### Agenti
- Dodavanje novih agenata (radnika)
- Pregled liste svih agenata
- Detalji agenta sa historijom zaduženih blokova

### Blokovi
- Kreiranje novih blokova priznanica
- Automatsko generisanje slipova za svaki blok
- Filter blokova po agentu
- Pregled detalja bloka sa svim slipovima

### Slipovi (Priznanice)
- Praćenje svakog slipa sa:
  - 3 primjerka (žuti, bijeli, roze)
  - Rezervacioni kod i status poklapanja
  - Iznos i status poklapanja
  - Datum provjere
- Automatsko čuvanje promjena

### Internet Kodovi
- Kreiranje range-ova kodova
- Pregled svih kodova u range-u
- Označavanje pojedinačnih kodova kao iskorištenih

## 🛠️ Instalacija i Pokretanje

### Prerequisites
- Node.js (v18 ili noviji)
- npm ili pnpm

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend će biti dostupan na: **http://localhost:3000**

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend će biti dostupan na: **http://localhost:5173**

## 📁 Struktura Projekta

```
kupon/
├── backend/
│   ├── src/
│   │   ├── app.ts              # Glavni Express app
│   │   ├── db/
│   │   │   └── db.ts           # PostgreSQL konekcija
│   │   ├── migrations/         # Database migracije
│   │   ├── routes/             # API rute
│   │   └── controllers/        # Business logika
│   ├── .env                    # Environment varijable
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # React stranice
│   │   ├── components/         # React komponente
│   │   ├── api/                # API klijent funkcije
│   │   ├── styles/             # CSS stilovi
│   │   └── types/              # TypeScript tipovi
│   └── package.json
│
└── plan.md                     # Detaljan plan projekta
```

## 🔗 API Endpoints

### Agenti
- `GET /api/agents` - Lista svih agenata
- `POST /api/agents` - Kreiranje novog agenta
- `GET /api/agents/:id` - Detalji agenta

### Blokovi
- `GET /api/blocks` - Lista blokova
- `POST /api/blocks` - Kreiranje novog bloka
- `GET /api/blocks/:id` - Detalji bloka

### Slipovi
- `GET /api/slips` - Lista slipova
- `PATCH /api/slips/:id` - Ažuriranje slipa

### Internet Kodovi
- `GET /api/internet-code-ranges/ranges` - Lista range-ova
- `POST /api/internet-code-ranges/ranges` - Kreiranje range-a
- `GET /api/internet-code-ranges/codes` - Lista kodova
- `PATCH /api/internet-code-ranges/codes/:id/use` - Označavanje koda kao iskorištenog

## 🎨 Design

Aplikacija koristi minimalistički Apple-like dizajn sa:
- System font stack (-apple-system)
- Svijetla neutralna pozadina (#f5f5f7)
- Zaobljene kartice sa blagim shadow-om
- Pill-shaped dugmad
- Suptilne hover animacije

## 📝 Napomene

- Backend server automatski loguje sve SQL upite
- Frontend automatski čuva sve promjene na slipovima
- Baza podataka je hostovana na Neon Cloud
- Aplikacija koristi TypeScript za tip-safety

## ✅ Status

Aplikacija je **potpuno funkcionalna** i spremna za produkciju!
