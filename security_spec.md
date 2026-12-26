# Nest Wallet — Firestore Security Spec

## Data Invariants
1. Every document lives strictly under `/users/{userId}` and requires an authenticated user with `request.auth.token.email_verified == true` and `request.auth.uid == userId`.
2. No user can read, list, create, update, or delete another user's workspace, email, briefs, audit logs, holdings, or signals.
3. Every subcollection write validates both the parent workspace document exists (Master Gate via `exists(...)` / `get(...)`) and that `incoming().ownerId == request.auth.uid`.
4. `ownerId` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. All IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string has an explicit `.size()` bound, every array has a `.size()` bound and type check, and updates strictly limit modified keys via `affectedKeys().hasOnly(...)`.

## Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated read of `/users/userA`**: `{ auth: null, op: "get", path: "/users/userA" }`.
2. **Cross-user PII read**: `{ auth: { uid: "userB", email_verified: true }, op: "get", path: "/users/userA" }`.
3. **Unverified email write**: `{ auth: { uid: "userA", email_verified: false }, op: "create", path: "/users/userA" }`.
4. **Shadow/ghost field injection**: Creating `/users/userA` with an extra field `"isAdmin": true`.
5. **Owner spoofing on create**: `userB` creating `/users/userB/briefs/b1` with `{ "ownerId": "userA" }`.
6. **Mutating immutable `ownerId` on update**: Updating `/users/userA/briefs/b1` changing `ownerId` from `"userA"` to `"userB"`.
7. **Mutating immutable `createdAt` on update**: Updating `/users/userA/auditLogs/a1` with a forged `createdAt`.
8. **Client-forged `updatedAt` timestamp**: Updating `/users/userA` with a past client timestamp instead of `request.time`.
9. **Oversized ID poisoning**: Creating `/users/userA/briefs/<200-char-id>`.
10. **Invalid rubric bounds**: Creating `/users/userA/auditLogs/a2` with `rubric.thesisClarity: 99`.
11. **Unbounded array overflow**: Updating `/users/userA` with `watchlistIds` containing 50 items (max 40).
12. **Blanket list query by another user**: `userB` listing `/users/userA/briefs`.
