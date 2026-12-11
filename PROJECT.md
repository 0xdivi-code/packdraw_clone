# LootVault Studio

A responsive, browser-local mystery-pack platform rebuilt from the supplied LootVault deployment and nine design references. All showcased prices, counters, leaderboards, and financial records are illustrative.

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, React Router, Zustand persistence, Lucide icons, and locally generated QR previews. Fonts and product artwork are self-hosted. No backend, API key, or connected account is required.

## Screen inventory

1. Public landing: six individually interactive winter packs, local profile entry, live-open previews, collection statistics.
2. Dashboard: seasonal feature, battle/pack/deal shortcuts, new packs, trophy case.
3. Pack catalog: official/community filters, sorting, price and volatility filters, pack builder, preview and opening states.
4. Battles: room filters, sorting, player lineups, room inspection and replay.
5. Battle creator: pack selection, player counts, Classic/Share/Jackpot modes.
6. Deals: product selection, price/chance calculation, configurable ranges, pagination, local demo outcome.
7. Draw: idle, active, hazard and completed states with selectable difficulty and nine tiles.
8. Events: daily raffle, weekly race, monthly race, countdown and standings.
9. Rewards: daily/weekly/monthly eligibility, local XP, locked and unlocked level-pack previews.
10. Advent: 25 individual gifts, missed/available/collected/locked states for the December 11, 2026 reference season.
11. Account: profile, deposits, withdrawals, claims, sales, four histories, affiliate, fairness, security, privacy and theme.
12. Cart: empty/populated states, quantity editing, removal, illustrative total and free pack preview.
13. Deposit picker: coupon preview, offline card/wallet methods, cryptocurrency search and selection.
14. Currency details: network information, a QR code containing demo text, a non-payable reference, explicit safety notices.

Supporting dialogs include registration/sign-in, collectible details, trophy case, level information, verification availability, and searchable help.

## Safety and data boundaries

- No payment APIs, real wallet addresses, blockchain RPCs, withdrawals, authentication providers, or identity verification are connected.
- QR codes encode informational prose, never a transfer URI or wallet address.
- No bank credentials, card data, identity documents, passwords, addresses, or email addresses are requested.
- Sample deposit entries are labeled examples. No action can create a successful financial transaction.
- Collectibles and demo scores have no cash value and cannot be shipped, sold, or withdrawn.
- Progress lives in this browser under `lootvault-studio-v1`. Clearing site data resets the demo.

## Run and build

`npm install` · `npm run dev` · `npm run lint` · `npm run build`

The Vercel SPA rewrite supports direct links and refreshes, including `/en/` route aliases. Direct state previews: `/cart`, `/deposit`, and `/dashboard?modal=deposit&step=address&currency=ETH`.

## Artwork

The six seasonal foil pack designs and nine collectible product renders are original generated artwork. Other catalog and seasonal illustrations are preserved from the user-supplied LootVault app. The screenshots are design references and are not used as interface images.
