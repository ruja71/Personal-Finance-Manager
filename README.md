# Personal Finance Manager

> Modern, secure, fully offline desktop application for personal finance management.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Tauri](https://img.shields.io/badge/Tauri-v2-blue.svg)](https://tauri.app)
[![Rust](https://img.shields.io/badge/Rust-1.77+-orange.svg)](https://rust-lang.org)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev)
[![VirusTotal](https://img.shields.io/badge/VirusTotal-1%2F70%20clean-brightgreen.svg)](https://www.virustotal.com)

---

**Srpski** | [English](#english)

Desktop aplikacija za praćenje ličnih finansija. Podaci ostaju isključivo na vašem računaru — nema cloud servera, nema slanja podataka.

![Dashboard](screenshots/dashboard-dark.png)

### Mogućnosti

- **Praćenje prihoda i rashoda** — kategorije, opisi, napomene, tagovi
- **Mesečni budžeti** — postavljanje limita, automatska upozorenja, iskorišćenost
- **Ciljevi štednje** — praćenje napretka ka ciljevima
- **Ponavljajuće transakcije** — dnevno, nedeljno, mesečno, kvartalno, godišnje
- **Analitika i izveštaji** — grafikoni (Chart.js), filtriranje po periodu i kategoriji
- **Izvoz podataka** — CSV, XLSX, PDF formati
- **Rezervne kopije** — automatski backup i obnova podataka
- **Zaštita** — PIN/lozinka, AES-256-GCM enkripcija, tajmaut sesije
- **14 jezika** — srpski, engleski, nemački, ruski, španski, francuski, italijanski, portugalski, kineski, japanski, korejski, arapski, turski, poljski
- **Tamni i svetli režim** — prilagođavanje izgleda

### Bezbednost

- Svi podaci se čuvaju lokalno u SQLite bazi sa AES-256-GCM enkripcijom
- PIN/lozinka se hashuje sa Argon2id (Memory: 19456 KiB, Iterations: 2, Parallelism: 1)
- Rate limiting zaštita od brute-force napada
- Zero network telemetry — aplikacija nikad ne komunicira sa internetom
- Identifikovana i zakrpljena 4 bezbednosna problema (pogledajte [SECURITY.md](SECURITY.md))

![Settings](screenshots/settings-dark.png)

### Preuzimanje

Preuzmite najnoviju verziju iz [Releases](../../releases) sekcije.

| Format | Opis |
|--------|------|
| `Personal Finance Manager_1.0.0_x64-setup.exe` | NSIS installer za Windows |
| `finansije-pwa.exe` | Portable executable (bez instalacije) |

### VirusTotal rezultat

Skeniran je sa [VirusTotal](https://www.virustotal.com/gui/file/a9b2982025fe4b01dc4fd7cc63d567651908934adbf2ebc5dee7e5a1ddb605ee) — **1/70** detekcija (false positive od SecureAge, poznat po agresivnim heuristikama za NSIS buildove).

![VirusTotal](screenshots/virustotal-clean.png)

### Pokretanje iz izvornog koda

#### Zahtevi

- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://rust-lang.org/tools/install) (stable toolchain)
- [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) (WebView2, Visual Studio Build Tools)

```bash
# Klonirajte repozitorijum
git clone https://github.com/YOUR_USERNAME/Personal-Finance-Manager.git
cd Personal-Finance-Manager

# Instalirajte zavisnosti
npm install

# Pokrenite u razvojnom režimu
npm run tauri dev

# Napravite build
npm run tauri build
```

### Struktura projekta

```
├── src/                    # React/TypeScript frontend
│   ├── views/              # Stranice (Dashboard, Transakcije, Budžeti...)
│   ├── services/           # Logika (analitika, export, recurring)
│   ├── security/           # Enkripcija, auth, rate limiting
│   ├── modules/i18n/       # Prevodi (14 jezika)
│   └── __tests__/          # Testovi (104 frontend + 19 backend)
├── src-tauri/              # Rust backend (Tauri v2)
│   └── src/                # Auth, crypto, commands, database
├── scripts/                # Build skripte
└── screenshots/            # Screenshot-ovi aplikacije
```

### Testovi

```bash
npm test              # Pokreni sve testove
npm run test:watch    # Watch mod
npm run test:coverage # Coverage izveštaj
```

---

# English

A modern, secure, fully offline desktop application for personal finance management. All data stays on your device — no cloud servers, no data collection.

![Dashboard](screenshots/dashboard-dark.png)

### Features

- **Income & expense tracking** — categories, descriptions, notes, tags
- **Monthly budgets** — set limits, automatic warnings, utilization tracking
- **Savings goals** — progress tracking toward financial goals
- **Recurring transactions** — daily, weekly, monthly, quarterly, yearly
- **Analytics & reports** — Chart.js visualizations, filter by period and category
- **Data export** — CSV, XLSX, PDF formats
- **Backup & restore** — automatic backup and data recovery
- **Security** — PIN/password protection, AES-256-GCM encryption, session timeout
- **14 languages** — Serbian, English, German, Russian, Spanish, French, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Turkish, Polish
- **Dark & light mode** — customize the appearance

### Security

- All data stored locally in SQLite database with AES-256-GCM encryption
- PIN/password hashed with Argon2id (Memory: 19456 KiB, Iterations: 2, Parallelism: 1)
- Rate limiting protection against brute-force attacks
- Zero network telemetry — the app never communicates with the internet
- 4 security vulnerabilities identified and patched (see [SECURITY.md](SECURITY.md))

![Settings](screenshots/settings-dark.png)

### Download

Download the latest version from the [Releases](../../releases) section.

| Format | Description |
|--------|-------------|
| `Personal Finance Manager_1.0.0_x64-setup.exe` | NSIS installer for Windows |
| `finansije-pwa.exe` | Portable executable (no installation required) |

### VirusTotal

Scanned with [VirusTotal](https://www.virustotal.com/gui/file/a9b2982025fe4b01dc4fd7cc63d567651908934adbf2ebc5dee7e5a1ddb605ee) — **1/70** detections (false positive from SecureAge, known for aggressive heuristics on NSIS builds).

![VirusTotal](screenshots/virustotal-clean.png)

### Building from source

#### Requirements

- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://rust-lang.org/tools/install) (stable toolchain)
- [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) (WebView2, Visual Studio Build Tools)

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/Personal-Finance-Manager.git
cd Personal-Finance-Manager

# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

### Project structure

```
├── src/                    # React/TypeScript frontend
│   ├── views/              # Pages (Dashboard, Transactions, Budgets...)
│   ├── services/           # Logic (analytics, export, recurring)
│   ├── security/           # Encryption, auth, rate limiting
│   ├── modules/i18n/       # Translations (14 languages)
│   └── __tests__/          # Tests (104 frontend + 19 backend)
├── src-tauri/              # Rust backend (Tauri v2)
│   └── src/                # Auth, crypto, commands, database
├── scripts/                # Build scripts
└── screenshots/            # Application screenshots
```

### Tests

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, Material UI, Chart.js, Zustand |
| Backend | Rust, Tauri v2, rusqlite, aes-gcm, argon2 |
| Database | SQLite (embedded, no server) |
| Export | CSV, XLSX (xlsx-js-style), PDF (jsPDF + jspdf-autotable) |

### License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
