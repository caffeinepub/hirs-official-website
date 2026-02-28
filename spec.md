# HIRS Official Website

## Current State
- Landing page with animated NEXT PAGE button
- Gallery page for browsing photos and videos
- Admin panel with username/password login (ROUNAK1/KRITIK1)
- Admin panel supports media upload and deletion
- Backend tracks media items and admin sessions

## Requested Changes (Diff)

### Add
- Backend: `recordVisit` function that stores a visit timestamp (callable by anyone, no auth required)
- Backend: `getVisitorStats` function that returns the count of unique visits today and in the past 7 days (admin-only via session token)
- Frontend: Call `recordVisit` on every page load (LandingPage, GalleryPage)
- Frontend: Visitor stats section in the AdminPanel showing "Today" and "This Week" visit counts, with a live refresh button

### Modify
- Backend `main.mo`: Add visitor log storage (array/map of timestamps) and the two new functions

### Remove
- Nothing removed

## Implementation Plan
1. Add `visitLog` stable var (array of Int timestamps) to backend
2. Add `recordVisit` public shared func (no auth, records Time.now())
3. Add `getVisitorStats` public shared func with session token validation, returns `{ today: Nat; thisWeek: Nat }`
4. Update `backend.d.ts` with new types and function signatures
5. In frontend, call `recordVisit()` on mount in LandingPage and GalleryPage
6. Add a "VISITOR STATS" section in AdminPanel showing today and weekly counts, with a refresh/reload button
