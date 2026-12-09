# PRAMS Mobile: Leave and Approvals

A React Native (Expo) app for an existing government HRIS. Employees check leave credits and file leave from their phone. Approvers review and decide on leave requests.

<p>
  <img src="docs/screenshots/home-light.png" width="240" />
  <img src="docs/screenshots/home-dark.png" width="240" />
  <img src="docs/screenshots/file-leave-light.png" width="240" />
</p>

## Features
- **Sign in** with username and password, two-step verification (email code, authenticator app or backup code), and biometric sign-in (fingerprint, face or phone PIN)
- **Leave credits** as of today, with pending days
- **File leave**: leave type, details, whole or half day, dates counted by the server, attachment from files or the camera
- **My leave requests**: paged list, status badges, details and an approval timeline
- **For my action**: shown only to approvers (office heads, HR, unit heads); approve or disapprove with remarks
- **Light and dark mode**: follows the phone, or pick one in the app

## Screenshots
| Sign in | Home | File Leave |
|---|---|---|
| <img src="docs/screenshots/login-light.png" width="220" /> | <img src="docs/screenshots/home-light.png" width="220" /> | <img src="docs/screenshots/file-leave-light.png" width="220" /> |

| My Requests | Request Details | For My Action |
|---|---|---|
| <img src="docs/screenshots/requests-dark.png" width="220" /> | <img src="docs/screenshots/details-dark.png" width="220" /> | <img src="docs/screenshots/approvals-dark.png" width="220" /> |

## Tech stack
- React Native 0.88, Expo SDK 58, JavaScript
- React Navigation (native stack)
- expo-local-authentication and expo-secure-store for biometric sign-in
- expo-document-picker and expo-image-picker for attachments
- EAS Build for the Android APK

## How it talks to the HRIS
The app uses the same PHP API as the web system, with no separate mobile backend.
- Session cookie, plus a CSRF token on every POST
- A device key on every call, so a copied cookie alone is not enough
- Access follows the web: the approver menu shows only when the account has the Leave Approval page
- The server still checks every action (who may approve, file rules, already-acted requests)

## Project structure
```
src/
  api.js            fetch helpers (GET, POST, file upload), CSRF and device key
  biometric.js      saved sign-in behind the phone lock
  theme.js          light and dark colors, useTheme hook, appearance switch
  dates.js          date helpers
  components/       Button, TextField, Notice, EmptyState, Avatar, StatusBadge, LeaveDetails
  screens/          Login, Home, Requests, RequestDetail, FileLeave, Approvals, ApprovalDetail
```

## Run locally
1. Install: `npm install`
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the HRIS API
3. Start: `npx expo start`, then open it in Expo Go

## Build the APK
```
eas build -p android --profile preview
```
The API URL for builds is an EAS environment variable (`EXPO_PUBLIC_API_URL`, environment `preview`).

## Notes
- The HRIS runs on a local network, so the APK only works inside that network. Screenshots use test data.
- HTTP is allowed for the local server. Remove `usesCleartextTraffic` once the API is on HTTPS.

## What I learned
- Building screens with React Native components, hooks and React Navigation
- Working against a real session-based API: CSRF, 2FA, server-side permissions
- Secure storage and biometric prompts on the phone
- Design tokens and a theme hook for light and dark mode
- Git flow with feature branches and pull requests
