# EDU_CONNECT — Complete Project Context & Architecture Reference
> Last Updated: 2026-06-25 | Author: Antigravity (Full Codebase Audit — Senior Implementation Update)

---

## 1. PROJECT OVERVIEW

**Edu_Connect** is an AI-powered college discovery and senior mentorship platform built for Indian students (Class 10/12, JEE & NEET aspirants). The platform bridges the gap between students who are confused about college admissions and verified college seniors who can offer real, lived insights.

**Core Value Proposition:**
- Discover and compare colleges with real data (placements, fees, NIRF rank)
- Connect with verified college seniors for 1-on-1 guidance
- Get AI-powered recommendations and college match scores
- Predict admission chances based on exam rank and preferences

**Firebase Project:** `seniorsage-d8b20`
**Firebase Auth Domain:** `seniorsage-d8b20.firebaseapp.com`
**Firestore:** Cloud Firestore (default DB)

---

## 2. TECH STACK

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 7 |
| Routing | TanStack Router (`@tanstack/react-router`) |
| Server/SSR | TanStack Start (`@tanstack/react-start`) + Nitro |
| Data Fetching | TanStack React Query (`@tanstack/react-query`) |
| Styling | Tailwind CSS v4 + `tw-animate-css` |
| UI Components | shadcn/ui (Radix UI primitives) + Lucide React icons |
| Authentication | Firebase Auth (email/password) |
| Database | Cloud Firestore |
| File Storage | No Firebase Storage — profile photos are Base64-compressed and stored in Firestore |
| Animation | Framer Motion |
| Charts | Recharts |
| Fonts | Space Grotesk (display), DM Sans (body) — loaded from Google Fonts |
| Toast Notifications | Sonner |
| Language | TypeScript |
| Linting | ESLint 9 + Prettier |

---

## 3. DESIGN SYSTEM (`src/styles.css`)

The app uses a fully custom Tailwind v4 design system defined in `styles.css`.

### Color Palette (CSS Variables)
- **Brand/Primary:** `oklch(0.56 0.22 285)` — a rich indigo/violet
- **Brand Glow:** `oklch(0.7 0.2 300)` — lighter violet-purple
- **Background:** near-white `oklch(0.99 0.01 290)` in light mode
- **Foreground:** near-black `oklch(0.18 0.03 264)`
- **Success:** `oklch(0.7 0.17 145)` — green
- **Warning:** `oklch(0.78 0.16 70)` — amber
- **Destructive:** `oklch(0.62 0.22 25)` — red

### Dark Mode
Full dark mode defined under `.dark {}` — background becomes dark slate `oklch(0.14 0.02 264)`, primary lightens to `oklch(0.7 0.2 290)`.

### Custom Utilities
- `.gradient-brand` — 135° linear gradient from `--brand` to `--brand-glow`
- `.text-gradient-brand` — text clip version of brand gradient
- `.shadow-soft` — subtle layered shadow with violet tint
- `.shadow-glow` — strong violet glow drop shadow

### Typography
- `--font-sans`: DM Sans, Inter, system-ui (body text)
- `--font-display`: Space Grotesk, DM Sans (headings)
- Base radius: `1rem` (16px), scaling from `sm` to `3xl`

---

## 4. APPLICATION ARCHITECTURE

### Route Structure (TanStack Router)
```
/ (root layout — __root.tsx)
│
├── /                         → Landing page (index.tsx)          [PUBLIC]
├── /signup                   → Auth page — sign up & login       [PUBLIC, role-aware]
├── /onboarding               → Junior multi-step onboarding      [AUTH required, JUNIOR only]
├── /senior-onboarding        → Senior mentor setup wizard        [AUTH required, SENIOR only]
├── /admin                    → Admin panel (college CRUD)        [ADMIN only]
│
└── /_app                     → Authenticated app shell (_app.tsx)
    │
    │  ── JUNIOR ROUTES ──
    ├── /dashboard            → Main junior dashboard
    ├── /explore              → College discovery & filtering
    ├── /compare              → Side-by-side college comparison
    ├── /seniors              → Find & contact senior mentors (listing)
    ├── /seniors/:id          → Individual senior public profile   [NEW]
    ├── /ai                   → AI Assistant chatbot
    ├── /reviews              → College student reviews
    ├── /predictor            → Admission chance predictor
    ├── /saved                → Saved colleges, courses, seniors
    ├── /activity             → User journey timeline & analytics
    ├── /notifications        → Notification center
    └── /profile              → Profile & settings
    │
    │  ── SENIOR ROUTES ──
    ├── /senior-dashboard     → Senior mentor command center      [NEW]
    ├── /seniors/:id          → Senior's own public profile (shared with juniors)
    ├── /ai                   → AI Assistant (accessible to seniors too)
    ├── /reviews              → Reviews (accessible to seniors)
    ├── /activity             → Connected Juniors view (seniors see this as activity)
    ├── /notifications        → Notification center
    └── /profile              → Profile & settings
```

### Authentication Flow
```
Visit any /_app/* route
  → _app.tsx checks useAuth()
  → Not logged in → redirect to /signup
  → Logged in but onboardingCompleted = false:
      role === "senior" → redirect to /senior-onboarding
      role === "junior" (default) → redirect to /onboarding
  → Logged in & onboarded:
      role === "senior" visiting /dashboard → redirect to /senior-dashboard
      else → render AppSidebar (role-aware nav) + TopBar + page content

Signup page (role picker):
  User selects Junior → signs up → goes to /onboarding
  User selects Senior → signs up → goes to /senior-onboarding
```

### Data Providers (Global)
The root component (`__root.tsx`) wraps the entire app in:
1. `QueryClientProvider` — TanStack React Query for data fetching
2. `AuthProvider` — Firebase Auth context (from `useAuth.tsx`)
3. `Toaster` — Sonner toast container

---

## 5. FIRESTORE DATA MODEL

### Collection: `users`
Document ID = Firebase Auth UID

