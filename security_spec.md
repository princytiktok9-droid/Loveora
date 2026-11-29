# LOVEORA Firestore Security Specification

## 1. Roles & Trust Boundaries
- **Default Admin**: `princytiktok9@gmail.com` (`request.auth.token.email_verified == true`), or users whose server/admin-assigned `users/{uid}.role == 'admin'`.
- **Authenticated User**: Any signed-in Firebase Auth user (`request.auth != null`).
- **Owner**: `request.auth.uid == userId` / `resource.data.ownerId` / `resource.data.authorId`.

## 2. Collection Access Matrix
| Collection | Read | Create | Update | Delete |
| :--- | :--- | :--- | :--- | :--- |
| `/users/{userId}` | Authenticated | Owner (`role == 'user'`) or Admin | Owner (`uid`, `role`, `createdAt` immutable) or Admin | Admin |
| `/users/{userId}/private/{docId}` | Owner or Admin | Owner (`uid == userId`) or Admin | Owner (`uid == userId` immutable) or Admin | Owner or Admin |
| `/users/{userId}/notifications/{notificationId}` | Owner or Admin | Owner or Authenticated (`senderId == uid`) | Owner or Admin (`read`, `actionStatus` only; `createdAt`/`type`/`senderId` immutable) | Owner or Admin |
| `/posts/{postId}` | Authenticated | Authenticated (`authorId == uid`, `likesCount == 0`) | Author (content/audience/likesCount) or Authenticated (likesCount +/- 1 only) or Admin | Author or Admin |
| `/posts/{postId}/comments/{commentId}` | Authenticated | Authenticated (`authorId == uid`) | Author or Admin | Author or Admin |
| `/meetupSpots/{spotId}` | Owner or Admin | Authenticated (`ownerId == uid`) | Owner (`ownerId` immutable) or Admin | Owner or Admin |
| `/reports/{reportId}` | Reporter or Admin | Authenticated (`reporterId == uid`, `status == 'pending'`) | Admin only | Admin only |
| `/test/{docId}` | Public read-only | Denied | Denied | Denied |

## 3. Dirty Dozen Audit Summary
- **No Unauthenticated Access to User/Post/Report/Notification Data**: All real collections require `request.auth != null`.
- **PII Isolation**: Email, privacy preferences, and liked/passed queues reside in `/users/{userId}/private/{docId}` (owner/admin only). User notifications reside in `/users/{userId}/notifications/{notificationId}` (owner/admin readable/deletable; sender spoofing blocked on cross-user creation).
- **Privilege Escalation Blocked**: Clients cannot set `role == 'admin'` on `/users/{userId}` create or mutate `role`, `uid`, `authorId`, `ownerId`, `reporterId`, or notification `type`/`senderId`/`createdAt`.
- **Safe Likes Counter**: Non-author authenticated users updating a post can only modify `likesCount` (+/- 1) and `updatedAt`.
- **Strict Field Whitelisting & Validation**: Every write uses `hasOnly`, type checks, string length bounds, ID format checks, and `https://` URI checks.
- **Default Deny Fallback**: `match /{document=**} { allow read, write: if false; }`.
