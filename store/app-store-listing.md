# Goconverto — App Store listing

Everything App Store Connect asks for, ready to paste.

## App information

| Field | Value |
|---|---|
| Name | Goconverto |
| Subtitle (max 30) | AI chatbot & lead inbox |
| Bundle ID | com.goconverto.app |
| SKU | goconverto-ios |
| Primary language | English (U.S.) |
| Primary category | Business |
| Secondary category | Productivity |
| Price | Free |
| Privacy Policy URL | https://www.goconverto.com/privacy-policy |
| Support URL | https://www.goconverto.com/contact |
| Marketing URL | https://www.goconverto.com |
| Copyright | 2026 Goconverto |

## Promotional text (max 170)

Follow every chatbot conversation and new lead from your phone, across your website, Facebook Messenger, Instagram and WhatsApp.

## Description

Goconverto is the mobile companion to your Goconverto AI chatbot. Your chatbot answers visitors on your website, Facebook Messenger, Instagram and WhatsApp, and collects their details as leads. This app keeps all of it in your pocket.

CONVERSATIONS
- See every chat your AI assistant has with visitors, in real time
- Search conversations across all your channels

LEADS
- Get a push notification the moment a new lead or chat comes in
- See each lead's name, email, phone and the conversation they came from
- Call or email a lead with one tap
- Send new-lead alerts to your sales team's emails

TRAIN YOUR AI
- Add website pages, text and answers to your chatbot's knowledge
- Fill in questions your chatbot could not answer

DASHBOARD
- Conversations, leads and activity at a glance

TEAM
- Invite team members and choose what they can access

Goconverto requires a Goconverto account. Create one at www.goconverto.com.

## Keywords (max 100, comma separated, no spaces)

chatbot,AI,leads,lead generation,customer support,live chat,CRM,WhatsApp,Messenger,business

## What's New (version 1.0.0)

First release of the Goconverto mobile app.

## App Review information

| Field | Value |
|---|---|
| Sign-in required | Yes |
| User name | (the review account email, see below) |
| Password | (the fixed 6-digit code, see below) |
| Contact | your name, phone and email |

Notes for the reviewer:

> Goconverto uses passwordless sign-in. Enter the email above and tap "Send Code", then enter the 6-digit code given in the Password field. No email access is needed for this demo account.
> Accounts are created on our website (www.goconverto.com); the app is for existing business customers. The app contains no purchases.

The review account has to exist before you submit:

1. Sign up at www.goconverto.com with an email you control (for example review@goconverto.com), set up a chatbot and add some sample chats and leads so the app is not empty.
2. On the server, add to the backend `.env` and restart the API:
   ```
   APP_REVIEW_EMAIL=review@goconverto.com
   APP_REVIEW_OTP=<any 6 digits>
   ```
   Only that email skips the sign-in email and uses this code; everyone else is unchanged.

## App Privacy (Data types)

Tracking: **No**, the app does not track users.

| Data type | Collected | Linked to user | Used for tracking | Purpose |
|---|---|---|---|---|
| Contact Info: Name | Yes | Yes | No | App Functionality |
| Contact Info: Email Address | Yes | Yes | No | App Functionality |
| User Content: Other User Content (chatbot training text, website links) | Yes | Yes | No | App Functionality |
| Identifiers: Device ID (push notification token) | Yes | Yes | No | App Functionality |

Everything else: not collected.

## Age rating

Answer **None / No** to every question. Result: 4+.

## Export compliance

Already set in the app (`usesNonExemptEncryption: false`). App Store Connect will not ask.

## Screenshots

Required: iPhone 6.9" (1320 x 2868 or 1290 x 2796), 3 to 10 images. iPad is not needed (the app is iPhone only).

Take them on the iPhone 17 Pro Max simulator, signed in to the review account, with `Cmd + S`:
1. Dashboard
2. Chat list
3. A conversation
4. Leads list
5. Lead details
6. Train AI
