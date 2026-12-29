# Project memory

## Product intent & audience

- **Trabajadoor**: production web app (Vite + React + Tailwind) — social/community platform with job postings, employers, people, groups, and a feed; five-section bottom navigation preserved.
- Mobile-first audience: must work beautifully on iPhone-sized viewports.
- User wants the experience functional, compact, intuitive — inspired by Cash App's simplicity and Facebook's social feed — without redesigning the app.

## Brand personality & voice

- Existing branding is established and authoritative: current logos, colors, typography, and overall design must be preserved; no full redesigns or restyling of working features.

## Visual design & UX direction

- Welcome banner kept but compact (~40% shorter); slogan + branding retained.
- Compact prominent search bar near top: unified entry point for jobs, employers, people, groups, with live results.
- Single posting experience: one feed composer (no separate large Create Post button duplicating it); composer opens existing modal and uses existing Supabase publishing flow.
- Community feed placed high on home screen; posts styled for easy browsing: profile picture, name, timestamp, text, images, likes, comments.
- Reduce excessive vertical spacing and decorative elements.
- App shell: fixed bottom nav with 5 items, no truncation on small screens; mobile is a single-column centered shell, no horizontal overflow, no side gutters; header isolated from desktop flex layout.

## Decisions, constraints & rationale

- Preserve all existing functionality, data structures, and navigation; never replace working features with static mockups.
- Root cause of earlier right-shifted mobile content: mobile header shared the desktop horizontal flex layout; fixed by isolating mobile into a single-column shell and tightening card constraints.
- Favor minimal, focused responsive fixes over redesigns to protect brand identity.
- Feed duplication fix: removed section-level Create Post button, kept the composer as the single entry point.
- Per `.bolt/prompt`: stick to JSX, Tailwind, lucide-react, and `@/` imports; no extra UI/icon packages unless needed.

## Open questions & assumptions

- Search scope across jobs/employers/people/groups implemented as live results; verify result quality and relevance across all four entity types.
- Compact hero and spacing changes verified via checks only — confirm visually on iPhone viewport at next opportunity.
- Exact brand color values/logo assets live in the project source; memory intentionally doesn't duplicate them.