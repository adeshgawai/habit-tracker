# Habit Tracker — Security Fix Instructions

This document lists all vulnerabilities found in the codebase and provides step-by-step instructions for the coding agent to fix each one. No code is provided — the agent should implement the fix based on the instructions.

---

## 🚨 FIX 1 — Rotate Exposed API Keys (Critical)

**File:** `.env.local`

**Problem:** Real Supabase credentials are stored in `.env.local` on disk. These must be treated as compromised.

**Instructions:**
1. Go to the Supabase dashboard for project `akmjcawjrbpdiloahyik`.
2. Navigate to Project Settings → API and regenerate / rotate the anon public key.
3. Update `.env.local` with the new key after rotation.
4. Confirm `.env.local` is listed in `.gitignore` (it already is as `.env*`) and never commit this file.
5. Add a comment at the top of `.env.example` reminding developers to never commit `.env.local`.

---

## ⚠️ FIX 2 — Add Input Validation and Length Limit on Habit Names (High)

**Files:** `src/components/Sidebar.tsx`, `src/hooks/useHabits.ts`

**Problem:** Habit name input has no maximum length, allowing arbitrarily long strings to be submitted and inserted into Supabase.

**Instructions:**
1. In `Sidebar.tsx`, add a `maxLength` attribute to the habit name `<input>` element, limiting it to 100 characters.
2. In `Sidebar.tsx`, add a visible character counter below the input so the user can see how many characters remain.
3. In `useHabits.ts` inside the `addHabit` function, add a guard at the very start of the function that trims the name and returns early if it exceeds 100 characters or is empty after trimming.
4. This validation must apply to both the authenticated (Supabase insert) and guest (localStorage) code paths.

---

## ⚠️ FIX 3 — Prevent Rapid Habit Creation (Rate Limiting) (High)

**File:** `src/hooks/useHabits.ts`, `src/components/Sidebar.tsx`

**Problem:** The `addHabit` function can be called repeatedly with no throttle, allowing spam inserts into the database.

**Instructions:**
1. In `Sidebar.tsx`, disable the submit button immediately after the form is submitted and keep it disabled until the `addHabit` async operation resolves (success or failure).
2. In `useHabits.ts`, add a loading/pending state for the `addHabit` function and return it from the hook so the UI can reflect the pending state.
3. Optionally, track the timestamp of the last habit creation and reject any new creation within 2 seconds of the previous one.

---

## ⚠️ FIX 4 — Validate localStorage Data Before Using It (High)

**File:** `src/hooks/useHabits.ts` — `fetchLocalData` function

**Problem:** Data read from `localStorage` is parsed with `JSON.parse` and used directly as state with no schema validation. Tampered or corrupted data can cause crashes or unexpected behavior.

**Instructions:**
1. After `JSON.parse(localHabits)`, validate that the result is an array.
2. For each item in the parsed habits array, verify it has the required fields: `id` (string), `name` (string), `color` (string), and `createdAt` (number). Discard any item that does not conform.
3. Apply the same validation to `localCompletions`: verify it is an array and each item has `habitId` (string) and `date` (string in `YYYY-MM-DD` format).
4. If validation fails entirely (e.g. the parsed value is not an array), fall back to empty arrays and clear the invalid localStorage key.
5. Wrap the entire validation logic in the existing try/catch block.

---


## 🟡 FIX 6 — Add Client-Side Password Strength Validation (Medium)

**File:** `src/components/Auth.tsx`

**Problem:** The signup form has no minimum password length or complexity check on the client side. Supabase will reject weak passwords server-side but the UI gives no feedback until after submission.

**Instructions:**
1. On the signup form path (`isSignUp === true`), validate the password field before calling Supabase.
2. Enforce a minimum of 8 characters.
3. Show a clear inline error message below the password field if the requirement is not met, before the form is submitted.
4. Do not apply these extra checks on the sign-in path — only on sign-up.

---

## 🟡 FIX 7 — Sanitize Auth Error Params in URL (Medium)

**File:** `src/app/auth/callback/page.tsx`, `src/components/Auth.tsx`

**Problem:** Error codes are passed via URL query parameters (`?error=auth_callback_failed`). These get stored in browser history and server logs.

**Instructions:**
1. In `Auth.tsx`, after reading the `error` query param and displaying the message, use `router.replace('/login')` (without the error param) to clean the URL from the browser history without causing a navigation.
2. Ensure the error message is still shown to the user in the UI — only the URL should be cleaned, not the displayed message.
3. Use `router.replace` not `router.push` so the error URL is not stored in history.

---

## 🟢 FIX 8 — Remove `console.error` Calls with Raw Error Objects in Production (Low)

**Files:** `src/hooks/useHabits.ts`, `src/app/auth/callback/page.tsx`

**Problem:** `console.error` with raw Supabase error objects exposes internal API details in the browser console in production.

**Instructions:**
1. Wrap all `console.error` calls in a check: only log if `process.env.NODE_ENV === 'development'`.
2. Do not remove the error handling logic itself — just gate the console output behind the environment check.
3. For user-facing errors (e.g. failed habit fetch), surface a generic UI error message instead of logging to the console.

---

## 🟢 FIX 9 — Replace `Math.random()` with `crypto.randomUUID()` for Guest IDs (Low)

**File:** `src/hooks/useHabits.ts` — `addHabit` function, guest path

**Problem:** Guest habit IDs are generated with `Math.random().toString(36).substr(2, 9)` which is not cryptographically random and can produce collisions.

**Instructions:**
1. Replace the `Math.random().toString(36).substr(2, 9)` call with `crypto.randomUUID()`.
2. `crypto.randomUUID()` is available natively in all modern browsers and Node.js 14.17+, so no library is needed.
3. Update the `id` field type in the guest habit creation block accordingly.

---

## 🟢 FIX 10 — Add Security Headers in Next.js Config (Low)

**File:** `next.config.ts`

**Problem:** No HTTP security headers are configured. The app is missing `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy`.

**Instructions:**
1. In `next.config.ts`, add a `headers()` async function that returns security headers for all routes (matcher: `'/(.*)'`).
2. Add the following headers:
   - `X-Frame-Options`: set to `DENY` to prevent clickjacking.
   - `X-Content-Type-Options`: set to `nosniff`.
   - `Referrer-Policy`: set to `strict-origin-when-cross-origin`.
   - `Permissions-Policy`: disable unused browser features like camera, microphone, and geolocation.
   - `Content-Security-Policy`: start with a permissive but defined policy that allows self, Supabase URLs, and Google Fonts (used for Geist). Tighten over time.
3. Test that the app still functions after adding CSP — overly strict CSP can break font loading or Supabase auth redirects.

---

> **Note for the coding agent:** Work through fixes in order from Critical → High → Medium → Low. After each fix, verify the app still builds and runs correctly before proceeding to the next. For Fix 1, the key rotation must be done manually in the Supabase dashboard before any code changes are made.
