# ClinicRank – AI Local SEO for Clinics (Demo MVP)

A clickable demo for dental and physiotherapy clinics, built with HTML, CSS and vanilla JavaScript.

## Run it
1. Keep `index.html`, `style.css` and `script.js` in one folder.
2. Double-click `index.html`.

An internet connection is needed for Chart.js and Lucide icons (loaded from jsDelivr). Offline, the app still works, but charts and icons do not appear.

## 2-minute client demo
1. Choose **Dental** or **Physiotherapy**.
2. **Overview**: show the health score and recommended actions.
3. **AI Business Audit**: press **Run AI Audit**.
4. **Keyword Research**: filter, then press **Write post** on a keyword.
5. **Review Management**: show the QR code and draft a reply.
6. **Settings**: add an appointment link and save. The health score goes up.

Before each client meeting, use **Settings → Reset all demo data**.

## What is real and what is simulated
| Area | In this demo |
|---|---|
| Audit and health score | Fixed rules applied to the demo profile. No AI model. |
| Marketing content and replies | JavaScript templates. No AI model. |
| Keywords | Hand-written examples. No search volume or difficulty. |
| Ratings, reviews, analytics | Sample data. Not connected to Google. |
| QR code | Generated in the browser. Demo link until you add a Google review link. |
| Storage | This browser only (localStorage). |

Tell clients this plainly. Do not present sample numbers as their own results, and do not promise rankings.

## Review rules built into the app
No rating is pre-selected, all patients get the same invitation, and the app never posts a review. Copying is blocked when the message seems to ask for a rating, offer a reward or invite only happy patients. This check covers common English phrases only, so read each message yourself.

## Files
- `index.html` – page shell and welcome screen
- `style.css` – warm light theme and responsive layout
- `script.js` – sample data, pages and interactions

## Before turning it into a real product
You will need a backend with sign-in, approved Google Business Profile API access, a real keyword data source, an AI model called from the server (never put API keys in the browser), and a privacy review for patient information. Check the product name "ClinicRank" (a placeholder) and local healthcare advertising rules before launch.
