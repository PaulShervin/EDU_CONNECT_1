# Phase 1 Implementation Prompt — Replace Mock Senior Layer with Real Firestore Seniors, Search, and Pagination

You are working on the Edu_Connect codebase.

## Current Project Stack

The project uses:

* React 19 + Vite 7
* TypeScript
* TanStack Router / TanStack Start
* Firebase Auth
* Cloud Firestore
* TanStack React Query
* Tailwind CSS v4
* shadcn/ui
* Lucide React icons
* Sonner toast notifications
* Framer Motion

Do not introduce Supabase, MongoDB, Redis, Express, or any new backend service in this phase. This phase must stay fully Firebase/Firestore-based.

---

# Main Objective

Implement Phase 1 of the senior system.

The goal is to remove the mock senior dependency from the junior-facing senior discovery flow and replace it with real Firestore senior data.

By the end of this phase:

1. Real senior users created through `/signup` and `/senior-onboarding` must appear in the junior `/seniors` page.
2. Junior users must be able to search and filter real seniors.
3. Junior users must be able to open a real senior public profile at `/seniors/:id`.
4. The senior’s own “My Public Profile” link must point to `/seniors/{currentUser.uid}`, not `/seniors/1`.
5. Pagination must be implemented on the senior listing page.
6. Existing mock senior data must no longer be used for the core senior listing/profile flow.

---

# Important Current Problem

Right now, senior onboarding stores senior data in Firestore under:

```ts
users/{uid}
```

with fields like:

```ts
role: "senior"
college
branch
year
city
hostel
topics
availableHours
responseTime
maxQueriesPerWeek
isVerified
rating
reviews
answered
profileViews
```

But the actual junior-facing senior pages still use:

```ts
src/lib/mock.ts
```

This creates a broken product state:

* A real senior can sign up and complete onboarding.
* But that real senior does not appear in `/seniors`.
* `/seniors/:id` reads numeric mock IDs.
* Senior dashboard still mixes logged-in user data with mock senior stats.
* AppSidebar links the senior’s public profile to `/seniors/1`.

This must be fixed in Phase 1.

---

# Phase 1 Scope

Implement only the following:

## In Scope

1. Create a real Firestore `seniorProfiles` collection.
2. Update `saveSeniorOnboarding()` so it writes to both:

   * `users/{uid}`
   * `seniorProfiles/{uid}`
3. Create a reusable `useSeniors()` hook for fetching real seniors.
4. Replace `mock.ts` usage in `/seniors`.
5. Replace `mock.ts` usage in `/seniors/:id`.
6. Implement senior search and filters.
7. Implement pagination on `/seniors`.
8. Fix AppSidebar’s hardcoded senior public profile route.
9. Ensure existing UI design is preserved as much as possible.
10. Keep backward compatibility where possible.

## Out of Scope

Do not implement these in Phase 1:

* Real chat system
* Message request consent flow
* Reviews backend
* Ratings backend
* Video calls
* AI matching engine
* Community forum
* Admin senior verification workflow
* Firebase Storage
* PDF/resource uploads
* Payment or premium features

Do not overbuild. Phase 1 is only about making real seniors visible, searchable, filterable, paginated, and viewable.

---

# Required Firestore Collection

Create/use this new collection:

```txt
seniorProfiles
```

Document ID must be the Firebase Auth UID of the senior:

```txt
seniorProfiles/{uid}
```

## SeniorProfile Type

Create or update shared types so the project has a consistent senior profile structure.

Recommended type:

```ts
export type SeniorProfile = {
  uid: string;
  email?: string;
  fullName: string;
  photoURL?: string;

  role: "senior";
  onboardingCompleted: boolean;

  college: string;
  branch: string;
  year: string;
  city: string;
  hostel: "Hosteller" | "Day Scholar" | string;

  topics: string[];
  bio?: string;
  phone?: string;

  availableHours: string;
  responseTime: string;
  maxQueriesPerWeek: string;

  isVerified: boolean;
  verificationStatus?: "not_started" | "pending" | "verified" | "rejected";

  rating: number;
  reviews: number;
  answered: number;
  profileViews: number;

  createdAt: string;
  updatedAt: string;
};
```

Use sensible defaults if fields are missing:

```ts
rating: 0
reviews: 0
answered: 0
profileViews: 0
isVerified: false
verificationStatus: "not_started"
topics: []
```

---

# Required Change 1 — Update Senior Onboarding Save Logic

File to inspect:

```txt
src/hooks/useAuth.tsx
```

Function to update:

```ts
saveSeniorOnboarding(data)
```

Currently it writes senior fields to `users/{uid}`.

