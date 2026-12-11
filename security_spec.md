# HAKASI Firestore Security Specification

## Core Data Invariants
1. Default-deny catch-all closes every unmapped Firestore path.
2. Public forms (`consultation_requests`, `service_requests`, `dealer_requests`, `orders`, `reviews`) permit strictly validated `create` operations forced into safe initial statuses and server timestamps (`request.time`), blocking PII reads or enumeration by non-admins.
3. Order and warranty lookup queries use direct `get` against SHA-256 hashed keys (`order_lookups/{hash}`, `warranty_lookups/{hash}`) containing only masked fields; `list` is strictly forbidden.
4. Customer reviews are only readable by the public when `status == 'approved'`. New public submissions must have `status == 'pending'` and `verifiedPurchase == false`.
5. Admin privileges require `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email or an active document in `/admins/{uid}`.
6. `audit_logs` are strictly append-only by admins; updates and deletes are permanently forbidden.
7. Every document ID passes `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string and array enforces explicit upper bounds.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/consultation_requests` (PII scraping).
2. Unauthenticated `get` on `/orders/{orderId}` (PII leakage).
3. Unauthenticated `list` on `/order_lookups` (hash enumeration).
4. Unauthenticated `list` on `/warranty_lookups` (serial enumeration).
5. Creating a `consultation_requests` document with `status: "Hoàn thành"` (state shortcutting).
6. Creating a `consultation_requests` document with an injected shadow field `isVerified: true`.
7. Creating a `reviews` document with `status: "approved"` or `verifiedPurchase: true` (moderation bypass).
8. Creating a `reviews` document with `rating: 99` (bounds bypass).
9. Spoofing admin email with `email_verified: false`.
10. Signed-in user creating/updating `/admins/{uid}` to escalate role.
11. Updating `createdAt` or `code` on an existing `consultation_requests` document (immutability breach).
12. Deleting or modifying an entry in `/audit_logs` (audit tampering).
