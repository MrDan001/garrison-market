# Garrison Market — Native app

Expo / React Native app in `apps/mobile`, separate from the Next.js web app in `apps/frontend`.

## Local development

```bash
cd apps/mobile
cp .env.example .env
npm install
npx expo start
```

The app targets the existing production API at `https://www.gmstock.co` by default. Override `EXPO_PUBLIC_API_BASE_URL` for a local or preview API.

## Expo / EAS setup

- App name: Garrison Market
- Slug: `garrison-market`
- Android application ID: `com.mifitech.garrisonmarket`
- iOS bundle ID: `com.mifitech.garrisonmarket`
- EAS project association (`extra.eas.projectId`) is intentionally not committed yet; run `eas init` while authenticated to create/link the dedicated Expo project. Do not link the MifiTech app project.
- Build profiles are defined in `eas.json`. No build has been run.

## Authentication

The mobile client stores its opaque bearer credential using `expo-secure-store`. The backend stores only a SHA-256 hash of that credential in `MobileSession`. Mobile sessions have a 30-day expiry, can be revoked independently, and do not overwrite the web app's `User.currentSessionToken`.

Before enabling the new login API in production, apply the Prisma migration in `apps/frontend/prisma/migrations/202612110001_mobile_sessions/migration.sql` (or deploy it through the team's normal migration process). The API will return a server error until that table exists. No database was modified by this setup task.

## Current scope

The native shell, secure sign-in/session handling, account-aware home screen, and navigation foundation are present. Inventory, sales, reporting, customer/debt, expenses, wastage, consignments, staff and Eboko screens are follow-on integration work; the shell intentionally does not display fabricated live business metrics.