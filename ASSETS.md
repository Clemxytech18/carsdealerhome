# Vehicle photography

The user's local `Carsdealerhome/Assets` folder is not mounted in this cloud workspace. Current images are **illustrative samples**, not the actual cars. They must be replaced before launch.

Sample images were downloaded from the public CodeWithSadee Ridex (`https://github.com/codewithsadee/ridex/tree/master/assets/images`) and Autofix (`https://github.com/codewithsadee/autofix/tree/master/assets/images`) demonstration projects. Verify original photo licensing or replace with dealer-owned photos before public use. No rights to dealer photographs were assumed.

Local fonts are DM Sans and Manrope, from the Google Fonts repository, distributed under the SIL Open Font License. Their license texts are included in `public/fonts/`.

## Add the actual five vehicles

1. Make the local Assets folder available in this checkout, or upload the photos using the dealer Inventory form after Supabase setup.
2. Keep each vehicle's photos in order: exterior front, exterior rear, sides, dashboard, interior, engine, and documents with personal information removed.
3. Dealer Inventory supports multiple JPEG/PNG/WebP uploads (10 MB per file), or a list of HTTPS image URLs, one per line. First photo is the listing cover; all photos form the gallery.
4. Enter actual prices, mileage, equipment, and vehicle condition. Sample data is a fallback only and is never inserted into the live database automatically.

## Supplied video IDs

- 2019 BMW X1 xDrive28i: `S5w-lD15gHY`
- 2024 Toyota Venza XLE: `865McO71WQs`

Both use `youtube-nocookie.com/embed/VIDEO_ID`. The Shorts video is supported by the same embed format. The publisher may restrict embedding; playback permission must be checked for each actual video. Automated offline checks verify the requested IDs, not YouTube playback availability.
