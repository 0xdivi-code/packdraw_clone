# PackDraw — Reverse-Engineering Record & Functional Specification

**Status:** the reference application could not be instrumented live from this
environment. This document therefore separates what REA *observed* from what
independent public sources describe, and from what this project is allowed to
simulate. Every finding carries one of:

| Tag | Meaning |
| --- | --- |
| **VERIFIED** | Reproduced directly in this environment by an REA provider, with recorded Evidence. |
| **OBSERVED** | Behaviour stated in the reference's own Help Center / legal pages, captured as published text. |
| **REPORTED** | Described by third-party reviewers who tested the live site. Not confirmed by the operator or by us. |
| **INFERRED** | A design decision made by us to reproduce a plausible behaviour. **Not** claimed to be PackDraw's actual rule. |
| **UNKNOWN** | Not established by any evidence available here. |

---

## 1. Environment verification (Phase 1)

### 1.1 REA installation — VERIFIED

`rea doctor --json` (REA 7.1.0, SDK 2.4.0, 285 MCP tools, skill v63 aligned):

- `node` 26.12.1 — healthy
- `host` debian 12 — healthy
- `ghidra`, `ida`, `jadx`, `kuna`, `hopper` — not configured. These are native
  binary decompilers and are irrelevant to a web application; their absence is
  expected and does not limit website inspection.

The tool families relevant to this task — `capture-browser-scenario`,
`capture-web-screenshot`, `analyze-web-bundle`, `list-browser-targets`,
`export-web-scripts`, `compare-web-captures` — are all present.

### 1.2 Reference reachability — VERIFIED, and it fails

`docs/evidence/packdraw-access.json` records the probe:

| Layer | Result |
| --- | --- |
| DNS | resolves (`64.239.109.193`, `64.239.109.129`, `64.239.123.193`) |
| TCP 443 | connects |
| TLS handshake | **reset** — `OpenSSL SSL_connect: SSL_ERROR_SYSCALL` |
| HTTP | no response; `http=000` |
| Chromium navigation (4 attempts) | `net::ERR_CONNECTION_CLOSED` |
| REA `capture-browser-scenario` | `execution_failure` — "Scenario navigation failed before the initial state was captured" (Chromium 158.0.8127.0) |
| REA `capture-web-screenshot` (CDP) | `target_not_allowed` — the tab's document was blank (`title` equalled the URL string) |
| REA `analyze-web-bundle` (CDP) | `target_unavailable` — `target_not_allowed` |

The sandbox egress allowlist permits only `github.com`, `registry.npmjs.org`,
`pypi.org`, `files.pythonhosted.org`. Spot checks returned 200 for those and 000
for `example.com`, `google.com`, `cloudflare.com` — so the failure is a general
network restriction, not something specific to PackDraw, and not an REA defect.

**Control test proving the REA web providers work in this environment —
VERIFIED:** pointing the same CDP provider at the locally served target app
returned Evidence `ev_1ec0a6994de055c55d7946088f8f79b202d45cb4e427f8230145a860b7739a31`
with the screenshot captured. The provider is functional; only the reference is
unreachable.

### 1.3 Consequence

No PackDraw asset, script, bundle, network call, API response, DOM snapshot,
or rendered frame could be captured. Therefore:

- **No claim of "VERIFIED" behaviour is made about PackDraw anywhere in this document.**
- Feature reconstruction rests on **OBSERVED** material (the reference's own
  published Help Center articles and page text, surfaced through search) and
  **REPORTED** third-party testing, with the difference stated per feature.
- Anything the evidence does not establish is marked **INFERRED** or **UNKNOWN**
  and is implemented only as a clearly-labelled demo behaviour.

### 1.4 Source inventory used

Published text from the reference's own properties, captured through search
results (verbatim fragments quoted per feature below):

- `packdraw.com/en/rewards` — Rewards page contents.
- `packdraw.com/en/advent` — Advent calendar page contents.
- `packdraw.com/en-us/create-battle` — Create Battle page structure.
- `intercom.help/packdraw/en/articles/11734358` — "How to Play Draw".
- `intercom.help/packdraw/en/articles/14616743` — "Other options for Prize Cart items".
- `intercom.help/packdraw/en/articles/11733367` — "How to Exchange Prizes to Crypto".
- `intercom.help/packdraw/en/articles/15427489` — "Elimination Battle Mode".
- `packdraw.com/en-us/fairness` — Safety & Fairness (seed/ticket mechanism text).

