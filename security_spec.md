# Security Specification — Sofian Amr Portfolio Firestore Rules

## 1. Data Invariants
1. **Strict Admin PII Isolation**: Contact inquiries contain sender PII (`name`, `email`, `message`). Only the verified portfolio owner (`sofianamr92@gmail.com` with `email_verified == true`) may `get`, `list`, `update`, or `delete` documents in `/inquiries/{inquiryId}`.
2. **Initial Status Integrity**: Any newly created inquiry MUST have `status == 'new'` and `createdAt == request.time`.
3. **Immutable Audit Fields**: After creation, `id`, `name`, `email`, `subject`, `message`, `language`, and `createdAt` are immutable; only `status` (`'new' | 'reviewed' | 'archived'`) may be updated by the admin.
4. **Path-ID & Schema Strictness**: Every `inquiryId` must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), `incoming().id == inquiryId`, and extra shadow keys are blocked via `hasOnly`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `get` on `/inquiries/inq_001` (PII read attempt).
2. Unauthenticated `list` on `/inquiries` (collection scraping attempt).
3. Signed-in non-owner (`other@example.com`, `email_verified: true`) `get` on `/inquiries/inq_001`.
4. Unverified admin spoof (`sofianamr92@gmail.com`, `email_verified: false`) `list` on `/inquiries`.
5. Inquiry `create` with `status: "reviewed"` instead of `"new"` (state shortcutting).
6. Inquiry `create` with ghost shadow field `isAdmin: true` (shadow key injection).
7. Inquiry `create` with oversized `inquiryId` (> 128 chars) or invalid characters `../admin` (ID poisoning).
8. Inquiry `create` with client-forged `createdAt` timestamp not equal to `request.time`.
9. Inquiry `create` with oversized `message` (> 2000 chars) or invalid `email` string.
10. Inquiry `create` where `data.id != inquiryId` path mismatch.
11. Inquiry `update` by non-admin trying to alter `status`.
12. Inquiry `update` by admin trying to inject a ghost field or mutate immutable `email` / `createdAt`.
