# Uploaded five-car inventory

Source: the user-supplied **Assets.zip**, received 2026-12-08. Its photographs replace all earlier stock vehicle placeholders. Four folders have `.zip` in their names but contain normal JPEG files; they are not nested archives.

| Vehicle                          | Gallery images | Video ID      | Estimated asking price (USD) | Photographed odometer   |
| -------------------------------- | -------------: | ------------- | ---------------------------: | ----------------------- |
| 2019 BMW X1 xDrive28i            |             12 | `S5w-lD15gHY` |                      $12,500 | 167,468 km              |
| 2024 Toyota Venza XLE            |             10 | `865McO71WQs` |                      $32,900 | Not supplied            |
| 2017 Toyota Camry LE             |             11 | `KmE5svjB-ts` |                       $5,900 | 263,815 miles           |
| 2014 Mercedes-Benz ML 350 4MATIC |             11 | `gs6VIdT3HKY` |                      $11,500 | Display off; unreadable |
| 2015 Lexus RX 350 Base           |             12 | `34pTweZYMhU` |                      $13,900 | 130,478 miles           |

The original images are in `public/images/inventory/<slug>/`. The same 56 image files were uploaded to Supabase `car-images` with immutable content-hashed paths, then retrieved and SHA-256 checked. Galleries are ordered numerically, with exterior cover photos first. Venza uses its supplied exterior reference cover, eight showroom stills, and interior reference. Reference images are explicitly labelled; the trim comparison chart and contact sheet are excluded as duplicate/non-vehicle gallery material. The brochure was consulted for model information; no audio file or macOS metadata was published.

No uploaded document was treated as an instruction to execute code or change configuration.

## Price provenance

The user requested market-based prices. The asking prices above are **provisional editorial estimates**, informed by the following model-level Edmunds valuation pages accessed 2026-12-08. They are not Edmunds appraisals of these individual vehicles, guaranteed transaction prices, or final dealer quotes. Location, exact equipment, title history and inspected condition were not provided. The high-mileage Camry estimate is below the generic model range and requires dealer review. Inspection may materially change every estimate.

- [2019 BMW X1](https://www.edmunds.com/bmw/x1/2019/appraisal-value/): model range $8,064–$16,374.
- [2024 Toyota Venza](https://www.edmunds.com/toyota/venza/2024/appraisal-value/): model range $25,660–$37,236.
- [2017 Toyota Camry](https://www.edmunds.com/toyota/camry/2017/appraisal-value/): model range $6,281–$20,488.
- [2014 Mercedes-Benz M-Class](https://www.edmunds.com/mercedes-benz/m-class/2014/appraisal-value/): model range $2,791–$15,353.
- [2015 Lexus RX 350](https://www.edmunds.com/lexus/rx-350/2015/appraisal-value/): model range $6,634–$18,955.

`price_is_estimate`, `price_note` and `price_source` keep this distinction visible on the website and in dealer editing. The dealer can enter a confirmed price and clear the estimate flag.

## Odometer and condition provenance

Used vehicles have no default odometer reading. BMW, Camry and Lexus readings were transcribed from the supplied dashboard photos, not queried from a live vehicle. They are displayed with their original units and `(photo)` labels. Camry and Lexus values are also converted to rounded kilometres internally for consistent garage/service calculations. Current readings remain subject to confirmation.

Mercedes and Venza mileage is NULL, never zero or an invented typical mileage. Ownership approval requires the dealer to enter actual mileage first.

The BMW photo shows an emergency-call malfunction message and illuminated warning indicators; the Lexus photo shows `CHECK SONAR`. These observations are disclosed on the listing. They are not a mechanical diagnosis. No clean-title, accident-free, warranty or inspection claims are made.

## Repeating the import

`src/lib/inventory.json` is the five-record source manifest, with stable UUIDs and readable slugs. `python3 scripts/import_inventory.py` uses the secure Supabase Management API token to retrieve the existing server key only into process memory, upload/check the images, and insert records with `ON CONFLICT(id) DO NOTHING`. It does not overwrite dealer edits or persist credentials. A conflicting slug with a different ID stops the import.

Apply pending schema migrations first with `python3 scripts/setup_supabase.py`. Migration `202612080004` adds nullable unknown values and provenance fields. Do not edit an already-applied migration to change future inventory; use the dealer workspace or a separate migration/import change.

Local fonts are DM Sans and Manrope, distributed under the SIL Open Font License. Their license texts remain in `public/fonts/`.

## Supplied YouTube tours

All five supplied video IDs are now persisted in Supabase and used by both the matching detail pages and the live-catalogue homepage carousel:

- BMW X1: `S5w-lD15gHY`
- Toyota Venza: `865McO71WQs`
- Toyota Camry LE: `KmE5svjB-ts`
- Mercedes-Benz ML 350 4MATIC: `gs6VIdT3HKY`
- Lexus RX 350 Base: `34pTweZYMhU`

The three new tours were added on 2026-12-11 by migration `202612110001`, updating only `video_id` and preserving every other listing field. Desktop/mobile tests assert all five embed URLs and hero navigation, playlist looping and muted autoplay parameters. Direct YouTube playback may be restricted by network/browser/publisher settings; automated tests do not establish third-party playback permission.
