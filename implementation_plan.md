# Secondary School Portal & Website — Implementation Plan

## Overview

A production-grade monorepo Next.js 15 App Router application serving four distinct audiences: **Public visitors**, **Students/Guardians** (passwordless), **Form Teachers**, and **Superadmins**. The system handles school admissions, academic result management, and public web presence — all from a single codebase deployed on Vercel, with a PostgreSQL database hosted on Render.

---

## 1. School Identity & Config

- **Name**: Christar Crowns School
- **Motto**: Godliness Discipline and Excllence
- **Address**: Behind Udu Market, Beside Church of God, Udu Road, Udu L.G.A., Delta State.
- **Deployment**: Frontend on Vercel, DB on Render.
- **Admin**: Dedicated Superadmin setup with its own unique link.

## 2. Assumptions & System Constraints

1. **Class Structure**: Follows Primary and Junior Secondary structure.
2. **Grading System**: Custom 7-tier scale:
   - 90-100% = A1 (Excellent)
   - 80-89% = A2 (Excellent)
   - 70-79% = B2 (Very Good)
   - 60-69% = B3 (Good)
   - 50-59% = C4 (Average)
   - 40-49% = D (Pass)
   - 0-39% = F9 (Fail)
3. **Score Columns**: 1st Test, 2nd Test, Term's Exam, Total, Last Term Comm, Total Average, Grade, Subject Position, Teacher's Remarks.
4. **Traits & Skills**: 
   - **Observation & Conduct**: Honesty, Leadership, Punctuality, Cleanliness, Attentiveness, Maturity, Politeness, Emotional Balance (Rated 1-5).
   - **Physical Skills**: Handwriting, Handwork, Drama, Sports, Ball Game, Track Event, Throws, Jumps (Rated 1-5).
5. Guardian WhatsApp number is the primary contact (Nigerian format +234...).
6. The `canvas-confetti` animation triggers on the `/status` page when a student's status shows as `ACTIVE` (approved).
7. No email/SMS on enrollment — only on approval.
8. Cloudinary free tier is sufficient for passport photos (≤25MB per file).
9. The broadsheet "Compile & Lock" is one-way — once locked by Teacher, only Superadmin can unlock/reject.

---

## Proposed Changes

### Phase 1 — Scaffold & Config

#### [NEW] `school-portal/` (root directory initialized via `create-next-app`)
- Next.js 15 App Router, TypeScript strict mode, Tailwind CSS
- All configs: `tailwind.config.ts`, `tsconfig.json`, `.env.example`
- Dependencies installed: `prisma`, `@prisma/client`, `jose`, `bcryptjs`, `lucide-react`, `canvas-confetti`, `axios`, `nodemailer`, `cloudinary`, `@types/*`

---

### Phase 2 — Database Schema

#### [NEW] [`prisma/schema.prisma`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/prisma/schema.prisma)
Models to define:

| Model | Key Fields |
|---|---|
| `SchoolConfig` | singleton: session, term, dates, fees, asset URLs |
| `Session` | year string e.g. `2025/2026`, active bool |
| `ClassArm` | name, level, formTeacherId |
| `Subject` | name, code, applicableLevels (array) |
| `Student` | all biodata, status enum, admissionNumber, trackingCode, classArmId |
| `Teacher` | name, email, phone, hashedPassword, mustChangePassword, classArmId, isActive |
| `Superadmin` | name, email, hashedPassword |
| `ScoreRecord` | studentId, subjectId, classArmId, sessionId, term, firstTest, secondTest, exam, total, grade, position, remark |
| `AffectivePsychomotorRecord` | studentId, sessionId, term, observationTraits JSON, physicalSkills JSON, attendance, classTeacherRemark, headTeacherRemark |
| `BroadsheetState` | classArmId, sessionId, term, status enum (DRAFT/LOCKED/RELEASED) |
| `AdmissionCounter` | sessionId, classLevel, lastSequence — for atomic number generation |

#### [NEW] [`prisma/seed.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/prisma/seed.ts)
- Creates Superadmin (`superadmin@christarcrowns.edu.ng`, hashed default password)
- Seeds default Primary and JSS class arms
- Seeds subjects per level based on the result sheets provided
- Creates initial session `2025/2026` as active
- Creates initial `SchoolConfig` row

