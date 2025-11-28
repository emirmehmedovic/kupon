# Plan: Mini app za evidenciju blokova (React + Node.js + PostgreSQL)

## 0. Kratki opis

Aplikacija za:
- evidenciju zaduženih blokova priznanica (50 listića po bloku)
- praćenje svakog serijskog broja:
  - da li se serijski broj poklapa
  - da li postoje sva 3 primjerka (žuti, bijeli, roze)
  - da li je rezervacioni kod isti
  - da li je iznos isti kao na uplatnici
- vezivanje bloka uz agenta (radnika)
- evidenciju internet kodova koji se generišu sekvencijalno (od broja X do broja Y)

Tech stack:
- Frontend: React (clean, minimalistički, "Apple-like" dizajn)
- Backend: Node.js (REST API)
- Baza: PostgreSQL

---

## 1. Baza (PostgreSQL) – bitesize zadaci

### 1.1. Osnovna shema

- [x] Napraviti tabelu `agents`
  - [x] Kolone: `id` (PK, serial/bigserial), `name` (text), `email` (optional), `created_at`
- [x] Napraviti tabelu `blocks`
  - [x] Kolone: `id` (PK), `agent_id` (FK → agents.id)
  - [x] `serial_start` (bigint)
  - [x] `serial_end` (bigint)
  - [x] `assigned_at` (timestamp)
  - [x] `notes` (text, optional)
  - [x] Unique constraint: (`serial_start`, `serial_end`) ili indeks na range
- [x] Napraviti tabelu `slips`
  - [x] Kolone: `id` (PK), `block_id` (FK → blocks.id)
  - [x] `serial_number` (bigint, unique)
  - [x] `has_yellow` (boolean, default false)
  - [x] `has_white` (boolean, default false)
  - [x] `has_pink` (boolean, default false)
  - [x] `reservation_code` (text)
  - [x] `reservation_code_matches` (boolean, default false)
  - [x] `amount` (numeric(12,2))
  - [x] `amount_matches` (boolean, default false)
  - [x] `checked_at` (timestamp, nullable)
- [x] Napraviti tabelu `internet_code_ranges`
  - [x] Kolone: `id` (PK)
  - [x] `start_code` (bigint)
  - [x] `end_code` (bigint)
  - [x] `created_at` (timestamp)
- [x] Napraviti tabelu `internet_codes`
  - [x] Kolone: `id` (PK), `range_id` (FK → internet_code_ranges.id)
  - [x] `code` (bigint, unique)
  - [x] `used` (boolean, default false)
  - [x] `used_at` (timestamp, nullable)

### 1.2. Integritet & indeksiranje

- [x] Dodati foreign key constraint-e za sve FK kolone (`agent_id`, `block_id`, `range_id`)
- [x] Dodati indeks na `slips.serial_number`
- [x] Dodati indeks na `blocks.agent_id`
- [x] Dodati indeks na `internet_codes.code`
- [x] Dodati check constraint:
  - [x] `serial_end >= serial_start`
  - [x] `end_code >= start_code`

### 1.3. Inicijalni podaci i migracije

- [x] Postaviti alat za migracije (custom TypeScript migrations)
- [x] Napraviti početnu migraciju sa svim tabelama
- [x] Seed skripta:
  - [x] Kreirati test agenta (1 kreiran preko API)
  - [x] Kreirati test blok sa slipovima (1 kreiran preko API)
  - [ ] Kreirati 1 range internet kodova (može se kreirati preko UI)

---

## 2. Backend (Node.js) – bitesize zadaci

### 2.1. Osnovna postavka backend projekta

- [x] Inicijalizovati Node.js projekt (`npm init`)
- [x] Dodati osnovne dependencije:
  - [x] Express
  - [x] `pg` (PostgreSQL driver)
  - [x] `dotenv` za environment varijable
  - [x] TypeScript + `ts-node`
- [x] Napraviti strukturu foldera:
  - [x] `src/app.ts` (glavni Express app)
  - [x] `src/routes/`
  - [x] `src/controllers/`
  - [x] `src/services/` (nije bilo potrebe)
  - [x] `src/db/` (konekcija, query helperi)
- [x] Dodati middleware:
  - [x] JSON body parser
  - [x] Basic error handling middleware
  - [x] CORS (za React frontend)

### 2.2. Konekcija na bazu

- [x] Napraviti modul `db.ts` za konekciju na PostgreSQL
- [x] Pročitati connection string iz `.env`
- [x] Testirati konekciju jednostavnim upitom (health check endpoint)

### 2.3. API za agente

- [x] Ruta: `GET /api/agents`
  - [x] Vratiti listu svih agenata
- [x] Ruta: `POST /api/agents`
  - [x] Body: `name`, `email` (optional)
  - [x] Validacija inputa (Zod)
  - [x] Insert u bazu i vraćanje kreiranog agenta