```typescript
{
  uid: string,
  email: string,
  fullName: string,
  role: "junior" | "senior",     // Set at signup — controls routing & nav
  onboardingCompleted: boolean,
  createdAt: ISO string,
  updatedAt?: ISO string,
  
  // Added after JUNIOR onboarding (/onboarding)
  grade: "Class 10" | "Class 12" | "JEE Aspirant" | "NEET Aspirant" | "Graduated",
  location: string,              // City / State
  targetYear: string,            // e.g. "2026"
  school: string,                // School or coaching center name
  interests: string[],           // e.g. ["Engineering", "AI / ML"]
  favoriteSubjects: string[],    // e.g. ["Math", "Physics"]
  goals: string[],               // e.g. ["Get into a Top College"]
  preferredLocation: string[],   // e.g. ["South", "Metro Cities"]
  budgetRange: string[],         // e.g. ["< 2L / yr", "2L - 5L"]
  collegeType: string,           // "Government" | "Private" | "Both"
  familyIncome: string,          // Optional
  
  // Added after SENIOR onboarding (/senior-onboarding)
  college: string,               // e.g. "PSG College of Technology"
  branch: string,                // e.g. "CSE"
  year: string,                  // "2nd Year" | "3rd Year" | "4th Year" | "Graduated"
  city: string,                  // e.g. "Coimbatore"
  hostel: "Hosteller" | "Day Scholar",
  topics: string[],              // Topics senior can help with (from 16-option list)
  availableHours: string,        // e.g. "9 AM – 11 PM"
  responseTime: string,          // e.g. "< 30 mins"
  maxQueriesPerWeek: string,     // e.g. "10" or "Unlimited"
  isVerified: boolean,           // false initially; admin verifies later
  rating: number,                // Starts at 0
  reviews: number,               // Starts at 0
  answered: number,              // Starts at 0
  profileViews: number,          // Starts at 0
  
  // Added from profile editing (both roles)
  phone?: string,
  bio?: string,
  photoURL?: string,             // Base64 compressed JPEG (~15-30 KB)
}
```

**NOTE:** Seniors are currently stored in the `users` collection (not a separate `seniors` collection). The `role` field distinguishes them. A dedicated `seniors` Firestore collection is still planned for production.

### Collection: `colleges`
Document ID = auto-generated Firestore ID
Managed exclusively through the Admin panel (`/admin`).

```typescript
{
  id: string,            // auto-generated
  name: string,          // e.g. "PSG College of Technology"
  location: string,      // e.g. "Coimbatore, Tamil Nadu"
  match: number,         // 0-100 match score for juniors
  package: string,       // e.g. "₹8.5 LPA"
  placement: string,     // e.g. "91%"
  fees: string,          // e.g. "₹1.72 L"
  rank: string,          // e.g. "251-300" (NIRF)
  tags: string[],        // e.g. ["CSE", "AI", "Top Placements"]
  rating: number,        // 0-5 star rating
  type: "Government" | "Autonomous" | "Deemed" | "Private" | "Government Aided",
  createdAt?: ISO string,
  updatedAt?: ISO string,
}
```

### Collection: `notifications`
Document ID = auto-generated Firestore ID

```typescript
{
  id: string,
  uid: string,           // Owner's Firebase Auth UID
  type: "Recommendation" | "Message" | "Update" | "Prediction" | "Reminder" | "System" | "Welcome",
  title: string,
  body: string,
  icon: string,          // key: "college" | "message" | "heart" | "predict" | "calendar" | "users" | "bell" | "mail"
  unread: boolean,
  createdAt: Firestore Timestamp,
  deliveredTo?: string,  // email or phone number it was delivered to
  deliveryChannel?: "email" | "phone",
}
```

### Collections: NOT YET IMPLEMENTED
- `seniors` — Dedicated senior profiles collection (seniors currently stored in `users` collection with `role: "senior"` field; the old `mock.ts` seniors array is still used for the listing/profile pages)
- `reviews` — College reviews (currently hardcoded in route file)
- `saved` — User's saved colleges/seniors (currently hardcoded)
- `messages` / `chats` — Messaging between juniors and seniors (not started)
- `predictions` — Stored prediction results (not started)

---

## 6. CURRENT PAGES — DETAILED BREAKDOWN

---

### 6.1 PUBLIC PAGES

#### `index.tsx` — Landing Page (`/`)
**Status:** ✅ Fully Complete
**File size:** 604 lines

**Sections:**
- `Nav` — Fixed header with logo, nav links (Colleges, Compare, Seniors, AI Assistant, Reviews, Predictor), Login/Get Started CTA
- `Hero` — Full-screen hero with animated glow background, headline "Bridge the gap between aspiration and admission", two CTAs
- `Stats` — 4 social proof stats: 5,000+ Colleges, 50K+ Students, 20K+ Verified Seniors, 10K+ Reviews (all static/marketing numbers)
- `Features` — 6 feature cards with hover animations (Framer Motion)
- `HowItWorks` — 3-step flow: Tell us about you → Get matches → Talk to senior
- `Testimonials` — 3 static testimonials (Arjun M., Priya R., Rohan K.)
- `FAQ` — Accordion-style FAQ with 4 entries (free/paid model, senior verification, predictor accuracy, target audience)
- `FinalCTA` — Dark radial gradient section with sign up CTA
- `Footer` — 4-column footer with Product and Company links

