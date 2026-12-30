# Auto deploy: push to main → Google Play closed testing

`.github/workflows/release-android.yml` runs on every push to `main` (changes
under `store/`, Markdown files and `.github/` are ignored). It builds an
Android App Bundle on EAS, bumps the versionCode, and submits it to the
**closed testing (alpha)** track on Google Play (`eas.json` →
`submit.production.android`).

The repository is public, so no key or token is ever committed. Set these up
once:

## 1. Expo access token → GitHub secret

1. expo.dev → Account settings → Access tokens → **Create token** (name it
   `github-actions`), signed in as an owner of `goconvertos-team`.
2. GitHub → BayshoreCommunication/chatbotv2_mobileapp → Settings → Secrets
   and variables → Actions → **New repository secret**: name `EXPO_TOKEN`,
   value = the token.

## 2. Google Play service account (lets EAS upload to Play)

1. Google Cloud console (signed in as info.bayshorecommunication@gmail.com):
   pick or create a project, enable **Google Play Android Developer API**.
2. IAM & Admin → Service accounts → **Create service account**
   (e.g. `eas-submit`). No project roles are needed.
3. Open it → Keys → Add key → **JSON**. Keep the downloaded file private.
4. Play Console → Users and permissions → **Invite new users** → the service
   account's email → App permissions → Goconverto → allow
   **Release apps to testing tracks** (and **Release to production** later).
5. On your computer, in `mobileapp/`: `npx eas-cli credentials -p android`
   → production → Google Service Account → **Upload a Google Service Account
   Key** → pick the JSON file. Then delete the JSON from Downloads.

## 3. Check it

GitHub → Actions → **Release Android** → Run workflow. The run starts an EAS
build; when the build finishes, EAS submits it to closed testing. Follow it
at expo.dev → goconverto → Builds / Submissions.

## Notes

- The first release of a new app must be uploaded by hand in Play Console;
  auto submit works for every release after that.
- Each push uses one EAS build. Push to `main` only what should reach testers.
- iOS is not automated: its signing files are local (`credentialsSource:
  local`). Run `npx eas-cli build -p ios --profile production --auto-submit`
  from this Mac when an iOS release is needed.
- To promote to production later, set `track` in `eas.json` to `production`
  once Google has approved production access.
