# SAFRGO Platform Hardening Changelog

## What Changed

### Security
- Removed browser-side dependency on Supabase service role access.
- Centralized server-only Supabase admin access in `lib/supabase/admin.ts`.
- Moved signup and login flows to validated server actions in `lib/actions/auth.ts`.
- Added redirect sanitization to prevent open-redirect abuse.
- Added rate limiting for auth, uploads, chat, and offer writes.
- Hardened admin access to use authenticated sessions and profile role checks.
- Added server-side upload signing for Cloudflare R2.
- Added stricter environment handling and removed public storage URL exposure.

### Image System
- Replaced image URL inputs with direct device uploads.
- Added drag-and-drop upload UX with preview, compression, and retry-ready flow.
- Added upload signing route at `app/api/uploads/sign/route.ts`.
- Added image metadata support for `image_key`, `image_bucket`, and `image_metadata`.
- Updated agency and offer editors to use direct uploads.

### Performance
- Removed `typescript.ignoreBuildErrors`.
- Enabled real image optimization in Next.js.
- Added remote image patterns for CDN-backed media.
- Reduced duplicated client logic in auth and admin flows.
- Preserved build-time static generation where possible.

### Scalability
- Added database indexes for agencies, offers, messages, and relationship tables.
- Added unique constraints for identity, slug, saved items, and follows.
- Prepared RLS policies that separate traveler, agency, and admin access.
- Prepared the codebase for queue-backed and vector-backed AI features.

## Architecture Decisions

1. **Server actions for auth**
   - Signup and login now validate inputs server-side.
   - Account creation writes profile and agency records explicitly after auth creation.

2. **Server-only admin Supabase client**
   - Service role access lives behind a single server-only helper.
   - No client module can import the service key.

3. **Direct upload to R2**
   - The browser uploads files directly to signed URLs.
   - The app never accepts image URLs from users for new media.

4. **Role-based admin gating**
   - Admin routes now require an authenticated user with `profiles.role = admin`.
   - LocalStorage-based admin auth was removed.

5. **Type-safe runtime boundaries**
   - Old legacy data shapes are tolerated at component boundaries only where needed.
   - The app compiles without `ignoreBuildErrors`.

## Security Fixes

- `SUPABASE_SERVICE_ROLE_KEY` is no longer used in client bundles.
- `NEXT_PUBLIC_STORAGE_URL` removed from examples.
- Signup is rate limited and validated.
- Login is rate limited and redirect-safe.
- Upload signing validates MIME type and file size.
- Chat send and conversation creation are rate limited.
- Offer create/update/delete paths are rate limited.
- Admin route access is checked on the server and in the layout.

## Performance Gains

- Next.js image optimization enabled.
- CDN-backed remote images supported.
- More static rendering preserved by moving protected logic to server actions and middleware.
- Bundle pressure reduced by removing browser-side auth secrets and some duplicated client auth logic.

## Scalability Improvements

- R2 storage prepared for CDN delivery.
- Unique constraints prevent duplicate accounts, agencies, and social rows.
- Indexes added for high-frequency query paths.
- RLS policies prepared for owner/admin separation.
- AI-ready upload and messaging surfaces are now easier to queue later.

## Database Changes

### New / Updated Columns
- `agencies.logo_key`
- `agencies.logo_bucket`
- `agencies.logo_metadata`
- `agencies.cover_image_key`
- `agencies.cover_image_bucket`
- `agencies.cover_image_metadata`
- `agencies.phone`
- `agencies.email`
- `agencies.website`
- `agencies.verification_status`
- `agencies.verification_documents`
- `offers.image_key`
- `offers.image_bucket`
- `offers.image_metadata`

### New Constraints
- `profiles.email` unique
- `agencies.owner_id` unique
- `agencies.slug` unique
- `saved_offers(user_id, offer_id)` unique
- `followed_agencies(user_id, agency_id)` unique
- `conversation_participants(conversation_id, user_id)` unique

### New Indexes
- `agencies(status)`
- `agencies(subscription_status)`
- `agencies(verified)`
- `agencies(owner_id)`
- `offers(agency_id)`
- `offers(active, featured)`
- `offers(category)`
- `offers(created_at DESC)`
- `messages(conversation_id, created_at DESC)`
- `messages(sender_id)`
- `conversation_participants(user_id)`
- `conversation_participants(conversation_id)`

## New Dependencies

- `@upstash/ratelimit`
- `@upstash/redis`
- `@aws-sdk/client-s3`
- `@aws-sdk/s3-request-presigner`

## Migration Steps

1. Apply `scripts/021_security_hardening.sql`.
2. Set production environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_BASE_URL`
3. Create the R2 bucket and public CDN domain.
4. Update Supabase auth settings and confirm profile/admin data exists.
5. Deploy the app and verify:
   - signup
   - login
   - admin login
   - offer creation with uploads
   - agency profile uploads

## Rollback Precautions

- Keep the previous deployment available until auth, uploads, and admin access are validated.
- If uploads fail, disable the upload route and temporarily fall back to read-only media.
- If RLS blocks expected reads, temporarily revert to the prior policy set while keeping the new app code staged.
- Do not re-enable any client-side service-role usage during rollback.

## Verification

- `npm run build` passes.
- Production pages generate successfully.