Modify it so that after senior onboarding is completed, it writes to both:

```txt
users/{uid}
seniorProfiles/{uid}
```

Both writes should be kept in sync for core senior fields.

The `users/{uid}` document should remain the main account document.

The `seniorProfiles/{uid}` document should be treated as the public mentor profile used by junior-facing pages.

## Required fields written to seniorProfiles

When senior onboarding completes, create/update this document:

```ts
{
  uid: user.uid,
  email: user.email,
  fullName: existing fullName from users doc or Firebase displayName,
  photoURL: existing photoURL if available,

  role: "senior",
  onboardingCompleted: true,

  college: data.college,
  branch: data.branch,
  year: data.year,
  city: data.city,
  hostel: data.hostel,

  topics: data.topics || [],
  availableHours: data.availableHours,
  responseTime: data.responseTime,
  maxQueriesPerWeek: data.maxQueriesPerWeek,

  bio: existing bio || "",
  phone: existing phone || "",

  isVerified: false,
  verificationStatus: "not_started",

  rating: 0,
  reviews: 0,
  answered: 0,
  profileViews: 0,

  createdAt: existing createdAt or new ISO string,
  updatedAt: new ISO string
}
```

Use Firestore `setDoc(..., { merge: true })` to avoid destroying existing fields.

Also keep the existing `users/{uid}` update behavior intact.

---

# Required Change 2 — Keep Profile Edits Synced

File to inspect:

```txt
src/hooks/useAuth.tsx
```

Function to inspect:

```ts
updateUserProfile(data)
```

If the current user is a senior, profile edits should also update the matching document:

```txt
seniorProfiles/{uid}
```

At minimum, sync these fields:

```ts
fullName
photoURL
phone
bio
college
branch
year
city
hostel
topics
availableHours
responseTime
maxQueriesPerWeek
updatedAt
```

Do not break junior profile editing.

Add a role check:

```ts
if (userData?.role === "senior") {
  update seniorProfiles/{uid}
}
```

---

# Required Change 3 — Create `useSeniors()` Hook

Create a new hook:

```txt
src/hooks/useSeniors.tsx
```

This hook should fetch senior profiles from Firestore.

It should support:

1. Basic senior listing.
2. Search.
3. Filters.
4. Pagination.
5. Loading state.
6. Error handling.
7. Refresh/reload function.

## Suggested Hook API

```ts
type SeniorFilters = {
  search?: string;
  college?: string;
  branch?: string;
  year?: string;
  hostel?: string;
  topic?: string;
  city?: string;
  verifiedOnly?: boolean;
};

type UseSeniorsOptions = {
  filters?: SeniorFilters;
  pageSize?: number;
};

type UseSeniorsResult = {
  seniors: SeniorProfile[];
  loading: boolean;
  error: string | null;

  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;

  nextPage: () => void;
  prevPage: () => void;
  resetPagination: () => void;
  refetch: () => Promise<void>;
};
```

## Pagination Requirement

Use cursor-based Firestore pagination.

Use:

```ts
limit(pageSize)
startAfter(lastVisibleDoc)
```

Maintain a cursor stack for previous pages.

Default page size should be:

```ts
8
```

The listing page should allow changing page size later, but Phase 1 can hardcode 8.

Show:

```txt
Showing 1–8 seniors
Page 1
Next
Previous
```

Disable Previous on first page.

Disable Next if fewer than `pageSize` results are returned.

## Firestore Query Base

Default query should use:

```ts
collection(db, "seniorProfiles")
```

Recommended default filter:

```ts
where("role", "==", "senior")
```

For now, do not enforce `isVerified === true` because the verification workflow is not implemented yet.

However, include `verifiedOnly` filter support so that later we can switch this on.

```ts
if (filters.verifiedOnly) {
  where("isVerified", "==", true)
}
```

## Sorting

Default order:

```ts
orderBy("updatedAt", "desc")
```

If this causes Firestore index issues with filters, use a simpler ordering and leave a clear comment.

## Search Strategy

Firestore does not support true full-text search.

For Phase 1:

1. Use Firestore query for simple exact filters where possible.
2. Apply text search client-side after fetching a page or a slightly larger batch.

Search should match against:

```ts
fullName
college
branch
city
topics
bio
```

Search should be case-insensitive.

Example:

```ts
const searchText = `${fullName} ${college} ${branch} ${city} ${topics.join(" ")} ${bio}`.toLowerCase()
```

Then check:

```ts
searchText.includes(filters.search.toLowerCase())
```

Important: If search is active, fetch a larger batch, for example 30, then apply client-side search and paginate locally if needed.

