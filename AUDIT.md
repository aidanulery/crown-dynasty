# What every tab and button is for (v0.8.11)

The audit this work started from is in `AUDIT-v0.5.3.md`, with each item ticked off. This is where things stand now.
`node tests/audit-ui.mjs` prints the full list of buttons as the game draws them; `tests/finish.mjs` fails if a tab is
blank or a greyed-out button does not say why.

**What you spend:** *deeds* (3 a season) for the realm and war, *audiences* (5 a season) for people, *marches* for claiming wild land, *gold* and *goods*.

## The sixteen tabs

Every page is built the same way (`src/parts/60-look.js`): its icon and title, its own figures, what needs attention, then
cards. The tabs stand in the order war, people, realm, world, and carry a mark when something on them needs you.

| Tab | What it is for | What you can do there |
|---|---|---|
| Explore | Learn what lies beyond the border | Send scouts, ships and diplomats; follow expeditions |
| War | Start, follow and end wars | Declare war and choose a cause · peace talks · seek out a fleet · call allies · release a vassal |
| Armies | The fighting men | Raise the levy · hire a company · choose or change a commander · recruit · split · send home · show on the map · pay for a prisoner |
| Romance | A consort for you and matches for your children | Letter, gift, feast · propose · look through suitors · a match within the family · send away · betroth a child |
| Knights | The three who rally the levy | Tourney (popularity) · masters (intelligence) · lands (loyalty) · release |
| Family tree | The line, past and next | Click anyone to see their own family · succession law · name heir · disinherit · open their page |
| Treasury | Money, food and goods | Taxes · food relief · emergency levy · standing trades (propose, give notice, break off) · open markets · royal market · where each good comes from · lasting conditions |
| Districts | Governing the land | Found, rename, redraw, integrate conquests · name a viceroy, take the district back · make it a vassal kingdom or puppet state · colonial or home district · appoint, replace or dismiss a duke or duchess |
| Cities | All your towns in one list | Develop · fortify · quarantine · move the capital · open the city map |
| Social web | Who is tied to whom, and how they feel | Click anyone for their ties · go to their page · hover a line for both opinions |
| International relations | Every crown and what it thinks of us | Diplomat · treaties and marriages · trade · war · peace talks |
| Royal court | The four offices and the dukes, and the road to empire | Appoint, replace, dismiss · proclaim an empire · imperial diet · lay the crown aside · spies into a city · the assassin (10,000 gold) |
| Inventions | Learning and what it brings | Shows progress, cost, and who has already found it |
| The palace | Your home, and everyone in it | Twelve rooms, below |
| Characters | Everyone who matters | Search and filter · a page for each person with 37 dealings · factions, plots, whispers |
| Chronicle | The story so far, by reign | Story or full list · saved reigns · files · chronicle as text · lessons · guide · new reign |

## The palace

| Room | Its own business |
|---|---|
| Throne room | Hold court (two petitions) · honour someone · decree of mercy |
| Great hall | Feast · great feast · seat someone beside you · the jester |
| Council chamber | Ask for counsel (three voices, one choice) · let them argue |
| Royal bedchamber | Evenings, gifts and rides with your consort · what they hear · rest |
| Nursery and schoolroom | A tutor for each child · praise, be strict, let run wild |
| Royal chapel | Pray · confess · endow the Church · mass for the dead |
| Treasury vault | Go over the accounts · borrow and repay · sell the plate |
| War room | Plan conquest, defence or forced marches for a year · what the scouts say |
| Spymaster's chamber | Sweep for plots · read foreign letters · forge letters between two crowns |
| Dungeon | Question, torture, ransom, pardon, banish, execute |
| Gardens | Walk with someone · listen behind the hedge · garden party |
| Tiltyard | Tournament · ride in it yourself · drill the knights |

Every room can be improved three times, and each step has its own effect, written on the button.

## On a person's page

| Group | Dealings |
|---|---|
| Company | Speak in private, gift, hunt, friendship, confidence, ward, reconcile, humiliate |
| Love and marriage (adults only) | Affair, night together, end it, ask for their hand, find them a match |
| Favour and office | Office, duchy, knighthood, take any of them away, buy goodwill |
| Intrigue | Watch, use a secret, expose, rumours, threaten, arrange an accident |
| Crown justice | Arrest, pardon, ransom, question, torture, execute, banish, duel |
| The succession | Legitimise, name heir, disinherit |
| Between crowns | State visit, letter, insult |

## On the map

| Click | You get |
|---|---|
| One of our lands | Its yield, buildings to raise or improve, trade routes |
| Wild land | Claim it (1 march, 10 gold), or settle it by sea |
| Enemy land or town | Who holds it, and "Send an army" |
| One of our armies | Its card: strength, supply, siege, assault, bribe, take ship, join, halt. Then click where it should go |
| One of our cities | The city map: houses, castle, buildings, walls, fleet; the capital has the palace door |

## Known limits

- Other kingdoms do not found colonies overseas or quarantine their towns.
- Foreign courts do not have factions or plots of their own; their rulers have families, tempers and memories.
- In very long games (300 years or more) a saved reign grows to about 1.4 MB, so a browser may not have room for six of them. Use files for those.
