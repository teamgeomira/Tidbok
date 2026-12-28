# TimeBook TG – Team Geomira AB

Tidrapportering med realtidssynk (Firebase), 6 språk (sv, es, en, ru, pl, th), PDF/Word/skärmrapporter.

**Live:** https://teamgeomira.github.io/Tidbok/

## Version 2.1 – validering av poster

Kontrolleras när en post sparas (ny post och redigering), i alla 6 språk:

- **Samma dag + samma projekt** får bara registreras en gång. Mer tid samma dag kräver ett annat projekt. Knappen *Redigera befintlig* öppnar posten som redan finns.
- **Överlappande tider** samma dag blockeras, oavsett projekt (06:30–12:00 och 12:00–16:00 är tillåtet).
- **Grundkontroller:** sluttiden måste vara efter starttiden och rasten kortare än passet.
- **Samma kund/leverantör** samma dag i ett annat projekt → varning med timmar hos kunden; kan sparas ändå.
- **Mer än 12 h** samma dag → bekräftelse (`MAX_DAY_HOURS` i `js/validation.js`).
- **Befintliga dubbletter/överlapp** visas i en gul ruta ovanför historiken med knappen *Granska*. Inget raderas automatiskt.

## Version 2.0 – vad är nytt

- Nytt professionellt utseende i Geomiras färger (lila/indigo från logotypen), typsnitt Inter.
- Ny inloggningssida, ny toppmeny med länkar till Geomira-apparna (MF, Totalstation Support, SkolaRaport, Korjournal).
- Översikt med hälsning, datum och fyra statistikkort.
- Ny layout: registrering, historik och timsummering till vänster; profil, export och diagram till höger. Fungerar på mobil.
- Arbetstiden räknas ut direkt i formuläret och i redigeringsfönstret.
- Visa/dölj lösenord, installerbar som app (manifest), mindre ikoner (favicon från 1,4 MB till 29 kB).

### Rättade fel
- **Säkerhet:** `calibration.js` innehöll en privat nyckel för ett Firebase-servicekonto (projekt *skolaraport*). Nyckeln är borttagen. **Den gamla nyckeln måste återkallas** i Google Cloud Console → IAM → Servicekonton → `firebase-adminsdk-fbsvc@skolaraport…` → Nycklar → ta bort. Den finns kvar i Git-historiken.
- Påhittade exempelposter (`registros`) skrev över timsummeringen när sidan laddades – borttagna.
- Trasig HTML (överblivna `</tr></tfoot></table>`) och felaktigt rutnät (två kolumner med `col-span-3`).
- Dubbla element-id (`project-search`, `company-search`) i projektfönstret → sökningen i projekt-/företagslistan fungerar nu.
- Användartext (anteckningar, projektnamn) visas nu säkert (escapas) – ingen HTML-injektion.

## Data – oförändrad
Ingen databasstruktur är ändrad. Samma Firebase-projekt (`tidbok-df555`) och samma sökvägar:

`users/{uid}` (profil) · `records` · `projects` · `companies` · `companySettings` · `drafts` · `standar`

Uppgraderingen är bara kod; inga data raderas eller flyttas.

## Filer
| Fil | Innehåll |
|---|---|
| `index.html` | Sidan (struktur) |
| `css/legacy.css` | Ursprungliga stilar (oförändrade) |
| `css/theme.css` | Nytt designsystem |
| `js/app.js` | Huvudlogiken (flyttad från index.html) |
| `js/i18n-extra.js` | Nya texter i alla 6 språk |
| `js/ui.js` | Små förbättringar (arbetstid, hälsning, mobilmeny) |
| `js/validation.js` | Validering av poster: dubbletter, överlapp, samma kund, dagsgräns |
| `back.js`, `standar.js`, `keyboard-shortcuts.js`, `notes-autocomplete.js`, `screen-viewer.js` | Oförändrade |
| `calibration.js` | Ny version utan hemlig nyckel |
| `firebase/database.rules.json` | Rekommenderade säkerhetsregler |

## Kalibreringspåminnelse
Påminnelsen (från den 26:e varje månad) läser `/instruments` och `/calibrations` i databasen *skolaraport*. Utan nyckeln fungerar den bara om något av följande gäller:
1. Reglerna i skolaraport tillåter läsning av de två noderna, **eller**
2. `CALIBRATION_CONFIG.endpoint` i `calibration.js` pekar på en egen Cloud Function som läser med servicekontot på serversidan.

Annars hoppas kontrollen över tyst; resten av appen påverkas inte.

## Rekommenderade databasregler
Kontrollera i Firebase Console → Realtime Database → Regler att varje användare bara kan läsa och skriva sina egna data (se `firebase/database.rules.json`). Testa först i Regelsimulatorn.

---
© 2026 Team Geomira AB. Alla rättigheter förbehålls.