**Design:** Dark mode (`#0a0a1a` background), indigo brand (#4f46e5), grid background pattern, subtle animations

---

#### `signup.tsx` — Auth Page (`/signup`)
**Status:** ✅ Fully Functional — Role-aware signup added
**File size:** 385 lines

**Features:**
- Toggles between Sign Up and Log In modes
- **Role Picker (NEW):** Animated card selector on signup — "Junior (College Aspirant)" vs "Senior (College Mentor)"
  - Left panel headline and benefit bullets animate to match selected role
  - Junior selected → after signup → `/onboarding`
  - Senior selected → after signup → `/senior-onboarding`
- Sign Up: Role + Full Name + Email + Password → Firebase `createUserWithEmailAndPassword` → saves `role` field to Firestore
- Log In: Email + Password → Firebase `signInWithEmailAndPassword` → redirects to `/dashboard` (app guards redirect seniors to `/senior-dashboard`)
- Password show/hide toggle (eye icon)
- Social login buttons (Google, Apple, Microsoft) — **UI only, NOT functional**
- "Your data is safe with us" trust badge
- Split layout: left decorative panel with role-specific stats + mascots (StudentMascot + RobotMascot), right form panel
- Error handling with Sonner toast notifications
- Loading states with spinner

---

#### `onboarding.tsx` — Multi-Step Onboarding (`/onboarding`)
**Status:** ✅ Fully Functional
**File size:** 550 lines

**5 Steps:**
1. **You** — Grade selector (chip UI), City/State (text input), Target Year (text input), School/Coaching (text input). Validation: location, targetYear, school all required.
2. **Interests** — Multi-select interest chips (Engineering, Medical, CS, AI/ML, Design, Business, Law, Architecture, Pure Sciences, Commerce, Liberal Arts, Psychology) + Favorite Subjects multi-select (Math, Physics, Chemistry, Biology, English, Economics, CS)
3. **Goals** — 4 goal cards with checkbox: "Get into a Top College", "Explore Career Paths", "Crack JEE / NEET", "Study Abroad"
4. **Preferences** — Preferred location chips (Any, North, South, East, West, Metro Cities, Abroad), Budget chips (< 2L/yr, 2L-5L, 5L-10L, 10L+, Need scholarship), College Type dropdown (Govt/Private/Both), Family income (optional)
5. **Complete** — Success screen showing matched colleges count, recommended seniors (static 8), profile strength (static 92%)

**Navigation:** Back/Continue buttons with AnimatePresence transitions between steps. "Continue" on last step calls `saveOnboarding()` which writes to Firestore and redirects to `/dashboard`.
**Left panel:** Progress visualization with step icons and status

---

### 6.2 ADMIN PAGE

#### `admin.tsx` — Admin Panel (`/admin`)
**Status:** ✅ Fully Functional
**File size:** 873 lines

**Access Control:** NOT using Firebase Auth — uses hardcoded credentials:
- Email: `admin@collegecraft.com`
- Password: `CollegeCraft@2026`
- Session stored in `sessionStorage.collegecraft_admin`

**Features:**
- Stats bar: Total colleges, Government count, Autonomous count, Deemed count — all from live Firestore data
- College list with real-time Firestore subscription (`onSnapshot`)
- **Add College** — Full form modal: name, location, type (Government/Autonomous/Deemed/Private/Government Aided), rating, match %, NIRF rank, avg package, placement rate, fees, tags
- **Edit College** — Same form pre-populated
- **Delete College** — Two-step confirm then `deleteDoc`
- **Seed Tamil Nadu Colleges** — Bulk batch-writes data from `src/lib/collegeData.ts` (a large static file with ~100+ Tamil Nadu colleges) using Firestore batched writes (max 450 per batch)

**College Type Breakdown supported:** Government, Autonomous, Deemed, Private, Government Aided

---

### 6.3 AUTHENTICATED APP PAGES (/_app/*)

All pages inside `/_app/` render inside the `AppLayout` from `_app.tsx`. The layout consists of:
- `AppSidebar` (280px fixed left sidebar, hidden on mobile)
- `TopBar` (sticky search bar + bell icon + profile avatar)
- Main content area (padded, scrollable)

---

#### `_app.dashboard.tsx` — Dashboard (`/dashboard`)
**Status:** ⚠️ Partially Complete — static stats, real college data
**File size:** 179 lines

**Features:**
- Personalized greeting using `userData.fullName` from Firestore
- 4 Stat cards: Saved Colleges (12), Connected Seniors (7), Comparisons (4), Reviews Read (28) — **ALL STATIC, NOT DYNAMIC**
- **Recommended for You** — first 3 colleges from Firestore via `useColleges()`
- **Continue Your Journey** — 4 quick-access cards linking to Explore, Compare, Seniors, Predictor
- **AI CTA banner** — gradient card with link to `/ai`
- **Your Activity** — 3 static activity entries (not from Firestore)
- **Your Progress** — circular SVG progress meter hardcoded at 65% with 5 checkbox checklist items (3 done)
- **Upcoming Alert** — static "JEE Main Result 2024 · 25 Apr 2024" reminder

**Missing:** Dynamic stats, real activity feed, real progress tracking

---

#### `_app.explore.tsx` — Explore Colleges (`/explore`)
**Status:** ⚠️ UI Complete, Backend Partially Wired
**File size:** 175 lines

**Features:**
- Header with "Save Search" button (no functionality)
- Filter bar with buttons (Tamil Nadu, B.Tech, CSE, Fees: Any, Ranking, More Filters) — **STATIC, NO FILTERING LOGIC**
- 5 category tabs (All Colleges, Top Rated, High Placement, Low Fees, Counselling) — **STATIC, NO ACTIVE FILTERING**
- College list: renders all colleges from Firestore via `useColleges()`, each card shows name, location, tags, Avg Package, Placement, Fees (1st Year), NIRF Rank, Match %, rating star
- Sidebar: Fee range slider (UI only), College Type checkboxes (UI only), Popular Courses list (static), "Let AI Find Best Colleges" CTA banner
- **Missing:** Active tab filtering, search functionality, fee range slider functionality, sort logic, college image/thumbnail (currently a gradient placeholder)

---

#### `_app.compare.tsx` — Compare Colleges (`/compare`)
**Status:** ⚠️ UI Complete, Selection Not Interactive
**File size:** 102 lines

**Features:**
- Shows first 3 colleges from Firestore as "selected" — **HARDCODED SLICE, not user-selected**
- "Add College" empty slot button — no modal/functionality
- Key Metrics comparison table: Fees, Avg Package, Placement Rate, NIRF Rank, Type, Campus Life (hardcoded "Excellent"), Hostel, Top Recruiters
- Recharts `BarChart` comparing Avg Package (LPA) and Placement % across the 3 colleges
- Remove college button (X) — no functionality

**Missing:** College selection flow (search + add), persistent compare list, actual hostel/recruiter data

---

#### `_app.seniors.tsx` — Talk to Seniors (`/seniors`)
**Status:** ⚠️ Heavily Mocked — Profile Links Now Functional
**File size:** 115 lines

**Features:**
- Filter bar (College, Branch, Year, Hostel, More Filters) — **UI ONLY**
- "Verified by college email" info banner
- Senior cards from `src/lib/mock.ts` (4 hardcoded seniors: Rohit Kumar, Priya N., Vignesh S., Ananya Sri)
- Each card: name, college, branch, year, hostel status, "Can help with" topic tags, avg response time, rating (with review count), answered count, Online/Away status
- Sidebar filters (College dropdown, Branch dropdown, Year checkboxes) — **UI ONLY**
- "Chat Now" buttons — **NO REAL FUNCTIONALITY** (shows "coming soon" toast)
- **"View Profile" links — NOW FUNCTIONAL** → navigate to `/seniors/:id` (new route)

**Missing:**
- Seniors Firestore collection (seniors stored in `users` with `role: "senior"`, but listing still uses `mock.ts`)
- Real filtering/search
- Chat/messaging system

---

#### `_app.seniors.$id.tsx` — Senior Public Profile (`/seniors/:id`) — **NEW**
**Status:** ✅ UI Complete — Mocked Data, No Real Backend
**File size:** 639 lines

**Features:**
- Finds senior from `mock.ts` seniors array by numeric `id` param
- **Profile header card:** gradient banner, avatar with online/away status dot, name + BadgeCheck + "Verified Student" badge
- **4 stat tiles:** Rating, Answered count, Response time, Profile Views
- **3-tab system** (animated with Framer Motion `layoutId` underline indicator):
  - **About tab:** Bio text + 4 info tiles (Available Hours, Max Queries/Week, Accommodation, Questions Answered)
  - **Topics tab:** Clickable topic chips → click fills chat input and opens chat modal
  - **Reviews tab:** Rating summary with star breakdown bar chart (from `seniorReviews` in `mock.ts`), per-review cards with Helpful button
- **"More from [College]"** section — lists other seniors from the same college with links
- **Right sticky sidebar:**
  - Senior mini-card with status + respond time + answered count + profile views
  - **"Chat with [Name]" button** → opens animated chat slide-in modal
  - "Ask a Quick Question" scrolls to Topics tab
  - Verified Student badge card
  - Top Mentor gradient achievement card
  - "Leave a Review" button → opens review modal
- **Chat modal (slide-in, spring animation):** Pre-set quick questions, textarea input, sends toast on submit (no real backend)
- **Review modal:** 5-star interactive picker with hover labels, textarea, submit shows toast (no real backend)
- **Favourite button:** Local state heart toggle (not saved to Firestore)
- **Share button:** Copies `window.location.href` to clipboard

**Missing:**
- Real Firestore data (currently reads from `mock.ts`)
- Real chat/messaging backend
- Review submission to Firestore
- Favourite/save to Firestore

---

#### `_app.ai.tsx` — AI Assistant (`/ai`)
**Status:** ❌ No AI Integration — Static Demo
**File size:** 146 lines

**Features:**
- Chat header with RobotMascot + "Clear Chat" button (clears React state only)
- Welcome banner with RobotMascot and 4 capability cards (College Insights, Compare & Recommend, Admissions Guidance, Placements & Campus Life) — decorative only
- **Static pre-loaded conversation:** One hardcoded Q&A about PSG College CSE placements
- Message input: sends user message to local state only, **NO AI RESPONSE GENERATED**
- Suggested prompts sidebar: 5 hardcoded prompts that populate the input on click
- "Your Context" sidebar: shows user's interests/location/exam/budget from `userData`
- Recent Chats sidebar: 4 hardcoded past chat entries

**Missing:** AI model integration (Gemini API / OpenAI), conversation storage in Firestore, bot response logic, streaming

---

#### `_app.reviews.tsx` — Reviews (`/reviews`)
**Status:** ❌ Mostly Static/Mocked
**File size:** 69 lines

**Features:**
- 4 college cards pulled from Firestore (real data — name, location, rating)
- 3 hardcoded review entries (Rohit K., Priya N., Vignesh S. with static review text)
- Thumbs up / Reply buttons — **NO FUNCTIONALITY**

**Missing:** Reviews Firestore collection, submit review form, review filtering, college-specific review pages

---

#### `_app.predictor.tsx` — Admission Predictor (`/predictor`)
**Status:** ❌ UI Shell Only — No Prediction Logic
**File size:** 92 lines

**Features:**
- Form with State, Exam, Rank, Category, Branch dropdowns — **STATIC, NOT FUNCTIONAL** (all pre-filled with "Tamil Nadu", "JEE Main 2024", "12,540", "General", "CSE")
- "Predict Now" button — **NO ACTION**
- 3 buckets (Dream, Target, Safe) populated from Firestore college slices — just visual allocation, not based on any logic

**Missing:** Prediction algorithm, actual rank/cutoff data per college/branch, category-wise calculation, JoSAA/TNEA historical data integration

---

#### `_app.saved.tsx` — Saved Items (`/saved`)
**Status:** ❌ UI Complete, No Backend
**File size:** 154 lines

**Features:**
- 4 filter tabs (All 17, Colleges 8, Courses 4, Seniors 5) — **STATIC COUNTS**
- Saved Colleges: first 3 from Firestore with static priority (Dream/High) and static chance percentages
- Saved Courses: 4 hardcoded course names
- Saved Seniors: 3 from `mock.ts`
- "Chat" and "Saved/Unsave" buttons — **NO FUNCTIONALITY**
- Sidebar: StudentMascot, quote, Recharts PieChart of saved summary (static data), CTA to Compare
- "View All" buttons — **NO NAVIGATION**

**Missing:** `saved` collection in Firestore, save/unsave functionality, real saved college counts

---

#### `_app.activity.tsx` — My Activity (`/activity`)
**Status:** ❌ All Static/Mocked
**File size:** 161 lines

**Features:**
- 5 stat cards: Colleges Viewed (28), Colleges Saved (8), Seniors Connected (5), AI Questions (32), Predictions Made (7) — **ALL STATIC**
- College Journey timeline: 6 milestones (5 done, 1 in-progress) — **STATIC**
- Decision Readiness circular gauge at 76% — **STATIC**
- Breakdown bars (College Research 90%, Senior Guidance 60%, etc.) — **STATIC**
- AI Insights panel: Shows "strong interest in CSE, AI/ML" etc. — **STATIC**
- Recent Activity list from `mock.ts` (5 hardcoded entries)
- Activity Summary PieChart — static data

**Missing:** Real event logging system, activity Firestore collection, real computed stats from user actions

---

#### `_app.notifications.tsx` — Notifications (`/notifications`)
**Status:** ✅ Fully Functional (most complete backend integration)
**File size:** 733 lines

**Features:**
- Real-time Firestore subscription via `useNotifications()` hook
- Filter tabs: All, Unread, Recommendation, Message, Update, Reminder, System — fully functional
- Mark as read (single or all) — writes to Firestore
- Delete single notification — deletes from Firestore
- Clear All — batch delete from Firestore
- Auto-seed welcome notifications on first visit
- **Phone registration modal** — saves phone to `userData.phone` in Firestore, creates notification records
- Expandable notification cards showing delivery channel (email/phone), delivery address, read status
- Contact info banner showing registered email + phone
- Notification summary stats (Total, Unread, By Email, By Phone)
- Quick Actions panel (Register Phone, Generate New Notifications, Mark All Read)
- Unread count badge shown live in sidebar and TopBar

---

#### `_app.profile.tsx` — Profile & Settings (`/profile`)
**Status:** ✅ Mostly Functional
**File size:** 800 lines

**Features:**
- **Profile Header:** gradient banner, profile photo (with Base64 upload via canvas compression), name, grade, target year, interest tags
- **College Readiness Score:** circular gauge hardcoded at 82/100
- **AI Student Profile:** 4 tiles showing interests, preferred location, grade/year, budget — sourced from `userData`
- **AI Summary text:** dynamically generated from `userData` fields
- **Dream College Tracker:** top 3 colleges from Firestore with match % progress bars
- **Connected Seniors:** top 3 from `mock.ts`
- **Top College Matches:** 3 colleges from Firestore
- **Preference Snapshot:** table of Stream, Branch Focus, College Type, School, Location from `userData`
- **Recent Activity:** from `mock.ts`
- **Danger Zone:** Account deletion with password re-authentication
- **Edit Profile Modal** — edits: fullName, location, school, grade, targetYear, phone, bio, collegeType + photo change — saves to Firestore + Firebase Auth displayName
- **Share Profile Modal** — generates profile URL, copy to clipboard, native share API, WhatsApp share link
- **Delete Account Modal** — requires typing "DELETE" + entering password → Firebase re-authentication → Firestore document deletion → Firebase Auth account deletion

---

## 7. COMPONENTS

### `AppSidebar.tsx`
**File:** `src/components/AppSidebar.tsx` | 183 lines

- Left nav sidebar (280px, sticky, hidden on mobile — desktop only)
- **Role-aware navigation (NEW):** Reads `userData.role` — seniors see different nav items:
  - **Junior nav:** Dashboard, Explore Colleges, Compare Colleges, Talk to Seniors, AI Assistant ("New" badge), Reviews, Admission Predictor, Saved, My Activity, Notifications (live unread badge), Profile & Settings
  - **Senior nav:** Senior Dashboard, Chat Requests, My Public Profile, AI Assistant ("New" badge), Reviews, Connected Juniors, Notifications (live unread badge), Profile & Settings
- **Senior Mentor role badge** (emerald pill) displayed below logo for seniors
- **Bottom CTA:**
  - Juniors: "Upgrade to Premium" gradient card (UI only, no payment)
  - Seniors: "You're a Mentor!" emerald tip card (no functionality)
- Unread notification count from `useNotifications()` — animated pulse badge on Notifications item
- User profile pill at bottom with popup menu (Profile & Settings link + Log Out)
- Avatar: shows profile photo (Base64) or initial letter; seniors get emerald background, juniors get gradient
- Active route highlighted with `gradient-brand` text-white style

### `TopBar.tsx`
**File:** `src/components/TopBar.tsx` | 43 lines

- Sticky global search bar (⌘K hint, but no command palette functionality)
- Bell icon with live unread count badge linking to `/notifications`
- User avatar (photo or initial) linking to `/profile`

### `Mascots.tsx`
**File:** `src/components/Mascots.tsx` | 85 lines

Two SVG mascots used throughout the app:
- `RobotMascot` — Floating animated robot (Framer Motion y-animation, optional `floating` prop). Used in: AI page, Dashboard, Signup, Onboarding, Explore sidebar
- `StudentMascot` — Student holding a book. Used in: Signup, Onboarding, Saved page sidebar

Both are pure SVG components — no image dependencies.

---

## 8. HOOKS

### `useAuth.tsx`
**File:** `src/hooks/useAuth.tsx` | 340 lines

Context provider + hook exposing:
```typescript
{
  user: FirebaseUser | null,
  userData: FirestoreUserDoc | null,
  loading: boolean,
  signUp(email, password, fullName, role?): Promise<void>,  // role: "junior" | "senior"
  logIn(email, password): Promise<void>,
  logOut(): Promise<void>,
  saveOnboarding(data): Promise<void>,                     // Junior onboarding data
  saveSeniorOnboarding(data): Promise<void>,               // NEW: Senior onboarding data
  updateUserProfile(data): Promise<void>,    // Updates Firestore + Firebase Auth displayName
  uploadProfilePhoto(file): Promise<string>, // Compresses to Base64, stores in Firestore
  deleteAccount(password): Promise<void>,    // Re-auths then deletes Firestore doc + Auth account
}
```

**`signUp` now accepts `role` parameter** — saved to Firestore as `role: "junior" | "senior"` field.

**`saveSeniorOnboarding(data)` (NEW):** Writes senior profile fields to `users/{uid}` document, sets `role: "senior"`, `onboardingCompleted: true`, and initializes `isVerified: false`, `rating: 0`, `reviews: 0`, `answered: 0`, `profileViews: 0`.

**Profile Photo Storage:** Uses a custom `compressImage()` function that resizes the image to max 200×200px JPEG at 0.7 quality using HTML Canvas, converts to Base64 string, and stores directly in the Firestore user document. Firebase Storage is NOT used.

**Safety mechanisms:**
- 5-second timeout on `onAuthStateChanged` in case Firebase is unreachable
- 5-second timeout on Firestore reads in case DB is not accessible
- Fallback to minimal user object if Firestore fails

### `useColleges.tsx`
**File:** `src/hooks/useColleges.tsx` | 56 lines

```typescript
interface College {
  id: string, name: string, location: string, match: number,
  package: string, placement: string, fees: string, rank: string,
  tags: string[], rating: number, type: string
}
useColleges() → { colleges: College[], loading: boolean }
```

- Real-time Firestore subscription to `colleges` collection, ordered by name
- 5-second safety timeout
- Used by: Dashboard, Explore, Compare, Predictor, Reviews, Saved, Profile

### `useNotifications.tsx`
**File:** `src/hooks/useNotifications.tsx` | 248 lines

```typescript
useNotifications() → {
  notifications: Notification[],
  loading: boolean,
  unreadCount: number,
  markAsRead(id): Promise<void>,
  markAllAsRead(): Promise<void>,
  deleteNotification(id): Promise<void>,
  clearAll(): Promise<void>,
  createNotification(data): Promise<void>,
  seedWelcomeNotifications(): Promise<void>,
}
```

- Real-time Firestore subscription filtered by current user's UID
- `seedWelcomeNotifications()` creates 5 initial notification documents on first visit
- Phone channel support: if `userData.phone` exists, adds a phone-delivered notification

### `use-mobile.tsx`
**File:** `src/hooks/use-mobile.tsx` | small utility hook
- Detects if viewport is mobile using `matchMedia("(max-width: 768px)")`

---

## 9. LIB / UTILITIES

### `firebase.ts`
**File:** `src/lib/firebase.ts` | 32 lines

Initializes Firebase app (`seniorsage-d8b20` project), exports:
- `app` — Firebase App instance
- `auth` — Firebase Auth instance
- `db` — Cloud Firestore instance
- `analytics` — Firebase Analytics (browser-only, conditionally initialized)

### `mock.ts`
**File:** `src/lib/mock.ts` | 135 lines

Static mock data for features not yet connected to Firestore:
- **`seniors[]`** — 4 richly-expanded senior profiles (Rohit Kumar, Priya N., Vignesh S., Ananya Sri) from PSG College of Technology. Each has:
  - `id`, `name`, `college`, `branch`, `year`, `city`, `hostel`, `rating`, `reviews`, `response`, `answered`, `profileViews`, `status` (Online/Away)
  - `topics[]` — array of help topics
  - `bio` — full bio text
  - `availableHours`, `maxQueriesPerWeek`
  - **`chatRequests[]`** — NEW: pending request objects with `{id, name, avatar, question, time, read}` — used by Senior Dashboard
  - **`recentChats[]`** — NEW: recent conversation objects with `{id, name, avatar, last, time}` — used by Senior Dashboard
- **`seniorReviews`** — NEW: exported `Record<number, Review[]>` mapping senior `id` to review array. Each review: `{id, name, avatar, rating, comment, college, time}`. Used by `/seniors/:id` profile page.
- `notifications[]` — 7 static notification objects (NOTE: notifications are now stored in Firestore; this export is likely unused)
- `activity[]` — 5 activity log entries

### `collegeData.ts`
**File:** `src/lib/collegeData.ts` | ~59KB large file

A static TypeScript array of Tamil Nadu college data used exclusively by the Admin panel's "Seed TN Colleges" feature. Contains 100+ pre-defined colleges with name, location, type, rating, fees, placement, package, rank, tags, and match scores.

### `utils.ts`
**File:** `src/lib/utils.ts` | tiny utility
- Exports `cn()` — Tailwind class merging utility using `clsx` + `tailwind-merge`

### `config.server.ts` / `error-capture.ts` / `error-page.ts`
Server-side Vite/Nitro configuration files for TanStack Start SSR setup.

---

## 10. ROUTING CONFIGURATION

### `router.tsx`
Creates the TanStack Router instance with `QueryClient` as context.

### `routeTree.gen.ts`
Auto-generated route tree (11KB). Lists all routes connected via TanStack Router's file-based routing plugin. Updated automatically via Vite plugin.

### `vite.config.ts`
Configures:
- `@tanstack/router-plugin/vite` — file-based routing generation
- `@vitejs/plugin-react` — React support
- `@tailwindcss/vite` — Tailwind v4 Vite plugin
- `vite-tsconfig-paths` — TypeScript path aliases (`@/` → `src/`)

---

## 11. CURRENT IMPLEMENTATION STATUS SUMMARY

| Feature | Route | Status | Backend |
|---|---|---|---|
| Landing Page | `/` | ✅ Complete | — |
| Auth (Sign Up / Login) | `/signup` | ✅ Complete + Role picker | Firebase Auth + Firestore |
| Junior Onboarding | `/onboarding` | ✅ Complete | Firestore |
| **Senior Onboarding** | `/senior-onboarding` | ✅ NEW — UI Complete | Firestore (writes to `users` collection) |
| Admin Panel | `/admin` | ✅ Complete | Firestore CRUD |
| Junior Dashboard | `/dashboard` | ⚠️ Partial | Stats mocked, colleges real |
| **Senior Dashboard** | `/senior-dashboard` | ✅ NEW — UI Complete | Mocked (reads from `mock.ts`) |
| Explore Colleges | `/explore` | ⚠️ Partial | College list real, filters mocked |
| Compare Colleges | `/compare` | ⚠️ Partial | Data real, selection mocked |
| Seniors Listing | `/seniors` | ⚠️ Mocked listing, links now work | mock.ts; no Firestore seniors collection |
| **Senior Profile** | `/seniors/:id` | ✅ NEW — UI Complete | Mocked (reads from `mock.ts`) |
| AI Assistant | `/ai` | ❌ Shell | No AI integration |
| Reviews | `/reviews` | ❌ Mostly Mocked | Reviews hardcoded |
| Admission Predictor | `/predictor` | ❌ Shell | No prediction logic |
| Saved Items | `/saved` | ❌ Mocked | No saved Firestore collection |
| My Activity | `/activity` | ❌ Mocked | No activity Firestore collection |
| Notifications | `/notifications` | ✅ Complete | Fully on Firestore |
| Profile & Settings | `/profile` | ✅ Mostly Complete | Firestore + Firebase Auth |

---

## 12. FUTURE PAGES & FEATURES (PLANNED / NOT YET BUILT)

### 12.1 Senior Registration & Onboarding — ✅ PARTIALLY BUILT
**Current State:** Route picker on `/signup` + `/senior-onboarding` wizard are LIVE.

**What's built:**
- Role picker on signup (Junior / Senior) — writes `role` field to Firestore
- `/senior-onboarding` — 4-step wizard: College Info → Expertise (topics) → Availability → Complete screen
- Data saved to `users/{uid}` in Firestore via `saveSeniorOnboarding()`
- `_app.tsx` auto-redirects seniors to correct onboarding
- AppSidebar shows role-specific nav for seniors

**What's still missing:**
- College email verification for the "Verified" badge (currently `isVerified: false` always)
- Admin verification workflow
- Profile photo upload from onboarding (available in `/profile` edit modal)
- LinkedIn/GitHub links
- A dedicated `seniors` Firestore collection (seniors currently in `users` collection)
- Seniors from the listing page still come from `mock.ts`, not from Firestore `users`

### 12.2 Senior Profile Public Pages — ✅ UI BUILT (mocked data)
**Route:** `/seniors/:id` — **LIVE**

**What's built:**
- Full public profile page (639 lines) — see Section 6.3 for full breakdown
- 3-tab UI: About, Topics, Reviews
- Chat modal (UI only — no real backend)
- Review submission modal (UI only — no real backend)
- Favourite toggle (local state only)
- Share button (copies URL)

**What's still missing:**
- Real Firestore data source (currently reads from `mock.ts` seniors array by numeric id)
- Real chat/messaging backend
- Review persistence to Firestore

### 12.3 Messaging / Chat System
**Route Needed:** `/chat/:conversationId` or sidebar drawer

Real-time messaging between junior and senior:
- Firestore `messages` collection with `uid_junior`, `uid_senior`, `messages[]`
- Real-time `onSnapshot` subscription
- Message bubble UI (already designed in AI page as inspiration)
- Online/Away status indicator
- Push notifications when senior replies

### 12.4 College Detail Pages
**Route Needed:** `/colleges/:collegeId`

Deep-dive college page:
- Hero image/banner
- Tabs: Overview, Placements, Fees & Scholarships, Campus Life, Hostel, Admissions, Reviews
- Historical placement trend (Recharts line graph)
- Recruiter list
- Cut-off data (branch-wise, category-wise)
- Connected seniors from this college
- Add to Compare button (persistent compare list)
- Save/Unsave button (writes to Firestore)

### 12.5 Real AI Assistant Integration
**Route:** `/ai` (existing — needs backend wiring)

- Integrate Gemini API (via `firebase-ai-logic` or direct API call)
- System prompt grounded with college context from Firestore
- Streaming responses
- Chat history stored in Firestore `conversations` collection
- Context-aware: user's profile (interests, location, budget) sent as system context
- College search tool: AI can query Firestore colleges to give factual answers
- Suggested follow-up questions

### 12.6 Admission Predictor Engine
**Route:** `/predictor` (existing — needs backend wiring)

- Integrate actual cutoff data (JoSAA round-wise, TNEA rank lists, state counselling)
- Algorithm: rank → category → home state → college/branch match
- Dream / Target / Safe bucketing based on historical acceptance probability
- Export results as PDF
- Save predictions to Firestore

### 12.7 Real Reviews System
**Route:** `/reviews` (existing) + `/colleges/:id/reviews`

- `reviews` Firestore collection
- Schema: `uid`, `collegeId`, `rating (1-5)`, `body`, `branch`, `year`, `likes[]`, `createdAt`
- Submit review form (authenticated users only)
- College-specific review filtering
- Helpful / Not helpful voting
- Reply system

### 12.8 Saved Items Backend
**Route:** `/saved` (existing — needs backend wiring)

- `saved` Firestore collection (or subcollection `users/{uid}/saved`)
- Schema: `type: "college" | "senior" | "course"`, `refId`, `savedAt`
- Save/Unsave buttons on all college cards and senior cards
- Real counts in Saved page tabs
- Priority setting (Dream / High / Safe)

### 12.9 Activity Tracking
**Route:** `/activity` (existing — needs backend wiring)

- Event logging system: every action (view college, save, chat, predict, search) logs to Firestore `activity` collection
- Schema: `uid`, `action`, `label`, `tag`, `metadata`, `timestamp`
- Dashboard stats computed from this collection
- Activity insights derived from event patterns

### 12.10 Premium / Subscription System
**Mentioned in:** Sidebar "Upgrade to Premium" CTA

- Tiered plans: Free (explore, basic AI), Premium (advanced filters, 1-on-1 senior calls, PDF exports)
- Payment integration (Razorpay for India)
- `subscription` field in Firestore `users` document
- Paywall gating on premium features

### 12.11 Dark Mode Toggle
**Current state:** CSS variables defined for `.dark` class but no toggle UI exists

- Theme toggle button in TopBar or Profile settings
- Persist preference in `localStorage`
- Respect system `prefers-color-scheme`

### 12.12 Mobile Navigation
**Current state:** AppSidebar is `hidden lg:flex` — invisible on mobile with no fallback

- Mobile hamburger menu
- Bottom navigation bar for mobile (Dashboard, Explore, Seniors, AI, Profile)
- Responsive design pass for all authenticated pages

### 12.13 Global Search / Command Palette
**Current state:** TopBar search input is purely decorative (⌘K hint with no functionality)

- `cmdk` package is already installed (`cmdk: ^1.1.1`)
- Implement fuzzy search across colleges, seniors, features
- Keyboard shortcut ⌘K to open
- Recent searches

### 12.14 Notification Push / Email System
**Current state:** Notifications stored in Firestore but actual email/SMS delivery is simulated

- Integrate a real email service (e.g., Firebase Extensions → SendGrid, or Resend)
- SMS/WhatsApp via Twilio or Msg91 for Indian phone numbers
- Firestore triggers (Cloud Functions) to send emails when a notification is created

### 12.15 Admin Panel Enhancements
**Current state:** Only manages colleges

Future admin capabilities:
- Manage seniors (verify, approve, ban)
- Manage users (view, ban)
- Manage reviews (moderate, delete)
- Notification broadcast (send to all users)
- Analytics dashboard (user growth, active users, popular colleges)

---

## 13. KEY TECHNICAL DECISIONS & GOTCHAS

1. **No Firebase Storage** — Profile photos are Base64-compressed and stored directly in Firestore to avoid Firebase Storage setup. This works for small images but has Firestore document size limits (1MB per document). Large photos will fail.

2. **Admin Auth is not Firebase Auth** — The admin panel uses hardcoded credentials stored in `sessionStorage`. This is intentional for simplicity but insecure. Should be replaced with Firebase Auth custom claims or a separate admin Firebase project.

3. **Seniors are fully mocked** — The `seniors[]` array in `mock.ts` is used across `/seniors`, `/saved`, and `/profile` pages. There is no Firestore `seniors` collection yet.

4. **College match % is a static field** — The `match` field on each college in Firestore is manually set by the admin, not computed from the user's profile. True personalized matching requires a recommendation algorithm.

5. **Router uses `/_app` prefix** — All authenticated routes are nested under `/_app` in TanStack Router's file-based routing convention. The `_` prefix means it's a layout route that doesn't add to the URL path.

6. **useColleges is global and unfiltered** — It fetches ALL colleges sorted by name. For large datasets (1000+ colleges), this will be slow and expensive. Pagination and server-side filtering will be needed.

7. **Firestore safety timeouts** — Both `useAuth` and `useColleges` have 5-second timeouts that stop the loading state even if Firebase doesn't respond. This prevents infinite loading but may show stale/empty UI.

8. **The app name is inconsistent** — The codebase mixes "Edu_Connect", "CollegeCraft", and "edu_connect" across different files (meta titles, admin panel, share text). Should be standardized.

9. **Senior data is split between Firestore and mock.ts** — Real senior accounts created via signup/senior-onboarding go to Firestore `users` collection with `role: "senior"`. But the seniors listing (`/seniors`), profile pages (`/seniors/:id`), and Senior Dashboard all read from `src/lib/mock.ts`. These two data sources are not yet connected — a real senior signing up won't appear in the public listing.

10. **Senior Dashboard uses mock senior by index** — `_app.senior-dashboard.tsx` reads `seniors[0]` from `mock.ts` regardless of who is logged in. It then layering real `userData` fields on top (name, college, bio, etc.) where available. This means stats (chatRequests, recentChats, answered, rating, profileViews) are always Rohit Kumar's mock data.

11. **`/seniors/1` is hardcoded in senior nav** — The AppSidebar senior nav links "My Public Profile" to `/seniors/1` (hardcoded). This should dynamically link to the senior's actual Firestore document ID.

---

## 14. FILE INDEX

```
src/
├── styles.css                    Design system + CSS variables
├── router.tsx                    TanStack Router setup
├── routeTree.gen.ts              Auto-generated route tree (14KB — includes new senior routes)
├── server.ts                     Nitro server entry
├── start.ts                      App entry point
│
├── components/
│   ├── AppSidebar.tsx            Left nav sidebar — ROLE-AWARE (junior vs senior nav)
│   ├── TopBar.tsx                Top search bar + notifications
│   ├── Mascots.tsx               RobotMascot + StudentMascot SVGs
│   └── ui/                       shadcn/ui components (accordion, button, dialog, etc.)
│
├── hooks/
│   ├── useAuth.tsx               Firebase Auth context + all auth operations (incl. saveSeniorOnboarding)
│   ├── useColleges.tsx           Real-time Firestore college data hook
│   ├── useNotifications.tsx      Real-time Firestore notification CRUD hook
│   └── use-mobile.tsx            Mobile viewport detection hook
│
├── lib/
│   ├── firebase.ts               Firebase app initialization + exports
│   ├── mock.ts                   Mock data: seniors (expanded), seniorReviews (NEW), notifications, activity
│   ├── collegeData.ts            Static Tamil Nadu college data for admin seeding (~59KB)
│   ├── utils.ts                  cn() class merge utility
│   ├── config.server.ts          Server-side config
│   ├── error-capture.ts          Error capture utilities
│   └── error-page.ts             Error page helpers
│   └── api/                      API route handlers (server-side)
│
└── routes/
    ├── __root.tsx                Root layout (QueryClient + AuthProvider + Toaster)
    ├── index.tsx                 Landing page (/)
    ├── signup.tsx                Auth page — role picker + sign up/login (385 lines)
    ├── onboarding.tsx            Junior onboarding wizard (/onboarding)
    ├── senior-onboarding.tsx     Senior mentor setup wizard (/senior-onboarding) ★ NEW
    ├── admin.tsx                 Admin panel (/admin)
    ├── _app.tsx                  Authenticated layout — role-aware redirect logic
    ├── _app.dashboard.tsx        Junior dashboard (/dashboard)
    ├── _app.senior-dashboard.tsx Senior mentor command center (/senior-dashboard) ★ NEW
    ├── _app.explore.tsx          Explore colleges (/explore)
    ├── _app.compare.tsx          Compare colleges (/compare)
    ├── _app.seniors.tsx          Senior listing page (/seniors)
    ├── _app.seniors.$id.tsx      Senior public profile page (/seniors/:id) ★ NEW
    ├── _app.ai.tsx               AI assistant (/ai)
    ├── _app.reviews.tsx          College reviews (/reviews)
    ├── _app.predictor.tsx        Admission predictor (/predictor)
    ├── _app.saved.tsx            Saved items (/saved)
    ├── _app.activity.tsx         User activity (/activity)
    ├── _app.notifications.tsx    Notifications (/notifications)
    ├── _app.profile.tsx          Profile & settings (/profile)
    └── README.md                 Route naming convention notes
```

## 15. SENIOR IMPLEMENTATION SUMMARY (Added 2026-06-25)

The senior-side of the platform has been substantially built. Here's what was added in this phase:

### What Was Built
| Item | File | Status |
|---|---|---|
| Role picker on signup | `signup.tsx` | ✅ Live — saves `role` to Firestore |
| Senior onboarding wizard (4 steps) | `senior-onboarding.tsx` | ✅ Live — saves to Firestore |
| `saveSeniorOnboarding()` in useAuth | `useAuth.tsx` | ✅ Live |
| Role-aware routing in `_app.tsx` | `_app.tsx` | ✅ Live |
| Role-aware AppSidebar (junior vs senior nav) | `AppSidebar.tsx` | ✅ Live |
| Senior dashboard UI | `_app.senior-dashboard.tsx` | ✅ UI only — mocked data |
| Senior public profile page with tabs + chat modal + review modal | `_app.seniors.$id.tsx` | ✅ UI only — mocked data |
| "View Profile" links on seniors listing | `_app.seniors.tsx` | ✅ Now navigates to `/seniors/:id` |
| Expanded mock senior data (chatRequests, recentChats, bio, city) | `mock.ts` | ✅ Done |
| `seniorReviews` export for profile page | `mock.ts` | ✅ Done |

### What's NOT Yet Connected
| Gap | Impact |
|---|---|---|
| Seniors from Firestore not shown in listing | `/seniors` listing reads `mock.ts`, not Firestore |
| Senior Dashboard uses `mock.ts` senior 0 | Stats are hardcoded, not real-time |
| Chat is UI-only | "Chat Now" shows toast — no real messages |
| Review submission is UI-only | Reviews not saved to Firestore |
| College email verification not implemented | `isVerified` is always `false` |
| Senior profile URL uses numeric mock ID | Should use Firestore document UID |
| No admin verification workflow for seniors | Planned in Section 12.15 |
