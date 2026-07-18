# Privacy Policy / Politika privatnosti

**Last updated: July 18, 2026**

---

## English

### 1. Overview

Personal Finance Manager ("the Application") is a desktop application that operates entirely offline. This privacy policy explains how the Application handles your data.

### 2. Data Collection

**The Application does NOT collect, transmit, store, or share any personal data with third parties.**

- No data is sent to external servers
- No analytics or telemetry is collected
- No cookies or tracking technologies are used
- No internet connection is required or used by the Application

### 3. Data Storage

All data entered into the Application is stored exclusively on your local device in an encrypted SQLite database:

- **Encryption**: AES-256-GCM (Authenticated Encryption with Associated Data)
- **Key derivation**: Argon2id (Memory: 19,456 KiB, Iterations: 2, Parallelism: 1)
- **Storage location**: Local file system on your device only
- **Data persistence**: Data remains until you delete it or uninstall the Application

### 4. What Data Is Stored Locally

The Application stores the following data locally on your device:

- Transaction records (income, expenses, categories, amounts, dates)
- Budget configurations and limits
- Savings goals and progress
- Recurring transaction schedules
- Application settings and preferences
- Encrypted PIN/password hash for access protection

### 5. GDPR Compliance (EU Regulation 2016/679)

Under the General Data Protection Regulation (GDPR), this Application:

- **Article 5(1)(c)** — Data minimization: Only the minimum necessary data is stored
- **Article 5(1)(e)** — Storage limitation: Data is stored only on your device and only as long as you choose
- **Article 25** — Data protection by design: Encryption (AES-256-GCM) is applied by default
- **Article 32** — Security of processing: Argon2id password hashing, rate limiting, session timeout
- **Article 44-49** — International transfers: No data leaves your device, so no international transfers occur

Since all data processing occurs locally on your device and no data is transmitted externally, the Application operates in full compliance with GDPR without requiring additional data processing agreements or consent mechanisms for external processing.

### 6. Data Deletion

You can delete all your data at any time by:

- Using the "Factory Reset" feature in Settings (removes all data including PIN)
- Manually deleting the application's database file
- Uninstalling the Application

### 7. Third-Party Services

The Application does **not** integrate with any third-party services, SDKs, or APIs that collect user data.

### 8. Children's Privacy

The Application is not directed at children under 16 years of age. However, since no data is collected or transmitted, the Application does not require parental consent under COPPA or equivalent regulations.

### 9. Changes to This Policy

If this privacy policy is updated, the changes will be published in the project's repository. Continued use of updated versions constitutes acceptance of the updated policy.

### 10. Contact

For questions about this privacy policy, please open an issue on the project's GitHub repository.

---

## Srpski (Latiničica)

### 1. Pregled

Personal Finance Manager ("Aplikacija") je desktop aplikacija koja radi potpuno offline. Ova politika privatnosti objašnjava kako Aplikacija obrađuje vaše podatke.

### 2. Prikupljanje podataka

**Aplikacija NE prikuplja, ne prenosi, ne čuva niti deli lične podatke sa trećim stranama.**

- Nijedan podatak se ne šalje na eksterne servere
- Nema analitike ni telemetrije
- Nema kolačića (cookies) ni tehnologija praćenja
- Aplikacija ne zahteva niti koristi internet konekciju

### 3. Čuvanje podataka

Svi podaci uneti u Aplikaciju čuvaju se isključivo na vašem lokalnom uređaju u enkriptovanoj SQLite bazi:

- **Enkripcija**: AES-256-GCM (Autentifikovana enkripcija sa pratećim podacima)
- **Izvođenje ključa**: Argon2id (Memorija: 19.456 KiB, Iteracije: 2, Paralelnost: 1)
- **Lokacija čuvanja**: samo lokalni fajl sistem na vašem uređaju
- **Trajanje**: Podaci ostaju dok ih vi ne obrišete ili ne deinstalirate Aplikaciju

### 4. Koji podaci se čuvaju lokalno

Aplikacija čuva sledeće podatke lokalno na vašem uređaju:

- Zapis o transakcijama (prihodi, rashodi, kategorije, iznosi, datumi)
- Konfiguracije i limiti budžeta
- Ciljevi štednje i napredak
- raspored ponavljajućih transakcija
- podešavanja i preferencije aplikacije
- enkriptovani PIN/lozinka hash za zaštitu pristupa

### 5. Usklađenost sa GDPR-om (EU Uredba 2016/679)

U skladu sa Opštom uredbom o zaštiti podataka (GDPR), ova Aplikacija:

- **Član 5(1)(c)** — Minimizacija podataka: čuvaju se samo minimalno neophodni podaci
- **Član 5(1)(e)** — Ograničenje čuvanja: podaci se čuvaju samo na vašem uređaju i samo koliko vi želite
- **Član 25** — Zaštita podataka po dizajnu: enkripcija (AES-256-GCM) primenjuje se podrazumevano
- **Član 32** — Bezbednost obrade: Argon2id hashiranje lozinke, rate limiting, tajmaut sesije
- **Čl. 44-49** — Međunarodni transferi: nijedan podatak ne napušta vaš uređaj

Budući da se sva obrada podataka odvija lokalno na vašem uređaju i nijedan podatak se ne prenosi eksterno, Aplikacija u potpunosti usklađena sa GDPR-om bez potrebe za dodatnim ugovorima o obradi podataka.

### 6. Brisanje podataka

Možete obrisati sve podatke u bilo kom trenutku:

- Korišćenjem opcije "Fabrički reset" u Podešavanjima (uklanja sve podatke uključujući PIN)
- Ručnim brisanjem fajla baze podataka
- Deinstaliranjem Aplikacije

### 7. Servisi trećih strana

Aplikacija **ne** integriše nijedan servis treće strane, SDK ili API koji prikuplja korisničke podatke.

### 8. Privatnost dece

Aplikacija nije namenjena deci mlađoj od 16 godina. Međutim, budući da se nijedan podatak ne prikuplja niti prenosi, Aplikacija ne zahteva saglasnost roditelja prema COPPA ili ekvivalentnim propisima.

### 9. Promene ove politike

Ako se ova politika privatnosti ažurira, promene će biti objavljene u repozitorijumu projekta. Nastavak korišćenja ažuriranih verzija predstavlja prihvatanje ažurirane politike.

### 10. Kontakt

Za pitanja o ovoj politici privatnosti, molimo vas da otvorite issue na GitHub repozitorijumu projekta.
