# MAN JAO NA! — Our Private World (Firebase setup)

This ZIP includes the existing website plus a first working Firebase-backed, two-member text chat.

## What works after Firebase setup
- Individual email/password accounts for each person
- Create a private space and generate an invitation code
- Partner joins with that code (maximum two members)
- Real-time text messages and timestamps
- Basic typing indicator and last-seen status
- Firestore rules restrict chat data to the two space members

## Important limitations of this starter
- This version is **not end-to-end encrypted**. Firebase project owners and authorized backend access can access stored data.
- Do not use it for highly sensitive information.
- Photo/video/voice uploads, push notifications, read receipts, message editing/deletion UI and a full shared-memory gallery are not included yet.
- The invite code is a join token. Share it privately and do not post it publicly.
- Firebase free-plan quotas can change. Check current pricing before enabling additional services.

## Step 1 — Create a Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a **Web App** from Project Overview (</> icon).
3. Copy the `firebaseConfig` object shown by Firebase.
4. Open `firebase-config.js` and replace every `PASTE_...` placeholder with your real values.

The Firebase web config is intended to be used in client apps. Never put service-account JSON, Admin SDK credentials, private keys or database admin credentials in this file.

## Step 2 — Enable email/password sign-in
1. In Firebase Console, open **Authentication**.
2. Choose **Get started**.
3. Open **Sign-in method**.
4. Enable **Email/Password** and save.

## Step 3 — Create Firestore and publish rules
1. Open **Firestore Database** → **Create database**.
2. Choose production mode.
3. Choose a nearby region and create the database.
4. Open the **Rules** tab.
5. Replace the starter rules with the full contents of `firestore.rules`.
6. Click **Publish**.

Do not use open rules such as `allow read, write: if true`.

## Step 4 — Deploy the website
For local testing, run a local static web server (ES modules do not reliably work from `file://`):
- In VS Code, install/use Live Server and open `index.html`, or
- Run `python -m http.server 8000` inside this folder and visit `http://localhost:8000`.

For public access, upload the whole folder to GitHub Pages or another static host. Keep all HTML, JS and CSS files together. Add your deployed domain to Firebase Authentication → Settings → Authorized domains if required.

## Step 5 — Create the two-person space
1. Open `chat.html`.
2. Person A creates an account and logs in.
3. Person A creates a private space. Copy the invitation code.
4. Person B creates a separate account on their own device.
5. Person B enters the invitation code under “Join with an invitation”.
6. Both should now see the same live conversation.

## Troubleshooting
- “Firebase is not configured”: check `firebase-config.js` and reload.
- `auth/operation-not-allowed`: enable Email/Password in Authentication.
- `permission-denied`: publish `firestore.rules` and verify both users joined the same space.
- `auth/unauthorized-domain`: add the current website domain to Firebase Authentication authorized domains.
- Use browser DevTools Console for detailed Firebase errors.

## Data model
- `spaces/{spaceId}` — space name, invite code, owner and member UIDs
- `invites/{inviteCode}` — invitation lookup
- `spaces/{spaceId}/messages/{messageId}` — messages
- `spaces/{spaceId}/presence/{uid}` — typing and last-seen state

## Privacy and account safety
- Each person has their own account; never share one password.
- The invitation code grants the second account access to the private space. Treat it like a secret.
- Firestore security rules are essential; publish them before sharing the website.
- This starter is not end-to-end encrypted. It is a private, authenticated two-member room, not a promise that nobody else can access the data under all circumstances.
