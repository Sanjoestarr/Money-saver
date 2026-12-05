# Setting up "Continue with Google" (free)

Google login is optional. Until these steps are done, the app simply hides the Google button
and email + password login works on its own.

## 1. Create a Google Cloud project

1. Go to https://console.cloud.google.com and sign in with your Google account.
2. At the top, click the project picker → **New project**. Name it `Money Saver` → **Create**.
3. Make sure the new project is selected in the picker.

## 2. Set up the consent screen

This is the screen people see when they click "Continue with Google".

1. Left menu → **APIs & Services** → **OAuth consent screen** (may be called **Google Auth Platform**).
2. Click **Get started**.
3. App name: `Money Saver`. User support email: your email.
4. Audience: **External**.
5. Contact email: your email. Agree to the policy → **Create**.

## 3. Create the login keys

1. Go to **Clients** (or **Credentials** → **Create credentials** → **OAuth client ID**).
2. Application type: **Web application**. Name: `Money Saver web`.
3. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/auth/callback/google` (for testing on your computer)
   - `https://YOUR-APP.vercel.app/api/auth/callback/google` (add this once the site is on Vercel)
4. Click **Create**. Google shows a **Client ID** and **Client secret**.

## 4. Put the keys in the app

- **On your computer:** open the `.env` file and paste them in:
  ```
  GOOGLE_CLIENT_ID="...apps.googleusercontent.com"
  GOOGLE_CLIENT_SECRET="..."
  ```
  Then restart `npm run dev`.
- **On Vercel:** Project → **Settings** → **Environment Variables** → add the same two values,
  then redeploy.

Keep the client secret private — never paste it into chat, GitHub, or screenshots.

## 5. Publish the app (when ready for other people)

While the consent screen is in **Testing** mode, only Google accounts you list under
**Audience → Test users** can log in. When you want everyone to be able to use Google login,
go to **Audience** → **Publish app**. For basic login (name, email, profile picture),
Google does not require a review.