---

### Phase 3 — Library Utilities

#### [NEW] [`src/lib/prisma.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/prisma.ts)
Singleton Prisma client with connection pooling-safe global instance for Vercel serverless.

#### [NEW] [`src/lib/auth.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/auth.ts)
- `signJWT(payload, role)` → `jose` JWT signed with `HS256`, 8-hour expiry
- `verifyJWT(token)` → decoded payload or throws
- `hashPassword(plain)` → `bcryptjs` hash (rounds: 12)
- `comparePassword(plain, hash)` → boolean
- Cookie name constants

#### [NEW] [`src/lib/grading.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/grading.ts)
- Custom 7-tier grading logic
- `computeGrade(total: number): { grade: string; remark: string }`
- `computePositions(scores: StudentTotal[]): RankedResult[]` — handles ties
- `computeCumulativeAverage(terms: TermTotal[]): number`
- `computePromotionalStatus(averages): 'PROMOTED' | 'REPEATED' | 'PENDING'`

#### [NEW] [`src/lib/sms.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/sms.ts)
- `sendAdmissionSMS(phone, studentName, admissionNumber, classArm)` via Termii API
- Graceful error handling — log failure, don't block approval flow

#### [NEW] [`src/lib/email.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/email.ts)
- `sendAdmissionEmail(to, payload)` via Nodemailer with HTML template

#### [NEW] [`src/lib/utils.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/lib/utils.ts)
- `generateTrackingCode()` → `REG-XXXX` (random 4-char alphanumeric)
- `generateAdmissionNumber(sessionYear, classLevel, tx)` → atomic via Prisma transaction on `AdmissionCounter`
- `formatWhatsAppLink(phone, message)` → `wa.me/{phone}?text={encoded}`

---

### Phase 4 — API Routes

#### [NEW] `src/app/api/auth/`
| Route | Method | Description |
|---|---|---|
| `login/route.ts` | POST | Teacher/Superadmin login → issues JWT cookie |
| `logout/route.ts` | POST | Clears session cookie |
| `change-password/route.ts` | POST | Teacher first-login password change |
| `reset/route.ts` | POST | Superadmin-triggered teacher password reset |

#### [NEW] `src/app/api/admissions/`
| Route | Method | Description |
|---|---|---|
| `register/route.ts` | POST | Public enrollment → creates PENDING student, returns tracking code |
| `status/route.ts` | GET | Status lookup by tracking code or phone |
| `[id]/approve/route.ts` | POST | Superadmin approve → atomic admission number + SMS/email |
| `[id]/reject/route.ts` | POST | Superadmin reject with reason |

#### [NEW] `src/app/api/scores/`
| Route | Method | Description |
|---|---|---|
| `entry/route.ts` | POST | Teacher: upsert score records for class |
| `broadsheet/route.ts` | GET | Teacher/Superadmin: computed broadsheet for class/term |
| `lock/route.ts` | POST | Teacher: compile & lock broadsheet |
| `release/route.ts` | POST | Superadmin: approve & release results |

#### [NEW] `src/app/api/superadmin/`
| Route | Description |
|---|---|
| `students/route.ts` | Directory search, soft/hard delete |
| `staff/route.ts` | Create/update/deactivate teachers |
| `classes/route.ts` | Create/update class arms, assign teachers |
| `config/route.ts` | Update school config, session/term, asset uploads |

---

### Phase 5 — Middleware

#### [NEW] [`src/middleware.ts`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/middleware.ts)
Edge-compatible route protection using `jose`:
```
/dashboard/superadmin/* → requires SUPERADMIN JWT role
/dashboard/teacher/*    → requires TEACHER JWT role
/dashboard/teacher/*    → if mustChangePassword → redirect to /dashboard/teacher/change-password
/(auth)/login           → if already authenticated → redirect to role dashboard
```

---

### Phase 6 — Superadmin Dashboard

