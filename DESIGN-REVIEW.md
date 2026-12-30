# LUVPOTION · Web and installed app review

## What should a visitor be able to do?

Start with a familiar object, learn why it matters, find the artist, and see or request the work. An artist arriving with work of their own should be able to find the studio and understand what goes public.

| Journey | Finding | Release decision |
| --- | --- | --- |
| Home | Three competing actions and an abstract introduction | Name the piece, the maker and the classroom in the painting. Keep the exhibition and library together. Give artists their own invitation. |
| App | Account utilities took the first screen. Auctions had a permanent tab even while bidding was closed. | Offer four reading paths, feature an exhibition, bring Account to the header and Artists to the navigation. Keep auctions in Explore. |
| ROOTS | The search box sat below repeated promos. Searching left unrelated features above results. | Put search and topic filters first. Keep the place-name series expandable and remove promotions during searches. Keep full articles and citations intact. |
| Artists and exhibitions | Searching for the featured artist could return an empty result. One exhibition had a medium filter and an empty community section. | Include the artist and their practice in search. Show filters when there are multiple media. Link directly to the artist studio. |
| Shop and item | A single object appeared three times. Photo backgrounds interrupted the silhouette. | One interactive study for IKA. Link the photograph directly to the four-angle viewer. Use the original front cutout and silhouette masks for the other photographs. Keep full filtering for a larger catalogue. |
| Collecting | Payment-style wording implied a completed purchase. | Describe availability requests, local records and auction previews accurately. Payments and bidding remain off. |
| Accounts and publishing | Sign-in gave registration instructions. An empty desk search gave no way back. | Explain membership and studio benefits, keep password guidance on registration and add a search reset in the publishing desk. |

## Reference points

- [Rele Gallery](https://www.rele.co/) places the artwork, artist credit and exhibition context together. Keep the maker visible beside the work.
- [The Met collection](https://www.metmuseum.org/art/collection) supports direct discovery by object and maker. Put the library search ahead of promotions.
- [Artsy](https://www.artsy.net/collect) uses medium and collecting filters at catalogue scale. For one work, the meaningful choices are its different views.
- [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) informs spacing. Aim for 44 CSS pixels on frequently used controls. This review is not a formal accessibility certification.

## Repeatable checks

After building, run scripts/audit-journeys.cjs with Playwright and Chrome. The report covers 26 routes at 390 and 1360 CSS pixels. Inspect the screenshots as well as the report. Authenticated workflows use isolated fixtures in scripts/verify-studio.cjs. Request rules, publication state and desk permissions have separate verification scripts.

## Next evidence to collect

Observe whether visitors can find Kwali, open IKA from the shop and reach the studio without help. Compare search refinements and visits from stories into exhibitions before drawing conclusions about engagement. Test the installed experience on a physical iPhone and Android device. New products need their own transparent assets. The IKA masks follow the current photographs only.
