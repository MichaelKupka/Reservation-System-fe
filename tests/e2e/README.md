# Akceptační E2E testy (frontend)

Playwright testy odvozené z use case diagramů backendu
([`docs/use-case/`](../../../Reservation-System/docs/use-case/)) a zrcadlící UI formuláře
z `docs/forms/`. Každý test nese své UC-ID.

| Soubor | Oblast | Use cases |
|---|---|---|
| `uc01-accounts.spec.ts` | 01 Účty a přístup | UC-01-01, UC-01-02, UC-01-06 |
| `uc02-booking.spec.ts` | 02 Program a nákup | UC-02-01 … UC-02-06 |
| `uc03-05-management.spec.ts` | 03/04/05 Správa, provoz, administrace | UC-03-01, UC-03/04, UC-04-03, UC-05-02/03/05 |

## Předpoklady

1. **Běžící backend** na `http://127.0.0.1:8010`, zmigrovaný a naseedovaný:
   ```bash
   # v repozitáři Reservation-System
   docker compose -p cinema-c01 up -d db
   docker compose -p cinema-c01 run --rm api python -m cinema.cli migrate
   docker compose -p cinema-c01 run --rm api python -m cinema.cli seed-catalogue
   docker compose -p cinema-c01 up -d api
   ```
2. **Playwright a prohlížeče**:
   ```bash
   npm install
   npx playwright install --with-deps chromium
   ```

Vite dev server (který proxuje `/api` na backend) spouští Playwright sám.

## Spuštění

```bash
npm run test:e2e          # headless, chromium + mobile
npm run test:e2e:ui       # interaktivní režim
```

## Demo účty

Hesla odpovídají backend demo seedu (krátká per-role hesla — viz backend README):
`customer@cinema.test` / `user`, `manager@cinema.test` / `manager`,
`admin@cinema.test` / `admin`.