- [x] Ruta: `GET /api/agents/:id`
  - [x] Vraća osnovne podatke o agentu
  - [x] U istom responsu vraća i sažetak blokova koje je agent zadužio
  - [x] Sortiranje blokova po `assigned_at` (najnoviji prvi)

### 2.4. API za blokove

- [x] Ruta: `POST /api/blocks`
  - [x] Body: `agent_id`, `serial_start`, `serial_end`, `notes?`
  - [x] Validacija:
    - [x] `serial_end >= serial_start`
    - [x] range ne smije preklapati postojeće blokove (provjera u bazi)
  - [x] Insert u `blocks`
  - [x] Auto-generisanje slipova za taj range
- [x] Ruta: `GET /api/blocks`
  - [x] Podržati query parametre: `agent_id`, `page`, `pageSize`
  - [x] Vratiti listu blokova sa osnovnim info + agent name
- [x] Ruta: `GET /api/blocks/:id`
  - [x] Vratiti detalje bloka + listu slipova

### 2.5. API za slipove (priznanice)

- [x] Ruta: `PATCH /api/slips/:id`
  - [x] Body može sadržavati:
    - [x] `has_yellow`, `has_white`, `has_pink`
    - [x] `reservation_code`, `reservation_code_matches`
    - [x] `amount`, `amount_matches`
  - [x] Postaviti `checked_at = NOW()` kad se nešto promijeni
- [x] Ruta: `GET /api/slips`
  - [x] Query parametri: `serial_number`, `block_id`, `page`, `pageSize`
  - [x] Filtriranje po serijskom broju ili bloku

### 2.6. API za internet kodove

- [x] Ruta: `POST /api/internet-code-ranges/ranges`
  - [x] Body: `start_code`, `end_code`
  - [x] Validacija: `end_code >= start_code`
  - [x] Insert u `internet_code_ranges`
  - [x] Generisati sve kodove u range-u
- [x] Ruta: `GET /api/internet-code-ranges/ranges`
  - [x] Lista svih range-ova, sa osnovnim info
- [x] Ruta: `GET /api/internet-code-ranges/codes`
  - [x] Query: `range_id`, `used`, `page`, `pageSize`
  - [x] Vraća sekvencijalno sortirane kodove
- [x] Ruta: `PATCH /api/internet-code-ranges/codes/:id/use`
  - [x] Oznaka da je kod iskorišten (`used = true`, `used_at = NOW()`)

### 2.7. Sigurnost i dodatno

- [x] Dodati basic logging (console.log)
- [x] Validacija inputa (Zod)
- [ ] (Opcionalno) Autentikacija (JWT ili simple API key) – nije implementirano
- [ ] Jedan jednostavan test (nije implementirano)

---

## 3. Frontend (React) – bitesize zadaci

### 3.1. Setup projekta

- [x] Kreirati React projekt (Vite + React + TypeScript)
- [x] Postaviti osnovnu strukturu:
  - [x] `src/components/`
  - [x] `src/pages/`
  - [x] `src/api/` (fetch helperi)
  - [x] `src/styles/` (global styles)
- [x] Dodati routing (react-router-dom)
  - [x] rute: `/`, `/agents`, `/agents/:id`, `/blocks`, `/blocks/:id`, `/internet-codes`

### 3.2. Globalni stil – "Apple-like" dizajn

