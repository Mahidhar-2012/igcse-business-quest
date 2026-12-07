# Accounts and cloud save (Firebase)

The app works with no account: progress lives in the browser. With a Firebase project configured, students and
teachers can sign in, and progress is saved to the account. Firebase's free Spark plan is enough: no card, no expiry,
and the project never pauses.

Who can read or write what is enforced by [`firestore.rules`](../firestore.rules), not by the app's screens.

## One-time setup

1. **Web app config.** Firebase console → your project → **Project settings** (gear) → **Your apps** → **`</>`** (Web).
   Nickname `IGCSE Quest`, leave Hosting unticked, **Register app**. Copy the `firebaseConfig` values.
2. **Sign-in.** **Build → Authentication → Get started → Sign-in method → Email/Password → Enable** (leave
   "Email link" off) → **Save**.
3. **Password rules.** **Authentication → Settings → Password policy**: turn on enforcement, minimum length **8**,
   require **uppercase, lowercase, numeric and special characters** → **Save**.
4. **Database.** **Build → Firestore Database → Create database** → location **asia-south1 (Mumbai)** → **Start in
   production mode** → **Create**.
5. **Security rules.** **Firestore Database → Rules**: replace everything with the contents of `firestore.rules`
   → **Publish**. Do this again whenever `firestore.rules` changes.
6. **Site settings.** GitHub repo → **Settings → Secrets and variables → Actions → Variables**, add:
   `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID` (from step 1). These values
   are meant to be public. Then redeploy.

## Make yourself the school administrator (once)

The administrator issues teacher identification codes. There is no admin sign-up on purpose; you promote one
account by hand:

1. Sign up as a normal student in the app (account button on the home screen).
2. Firebase console → **Firestore Database → Data** → **Start collection** `schools` → document ID e.g. `my-school`,
   field `name` (string) = your school's name → **Save**.
3. Open `users` → your account's document (it shows your email). Change `role` to `school_admin` and `schoolId` to
   `my-school` (string) → **Update**.
4. Open the app's teacher portal (`#/teacher`) and sign in: you land on **Teacher codes**.

## Teacher identification codes

- The admin enters the teacher's name, subjects and (optionally) email, and gets a 10-character code, shown once.
- The teacher creates an account in the teacher portal with that code. Their name, subjects and school come from
  the code and they cannot change them. The code works once and expires after 30 days.
- Only a hash of each code is stored; the admin can see which codes were used and withdraw unused ones.

## Testing locally

- `npm test` runs the unit tests.
- `npm run test:rules` runs the security rules tests against the Firestore emulator. It needs Java 11+ and the
  Firebase CLI (`npm i -g firebase-tools`).
- To click through the app against local emulators: `firebase emulators:start --only auth,firestore --project
  demo-igcse-quest`, then build with `VITE_FIREBASE_EMULATOR=1` and demo config values (any non-empty
  `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_APP_ID`, and
  `VITE_FIREBASE_PROJECT_ID=demo-igcse-quest`) and run `npm run preview`.

## How it behaves

- Visitors who have never signed in never download Firebase.
- Progress uploads about 2.5 seconds after a change and when the tab is hidden or closed; offline changes upload
  when the connection returns. The first sign-in on a device merges what is already there with the account.
- Sign out saves, then clears this browser's copy so the next person on a shared computer starts clean.
- Password reset sends an email from Firebase with a link to a Firebase-hosted page.