Do not use Algolia, Typesense, or external search in this phase.

---

# Required Change 4 — Replace Mock Seniors in `/seniors`

File to update:

```txt
src/routes/_app.seniors.tsx
```

Currently this page uses:

```ts
import { seniors } from "@/lib/mock";
```

Remove this dependency for the senior listing.

Use the new `useSeniors()` hook.

The page must render real seniors from Firestore.

## Preserve Existing UI

Keep the current card design as much as possible:

Each card should show:

* Senior name
* Photo or avatar initial
* College
* Branch
* Year
* Hostel
* Topics
* Response time
* Rating
* Review count
* Answered count
* Online/Away badge can be removed or replaced with a static “Available” badge for now
* Verified badge if `isVerified === true`
* View Profile button
* Chat Now button can remain disabled or show “Chat coming soon” toast for Phase 1

## Profile Link

Each senior card must link to:

```txt
/seniors/{senior.uid}
```

Not numeric mock IDs.

## Empty State

If no seniors match the search/filter, show a polished empty state:

```txt
No seniors found
Try changing filters or searching for another college, branch, or topic.
```

## Loading State

Show skeleton cards or loading spinner while fetching.

## Error State

Show a friendly error message and a retry button.

---

# Required Change 5 — Implement Search and Filters on `/seniors`

The current filters are UI-only.

Make them functional.

## Required Search Bar

Add a search input at the top of `/seniors`.

Placeholder:

```txt
Search seniors by name, college, branch, city, or topic...
```

Search should update the senior list.

Use debounce of around 300ms to avoid constant Firestore fetching.

Can implement a small local debounce hook or inline `setTimeout`.

## Required Filters

Implement these filters:

1. College
2. Branch
3. Year
4. Hostel
5. Topic
6. City
7. Verification status

Minimum UI can be dropdown/select based.

Use available values from fetched seniors where possible, or static common options if easier.

## Filter Behavior

* Changing any filter should reset pagination to page 1.
* Active filters should be visible as removable chips.
* Add a “Clear Filters” button.
* Search and filters should work together.
* If no filters are active, show all available senior profiles.

## Suggested State

```ts
const [filters, setFilters] = useState<SeniorFilters>({
  search: "",
  college: "",
  branch: "",
  year: "",
  hostel: "",
  topic: "",
  city: "",
  verifiedOnly: false,
});
```

---

# Required Change 6 — Pagination UI on `/seniors`

Add pagination controls below the senior grid/list.

## Required UI

Show:

```txt
Page 1
Previous
Next
```

Also show count text if possible:

```txt
Showing up to 8 seniors per page
```

## Behavior

* Previous disabled on first page.
* Next disabled when `hasNextPage === false`.
* Changing filters/search resets page to 1.
* Loading state should not duplicate cards.
* Pagination should work with filtered results.

## Page Size

Use:

```ts
const PAGE_SIZE = 8;
```

Do not show unlimited seniors on one page.

---

# Required Change 7 — Replace Mock Senior Profile Page

File to update:

```txt
src/routes/_app.seniors.$id.tsx
```

Currently this page finds senior from `mock.ts` using numeric ID.

Change it to read from Firestore:

```txt
seniorProfiles/{id}
```

where `id` is the route param.

## Required Behavior

If route is:

```txt
/seniors/abc123
```

Fetch:

```txt
seniorProfiles/abc123
```

## Page Data

Use real senior profile fields:

* fullName
* photoURL
* college
* branch
* year
* city
* hostel
* topics
* bio
* availableHours
* responseTime
* maxQueriesPerWeek
* rating
* reviews
* answered
* profileViews
* isVerified

## Preserve Current UI

Keep the existing page layout as much as possible:

* Profile header
* Stat tiles
* About tab
* Topics tab
* Reviews tab
* Right sticky sidebar
* Chat modal can remain UI-only for Phase 1
* Review modal can remain UI-only for Phase 1
* Favorite button can remain local-only for Phase 1

## Missing Data Handling

If a field is missing, show a graceful fallback:

```txt
Bio not added yet.
No topics added yet.
Not rated yet.
Availability not specified.
```

## Not Found State

If senior profile does not exist, show:

```txt
Senior profile not found
This mentor may have removed their profile or has not completed onboarding.
```

Add a button back to `/seniors`.

## Profile Views

Optional for Phase 1, but recommended:

When a junior opens a senior profile, increment:

```txt
seniorProfiles/{id}.profileViews
```

Use `increment(1)`.

Avoid incrementing if the current logged-in user is the same senior viewing their own profile.

---