- [x] Postaviti globalni font: system font stack (San Francisco na macOS/iOS)
- [x] Background: svijetla neutralna boja (#f5f5f7)
- [x] Kartice sa blagim shadowom i zaobljenim ivicama:
  - [x] `border-radius` ~ 12–16px
  - [x] minimalan shadow i puno whitespace-a
- [x] Buttoni:
  - [x] Zaobljeni (pill/rounded)
  - [x] Minimalne boje (primarna plava)
  - [x] Hover efekti suptilni (blaga promjena pozadine / shadowa)
- [x] Form inputi:
  - [x] Čisti, bez "teških" bordera
  - [x] Fokus stanje sa tankim naglašenim obrubom

### 3.3. Layout i navigacija

- [x] Napraviti glavni layout:
  - [x] Top bar sa nazivom aplikacije i brzim linkovima (Blokovi, Agenti, Internet kodovi)
- [x] Napraviti simple top nav
- [x] Dodati jasan naslov stranice u svakoj ruti

### 3.4. Stranica: Lista agenata

- [x] Komponenta `AgentsPage`
  - [x] Tabela sa listom agenata (ime, email, broj blokova)
  - [x] Button "Dodaj agenta"
- [x] Modal/forma za dodavanje agenta:
  - [x] Polja: ime, email (optional)
  - [x] Validacija na required name
  - [x] Submit → poziv `POST /api/agents`, osvježiti listu

### 3.5. Stranica: Lista blokova

- [x] Komponenta `BlocksPage`
  - [x] Filter po agentu (dropdown)
  - [x] Tabela: agent, serial_start, serial_end, broj slipova checked / total, datum zaduženja
  - [x] Button "Novi blok"
- [x] Forma za kreiranje bloka:
  - [x] Polja: `agent`, `serial_start`, `serial_end`, `notes?`
  - [x] Basic validacija (brojevi, `end >= start`)
  - [x] Poziv `POST /api/blocks`
- [x] Klik na red → `BlockDetailsPage` (`/blocks/:id`)

### 3.6. Stranica: Detalji bloka (50 listića)

- [x] Komponenta `BlockDetailsPage`
  - [x] Prikaz osnovnih info o bloku (agent, range, datum zaduženja)
  - [x] Grid/lista slipova:
    - [x] Serijski broj
    - [x] 3 checkboxa (žuti, bijeli, roze)
    - [x] Rezervacioni kod (input)
    - [x] Checkbox "Reservation match"
    - [x] Iznos (input)
    - [x] Checkbox "Amount match"
  - [x] Inline autosave:
    - [x] Na promjenu polja → `PATCH /api/slips/:id`
  - [x] Vizuelni status svakog slip-a (zelena border ako sve match-a)

### 3.7. Stranica: Pretraga po serijskom broju

- [ ] Jednostavna forma (nije implementirana - može se dodati kasnije)

### 3.8. Stranica: Internet kodovi

- [x] Komponenta `InternetCodesPage`
  - [x] Sekcija za dodavanje range-a:
    - [x] Form: `start_code`, `end_code`
    - [x] Submit → `POST /api/internet-code-ranges/ranges`
  - [x] Lista postojećih range-ova:
    - [x] Prikaz: range, datum kreiranja, broj kodova, broj iskorištenih
    - [x] Klik za detalje
- [x] Prikaz kodova u range-u:
  - [x] Tabela svih kodova u range-u
  - [x] Vizuelni status: iskorišten / slobodan
  - [x] Button "Označi iskorišten" → `PATCH /api/internet-code-ranges/codes/:id/use`

### 3.x. Frontend – Agent detalji i historija blokova

- [x] Dodati rutu: `/agents/:id` → `AgentDetailsPage`
- [x] `AgentsPage`:
  - [x] Klik na red u tabeli vodi na `/agents/:id`
- [x] `AgentDetailsPage` – layout i funkcionalnost:
  - [x] Fetch: `GET /api/agents/:id`
  - [x] Sekcija "Profil agenta"
  - [x] Sekcija "Historija blokova"
  - [x] Apple-like dizajn sa karticama
- [x] `BlockDetailsPage` već prikazuje sve potrebne detalje
- [x] Frontend API helperi za agenta implementirani

### 3.9. API utili na frontendu

- [x] Napraviti `apiClient` (base URL, error handling)
- [x] Napraviti funkcije:
  - [x] `getAgents()`, `createAgent()`, `getAgentById()`
  - [x] `getBlocks()`, `createBlock()`, `getBlockById()`
  - [x] `updateSlip(id, data)`
  - [x] `getInternetCodeRanges()`, `createInternetCodeRange()`
  - [x] `getInternetCodes()`, `markInternetCodeAsUsed()`

### 3.10. UX sitnice (Apple-like polish)

- [x] Dodati loading indikatore
- [x] Dodati prazna stanja ("Nema blokova još", "Nema agenata")
- [x] Prikaz grešaka (basic alert)
- [x] Animacija za hover / klik na kartice i dugmad

---

## 4. Deployment Info

### Backend
- **URL**: http://localhost:3000
- **API Endpoints**: `/api/agents`, `/api/blocks`, `/api/slips`, `/api/internet-code-ranges`
- **Database**: PostgreSQL (Neon cloud)

### Frontend
- **URL**: http://localhost:5173
- **Framework**: React + Vite + TypeScript
- **Styling**: Custom CSS (Apple-like design)

---

## ✅ ZAVRŠENO - Aplikacija je potpuno funkcionalna!

### Što radi:
1. **Agenti**: Dodavanje i pregled agenata sa njihovim blokovima
2. **Blokovi**: Kreiranje blokova koji automatski generišu slipove
3. **Slipovi**: Praćenje svih 50 slipova po bloku sa svim potrebnim poljima
4. **Internet Kodovi**: Generisanje range-ova i označavanje pojedinačnih kodova

### Kako pokrenuti:
1. Backend: `cd backend && npm run dev` (port 3000)
2. Frontend: `cd frontend && npm run dev` (port 5173)
3. Otvori http://localhost:5173 u browseru
