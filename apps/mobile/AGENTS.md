# Mobile app conventions

- Keep the native app independent of the Next.js web UI; share API contracts and business rules, not browser components.
- Never store bearer tokens in AsyncStorage or logs. Use expo-secure-store.
- Never embed server secrets in `EXPO_PUBLIC_*` variables.
- Enforce owner/staff permissions on the server, not only in the UI.
- Do not present placeholder/sample metrics as live business data.
- Do not claim offline writes are supported until a durable queue, idempotency, conflict handling and restart/reconnect tests exist.