# Phase 6 Security Specification — Shree Radheshyam Crystal Jewelry

## 1. Data & Access Invariants

1. **Default Deny**: Any unmatched path in `/databases/{database}/documents` is unconditionally denied (`allow read, write: if false`).
2. **Verified Identity for Writes**: All non-public writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **PII Isolation**: `users/{userId}`, `users/{userId}/addresses/{addressId}`, `users/{userId}/cart/{lineId}`, and `orders/{orderId}` contain customer PII (`email`, `phone`, `deliveryAddress`). Read (`get` and `list`) is strictly restricted to the owning user (`request.auth.uid == userId` / `resource.data.userId == request.auth.uid`) or verified admins (`isAdmin()`). Blanket `isSignedIn()` reads are forbidden.
4. **Master Gate Relational Integrity**: Subcollections under `users/{userId}` (`addresses`, `cart`) verify parent `users/{userId}` exists (`exists(...)`) and matches the authenticated owner. Creating an order also verifies `users/{request.auth.uid}` exists.
5. **No Privilege Escalation**: Customers creating `users/{uid}` MUST set `role == 'customer'`. Customers cannot update `role`, `uid`, `email`, or `createdAt`. Admin checks require either `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` with `email_verified == true`, or the bootstrapped owner email (`laxmigawalani@gmail.com`) with `email_verified == true`.
6. **Atomic Inventory Deduction**: Non-admin updates to `inventory/{variantKey}` are ONLY allowed when decrementing `availableQuantity` by `1..10` (`>= 0` remaining), updating only `['availableQuantity', 'lastOrderId', 'updatedAt']`, AND atomically proving via `existsAfter` + `getAfter` that `orders/$(incoming().lastOrderId)` is being created in the same transaction for `request.auth.uid`.
7. **Immutable Financial Snapshots & Terminal State Locking**: Orders cannot be deleted, cannot forge `paymentStatus == 'verified'` on client create, cannot mutate `userId`, `orderNumber`, `idempotencyKey`, `items`, `subtotal`, `totalAmount`, or `createdAt`, and cannot be modified by non-admins once in a terminal status (`delivered`, `cancelled`, `returned`).
8. **Temporal & Schema Integrity**: Every create validates `incoming().createdAt == request.time`, every update validates `incoming().updatedAt == request.time` and `incoming().createdAt == existing().createdAt`, every single-doc operation validates `isValidId(...)`, every string/list has strict `.size()` bounds, and every write calls its standalone `isValid[Entity](incoming())` helper.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Collection | Expected Result |
|---|---|---|---|
| 1 | **Shadow Field Injection**: Create `users/u1` with extra ghost field `isAdmin: true` | `/users/{userId}` | `PERMISSION_DENIED` (`hasOnly` rejection) |
| 2 | **Self-Assigned Admin Role**: Create `users/u1` with `role: "admin"` | `/users/{userId}` | `PERMISSION_DENIED` (`role == 'customer'` gate) |
| 3 | **Email Spoofing**: Access `/admins` with `email == 'laxmigawalani@gmail.com'` and `email_verified: false` | `/admins/{adminId}` | `PERMISSION_DENIED` (`email_verified == true` required) |
| 4 | **Cross-User PII Read**: Authenticated `userB` reads `users/userA` or `users/userA/addresses/addr1` | `/users/{userId}` | `PERMISSION_DENIED` (owner/admin isolation) |
| 5 | **Unscoped Order List Scraping**: Customer queries `/orders` without `userId == request.auth.uid` | `/orders/{orderId}` | `PERMISSION_DENIED` (`resource.data.userId == request.auth.uid` list guard) |
| 6 | **Forged Verified Payment on Order Create**: Customer creates order with `paymentStatus: "verified"` | `/orders/{orderId}` | `PERMISSION_DENIED` (only `pending-gateway` or `cod-confirmed` allowed on create) |
| 7 | **Terminal Order Tampering**: Customer updates a `delivered` or `cancelled` order back to `pending` | `/orders/{orderId}` | `PERMISSION_DENIED` (terminal state lock) |
| 8 | **Order Price Mutation**: Customer updates `totalAmount: 1` while cancelling an order | `/orders/{orderId}` | `PERMISSION_DENIED` (`affectedKeys().hasOnly(['orderStatus', 'updatedAt'])`) |
| 9 | **Unlinked Inventory Drain**: Customer decrements `inventory/product-001` without an atomic order transaction | `/inventory/{variantKey}` | `PERMISSION_DENIED` (`existsAfter` / `getAfter` atomicity gate) |
| 10 | **Resource Exhaustion / ID Poisoning**: Write document with 200-char ID or 10KB `fullName` string | `/users/{userId}/addresses/{addressId}` | `PERMISSION_DENIED` (`isValidId` + `.size()` bounds) |
| 11 | **Client Timestamp Backdating**: Create order or audit log with forged `createdAt != request.time` | `/orders/{orderId}`, `/auditLogs/{logId}` | `PERMISSION_DENIED` (`== request.time` temporal gate) |
| 12 | **Audit Log Tampering / Customer Scraping**: Non-admin reads, updates, or deletes `/auditLogs/{logId}` | `/auditLogs/{logId}` | `PERMISSION_DENIED` (admin-only read, immutable append-only writes) |
