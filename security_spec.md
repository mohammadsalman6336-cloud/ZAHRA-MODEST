# ZEHRA MODEST — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read or mutated by the authenticated user matching `userId` (with verified email on writes) or a verified Admin.
2. No user can assign themselves an admin role or write to `/admins/{userId}` unless already a verified Admin.
3. Every `Order` at `/orders/{orderId}` must have `userId == request.auth.uid` on creation, initial `status == 'Pending'`, positive `total`, bounded `items` (`1..25`), and server-validated `createdAt == request.time`.
4. Customers cannot change an order's `status` to `Shipped`/`Delivered` or tamper with `total`, `subtotal`, or `paymentMethod` after creation; only verified Admins can update fulfillment fields (`status`, `courier`, `waybill`, `estimatedDelivery`).
5. Once an order reaches terminal state `Delivered` or `Cancelled`, non-admin updates are blocked unconditionally.
6. Every `Review` under `/products/{productId}/reviews/{reviewId}` must reference an existing parent `/products/{productId}` document (`exists(...)`), bind `userId == request.auth.uid`, and constrain `rating` to `1..5`.
7. Every `Address` under `/users/{userId}/addresses/{addressId}` must satisfy `userId == request.auth.uid` (and match parent path wildcard) with parent `/users/{userId}` existing.
8. `Product` and `Banner` collections are publicly readable for storefront browsing, and writable strictly by verified Admins.
9. All document IDs (`productId`, `reviewId`, `userId`, `addressId`, `orderId`, `bannerId`, `inquiryId`) must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) on single-document operations.
10. Every `allow list` on private collections (`users`, `orders`, `inquiries`) enforces `resource.data` owner equality or `isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Create**: `{ uid: "u1", fullName: "A", email: "a@b.com", ..., isAdmin: true }` → DENIED (`hasOnly`).
2. **Identity Spoofing on Order Create**: User `u1` creates order with `userId: "u2"` → DENIED.
3. **State Shortcutting on Order Create**: User `u1` creates order with `status: "Delivered"` → DENIED.
4. **Price Tampering on Order Update**: User `u1` updates own order with `total: 1` → DENIED.
5. **Unverified Admin Email Spoof**: Token `{ email: "mohammadsalman6336@gmail.com", email_verified: false }` writes `/products/p1` → DENIED.
6. **PII Cross-User Read**: User `u1` reads `/users/u2` → DENIED.
7. **Blanket Order List Scrape**: User `u1` runs unscoped `list` on `/orders` → DENIED.
8. **Orphan Review Creation**: User `u1` creates `/products/nonexistent/reviews/r1` → DENIED (`exists()`).
9. **ID Poisoning**: Creating `/products/` with 500-char ID or invalid characters (`../bad`) → DENIED (`isValidId`).
10. **Unbounded Array / DoW**: Updating `wishlist` with 100 items or `comment` with 5,000 chars → DENIED (`.size()`).
11. **Backdated Timestamp**: Creating an order with `createdAt` != `request.time` → DENIED.
12. **Self-Admin Escalation**: User `u1` creates `/admins/u1` → DENIED.
