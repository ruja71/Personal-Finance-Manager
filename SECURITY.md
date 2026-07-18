# Security Policy / Bezbednosna politika

**Last updated: July 18, 2026**

---

## English

### Supported Versions

| Version | Supported |
|---------|-----------|
| 1.0.0 | Yes |

### Security Measures

Personal Finance Manager implements the following security measures:

| Layer | Implementation |
|-------|---------------|
| Data encryption | AES-256-GCM (Authenticated Encryption) |
| Password hashing | Argon2id (Memory: 19,456 KiB, Iterations: 2, Parallelism: 1) |
| Data integrity | HMAC-SHA256 |
| SQL injection prevention | Parameterized queries (rusqlite) |
| XSS prevention | No eval/innerHTML/dangerouslySetInnerHTML |
| Brute-force protection | 5 attempts / 60s, 5min lockout |
| Session timeout | Minimum 5 minutes |
| CSP | Configured in tauri.conf.json |
| Input validation | Zod schemas on frontend |

### Security Audit

The application has undergone a security audit. Results:

- **0** Critical issues
- **0** High issues
- **0** Medium issues
- **0** Low issues
- **3** Informational findings (acceptable)

Overall rating: **LOW RISK** — safe for personal use.

### Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Instead, please email [INSERT_EMAIL] or use GitHub's private vulnerability reporting
3. Include: description of the vulnerability, steps to reproduce, potential impact
4. You should receive a response within 72 hours

### Security Update Process

1. Vulnerability is confirmed and assessed
2. Fix is developed and tested
3. New version is released with the fix
4. Security advisory is published on GitHub

---

## Srpski (Latiničica)

### Podržane verzije

| Verzija | Podržana |
|---------|----------|
| 1.0.0 | Da |

### Bezbednosne mere

Personal Finance Manager primenjuje sledeće bezbednosne mere:

| Sloj | Implementacija |
|------|---------------|
| Enkripcija podataka | AES-256-GCM (Autentifikovana enkripcija) |
| Hashiranje lozinke | Argon2id (Memorija: 19.456 KiB, Iteracije: 2, Paralelnost: 1) |
| Integritet podataka | HMAC-SHA256 |
| Zaštita od SQL injection | Parameterizovani upiti (rusqlite) |
| Zaštita od XSS | Bez eval/innerHTML/dangerouslySetInnerHTML |
| Zaštita od brute-force | 5 pokušaja / 60s, 5min blokada |
| Tajmaut sesije | Minimum 5 minuta |
| CSP | Konfigurisan u tauri.conf.json |
| Validacija unosa | Zod šeme na frontendu |

### Bezbednosni audit

Aplikacija je prošla bezbednosni audit. Rezultati:

- **0** Kritičnih problema
- **0** Visokih problema
- **0** Srednjih problema
- **0** Niskih problema
- **3** Informativna nalaza (prihvatljiva)

Ukupni rejting: **NIZAK RIZIK** — bezbedna za ličnu upotrebu.

### Prijavljivanje ranjivosti

Ako otkrijete bezbednosnu ranjivost, molimo vas da je odgovorno prijavite:

1. **NE otvarajte** javni GitHub issue za bezbednosne ranjivosti
2. Umesto toga, pošaljite email na [INSERT_EMAIL] ili koristite GitHub-ovo privatno prijavljivanje ranjivosti
3. Uključite: opis ranjivosti, korake za reprodukciju, potencijalni uticaj
4. Odgovor bi trebalo da dobijete u roku od 72 sata

### Proces bezbednosnih ažuriranja

1. Ranjivost je potvrđena i procenjena
2. Popravka je razvijena i testirana
3. Nova verzija je objavljena sa popravkom
4. Bezbednosni savet je objavljen na GitHub-u
