# Auth Feature

Owns nurse authentication screens, hooks, and Firebase Auth integration.

Keep auth state access behind feature-level helpers so the rest of the app does not depend directly on Firebase SDK details.

## Files

- `auth-context.tsx` provides the session state and auth actions.
- `auth-service.ts` wraps Firebase Authentication SDK calls.
- `components/NurseLoginForm.tsx` contains the nurse sign-in form.
- `components/AuthGate.tsx` protects dashboard content.
