## Packages
framer-motion | Smooth animations for cards and page transitions
date-fns | Formatting dates for the dashboard

## Notes
Backend expects `x-admin-password` header for protected routes (POST/DELETE storms).
Frontend handles admin state by verifying password via /api/admin/verify and storing it in session/local state.
ObjectUploader component is already provided in @/components/ObjectUploader.