# Required Change 8 — Fix Senior Sidebar Public Profile Link

File to update:

```txt
src/components/AppSidebar.tsx
```

Current issue:

```txt
My Public Profile → /seniors/1
```

Replace this with the logged-in senior’s UID:

```txt
/seniors/{user.uid}
```

Only show this link if:

```ts
userData.role === "senior"
```

If user is not loaded yet, link can be disabled or fallback to `/senior-dashboard`.

---

# Required Change 9 — Update Senior Dashboard Data Source

File to inspect:

```txt
src/routes/_app.senior-dashboard.tsx
```

Currently it uses:

```ts
seniors[0]
```

from `mock.ts`.

Remove that dependency for logged-in senior profile data.

Use:

```txt
seniorProfiles/{currentUser.uid}
```

The senior dashboard should show real current senior data.

## For Phase 1

Show real:

* fullName
* college
* branch
* year
* topics
* availableHours
* responseTime
* maxQueriesPerWeek
* rating
* reviews
* answered
* profileViews
* isVerified

For stats that are not real yet, use zero or clear placeholders:

```txt
Pending Chats: 0
Active Juniors: 0
Queries Answered: seniorProfile.answered || 0
Rating: seniorProfile.rating || 0
```

Do not use Rohit Kumar’s mock data or any hardcoded senior identity.

---

# Required Change 10 — Reduce `mock.ts` Dependency

File:

```txt
src/lib/mock.ts
```

Do not delete the file completely because other pages may still depend on it.

But remove its usage from these core Phase 1 pages:

```txt
src/routes/_app.seniors.tsx
src/routes/_app.seniors.$id.tsx
src/routes/_app.senior-dashboard.tsx
```

It is acceptable if unrelated pages like `/saved` or `/profile` still temporarily use mock seniors. Do not refactor the entire app in Phase 1.

---

# Required Change 11 — Backward Compatibility / Migration Helper

Some senior accounts may already exist only in:

```txt
users/{uid}
```

with:

```ts
role: "senior"
onboardingCompleted: true
```

but may not yet have:

```txt
seniorProfiles/{uid}
```

Add a small migration-safe behavior.

Choose one of these approaches:

## Preferred Approach

Inside `saveSeniorOnboarding()`, future seniors are correctly written to `seniorProfiles`.

Also create a utility function:

```ts
ensureSeniorProfileSynced(uid)
```

that:

1. Reads `users/{uid}`.
2. If `role === "senior"` and onboarding is completed:
3. Checks if `seniorProfiles/{uid}` exists.
4. If missing, creates it from the `users/{uid}` fields.

This can be called from senior dashboard load or profile page load.

## Simpler Acceptable Approach

Add a developer-only one-time helper function or comment explaining how to migrate existing senior users.

But preferred is automatic sync for current logged-in senior.

---

# Firestore Index / Query Notes

Be careful with Firestore limitations.

Avoid complex queries with too many `where` conditions and `orderBy` combinations unless necessary.

For Phase 1, it is acceptable to:

1. Fetch seniorProfiles with basic constraints.
2. Apply search and some filters client-side.
3. Paginate the final list.

Since this project is still MVP-level, client-side filtering over a moderate senior list is acceptable.

If implementing full Firestore-side filtering becomes complicated due to indexes, use a hybrid approach:

* Firestore fetch: `seniorProfiles`, maybe limited batch
* Client filter: college, branch, year, hostel, topic, city, search
* Client paginate: display 8 per page

This may be simpler and more reliable for Phase 1.

Do not spend too much time fighting Firestore composite index errors.

---

# Recommended Simpler Implementation Strategy

For Phase 1, use this implementation approach:

## Step 1

Fetch all senior profiles from Firestore:

```ts
query(
  collection(db, "seniorProfiles"),
  where("role", "==", "senior"),
  orderBy("updatedAt", "desc")
)
```

If `orderBy` causes issues, remove it and sort client-side.

## Step 2

Apply filters client-side:

```ts
filtered = seniors.filter(...)
```

## Step 3

Apply search client-side:

```ts
searchText.includes(search.toLowerCase())
```

## Step 4

Apply pagination client-side:

```ts
const start = (page - 1) * pageSize;
const paginated = filtered.slice(start, start + pageSize);
```

This is acceptable for MVP and avoids Firestore cursor complexity while the dataset is small.

But structure the hook so that later it can be upgraded to Firestore cursor-based pagination.

## Important

Even if using client-side pagination in Phase 1, the UI must behave like real pagination:

* Page number
* Previous button
* Next button
* Page size 8
* Reset to page 1 when filters/search change

---

