# BADSANIEREN Frankfurt pilot: handover

## Where things are

| What | File |
| --- | --- |
| Brand settings (name, city, phone, test address, test subject) | `src/lib/marke.ts` |
| Preview prices, all `unapproved_demo` | `src/lib/preise.ts` |
| Products, field names as in `product_import_template.csv` | `src/daten/produkte.json` |
| Model bathrooms, as in `model_template.json` | `src/daten/modelle.json` |
| Room check and its planning values | `src/lib/raum.ts` |
| Page texts | `src/lib/inhalt.ts` |
| Inquiry: validation, duplicates, email | `src/app/api/anfrage/route.ts`, `src/lib/mail.ts` |
| Voice advisor setup | `docs/live-berater.md` |

Every change to products, models and prices is in the Git history with date and author.
Raise `revision` when a model changes; the number is part of every inquiry.

## Adding a model

1. Add its products to `produkte.json`. Unknown values stay `null`.
   Only `source_checked` products are shown to customers.
2. Add the model to `modelle.json`. `draft` is hidden, `preview` is visible as a
   preliminary selection, `published` is approved.
3. Raise `revision`.

Purchase prices, labour and margin must never go into these files: they are delivered to
the browser.

## BS-KF-001 "Komfortbad Natur"

17 real articles (Geberit, GROHE, KALDEWEI, Kermi, KEUCO), checked on 15.12.2026 against
the page linked for each article. ELEMENTS lists all five brands. Data was not taken from
elements-show.de or vigour.de, because both sites exclude AI services in robots.txt.

Open, RADEX or the supplier decides:

- wall and floor tiles, waterproofing, adhesive, fixing material, basin trap
- flush plate Sigma20: runs out on 01.07.2027 according to pdod.de, successor 115.882.KJ.5
- glass panel stands on the 1200 mm side of the tray, entry from the 900 mm side
- total build-up height of tray and waste
- quantities and base services
- supplier prices, availability, photo rights

## Planning values of the room check

75 cm free space in front of each object, 20 cm to the side, 90 cm for the door.
These are working values and need RADEX approval. The result is never a promise.

## Vercel settings

| Variable | Meaning |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORT`, `ANFRAGE_VON` | email sending (or `RESEND_API_KEY` with `ANFRAGE_VON`) |
| `ANFRAGE_LIVE=1`, `ANFRAGE_AN` | real recipient instead of the test address |
| `NEXT_PUBLIC_LIVE_AGENT` | voice advisor |
| `NEXT_PUBLIC_PREISE_FREIGEGEBEN=1` | drops "Beispielpreis"; works only when every price is `approved` |
| `SITE_INDEX=1`, `SITE_URL` | search engines allowed, final domain |

Without email settings an inquiry ends with an honest error message, never a false success.

## Not built, because an account or decision is missing

- AI design proposal: the wish is recorded with the inquiry, no image is generated.
- CRM and calendar: inquiries arrive by email.
- Photo storage: photos go out with the inquiry email only and are not stored.
- Anonymous funnel statistics.