Third-party test reports: The Spike (review + promo-code article), BetterChecked
(Nov 2026 hands-on), Unpacked.gg (Sept 2026 catalogue study), Lines.com,
skincasereviewer, CardWire (Dec 2026), packdrawreferral.com, packdrawinsider.com.

> Note on provenance: these are third-party and search-engine summaries of the
> reference's pages, not a live capture by us. They are strong evidence of
> published wording and structure, but they are not byte-exact and they are not
> guaranteed current.

---

## 2. Global application behaviour

**Reference routes observed in published page text — OBSERVED**

Primary navigation: `Packs`, `Battles`, `Deals`, `Draw`, `Events`, `Rewards`,
plus a `$500K Advent` seasonal entry. Account area at `/account`. Language
selector in the footer. Footer groups `GAMES`, `LEGAL`, `COMMUNITY`, `SUPPORT`
(`support@packdraw.com`), app-store badges, and the corporate notice naming
Packdraw Limited (Cyprus HE 445177) and PackDraw US, LLC (Delaware 7571319).

**Target mapping**

| Reference behaviour | Target implementation | Status |
| --- | --- | --- |
| Six-item top nav + Advent entry | `Shell.tsx` desktop/mobile nav, `NavLink` active states | already present, verified by test |
| Footer groups and legal notice | `Footer` advertises demo status; legal text is target-specific | present, deliberately not copied |
| Language selector | not implemented | UNKNOWN — no evidence of available locales beyond "ten languages" (REPORTED) |
| Account dropdown | `profile-button` → `profile-menu` | implemented |

---

## 3. Authentication and accounts

**OBSERVED**

- Sign-up flow: enter details, accept T&Cs, verify email, then log in
  (packdrawreferral.com walkthrough); "Email or Google account, verify" (REPORTED,
  BetterChecked).
- Rewards require a signed-in account: the Rewards page shows a **"Login to Claim"**
  button on each reward (Lines.com, 2026-10-28).
- Profile contains a **"Personal info"** form behind a **Reveal** button
  (REPORTED, BetterChecked).
- Identity verification: "Normally KYC is not required, but if deemed necessary
  will be requested as mentioned on our Terms of Service" — operator support reply
  quoted by skincasereviewer (REPORTED).
- Account-level seed material: server seed hash is shown in the account profile
  before purchase; the unhashed server seed is exposed after purchase
  (OBSERVED — fairness page).

**Target decision**

There is no auth backend in this project and none can be reached. Registration
and sign-in are implemented as an explicit **local demo profile** — username only,
validated, persisted in `localStorage`, with a generated `lv_demo_…` account
reference and a confirmation step. No email is collected, no password is stored,
no session token is issued, and the UI states this. This is a deliberate
departure from the reference and is labelled as such in the product.

**UNKNOWN:** email verification, OAuth, password recovery, MFA, KYC — none can
be reconstructed or safely simulated here.

---

## 4. Mystery packs

### 4.1 Catalogue — OBSERVED / REPORTED

- Packs carry a price, a full item pool, a per-item value, and a per-item
  probability shown **before** opening. "Every pack page lists its items and the
  drop chance for each one before you open it."
- The catalogue is filterable by collection, volatility, price range and search;
  sortable by price; with an Official / Community split (Unpacked.gg 2026-09-26
  records "both Official and Community packs and a Volatility control").
- Reported scale: "more than 408 packs", "487 official paid packs from $0.12 to
  $22,972.46, median $106.89"; 9,300+ items.
- Reveal presentation: "Reels spin, one item per pack lands in your cart"
  (REPORTED, BetterChecked).
- Quantity: "pick a quantity up to six, hit Open or Demo" (REPORTED, BetterChecked).
- A **Demo** opening exists that costs nothing (REPORTED; also implied by
  "demo spin lets you try a pack before you pay", CardWire).