#### [NEW] `src/app/dashboard/superadmin/admissions/page.tsx`
- Pending queue table with passport photo thumbnail
- Inline class arm assignment dropdown
- "Approve & Assign" button → triggers approval API → `canvas-confetti`

#### [NEW] `src/app/dashboard/superadmin/students/page.tsx`
- Universal directory with search/filter
- Student profile drawer: all biodata, current class, WhatsApp link

#### [NEW] `src/app/dashboard/superadmin/staff/page.tsx`
- Teacher creation form (name, email, phone, temp password, class arm)
- Password reset button

#### [NEW] `src/app/dashboard/superadmin/results/page.tsx`
- Session/term master clock controls
- Submission monitor: which Form Teachers have locked their broadsheet
- "Approve & Release" toggle per class/term

---

### Phase 7 — Teacher Dashboard

#### [NEW] `src/app/dashboard/teacher/my-class/page.tsx`
- Tabbed score entry: subjects × students grid (1st Test/2nd Test/Exam inputs)
- Auto-calculated totals, grades displayed inline
- Affective/psychomotor trait selectors (1–5 per trait)
- Class Teacher remark textarea

#### [NEW] `src/app/dashboard/teacher/broadsheet/page.tsx`
- Full class ranked broadsheet table
- Animated "Compile & Lock" button with confirmation modal

#### [NEW] `src/app/dashboard/teacher/settings/page.tsx`
- Profile info (read-only assigned class)
- Password change form

---

### Phase 8 — Public Pages

#### [NEW] `src/app/(public)/page.tsx` — Landing Page
- Hero with school name, motto, CTAs (Enroll, Check Result, Check Status)
- Photo gallery (Cloudinary images)
- Footer with contacts

#### [NEW] `src/app/(public)/enroll/page.tsx`
- Multi-step enrollment form:
  1. Personal info (surname, first, middle, gender, DOB)
  2. Class applied + guardian WhatsApp number
  3. Passport photo upload (Cloudinary)
- On success: tracking code modal + printable confirmation slip

#### [NEW] `src/app/(public)/status/page.tsx`
- Lookup form: tracking code OR guardian phone
- Status card: PENDING (with `canvas-confetti` if ACTIVE reveal)

#### [NEW] `src/app/(public)/results/page.tsx`
- Passwordless login form: Admission Number + DOB or phone + session + term
- On match: renders `<ResultSheetA4>` component inline
- "🖨️ Print / Save as PDF" button

---

### Phase 9 — A4 Result Sheet Component

#### [NEW] [`src/components/print/ResultSheetA4.tsx`](file:///c:/Users/RUKKY/Desktop/STRIDE/school-portal/src/components/print/ResultSheetA4.tsx)
- School letterhead: Christar Crowns School, Motto, Address
- Student biodata header
- Subject scores table: 1st Test / 2nd Test / Term's Exam / Total / Last Term Comm / Total Average / Grade / Subject Position / Teacher's Remarks
- Observation and Conduct table (1–5 scale)
- Physical Skills table (1-5 scale)
- Attendance section
- Head Teacher & Class Teacher remark
- Tailwind `print:` classes for A4 portrait layout:
  - `print:shadow-none`, `print:border`, `print:p-0`, `print:text-black`
  - `@media print { nav, button { display: none } }`
  - A4 page: `210mm × 297mm` via `@page { size: A4; margin: 12mm }`

---

### Phase 10 & 11 — Integrations & Polish

- Cloudinary signed upload endpoint
- Termii SMS service (with disabled fallback)
- `canvas-confetti` integration
- Mobile responsiveness audit
- `.env.example` with all required variables documented

---

## Verification Plan

### Automated Tests
- `npx prisma validate` — schema validation
- `npx tsc --noEmit` — TypeScript type checking
- `npm run build` — production build validation

### Manual Verification (per phase)
- Phase 1: Dev server starts, Tailwind works
- Phase 2: `prisma db push` + `prisma db seed` succeeds
- Phase 3: Unit test grading logic
- Phase 4: Test API routes
- Phase 5: Middleware blocks unauthenticated access
- Phase 6-7: Superadmin + Teacher flows
- Phase 8-9: Public enrollment & clean A4 Result Sheet output