# Expected Files to Modify / Add

Add:

```txt
src/hooks/useSeniors.tsx
```

Modify:

```txt
src/hooks/useAuth.tsx
src/routes/_app.seniors.tsx
src/routes/_app.seniors.$id.tsx
src/routes/_app.senior-dashboard.tsx
src/components/AppSidebar.tsx
```

Optionally modify:

```txt
src/types/*
src/lib/*
```

if the project has a shared type location.

Do not restructure the whole project.

---

# Acceptance Criteria

Phase 1 is complete only if all of the following are true:

## Senior Onboarding

* A new senior can sign up.
* A new senior can complete `/senior-onboarding`.
* Firestore creates/updates:

  * `users/{uid}`
  * `seniorProfiles/{uid}`

## Senior Listing

* `/seniors` no longer depends on `mock.ts`.
* `/seniors` displays real senior profiles from Firestore.
* Each card links to `/seniors/{uid}`.
* Search works by name, college, branch, city, topic, and bio.
* Filters work for college, branch, year, hostel, topic, city, and verification.
* Pagination works with 8 seniors per page.
* Empty state appears when no senior matches.
* Loading and error states are handled.

## Senior Profile

* `/seniors/{uid}` fetches from `seniorProfiles/{uid}`.
* Numeric mock IDs are no longer required.
* The profile page displays real senior data.
* Missing data has clean fallbacks.
* Not-found state works.

## Senior Dashboard

* `/senior-dashboard` reads the current senior’s real Firestore profile.
* It does not use `seniors[0]` from `mock.ts`.

## Sidebar

* “My Public Profile” points to `/seniors/{currentUser.uid}`.
* It no longer points to `/seniors/1`.

## No Regressions

* Junior login still works.
* Senior login still works.
* Junior onboarding still works.
* Senior onboarding still works.
* Notifications still work.
* College pages using `useColleges()` still work.
* Existing styling and layout should remain consistent.

---

# UI/UX Requirements

Do not make the UI ugly while making it functional.

Preserve the existing visual language:

* Tailwind v4 design system
* gradient-brand utilities
* soft cards
* rounded corners
* shadcn-style components
* Lucide icons
* existing page spacing

For `/seniors`, the page should feel like a polished discovery/search page.

Recommended layout:

```txt
Header:
  Title: Talk to Real Seniors
  Subtitle: Find verified college mentors based on college, branch, topics, and availability.

Search bar:
  Search seniors by name, college, branch, city, or topic...

Filter row:
  College | Branch | Year | Hostel | Topic | City | Verified only | Clear Filters

Main grid:
  Senior cards, 2 or 3 columns depending on screen size

Footer:
  Showing 8 per page
  Previous | Page X | Next
```

---

# Testing Instructions

After implementation, test these flows manually:

## Flow 1 — New Senior Appears in Listing

1. Create a senior account.
2. Complete senior onboarding.
3. Open Firestore.
4. Confirm `users/{uid}` exists.
5. Confirm `seniorProfiles/{uid}` exists.
6. Log in as junior.
7. Go to `/seniors`.
8. Confirm the new senior appears.

## Flow 2 — Search

Search by:

* Senior name
* College
* Branch
* Topic
* City

Each should return expected seniors.

## Flow 3 — Filters

Apply filters:

* College
* Branch
* Year
* Hostel
* Topic
* City
* Verified only

Confirm results update correctly.

## Flow 4 — Pagination

1. Add enough senior profiles to exceed 8.
2. Confirm page 1 shows 8.
3. Click Next.
4. Confirm page 2 shows remaining seniors.
5. Click Previous.
6. Confirm page 1 returns.
7. Apply a filter.
8. Confirm page resets to 1.

## Flow 5 — Public Profile

1. Click “View Profile” on a senior card.
2. Confirm URL is `/seniors/{uid}`.
3. Confirm real Firestore data is shown.
4. Test invalid URL `/seniors/randomInvalidId`.
5. Confirm not-found UI appears.

## Flow 6 — Senior Own Profile

1. Log in as senior.
2. Open sidebar.
3. Click “My Public Profile”.
4. Confirm it opens `/seniors/{currentUser.uid}`.

---

# Final Instruction

Keep the implementation focused. Do not build chat, reviews, AI matching, video sessions, or community features in this phase.

The entire goal of Phase 1 is:

```txt
Real seniors from Firestore should replace mock seniors everywhere important.
Juniors should be able to discover, search, filter, paginate, and view real senior profiles.
Seniors should have a correct public profile route connected to their Firebase UID.
```

Implement this cleanly, with minimal disruption to the existing working pages.
