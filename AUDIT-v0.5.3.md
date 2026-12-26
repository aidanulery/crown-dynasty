# Audit of pre-alpha v0.5.3

Made by reading all of `src/game.src.html` and by opening every tab, land card and city map with
`tests/audit-ui.mjs` at three points of a reign (new, penniless, rich).

✅ works and matters · 🟡 works but shallow · ❌ placeholder, does nothing or contradicts itself · ❓ unexplained

## Tabs

| Tab | Verdict | What is there | What is wrong | Fixed in |
|---|---|---|---|---|
| Explore | ✅ | scouts, ships, diplomats, expeditions | the diplomat list repeats International Relations | — |
| War | 🟡 | declare war, terms, list of realms | no armies: a war is one dice roll per march or assault; the help text has a broken sentence; every ally is called "allied by marriage" even when it is a treaty | Phase 3 |
| Romance | 🟡 | woo, propose, evenings with the consort | a suitor's character stops mattering at the altar; the consort is one affection number | Phase 1 |
| Knights | 🟡 | four stats, tourney, study, lands | knights never age or die, are not people, and lead nobody | Phase 1, 3 |
| Family tree | ✅ | trees, laws, heirs | you can look at relatives but not speak to them | Phase 1 |
| Treasury | ✅ | taxes, relief, market, trade | — | — |
| Districts | 🟡 | dukes, unrest, revolt | a duke is +1 gold and −1 unrest with a name; never schemes, refuses or rebels | Phase 1 |
| Cities | ✅ | develop, fortify, city maps, 20 buildings | — | — |
| Social web | 🟡 | everyone drawn around the throne | lines show only blood or office, never feeling | Phase 1 |
| International relations | 🟡 | diplomats, treaties, matches | foreign rulers hold no memory of what you did, only a number that drifts to 0 | Phase 1 |
| Royal court | 🟡 | four officers, dukes, figures | officers have a skill number and no wishes; the jester is barely felt | Phase 1, 2 |
| Inventions | ✅ | 13 inventions | only the player ever invents | Phase 5 |
| *(blank)* ×3 | ❌ | "Reserved" | do nothing | Characters (1), Palace (2), Armies (3) |
| Chronicle | 🟡 | flat list, 300 lines, then forgotten | not a story; older reigns are lost | Phase 5 |

## Buttons

- [x] ❌ Three tab buttons do nothing.
- [x] ❓ A disabled button shows its cost but never says *why* it is disabled (no gold, no deeds, no stone?). True of almost every button in the game.
- [x] ❓ No subtitle at all: Appoint, Replace, Dismiss (court and districts), Redraw on the map, Appoint a duke, Name heir, Disinherit, Show, Send away, Declare war (War tab), Treaties and marriages, food relief "None".
- [x] 🟡 "Build a fishery" is offered, permanently disabled, on every inland tile.
- [x] 🟡 "Send the assassin" costs 10,000 gold against an income near 120, and there is no smaller intrigue to do in the meantime.

## Mechanics that contradict their text, or are never felt

- [x] ❌ Treaty alliance: "we are bound to theirs". Allies never call on us; there is no obligation at all.
- [x] ❌ Allies are always said to honour "our marriage alliance", even with no marriage.
- [x] 🟡 Secrets are flavour text: "a plot to depose the crown" and "forged coin" are the same +35%.
- [x] 🟡 Suitor traits, officer skills and knight stats are three unrelated systems for describing a person.
- [x] 🟡 Foreign rulers are replaced by a random stranger when they die: no heirs, no grudges, no family.
- [x] 🟡 Taking a town is a single roll. There are no sieges, commanders, captives or ransoms.
- [x] 🟡 Fleets only explore and settle. They never fight or carry soldiers.
- [x] 🟡 Peace terms are four presets.
- [x] 🟡 Events: 7 in all, and only three can fire at random (plague, harvest, envoy). None has a follow-up.
- [x] ❌ Leftover "HOOK … until an army system exists" placeholders in the code.

## The player has it, the AI does not (or the reverse)

- [x] City buildings, castles, fleets, colonies, inventions, quarantine: player only. *(Since v0.5.8 others build castles, keep fleets and invent. Colonies overseas and quarantine are still the player's alone.)*
- [x] Spies, assassins, plots: player only. Nobody ever plots against you.
- [x] Treaties and alliances: only ever with the player, never between two AI kingdoms.
- [x] AI wars are fought one land and one town at a time with no plan; kingdoms never join against a strong one.

## Missing for a finished game

- [x] One save, overwritten by "New reign". No slots, export or import.
- [x] No tutorial beyond one wall of text.
- [x] Tests lived outside the repository and were lost.