- Odds are displayed to four decimals ("Each item shows its value and its odds to
  four decimals" — REPORTED, CardWire).

### 4.2 Selection mechanism — OBSERVED (fairness page text)

Verified-in-principle algorithm **as published by the reference** (this is
documentation of a protocol, not proprietary code; reimplemented independently):

```
sha512("{clientSeed}:{serverSeed}:{nonce}")  ->  hash
ticket = (BigInt("0x" + hash) % 1_000_000) + 1        // 1..1,000,000
```

Each item owns a contiguous slice of the 1..1,000,000 ticket range. The ticket
selects the item. Nonce increments per opening in a multi-pack purchase.
The server seed is committed by hash before play and revealed after.

### 4.3 Target implementation

| Requirement | Implementation |
| --- | --- |
| Catalogue with price, pool, odds | `lootTable(pack)` in `src/lib/gameLogic.ts`; weighted table summing to exactly 100 |
| Odds display | Pack dialog lists each item with % and "1 in N" (target shows 2 dp; reference shows 4 — INFERRED simplification) |
| Quantity | 1–99 stepper in the pack dialog (reference caps at 6 — INFERRED divergence, documented) |
| Demo opening | "Open demo pack" — free, no balance, result saved to trophy case |
| Paid opening | **not implemented** — no balance, no payment, no real value. Explicitly labelled. |
| Reveal animation | existing pack dialog `opening` state + `reveal-result` motion block |
| History | `history` entries with kind `Pack` in the account's Pack History |
| Insufficient balance | **not applicable** — there is no balance to exhaust. The reference's error state is therefore UNKNOWN and not faked. |

**Deliberate divergence:** odds here are *illustrative weights over the target's
own demo items*, not PackDraw's real drop tables, which we could not access. The
UI does not claim they are PackDraw's odds.

---

## 5. Battles

### 5.1 Configuration — OBSERVED (create-battle page text)

Published create-battle page exposes:

- **Game mode**: Elimination, Classic, Share Mode, Point Rush, Jackpot.
- **Players**: with formats 1v1, 1v1v1, 1v1v1v1, six-player, 2v2, 3v3.
- **Options**: Fast Battle, Last Chance, Upside Down, Borrow.
- **Pack selection**: "Selected packs (0)" + "Add Packs".
- **Battle summary**: `Players 2`, `Packs/Rounds 0`, `Total Cost $0.00`.
- "In Classic mode, after the final round, the player with the highest total value
  wins the battle and takes all items."

### 5.2 Mode rules — OBSERVED + REPORTED

| Mode | Winner rule | Evidence |
| --- | --- | --- |
| Classic / Normal | Highest total value wins the pot | OBSERVED (page text) + REPORTED |
| Share | Pool split equally between all players | REPORTED (ten-mode guide) |
| Jackpot | Random draw weighted by each player's share of pulled value | OBSERVED (fairness page, ticket ranges) |
| Point Rush | Points per round to the smallest prize | REPORTED |
| Elimination | Lowest value knocked out each round until one remains; tie-breaker meter | OBSERVED (Help Center article) |

Jackpot settlement as published:

```
sha256(eosBlockHash) -> int
winningTicket = (int % totalTickets) + 1
winner = player whose contiguous ticket range contains winningTicket
```

Ties during Elimination are resolved by an on-screen tie-breaker meter
(OBSERVED). Bots fill empty seats and "a tie goes to the bot" (REPORTED,
BetterChecked — an observed platform behaviour, not a rule we reproduce).
Battles anchor randomness to a **future EOS block hash** (OBSERVED).

### 5.3 Target implementation

- Modes exposed: **Classic**, **Jackpot**, **Share** — the three already designed
  into the target UI. Point Rush / Elimination / Last Chance / Upside Down /
  Borrow are **not** implemented; adding them would require new UI, which is out
  of scope for this task.
- Classic: highest total wins. Share: equal split. Jackpot: value-weighted draw.
- Bots: empty seats remain simulated opponents, labelled as demo collectors.
- Entry/pot: recomputed from selected packs × players; no rake is modelled
  because the reference's rake percentage is UNKNOWN.
- Join/leave persisted per browser; a joined seat survives refresh.
- Result screen shows each player's total, the winner, and winnings.
- **Not implemented:** real-time multi-client battles (needs a server),
  EOS-block randomness (needs a chain), rake.

**UNKNOWN:** rake percentage, bot summoning rules, whether ties favour bots
(REPORTED only), Borrow settlement maths.

---

## 6. Deals (upgrader)

### 6.1 Rules — OBSERVED / REPORTED

- Flow (OBSERVED, strafe.com walkthrough): select the item you want, drag the
  slider to set your percentage chance / deal amount, click spin.
- Worked example (REPORTED, strafe): target value $350, 80% chance → price
  **$302.40** (= 0.8 × 350 × 1.08). BetterChecked: "$5 at a $50 PlayStation card
  gives 9.26%" (= 5/50 × 100 × 0.926). Unpacked/referral: "$5 at a $25 gift card
  gives 18.52% instead of the fair 20%".
- Reported cap: **80% maximum chance**; the price rises with the chance; an
  unsuccessful attempt returns **nothing**.
- The same ticket mechanism (1..1,000,000 from client seed + server seed + nonce)
  governs the roll (OBSERVED, fairness page: "single-pack opens and deal
  purchases").

**Derived relationship — INFERRED but arithmetic-consistent across two
independent examples:** `chance ≈ 0.926 × price / value`. This is consistent
with an ~7.4% margin baked into the displayed odds. We do **not** reproduce that
margin as a claimed fact.

### 6.2 Target implementation

- Product catalogue with search, value floor/ceiling, sort, pagination.
- Slider + presets drive `chance`; `price = value × chance / 100`;
  `multiplier = 100 / chance`.
- Target keeps its existing **0–90%** slider bounds (the target's approved design);
  the reference's reported 80% cap is noted as a divergence.
- Demo roll is a local Bernoulli trial at the displayed chance. Nothing is
  deducted; the result is logged. The target shows its own honest price formula
  rather than an undisclosed house margin.

**UNKNOWN:** whether a failed deal returns anything (REPORTED: nothing), exact
margin, whether the slider is continuous or stepped.

---

## 7. Draw

### 7.1 Rules — OBSERVED (Help Center "How to Play Draw")

Verbatim points:

1. "Click the **Start Game** button to reveal **9 product cards**, each starting
   at a **1x multiplier**. Each card represents **1/9th** of your total purchase."
2. "Click the **Draw** button to try upgrading **each card individually** to a
   higher multiplier such as **x2**, **x5**, or even more."
3. "Successful cards will reveal an upgraded product."
4. "Failed cards will turn **gray**."
5. "Click any upgraded card to claim that product with its current multiplier, OR
   keep clicking Draw again to try and upgrade further."
6. "The total cumulative win from a single Draw session is capped at **$350,000 USD**."

Supporting mechanism (OBSERVED, fairness page): nonce = round × lineCount +
lineIndex; a card is a win if `ticket ≤ survivalProbability × 1,000,000`.
REPORTED detail (BetterChecked): multipliers ladder to **x150 on Easy** and
**x1,600 on Hard**; stake from $5; difficulty **Easy / Medium / Hard** changes
aggression; each draw kills some surviving cards. Third-party reporting notes the
exact tier table is **not officially published** — "UNKNOWN" in their words too.

### 7.2 Target implementation

- 9-card 3×3 grid, `Start` → all cards at ×1.
- Card state machine: `upgraded` (alive, has multiplier) → `dead` (gray) on a
  failed draw; hazards reveal a bomb.
- `Draw` action upgrades each alive card independently against a per-difficulty
  survival probability; failures turn the card gray.
- Clicking a live card cashes out its value (`stake/9 × multiplier`) and locks it.
- Cumulative win is capped at **$350,000** to mirror the published cap.
- Difficulty changes hazard count and step. The target's existing 2-hazard model
  is extended with a survival-probability curve; **the exact reference curve is
  UNKNOWN and is not claimed**.
- Validated stake $1–$10,000 (target's own bounds).

**Divergence to state plainly:** the target's Draw is a **one-hazard-per-tile
survival game** whose maths is documented in-product; it is not PackDraw's
undisclosed tier ladder.

---

## 8. Events, rewards and progression

### 8.1 Events — REPORTED (multiple independent sources)

| Event | Detail | Evidence |
| --- | --- | --- |
| Daily Raffle | **$2,500** prize pool, **20 winners**, max single reward **$1,000**; entry after spending ≥ $1 | The Spike, Lines, skincasereviewer |
| Weekly Race | **$15,000** leaderboard | skincasereviewer, The Spike |
| Monthly Race | **$100,000** leaderboard | skincasereviewer, The Spike |

The target's existing Events UI already renders a $2,500 daily raffle, $10,000
weekly and $25,000 monthly. **Divergence noted:** the reported weekly/monthly
pools are $15K/$100K. The design was approved with the current figures; changing
displayed prize copy is a content change, not a functional one, so it is recorded
here and left for the owner to decide.

### 8.2 Rewards — OBSERVED (Rewards page text) + REPORTED

Rewards page wording, verbatim from published page text:

- "Daily Rewards — Claim your bonus for playing in the last day."
- "Weekly Rewards — Claim your bonus for playing in the last 7 days."
- "Monthly Rewards — Claim your bonus for playing in the last 30 days."
- Free Level packs listed: **Level 2, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100**
  (eleven packs).

Supporting rules:

- Each claim is **manual** and requires login ("Login to Claim").
- A missed claim window is lost: "once they expire they're gone" (REPORTED, The Spike).
- Level packs unlock at milestones and can be opened **once per day**
  (REPORTED, packdrawreferral).
- The bonus amount formula is **not published** — operator support: "we cannot see
  those either. They are calculated internally" (REPORTED, quoted verbatim).
- XP is earned by playing; higher levels unlock more free packs.

### 8.3 Target implementation

- Daily / Weekly / Monthly claim with a persisted 24 h / 7 d / 30 d window,
  a live countdown to the next claim, and a claimed state.
- Claiming awards XP and logs a `Reward` history row.
- Level = `floor(xp/100)+1`; progress bar to the next level.
- Free pack milestones at the target's existing ladder (2…100), locked/unlocked
  by level.
- Reward amounts are shown as **XP**, not dollars — the reference's formula is
  undisclosed, so inventing a currency amount would be fabrication.

---

## 9. Advent calendar

**OBSERVED — published page text of `packdraw.com/en/advent`:**

- Headline promise: "A new gift unlocks every day from Dec 1 to Dec 25. Open it on
  its day, because missed days can't be opened later."
- Per-door states in the captured text: days 1–10 **"Missed · Dec N"**, day 11
  **"Today · Dec 11"**, day 12 **"Opens in 16:47:50"** with its date, days 13–25
  listed by date only (locked).
- Day 12 shows a **countdown to the next unlock**, i.e. door state is derived from
  the local date/time, not from a static value.
- 25 doors, December 2026.

**Target implementation** (already built in the previous turn and confirmed
against this evidence):

- 25 doors, state derived from `adventDay()` using the real local calendar.
- `Missed` / `Today` / `Locked` / `Collected` states, matching the observed labels.
- Missed doors cannot be opened later — enforced in the gift dialog.
- A new day unlocks at local midnight; the page re-derives on render.
- **Gap found during this review:** the reference shows a live countdown on the
  next locked door ("Opens in 16:47:50"). The target shows lock state but no live
  countdown. Fixing this is in scope — see §13 item 1.

---

## 10. Cart, claims and prize handling

**OBSERVED** (Help Center "Other options for Prize Cart items", "How to Exchange
Prizes to Crypto"):

| Action | Rule |
| --- | --- |
| **Sell** | Converts selected items to site balance immediately. Irreversible; a confirmation warning is shown. |
| **Claim** | Ships physical item. US/Canada only. Each item ≥ **$15**. Stock-dependent. 2–3 weeks. |
| **Withdraw (crypto)** | Select items, choose coin, enter wallet address. **$15 minimum** in cart. Usually < 15 min, allow up to 24 h. |
| **Split** | Divides one item into **two equal vouchers** (a $15 item → 2 × $7.50). |
| **Exchange** | Swap for an item of **equal or lower** value; the difference is credited to balance. |

The reference's cart holds **won prizes**, not packs. Pack purchases happen
directly from the pack page.

**Target implementation, and a deliberate divergence**

The target's approved UI has a **pack shopping cart** (it was built as a
storefront). It is retained, because replacing it would redesign the interface.
Prize handling is implemented in the **trophy case** instead, which is the
target's equivalent of the prize cart:

| Reference action | Target behaviour |
| --- | --- |
| Sell | Credits demo XP and removes the trophy; irreversible, with confirmation |
| Split | Replaces one trophy with two equal-value vouchers |
| Exchange | Not implemented (needs a full inventory browser) — **documented gap** |
| Claim / Withdraw | Not implemented, and **must not be**: no real shipping, no wallet, no funds. Labelled unavailable. |

**UNKNOWN:** shipping fees, NIRL/IRL item tagging rules, stock eligibility.

---

## 11. Deposits, withdrawals and balance

**OBSERVED / REPORTED**

- Methods: crypto (BTC, ETH, USDC, USDT, LTC, SOL, TRX, XRP), card via Coinflow,
  Apple Pay, Google Pay. Fiat deposits in USD/EUR/BRL/JPY (Lines).
- Minimums: **$5** crypto per asset/network route; Apple/Google Pay $5;
  card minimum unconfirmed. Card purchases capped at **$15,000** per transaction
  (REPORTED, mymillennialguide).
- Withdrawals: crypto only, from eligible cart items, **$15 combined minimum**,
  usually < 15 min, up to 24 h.
- "There is no mechanism to withdraw deposited funds. All funds must be used to
  purchase." — deposit screen text (REPORTED independently by skincasereviewer
  and betterchecked).
- Provider: Coinflow for card/wallets.
- Promo: code `PACKDRAW` gives **+5% on a first deposit**; per CardWire the bonus
  applies to a **crypto** first deposit made within 24 h of applying it.
- KYC can be requested case-by-case and can freeze deposits/redemptions.

**Target implementation**

The target has **no payment integration and cannot have one here**. It therefore:

- Shows the method list, currency selector, network labels, minimums and the
  bonus-code preview — structurally faithful.
- Generates a **clearly non-payable demo reference** and a QR code containing
  demo text only, never a wallet address.
- States that no payment is processed and no balance changes.
- Does **not** simulate a pending → confirmed transaction, because a fake
  confirmation would misrepresent a financial system. This is a hard rule from
  the brief and from the target's own product stance.

**UNKNOWN:** fees, exact card minimum, Coinflow flow internals, KYC triggers.

---

## 12. Fairness

**OBSERVED** (fairness page text): the `sha512(client:server:nonce)` → ticket →
1..1,000,000 construction, server-seed commitment by hash before play and
reveal after, EOS block hash for battles, and per-line nonces for Draw.

**Target implementation**

The target cannot run a committed-seed protocol without a server, so it must not
pretend to. It currently:

- States plainly that outcomes come from the browser's CSPRNG.
- Exposes a rotating "session reference" that is explicitly **not** a
  cryptographic proof.
- Records every result in local history.

**Gap identified in this review:** the target could *demonstrate* the published
ticket-number arithmetic honestly — a verifier that takes a client seed and a
locally revealed demo server seed and shows the resulting 1..1,000,000 ticket,
clearly labelled as a demonstration of the published formula rather than real
provable fairness. This is added in §13.

---

## 13. Work items arising from this review

1. **Advent**: live countdown on the next locked door ("Opens in HH:MM:SS"),
   mirroring the observed reference text.
2. **Trophy case**: implement Sell (with confirmation, irreversible) and Split
   (two equal vouchers), matching the observed prize-cart rules. Extend the
   persisted model; keep the existing visual design.
3. **Fairness page**: add an honest ticket-number demonstrator implementing the
   published `sha512(client:server:nonce) % 1,000,000 + 1` formula, with a visible
   label that this demonstrates the published algorithm locally and is not proof
   of a server's honesty.
4. **Rewards**: add the "Login to Claim" gate observed on the reference — claims
   require a signed-in demo profile.
5. **Draw**: surface the published **$350,000** session cap so the number in the
   UI is traceable to evidence.
6. **Battles**: add the observed **battle summary** fields (players, packs/rounds,
   total cost) to the create screen if the existing layout allows without
   redesign. Entry per player already covers part of this.

### 13.1 Implementation status (Phase 4)

| # | Item | Status | Where |
| --- | --- | --- | --- |
| 1 | Advent live countdown | **Done** | `untilNextMidnight()` in `src/lib/gameLogic.ts`; pill on day `today+1` only, ticking every second |
| 2 | Trophy Sell / Split | **Done** | `sellTrophy` / `splitTrophy` in `src/lib/store.ts`; inline confirm + history entries in `Dialogs.tsx` |
| 3 | Fairness ticket demonstrator | **Done** | `sha512()` + `ticketNumber()` in `src/lib/gameLogic.ts`; controls in `Account.tsx` |
| 4 | Rewards "Login to Claim" | **Done** | `signedIn` gate in `Rewards`, falls through to the existing auth dialog |
| 5 | Draw $350,000 cap | **Done** | `DRAW_CAP` in `Games.tsx`, applied to cashout and shown in the readout + demo note |
| 6 | Battle summary fields | **Not needed** | The create screen already shows entry, seats and total pot per selection; adding a separate summary block would have changed the layout, which §13 excludes |

Verification of the SHA-512 implementation used to back item 3: nine test
vectors (empty string, ASCII, Unicode, and the 111/112/200-byte padding
boundaries) matched Node's `crypto.createHash('sha512')` byte for byte, and the
ticket result was confirmed deterministic, in range 1–1,000,000, and sensitive
to the nonce. The demonstrator says on-screen that it cannot prove a server
commitment.

Items deliberately **not** implemented, with reasons:

| Not implemented | Reason |
| --- | --- |
| Paid openings, balances, deposits that credit | Would require faking payments — explicitly forbidden |
| Real crypto withdrawals, shipping claims | No infrastructure; would misrepresent |
| EOS-block battle randomness | Needs a live chain |
| Rake | Percentage unknown |
| Point Rush / Elimination / Last Chance / Upside Down / Borrow | Would require new UI, which is out of scope |
| Email verification, OAuth, password reset, KYC | No auth backend; unsafe to fake |
| Real PackDraw drop tables or item catalogue | Not accessible; copying them is out of scope |

---

## 14. Testing plan

Against the target, with the browser harness used in earlier turns:

- Every route renders; nav active states correct.
- Pack search/filter/sort/favourites/load-more; dialog odds tab sums to ≥99.99%.
- Pack demo opening logs history and trophy; quantity and cart maths.
- Battle create → entry/pot recompute → join → replay → winner.
- Deals price/chance/multiplier consistency at three presets; roll result.
- Draw start → draws → bust and cashout branches; cap enforced.
- Events countdown ticks; tabs; pagination.
- Rewards claim gate, claim, cooldown countdown, XP/level change.
- Advent door states incl. new countdown; missed door refusal; claim once.
- Trophy sell/split mutate persisted state correctly.
- Fairness demonstrator reproduces the published formula.
- Cart add/remove/clear/persist; deposit path to address screen.
- Mobile widths 390/768 for overflow; console errors clean.

---

## 15. Summary of confidence

| Area | Evidence strength | What is safe to claim |
| --- | --- | --- |
| Nav, footer, routes | OBSERVED (page text) | structure matches |
| Pack catalogue + odds display | OBSERVED + REPORTED | behaviour matches, odds values are ours |
| Pack selection algorithm | OBSERVED (published formula) | formula reproduced independently |
| Battles: 3 modes implemented | OBSERVED (Classic) / REPORTED (Share, Jackpot) | rules match published descriptions |
| Deals price↔chance | REPORTED, arithmetic-consistent | relationship reproduced; margin not claimed |
| Draw 9-card / ×1 / cap | OBSERVED (Help Center) | core loop matches |
| Draw tier ladder + survival % | UNKNOWN | not claimed anywhere in UI |
| Rewards cadence + level ladder | OBSERVED (page text) | matches |
| Reward amounts | UNKNOWN (opaque by design) | expressed as XP, not dollars |
| Advent 25 doors + missed rule | OBSERVED (page text) | matches |
| Prize cart Sell/Split rules | OBSERVED (Help Center) | matches; Exchange not built |
| Deposit methods/minimums | OBSERVED + REPORTED | shown, never processed |
| Fairness protocol | OBSERVED (published) | demonstrated, not claimed as proof |
