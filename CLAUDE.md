# Balbtopia: notes for Claude

A 2D sandbox block world. Plain HTML/CSS/JS in `www/` (no build step, no framework),
wrapped as an Android app with Capacitor. Online play uses Supabase (accounts, saves, realtime).
The owner writes in Tagalog/Taglish: answer in the same language, keep code comments in English.

## Run and check

- Play: open `www/index.html`, or `npm run serve` (http://localhost:8080). `npm run sync` before an Android build.
- `www/js/online/online-config.js` is made from `.env` by `npm run config`. To test offline, serve a blank
  `SUPABASE_URL` / `SUPABASE_ANON_KEY` (the game then keeps everything in localStorage).
- Syntax check: `find www/js -name '*.js' -not -path '*/vendor/*' -exec node --check {} \;`
- The scripts are classic `<script>` tags sharing one global scope, in the order listed in
  `www/index.html`. Top-level code may only use what earlier files define; functions can call anything.
- Test in headless Chromium (Playwright): register an account, press PLAY, then drive the game with
  `page.evaluate` (globals like `P`, `inv`, `fg`, `drops`, `addItem`, `die`, `openShop` are reachable).

## Folders (www/js, Nov 9 2026)

The scripts are grouped in folders; the table below gives bare file names, each lives in one of these
(`index.html` lists the full paths, in load order). A new file goes in the folder that fits and gets its
`<script src="js/<folder>/<file>.js">` in index.html before `js/core/main.js`.

| Folder | Files |
|---|---|
| `core/` | errors, assets, config, bootflow (Nov 23 2026: loading steps / maintenance / in-game update / the scene, right after config.js), gfx (Nov 23 2026: Graphics settings), ambient (Nov 22 2026 y: birds / wind, right after ui/landinglinks.js), native, input, sound, camzoom, bgtick, keepalive-worker (a Worker file, not a script tag), gone (Nov 22 2026: deleted items, right before main.js), main |
| `online/` | net, online-config (made by `npm run config`), auth, loginguard, economy, bag (build m, loaded before main.js), gmwatch, subscriber, rename, social, globalchat, keys |
| `world/` | world, worlds, worldfix, ground, lobby, lock, alocks, weather, daynight (right after weather), clouds (right after daynight: the desert clouds, fixed in the world, drifting left), signs |
| `events/` | autumn, autumnseeds + rareprize (Nov 25 2026 b, right after wear/bubblegum.js), moon, moonevent, moonroids, moonstay, asteroids, rvb, spwai (TEMP test, build p) |
| `player/` | player, physics, actions, jump, groundhold, levels, afk, rest, emotes |
| `gameplay/` | farming, fishing, fish, coins, blast, quests, music, concert |
| `blocks/` | seasonbush (Nov 25 2026 d, right after events/rareprize.js), blocks, treetrunk (Nov 22 2026 s, right after cyberblocks), blocks64, blocks64b-h, art64, steel, letters, cyberblocks, furniture, bushes, sponge, gates, holosign, hologram, vend, vacuum, display, board, mailbox, qdoor, atm, elevator, bounce, beds, graves, joinblocks, liven, bath, backgrounds2, blockfit, blowers, traps, lasers, pushers, ice, bouncedir, machines, vacuumhose, factoryplate, spikeflip, blocks64i, wallsigns |
| `wear/` | salbabida (Nov 25 2026 i, right after pixelwear.js), wear, clothes, tees, scarves, capes (back in Nov 22 2026 l, right after scarves), photo_wear, dyes, sets, spacesuit, wrist (rings only), prismtrail, scarfreaper, hatfit, musicset, pixelwear (Nov 22 2026: oldman, capes, baby, wingsopen, crystalwings, goldwings, fire_eyes, vampire_face, backfit deleted; afro, diaper, floaties, hairstyles, pirate, topless were unloaded leftovers, deleted) |
| `items/` | pxswords (Nov 25 2026, right after rodknife.js), autumnstick + balloon (Nov 25 2026 d, right after pxswords.js), reaperscythe, scythes (all scythes again since Nov 22 2026 j), weapons2 (Water Gun + the 6 scythes), autumnbeam (Autumn Scythe laser, loaded again in j), handfx (water shots), pets, pets_art, rides, aserides (Nov 27 2026, right after rides.js), megagun (build p, after asteroids.js), umbrella, glovepunch, harvfuel, rodknife (Nov 22 2026: weapons.js, autumnbeam.js deleted) |
| `render/` | render, shadow, portrait, remotefx, seasonnature (Nov 25 2026 e, right after softstroke.js) (+ wear/backfit.js loaded again right after softstroke.js since Nov 22 2026 l) |
| `ui/` | guide (Nov 22 2026 za, right before core/gone.js), winsize (Nov 25 2026 b, right after shopstyle.js), ui, menu, hotbar, uisize, popguard, landing, shop, flags, news, eventnews (after rvb.js), factorypack, musicpack, hudcard, titlescreen, landinglinks, achievements (Nov 13 2026, right before main.js) (chatbar.js removed Nov 10 2026) |
| `art/` | hand-drawn pixel art tables (was `hd/`; includes `classic_tex.js` / `classic_deco.js`) |
| `vendor/` | supabase.js |

The old copies at the project root (`js/`, `css/`, `assets/`, from before www/) were removed; the root `index.html`
only redirects to `www/`. One-off SQL is in `supabase/admin/`.

Naming rule (owner, Nov 9 2026): never write the name of the game this one is inspired by, in code, comments, data or
docs. Recipes from it are `"source": "classic"` in farming.json; the not-yet-made list is `notInGameYet`.

Login guard (`online/loginguard.js`, owner Nov 9 2026): 3 wrong logins in a row (`LOGIN_MAX_TRIES`) lock LOG IN with a
countdown (`showLoginWait`), waits `LOGIN_WAITS` 30 s / 1 min / 5 min / 15 min / 30 min, saved in localStorage
`balbtopia.loginGuard`; a right login clears it; Register is never locked. Wrong name and wrong password give the same
message ("Wrong username or password", `isWrongLogin`). Supabase's own sign-in rate limit (429) locks it 5 min (net.js
`N.signIn`). index.html has a Content-Security-Policy: no inline scripts or `on...=` attributes, network only to
*.supabase.co (add a domain there if the game ever needs one).

## Files (www/js)

| File | What's in it |
|---|---|
| `config.js` | Sizes, `BLOCK` (tile types), `ITEMS`, seed colours, tree times, built-in `SPLICE` list, game constants (PLACE_POSE, ANGRY_TIME, LAVA_HP, DEATH_TIME, DROP_LOCK_MS, GM_USERS, BAG_*) |
| `blocks.js` | Every spliced item (`NEW_ITEMS`): blocks, decorations, platforms, backgrounds, Red Hair; their pixel art (`TEX`, `DECO`); `BGS` background table; `itemImg` (recoloured clothes) |
| `signs.js` | Sign text (`signs` Map, saved with the world, `sign` realtime event), the bubble when you stand on a sign, wrench editing, and the RECIPES world builder |
| `wear.js` | Everything you wear (`WEAR`: shirt/pants/feet repaint the body sprite per frame via `outfitBody`; hats, face, back and hairstyles are drawn overlays `WEAR_ART`) and hand tools (`TOOLS`: pickaxes, shovel, sword...), `hitsNeeded`, tool sparkles, Laser Eyes |
| `vend.js` | Vending Machine: stock, price in World Locks, buying, collecting; saved per tile in the world (`vends`) |
| `coins.js` | Single coins joining (5 of a kind in one tile -> 1 of the next), coin grow-in, `merge` realtime event |
| `board.js` | Suggestion Board (block 127, id notice_board) pop-up, opened with the wrench (server `board_posts`, offline localStorage) |
| `popguard.js` | Pop-ups take no taps for 350 ms after appearing on touch screens (`justopened`); grow-in animation is CSS `popGrow` |
| `display.js` | Display Box (`displays`: tile -> item) and Mannequin (`manns`: tile -> { slot: item }), wrench dialogs, drawing, `show` realtime event |
| `shop.js` | Shop window and items (Door Mover, Signal/Punch Jammer, Clear World, World Lock packs), Diamond / Black Diamond Locks, `isLockT`, double-click lock compressing |
| `world.js` | World generation, `solidAt`, autotile masks |
| `player.js` | `P` (player state), inventory (`addItem`, `takeItem`, `bagSize`, `isGM`) |
| `actions.js` | Punching, breaking, placing (`act`), drops (`spawnDrop`, `canTakeDrop`, `netDrop`, `netTake`, `vacs`) |
| `physics.js` | Movement, platforms, lava burns, `die` / `respawn`, `stepFx` (drop pickup + vacuum, particles) |
| `render.js` | All drawing: tiles, characters (angry face, weak face, ghost with wings), drops, name tags, lock sprites |
| `farming.js` | Planting, splicing, trees; recipes come from `data/farming.json` |
| `net.js` | Supabase: accounts, saves, realtime world channel (`p`, `punch`, `tiles`, `drop`, `take`, `chat`, `clear`, `die`, `sync`), lobby (DMs, trades, gifts). Position `p` every `POS_EVERY` 0.25 s; alone in a world (`othersHere`: no remotes, no other presence key) only a `SOLO_BEAT` 4 s heartbeat, and no `punch` or `tiles` (never gate `sync`: a sync_req may come before the presence join); also not sent alone: drop, take, merge, die, fly, show, sign, song, board. `punch` at most every `PUNCH_NET_MS` 240 ms. Water Gun `shot`s batched every `SHOT_EVERY` 250 ms (newest in tx/ty, earlier aims in `a`; handfx.js `remoteShot` plays them in turn, rvb.js counts them all; `N.sendRvb` flushes waiting shots first). No shared `lobby` channel when the server has inbox + online_people (`needLobby` joins it only for an old server; friends list updates with the 20 s hello). AFK logout 5 min (afk.js `AFK_MS`, was 15); standing still with others: same position again every `IDLE_BEAT` 3 s (was 1.5; others drop a player after 8 s); tiles gathered every `TILES_EVERY` 0.25 s (was 0.1); a presence `join` sends a full position at once (owner, Nov 13 2026) |
| `lock.js` | World Lock access rules (`isOwner`, `hasAccess`, `canEdit`) and the lock window |
| `social.js` | `dialog()` pop-up helper, trade/friends/messages/email/gifts, world chat (CHAT button) |
| `weather.js` | Snow Weather Machine block and the snowy weather: winter backdrop, falling snow, white flash |
| `rest.js` | Sitting on chairs and sleeping in beds (pose, Zzz, 3 s wait, one player per bed / seat tile) |
| `emotes.js` | Chat emotes `/thumbsup`, `/love`, `/omg`, `/sleep` (owner, Nov 9 2026; `emoteCommand` from social.js chatCommand). State `P.emo = { k, t }` (`EMO_MS` lengths; /sleep until you move or type it again; thumbsup / omg / sleep stop on walk, jump, punch, place). Sent as `em` in the position message (1-4; net.js sets remote `emo` / `emoT`). render.js hooks: `emoArmPose` (body with the raised arm(s) cut off by their shape on the porcelain idle frame, from the DRESSED picture: `emoMasks` / `emoCut`; thumbsup raises the back = weapon arm, a held weapon goes up with the arm, held the normal way (TOOL_TURN), bare hand shows a thumb; omg raises both, shaking) and `drawEmoFace` (love: beating heart eyes; omg: wide eyes, raised brows, O mouth; sleep: snore). /sleep uses the closed-eye frame, sways and floats Zzz; /love floats spinning pixel hearts (`EMO_HEARTS`, drawLiveFx). Arms work on rides too (build 2026-11-09 c) |
| `hatfit.js` | Hats on hair (owner, Nov 9 2026): with a hairstyle worn the hat is lifted onto the hair's top (`hairLift`: the hair drawn alone through drawWorn on a small canvas, its highest row over columns `HAT_FIT_COLS` vs the bald head's, cached per hair, max `HAT_FIT_MAX` 24 = the Pink Ombre Long Hair look, owner); Golden Spike Hair (`HAT_NO_HAIR`) shows no hat even if worn; hairs with a ponytail / bun on top (`HAT_ON_TAIL`) with a hat: the ponytail is cut off (hair clipped `HAT_TAIL_CUT` under its top, under the brim) and the hat is `HAT_TAIL_SIZE` 1.25x, moved / leaning towards the ponytail's side with the head's curve (`HAT_TAIL_SHIFT`, `HAT_TAIL_LEAN`; side from `hairTip`); `hideHair` hats / shirts unchanged. Outermost drawWorn wrapper, loaded right before main.js. Nocturn Scythe is drawn `REAPER_SCY_BIG` 1.3x round its grip (reaperscythe.js) |
| `bath.js` | Bathtub (block 73): animated (`NEW_ANIM.bathtub` 8 frames: bubbles bob, water shimmer, tap drip, a bubble rising and popping; `HD_DECO.bathtub` repainted by `paintBathtub`). Stand still in it 3 s = rest kind `'bath'` (rest.js `BATHS`, synced in `rs` like beds): upright like a bed, the BARE body (no clothes / costume), only head items show (`BATH_KEEP`: hair, hat, face, mask, mouth, stache, ear; no neck items, back, aura, weapon; the Royal Silk Scarf's reaper STAYS (build 2026-11-09 c), every other effect removed: `bathEq` / `bathDropFx`), only the head over the water and foam (`bathFront(f)` drawn over the body), eyes shut, head rocking, soap bubble particles (`drawBathBubble`) |
| `beds.js` | Bed / Hospital Bed pictures (the owner's bed picture, recoloured) and the sleeping look (wraps `drawResting`) |
| `lobby.js` | Every player's OWN LOBBY: an 11 x 6 room round the main door, bedrock everywhere else, saved in the player save (`lobby`) |
| `gates.js` | Gates (Portcullis, Iron Bars), water from the Water Bucket (swimming), Death Spikes / Stalactite kill on touch |
| `worlds.js` | Saving/loading worlds (`worldData` / `applyWorld`), entering worlds, world list |
| `art64.js` | 64 x 64 art (painter `pix64Canvas`, steel colours `ST64`): Steel Block; the punching fist (`FIST_REF`) |
| `steel.js` | Steel Beam / Steel Bridge platforms (blocks 162-163, 64 px art via `pix64Canvas`) |
| `mailbox.js` | Mailbox block (208): flag up while you have unread email / a GM update; wrench = inbox + GM updates (server `announcements`) |
| `globalchat.js` | THE CHAT (Nov 10 2026; replaces the Global Chat globe, the CHAT pop-up and chatbar.js, all removed): one panel top left. Closed = a bar with the newest line (+ red unread number); open = tabs down the left (`CHAT_TABS`: GLOBAL = every line, SYSTEM, LOCAL, FRIEND), the lines, `[MODE][box][Send]` (`CHAT_MODES`: SYSTEM = runs a /command, SHOUT = Microphone broadcast, LOCAL = social.js sendChat, FRIEND = a 'dm' with `fc: 1` to every online friend, social.js gotDM). Line colours: SYSTEM yellow, SHOUT blue, LOCAL plain, FRIEND green (private messages show there too). `chatAdd(ch, m)` adds a line; ui.js `toast()` goes through `chatSys` (yellow SYSTEM line; the old pop-up only while the panel can't show: log in / loading). Enter (input.js -> social.js openChat) opens it in LOCAL mode. /go works in any mode. Microphone item (2,000 gold) |
| `moon.js` | Rocket Ship (door 420: launch / landing animation), the shared MOON world (`buildMoon`), Moon Sand / Moon Rock (421-422), Moon Sand / Rock Walls (bg 43-44), the space backdrop `drawMoonBg` (weather 'moon') |
| `moonevent.js` | The Moon Event: MOONEVENT world (200 rockets, closed outside the event), schedule (every 3 days, 8 PM PH, 24 h), seats (server moon_seats), Moon rebuilds per event (`moonWorldsFix`) |
| `moonroids.js` | The Moons' floating asteroids: moving / spinning entities (`roids`), riding and pushing them, breaking them (cracks `roidCracked`), 'roid' sync, at most `ROID_MAX` |
| `spacesuit.js` | Astronaut Set (Shop SETS `set_astronaut`): Space Helmet (hat strip, hides face + hair), Space Suit (shirt, repaints the whole body on every pose: `astroPaint`), Space Boots; the full set = the Moon space jump (`astroFull`) |
| `vacuum.js` | Item Vacuum (423) and Coin Vacuum (424): teleporter-like machines that suck up one chosen block / seed, or every coin, dropped in a locked world; wrench like the Vending Machine; saved as `vac`, synced with `show` k 'vac' |
| `hologram.js` | Hologram Board (425): the vacuums' base + button with a cyan hologram of the listed items; stand on it = panel of what floats in the world (items, gold); wrench = 8 slots, Gold ON/OFF, ON/OFF; saved as `holo` |
| `holosign.js` | Hologram Sign (436): a SIGN (`sign: true`) that looks like the Hologram Board but floats a rounded cyan screen with lines of writing; the stand-on bubble is a cyan hologram panel; Shop WORLD 5,000 |
| `landing.js` | `body.landing` while the log in pop-up (#start) shows: hides hotbar, bag, top-right buttons, globe, pads; the pop-up is see-through |
| `moonstay.js` | At most 200 asteroids per Moon (`MOON_ROCK_MAX`). (The 30-minute stay limit of build g was removed in build y.) |
| `asteroids.js` | Build y: Laser Gun (Astronaut Set) = the only way to break asteroids on the Moons (1 shot, 15 min charge), the asteroid / laser HUD by the globe, fossils, the Legendary Stone Stove recipe (5%), scythes Shop-only, old Moons MOON / MOON6-9 closed |
| `portrait.js` | Menu -> Profile's character picture is a canvas redrawn every 70 ms (idle: aura, wings, lightning... move); crop box from 12 sampled moments |
| `groundhold.js` | `shownGround()`: "on the ground" for drawing / sending stays true 150 ms after the last grounded step (not while rising), so asteroids / Arrow Gates don't flicker the jump / landing pose |
| `reaperscythe.js` | Nocturn Scythe (id `reaper_scythe`; Shop TOOLS 100,000, Legendary, tracked): owner's animated GIF; handle + blade body frozen from frame 0, only the green flames animate (`art-source/items/reaper_scythe_build.py` -> `assets/items/reaper_scythe.png`, 10 frames of 288 px in scythes.js picture space); hooks `scythePic` / `scyFrame` / `scyDraw`; glow and rising flames; NO crescent slash: every swing shoots the Laser Gun's asteroid-breaking radiation (`drawRadiation`, squeezed across its line: width thins full -> nothing over `NOCT_BEAM.ms`); comes out of the blade's TIP (`NOCT_TIP`, tracked every frame through `drawBehind`'s transform -> `noctTips`; riding, the arm is drawn on the screen canvas, so the canvas point is kept), started in `startPunch` (you, held OR worn in the Hand slot) / `stepToolFx` (others' punches), drawn from `drawWater` over everything. Loaded right after scythes.js |
| `scarfreaper.js` | Royal Silk Scarf: a green-flame reaper (owner's 4 frames, `assets/items/reaper_scarf.png`, cut by `art-source/items/reaper_cut.py`, then `reaper_freeze.py`: its scythe is frame 0's in every frame, or it looked like two scythes) FLIES with you like the flying dragon pets (trails behind at head height, leans, faces the way it flies); stays BEHIND you (`REAPER.back` 36, no idle passes: crossing over you looked like two reapers on dark worlds); fades in on wear, out on unwear (per player name). Drawn via `drawPetOf(...,'big')` (NOT in rides.js's own rider passes: `RIDE_PASS` / `c.rideBase`, or it showed twice), grows shadow.js `petBox`; Profile picture / Mannequin keep a still version in `drawBehind`. Loaded last before main.js |
| `rodknife.js` | (items/, Nov 20 2026 u, owner's wear.zip) Held pictures `HELD` (his rod: Fishing / Golden / Noah's Rod recoloured, no outline; his knife) drawn in the blocky front hand where his file has them (top-left in sprite px from the front shoulder, his shoulder = (40, 20.5), mirrored), rods out of BLOCKY_TOOL_SKIP; icons = the picture laid diagonally (HDT_ART). New `knife` tool (Common weapon, Bolo + Iron Bars). Fishing: arm raised `ROD_HOLD` while the line is out, cast / reel swings (`rodSwingAngle`), the rod bends on a bite (`rodBend`), and the CATCH BAR (`fishing.mg`, `MG` speeds per fish size): walk keys move the green bar (no walking meanwhile), progress fills on the fish / drains off it; full = fish.js reel() catch, empty = got away. Loaded last before main.js |
| `softstroke.js` | (render/, Nov 19 2026 l, owner; scythes build p) Blocks (and every scythe picture, build p: `ssScythe`, glow ring counted as outside, the Nocturn Scythe with a stricter black test so its dark teal handle stays) whose outline was BLACK: each stroke pixel (dark: lightness < `SOFTSTROKE.dark` 48, no channel over `max` 80, touching see-through or an open side, 2 px deep) takes the colour just inside the stroke times `SOFTSTROKE.mul` 0.72 (a bit darker). Wraps drawTileBlock (only KNOWN STILL pictures are swapped: loaded images, texCanvas / decoCanvas / darkTile / lockSprite / woodDoorSprite / grassTuft / groundPic / rockTile / pix64Canvas results; cached per picture), drawEdges (picture + edges made once per sides / colours, softened with only the air sides open), iconCanvas (block icons) and doorSprite (main door). Loaded LAST before main.js |
| `backfit.js` | DELETED Nov 22 2026 (every wing / cape / back item was deleted). |
| `nostroke.js` | (render/, Nov 19 2026 h/i, owner) Outlines of hand tools: only COMMON ones have none, the Guitar a light one (`NOSTROKE_SOFT`), Uncommon and up keep theirs (pickaxes: none, wear.js): wraps toolSprite / scythePic / wearIcon (TOOLS ids) and copies each picture once without its outline (`noStroke`: dark pixels, lightness < `NOSTROKE_DARK` 72, touching see-through). Loaded LAST before main.js |
| `prismtrail.js` | Phantom Ring (id `prism_ring`, ring slot, `trail` in wrist.js RINGS): wherever he goes (ground or air), every `PRISM.gap` 15 world px a copy of the CHARACTER WITH HIS AURA (stripped copy drawn a second time by `prismSnap`: no pet / flying dragon, ride, ring, neck scarf (Royal Silk Scarf's reaper), punch, name tag, drop shadow; box widened for the aura with `auraHalfW`; riding, at the ride's height `rideRiseOf` in rides.js and in the rider's pose: standing rides don't walk, on the carpet not even jumping) is LEFT on that spot and never moves; it lives `PRISM.life` 2 s, starts in his own colours, darkens towards `PRISM.tint` and fades. Max `PRISM.max` 7 (an 8th pushes out the oldest). Note: a copy frame draws the character twice (particles a drawCharacter wrapper spawns may double then). Loaded LAST before main.js (outermost drawCharacter wrapper) |
| `wingsopen.js` | DELETED Nov 22 2026 (every wing / cape / back item was deleted). |
| `crystalwings.js` | DELETED Nov 22 2026 (every wing / cape / back item was deleted). |
| `letters.js` | A-Z, 0-9 and arrow blocks (168-207): `GLYPH_BLOCKS` (id, name, recipe seeds), `FONT57`, `glyphPic` |
| `ui.js`, `menu.js` | Hotbar, bag (50 slots), item info, gold counter; menu tabs, XP and levels |

## Graphics settings (`core/gfx.js`, owner Nov 23 2026)

Settings -> Graphics: LOW / MEDIUM / HIGH (`GFX_PRESETS`) plus separate Resolution (1x / 1.5x / 2x), FPS (30 / 60 / MAX),
Block Shadow, Character Shadow, Blur / Glow; changing one by hand makes the preset "custom". Saved per device in
localStorage `balbtopia.gfx` (not the player save). Default HIGH = how it was before.
- Resolution: `gfxDpr()` = canvas px per CSS px. render.js `resize()` works out the view at the old res (`gfxFullDpr()`)
  and scales Z by `k`, so every res shows the same tiles. Text panels (signs, farming, fishing, hologram, holosign) use `gfxDpr()`.
- Block Shadow off: render.js still draws blocks on `BLOCK_LAYERS.cv` (daynight.js, fish.js, xmaslights.js read it), only the black copy is skipped.
- Character Shadow off: shadow.js wrapper returns `prev()` at once (no off-screen copy).
- Blur off: the `shadowBlur` setter is patched to 0 on live contexts only (screen `cv`, `shadowG`, `BLOCK_LAYERS.g`); body `.noblur` drops the loading screen's backdrop blur.
- FPS: main.js `loop` skips frames with `gfxSkipFrame(ts)`.
- The Settings tab is wrapped in `.setscroll` (own scroll, max-height min(48vh, 300px)); a Graphics click redraws it and keeps the scroll.

Menu tabs (Nov 23 2026): Profile, Worlds, Friends, Email, Settings, **Spawn**, Leave. Spawn (was a SPAWN button in Profile)
and Leave are made in moonevent.js (ids `spawnTab`, `exitWorld`, same style). Floating asteroids (moonroids.js) use the
block break puff (`breakPuffs`) on every hit and on the break (was the old `smoke`); Moon Rock in the ground already did.

## New pixel wear (owner's new.zip, Nov 23 2026)

18 items in pixelwear.js `PXW_LIST` (names / prices / rarity by Claude; Shop WEAR tab; schema.sql shop_prices + keep
list + item_info rows: RE-RUN schema.sql). Sources in `art-source/wear/pixel/stache/`, `eye/`, `hair/`.
- Mustache slot (`stache`, now in `PXW_ART_SLOTS`): Handlebar Mustache (bigote), Gentleman Mustache (bigote2), Button
  Mustache (short-bigote), Silver Walrus Mustache (mashtache), Grandpa Beard (messy), Lumberjack Beard (full-bigote).
- Eyes slot: Bold Eyeliner (eyeliner.aseprite: no layer of its own, the pixels of his 'eyes' layer that differ).
- Hair: Brown / Black / Red Neat Cut (goodboy, black-goodboy, red-goodboy), Black Wolf Cut (black-long-hair), Messy Wolf
  Cut (black-long-hair-2), Red Wolf Cut, Emo Fringe, Hime Cut (girl-long-hair.aseprite, the owner's fixed file; it replaced
  girlhair.aseprite), Flipped Bob (girl-hair.png only, kept as `hair/flip-bob.png`: the cut script takes a .png
  figure's hair = what differs from the bare body), Cherry Space Buns (poka), Professor Tufts (shaggy).
- (Nov 23 2026 b) Frost Spikes `frost_spikes` (hair/white-hair), Onyx Shades `onyx_shades` (shades/black-shade, Eyes
  slot), Blank Face `blank_face` (blank/faceless, Eyes slot, Epic). Owner: "just hide the eyes and the mouth", "the mouth's
  colour on the eyebrows whatever the skin". Cut category 'blank/': a patch = the default look's eyes + mouth pixels
  (+1 px round) in his plain skin, the eyebrows in the mouth's colour; SKINNED (idle_<skin>.png, FACT recolours it all,
  so the brows match each skin's mouth). The item has `blank: true` (pixelwear.js `PXW_BODY_FACE`, no WEAR_ART), so
  render.js's old blank-face drawing does it in EVERY pose (`blankFaceOn` -> `blankFace(skin)`: render.js standing /
  walking / in the air, jump.js, gates.js swimming, rest.js sitting), under hair / beards / hats; pixelwear.js wraps
  `blankFace` to use this patch. Owner: "when jumping too; with the emotes the mouth and eyes stay hidden": a blank face
  now wins over /facejoke, the angry face, the air face, the talking mouth, emote faces (drawEmoFace) and the /dance
  smile. Icon = his head from the file (icon.png), not the Mannequin.
  (Tried and dropped the same day: an overlay on top (covered hair / beards), then painting it into outfitBody frames
  (missed jumping, emotes).)
  Skinned art pieces over the head: pixelwear.js passes the wearer's skin as the art frame (drawCharacter wrapper sets
  `PXW_SKIN_NOW`, drawWearArt wrapper turns it into f = SKINS index; WEAR_ART reads SKINS[f]).
- (Nov 23 2026 c) Bag / Shop icons of the pixel wear = the Mannequin wearing only that piece, cut to its part
  (pixelwear.js `pxwMannIcon`): head (hair, face, stache, hat, neck), body with both hands (shirt), shorts down to the
  feet (pants, feet); bands in `PXW_ICON_BAND`, drawn at `PXW_ICON_Z` 3 with display.js drawMannequinAt on a spare
  canvas. Skinned pieces get the dummy's gray instead of porcelain skin (`pxwMannGray`). Until the Mannequin / the
  piece has loaded the old icon.png shows and it's tried again (`pxwIconRetry` clears ICON[id], renderInv()).
  Mannequin + white clothes (Nov 23 2026 d): mannBody grays every pixel outfitBody didn't change, and a white shirt /
  shorts has the body's own tank-top white, so it went gray (in the world AND the icons). Worse: a pixel shirt's
  picture LEAVES OUT what equals the tank top under it (pixelwear_cut.py piece()), so its middle wasn't there at all.
  Now pixelwear.js `pxwWornMask(eq, W, H)`: 1 = clothes (the pieces' own non-skin pixels + the tank top's / shorts'
  place, assets/character/mannequin/mask_shirt|mask_pants.png from art-source/wear/mann_masks.py), 2 = skin shown by
  a piece (open chest: gray), 0 = the old "changed by outfitBody" rule. mannBody doesn't keep a body made before the
  masks loaded.
  A shirt's icon waits for its two sleeve pictures too (sleeve_back / sleeve_front: the owner's "left and right sleeve"
  layers, drawn over the dummy's sleeves by display.js mannSleeve -> pxwSleeve); every picture is asked for at once.
- (Nov 23 2026 c) Fishing baits: the hanging worm is the owner's picture `assets/fish/bait/worm_tied.png` (his two wraps
  of line drawn on it, tie spot `BAIT_TIE.worm` 30.5, 36.5); no bait wriggles or sways any more (only shakes on a bite),
  in the Bait Basket too. Golden Shrimp is tied like the shrimp (`BAIT_TIE[bait] || BAIT_TIE.shrimp`; it used to crash
  drawFishing: "Cannot read properties of undefined (reading 'a')"). Snail / shrimp wraps are still drawn in code.
- pixelwear_cut.py now takes ids: `python3 art-source/wear/pixelwear_cut.py . <id> ...`. A FULL re-run changes committed
  pictures (tees, polos, beanie were fixed after), so cut only the new ids, then `pixelwear_gapfix.py www/assets/ fix`.

## Loading screen, maintenance, in-game updates (owner, Nov 23 2026, build '2026-11-23 a')

- (Walkers' soles: BF_FEET row 153 of the 170 px frame, put on the grass line.)
- Start-up lag (owner: "laggy at the start, then it goes away"): with the scene behind the log in page the world
  wasn't drawn there any more, so its first-time work (daynight.js dnRecolored on the 6357 x 1953 alpine picture,
  ~0.5 s; tiles, shadows) moved into the first seconds of playing. titlescreen.js now draws the world on the hidden
  canvas once a second behind the log in page (`titleWarmAt`). Measured after pressing LOG IN: 1.6 s of long tasks
  -> 0.19 s (the original build: 0.08 s). The scene loop checks body classes, not getComputedStyle, every frame.
- `core/bootflow.js` + index.html `#boot`: deep blue glow with drifting soft lights (like his recording, own colours),
  the logo, the step with animated dots, a striped bar; 6 characters walk along a grass strip (assets/ui/boot/walk0-5.png)
  and 3 fly across on the Flying Carpet / Leaf Gliders (fly0-2.png). The sheets are 12 frames of 188 x 170 made with the
  game's own drawCharacter (pixel clothes, new hairs; flyers without shadows) by a Playwright script, not by hand.
- Steps: config.js `boot()` (pictures, bar 0-70%) -> `bootFlowRun(go)`: "Checking server status" (app_status RPC by plain
  fetch) -> maintenance panel if on (checks every 15 s; TRY AGAIN; "Staff log in" goes on: non-GMs are sent back once in
  a world) -> "Checking for updates" -> "Preparing items" -> `go()` = ready() + bootRelease() ("Connecting to server" /
  "Logging in"). ready() (and so the session restore) waits for the flow: nobody logs in during a maintenance.
- The log in page has the SAME scene behind it (titlescreen.js `body.bootscene`: #boot stays at z-index 0, its middle
  hidden, the world isn't drawn). The title buttons PLAY / OPTIONS / EXIT and Back are gone: the log in pop-up pops in
  (`body.lwait` -> `body.lpop`).
- Maintenance: schema.sql `app_status` (one row) / `app_status()` (anon) / `gm_maintenance(p_on, p_msg, p_in_min,
  p_len_min)` (GM). GM chat `/maint on [minutes] [message]`, `/maint off` (social.js -> maintCommand -> Net.gmMaint). In a
  world app_status every 30 s: a red countdown bar (`.maintbar`) before it starts; started = save + notice + reload
  (not GMs). By hand: supabase/admin/maintenance.sql. RE-RUN schema.sql.
- In-game update, no Play Store (Android app only): `@capgo/capacitor-updater` 6.41.1 (self-hosted, no Capgo account,
  stats off, autoUpdate off; capacitor.config.json). scripts/make-config.js writes WEB_BUILD (git sha), WEB_TIME (commit
  time), OTA_BASE (the GitHub Pages site from GITHUB_REPOSITORY, or OTA_BASE env / repo variable for a custom domain).
  The Pages workflow runs scripts/make-ota.js -> www/ota/manifest.json (every file + sha256 + its Pages URL). On start
  the app compares; newer -> `download({ manifest })` (only files it doesn't have; the very FIRST update downloads every
  file once, ~38 MB, as this plugin version can't read the APK's own files) -> `set()` restarts into it.
  `notifyAppReady()` at DOMContentLoaded (else it rolls back after appReadyTimeout 30 s). A new APK resets to its own
  files (resetWhenUpdate). Browser: one reload when newer. Native code / plugins / permissions still need a new APK.
- Android: compileSdk 35 (androidx.work in the plugin), minSdk 23 (the updater pulls play-services-tasks 18.4, which needs 23; was 22: the GitHub build failed on the manifest merge, Nov 23), targetSdk still 34; gradle.properties
  android.suppressUnsupportedCompileSdk=35 (AGP 8.2.1). Not built here (no Google Maven in this sandbox): watch the
  first GitHub build.
- AURAS BACK (owner, Nov 23 2026: "bring them back, just remove the lightning effects"): NEW `wear/auras.js` (right
  after pixelwear.js: needs addWear from musicset.js). Golden / Red / Dark Diamond / Diamond / White Aura (Legendary,
  200 Balb Coins each as before the Nov 22 deletion), the old pictures assets/items/aura_*.png (8 frames 160 x 242).
  Drawn by a drawBehind wrapper (behind everything: aura -> back item -> long hair's back -> body), 1.25 x the body
  high (AURA_H 270 body px), centred, bottom a little under the feet, AURA_ALPHA 0.7, AURA_MS 90 a frame; icon = frame 0
  (strip). `auraHalfW` gives its half width again (shadow.js / prismtrail.js). NO lightning: drawAuraFront stays the
  empty hook in wear.js. Out of gone.js and the schema gone list; shop_prices rows (bc 200) + rarity rows: RE-RUN
  schema.sql. Owners' old auras were wiped from bags on Nov 22 (admin/2026-11-22_delete_items.sql): not given back.
  - Bigger (owner showed the old look): AURA_H 350 x AURA_W 430 body px, centred on the 118-wide body, bottom 30 px
    under the feet (AURA_X / AURA_Y computed in auras.js).
  - Cleaned (owner: "still messy", "remove that stroke"): `art-source/items/aura_clean.py <root>` rewrites
    www/assets/items/aura_*.png from the originals in art-source/items/aura_before_clean/: haze (alpha < 170) and
    loose sparks removed, holes filled, and the swirl strokes painted out (mask found on the GOLDEN frame, blue >= 215
    grown into blue >= 165 + 2 px, used on all five colours since they're recolours with identical shapes; filled
    with a Gaussian-weighted average of the flame round them). Then (owner's recording: he erased the pale outer
    layer round the flame tongues by hand, "do that on all") `rim_mask` cuts pale pixels (blue >= 80 on the golden
    frame) reachable from outside within 10 px, keeps the biggest piece, same cut on all colours: spiky flame edges.
    Re-run it if the originals change.
- Leaf Glider ∞ loop (build '2026-11-23 b', owner: "leaves going round horizontally, like an infinite loop, the long
  autumn leaf, three colours"): rides.js `LEAF_ORBIT` / `drawLeafOrbit`: 6 leaves fly a figure-8 lying flat round the
  glider (x = A sin t, depth = B sin 2t; far half drawn before the rider, near half after the leaf, so they pass in
  front and behind). The leaf = fall_leaves.png box 2 (the long oval one), red / his orange / yellow (recoloured by
  brightness onto `ramps`), pointing the way it flies. All three Leaf Gliders get it.
  - Build c (owner: "they come along when going left / right; only where he's going, then left behind"): only
    STANDING shows the loop. Gliding (trail speed |vx| > 25) the loop lets go: its leaves + a new one every 0.16 s
    point the way he glides, keep 25% of his speed (slowing), so they fall behind and fade in 1.1 s (world px,
    `LEAF_ORBITS` per player, `leafOrbitStep`). Stopping fades the loop back in.
- Boot / login walkers (build c, owner: "the wearables go up and down, keep them still; the feet walk like the
  characters normally walk"): walk0-5.png made again with WALK_BOB zeroed (head and clothes stay level, only the
  legs stride); bootflow.js walkers move at a game walking speed (`sp` 80-110 world px/s, scaled by the sheet's 3x)
  with the feet at walkRate's pace, so a step covers the same ground as in a world (no feet sliding).
- Build d: Rocker Mohawk `rocker_mohawk` (hair/rockstar.aseprite, Uncommon 4,000) and Fluffy Afro `fluffy_afro`
  (hair/afro.aseprite, Rare 7,000); names by Claude (the old deleted afro.js used `afro_hair`, kept apart). The afro's
  file is 32 x 40 (body 5 rows lower): pixelwear_cut.py now takes taller files (align compares the bottom rows,
  `tall_under`, fit() makes the picture 5 x 6 px taller at the top, meta "top": 30) and pixelwear.js `PXW_TOP` draws
  it that much higher. schema.sql: prices + rarity rows: RE-RUN it.
- LIVE APP (build d, owner: "I don't want it downloading; when I push to GitHub the others should have it too"): the
  APK no longer plays its own copy: android.yml sets LIVE_APP (repo variable, default '1'; set it to 0 to go back) and
  make-config.js writes capacitor server.url = the GitHub Pages site (OTA_BASE) + errorPath offline.html (www/offline.html:
  "Can't connect", Retry -> OTA_BASE). So a push -> Pages deploy -> every phone plays it on its next start (Pages
  caches ~10 min). @capgo/capacitor-updater REMOVED (package.json / lock; capacitor.config.json's block too);
  bootflow.js bfCheckUpdate treats the app on the live site like a browser (one reload when ota/manifest.json is newer).
  Needs ONE new APK install; players log in once more (the site is a new origin for saved logins). Changing native
  things (plugins, icon, permissions) still needs a new APK.
- Boot walkers slower (build d, owner: "they walk too fast"): `sp` 50-65 world px/s, feet at 15 * sp / 160 frames a
  second (same ground per step as in the game).
- Aura bag icon: one frame (160 x 242 of the strip, in body px), was two flames side by side.
- Build e: the owner's new afro.aseprite (40 x 40 canvas now): pixelwear_cut.py align() takes any bigger canvas
  (finds the default 32 x 35 body in it, keeps its 32 columns and the rows above as extra top room).
- Bubble Gum `bubble_gum` (build e, Mouth slot, Rare, 6,000 gold; wear/bubblegum.js, after auras.js): wearing it,
  click / tap your own character (any hand, the wrench too; `act` wrapper): the bubble (his 'bubblegum' layer ->
  assets/wear/bubble_gum/bubble.png by art-source/wear/bubblegum_cut.py, drawn at his layer's opacity (94.5% since his update), blown up from the
  mouth in 0.3 s) lifts you 6 tiles at 70 px/s (`step` wrapper sets vy; left / right steer as normal), then pops
  and you fall. Pops early against a block over the head (0.3 s) or after 5 s; cancelled by water,
  death, sitting. Works ON A RIDE too (owner; the click box is bigger then). Before the bubble: the gum's icon
  flies in an arc into the mouth (BUB.feed 0.4 s, owner: "the inventory icon goes to the mouth, then he rises").
  Pop sound: the owner's assets/sfx/bubble_pop.mp3 (Sfx 'bubble_pop', trimmed to 0.2 s; original in
  art-source/sfx/bubble_pop-original.mp3); another player's pop plays softer when their bubble goes (build f).
  Build g (owner: "it gets bigger before it pops, no square bits"): at the top (or stuck / 5 s) it HOVERS for
  BUB.inflate 0.35 s while the bubble swells +50% with a little wobble (P.bub.inf; render `bubInf`; net bg 2 ->
  remote `bubInf` true), then it is just gone with the sound. No particles. Arms: the jump-up pose all the way (`jumpFrame` wrapper sets c._bj 'up'). Others see it:
  net.js `bg` -> remote `bub`; local `bub` / `bubT` in render.js. Icon = his bubblegum-icon.png. schema.sql rows: RE-RUN.
- Build i: NEW APP ICON (owner: "the character's new look, nothing worn, just the head, troll face, the landing
  page's background"): art-source/icon_troll_blocky.py (replaces icon_troll_sunset.py's output): the game's blocky
  peach head with the /troll face, cut to its 20 x 16 art pixels (art-source/icon/troll_head_blocky.png, rendered
  with drawCharacter, joke 'troll', no clothes, character shadow off), on (build j, owner: "no dirt; the Night
  weather's background, the very top, the moon at the side, stars") the top of the Night Machine sky: its gradient,
  stars, assets/night/moon.png with its glow up right (in the adaptive icon a bit lower / inward so it shows). Writes the mipmaps (legacy, round, adaptive fg / bg) + www/assets/icon/icon512 / 192.
  Native: shows after the next APK install.
- Build i fix: "ReferenceError: playerName is not defined (player.js:59)" in the live app: bootflow.js bfPaintBar
  runs every second from the start and asked isGM() before worlds.js (which declares playerName) had loaded (the
  live site loads scripts slower). isGM() now catches that (false), and bfPaintBar asks only when maintenance is on.
- Build k: DAY counter (owner: "instead of Mon-Sun a number, DAY: 1 ... the days this account has played; 24 hrs
  played = 1 day"): NEW ui/playtime.js (after menu.js): `playSecs` grows every second in a world with the app in
  front (a gap of more than 5 s, the phone asleep, doesn't count), saved in the player data (`playSecs`, rounded to
  whole minutes so the 4 s save still only goes out when something changed: at most once a minute). hudcard.js shows
  `DAY: n` (full 24 h played + 1) over the clock; Menu -> Profile adds "Time played" (2d 5h 7m). "Days played"
  (different dates) stays.
- Deleted (gone.js + schema gone list): Cloud Ride `ride_cloud` and Cloud Ring `cloud_ring` (its code in rides.js /
  wrist.js stays unused).

## Night crickets, fishing reset, catch bar sea, water clip, vine curl (owner, Nov 23 2026)

- `core/ambient.js`: at night (`ambIsNight`: the day/night cycle's `DN_NIGHT` > 0.5, or the Night Machine) no birds;
  crickets instead (`ambCricket`: 2-4 trills of short ~4.5 kHz sine pulses, every `AMB.cricket` 3-9 s, sometimes a
  second one answers). Birds only in the day. Wind both.
- Fishing: a fish that gets away (catch bar empty, rodknife.js `mgStep`; or a bite running out, fish.js
  `stepFishing`) no longer waits for the next bite: the line comes back (`st 'back'`), click the water again to cast.
  The bait is not used.
- Catch bar (rodknife.js `drawCatchBar`): `MG_BAR` 104 x 9 bar px track, 2 px progress under it (was 64 x 12 + 4).
  The track is a little sea (`drawMgSea`: water rows, sand, seaweed swaying, coral, rocks, starfish, shell, bubbles,
  surface glints; `MG_SEA`), the green bar see-through, and the fish is always one plain orange pixel fish
  (`MG_FISH`), never the real catch.
- Water (gates.js `drawWaterTile`): everything clipped to the tile's own columns; the drifting light streak wraps
  round inside its tile (it used to run past the right edge).
- Hanging Vines (cyberblocks.js): with NO tile under it (empty, or the world's edge) the vine's end curls up to the
  right like a tendril (`vineCurl`, from row 48, thinning to a bud; drawn before the stem so the join is clean; the
  lowest leaf is left out). `vinePic(m, curl)`, cache key bit 16. The bag / Shop icon is the curled one. A block under
  it (not a vine): the vine stops flat on it as before.

## Rules that are easy to break

- **Block and background numbers are permanent.** Saved worlds store tile numbers (`fg`, `bg` are Uint8Arrays).
  Every `NEW_ITEMS` entry has a fixed `t` (block) or `bgId` (background). Never renumber; new items take the
  next free number. Used: blocks 1–8 (config.js), 9–55 and 60–116 (blocks.js), 56–57 jammers, 58–59 Diamond /
  Black Diamond Lock (shop.js), 117 Vending Machine (vend.js), 118 Display Box, 119 Mannequin (display.js), 120 Snow Weather Machine, 121 Sunny Weather Machine (weather.js), 122–131 Balbtopia-only splices (blocks.js), 132–144 classic items (Oct 2026; 132 Street Sign … 144 Sugar Cane), 145 Sand, 146 Rain Machine (weather.js), 147–148 Duck / Dog Painting (were bg 27–28), 149–153 old music notes (retired), 154 Piano (music.js), 155 Genie Teapot (quests.js), 156-157 Sponge / Wet Sponge (sponge.js), 158-159 Hedge / Rose Hedge (bushes.js), 160 Couch, 161 Foliage (furniture.js), 162 Steel Beam, 163 Steel Bridge (steel.js), 164 Red Lock, 165 Blue Lock (alocks.js), 166 ATM Machine (atm.js), 167 Left Arrow Board (blocks.js), 168-193 A-Z Blocks, 194-203 0-9 Blocks, 204-207 Up / Down / Left / Right Arrow Blocks (letters.js), 208 Mailbox (mailbox.js), 209 Mystery Door (qdoor.js), 210 Desert Machine (weather.js), 211-230 64 px splice blocks (blocks64.js), 231-246 more (blocks64b.js; 231 Spike Gate), 247-276 (blocks64c.js; 247 Chest, 248 Stove), 277-306 (blocks64d.js), 307-326 (blocks64e.js), 327-346 (blocks64f.js), 347-366 (blocks64g.js). 367-376 (blocks64h.js: Guard Glass, Checkpoint Tower, 8 platforms). Since build s block numbers go up to 509 (fg is a Uint16Array; saved as the `fg` byte + `fgx`, see worlds.js fgBytes): next free 377 (later builds: 420-425 moon / vacuums / hologram; 426-435 crystal tiles, build zg; 436 Hologram Sign, build zj; NEXT FREE BLOCK 437). bg / vari are Uint8Arrays; fg is a Uint16Array since build s (blocks up to 509). Block 12 = old Glass Pane (now bg 32), kept for old saves. Backgrounds 1 (cave), 2–3, 5–26, 27–31 and 32 Glass Pane (blocks.js), 4 = old Stone Wall background
  (Stone Wall is a block now, 4 stays for old saves).
- **Recipes** live in `www/data/farming.json` (`splices`). `SPLICE` in config.js is a fallback copy for when the
  JSON can't load (opening the HTML as a file); keep the two the same. A recipe only works when both seeds and
  the result have a tree (`TREE_TIME`, `SEED_COLOR` and an `<id>_seed` item); bad lines are skipped with a console warning.
  `notInGameYet` lists classic recipes whose result isn't in the game yet (mostly clothing,
  which needs its own sprite on the character); the game ignores that list.
- Classic recipes are the "source": "classic" ones. Mark Balbtopia-only ones `"source": "balbtopia"`.
  Currently 228 splices (148 classic, 80 Balbtopia; 64 classic recipes were remixed in Oct 2026 so the list isn't an
  exact copy: one seed swapped for a similar item of about the same rarity, e.g. Fireplace = Golden Block + Red Bricks;
  they are marked source balbtopia in farming.json. Basic ones (result rarity <= 8) were left alone.
  Older Balbtopia ones: Sand = Dirt + Water Bucket (classic Sand can't be spliced), dirt+dirt, rock+rock, cave+cave = Dark Cave,
  Cyclopean Visor + Neon Lights = Laser Eyes, and the 10 below; Princess Hair = Long Brown Hair + Yellow Block was removed with those hairs on Oct 30 2026).
  Oct 2026 Balbtopia splices (blocks 122–131, art at the end of blocks.js): Marble Block = Rock + White Block,
  Honeycomb Block = Amber Glass + Yellow Block, Lantern = Glass Pane + Torch, Flower Pot = Brown Block + Daisy,
  Sunflower = Daisy + Yellow Block, Notice Board = Sign + Wood Block, Fish Tank = Blue Block + Glass Pane,
  Magic Mushroom = Mushroom + Torch, Lava Lamp = Glass Pane + Lava, Cherry Blossom = Grass + Rainbow Block.
  Animated ones (`NEW_ANIM`: ms per frame, frames): Lantern, Fish Tank, Magic Mushroom, Lava Lamp, Cherry Blossom.
  Magic Bacon Wallpaper + any coloured block = that colour's wallpaper.
- New pixel art: add a painter to `TEX` (solid blocks/backgrounds) or `DECO` (walk-through), drawn on a 16x16 grid
  of 2px cells with the `cells()` helpers `R` (rect), `P` (pixel), `D` (disc). Seeds and trees are coloured
  automatically from the item's `seed` colours.
- Gameplay is client-side (drops, ordinary items, GM bag). Since Oct 20 2026 the SERVER decides identity, GM, bans,
  world writes, kicks, build-channel sends, mail names, gold and Shop purchases (see "Security" and "Economy" at the end).

## Features added (Oct 2026)

- Drops are shared online and saved with the world. In a locked world only the owner takes drops at once;
  everyone else (builders with access and "everyone can build" worlds too) sees them see-through with a ring
  that fills up and can take them 60 s after they fell out of a block or were dropped; you can always take
  what you dropped yourself (`canTakeDrop`).
- Floating drops show no number, only the item picture. `DROP_SIZE` is 15 (was 11; owner wanted every floating drop bigger);
  the pickup reach in physics.js stays at the old size.
- Drops within a few pixels fly into the player (vacuum animation) before going into the bag. Gold: only the
  coin icon pops in the counter.
- Angry face while punching/breaking (`ANGRY_TIME`), seen by others too.
- Death: 4 lava burns (hearts refill after 6 s without a burn) or falling out of the world. The body goes limp
  with eyes shut and a weak face, fades out, a ghost with wings and a halo floats up (clothes stay on), then
  you respawn at the main door, fading in.
- Arm stays out 0.5 s after the last block you placed (`PLACE_POSE`; placing again restarts it).
- Top right: gold, SHOP, NEWS scroll (news.js, where CHAT was since Nov 10 2026), menu. The world name and coordinates are hidden on purpose (`.wname, .coords` in CSS).
- Buying something in the Shop closes the Shop window (back to the game).
- Shop has category tabs (`SHOP_TABS`: LOCKS, WORLD, TOOLS, WEAR; each `SHOP` entry has `cat`). Only two rows of
  cards show (`--scard-h`), the rest scrolls.
- Saved per player: the outfit (`equipped`, every wear slot) and the held item (`hand`, if it is still in the bag).
  Online player saves go out one at a time with only the newest waiting (`sendPlayer` in net.js), so an older save
  can't land after a newer one. Saves also run every 4 s in a world, on `pagehide` and when the app goes to the
  background (`visibilitychange`); logout waits for the last save.
- Shop cards show picture, price and BUY; tapping opens a pop-up with name, picture, description, price, Buy/Cancel.
  Prices: Door Mover 1,000, jammers 2,000 each, Clear World 1,500 (owner didn't name a price for this one).
  Lock packs for pesos (Stripe, shown as "coming soon", not built yet): 5 Gold Locks, 10 Gold Locks, 1 Crystal Lock
  (owner, Oct 2026; was 10/50/100/1000).
  Door Mover and Clear World only work in a world you own.
- GM: `tae123` gets everything in the Shop for free, the World Lock packs too.
- `addItem` splits big amounts into stacks of `MAXSTACK` (200) and adds nothing if it all doesn't fit.
- Double-click a lock in the bag or hotbar (`lockTap` in shop.js): with 100 or more (and a bigger kind exists),
  100 become 1 of the next kind (World → Diamond → Black Diamond); with fewer than 100, one breaks into 100 of the
  kind below (99 Diamond Locks → 98 + 100 World Locks). A Black Diamond Lock always breaks into 100 Diamond Locks.
  All three lock a world.
- Quantity pop-up (`askQty` in social.js: −, +, MAX, Cancel/Confirm, Enter confirms): Drop from the bag
  (`dropItem` in ui.js) and picking an item for a trade or gift (`pickItem`) ask how many when you have more than one.
- Kick (World Lock window, owner only): "Players in this world" with Spawn (back to the main door, not a
  Checkpoint) and Kick (out of the world, to START; in START itself it is the same as Spawn) per player,
  plus Spawn all / Kick all, each with a confirm. Realtime `kick` event { to: id or '*', k: 'spawn'|'out', n };
  a player only obeys it when `n` is this world's owner (`Net.onKick`, `toDoor` in lock.js). No ban yet:
  a kicked player can walk back in.
- Bag: 80 slots, 8 per row. 24 open from the start; from level 10, each level opens 2 more (all 80 at level 37).
  Locked slots show a padlock and the level that opens them. The grid scrolls.
- Scrollbars everywhere are gold and rounded (global `::-webkit-scrollbar` rules at the end of style.css; Firefox gets
  `scrollbar-color` only inside `@supports (-moz-appearance:none)` because in Chrome it would turn the webkit styles off).
- CHAT button: same pop-up as the wrench's Message, but to everyone in the world; Enter sends; shows as a speech
  bubble over your head and in everyone's chat list.
- Name tags above heads are small (3 * Z font).
- Background: the backdrop picture's bottom is never above the bottom of the screen (drawBg): when the camera
  goes deep the whole picture follows it down, so the hills keep their own curves and there is no gap or seam.
- `assets/items/hair_spiky_black*.png` were cleaned: the white/skin-coloured fringe on the edges was removed
  (art-source/ still has the original).
- Signs: blocks with `sign: true` (Sign, Crappy Sign, Pointy Sign, Danger Sign, Biohazard Sign, Big Old Sideways Arrow)
  hold up to 120 characters. Stand on one to read it in a bubble; wrench + click to write (only players who can build).
- RECIPES world: built by the game (`buildRecipesWorld` in signs.js) with one sign per recipe on shelves of Wooden
  Platforms, locked by the GM. The world is cleared down to the bedrock (no dirt/stone/lava); the door stands on the
  bedrock at the bottom left (x 1, one free tile to its left), the lock beside it in the bedrock. Shelves are 3 tiles tall: above every sign, what the recipe makes: clothes on a Mannequin, everything else
  in a Display Box. It is rebuilt automatically when the recipe list or the layout changes (`recipesVersion`, with a
  layout tag like `L6:`, saved as `rv`) and always shows in the world list. One sign per item made (`recipeList`:
  an item with two recipes, like Grass, gets one sign with both, "A + B or C + D"), sorted A to Z by name: the
  bottom shelf starts at A (left to right) and each shelf up carries on, Z at the top.
- Bag search on phones / Android (Nov 8 2026): a magnifier `#bagSearchBtn` beside the Trash (touch only) shows the hidden `#bagQ` (`#inv.searching`, ui.js `bagSearchShow`); tapping it again or closing the bag hides and clears it.
- Display Box art (Nov 8 2026, owner's picture): thin silver frame + see-through teal glass (`DISP_PIX` in art/misc.js); the item fills the whole glass edge to edge (cells 3-28 of 32, in proportion).
- Display Box (Shop, 1,000 gold, solid): wrench to put one item from the bag in or take it out (anyone with access).
  The item is drawn cropped to fit (`iconFit`/`drawFitted`), so small things still fill the glass.
- Mannequin (Shop, 2,500 gold, walk-through): wrench to put clothes on, one per wear slot, or take them off. Its body
  is the player body run through `outfitBody` and then turned into a faceless plastic dummy (`mannBody`), and hats,
  hair, face and back items use the player's `drawBehind`/`drawWorn`, so everything fits like on a player. Mannequins
  are drawn after all blocks (`drawMannequins`) so hats and wings aren't cut off; the tile only draws the stand.
  Neither can be broken while it holds something, and Clear World keeps those (`showBusy`). Saved as `disp`/`mann`.
- Death Spikes and Cactus (`hurt: true`) hurt like lava (same hearts).
- Shop sells a single World Lock for 2,000 gold (owner didn't name a price).
- Wearables: 8 slots (`WEAR_SLOTS`: back, shirt, pants, feet, face, hair, hat, aura), plus the Hand slot for tools. Shirt/pants/feet recolour the
  white top (y 98–156), blue jeans (y 138–202) and white shoes (y ≥ 178) of every body frame, so they move with
  walking and punching. Remote players get `eq` (all worn items) and `hd` (hand item) in the position message.
  Worn items are OUT of the bag (they don't take bag space): `wear(id)` takes one out of the bag and puts the old
  item of that slot back; the Wearing boxes under the bag show them, and clicking one opens an Unequip pop-up
  (`askUnequip` / `unequip`, needs a free bag slot). Saves have `wornV: 2`; older saves (worn items still in the
  bag) are converted on load by `setWorn`, which takes one of each worn item out of the bag.
- Tools (hold them in the hotbar): Pickaxe −1 punch on every block (spliced: Cave Background + Portcullis);
  Shovel −2 on dirt only; Golden / Diamond / Black Diamond Pickaxe −2 on every block, faster swings, sparkles.
  Always at least 1 punch. Shop prices (owner gave none): Shovel 1,500, Golden 10,000, Diamond 30,000,
  Black Diamond 75,000, Vending Machine 5,000, Angel Wings 25,000.
- Holding a tool: it is held in the back hand (`HOLD_HAND`; screen left when facing right, mirrored when facing
  left) with the handle across the front of the body and the head hanging down (`drawHeldTool`).
  Pickaxes are drawn pixel by pixel (`pickaxeSprite`: curved pointed head, light outer edge, dark inner edge,
  outline; the icon adds sparkle stars). Breaking with
  it does not stretch the arm. The back arm is cut out of each body frame pixel by pixel (`armParts`: the largest
  skin patch left of the shirt plus its outline; also gives the hand position). Holding: tool, then the cut-out arm
  on top so the real hand covers the handle. Swinging: body without that arm, and the cut-out arm turning round
  `SHOULDER` with the tool along it (`SWING_TURN`); layers front to back: arm, tool, body/head.
  The Shovel has its own pixel art in the same style (`shovelSprite`: egg-shaped blade). Tool sparkles are slow-rising twinkling "+" particles (`plus: true`, no gravity). Bare fists still stretch out (`drawPunch`).
- Long hair (Long Black Hair = Black Block + Portcullis; Long Brown Hair and Princess Hair were removed Oct 30 2026):
  a `behind` drawing goes behind the body (`drawBehind`), the front part over the head.
- Wings (Shop, back slot, `wings: true` in `WEAR`): Angel Wings (25,000), Tiny Angel Wings (10,000, small white
  wings at the shoulder blades), Golden Wings (60,000, big gold wings with sparkles plus a pair of small gold wings
  lower down, pointing out). All drawn by `wingPair` (colours `WING_WHITE` / `WING_GOLD`, size, height, tilt).
  Every pair gives `WING_JUMPS` (1) extra jump in the air; it comes back only when you land.
  Wings only flap in the air (jumping/falling); on the ground they stay still and open (frame 0). (Since Oct 30 2026
  Angel / Tiny Angel are pixel strips that flap all the time: see "Pixel wings, pixel hats, Halo" at the end.) Prices were picked by Claude (owner gave none). Wear art canvases have `ART_PAD` (110 px) room around the body so wings are never cut off.
- Cyclopean Visor and Laser Eyes (`LASER_FACE`): punches become a laser and reach one tile further (in classic
  the Cyclopean Visor changes the punch and adds a tile of reach). Neither is sold in the Shop any more; the long
  hairs aren't either (all recipes now).
- Bag: TRASH button bottom right under the slots (a red pixel-art bin icon, inline SVG, no text): click it, click an
  item, choose how many, confirm.
- Hotbar: press and hold an item (`HOLD_DROP_MS`, 0.55 s; a gold bar fills along the bottom) to drop it, same as
  Drop in the bag (`askDrop`). A short tap still selects it.
- `HOLD_LIFT` (wear.js) can raise a held tool; it is 0 (owner found 3 px too high).
- Pickaxe handles: wood, except Golden / Diamond / Black Diamond Pickaxes, whose `handle` colours (light, middle,
  dark, grip) in `TOOLS` match their head.
- Floating drops hold at most `DROP_STACK` (200) each (`spawnDrop`, actions.js). Dropping onto a tile that already has
  drops of the same item (same `by`) tops them up to 200; the rest floats as new drops beside them (`DROP_SPREAD`).
- Drop (bag pop-up or hold on the hotbar) works on ONE bag slot: `askDrop(id, slot)` asks with the slot's amount
  ("In this slot N", − / + / MAX) and `dropFromSlot` takes only from that stack.
- Menu → Profile → SPAWN: dies on the spot and comes back at the door (or Checkpoint).
- Gold counter: only the coin scales up and back down, restarted on every pickup (class `coinpop`; never `pop`,
  which is the item pop-up style and would blow up the whole counter).
- Laser Eyes (face slot): every punch draws a laser from the eyes to the target (visual only).
- Vending Machine: only the owner of a locked world can fill it (one kind of item; up to 200 per Add or purchase,
  20,000 in all, the 20,000 is never shown) and price it
  ("N World Locks each" or "N items for 1 World Lock"); others wrench it to buy with World Locks from their bag;
  earnings wait inside until the owner collects them. Can't be broken (or cleared) while it holds items or locks.
  You walk through it like a wall picture (`solid: false`). The top of the popup shows the item picture, name and how many;
  the Qty box sits on the same row as the item dropdown.
- Aura slot: Golden Aura (Shop, 50,000), Red Aura (50,000), Dark Diamond Aura (75,000), Diamond Aura (60,000), White Aura
  (50,000; prices picked by Claude). The others are the golden frames recoloured by brightness onto a colour ramp (`art-source/items/aura_recolor.py` ->
  `aura_red.png`, `aura_dark.png`, `aura_diamond.png`, `aura_white.png`), with lightning in matching colours. The owner's sprite sheet (8 frames, 4x2) was keyed
  off its glowing background and lined up on the frames' bottoms into `assets/items/aura_golden.png` (8 frames of
  160x242 side by side; source sheet and the Python keying script in `art-source/items/`). `AURAS` gives each aura its
  strip, frame count, speed (`ms`) and height (`h` x body height); `drawAura` draws it behind the body, standing on
  the feet (from `drawBehind`, so Mannequins show it too), at `alpha` (0.7). Its icon is frame 0 (`wearIcon`).
  Layers, back to front: back item (wings, jetpack), aura, back of long hair, body, worn items, then
  `drawAuraFront` (render.js and display.js): yellow lightning bolts (`bolt` colours: glow, bolt, core) in front of the
  body, a new set every `LIGHTNING_MS` (70 ms), each flickering on and off.
- Hand slot (`EQ_SLOTS` = `WEAR_SLOTS` + 'hand'; `slotOf(id)` says where an item goes): every tool except the Wrench
  (pickaxes, shovel, sword...) is held from the Hand slot, out of the bag, like worn clothes. Picking a tool from the
  bag or hotbar puts it there and holds it; hotbar slot 1 is the fist, or the Hand tool when there is one
  (`bareHand()`). Blocks and seeds are still held from the bag; going back to slot 1 holds the Hand tool again.
  Click the Hand box to put the tool back in the bag. The Mannequin only uses `WEAR_SLOTS` (no hand).
  The Hand tool stays drawn in the hand while you hold something else (a block, a seed, the wrench), also in the
  placing pose; only a swing (punching with the tool itself) draws it elsewhere (render.js `shown`).
- Wearing row under the bag shows only the boxes (no list of names under it any more).
- Vending Machine art (`VEND_ART`): red machine that is mostly a glass window (`VEND_GLASS`); the item for sale is
  drawn big inside with `drawFitted`, with a glass shine over it.
- Snow Weather Machine (Shop WORLD tab, 5,000; price picked by Claude; `weather.js`, block 120, walk-through like the
  Vending Machine): while one
  stands anywhere in the world (`currentWeather`: `fg.indexOf(WEATHER_SNOW)`), the backdrop is a winter scene (winter sky
  gradient, no sun, the same pictures recoloured by brightness onto `WINTER_RAMP`, made once in `winterLayer`) and snow
  falls in front of the world (`drawSnow`, 170 flakes with depth). Placing or breaking it (here or by another player)
  flashes the screen white (`FLASH_MS`); coming into a world never flashes. Its art is an original snow-globe machine.
- Sunny Weather Machine (Shop WORLD, 5,000; block 121, walk-through): a sunny day (blue sky gradient, the pictures
  recoloured green/blue by `WEATHER_RAMP.sunny`, and the sunset's own sun (`bg_sun`) recoloured bright yellow). Snow
  wins if both machines are on in a world. One punch switches a machine off (back to the sunset), the next on again
  (`toggleWeather`: bit `WEATHER_OFF` of the tile's `vari`, saved and synced with the tile); each punch also counts
  as a hit, so punching fast 8 times (`hits: 8`, damage forgets after 5 s) breaks it. Both weathers drop the clouds' half-see-through sunset glow (alpha below
  `CLOUD_SOLID`), which showed as a pale halo round the clouds once recoloured. `weatherLayer(w, k)` /
  `weatherFlipped` / `drawWeatherSky` are the general versions (the winter* names still work). After the glow is
  dropped, bits of cloud smaller than 700 px are cleared too (`dropSmallPieces`).
- Backdrop edges: the sun picture's glow reached its edges and showed as a box; `softEdges` (weather.js) fades its alpha
  over the outer 18%, for the sunset and sunny suns. Above the backdrop (tall screens, `top > 0`) the sunset sky is the
  sky picture's own top row stretched up, so there is no line where the picture starts.
- Jammers (Signal / Punch) are drawn inside the World Lock's dark box frame, with the machine smaller inside it.
- Picture-strip wearables (`strip` on a `WEAR` entry: { img, frames, ms, x, y, w, h, icon }, drawn by `drawWearStrip`):
  the owner's art, fitted on our body by scripts in `art-source/items/` (`align.py` finds scale + offset by matching dark
  outlines; the hair sheets' figures are our same base character).
  - Super Saiyan Hair (40,000): idle row of his SSJ sheet, 9 frames of 300x260; scale 1.356 for every frame (eyes-to-feet
    against the bald figure x the bald figure's head fit 0.689), each frame placed by matching the face; the sides come
    down beside the face. Cut by `hair_ssj_cut.py`.
  - 9 hairstyles from his sheet are the LOOK of 9 recipe hairs (same ids and recipes, new names where the look
    changed): brown_hair (Brown Hair), blonde_bombshell, long_black_hair, hot_pink_highlights, grey_hair_bun,
    messy_auburn_tresses, spikey_hair, purple_mohawk (now "Black Bob"), pigtails (now "Black Top Bun"). Not in the Shop.
    The pictures are the OWNER'S OWN crops (`art-source/items/hairs_owner_crop.png`: same 2172x724 sheet, only the
    hair left; his crop is slightly scaled and moved per hair). `hairs_owner_cut.py` takes each hair's solid pixels,
    finds where it sits on the original figure sheet by colour matching (`hairs_match.py`, searching only round its own
    figure; the red ponytail is placed by hand in `FIX`), then applies the bald figure's head fit (scale 0.689, bald
    crop (20, 230) -> ours (-7, -13), minus the figure's shift along the row). Icons (`iconImg`, 64x64) are the same
    hair, squared; in `WEAR` the five long/bang hairs (Long Black, Hot Pink, Blonde, Black Bob, Red
    Ponytail) sit 12 body px further right than the script's fit (owner: the bangs hid an eye); the others as fitted.
    The older auto-cut (`hairs_cut.py`) is kept only for reference.
    Long hairs (Long Black, Hot Pink Highlights, Blonde Bombshell, Messy Auburn Tresses) have `split: HAIR_SPLIT`
    (108 body px, just below the head's bottom outline): `drawWearStrip(..., part)` draws the part above it in front
    (`drawWorn`) and the part below it behind the body (`drawBehind`), so the arms overlap the hair.
  - 10 wings (back slot, `wings: true`, 30,000-80,000; `<name>_wings`): `wings_cut.py` splits each into the wing halves
    and its small particles; wings with particles have 8 frames where every particle twinkles and floats on its own
    beat. 240 body px wide, centred on the body, centre y 95. In the air they flap by squeezing sideways.
  A strip entry (`drawWearStrip`; hair from `drawWorn`, back items from `drawBehind`)
  uses `icon` as the crop for the bag icon (fitted, keeping its shape). `top` on a `WEAR` hair entry moves the name tag above tall hair. `iconBox` y values (drawn art) are
  art-canvas pixels (ART_PAD above the body), not body pixels.
- Rarity (farming.js `rarityOf`): Dirt 1, Cave 2, Rock 3, Lava 5; a spliced item = its two seeds' rarities added
  (cheapest recipe), so 1 to about 130; tiers by `rarityTier` (Common <=5, Uncommon <=15, Rare <=40, Epic <=80,
  Legendary). Shown in item info as "N · Tier". Items that don't grow from a seed have none.
- Breaking a block or background (`act` in actions.js): REPLACED Oct 28 2026 (build a) by one roll `breakDrop`, see
  the Oct 28 entry at the end. No rarity (Shop items, locks): always drops back.
  `BLOCK_DROP_CHANCE` / `SEED_CHANCE` in config.js are no longer used for breaking.
- GM bag (`isGM()`): `gmFillBag` gives every item in `ITEMS` (a stack of 200, or 1 of things you wear or hold),
  topped up when PLAY is pressed and whenever the bag opens; the bag has room for all (`bagSize`), and category tabs
  over the grid (`GM_TABS`: ALL, BLOCKS, BG, SEEDS, WEAR, TOOLS, OTHER; `itemCat`). Other players are unchanged.
- Footwear (feet slot) makes you run faster by its rarity: x(1 + min(FEET_SPEED_MAX, FEET_SPEED_BASE + r x
  FEET_SPEED_PER)) = +10% plus 1% per rarity point, at most +60% (`feetSpeed` in wear.js, used in physics.js).
- GM bag shows no amounts (bag, hotbar, pop-up, info). A GM's drop always asks how many (1 to 200, starts at 1) and
  takes nothing out of the bag (`askDrop` -> `spawnItemDrop`).
- Sitting and sleeping (`rest.js`): stand still on the chair/bed tile itself for `REST_DELAY` (3 s since Oct 22 2026, was 5 s; counted only
  on that tile: `stillAt`) on a Wooden Chair or Toilet (`SEATS`: seat
  cell) and you sit, using the owner's sitting pose (bottom-left figure of `art-source/character/sit_sleep_sheet.png`,
  cut by `sit_cut.py` into `assets/character/sit.png`: 198x215 = our 118 frame + `SIT_PAD` 40 each side, head fitted
  exactly onto the standing head so hair/hats fit); `sitBody` repaints its skin to the player's tone, `outfitBody(...,
  SIT_BANDS)` its clothes (shirt band starts at row 100, below the eyes at 65-84, or the eye whites get the shirt colour); row `SIT_SEAT_ROW` sits on the seat. On a Bed or Hospital Bed (`BEDS`) you lie down: body
  turned on its back, head on the pillow (left), eyes shut, Zzz floating up (no blanket). Moving, jumping or punching
  gets you up. `P.rest` = { k: 'sit'|'sleep', tx, ty, id }; sent as `rs` in the position message and checked against
  the receiver's own world (`restFromNet`). Drawn by `drawResting` (called first in `drawCharacter`). A bed or chair
  someone else is resting on can't be used (`restTaken`, one toast per tile).
  `outfitBody(im, key, eq, bands)` takes the clothes rows of the picture (`BODY_BANDS` for the standing frames).
- Talking (`drawTalk`, end of render.js): while a new chat bubble shows (`say.T` = its start; for 0.5 s + 0.06 s per
  letter, at most 3 s), the mouth cycles through the owner's mouth shapes (`assets/character/mouths.png`: closed, o,
  open, wide, grin, teeth, 32x24 cells already at our scale, from `art-source/character/talk_sheet.png` row 2 + row 3
  col 5), every `TALK_MS`; our own mouth line (x 70-81, y 93-95; `MOUTH_X/Y`) is covered with the skin colour first.
  Nothing else of the face changes. Not while angry; sitting uses `MOUTH_Y` too (the standing head is drawn when sitting).
- Backdrop mountains: small notches in the top outline of far/big/mid/front were filled (`art-source/
  background_notch_fix.py`; originals in `art-source/background_original/`).
- Checkpoint (deco): walking past it sets `P.cp`; when you die you respawn there (if it still exists), else at the door.
- Backgrounds go on any tile that has no background yet, even one with a block, sign, decoration, platform or tree on
  it; they are drawn behind it (render.js). Not drawn behind ground blocks with a sheet (dirt, rock, lava, bedrock)
  or Dark Cave, so the rounded ground edges still show the sky.
- Seeds can be planted on top of platforms (Wooden Platform, Staircase: `plat`) as well as on solid blocks (`canPlant`).
- Wooden Platform joins its neighbours: `DECO.wooden_platform(h, f)` with f = 1 (platform on the left) | 2 (on the
  right); an open side gets a rounded end, so a row reads as one plank and a lone one is rounded on both ends.
- Chat: at most `CHAT_MAX` (80) letters, with a counter by the box. Speech bubbles wrap at `CHAT_BUBBLE_W` and grow
  upwards, never wider (`bubbleLines` breaks long words too). Spam limit: `CHAT_BURST` (3) messages within
  `CHAT_WINDOW` s, then `CHAT_COOLDOWN` (5) s wait; incoming chat from someone over the limit is ignored too.
- Entering a world (`enterWorld` in worlds.js): a blurred LOADING screen (`#wload`) covers everything for at least
  `WLOAD_MIN` ms and until the world is in; while it shows, other `enterWorld` calls return false and keys are ignored.

- Gold on the floor is coins (render.js `coinParts` / `drawGoldPile`): one gold pile per tile (gold piles have no 200 cap
  in `spawnDrop`). Chain (`COIN_KINDS` in config.js; owner's order): small bronze 1 -> big bronze 5 -> small silver 25 ->
  small gold 125 -> big gold 625 -> gold bar 3125 (there is no big silver). 5 of a kind on one tile join into 1 of the next
  (sparkles + a small pop); bars never join. A kind with several shows as a small stack (up to 4 drawn), top coin spins.
  Picking it up adds the value to `P.gold`. Art is drawn pixel by pixel at 1 px on 32x32 (`drawCoin(ctx, kind)`:
  raised rim, groove, stamped star, glint; `drawBar`: an ingot in 3/4 view (top, front and right faces, `BAR_FACES` polygons via `inPoly`) on its own 40x32 canvas, stamped panel, shine; colours `METAL`,
  sizes `COIN_LOOK`). The gold counter, Shop prices and the 'gold' icon use the big gold coin.
- Trees still growing can be broken: `TREE_HITS` (3) punches within `TREE_HIT_FORGET` s. A spliced tree gives back both
  seeds that made it (`pa`: 'a+b', saved and synced as the 6th tree field), an unspliced one its own seed (`treeSeeds`).
- Harvesting a ripe tree drops gold by rarity (`treeGold`: chance `TREE_GOLD_CHANCE` + min(0.5, r/120), amount
  1 + r/5 + a bit; Dirt ~1-2, rarity 80 ~20).
- Standing on a tree shows a white bubble with an arrow (`drawTreeBubble`, farming.js): the tree's name, "Ripe in 1h 02m 05s"
  (`fmtLeft`) and a growth bar, or "Ready to harvest!". Punching a young tree no longer toasts the time.

- Detailed seeds (`drawSeedHD`, end of render.js): EVERY seed is drawn pixel by pixel at 1 px (egg shape lit from the
  top left, outline, shine). Dirt, Cave, Rock, Lava have their own looks (`SEED_HD`: dirt specks + pebbles, cave cracks,
  rock facets, lava crust with glowing cracks, using the fixed Voronoi points `SEED_CELLS`). Every other seed
  (`seedLook`): its `SEED_COLOR` made into a 5-step ramp (`mixHex`) and a texture picked from its name (`SEED_TEX`:
  speck, cave cracks, rock facets, spots, stripes; `flip` mirrors the pattern). `SEED_ART` is only a fallback now.
- Block detail pass (`hdPass`, blocks.js): every `TEX` block/background and `DECO` picture goes through it when cached
  (`texCanvas`, `decoCanvas`): the 2 px cell art gets its diagonal steps and corners smoothed at 1 px (EPX / Scale2x rule
  on the 16x16 cell grid; cells that aren't one colour are left alone) and a light steady grain (`HD_GRAIN`, 7%). The
  designs themselves are unchanged. Ground tiles (dirt, rock, lava, cave, bedrock pictures) were already 1 px art.

- Seeds have a sprout on top (`drawSprout`: stem + two pointed leaves with veins, colours `LEAF`), so they don't look
  like eggs; the seed body sits lower (cy 19).
- Hand-drawn 1 px decorations that fill the whole tile like a dirt block (`HD_DECO` + `hdCanvas` helpers R/P/E/RR in
  blocks.js; `decoCanvas` uses them instead of `DECO` and skips `hdPass`): Happy Joy Plaque (big smiling face, rivets,
  bevelled gold frame), Notice Board, Boombox, Dresser, Barrel, Bookcase, Olde Timey Radio, Wooden Table, School Desk,
  Bathtub, Sign, Crappy Sign, Mushroom, Fish Tank (4 frames). Helpers `hdNoise`, `hdWood` (planks with grain). Chairs, beds,
  toilet and platforms were left alone on purpose (rest.js / platform code depend on their shapes). More items can be moved
  there the same way; the owner has a checklist page of what is detailed and what isn't.

- Hand-drawn 1 px textures for blocks/backgrounds: `HD_TEX` (blocks.js; `texCanvas` uses it instead of `TEX` + `hdPass`).
  The HD art lives in `www/js/art/` (loaded right after blocks.js in index.html): `colors.js` (every plain coloured
  `*_block` and coloured `*_wallpaper`, one drawing each from the item's `color`: `hdColorBlock`, `hdWallpaper`),
  `blocks_a.js` / `blocks_b.js` (all other TEX blocks, backgrounds, wallpapers), `deco_c.js` (plants, food, lamps) and
  `deco_d.js` (signs, doors, fences, hazards, weather machines, jammers) add to `HD_TEX` / `HD_DECO`. Animated ones keep
  their frames (`f`). Only Wooden Chair, Toilet, Bed, Hospital Bed, Wooden Platform and Staircase still use the old 2 px
  DECO art (+ `hdPass`), on purpose (rest.js and platform code depend on their shapes).
- Override files loaded LAST (after every game file, before main.js) in `www/js/art/`: `misc.js` (redeclares `lockSprite`,
  `paintDoor`/`doorSprite`/`woodDoorSprite`, `grassTuft`, `grassTop`, `darkTile`; new Vending / Display Box art on
  `NEWART.vend` / `NEWART.disp` + `SHOP_ICON`, same glass areas; Mannequin icon stand; Door Mover / Clear World icons),
  `tools.js` (redeclares `wrenchSprite`, `toolSprite`: wrench, sword, flashlight, pencil, boxing glove; same 32x32 canvas
  and grip `GRIP` (7,25); pickaxes and shovel were already 1 px), `wear_hats.js` (`Object.assign(WEAR_ART, ...)`: every
  hat (now replaced by the pixel hats in `wear_pixel_hats.js`), long black hair with shading, sheen, stitching, same shapes and places), `wear_face_back.js`
  (glasses, visor, laser eyes, beards, backpack, jetpack, and a redeclared `wingPair` with feather layers, same flap
  frames). Shirts/pants/feet recolour the body picture and were left as they are. A later `function x(){}` in these
  files replaces the global; consts can't be redeclared, so mutate objects instead.

- classic items added Oct 2026 (recipes checked on each item's wiki page, `/w/<Name>`): Painting: Dink Duck
  (bg 27) = Yellow Block + Wooden Background, Painting: Yerfdog (bg 28) = White Block + Wooden Background, Air Duct (bg 29) =
  Dark Grey Block + Grey Block, Viney Wallpaper (bg 30) = Dark Aqua Block + Grass, Evil Brick Background (bg 31) = Evil Bricks
  + Red Wallpaper, Street Sign (132, sign) = Pointy Sign + Sidewalk, Arrow Placard (133, sign) = Big Old Sideways Arrow +
  Pointy Sign, Jade Block (134) = Dark Aqua + Dark Green Block, Viney Block (135) = Dark Green Block + Grass, Iron Bars (136,
  solid, see-through art) = Plumbing + Death Spikes, Sandstone (137) = Cactus + Dirt, Fireplace (138, 2-frame fire) = Evil
  Bricks + Golden Block, Ice Sculptures (139) = Ice + Glass Block, Fishbowl (140) = Ice + Wooden Window, Snowy Rocks (141) =
  Ice + Rock, Disco Ball (142, 2 frames) = Window + Boombox, Skeleton (143) = Grey Wallpaper + Ice, Sugar Cane (144) = Seaweed
  + Happy Joy Plaque. Grow time = 60 + 8 x classic rarity seconds (the classic real times are hours/days). They have
  no TEX/DECO: their art is only in `js/art/classic_tex.js` / `classic_deco.js` (`newIcon` accepts HD_TEX too).
  Next ones these unlock (need one more new item each): Granite Block / Diving Board / Wall Like An Egyptian (Sandstone),
  Jail Door (Iron Bars), Chandelier / Campfire (Fireplace), Air Vent (Air Duct), For Sale / Open Sign (Street Sign),
  Chalkboard (Painting: Yerfdog), Tangram Block (Checker Wallpaper), Mystery Block (Disco Ball).

- `vari` bits per tile (saved and synced with the tile): 0-1 dirt picture variant (`vari & 3`), 4 `WEATHER_OFF`,
  8 `WATER`, 16 `GATE_OPEN`, 32 `ANIM_OFF` (Disco Ball stopped). Placing a block re-rolls the variant; it keeps `WATER` only if the block is walk-through or a gate.
- Gates (`gates.js`): Portcullis and Iron Bars have `gate: true`. `solidAt` makes them solid for the local player unless
  `gatePass(i, name)`: "Open to all" (bit `GATE_OPEN`, set by wrenching the gate: `openGate`, players who can build) or
  `hasAccess(name)` (owner, players with access, or an unlocked world). They slide up into the ceiling (`drawGate`, clipped
  to the tile, `GATE_SPEED`) while a player who may pass (you or anyone online) is within `GATE_REACH` of the tile, and
  drop back when they leave. The animation is drawn per client; `stepGates()` runs at the start of `render()`.
- Death Spikes and Stalactite have `kill: true` (instant death on touching their tile, `die('spikes')`); Cactus still
  `hurt`s like lava.
- Water (classic style): holding the Water Bucket and clicking a tile puts water there (bit `WATER`, uses one bucket; not
  on solid blocks; walk-through blocks keep it). Clicking water with the bucket removes it and gives the bucket back
  (`WATER_KEEP` 90%). In water (`inWater`: the body's middle) you move at 60% speed, sink at most 140 px/s and every jump is
  a swim stroke up (-300), with splashes. Water is drawn see-through over the world and players (`drawWater`, wavy surface
  where the tile above is dry). The Water Bucket block itself still exists for old worlds.

- Names (Oct 2026, to stay clear of other games' coined names; the item ids did NOT change, so saves are fine):
  World Lock -> Gold Lock, Diamond Lock -> Crystal Lock, Black Diamond Lock -> Shadow Lock, Happy Joy Plaque -> Smiley
  Plaque, Magic Bacon Wallpaper -> Wavy Wallpaper, Venus Guytrap -> Snap Plant, Hanging Guytrap -> Hanging Snap Plant,
  Olde Timey Radio -> Old Radio, Big Old Sideways Arrow -> Big Arrow, Das Red Balloon -> Red Balloon, Cyclopean Visor ->
  Red Visor, Dreamstone Block -> Sparkle Block, Cloudstone Block -> Cloud Block, Grimstone -> Mossy Stone, Crappy Sign ->
  Old Sign, Pointy Sign -> Arrow Sign, Arrow Placard -> Arrow Board, Painting: Dink Duck -> Duck Painting (redrawn: white
  duck on a sunset pond), Painting: Yerfdog -> Dog Painting (redrawn: brown puppy with a ball), Super Crate Box -> Crate,
  Mud Glob -> Mud Block, Evil Bricks -> Dark Bricks, Evil Brick Background -> Dark Brick Wall, Art Wall -> Paint Wall,
  Just One Boxing Glove -> Boxing Glove, Gambler's Visor -> Green Visor, Shallot Mustache -> Curly Mustache, Biker Stache
  -> Long Mustache, Smarty Pants -> Rainbow Pants, Sexy Boxers -> Heart Boxers, Stinky Socks -> Yellow Socks, Hot Head ->
  Fire Head, Blonde Bombshell -> Long Blonde Hair, Messy Auburn Tresses -> Messy Red Hair, Hot Pink Highlights -> Pink
  Streak Hair, Unicorn Hair -> Pastel Hair, Super Saiyan Hair -> Golden Spike Hair, Punch Jammer -> Punch Blocker, Snow /
  Sunny Weather Machine -> Snow / Sun Machine, Ice Sculptures -> Ice Star, Viney Block / Wallpaper -> Vine Block /
  Wallpaper, Froghat -> Frog Hat. Rule: new names are short and describe the look; never put another game's name, its coined
  names, its characters or its flavour text in anything the player sees (comments and data notes are fine). The RECIPES
  world tag is `L7:` and includes the item names, so a rename rebuilds its signs.

- LOBBY (`lobby.js`): PLAY always goes to the LOBBY (not the last world), and a kick "out" sends you there too. Built by
  the game like RECIPES, but EMPTY: cleared down to the bedrock (`FLOOR = WH - 6`), the main door on the bedrock in the
  middle of the world (x = WW/2 = 50), and a sign right above the door marking the centre. The owner builds the lobby
  himself (it is locked by the GM, `GM_USERS[0]`). `LOBBY_V` ('LOBBY:3') is saved as the world's `rv`; changing it
  REBUILDS the lobby and wipes whatever was built there, so never bump it once the owner has built it. Always at the top
  of the world list.
- Private world list (worlds.js): each account only sees LOBBY, RECIPES and the worlds IT has been to or made
  (`seenWorlds`, saved in the player save as `seen`: [{ n, o, t }], newest first, at most `SEEN_MAX` 40; `rememberWorld`
  after every successful enter). Other players' worlds never show unless you typed their name and went in. This is only
  what the game shows: the Supabase `worlds` table can still be read by anyone with the anon key (true privacy needs a
  row-level-security policy).
- Menu -> Worlds shows only the worlds you have locked (`myLockedWorlds`; online `Net.refreshOwnWorlds` asks the server
  for worlds whose owner is you).
- Rain Machine (Shop WORLD, 5,000; block 146, walk-through; HD art: a glass dome with a storm cloud, rain and wet grass):
  rainy weather: dark blue-grey sky, the backdrop recoloured by `WEATHER_RAMP.rain`, no sun, and `drawRain` in front of
  the world (260 slanted streaks with depth, splash rings near the bottom of the screen, a light grey veil). Snow wins over
  rain, rain over sun; one punch switches it off/on like the other machines.

- Camera (main.js): eases after the player (x 8/s, y 9/s) but is clamped so the player is never more than `CAM_LAG` (10%)
  of the screen from the aim point; falling or flying fast you stay in view (about 65% down the screen while falling).
- Gravity and jumps are constants in config.js: `GRAVITY` 1700 (was 1550), `JUMP_V` 571 (was 545), `WING_JUMP_V` 524 (was
  500), `MAX_FALL` 950 (was 900): snappier, same jump height (~95 px). Swimming has its own numbers in physics.js.

- Character portrait (`charPortrait(c)`, end of ui.js): Menu -> Profile and the wrench player menu show the character
  exactly as it looks (skin, clothes, hair, hat, wings, aura): drawCharacter is run on a corner of the game canvas
  (saved and put back), copied out, trimmed to the drawing, eyes open, no name tag.
- Account limit: online, register goes through the Edge Function `supabase/functions/signup` (at most `MAX_PER_IP` 3
  accounts per IP address; table `signup_ips` keeps only a SHA-256 of the IP; makes the user with the service role, then
  the game logs in). Needs: schema.sql run again, the function deployed with Verify JWT off, and "Allow new users to
  sign up" turned off in Supabase. If the function isn't deployed (404), `Net.signUp` falls back to the old direct
  sign-up (`signUpDirect`). Offline: `MAX_ACCOUNTS_HERE` 3 accounts per device (auth.js). Steps are in README.

## Ideas the owner may ask for next

- SEASONAL EVENT SETS (owner, Nov 3 2026, "later"): the Golden Rod and Noah's Rod should only come from seasonal sets, one per event (Valentine's, Easter egg, ...). Their recipes are already gone (fish.js retires their seeds); when the owner asks, make the event sets (Shop SETS like `set_fishing` in fish.js, with a schema.sql shop_prices row) and put the rods in them, maybe with event items.

- Paid top-ups (TOP UP tab is ready, SOON): a Philippine provider (PayMongo / Xendit; Stripe doesn't take PH
  businesses): an Edge Function that creates the checkout and a webhook that adds the gold to `wallets`.
- Clothing items from `notInGameYet` (need sprites and more equip slots: shirt, pants, face, hat, back).
- Moving GM checks and purchases to the server so they can't be faked.

- Oct 19 2026 (owner's requests):
  - Weather Machines: only one runs at a time. Switching one on (punch, or placing a new one) switches every other
    machine in the world off (`weatherSolo`, weather.js), so with two machines each click moves the weather to the one
    clicked; a lone machine is on/off per click.
  - Disco Ball: a punch stops its animation (stays on frame 0), the next starts it (`ANIM_OFF` = vari bit 32,
    `ANIM_TOGGLE`/`toggleAnim` in blocks.js, saved and synced with the tile). Newly placed = animating.
  - Placing: holding a block/background/seed and dragging places on every new tile at once, tiles skipped between
    frames too (`placingHand`, `dragPlace` in input.js, called from main.js); holding on one tile still repeats every 0.24 s.
  - Doors (Door, Dungeon Door, House Entrance, Screen Door, Barn Door: `DOOR_IDS`, signs.js; not the main door):
    wrench -> EDIT DOOR, input always starts with "/" then the world name (A-Z 0-9, max 16; `doorInput`). Stored in the
    `signs` map as "/NAME" (saved via `hasTextT`, synced with the `sign` event). Standing in the door and clicking it
    (any hand but the wrench) goes there (`useDoor`); a bubble says "Door to NAME". Breaking a sign/door clears its text.
  - Coins on the floor are smaller: a big coin is `COIN_SCALE` (0.85) of a drop wide (was 1.3).
- Oct 19 2026, second batch:
  - Door with nothing after "/" (or never set) -> this world's main door (`toDoor`). Every door trip first zooms the
    camera into the door and darkens (`doorTrip`, `doorZoomBegin`/`doorZoomEnd` in signs.js, called around `render()` in
    main.js, `DOOR_ZOOM_MS` 650), then fades back in (`DOOR_FADE_MS`). Input and physics pause during the zoom.
  - Rarer blocks are tougher: `rarityHits` (wear.js) adds Common +0, Uncommon +1, Rare +2, Epic +3, Legendary +4 punches
    in `hitsNeeded`; item info shows the total.
  - Snow and rain are pinned to the world (move exactly with the camera; rain splashes kept in world px), so they no
    longer travel with the player.
  - Duck / Dog Painting are walk-through blocks now (147 / 148, `walk: true` -> tex art, solid false); Glass Pane is a
    background (32). `oldT` / `oldBg` on their NEW_ITEMS lines keep the old numbers drawable, and `migrateTiles()`
    (called in `applyWorld`) moves old tiles to the new layer when the other layer of that tile is empty.
    Only Glass Pane moved; Window, Wooden Window, Glass Block and the other glass blocks are still blocks.
  - GM bag: one stack per item. `addItem` for a GM tops up the one stack (never a second), `gmFillBag` merges any
    duplicates and adds new items.
  - Picket Fence has `front: true`: drawn again after the players, so you walk behind it.
  - Hotbar: slot 1 fist/Hand tool and slot 2 wrench are fixed; slots 3-0 are filled by the player only. Click an item in
    the bag (opens its pop-up, `sel`), the slots 3-0 glow (`.hb.target`), click one: `toHotbar` sets `hb` (hotbar index
    2-9) on that stack in `inv`. Stacks with `hb` and the wrench are not shown in the bag (`inBag`) and don't take bag
    slots (`bagCount`); the bag grid packs the rest from the first cell. Bag open + nothing picked + click a filled slot
    3-0 = back to the bag (`fromHotbar`). `takeItem` takes from the held item's hotbar stack first. `hb` is saved with inv.
  - Files here are CRLF; Python edits must keep CRLF (read/write bytes).
- Oct 19 2026, third batch:
  - Door IDs: every placed door (any `DOOR_IDS` kind) gets a number counting up (`numberDoors`: on world load for doors
    without one, in tile order, so the same on every computer; and when a door is placed, sent with the `sign` event).
    The `signs` entry of a door is "#<own id> /<world>#<target id>" (`doorInfo` / `setDoor`; the older "/NAME" still
    parses). Wrench: "EDIT DOOR #n" with two boxes on one row (`.doorrow`): "/" world and a small "#" door-ID box
    (`fixedPrefix` keeps the first character). Standing in a door, a click always uses it (never breaks it). Empty
    world or the same world's name = this world; target ID found = come out of that door (`toDoorId`), else the main
    door. Bubble on every door: "Door #n to ...".
  - Snow and rain are drawn right after the backdrop (behind blocks and players); only the white flash stays on top.
  - Jammer HD art: machine 16x16 and screen 10x10 (square), so the fist / signal bars aren't stretched.
- Sound effects (`sound.js`, loaded after native.js; `Sfx.play(name, vol)`): punch (`startPunch`), break (block,
  background, young tree broken, ripe tree harvested), jump (normal, wing jump; swim stroke quieter), pickup (each drop
  you take). Files `assets/sfx/{punch,break,jump,pickup}.mp3` are the owner's sounds with the silence before/after
  cut off by ffmpeg (silenceremove at -45 dB + 5 ms fade in / 30 ms fade out; originals in `art-source/sfx/`). Web Audio,
  started on the first tap/key; slight random pitch; the same sound never starts twice within 45 ms; falls back to
  `<audio>` if fetch fails. Menu -> Settings -> Sound (`settings.sound`, saved with the player).
- Sound effects (`sound.js`, loaded after native.js; `Sfx.play(name, vol)`): punch (`startPunch`), break (block,
  background, young tree broken, ripe tree harvested), jump (normal, wing jump; swim stroke quieter), pickup (each drop
  you take), door (when a door trip starts, `useDoor`). Files `assets/sfx/{punch,break,jump,pickup,door}.mp3` are the
  owner's sounds with the silence before/after cut off by ffmpeg (silenceremove at -45 dB + 5 ms fade in / 30 ms fade
  out; originals in `art-source/sfx/`). Web Audio, started on the first tap/key; slight random pitch; the same sound never
  starts twice within 45 ms; falls back to `<audio>` if fetch fails. Menu -> Settings -> Sound (`settings.sound`, saved).
- Rain sound: `Sfx.loop('rain', on)` (sound.js) called every frame from render(); fades in/out 0.6 s, stops when the
  rain machine is off/broken, you leave the world, or Sound is off. `assets/sfx/rain.mp3` = owner's 90 s rain, end
  silence cut (89.5 s) and made seamless (last 2 s equal-power cross-faded into the start, 87.5 s, 96 kbps). The audio
  is suspended while the app/tab is hidden.
- Thinner outlines (owner): Bricks' air-facing edge is 1 px (`edgeW` on the BLOCK, `drawEdges(..., w)`); Toilet and
  Wooden Platform 2 px art go through `thinOutline` (blocks.js, `THIN_OUTLINE` colours) before `hdPass`: outline pixels
  whose outward side is empty and inward side is outline are removed, so 2 px outer bands become 1 px.
- Music notes (`music.js`, loaded after shop.js): Piano / Bass / Drum / Bell / Flute Note (blocks 149-153, walk-through,
  1 punch, HD art = rounded chip in the instrument colour with a white note / drum / bell). Shop MUSIC tab: packs of 10
  for 100 gold (`buy` now gives `s.qty` for gold packs too). Playback: `stepMusic()` from render() moves one column
  every `BEAT_MS` (220) across the world's note columns (leftmost to rightmost note, looping); notes in that column
  play if it is on screen (+1 tile). Pitch by row: `noteStep(y)` = (WH-1-y) mod 14 on the major scale (`SCALE`, base
  `BASE_HZ`), letter drawn on each note (`drawMusic`); drum rows cycle kick / snare / hi-hat (K S H). Sounds are Web Audio
  synths (`playNote`, uses `Sfx.ctx()`), chords share loudness (1/sqrt n). Placing a note plays it (`previewNote`).
  Notes pop and glow when they play (`noteFlash`). Respects Settings -> Sound. Our own design; no names/art from other games.
- Music notes grow from seeds too (Balbtopia recipes, farming.json + config.js SPLICE): Piano Note = Note Block + White
  Block, Bass Note = Note Block + Purple Block, Drum Note = Note Block + Barrel, Bell Note = Note Block + Golden Block,
  Flute Note = Note Block + Green Block (trees 300 s, Bell 420 s; seeds/trees set in music.js). Notes have `easy: true`
  on the BLOCK, so `rarityHits` adds nothing: always 1 punch.
- Sounds: a swing with a tool (`heldTool(hand)`) plays 'break' instead of 'punch'; placing a block, background, seed
  (plant) or splice plays 'pickup' (music notes play their own note instead).
- Oct 20 2026: the placed music notes were REPLACED by the Piano + song maker (owner's design, to stay clear of
  other games' sheet music). `music.js` now: Piano (block 154, walk-through, 4 hits, HD upright-piano art; Piano = Note
  Block + White Block, tree 360 s; not in the Shop). Stand on it and click (`usePiano`, from `act` after `useDoor`) ->
  SONG MAKER window (`#songwin`, built in JS): name box, note list (28 chips: C4-C6 every semitone + KICK/SNARE/HAT;
  each chip is the Note Block icon with a colour stripe per letter, darker for sharps: `notePic`), PLAY/STOP, tempo
  60-200 bpm, a 6 x 32 grid (`SONG_ROWS` x `SONG_COLS`, one column = an eighth note, beat lines every 4), and NEW SONG /
  LIST SONGS (load / delete) / SAVE SONG. Pick a chip, click empty squares (unlimited); click a note = hear it;
  double-click a note that was already there = remove (`tapCell`). Save: into the player's songs (`mySongs`, player
  save `songs`, max 30, same name replaces) and, if `canEdit(true)`, onto this Piano (`pianoSongs`, world save `songs`,
  realtime `song` event, `Net.sendSong`). A song = { n, bpm, g: [[col, row, note]] } (`cleanSong` checks it). In the
  world the nearest on-screen Piano with a song loops it (`stepMusic` from render(); length = last note rounded up to 4
  columns), with little floating notes; paused while the song maker is open. Synth `playPiano(n, vol)`.
  Old note blocks 149-153 stay drawable (old chip art) but are `retired` (not sold, no recipes, not in the GM bag, silent).
- Oct 20 2026 (later): Piano art is now the School Desk's shape turned into a piano (same legs / foot bar / box under
  the top, black lacquer, keyboard on the top, music sheet where the book was, gold note where the apple was); the
  upright piano art is gone. Note chips (`notePic`) are real notation: music paper with a treble staff, the note at its
  staff position (1.5 px per step, C4 ledger below, A5/C6 ledgers above), stem up below B4 and down from it, a sharp
  sign for sharps; drums: kick (F4) and snare (C5) heads, hi-hat x head (G5). Shop MUSIC tab: Piano 3,000 gold, pack of
  5 for 12,500 (prices picked by Claude). The Note Block icon is no longer used for the chips.
- Song maker: separate PLAY (restarts from the start) and STOP buttons. LIST SONGS shows built-in examples first
  (`EXAMPLE_SONGS`, load only): "Sky Groove", an ORIGINAL funky D minor riff (140 bpm, Dm F C G). Never add copies of
  real songs' melodies (the owner asked for a Bruno Mars chorus; it was declined as copying the melody).
- Item search (Oct 20 2026): `itemPicker(box, ids, { count, onPick, selected, hint })` in social.js = search box +
  grid of item pictures with amounts, filtering by name as you type. Used by `pickItem` (trades, gifts) and the
  Vending Machine's "Put in" (the old <select> is gone; a hidden `#vItem` keeps the picked id). The bag has a search
  box too (`#bagQ`, all players incl. GM): only matching stacks show, packed; cleared when the bag closes.
  `closeDialog` blurs any focused box inside the pop-up so the game's keys work again.
- GM bag: Piano and Piano Seed are there (end of BLOCKS / SEEDS); the bag search finds them fastest.
- Bag robustness (owner saw a blank bag with no count / Wearing boxes when searching "piano"): `cleanInv()` (ui.js)
  drops stacks whose item the game doesn't know (or null / qty <= 0) and unknown worn items; it runs at the start of
  `gmFillBag`, `renderBars` and `renderInv`. `renderInv` wraps `renderInvNow` in try/catch and shows "Bag error: ..."
  in the bag instead of going blank. Bag search ignores the GM tab (searches everything). Player load skips null stacks.
- Real cause of the blank bag (owner's console): the GM bag still had the retired note blocks from the earlier build;
  they have no DECO/NEW_ITEMS entry, so `newIcon` returned null and `iconCanvas` fell through to `drawImage(IMG[undefined])`
  and threw. Fixed: `newIcon` also uses `HD_DECO[id]`; `iconCanvas`'s last fallback draws a "?" box instead of throwing;
  `gmFillBag` removes `retired` items from the GM bag. Test with OLD inventories, not only fresh accounts.
- `errors.js` (loaded FIRST in index.html): `GAME_BUILD` (bump it on every delivery; shown in Menu -> Settings ->
  Version and in the console) and a red box at the bottom of the screen listing script errors and game files that
  failed to load ("Missing file: js/gameplay/music.js"); tap to close. A missing music.js breaks the bag and pop-ups (render.js
  calls stepMusic every frame), which matches what the owner saw: always replace the WHOLE www folder.
- Oct 20 2026 (later 2): Song maker notes completed (47): note numbers are permanent (saved in songs): 0-24 piano
  C4-C6, 25-27 kick/snare/hi-hat, 28-39 piano C3-B3, 40-46 low/mid/high tom, clap, open hi-hat, ride, crash (`DRUMS`,
  `noteSemi`). The note list shows `NOTE_GROUPS`: PIANO (C3 -> C6) then DRUMS (kick, toms, snare, clap, hats, ride,
  crash), each sorted low to high, with a `.ngroup` label. C3-B3 chips use a bass staff (bluer paper, small bass clef).
- Oct 20 2026 (later 3): Song maker: one row = PLAY, STOP, tempo, NEW SONG, LIST SONGS, SAVE SONG (`.songbtns` in
  `.songbar`); the hint text is gone. LIST SONGS is a pop-up (`openSongList`, the normal `dialog()`; Load closes it,
  Delete asks then reopens the list). Playback is `preview` = { song, col, timer }, separate from the window: a song
  started with PLAY keeps playing after X, until STOP or leaving the world; reopening a Piano shows that song with its
  playhead. World Pianos (`stepMusic`) are silent while `preview` plays. The Piano has NO recipe any more (removed
  from farming.json and the SPLICE fallback): Shop MUSIC only. `piano_seed` is `retired` (old seeds/trees still work).
  With no recipe it has no rarity, so breaking it always drops the Piano itself, no seed, no gold (like the Vending
  Machine).
- Oct 20 2026 (later 4): bigger song grid: `SONG_ROWS` 12 x `SONG_COLS` 256 (32 bars of eighths), at most
  `SONG_NOTES_MAX` (1500) notes per song (`cleanSong` cuts the rest). Old 6 x 32 songs still load. The grid scrolls
  both ways (`.songgrid` overflow auto, sticky column numbers; bar starts every 8 columns are `.sbar`, never `.bar`,
  which is a global class). For speed `renderSong` builds the grid only on open / load / new; picking a note
  (`pickNote`) and tapping a square (`tapCell` -> `paintCell`, one delegated click handler on `#songGrid`) only
  change what they touch.
- Oct 23 2026 (song maker, owner): notes 47-58 piano C2-B2, 59-70 piano C#6-C7, 71-112 VIOLIN G3-C7 (`VLN0`,
  `NOTE_COUNT` 113; `noteSemi`, `pianoN(semi)`, `violinN(semi)`, `isViolin`, `noteTitle`). `NOTE_GROUPS` = PIANO (C2-C7),
  VIOLIN, DRUMS. Note pictures: violin = rose paper; C2-B2 drawn an octave up with an "8" bottom left, C#6-C7 an
  octave down with an "8" top right (8vb / 8va). Sounds: `playViolin` (2 detuned saws, lowpass, body peak, bowed
  attack, late vibrato); low piano notes add a filtered sawtooth so phones can hear them; `playPiano` resumes a
  suspended AudioContext and plays the note instead of dropping it. Header: shorter name box + SORT button
  (`#songSort`, class `x`, same size as X): `songSorted` (localStorage `balb_songSort`) shows each instrument's notes
  by letter (`byLetter`: C2..C7, C#2.., with a `.nletter` box in the letter's `NOTE_TINT` colour); drums never sort.
  LIST SONGS rows use icon buttons (`songRow`, `SONG_ICON`: play/stop (listen only, never switches the Piano), load,
  delete) and a top `.cur` row with a SAVE icon (`saveSong(true)`, same as SAVE SONG). Players who can't build here
  now get `openSongMaker(i, true)` = `.songwin.view`: name (read-only), PLAY (turns into STOP while playing), LOAD (the
  list pop-up, titled LOAD SONG), SAVE (into their own songs); no notes, grid, tempo, NEW or SORT; never touches the
  Piano (`pianoSwitch` / saving to the Piano skip `songWin.view`).
- Oct 23 2026 (owner, later): the world's song list. Players who can't build here see, in the Piano's view
  (`#songOwn` under PLAY / LOAD / SAVE, and at the top of the LOAD pop-up), the songs the world's OWNER saved:
  `ownerSongs` = { o, s } saved in the world as `osongs` (worlds.js worldData / applyWorld; capped at
  `OWNER_SONG_NOTES` 6000 notes), sent live as the `song` event with i -1 and `ol` (`Net.sendSongList`; older games
  ignore i -1). Locked world: the owner's game shares it from `stepMusic` whenever `mySongsV` changed (save, delete,
  player load) or on entering; no Gold Lock: whoever last saved / PLAYed a song on a Piano there (`shareMySongs(true)`).
  Each owner song row: play (listen), load (into the view), save (copy into your songs, `keepSong`). No server change
  (editors save every key; visitors can't change osongs).
- Oct 23 2026 (owner, later): Red / Blue Locks COMBINE. A lock of yours placed inside your own area (no longer
  refused) or touching it (4 sides, any mode: full / air / air only / shrink) joins that area: `m` = the group's first
  lock tile, settings copied from it, its tiles claimed OUTWARD through the group (`alockClaim(i0, size, mode, self,
  pass)`: `pass` = tiles spread through but not taken; `self` may be a Set). `alockGroup`, `alockGid`,
  `alockGroupSize`, `alockGroupTiles(group, mode)` (first lock as usual, then each joined one beyond the tiles taken so
  far). Window count, Save, Shrink block and `alockShrinkKinds` work on the whole group; one border round the group
  (`drawALockAreas`). Breaking the first lock makes the next one first; others keep their tiles. The area tint is GONE
  (owner: no blue / red colour inside the "_ _ _" any more), only the dashed border shows. `m` passes the server as an
  extra key. GAME_BUILD '2026-10-23 n'.
- Oct 23 2026 (owner, later 2): locks combine ONLY when the area has reached its limit: `alockFull(i)` = the group
  can't take one more tile (`alockGroupTiles` with its own mode gives no more than it has: every lock at its size, or
  closed in: Air only room, Shrink block's blocks, Ignore empty air's blocks). Not full: placing inside your own area
  is refused ("it can still grow"), a lock beside it starts its own area as before. GAME_BUILD '2026-10-23 o'.
- Oct 23 2026 (owner, later 3): REVERTED the "only when full" rule: a lock of yours inside / touching your area ALWAYS
  combines (`alockFull` removed). Shared room: the join keeps the old area as it is and the new lock claims its size
  PLUS the room the group's locks have left (`alockSpare`: each lock up to its own size); tiles past its own size are
  counted on the locks that had room (`alockGive`), so no lock's `t` ever exceeds `ALOCK_SIZE` (cleanALock still cuts
  there). `alockGroupTiles` (Save / Shrink) does the same after its normal pass. GAME_BUILD '2026-10-23 p'.
- Bag on phones held sideways (Oct 23 2026, owner: move it right, toward the middle): `--bagw` and `left` =
  max(14px, min(centred, 100vw - bagw - 340px)), so it sits as near the middle as it can without covering the gold /
  SHOP / CHAT / menu bar top right.
- Song grid shows only 5 rows at once (owner: smaller on phones); `.songgrid` max-height = 14 + 5 x 32 + 9 (scrollbar),
  no top padding, the sticky numbers' box-shadow covers the 2 px gaps so squares don't show through when scrolled.
- Fireplace sound: `assets/sfx/fireplace.mp3` = owner's bonfire (art-source/sfx/bonfire-original.mp3, 35.8 s) made
  seamless like the rain (last 2.2 s cross-faded into the start, 33.9 s, mono 96 kbps). `Sfx.loop('fireplace', inWorld,
  fireplaceVol())` every frame from render(); `loop(n, on, vol)` now takes a loudness 0..1 and glides to it
  (`setTargetAtTime` 0.12 s). `fireplaceVol` (end of render.js): nearest Fireplace (block 138) by tile centre to the
  player's centre, 1 on it, straight down to 0 at `FIRE_HEAR` (5) tiles; only tiles within 5 are checked.
- Security (Oct 20 2026; schema.sql SECURITY section, README "Security"; tested in PGlite with a mocked auth/realtime,
  and in two browser tabs with a mock Supabase): `usernames` (filled by a trigger on auth.users from the e-mail at
  sign-up; user_metadata can be changed by players, so never trust it), `my_name()`, `gms` + `is_gm()`, `bans`,
  `whoami()` (game calls it in `signInOnline` via `Net.whoami`: sets `Net.me.name`, `Net.gm`, `Net.secure`; banned
  -> sign out with the reason). `isGM()` uses `Net.gm` when `Net.secure`, else `GM_USERS` (offline / old server).
  Worlds: no direct insert/update; `save_world(p_name, p_data)`: editors (`world_can_edit`: unowned, owner, GM, open,
  access list) save all; only owner/GM change owner or lock (a new world can only be locked for yourself); visitors
  only change `drops` and paid-for `vends` (`vend_ok`: same id/price/per, stock down, earnings up by the cost).
  `Net.saveWorld` uses the RPC when `Net.secure`. Kicks: `kick_player` -> id broadcast as `{ kid }` -> receivers
  `claim_kick`; kicks without an id are ignored when secure (`onKickMsg`); `Net.sendKick` is async and returns an error.
  Mail: trigger sets from_id/from_name/to_name, 5/min and 100/day. Player saves: trigger forces `username`, refuses
  banned, logs gold +100,000 / items +3,000 in one save to `cheat_log` (GMs can read). Realtime: all channels
  `private: true` (`chOpts`); `world:NAME` everyone, `build:NAME:LOCKV` (tiles, sign, song, show, clear, sync,
  builders' vend) only senders allowed by `can_send_build` (right lock version + may build), `lobby`. Policies on
  realtime.messages; the owner must turn OFF "Allow public access". Realtime checks send rights only on join, so
  `worlds.lockv` goes up whenever owner or lock changes (`save_world` returns { r, v }); the saver sends `lockv` on the
  OLD topic, receivers re-read lockv from the server (`checkLockV`, never trusting the message) and `joinBuild` the new
  topic; also checked every 15 s in `N.tick`. `channel(topic)` in realtime-js returns a still-leaving channel with the
  same topic, so always `await dropChannel(old)` before making a new one (joinWorld -> openWorld, joinBuild). Only
  builders answer `sync_req`. Visitor vend events on world: are taken only if `vendSaleOk` (vend.js; machines have a
  collect counter `c`, so a stale copy can't restore collected earnings). `Net.whoami` only falls back to the old
  way when the function is missing (PGRST202/42883); other errors retry, then block the login. Private channels refused before joining (no realtime rules) fall back to
  public ones (`privRT` false). schema.sql must NOT alter realtime.messages (Supabase owns it: "must be owner"); it
  only adds the two policies, inside an exception block so the rest of the file still runs if that is refused. Visitors' drops: at most 400.
  Mail receivers can only update `read`. Accounts whose e-mail isn't username@players.balbtopia.app get no name. NOT secured (needs a server-run game): gold/items/drops come from the client; GM Shop/bag extras;
  names in chat/position messages are self-reported. LOBBY/RECIPES: a non-GM can't create them locked to the GM
  (owner would be null), so they must already exist on the server (they do).
- Oct 20 2026 (owner): no access = no touching. Every functional block already checked `canEdit`/`hasAccess` (signs,
  doors' destinations, display, mannequin, gates, water, splice/plant/harvest, punching incl. weather / disco
  toggles); the Piano didn't: `usePiano` now refuses players who can't build (they still hear its song). Still
  open to visitors on purpose: walking through doors, buying from Vending Machines, sitting/sleeping, checkpoints,
  reading signs, picking up drops (60 s rule).
- Pull (player wrench menu `#pmPull`, owner of a locked world, Net.secure): `Net.sendKick(id, 'pull', P.x, P.y)` ->
  `kick_player(world, to, 'pull', x, y)` (world_kicks has px/py; kind 'pull'; not for '*') -> receiver `claim_kick`
  -> `Net.onKick` (lock.js) moves the player there (verified pulls only).
- World Keys (`keys.js`, loaded before main.js): owner wrenches the lock -> GET THE KEY (`get_world_key`, one per
  world) -> item `wkey_NAME` (made on the fly by `ensureKey`: ITEMS entry `kind: 'key', key: true`, gold key
  `keyIcon`). Tradable/giftable only when Net.secure (`tradable`); the giver's game calls `give_world_key` when a
  trade (`tryFinishTrade`) or gift (`gift_ok`) goes through. Holder wrenches that world's lock -> USE THE KEY
  (`use_world_key`: becomes owner, access cleared, lockv+1; the owner's own key = PUT THE KEY BACK). The server's
  `world_keys` is the truth: `syncKeys()` after login matches the bag to `my_world_keys()`. A key dies when the owner
  changes another way (save_world deletes it). Keys can't be dropped, trashed, sold, displayed or added to the GM
  bag. After a key is used the new owner calls `Net.lockChanged` (sends `lockv` on world:, rejoins build:); others
  `checkLockV` (now also reads owner + lock and applies them when lockv changed). A save that comes back as
  'visitor' with a new lockv also triggers `checkLockV` (never just takes the version).
- Player wrench menu (Oct 20 2026, owner): Email and Gift buttons removed (Email stays in Menu -> Email; incoming gifts
  from older game versions are still received, and a key in such a gift still moves on the server).
- Economy (Oct 20 2026, owner chose: gold + Shop-only items on the server, over-limit = LOG, never refuse a save;
  schema.sql ECONOMY, README "Gold at Shop sa server", `economy.js` `Wallet`; reviewed, 112 PGlite tests):
  `wallets` (gold, held, leaky-bucket `earned_hour`/`hour_start`) are the truth. Made ONCE by schema.sql from the
  existing saves (grandfathered gold + Shop-only items, big ones logged), and empty (0) for every new name
  (`balbtopia_new_wallet` trigger on usernames); `my_wallet()` never reads a save (a fake save before the wallet
  existed would have minted gold). Player save trigger forces `data.gold` = wallet. `earn_gold` (picked-up coins,
  batched by `Wallet.earn` -> `flush` every 1.5 s, also on pagehide): 10,000 per rolling hour, the rest -> `held`
  (logged once an hour; a GM releases it by SQL). `shop_buy(item, qty)` uses `shop_prices` (seeded from the game's
  SHOP list; rows no longer in it are deleted): CHANGE BOTH when the Shop changes. `buy()` in shop.js checks bag
  room (`roomFor`) first, then pays on the server, then gives the item. Trades: gold is settled by `trade_gold(with,
  give, get)` from BOTH clients (second matching call moves both in one transaction; lobby `gold_done` tells the
  other side to `Wallet.load`); `give_gold` was dropped. Shop-only (`shop_prices.tracked`: no recipe, not a lock)
  items: `owned_items` counts; `give_item` (giver, in trades) moves only what the giver really owned; a save with more
  than owned is logged once a day per item. Vending Machines: `vend_track(world, old, new)` from save_world: tracked
  stock going in must come out of the saver's own count (into `vend_backed`, per world+tile; extra = logged, backs
  nothing), stock going out (sale or take-out) credits the saver from the backing; changing a machine's item forfeits
  its backing. Internal helpers (`add_owned`, `vend_track`) are revoked from anon/authenticated. Offline / old server
  (`Wallet.on()` false): the old client-side gold. Known false positives in the log: Shop items picked up from drops
  or taken from someone's Display Box / Mannequin.
- TOP UP (Oct 20 2026, owner): Shop tab `topup` (pushed in economy.js, so it is last), gold packs `TOPUP`: P50 = 5,200,
  P100 = 10,400, P200 = 20,800 (owner's), P500 = 52,000, P1,000 = 104,000 (same 104 gold a peso). Paying is NOT open:
  Stripe doesn't accept Philippine businesses (checked Oct 2026: not on stripe.com/global), so a local provider
  (PayMongo / Xendit) is the way later; owner chose "coming soon" for now, cards say SOON. Not enough gold in
  `buy()` (client check, or the server's 'Not enough gold') -> `goTopUp(s)`: toast with the missing amount, Shop
  switches to TOP UP, the smallest pack that covers it gets `.best` + an ENOUGH badge, and `.tneed` ("You need N more
  gold") sits ABOVE `#shopList` (inside the grid it would take a whole card row). `renderShop` is wrapped in
  economy.js. When payments come: server-side credit (a webhook adding to `wallets`), never the client.
- Wrench badges (Oct 20 2026, owner): a blank sign and a door without a destination show NO bubble any more
  (`drawSignBubble`); instead blocks still to be set up get a small bobbing wrench in their top-right corner
  (`needsSetup` / `drawSetupBadges` in signs.js, called from render() before the bubbles): blank sign, door with no
  destination (not the main door), empty Display Box, Mannequin with nothing on, and an empty Vending Machine (owner
  only). Only players who `canEdit(true)` see them.
- Mannequin quick dressing (Oct 20 2026, owner): hold a wearable or a tool (picked on the hotbar, `hand` = its id)
  and click a Mannequin: `useMannequin` (display.js, called from `act` after `usePiano`) puts it on (tools into the
  Mannequin's `hand`; from the Hand slot `equipped.hand` or a bag/hotbar stack), whatever was in that slot comes back
  to the bag (undone if there's no room); clicking with the fist takes everything off into the bag (as much as fits).
  Players with access only (`hasAccess`), like the wrench menu. Mannequins now use `EQ_SLOTS` (wear slots + hand):
  `setMann` keeps an item when `slotOf(id) === slot`; `drawMannequinAt` draws a held tool with `drawHeldTool`, the arm
  cut out of the Mannequin's own body (`armParts` key 'mannarm_' + shirt|pants|feet). The wrench menu lists Hand too.
- Smoke (Oct 20 2026, owner: more detailed): puffs are pixel-art clouds (`puffSprite(look, shade, size, thin)` in
  render.js, cached): 1 big + 3 small lobes per look (`PUFF_LOOKS` 4, seeded), lit from the top left in 5 tones
  (edge, dark, mid, light, shine from `SMOKE[shade]`) with a light Bayer dither, dark rim along the bottom/right; size in
  steps of 2 game px (crisp at 1 game px = 1 picture px); after 55% of its life a puff thins with dither holes (3
  levels), then fades. Each puff gets `v` (look) and `f` (mirrored) in `smoke()`. Dressing a Mannequin has no effect.
- Balb Coins + Genie Teapot (Oct 20 2026, owner): second money `P.bc` (server `wallets.bc`; `my_wallet` / `earn_gold` /
  `shop_buy` / `trade_gold` return `bc`; the player-save trigger forces `data.bc` = wallet like gold). SHOP entries
  with `bc` cost Balb Coins (`costOf` / `shortOf` in shop.js; `shop_prices.bc` > 0 -> `shop_buy` takes coins, gold 0
  in that row); rare wear + Diamond / Black Diamond Pickaxe are BC, Golden Pickaxe 50,000 gold. The coin is drawn by
  `balbCoin()` (economy.js, 64 px, cached once the head sprite is loaded): emerald rim/groove/field + the head of
  `skin_honey_open` (rows 0-124) recoloured by luminance as a relief; shown in `#bcBox` (top bar, beside gold),
  `#shopBCIcon`, `.bcc` price canvases (`paintCoins`). TOP UP has a GOLD / BALB COINS switch (`.tswitch`,
  `topupBC`), BC packs `TOPUP_BC` P25 a coin; `goTopUp` is currency-aware (badge ENOUGH, or BEST if no pack covers
  it). Genie Teapot = block 155 (`quests.js`, after economy.js; walk-through deco, HD_DECO art, Shop WORLD 1,000
  gold, tracked). Wrench it (`act` wrench branch -> `openTeapot`, needs `canEdit()`): description + today's quest
  from `QUEST_POOL` (harvest / break / plant counts via `questTick` hooks in `punchTree` ripe branch, `act` block
  break, `plant()`; or `give`: SEND takes the items, then CLAIM). Quest = hash(day + name); day = server's
  `quest_today().day` online (Asia/Manila), else `manilaDay()`. Progress saved as player `quest` {day, n, sent,
  done} (wrapped playerData / applyPlayer). CLAIM online -> `claim_daily_quest(p_day)` (+1 bc, once per Manila day
  via `wallets.quest_day`; wrong day / already -> error), offline local +1. Counting is client-side (only 1 BC/day
  at stake). 124 PGlite tests.
- Balb Coin reward animation (owner): CLAIM closes the pop-up and `bcReward(n, shown)` (quests.js) pushes a flyer
  (social.js `flyers` now take optional pic / label / col / spark / size / land) from the teapot tile to the player:
  the 64 px coin, "+1 Balb Coin" in green, green sparkles on landing; the counter shows the old amount until then,
  then `updateGold()` + `bcPop()` (coinpop on `#bcBox`), pickup sound, toast.
- Oct 21 2026 (owner):
  - Floating drops in a locked world: no see-through and no timer ring any more (every drop looks the same);
    `DROP_LOCK_MS` is 15 s (was 60 s). Walking into one you can't take yet still toasts the seconds left (`dropHint`).
  - Jammers switch on/off: one punch = off, the next = on (`toggleJam`, bit `JAM_OFF` = 64 of `vari`, saved/synced;
    a newly placed one is on). `jammed(t)` only counts jammers that are on, so an off Punch Blocker lets punches
    through and an off Signal Jammer lets the world show in lists (`jamInfo` in the world save). `hits` 8 (was 4), like
    the Weather Machines. Art: on = 4 frames (`JAM_FRAMES`, 220 ms: light blinks, signal waves spread and bars fill /
    fist shakes, slash pulses); off = frame `JAM_OFF_FRAME` (4): dark grey box, light out, black screen, still
    (picked in drawDeco from the tile bit).
  - Genie Teapot: the purple smoke moves (`NEW_ANIM.genie_teapot` = 8 frames of 140 ms; puffs travel along `MAG_PATH`
    from the spout and curl up, sparkles twinkle). Holding the wrench shows the bobbing wrench badge on every teapot
    (`drawSetupBadges`, players who `canEdit(true)`), like the other wrench blocks.
  - Reach: `REACH` 2 (was 3): punching, breaking, placing blocks / backgrounds / seeds reach 3 tiles counting the
    tile you stand in (+1 with Red Visor / Laser Eyes, as before).
  - Wrench on blocks with a pop-up (`wrenchBlock` in actions.js: Gold Lock, sign, door except the main door, Vending
    Machine, Display Box, Mannequin, Portcullis / Iron Bars, Genie Teapot) only works within `WRENCH_REACH` (2) of
    your tile (`inWrenchReach`); further away nothing opens (toast "Move closer..."). Badges (`drawSetupBadges`,
    signs.js) now show on EVERY such block in that square while you hold the wrench, filled or not (Gold Lock: wrench
    in the middle, the old all-locks drawing in render.js is gone; Locks + Vending Machines for everyone, the rest
    for players who `canEdit`). The cursor square is red outside the reach. `needsSetup` is no longer used for badges.
  - Wrench badges are now drawn in the MIDDLE of the tile (dark see-through square + pulsing wrench, the Gold Lock
    look) for every block, not in the top-right corner: players tapped the corner badge instead of the block.
  - No shade on backgrounds any more: render.js used to darken a background tile's top (block above) and left / right
    edges (block beside it) with rgba(8,4,2,.32). Removed; walls look the same next to blocks. (That was the only
    such shadow; checked render.js, blocks.js, art/.)
  - Rain: no splash rings; streaks fall on past the bottom of the screen and come back in at the top (`drawRain`).
  - Portcullis sound: `assets/sfx/portcullis.mp3` = owner's file (art-source/sfx/portcullis-original.mp3, 2.04 s) with
    the silence cut (-45 dB, 5 ms fade in / 30 ms fade out, mono 128 kbps, 0.94 s). `Sfx.play('portcullis')` in
    `gateAmount` (gates.js) when a shut gate (Portcullis or Iron Bars) on screen starts to open; VOL 0.7.
  - Wrench badges: just the wrench (no dark box), pulsing + bobbing in the middle of the tile, drawn BEFORE drops and
    players (render.js, where the old Gold Lock wrench was), so it is behind the character.
  - Daily quests harder, by rarity (`questPool`, quests.js): 3 general ones (harvest 12 trees, break 150 blocks,
    plant 20 seeds) + for every growable block (`kind: 'block'` with a `<id>_seed`) of rarity 1..`QUEST_MAX_R` (20):
    harvest 16/sqrt(r) (min 2), plant 24/sqrt(r) (min 3), break 120/sqrt(r) (min 10), send 200/r^0.7 (min 5), send
    30/sqrt(r) seeds (min 2). Sorted by id so every device has the same list; the pop-up label shows the tier
    ("TODAY'S QUEST · UNCOMMON"). The day's pick changed for everyone when this went in.
  - Balb Coin prices up (shop.js SHOP + schema.sql shop_prices, re-run schema.sql): Golden Pickaxe is BC now (10; was
    50,000 gold), Diamond 25, Black Diamond 60; auras Golden / Red / White 30, Diamond 36, Dark Diamond 45; wings Tiny
    Angel 8, Angel 15, Seraph 18, Leaf 18, Demon 21, Fairy 24, Shadow 27, Crystal 30, Dragon 33, Golden 36, Phoenix 36,
    Celestial 42, Galaxy 48 (about x1.5, prices picked by Claude). Golden Spike Hair unchanged (16).
  - Then doubled (owner, same day): Golden Pickaxe 20, Diamond 50, Black Diamond 120; auras Golden / Red / White 60,
    Diamond 72, Dark Diamond 90; wings Tiny Angel 16, Angel 30, Seraph 36, Leaf 36, Demon 42, Fairy 48, Shadow 54,
    Crystal 60, Dragon 66, Golden 72, Phoenix 72, Celestial 84, Galaxy 96. schema.sql matches; re-run it.
  - Wings (owner: at least 100, except Golden Wings which stays 72): Tiny Angel 100, Angel 110, Seraph 120, Leaf 120,
    Demon 130, Fairy 140, Shadow 150, Crystal 160, Dragon 170, Phoenix 180, Celestial 200, Galaxy 220. schema.sql matches.
  - CORRECTION (owner meant): pickaxes and auras at least 100, wings the cheap ones, Golden + Phoenix Wings the
    dear wings. Now: Golden Pickaxe 100, Diamond 150, Black Diamond 250; Golden / Red / White Aura 120, Diamond 150,
    Dark Diamond 200; wings back to 16-96 (Tiny Angel 16, Angel 30, Seraph 36, Leaf 36, Demon 42, Fairy 48, Shadow 54,
    Crystal 60, Dragon 66, Celestial 84, Galaxy 96) except Golden Wings 120 and Phoenix Wings 150. schema.sql matches.
- Oct 22 2026 (owner):
  - Display Box works like the Vending Machine: hold any item (block, seed, clothes, a tool from the Hand slot) and click
    the box (`useDisplay`, display.js, called from `act` after `useVend`; players with access, within `WRENCH_REACH`):
    an empty box takes one at once. A box that already shows something takes nothing else (toast: wrench it and take it
    out first; same item = "already on display"). Wrench on an empty box only shows that hint (the item list is gone);
    wrench on a full box = Take out, as before.
  - Furniture (`furniture.js`, loaded after bushes.js): Wooden Chair has new 1 px art, slanted (side view, a little from
    above, back leaning back); Couch (block 160, walk-through, seat `SEATS.couch` 10) in the same look, couches side by
    side that face the same way join into one long couch (arms only at the ends, one cushion per tile). Chair and Couch
    face the way the player faces when placing them: bit `FACE_LEFT` (128) of `vari` (set in `act`, actions.js; art is
    drawn facing right and mirrored). Sitting turns you the way the seat faces (rest.js `drawResting`). Foliage (block
    161, walk-through, `front: true`): a bunch of pointed leaves drawn in front of players (you hide in it), sways in
    2 frames, every other tile mirrored. Art is painted by `furnCanvas` (polygons + automatic outline that skips joined
    sides). Recipes (Balbtopia): Couch = Wooden Chair + Red Block, Foliage = Grass + Vine Block (farming.json + SPLICE).
  - Bigger hairs: `strip.grow` (x factor; `growY` for y, default the same) scales a strip hair round (`ax`, `ay`) body px;
    `ax` defaults to the hair's right edge (the face side stays put, the hair grows over the back of the head), `ay` to
    `HAIR_GROW_Y` (80, about the eyes). The five bang hairs (moved 12 px right earlier, which showed the back of the
    head) all use `HAIR_GROW` 1.15: Long Black, Long Blonde, Messy Red (ponytail), Black Bob, Pink Streak Hair (owner
    picked 1.15 for the pink one too, over a bigger 1.26 that hid the ear). Their name-tag `top`s were raised to match.
  - Couch art redrawn (owner: like a professional artist): red velvet in 6 tones (`COUCH_COL`), tufted back cushion
    with 2 dimpled buttons per tile, plump seat cushion with a shine on its front edge, piping, rolled arms (scroll line,
    shine), the right arm's side panel, shadow where the seat meets the back and arms, tapered walnut feet.
  - Bookcase is a platform now (`BLOCK.plat`, set in furniture.js): stand on it from above, jump up through it, plant
    seeds on top (`canPlant` accepts plat), like Wooden Platform / Staircase. You still walk past it.
  - Foliage redrawn to the owner's reference: a SQUARE bush (no outline), deep-green inside filled first, then ~230
    leaf chunks of 2-3 px in 8 greens (+ a few olive), lighter towards the top, then ~170 small see-through gaps (1-2 px,
    never touching, the leaf above each gap darkened) so a player inside shows through; ragged darker edge on open
    sides only, joined sides run to the edge (`paintFoliage(m, v)`, seeded so every device draws the same; 4 patterns
    by tile x/y parity).
  - Sitting colour: the sitting picture (`sit.png`) is a warmer orange skin than the standing frames, so sitting looked
    like a different colour. `sitBody` now scales its skin pixels so their most common colour equals the standing
    face's most common colour (`commonColor` / `faceColor`, rest.js), for every skin incl. porcelain.

- Oct 22 2026 (owner, later):
  - Couch / chair sitting: you face the way the seat faces (right-facing couch = the one with the cushion shine on the
    left = sitters look right; left-facing = mirrored = sitters look left). Already true in drawing; now `updateRest`
    also sets `P.face` to the seat's way when you sit down, so you keep facing that way when you get up.
  - Steel platforms (`steel.js`, loaded after furniture.js): Steel Beam (block 162, riveted I-beam) and Steel Bridge
    (block 163, truss bridge: deck on top, one V of braces per tile so a row makes a W, bottom chord, end posts only on
    open ends). `plat: true` like the Wooden Platform (stand on top, jump up through, plant seeds on top); pieces of the
    same kind side by side join. Recipes (Balbtopia): Steel Beam = Wooden Platform + Steel Block (tree 300 s),
    Steel Bridge = Steel Beam + Iron Bars (420 s); farming.json (splices + trees) and SPLICE. Now 202 splices.
  - Set (outfit pack) wear is out of the recipes for good: `loadFarming` skips a splice whose result's seed is
    `retired`, sets.js deletes set pieces from SPLICE and strips "X = A + B" from their descriptions (Red Hair still
    had it). RECIPES world tag bumped to `L8:` so old RECIPES worlds rebuild.
  - Shop tabs are a 4-column grid (`#shopTabs`), so the 8 tabs sit in 2 rows.
  - Bag search (`#bagQ`) is hidden on phones (`.touch` or `pointer: coarse`); the search in trades / gifts / Vending
    Machine stays.
  - Walk style setting removed (Menu -> Settings and the V key): everyone walks with strides (`walkStyle` is always
    'stride', saved `walkStyle` is ignored, other players are drawn with strides even if an old build sends 'step').
  - GAME_BUILD '2026-10-22 d'.

- Oct 22 2026 (owner, later 2): finer art, "more professional, bigger pixels" = 64 x 64 pictures per tile.
  - `art64.js` (loaded after furniture.js, before steel.js): painter `pix64Canvas(N, paint)` (px, rect, poly, ell, disc,
    tline thick line with u across it, fill, outline with joins) and `ramp` (clean colour bands, no dither: the noisy
    dithered version looked grainy). NOTE wear.js already has a global `artCanvas`: don't reuse that name.
  - Couch redrawn at 64 px and clearly TURNED: the right-facing couch shows its left end from the side (side of the
    back + a big outer arm panel + rolled arm front), the seat/back go back to the left, the right end shows only the
    rolled front of the arm. Left-facing = mirrored. Sitters face the way the couch is turned (owner checked this).
    `couchPic` is replaced in art64.js; `SEATS.couch` stays 10.
  - Steel Block (114): square plate, bevelled frame (lit top/left), a groove, brushed panel with a shine, 4 cross-head
    screws inset near the corners (`screw64`). `NEWART.steel_block` is set to it, its `edge` removed, SHOP_ICON added.
  - Steel Beam / Steel Bridge repainted at 64 px (`bolt64`, `tread64`, bevelled bars, gusset plates, splice plates on
    joins); icons are centred vertically (`steelIcon`).
  - Punch: `fistSprite` now returns a 52 x 44 painted fist (`paintFist`: back of the hand, 4 curled fingers with
    knuckle shine, thumb folded over them), flagged `hd`; drawPunch draws it smooth at 13/52*0.9 of the old scale per
    px (a bit smaller than the old fist); the hotbar fist icon is a 64 px canvas.
  - `iconCanvas` (render.js): when `newIcon` gives a picture wider than 32 px the icon canvas takes its size (CSS scales
    every icon), so 64 px art keeps its pixels in the bag / shop / hotbar.
  - GAME_BUILD '2026-10-22 e'.

- Oct 22 2026 (owner, later 3):
  - Couch: back to the FIRST couch art (furniture.js `paintCouch`, 32 px); the 64 px turned couch was removed from
    art64.js. Sitting stays as it is (owner: correct): you face the way the couch faces.
  - Fist: the owner's reference picture (a chunky pixel fist, thumb curled over the fingers, gold in his picture)
    copied pixel for pixel into `FIST_REF` (18 x 17, art64.js) and coloured per skin from `ARM_COLOR` (H light+white,
    S light, s skin/shade, d shade/dark, K dark/deep outline). `fistSprite` returns it with `c.k = 13 / width`, so
    drawPunch keeps the old fist size; drawn pixel-sharp. Hotbar icon: 3 px per fist pixel on a 64 px canvas.
    The smooth painted HD fist (later 2) is gone.
  - GAME_BUILD '2026-10-22 f'.
- Oct 22 2026 (owner, later 4): `REST_DELAY` 5 s -> 2 s (sit / lie down after 2 s standing still on a chair, couch or
  bed). A seat / bed tile someone is already on stays taken (`restTaken`, unchanged). GAME_BUILD '2026-10-22 g'.
- Oct 22 2026 (owner, later 5): `REST_DELAY` 3 s (owner changed his mind from 2 s). GAME_BUILD '2026-10-22 h'.
- Oct 22 2026 (owner, later 6): sitting FLIPPED: a couch / chair turned left (`FACE_LEFT`) seats you facing RIGHT and
  the other way round (rest.js `drawResting` scale and `updateRest` P.face). Sitting keeps the normal standing face:
  `sitWithHead(skin, fr)` = the sitting body with rows above `SIT_HEAD_CUT` (104) replaced by the standing frame's head
  (`skin_<skin>_<fr>`, blinking via `frameAt`), so talking (`drawTalk`, `MOUTH_Y`) works like when standing.
  `SIT_MOUTH_Y` is no longer used. GAME_BUILD '2026-10-22 i'.

- Oct 22 2026 (owner, later 7): before going live.
  - Position messages 5 a second (`POS_EVERY` 0.2 in net.js, was 0.1); tiles are still diffed every 0.1 s (`tileT`).
    Remote players glide between updates: `onPos` keeps `vx`/`vy` from the last two updates (vx only while walking,
    vy only in the air) and `N.tick` moves `tx`/`ty` on by them for up to 1.5 x POS_EVERY.
  - Chat with the server's names: `send_chat(world, text)` (schema.sql) cleans the text, limits 5 per 5 s, refuses
    players banned there, and `realtime.send`s { id, n, text } on `chat:NAME` (private; receive policy allows
    `chat:%`, the send policy doesn't, so only the server sends there). `joinChat` (net.js) joins it next to
    build:; once joined (`cJoined`) chat on world: is ignored. `Net.sendChat` is async and returns null or why it
    wasn't sent; `sendChat` (social.js) only shows a message as said once it went out (pop-up stays open with the
    text otherwise). No send_chat / chat: refused -> `serverChat` false -> the old world: broadcast.
  - Wrench player menu: the picture is gone (just name + world); new Kick (= askKick 'out') and Ban from this world
    (owner of a locked world, Net.secure, not the LOBBY): pick 10 min / 1 h / 1 day / 1 week / until lifted ->
    `ban_from_world` (table `world_bans`; not the owner, not a GM) which also makes a world_kicks 'out' row, sent as
    { kid } like a Kick. Banned: `enterWorldNow` asks `my_world_ban` first and stays put; `save_world` and
    `send_chat` refuse; realtime policies refuse world:/build:/chat: of that world (`world_banned`). Gold Lock window
    lists "Banned players" with Unban (`world_ban_list`, `unban_from_world`; `loadBans` in lock.js).
  - Red Lock (164, 10 tiles, 50 gold) and Blue Lock (165, 48 tiles, 200 gold): area locks, `alocks.js` (loaded
    after the art/ files, before main.js). Only in worlds without a Gold Lock (not LOBBY / RECIPES). The placer's
    game works out the area once (`alockClaim`: breadth-first from the lock, up/left/right/down, skipping the main
    door, unbreakable blocks, locks and other areas) and stores it: world save `al` = [[lock tile, { k, o, t, acc,
    open, air }]], synced in the tiles message (`msg.al`, `snapAL` in net.js). `canEdit(quiet, i)` /
    `hasAccess(name, i)` (lock.js) take the tile now: `worldAccess` && `alockAllows(i, name)`; every tile action
    passes it (act, plant/splice/tree, water, signs/doors, Display Box, Mannequin, gates, Piano, teapot, badges).
    Only the owner (or GM / world owner) breaks it (`alockMine`); it goes back into the bag (`alockBroken`). No Gold
    Lock while another player's area lock is here (`alockOthers`; the server also refuses that owner change).
    Wrench window `openALockWin` (dialog): access list, Everyone can build, Ignore empty air. The area is drawn
    (tint + border, `drawALockAreas`, wrapped into `drawSetupBadges`) while holding the wrench or an area lock,
    and flashes after placing / wrenching / being refused (`alockFlash`). Art: `alockSprite` (padlock without the
    Gold Lock's box; Blue bigger with a riveted band) into `HD_LOCKS` and `SHOP_ICON`. Server: `alock_guard` in
    save_world for unowned worlds (non-GM): others' entries kept as saved, new entries forced to the saver, fg/bg/vari
    of others' areas restored unless open / listed (air: only tiles that weren't empty). 45 PGlite tests.
  - GAME_BUILD '2026-10-22 j'.
- Oct 22 2026 (owner, later 8):
  - Wrench player menu: Kick replaced by Spawn (`#pmSpawn` = askKick 'spawn').
  - Red / Blue Locks in LOCKED worlds too: only the world's owner places them (`alockCanPlace`). Inside an area the
    area's rules replace the world's: `hasAccess(name, i)` = alockAt(i) ? alockAllows : worldAccess, so a player
    listed on the lock builds there without world access, and a world-access player not on the list can't. Server:
    `alock_grants(data, me)` (listed / open / air); `can_send_build` also lets such players send on build:; their
    saves go through save_world's visitor path, which takes ONLY their area (`alock_area_only`: fg/bg/vari of those
    tiles, `alock_merge_tiles` for trees/signs/disp/mann/songs on them, drops; never the lock tiles) and still the
    visitor's paid vend sales. World-access builders: `alock_guard` + al kept as saved (only the owner changes al).
    lockv goes up when al changes in an owned world (build: rights move with it). 60 PGlite tests.
  - GAME_BUILD '2026-10-22 k'.
- Oct 22 2026 (owner, later 9): "Ignore empty air" now changes the AREA (like the real thing): `alockClaim(i0, size,
  air, self)` with air only spreads through tiles that have a block, background or tree (no sky), so the lock covers
  more blocks. Saving the lock window always works the area out again (`self` lets it re-take its own tiles). An empty
  tile still in an air area (block broken later) stays free for everyone (`alockAllows`, server alock_guard /
  alock_area_only unchanged). GAME_BUILD '2026-10-22 l'.
- Oct 22 2026 (owner, later 10): area border always shown (no tint, 85%) to players the lock lets build (its owner,
  its list, the world's owner), so they see where they have access; tint + border for everyone with the wrench / a
  lock in hand or while flashing. Border is thicker (max(2, T/12)) with a dark line under it, drawn only on the
  edges of the area's own tiles (an air area outlines exactly its blocks). GAME_BUILD '2026-10-22 m'.
- Oct 22 2026 (owner, later 11): third area mode "Air only" (`ao` on the lock, saved in `al`; `alockClaim` mode
  'ao'): only tiles without a block or tree (backgrounds don't stop it), spreading from the lock until blocks close it
  in or the size runs out (a closed room = its inside). Exclusive with Ignore empty air (`air`; ticking one clears
  the other, `cleanALock` keeps air false when ao). Air-only tiles are fully protected (no free-empty-tile rule; the
  server needs nothing new: ao entries have air false). GAME_BUILD '2026-10-22 n'.
- Oct 22 2026 (owner, later 12): the area border is a thin DARK RED dashed line "_ _ _ _" for both Red and Blue Lock
  (rgb 139,16,24; 1 game pixel = max(1, T/32); 4 dashes of T/8 per tile edge with T/8 gaps). The tint (with the
  wrench / a lock in hand) keeps the lock's own colour. GAME_BUILD '2026-10-22 o'.
- Oct 22 2026 (owner, later 13):
  - Red / Blue Lock broken: floats as a drop like the Piano (`alockBroken` -> spawnDrop), not straight into the bag.
  - ATM Machine (`atm.js`, after alocks.js; block 166, walk-through, HD_DECO art: steel kiosk, gold band, green screen
    with a coin, keypad, card slot, cash slot with a bill). Shop WORLD 30,000 gold (shop_prices tracked, re-run
    schema.sql). Stand in it and click (`useATM`, from act after useDisplay; like usePiano, a click from another tile
    punches it): once a day PER MACHINE (Manila day, `manilaDay`), players who `canEdit(true, i)` there: `ATM_LOOT`
    Bronze 70% (1-4 x 5), Silver 20% (2-4 x 25), Gold 10% (2-4 x 625) as a gold pile (`spawnDrop('gold', ..., by
    you)`), float text, burst, haptic. Already used: toast with the time to Manila midnight (`atmLeft`). Saved per
    world `atm` = [[tile, day]], synced in the tiles message (`msg.atm`, `snapATM` in net.js), merged per tile for
    area-only builders (`alock_area_only` keys). A bobbing gold coin over every ATM you can use today (wrapped
    `drawSetupBadges`). Clear World keeps ATMs. Breaking drops it (no rarity). The day is the game's count (the coins
    still go through earn_gold's hourly limit). GAME_BUILD '2026-10-22 p'.
- Oct 22 2026 (owner, later 14): ATM art redone as an ARCADE cabinet (owner: the kiosk looked like a calculator):
  yellow marquee with a coin and blinking bulbs, neon pink side stripes, screen in a black bezel, joystick + two
  buttons, two glowing coin slots, pay-out tray. Frames (`HD_DECO.atm_machine(x, h, f)`): 0-1 = can pay out today
  (green screen with a glowing "$" from `DOLLAR`, bulbs alternate, coins in the tray; `NEW_ANIM` 450 ms x 2), `ATM_OFF`
  (2) = paid out today (dark screen, dim marquee, lights out). `drawNewBlock` is wrapped in atm.js to pick the frame
  per tile from `atmReady`; everyone sees it. The bobbing coin badge is gone (the screen shows it). GAME_BUILD
  '2026-10-22 q'.
- Oct 22 2026 (owner, later 15): ATM repainted at 64 x 64 (`atmPic(f)`, own canvas painter in atm.js, cached in
  `ATM_PICS`; `SHOP_ICON` gives the 64 px picture, `HD_DECO.atm_machine` just scales it to 32 for any other use).
  No joystick / buttons any more (owner). The "$" (`DOLLAR`, 10 x 13, 2 px strokes, dark drop edge + lighter core)
  BLINKS: frames 0-3 every `ATM_MS` (260 ms): bright with a glow halo, bright, dim, gone; marquee bulbs chase; coins in
  the tray. `ATM_OFF` (4) = paid out today: dead screen with a faint reflection, dim sign, slots and tray dark.
  `drawNewBlock` wrapper picks the frame from `atmReady` + time. GAME_BUILD '2026-10-22 r'.
- Oct 22 2026 (owner, later 15): ATM: joystick and buttons removed (a plain ledge under the screen); the "$" BLINKS
  (frame 0 shown, frame 1 gone; 450 ms each). GAME_BUILD '2026-10-22 r'.
- Oct 22 2026 (owner, later 16): ATM is ONE CLICK within reach (no need to stand in it; the owner placed one, clicked
  from beside it and got a punch). `useATM`: can pay out today -> the coins (players who canEdit the tile); already
  paid out -> returns false so the click is a normal punch (how you break it), with a toast "empty today, fills up
  again in ..." at most every 2.5 s. Still once a day per machine. GAME_BUILD '2026-10-22 s'.
- Oct 22 2026 (owner, later 17): ATM waits 24 h (`ATM_WAIT`) instead of resetting at Manila midnight: a NEW ATM starts
  EMPTY (`atmPlaced(i)` from act right after the block goes down) and fills 24 h later; each pay-out starts the next
  24 h. `atm` save = [[tile, ms]] (placed / last paid out); old 'YYYY-MM-DD' entries become that day's Manila midnight;
  an ATM with no entry (placed before this) counts as full. Breaking and placing again restarts the wait. Toast:
  "This ATM is empty. It fills up in 5h 12m" (`atmLeft(i)`). GAME_BUILD '2026-10-22 t'.
- Oct 22 2026 (owner, later 18): no text when clicking an ATM (owner): the "+75" float text, the coin toast and the
  "empty, fills up in ..." toast are gone (the screen shows full / empty; only "Only players who can build here..."
  stays). Breaking an ATM deletes its entry in `atms` (act, actions.js), so placing it again always starts the 24 h
  from the beginning (`atmPlaced`). GAME_BUILD '2026-10-22 u'.
- Oct 22 2026 (owner, later 19): pick an item straight from the BAG (`pickFromBag(note, ok, cb, bad)` in ui.js, state
  `bagPick`): closes the dialog, opens the inventory with a note + Cancel on top (`#bagPick`), shows every stack (hotbar
  ones too; the Hand-slot tool from the Wearing row), dims what `ok` refuses (`.nopick`; tapping it toasts `bad`).
  Tapping an item closes the bag and calls `cb(id)`; closing the bag / Cancel / Trash cancels.
  - Red / Blue Lock "Shrink block": button in the owner's lock window -> confirm -> bag -> tap a block -> the area is
    only that block (`b` = block number on the lock, saved in `al` only when set), spreading from the lock through
    touching tiles of that block (`alockClaim` mode = a number). Nothing touching = toast, no change (`alockShrink`,
    which also keeps the window's list / Everyone can build like Save). Fully protected (air/ao false). Save keeps it;
    "Lock everything" or ticking Ignore empty air / Air only turns it off. Server unchanged (extra key passes through).
  - Empty Vending Machine (no items, no WL to collect) wrenched by the owner: Confirm / Cancel (`askVendFill`) ->
    bag (`vendPick`, sellable items) -> the machine's pop-up with that item (`vendOwner(i, id)`: Qty, Add, price).
    The owner window of a machine with only WL inside has "Choose an item from your bag" (`#vPick`).
  - Empty Display Box wrenched (players with access): Confirm / Cancel -> bag -> `askDisplay` pop-up (picture, name,
    Cancel / Put in) -> `putDisplay` (shared with `useDisplay`; holding an item and clicking still works).
  - GAME_BUILD '2026-10-22 v'.

- Oct 23 2026 (owner):
  - Full screen on phones. App: `MainActivity.java` hides the status AND navigation bars (immersive, a swipe shows them
    for a moment), draws under the camera notch, re-hides on resume / focus; needs `npm run sync` + a new APK. Phone
    browsers: `webFullscreen` (native.js) asks for full screen on a `touchend` (not inside inputs) whenever the page
    isn't full screen, then locks landscape. `www/manifest.json` (display fullscreen, landscape, icons in
    `assets/icon/`) so Add to Home Screen opens without browser bars (the only way on iPhone Safari).
  - Wrench: another player under the pointer wins over a wrench block (`act`, actions.js: `Net.playerAt` is checked
    before the Vending Machine / door / Display Box / lock... checks and the "Move closer" check).
  - Chat commands (`chatCommand`, social.js; never sent as chat, no spam count): `/pull NAME`, `/kick NAME` (out of the
    world, no confirm), `/ban NAME` (opens the same BAN? pop-up as the wrench menu: `askBan(o)`), `/help`. Owner of a
    locked world, online; NAME = a player in this world, case-insensitive, a unique start of the name is enough
    (`chatPlayer`). `sendChat` returns 'keep' when a command opened its own pop-up (the chat doesn't close it).
  - Sitting: punching / placing on a chair or couch keeps you seated (`updateRest`: `seated`); a bed still wakes you.
    `drawResting` draws the angry face (`angryFace`, no blinking) and the punch arm (`drawPunch` with the seat's way,
    `seatFace`; Laser Eyes too) while sitting. `startPunch` / `startPlace` don't turn you while seated (`sittingNow`).
  - Daily quest reward (`QUEST_REWARD`, quests.js): a quest of tier Rare or higher (`questKind` 'bc') gives
    1 Balb Coin (was 1-3 in build a; owner: only 1), every other one (Common, Uncommon, the 3 general ones) 250-1,000 gold in steps of 50. Server:
    `claim_daily_quest(p_day, p_kind)` rolls the amount and returns `got` (the one-argument version stays for old
    builds; the game falls back to it when the new one is missing). Gold flies in with `goldReward`. Re-run schema.sql.
  - GAME_BUILD '2026-10-23 a'.

- Oct 23 2026 (owner, later):
  - Rare daily quest = exactly 1 Balb Coin (`QUEST_REWARD.bc` [1, 1]; schema.sql `claim_daily_quest(date, text)` n := 1).
    Common / Uncommon / general stay random gold 250-1,000.
  - Red / Blue Lock Shrink block: no bag any more. The button opens a pop-up (`SHRINK BLOCK`, `.shrinkpick` of
    `.pcell`s) listing every block inside the lock's area (current tiles + the "Lock everything" area) that it can
    shrink to, each with how many tiles would stay locked (`alockShrinkKinds(i)`, most first); tapping one calls
    `alockShrink` at once. Back returns to the lock window. `pickFromBag` is still used by Vending Machine / Display Box.
  - Bag on phones (landscape, height <= 520 px): smaller (min(48vw, 330px)), anchored TOP LEFT so the hotbar below
    and the gold / Balb Coin counters stay visible; the window is a flex column with `overflow: hidden` (no outer
    scroll), only the grid scrolls; smaller cells, Wearing boxes 24 px, "Wearing:" label hidden.
  - Press and hold an item in the bag (`holdToHotbar`, `HOLD_PICK_MS` 380, a gold bar fills): it lifts out
    (`.bagghost` follows the finger), slots 3-0 glow (`sel`, `.hb.target`), let go on a slot = `toHotbar` (slots carry
    `data-k`); let go elsewhere = stays picked, tap a glowing slot. `touchmove` is cancelled while dragging so the grid
    doesn't scroll. A short tap still opens the item pop-up (and the slots glow, now visible on phones).
  - GAME_BUILD '2026-10-23 b'.

- Oct 23 2026 (owner, later 2, redone): the owner's own picture clothes, `photo_wear.js` (loaded right after wear.js).
  His cut pieces (`art-source/items/outfit_pieces.png`) are laid OVER our character exactly as his picture of them
  worn shows (`outfit_pieces_worn.png`: our idle body at 1:1, every piece found there pixel for pixel; cut by
  `outfit_pieces_cut.py`). Nothing of the body is repainted and the arm code is the original (no sleeves to keep):
  - Black Beanie (hat strip, body x -8 y -13), Skull Tee (shirt, `over` picture at 29, 101), Cat Ear Hoodie (shirt,
    `over` at -7, -23: hood + black bangs + sleeveless hoodie in one piece). `over` pictures are drawn in `drawWorn`
    (wrapped) after the face item, before the hat, moving with the walking bob `dy`; sitting moves them `PW_SIT_DY`
    (-5). `outfitBody` ignores an `over` shirt. Beanie and hoodie `hideHair` (they bring their own black hair; the back
    of long hair is hidden too). Bag icon = the piece fitted (`wearIcon` wrapped). Name tag higher with the hood
    (`hood: true`, render.js).
  - Shop SETS (sets.js, 20,000 each, peach): Skull Beanie Set = Black Beanie + Skull Tee; Cat Hoodie Set = Cat Ear
    Hoodie. No pants / shoes (an earlier version had them and repainted the body; all of that was removed).
    schema.sql has the `set_skull_beanie` / `set_cat_hoodie` rows (re-run it).
  - GAME_BUILD '2026-10-23 i'.
- Oct 23 2026 (owner, later 3): swinging a tool left a thin ghost outline of the back arm floating beside the body.
  `armParts` (wear.js) now also clears faint / dark rim pixels within 2 px of the cut-out arm and stray specks (<= 2
  neighbours) from the arm-less body. GAME_BUILD '2026-10-23 j'.
- Oct 23 2026 (owner, later 4): the hole the swinging arm leaves is patched in `armParts`: shirt rows (from y 128) are
  carried left to the shirt's own side (`tS`) and jeans rows to a hip line (`tS`+1, straight to y 163, then out to the
  leg's edge `tJ` at y 176), each cloned from the pixels beside it, so the shirt corner and the jeans hip / pocket are
  there (recoloured pants and shirts match, being repainted after). GAME_BUILD '2026-10-23 k'.
- Oct 23 2026 (owner, later 5): no traces left by the swinging arm with ANY clothes (checked every shirt / pants / feet
  on peach and deep): in `armParts` the shirt patch also covers grey strap rows (`'g'`) from y 112 to the jeans' top,
  the jeans flare to the leg edge measured at y 182-187 (no ledge), anything within 5 px of the cut arm that lies
  more than 3 px left of the body's first inner pixel is cleared, and loose bits under 12 pixels on that side are
  removed. GAME_BUILD '2026-10-23 l'.

- Oct 24 2026 (owner):
  - Bag: the Wearing boxes are a column OUTSIDE the bag on its left, the GM category tabs a column outside on its right,
    both centred on the bag's height (absolute, `right/left: calc(100% + 12px)`; `#inv.win` is `overflow: visible`, only
    the grid scrolls). The Trash button moved into the bag header beside X. CSS block at the end of style.css.
  - ATM coins: only SMALL coins, each its own drop with a fixed coin kind `ck` (drawn as that one coin whatever its
    value; never merged by `spawnDrop`; saved as the 8th drop field, sent as `k`): Bronze 79% 1-5 small bronze (1 gold
    each), Silver 20% 1-2 small silver (5 each), Gold 1% 1 small gold (10). Scattered over the ATM's own tile
    (`atmScatter`). Other gold piles still use the normal `COIN_KINDS` chain.
  - ATM screen while empty / waiting: a steady glowing green "ATM" (`ATM_WORD`) in the same style as the "$" (shared
    `glyph` painter in `atmPic`); the rest of the cabinet stays dim.
  - GAME_BUILD '2026-10-24 a'.
- Oct 24 2026 (owner, later): sitting on a chair / couch no longer bobs (the `breathe` offset, rounded to whole
  pixels, made the sitter jump 1 px up and down = "shaking"). The sitter is perfectly still unless you press something;
  lying in bed still breathes. GAME_BUILD '2026-10-24 b'.
- Oct 24 2026 (owner, later 2):
  - AFK (`afk.js`): `AFK_MS` 30 min without a key / click / tap / mouse move (counted by the clock, checked every 15 s and
    when the app comes back) -> `logout()` (save, sign out, forget the session, reload) and the log in screen says why
    (sessionStorage `balbtopia.afk`, read in a wrapped `initAuth`).
  - Name tags at ONE height whatever is worn: `NAME_TOP` (-26 body px, the old hood height) in render.js and rest.js;
    the per-hair `top` / hat / hood offsets are no longer used for the tag.
  - Flags (`flags.js`): `FLAGS` [code, name, painter] (49 countries, 18 x 12 pixel art, `flagCanvas`, `flagGrid`).
    Picked in the Register form (`#aFlagL` / `#aFlags`, optional; `regFlag` -> set after the new account signs in) or
    Menu -> Profile -> flag button (`openFlagPicker`). `myFlag`, saved as player `flag`, sent as `fl` in the position
    message, drawn at the LEFT of the name tag (`drawNameTag(name, x, y, flag)`, name + flag centred together).
  - Levels (`menu.js` + `levels.js`): XP only from breaking blocks (1 per block; planting / splicing / harvesting give
    none); `xpNeed(lv)` = 20 + 10 lv + lv^2/5 (30 for level 2, ~1,020 at 50, ~2,970 at 99; ~117,000 blocks to 100).
    `LEVEL_REWARDS`: 50 Cat Ear Hoodie, 70 10,000 gold, 80 20,000 gold, 90 50 Balb Coins, 100 Golden Pickaxe. Profile
    trophy button (`#lvRewards`, red count of rewards waiting) -> `openRewards` -> CLAIM (`claimReward`): online flushes
    the player save then `claim_level_reward(p_lv)` (schema.sql: checks data.level, one row per level in
    `level_rewards`, gold / bc straight into the wallet, items via add_owned; the game adds the item to the bag);
    offline local. Claimed levels saved as player `lvc`. Re-run schema.sql.
  - Golden Pickaxe: out of the Shop (shop.js + shop_prices) and `bound: true` (levels.js): not tradable / giftable
    (`tradable`), not droppable (`askDrop`), not displayable, not on a Mannequin. Existing ones are bound too.
  - Shop tabs: a column OUTSIDE the Shop window on its right, centred (same look as the bag's GM tabs; CSS at the end).
  - GAME_BUILD '2026-10-24 c'.
- Oct 24 2026 (owner, later 3):
  - Register flag: a SELECT button (`#aFlagBtn`) opens the flag pop-up (`pickFlag(cur, done)`, levels.js: tapping a
    flag picks it and closes); the picked flag shows beside the button (`#aFlagShow`) and its name in the label. The
    Profile flag button uses the same pop-up.
  - Menu -> Settings: Button size (`settings.btnSize`, CSS `zoom: var(--btnz)` on .topr / .hotbar / .pad / .bag) and
    Name size (`settings.nameSize`, `nameScale()` in drawNameTag, flag too); steps in `UI_SIZES` (uisize.js), saved
    as the step index.
  - Menu: header shows the open tab's name (`#menuTitle`), the tabs are a column OUTSIDE the window on its right,
    centred (like the Shop and bag).
  - GAME_BUILD '2026-10-24 d'.
- Oct 24 2026 (owner, later 4):
  - Name size setting removed (only Button size stays).
  - Bedrock floor (`FLOOR_ROW` = WH - 6, `isFloorRow`, world.js): nothing can be placed in it (act), something broken in
    it turns back into bedrock, and `worldfix.js` fills any hole on world load. The Door Mover only removes the old
    door's bedrock when it is NOT part of the floor (a door standing on the floor's top row just stands on it; one
    higher gets one bedrock under it, removed again when the door moves), and the door can't go into the floor.
  - LOBBY / RECIPES: the GM's Gold Lock is in the top-left corner (`cornerLockTile`), no longer in the bedrock beside
    the door; existing ones are moved on load (`fixFloor`). RECIPES tag `L9:`. LOBBY_V unchanged (no rebuild).
  - The top of the world is a ceiling (`solidAt` y < 0 = solid): nobody goes above row 0; the top rows can be built on
    like any row (within reach).
  - Jump control (physics.js): letting go of jump while rising cuts the rise (vy x 0.4); hitting a block or the top with
    jump held keeps you pressed there (`P.ceilT`, up to 0.45 s, as long as the jump would have kept rising), then you
    fall. Full jump ~94 px, a tap ~28 px.
  - GAME_BUILD '2026-10-24 e'.
- Oct 24 2026 (owner, later 5): the camera never shows above row 0 (`cam.y` clamped at 0 in main.js; was -0.3 of the
  screen). The empty band above the map looked like 2 more rows; the owner chose this over really adding 2 rows (that
  would shift every world's tile numbers, needs a server change and everyone updating at once). GAME_BUILD '2026-10-24 f'.
- Oct 24 2026 (owner, later 6):
  - Gold counter: no "+N" number under it when coins arrive (`goldArrived`, liven.js); only the coin pops.
  - Usernames: letters and numbers only (`USER_RE` in auth.js, signup Edge Function); old names with _ still log in.
  - Change Name (`rename.js`, Shop WORLD, 50,000 gold, item `name_changer`, pencil + name card icon, `noDrop`): Use ->
    pop-up (`namePopup`, `#rnIn` / `#rnErr`; only letters / numbers can be typed). Online: `change_name(p_new)`
    (schema.sql: 3-16 alnum, not used by any username / login e-mail / GM, takes one from owned_items via `use_owned`
    (GMs free), renames usernames, players, world owner (column + data), Gold Lock `lock.access`, Red / Blue Lock `o` /
    `acc`, world_keys.owner_name, world_bans, mail names; lockv+1 on changed worlds). GM accounts can't rename (LOBBY /
    RECIPES are locked to the GM's name). Login keeps the FIRST name's e-mail: `login_email(p_name)` (anon) gives the
    e-mail for a name, `Net.signIn` asks it first. `on_new_user` refuses a name in use; the signup function checks
    usernames too. Offline: `renameLocalAccount` (accounts, save, local worlds). `renamedHere` updates this game's copy.
  - World Transfer (`rename.js`, Shop WORLD, 20,000 gold, item `world_transfer`, rolled deed icon, `noDrop`): owner of a
    locked world (not LOBBY / RECIPES / START) -> pop-up with a world name (capitals). Online: `transfer_world(old, new,
    data)`: name must not exist, takes one item, moves the row + world_keys / world_bans / vend_backed, saves the given
    data through save_world, records `world_moves` (save_world refuses to re-create the old name for 10 min). The owner's
    game sends `moved`; others ask `world_moved(old)` and enter the new name. Offline: moves the local save.
  - Re-run schema.sql and redeploy the signup function.
  - GAME_BUILD '2026-10-24 g'.
- Oct 24 2026 (owner, later 7):
  - Gold from blocks / backgrounds / ripe trees now falls like the ATM's coins (`spawnCoins(tx, ty, value)`, actions.js):
    every coin of the amount (`coinParts`) is its own single spinning `ck` drop worth that coin's chain value (small
    bronze 1, big bronze 5, silver 25, small gold 125, big gold 625), scattered in the tile; a gold bar part still
    falls as a normal pile.
  - Coin spots (`coinScatter`, shared with the ATM's `atmScatter`): x 9-23, y 10-19 inside the tile, away from the
    edges (the old ATM spots went down to y 24, where the head of a player in the row below touched them).
  - A gold drop is only picked up when the player's body overlaps the drop's own tile (`inDropTile`, checked in
    stepFx with the old reach): no more taking coins from the row below with the head or from the next tile.
  - ATM pay-out click: no smoke, no coloured squares (burst), no shake; only the punch pose, pickup sound and haptic.
    Breaking the ATM still has the normal break effects.
  - GAME_BUILD '2026-10-24 h'.
- Oct 25 2026 (owner):
  - Vending Machine / Display Box: ONLY the wrench opens them. Holding an item and clicking no longer puts it in
    (`useVend` / `useDisplay` removed; such a click is a normal click: a block in hand does nothing on the taken tile,
    fist / clothes / tools punch). Empty machine wrenched by the owner: straight to the bag (no Confirm / Cancel),
    tapping an item opens `vendOwner(i, id)` (Qty, price). Empty Display Box wrenched: straight to the bag, tapping an
    item puts one in (`putDisplay`; the `askDisplay` "Put in" pop-up is gone).
  - ATM pay-out click: the breaking smoke again (`smoke(x, y, 11, 1.6)`; still no burst / shake). Every single coin
    (`ck`) grows from 0 to its size when it appears (`coinGrow`, coins.js, used by drawGoldPile).
  - Coins join (`coins.js`, after atm.js): 5 single coins (`ck`) of one kind in one tile (each on the floor for
    `MERGE_WAIT` 0.45 s) fly together (`MERGE_FLY` 260 ms; not pickable meanwhile: `d.mg`) and become 1 of the next kind
    (`COIN_UP`: small bronze -> big bronze -> small silver -> small gold -> big gold; big gold is the last). The new coin
    is worth the SUM of the 5 (ATM silver 5 / block silver 25, so value per kind can differ), keeps their `by` if all
    the same and the newest `born`, pops in with sparkles. Coins keep falling while others join; joins chain. Online
    one player decides (`coinBoss`: lowest player id in the world; offline / LOBBY: you) and sends `merge`
    { us: [5 uids], d: new drop } on world:NAME (`Net.sendMerge`, `netMerge`). A take that crosses a merge takes its
    value off the new coin (`mergedFrom`, wrapped `netTake`).
  - Notice Board (block 127) suggestions (`board.js`): click it within reach (not holding a tool: a tool punches it,
    so it can be broken) -> pop-up SUGGESTIONS (count in the title), list (newest at the bottom, max-height
    min(42vh, 260px), scrolls), input + Post at the bottom (120 letters, Enter posts). x on a post for its poster, the
    world owner, GMs. Online: schema.sql `board_posts` + `board_list` / `board_post` (real name from the server, 3
    posts per 30 s, newest 100 kept) / `board_delete` / `board_clear` (can_edit_world; called when a board is broken);
    `board` { i } on world:NAME reloads an open board. Offline / LOBBY: localStorage `balbtopia.board.WORLD.TILE`.
    Re-run schema.sql.
  - GAME_BUILD '2026-10-25 a'.
- Oct 25 2026 (owner, later):
  - Notice Board renamed Suggestion Board (id `notice_board`, block 127 unchanged). Its pop-up opens with the WRENCH
    (`wrenchBlock` + act's wrench branch -> `openBoard`); a click is a normal punch (`useBoard` removed).
  - One press = one jump: `keydown` ignores `e.repeat` for the jump buffer (holding Space used to jump again on landing
    and fire the wings' air jump by itself). A new press in the air still uses the wings.
  - Mannequin wrench: `openMannequin` = small pop-up (3-column slots, 26 px pictures; tap a filled slot = take off) on
    the LEFT and the bag on the RIGHT (`body.mannmode`, CSS vars --mw/--bw/--mg centre the pair; phone landscape
    smaller; portrait stacks). The bag is in a pick mode that stays open (`bagPick.keep`, `bagPick.onClose`):
    tapping clothes / a tool puts it in its slot (`mannPutOn`). Closing either window closes both (`mannClose`). The
    item dropdown and Put on button are gone. Holding a wearable and clicking (`useMannequin`) still works.
  - Disco Ball on/off: no toast.
  - Left Arrow Board (block 167, sign, `arrow_placard_left`): the Arrow Board's HD art mirrored; recipe Arrow Board +
    Arrow Board (farming.json + SPLICE).
  - Steel Bridge art fills the whole tile height (bottom chord at 57-62 of 64, braces / post / end posts longer);
    icon uses the full 64.
  - Every pop-up (.win, .pop) grows in (`popGrow`, CSS `scale`, 0.2 s). On touch screens a pop-up that just appeared
    (or a dialog replaced by another) takes no taps for 350 ms (`popguard.js`), so the opening tap can't press a
    button in it (a world in the list).
  - GAME_BUILD '2026-10-25 b'.
- Oct 25 2026 (owner, later 2):
  - Suggestion Board wrench badge shows for EVERY player (anyone may read / post), not only builders (signs.js
    `drawSetupBadges`).
  - Disco Ball / Boombox: switching on/off AND breaking need `realAccess(name, i)` (lock.js): the Gold Lock's owner /
    list / open world, or the Red / Blue Lock's rules on its area; GMs always. A spot no lock covers gives nobody
    access (toast "Put this ... inside your lock to use it"). Checked in act before the toggles.
  - Disco Ball switched off = frame 2 of its HD art: still ball, no coloured spots, no "+" sparkles.
  - Pop-ups grow from their OWN centre: `popOrigin` (popguard.js) sets transform-origin = half size + the window's
    transform shift, because the CSS `scale` also scaled the centring translate(-50%,-50%).
  - Profile SPAWN button: just "SPAWN", red with white letters (`.btn.spawnbtn`).
  - Shop prices (owner): Door Mover 10,000, Signal / Punch Blocker 15,000 each, Clear World 10,000, Snow / Sun / Rain
    Machine 10,000 each, ATM 10,000, Change Name 30,000, World Transfer 10,000, Shovel 50,000; all auras 200 BC,
    Golden Spike Hair 200 BC, Diamond Pickaxe 200 BC, Black Diamond Pickaxe 300 BC; Seraph, Demon, Phoenix and every
    wing after Phoenix in the list (Crystal, Fairy, Shadow, Celestial, Dragon, Leaf, Galaxy) 20,000 GOLD (no BC).
    Angel, Tiny Angel, Golden Wings unchanged. Piano: one card only (the x5 pack is gone). schema.sql matches.
  - Display Box and Mannequin are OUT of the Shop (and shop_prices, so no longer tracked) and grow from recipes:
    Display Box = Glass Block + Wooden Table (300 s), Mannequin = White Block + Wooden Chair (360 s); seeds made in
    display.js; farming.json + SPLICE. They show up in the RECIPES world by themselves.
  - Re-run schema.sql. GAME_BUILD '2026-10-25 c'.
- Oct 25 2026 (owner, later 3):
  - Daily quests: a Rare-or-higher (Balb Coin) quest asks 150-200 for every seed / block count (plant, break, send
    blocks, send seeds; `QUEST_RARE_N`, `questBig(id|kind)` = fixed per quest so every device agrees). Harvest counts
    unchanged; Common / Uncommon quests unchanged.
  - AFK logout after 15 min (`AFK_MS`, was 30; 5 min since Nov 13 2026) and no note on the log in screen. Closing the game doesn't get round it:
    the last activity is kept in localStorage `balbtopia.lastActive` (every 5 s while active + on pagehide); opening
    the game AFK_MS or more after it clears the offline session and sets `FORGET_KEY` / drops `ALIVE_KEY` so
    `initOnline` signs the online session out (wrapped `initAuth`).
  - Menu -> SPAWN plays the spike sound ('ouch') like touching spikes (physics.js `die`).
  - Dropping an item: it flies OUT of the player to where it lands, growing from 40% to full size, the pick-up
    vacuum backwards (`dropOut(d, from)` / `unvacs` / `OUT_MS` 280 in actions.js; drawn in render.js; the drop is
    hidden while it flies: `d.outT`). Own drops via `spawnItemDrop`; other players' fresh drops (`netDrop` with `b`
    = a player here, under 1.5 s old, not gold) fly out of them.
  - Letter / number / arrow blocks (`letters.js`, after steel.js): 40 solid blocks (168-207), 32 px pictures with big
    pixels: bevelled tile in 2 px steps, the glyph a 5 x 7 font at 3 px a dot (arrows 7 x 7, turned from the up
    arrow), drawn from a pixel mask with bridges on diagonals, 1 px dark outline, shadow and lit stroke tops.
    Letters: cream toy block, 6 inks in turn; numbers: navy block, gold; arrows: green block, white. Recipes
    (tree 180 s): letters A-T = Sign + a coloured block, U-Z = Old Sign + a coloured block, 0-9 = Old Sign + a
    coloured block, arrows = Arrow Sign + White / Black / Red / Grey Block (farming.json + SPLICE; all 40 listed in
    `GLYPH_BLOCKS`). They show in the RECIPES world by themselves.
  - GAME_BUILD '2026-10-25 d'.
- Oct 25 2026 (owner, later 4): every player has their OWN LOBBY (`lobby.js`, rewritten).
  - The room: `LOBBY_W` x `LOBBY_H` = 11 x 6 tiles (`lobbyBox`: x WW/2 +-5, y FLOOR_ROW-5 .. FLOOR_ROW), the main door at
    (WW/2, FLOOR_ROW-1) as before, the bedrock under it stays. Everything outside the room is BEDROCK. New lobby
    (`buildLobbyBase`): Wood Block frame round the room (its bottom row is the floor row), Wooden Background inside.
  - Only the room's tiles can be built on (`lobbyTile` / `LOBBY_TILES`; `hasAccess` in lock.js: in the LOBBY only you,
    only the room; `canEdit` toasts "You can only build inside your lobby"; `realAccess` follows it). The floor row of
    the room is open (`floorClosed(x, y)` in act, `fixFloor` skips the room). No locks (act), no Door Mover / Clear
    World (`ownWorldOnly`).
  - Saved in the PLAYER save as `lobby` = { f, b, v (the room's tiles in LOBBY_TILES order), trees, signs, disp, mann,
    vends, songs, atm, drops } (`lobbyData`, wrapped playerData / applyPlayer; `saveWorld` in the LOBBY only updates
    `myLobby`, force = savePlayer). Entering the LOBBY never fetches a world: `buildMyLobby` (worlds.js
    `enterWorldNow`) = the base room + the saved tiles (locks dropped, the door tile kept clear) + the maps through
    `applyWorld`. Still no realtime channel there, so nobody else sees it. The old shared LOBBY world on the server
    (the GM's build) is no longer used.
  - GAME_BUILD '2026-10-25 e'.
- Oct 25 2026 (owner, later 5): LOBBY: no bedrock walls / ceiling any more, only the bedrock floor (the scenery shows
  round the room); invisible walls round the room (`lobbyWall`, checked in world.js `solidAt`). Camera fixed on the
  room (`lobbyZoom`: the room fits 95% of the width / 86% of the height, set in render.js `resize`; `lobbyCam` in
  main.js and after entering, worlds.js calls `resize()`), the Camera setting doesn't change it there.
  GAME_BUILD '2026-10-25 f'.
- Oct 25 2026 (owner, later 6):
  - The GM keeps the OLD shared LOBBY world he built (server world `LOBBY`, rv `LOBBY_V` 'LOBBY:3', `buildGmLobby` only
    when missing): loaded / saved like any world, no room walls, no own-lobby rules (`ownLobby()` = LOBBY and not the
    GM; used by hasAccess / canEdit / realAccess / floorClosed / fixFloor / lobbyWall / locks / ownWorldOnly /
    saveWorld / enterWorldNow). The fixed lobby camera is for every lobby, the GM's too.
  - Players' own lobby: no background any more (open sky inside the wood frame) and a Mailbox on the right
    (x1-1, y1-1) in a new lobby (`OWN_LOBBY_V` 'OWN:1').
  - Mailbox (`mailbox.js`, block 208, walk-through, 32 px art: red box on a steel post; frame 1 = flag up + a letter):
    drawn per viewer, flag up while `hasNewMail()` (unread email or a GM update newer than `annSeen`, saved with the
    player). Wrench (everyone, badge for everyone): MAILBOX pop-up = inbox line (Open Email -> Menu Email) + Updates
    list (reading marks them seen) + for GMs a Post update form and x per update. Server: schema.sql `announcements`,
    `post_announcement(title, body)` / `delete_announcement(id)` (GM only); offline localStorage `balbtopia.updates`.
    Updates re-read every 60 s and on entering the lobby (wrapped enterWorldNow); a new one toasts. Recipe Mailbox =
    Red Block + Steel Block (240 s).
  - Wood Block outline 1 px (`edgeW`, like Bricks; owner: too thick).
  - Re-run schema.sql. GAME_BUILD '2026-10-25 g'.
- Oct 25 2026 (owner, later 7): Mailbox art redrawn with BIG pixels (16 x 16 grid of 2 px cells) and a thin 1 px outline
  round the shape; empty = the yellow flag lies flat on the box's side (no grey bar sticking out on the left any
  more), mail = flag up on a dark pole at the left + a letter out of the top. GAME_BUILD '2026-10-25 h'.
- Oct 25 2026 (owner, later 8):
  - Mailbox: no longer placed in new lobbies. New art (owner's mockup): a tall BLUE box with a round top, a light line
    along the top like a stroke, a dark slot in its upper part; frame 1 = a white envelope sticking out of the slot.
    Still 2 px cells + 1 px outline.
  - A world takes at most `WORLD_MAX` (30, config.js) players: `enterWorldNow` counts `Net.people` (lobby presence)
    whose world is that one and refuses with a toast; the world's owner and GMs always get in, the LOBBY never counts.
  - Global Chat (`globalchat.js`, after mailbox.js): top-left panel `#gchat` (built in JS, CSS at the end of style.css),
    minimised = round globe button (red dot when something new came), open = header (GLOBAL, mic count, - button),
    list "name: message" (newest at the bottom, `GCHAT_KEEP` 60), input + Send (Enter). Open/closed kept in
    localStorage `balbtopia.gopen`; shown only while in a world. Broadcasting needs a Microphone (`microphone`,
    consumable, `noDrop`, Shop WORLD 2,000 gold, tracked): one used per message (server `use_owned`; the game then
    `takeItem`s one; GMs free). "/go" = enter the world of the newest message not from you / not blocked (not a
    lobby). Tapping a name: Message (composeMessage) / Add friend (friend_req) / Block this player (hides their
    messages for `GMUTE_MS` 10 min, localStorage `balbtopia.gmute`) / Close. Server (schema.sql): `global_chat` table
    (readable by everyone signed in), `send_broadcast(text, world)` (real name, 120 letters, 1 per 3 s, uses a
    Microphone, keeps 200, `realtime.send` event 'g' on topic 'global'; the receive policy now allows 'global'),
    `shop_prices` row microphone. The game joins 'global' (`Net.joinGlobal`) and also reads the table as a backup
    (`Net.globalList(after)`; since Nov 13 2026 every 8 s only while the live topic is down, see that day's note), so nothing is lost if realtime is off. Offline: only your own messages.
  - Re-run schema.sql. GAME_BUILD '2026-10-25 i'.
- Oct 25 2026 (owner, later 9): Mailbox shows "MAIL" under the slot (1 px font, light with a dark drop shadow, centred),
  like the owner's mockup. GAME_BUILD '2026-10-25 j'.

- Oct 25 2026 (build k): lobbyCam centres on the MAIN DOOR (door.x, door.y - 1), not on LOBBY_BOX: the GM moved his lobby door, so the camera showed empty sky + bedrock. Own lobbies are unchanged (door in the middle).

- Oct 25 2026 (build l): Mailbox = letters for the WORLD OWNER (mailbox.js). Wrench -> list (name + subject; owner gets Claim / Read / Delete, others only see the list), Create -> NEW MAIL left + bag right (`mannmode mailmode`), subject + text + 5 item slots, Submit. Updates (GM news + email line) moved behind an Updates button. Envelope shows while letters are inside; a Mailbox with letters cannot be broken. Server: schema.sql `mailbox_letters` + mailbox_list/_send/_claim/_read/_delete (re-run schema.sql). Piano: wrench only now (actions.js), wrench badge in its middle for everyone.

- Oct 25 2026 (build m): Question Door (block 209, qdoor.js; Door + Steel Block): a door with a list of destinations (`qdoors`, world save `qd`, show event k "q"). Quick click = list pop-up (pick one: zoom + go to that world/door ID); holding the click punches/breaks it (qdFirst/qdPress round input.js pointerdown). Wrench (builders) = label + list + "Create door destination" (world, ID, name; checked that the door exists via Net.peekWorld / local store), sorted A-Z / 1-9, max 20. All doors now have an optional label in their text ("#id /W#n |label", signs.js doorInfo/setDoor), shown in a bubble above the door while standing in it. Mail item slots smaller.

- Oct 25 2026 (build n): Question Door renamed MYSTERY DOOR (item id stays question_door). Its pop-ups have a Search box (name / world) and a scrolling list (smaller on phones: `.dlg:has(.qdoor)` media rule); the wrench pop-up has Search instead of the Label and no help note; its inputs are styled like the game boxes (`.qdoor input`). Players add up to `QD_USER_MAX` 50, the RECIPES world up to `QD_MAX` 600. RECIPES world (`L10:`): a Door beside EVERY recipe sign (right side, label = the item name) and a Mystery Door right of the main door (label RECIPES) listing all of them A-Z by item name.

- Oct 25 2026 (build o): Microphone picture = a yellow megaphone (owner's photo) in big pixels (`micPic`, globalchat.js: 16 x 16 grid of 2 px cells worked out from shapes, 1 px outline). Global Chat button is square like the top-right menu buttons, with a red rounded count of new messages (`gUnread`, `.gbadge`, white number, 99+). Messages from before you came online are never shown: the first read after login only notes the newest id (`gPrimed`).

- Oct 25 2026 (build p): Global Chat always starts minimised (open state no longer kept), is hidden and minimised whenever the log in / PLAY screen shows (`gPlaying` checks `#start` too), and "/go" closes it. Log in form: the error line (`#aErr`, red, hidden when empty) is at the TOP above Username; Register has no "Stay logged in" (`#aRememberL` hidden, stays checked) and Password + Confirm on one row (`#aPwRow.two`).

- Oct 25 2026 (build q): private messages (`gotDM`, social.js) count on the menu button (`dmUnseen`, cleared when the menu opens) and on the Email tab (`#emailBadge`, `dmUnread`, cleared when the Email tab shows), both added to the unread email count in `updateBadge`. The Messages list scrolls (`.mlist.mmsgs`, max min(30vh, 190px)). `toot()` (globalchat.js): a two-beep scanner sound (Web Audio square waves through a low-pass, at most every 0.6 s, off with Settings -> Sound) for every incoming Global Chat message from someone else and every private message.

- Oct 25 2026 (build r): other players no longer seem to go through blocks when jumping: the in-between guess in `N.tick` (net.js) now falls with GRAVITY and stops at solid blocks per axis (`remoteHits`; gates: see build 2026-10-26 a) instead of flying on in a straight line for up to 0.3 s. Vending Machine: setting an item / adding stock / changing the price (`vendNews`) makes it flash white (`vendFlash`, `vendWhitePic` silhouette, `VEND_FLASH_MS` 450, fades out; others see it via Net.onVend) and plays the break sound for the owner.

- Oct 25 2026 (build s): LEVEL CHECK (schema.sql, before claim_level_reward): the server keeps its own XP count per player
  (`xp_track`: total, credit, day_xp; `xp_need` / `xp_total` / `xp_level` = menu.js xpNeed) in a trigger on every player
  save (`on_player_xp`, `balbtopia_player_xp`): it takes in at most 2 XP a second (saved up to 300) and 20,000 a Manila
  day; more is just not counted (save never changed or refused; a gap over 2,000 is logged once a day as 'level ahead
  of the server'). GMs not counted. `claim_level_reward` uses `xp_level(total)`, so editing data.level no longer pays
  out. Players already there when it went in keep their level (levels 50+ logged as 'level when the level check
  started'). If XP rules change in menu.js (xpNeed, more ways to get XP), change xp_need / the limits too. 40 PGlite
  tests. Re-run schema.sql.

- Oct 25 2026 (build t): names over other players' heads come from the SERVER. Position messages ('p') still carry
  id + name, but `onPos` (net.js) shows a player only once `world_names(world, ids)` (schema.sql PLAYER NAMES OVER
  HEADS) gives the name for that id, and the server only answers for players who called `world_hello(world)` in that
  world within 75 s (sent on SUBSCRIBED before the first position, every `HELLO_EVERY` 20 s in N.tick, and with '' on
  entering your own lobby; world-banned / bad names clear it). `realNames` caches id -> name (null = not here, asked
  again after `NAME_RETRY` 3 s; a known name re-checked every `NAME_RECHECK` 60 s, so a copied id dies once its owner
  leaves); `pendingPos` keeps the newest message while asking. So r.name (name tags, wrench menu, gates' access by
  name, Kick / Ban lists, chat commands) is the real name. Old server (PGRST202 / 42883) or not `Net.secure`: the
  message's name as before. Lobby presence names (`Net.people`) are still self-reported. 10 PGlite + 9 client tests.
  Re-run schema.sql.

- Oct 25 2026 (build u): who is online comes from the SERVER too. The game says `world_hello` every 20 s wherever it
  is (`startHello`, started when the lobby channel joins: the world while `inWorld`, else ''), and `world_hello('')`
  keeps the player online with no world (own lobby / PLAY screen) instead of forgetting them. `Net.people` = the
  server's `online_people()` (id, real name, world; hellos in the last 75 s), refreshed after every hello and 2 s after
  any lobby presence change (`peopleSoon`); the lobby channel's presence is only a trigger (`presPeople`), used as the
  list itself only on an old server (`usePresence`). So the WORLD_MAX count, Friends online / "in WORLD" / Go, and the
  "is X online" checks can't be faked. Still self-reported: the sender of lobby messages (DMs, trade offers: `from` /
  `fn` in `N.lsend`); gold and items in trades are settled on the server anyway. 16 + 3 tests. Re-run schema.sql.

- Oct 25 2026 (build v): more moved to the server (owner: "what still comes from the game, put it on the server").
  - Messages, friend requests, trades, gifts, mail pings, gold_done: `N.lsend` calls `lobby_send(event, to, data)`
    (schema.sql, end): real sender (`from` = auth.uid(), `fn` = real name), 40 per 10 s, dm text cleaned to 120, data
    up to 4,000 chars, sent with realtime.send on `inbox:<receiver id>` (receive policy: only that player; no send
    policy, so only the server). Calls are queued (`lq`) so a trade's messages stay in order. `joinInbox` (after the
    lobby joins) listens there; once joined (`iJoined`) lobby broadcasts are ignored. Old server / inbox refused:
    `srvInbox` false -> old lobby broadcast. Old builds and new builds can't message each other: everyone must update.
  - Play time: `world_hello` adds the time since the last hello (at most 30 s, only if under 60 s ago) to
    `world_here.play_secs` per Manila day (`played_today`, `online_now`). `quest_play_check`: a daily quest claim (both
    claim_daily_quest versions) needs 5 min online today for gold, 15 min for a Balb Coin quest (GMs free). The quest's
    own counts and its kind (bc / gold) are still the game's.
  - `earn_gold`: coins only count while `online_now` (hello in the last 75 s); otherwise they go to `held` (logged).
    Old builds (no hello) get everything held: update the APK before re-running schema.sql on a live server.
  - Still the game's (needs a server-run game): ordinary items, drops, gifts' items, Mailbox letter items, the block
    count (rate-limited by LEVEL CHECK), quest counting.
  - 28 PGlite tests (+ 16 + 40 earlier) and 9 client tests (+ 12 earlier). Re-run schema.sql.

- Oct 25 2026 (build w): the daily quest's KIND comes from the server. `quest_kind_for(player id, Manila day)` (md5
  pick, 'bc' for 287 in 1,000 = the share of Balb Coin quests in questPool: 120 of 418 in Oct 2026; change the 287 if
  the pool's share changes a lot) is sent by `quest_today` as `kind`; both `claim_daily_quest` versions pay THAT kind
  whatever the game asks (the one-argument one now calls the two-argument one). quests.js: `questSync()` (after the
  player loads, on opening a teapot, on a new day) sets `questSrv` = { day, kind }; `todayQuest()` picks from the
  pool's quests of that kind (same hash); `quest.key` (k:id:n, saved) restarts the count when the picked quest
  changes. claimQuest shows the server's `kind` from the reply. Offline: the whole pool, as before. Still the game's:
  the quest's count. 126 PGlite tests (+ 26 / 16 / 40) and a page test. Re-run schema.sql.

- Oct 26 2026 (build a, owner):
  - Spam-jumping on Iron Bars / a platform made the player sink into it and pop back up ON OTHER PLAYERS' SCREENS: the
    in-between guess in `N.tick` (net.js) ignored gates and platforms. `remoteHits(x, y, w, h, name)` now treats a gate
    as solid unless `gatePass(i, name)` for that player, and `remoteLand` stops a falling guess on the top of a
    platform (`plat`) or a shut gate (only crossing it from above, like physics.js). The local player was fine.
  - Enter (keyboard) opens the world chat with the cursor in the box (input.js keydown; not while a window / pop-up
    is open, the bag, menu, shop...). Enter in the box still sends and closes.
  - Door sound on clicks of: Shop tabs, GM bag tabs, Menu tabs (Settings etc.), TOP UP GOLD / BALB COINS switch, and
    the SHOP, BAG, menu, Global Chat open / minimise buttons (one capture-phase listener at the end of sound.js,
    `TAB_SFX_SEL`).
  - Owner's Spawn (Gold Lock window / wrench player menu / Spawn all): the spike sound ('ouch') plays for the player
    sent back (`Net.onKick`, k 'spawn') and for the owner when it went through (`askKick`).
  - Log in: "Forgot password?" link under LOG IN (`#aForgot`, hidden on Register); for now it only toasts "coming
    soon" (owner: decide later how it resets; accounts have no real e-mail). The "Online: your account works on any
    device." note (`#aNote`) is gone.

- Oct 26 2026 (build b, owner):
  - Desert Machine (block 210, `weather.js`, Shop WORLD 10,000 gold, shop_prices tracked; HD art: glass dome with a
    sunset, the sun behind a red mesa, sand dunes). Weather 'desert' (after sunny in `currentWeather`; only one
    machine runs anyway): the owner's desert picture cut into layers by `art-source/background/desert_cut.py`
    (source `desert_source.png`) -> `assets/background/desert_far|big|front.webp`. Its own blue sky, sun, clouds and
    the ground strip (cacti, bushes, rocks, dirt) are gone; from row 722 the sand plain carries on (smooth sand with
    soft ridges). The SUNSET's own sky, sun and clouds stay behind it (owner). `DESERT_LAY` maps the hills' slots:
    bg_far -> desert_far, bg_big -> desert_big, bg_mid -> desert_front, bg_front not drawn (drawBg, render.js: `key`).
    The far layer is warmed 35% toward the sunset haze and continues under the rocks in its own colours, so nothing
    nearer shows when the layers slide. `drawSand()` (behind the world like snow / rain): warm grains blowing left in
    gusts, thicker near the ground, a few long wisps, a faint warm veil.
  - Swimming pose: in water (`inWater`) the player lies flat and paddles with the owner's 8 frames (sheet
    `art-source/character/swim_sheet.png`, cut by `swim_cut.py`: keyed off the dark glow, lined up on the head, head
    scaled to our head width 113 px, repainted per skin like sitBody: skin pixels x (standing face's common colour /
    sheet's)) -> `assets/character/<skin>/swim_00..07.png` (218 x 171), `IMG['swim_<skin>_<n>']`. `swimPose(c)` /
    `drawSwimming` at the end of gates.js, called from drawCharacter (not while dead / resting / punching / placing,
    not in `charPortrait`: `portrait: true`). 90 ms a frame moving, 150 ms still. Clothes repainted with
    `SWIM_BANDS` (outfitBody now takes `shirtX` / `feetX` columns); hats / hair / face items follow the head
    (`SWIM_HEAD`: eye position per frame); back items, auras and picture shirts (`over`) are not drawn while swimming.
  - Re-run schema.sql (desert_weather_machine price row). GAME_BUILD '2026-10-26 b'.

- Oct 26 2026 (build c, owner):
  - Sounds: `assets/sfx/laser.mp3` (owner's, art-source/sfx/laser-original.mp3; silence cut at -45 dB front / -62 dB
    end so the zap's tail stays, 0.36 s, 60 ms fade out) plays for every punch while wearing Red Visor / Laser Eyes
    (`startPunch`: laser over break / punch), and for other players' laser punches within 12 tiles (net.js punch
    event, 0.55). `assets/sfx/swim.mp3` (owner's, swim-original.mp3, 1.0 s) on every swim stroke (replaces the quiet
    jump) and about every 0.85 s while paddling sideways in water (`P.swimSfx`, physics.js). VOL laser 0.6, swim 1.
  - /facejoke (chat; anyone, anywhere; never sent, not in the chat list, no spam count; `chatCommand`): a prank face
    for `JOKE_MS` (5 s): `P.jokeUntil`, `jokeOn()`, sent as `jk` in the position message -> `r.joke`. The owner showed
    a well-known meme face as the reference; it was NOT copied (it is someone's copyrighted drawing): `jokePaint` /
    `jokeFace(skin)` (render.js, cached per skin, FACE_COLOR) is an ORIGINAL doodle on the face only: wink with laugh
    lines, one wide eye glancing back under a raised brow, a hooked nose, a lopsided grin with the tongue out, dimple,
    rosy cheek. Drawn over the face when standing / walking (wins over angry and talking), sitting (rest.js) and
    swimming (gates.js, moved by SWIM_HEAD). GAME_BUILD '2026-10-26 c'.

- Oct 26 2026 (build d, owner): /facejoke now shows the OWNER'S OWN face drawing (his picture on our head, kept as
  `art-source/character/face_joke_owner.png`): brows, round eyes glancing right, two nostrils, a big grin with teeth
  and a red tongue. `face_joke_cut.py` sorts its pixels into its colours (ink, white, mouth grey, red), shrinks each
  separately (ink thickened first so the lines survive) onto frame box x 38-108, y 42-99 ->
  `assets/character/face_joke.png` (118 x 215, `IMG.face_joke`). `jokeFace(skin)` fills ellipse (73, 70, 37 x 30)
  with the skin colour (hides the calm face, keeps the chin outline), then draws it. The earlier doodle `jokePaint`
  is gone. Still never copy the well-known meme face he first showed (someone else's drawing). GAME_BUILD '2026-10-26 d'.

- Oct 26 2026 (build e, owner):
  - Face covers: `coverFace(x, skin)` (render.js) paints the skin colour over x 34-106 / y 38-96 (+ x 37-101 to y 100),
    inside the head's outline, used by `jokeFace` and `blankFace`, so no piece of the old brows / eyes shows on any
    frame (owner saw a small stray mark beside the /facejoke eye). `face_joke_cut.py` also drops loose specks
    (< 8 px) from face_joke.png.
  - Blue Fire Eyes (`fire_eyes.js`, loaded after art/wear_face_back.js; WEAR entry in wear.js, face slot, `blank: true`,
    Shop WEAR 200 Balb Coins, price picked by Claude; shop_prices row tracked, re-run schema.sql): the face is wiped
    (`blankFace(skin)`, `blankFaceOn(c)`: no brows, eyes, mouth, no talking mouth or angry face; standing, walking,
    sitting (rest.js), swimming (gates.js)) and two glowing blue eyes the size of the normal ones (`FE_EYES` boxes in
    3 px cells, `FE_CELL`) burn with blue flames (3 swaying, flickering tongues per eye, tips bending back, embers,
    dark pixel outline, soft glow). 6 frames x 90 ms: `ANIM_N` (wear.js, id -> [ms, frames]) is read by `wearArt`.
    The /facejoke face wins over it while it shows (drawWorn skips a blank face item when `c.joke`).
  - GAME_BUILD '2026-10-26 e'.

- Oct 26 2026 (build f, owner):
  - Two chat faces now (`chatCommand`, social.js; never sent, not in the chat list): `/facejoke` = 'wacky' (the
    original doodle `jokePaint`, back in render.js: wink with laugh lines, wide eye under a raised brow, hooked nose,
    lopsided grin with the tongue out) and `/troll` = 'troll' (the owner's own drawing, face_joke.png). `P.jokeKind`,
    `jokeOn()` returns the kind or false, `jokeFace(skin, kind)`, `c.joke` = kind; position message `jk` 1 wacky /
    2 troll. The name "/troll" is only the command; the picture stays the owner's own drawing.
  - Blue Fire Eyes redrawn in the style of the owner's reference (a fire-eyes picture he showed): each eye is a blob of
    fire with no dark outline, white-hot core, light ring, blue ring, a crown of short jagged tips with indigo tips
    (the reference's red-on-orange, in blue), hand-drawn cell maps `FE_MAPS` (near eye 9 x 9 cells at (36, 46), far
    eye 6 x 9 at (82, 46), `FE_CELL` 4 px), 3 flame shapes played 0-1-2-1 (`FE_ORDER`, 110 ms, the eyes out of step),
    core cells flicker, a spark floats off now and then; soft glow behind. ANIM_N 8 frames.
  - GAME_BUILD '2026-10-26 f'.

- Oct 26 2026 (build g, owner: flames a little higher): Blue Fire Eyes' tallest tips are one cell (4 px) taller (a loop
  after FE_MAPS copies each frame's top row up one cell and turns the old tip cells into flame; the eyes themselves
  stay where they were). GAME_BUILD '2026-10-26 g'.

- Oct 26 2026 (build h, owner): Red Fire Eyes (`red_fire_eyes`, face slot, `blank`, Shop WEAR 200 Balb Coins like the
  blue ones; shop_prices row, re-run schema.sql): the same FE_MAPS drawing in the reference's own colours
  (`FE_COL_RED`: white-hot, yellow, orange, red tips) with a warm glow (`FE_GLOW.red`); `paintFireEye(x, m, f, k,
  col, glow)`. GAME_BUILD '2026-10-26 h'.

- Oct 26 2026 (build i, owner):
  - Faceless Head (`faceless_head`, HAIR slot, `blank: true`, Shop WEAR 20,000 gold, price picked by Claude;
    shop_prices row, re-run schema.sql): the bald head with no brows / eyes / mouth (`blankFaceOn(c)` now looks at the
    hair item, then the face item). No art; its icon is the peach head with the face wiped (`wearIcon` wrapped at the
    end of fire_eyes.js, cached once the image is loaded).
  - Blue / Red Fire Eyes are ONLY the eyes now (no `blank`); wear them with the Faceless Head for the blank look.
    Icons are just the fire (iconBox [34, 128, 76, 76]).
  - Face items always stay on top: `drawWorn` draws the face item over a /facejoke or /troll face too (the joke
    face's nose / mouth show, the worn eyes / glasses overlap it).
  - GAME_BUILD '2026-10-26 i'.

- Oct 26 2026 (build j, owner: "angle diaper at pacifier na kulay blue, short yung diaper"; read as a baby diaper):
  - Blue Diaper (`blue_diaper`, pants slot, Shop WEAR 5,000 gold): `short: 176` on a WEAR pants entry = below that body
    row the jeans' legs become bare legs in the player's own skin colour (`legSkin(key)` reads the skin from the
    outfitBody key, FACE_COLOR; jeans' light / shade kept), so it is short; swimming uses `SWIM_BANDS.shortX` (92:
    left of it = legs). pat 'diaper': light waistband (y < 145) and leg cuffs (last 3 rows), soft middle line.
  - Blue Pacifier (`blue_pacifier`, face slot, Shop WEAR 5,000 gold; `baby.js`, after fire_eyes.js): `PACIFIER` cell
    map (2 px cells, top-left (68, 84)) over the mouth: blue shield with shine and outline, white ring handle forward.
  - Prices picked by Claude; shop_prices rows (re-run schema.sql). GAME_BUILD '2026-10-26 j'.

- Oct 26 2026 (build k, owner):
  - New wear slot MASK (`WEAR_SLOTS` ... 'face', 'mask', 'hair' ...; `SLOT_NAME.mask`): for things that change the head
    itself, so hair / hats / face items still show. Faceless Head moved there (`slot: 'mask'`); `blankFaceOn` checks
    mask, hair, face. `setWorn` (worlds.js) now puts a saved item into the slot it belongs to today (old saves had the
    Faceless Head under hair); if that slot is taken it goes back into the bag. The Wearing column and the Mannequin
    get the Mask box automatically (EQ_SLOTS).
  - Golden Diaper (pat 'gold': diagonal shine bands, bright waistband / cuffs; Shop WEAR 50,000 gold) and Diamond
    Diaper (pat 'diamond': triangle facets in 3 icy tones with white glints; Shop WEAR 100 Balb Coins; little blue
    four-point sparkles twinkle round the hips: `drawCharacter` wrapped in baby.js, also when swimming). Both `short:
    176` like the Blue Diaper (bare legs). The owner pointed at the wiki pages of these items: only the idea (gold /
    diamond pants-slot diaper, blue sparkles) was used; the pictures are our own pixel patterns. Prices picked by Claude;
    shop_prices rows (re-run schema.sql).
  - Blue Pacifier redrawn to the owner's reference picture: small flat teal pacifier, no outline, darker middle, two
    light glints, nub forward, soft shadow (`PACIFIER` map at (62, 88), 2 px cells).
  - GAME_BUILD '2026-10-26 k'.

- Oct 26 2026 (build l, owner: "the diaper still looks like shorts"): diapers are a SHAPE now, like his reference
  pictures (a wide puffy crescent): `diaper: true` on the WEAR entry (replaces `short`). outfitBody measures the
  jeans' width per row (`jeansSpans`) and `diaperIn(spans, x, y)` keeps the jeans full width over the hips down to
  `DIAPER_BODY` (156), then curves in (u^2) to `DIAPER_CROTCH` (0.42) of the width at `DIAPER_BOTTOM` (178): 3 light
  puffy front, 2 inside, 1 darker edge (x 0.6), 0 bare leg (skin, smooth shade). Diaper shading is smoothed so the
  jeans' seams don't show; dark seam / leg-gap pixels inside the shape are painted over. Swimming still uses
  `SWIM_BANDS.shortX`. Patterns: gold = plain gold + square glints, diamond = 8 px triangle facets (white / ice /
  light blue), blue = plain. GAME_BUILD '2026-10-26 l'.

- Oct 26 2026 (build m, owner: "pangit, alisin muna"): Blue / Golden / Diamond Diaper TAKEN OUT of the game (WEAR
  entries, Shop, shop_prices rows, the diamond sparkle wrapper in baby.js). A save that still has one: `setWorn`
  skips it, `cleanInv` drops it from the bag. outfitBody still supports `diaper: true` pants (jeansSpans /
  diaperIn) and the 'gold' / 'diamond' / 'diaper' pixel patterns, unused for now. The Blue Pacifier stays.
  Re-run schema.sql (its shop_prices delete removes the diaper rows). GAME_BUILD '2026-10-26 m'.

- Oct 26 2026 (build n, owner): NEW DEFAULT LOOK. The body pictures still have blue jeans and white shoes, but
  `outfitBody` now repaints them when nothing is worn there: no pants = WHITE BRIEFS + bare legs (`briefsIn`: full
  width over the hips to `BRIEF_TOP` 156, curving in to `BRIEF_CROTCH` 0.3 at `BRIEF_BOTTOM` 174, grey edge; the jeans'
  dark seams inside painted over; legs in the player's skin with the jeans' light/shade, `legSkin(key)`), no shoes =
  BLACK FLIP-FLOPS (`shoeCols` + `flipFlop`: dark sole on each foot's bottom rows with a lit edge, a thong strap across
  the top middle, bare foot elsewhere). Poses via `bands.pose`: standing / walking / punching (BODY_BANDS), 'sit'
  (SIT_BANDS: briefs patch at the top middle, shoes = soles towards you), 'swim' (SWIM_BANDS: briefs right of
  shortX). So outfitBody now ALWAYS repaints (cached per frame + outfit) unless the shirt is empty and both pants and
  feet are `keep` items.
  - The old default clothes are recipe wearables with `keep: true` (the picture's own jeans / shoes, no repaint):
    Blue Jeans (`blue_jeans`) = Blue Block + Wood Block, White Sneakers (`white_sneakers`) = Dirt + White Block
    (Balbtopia recipes, 240 s trees; farming.json + SPLICE). Every other pants / feet item recolours as before.
  - The diaper code (jeansSpans is kept for the briefs) and its gold / diamond / diaper patterns are gone.
  - Existing players now show the new default look too (they own no Blue Jeans yet).
  - GAME_BUILD '2026-10-26 n'.

- Oct 26 2026 (build o, owner: "use my picture itself, just animate it"): the STANDING FRAMES of every skin are now the
  owner's own picture (`art-source/character/base_owner.png`: white tank top, white briefs, bare legs, black
  flip-flops), cut by `base_cut.py` -> `<skin>/idle_open|half|closed.png`, `punch_body.png`,
  `walk_stride_00..11.png` (the old jeans frames are kept in `art-source/character/old_frames/`). Fit: its head onto
  our head (x 2-116, rows 2-108), the body below to the feet at row 213 (lines up with the old frames, so hats / hair /
  face items / talking / arm cut-outs still fit). Walk: legs sheared from the hips (LEG_TOP 170), 8 px stride, the
  forward foot lifts 3 px, body bob = old WALK_BOB.stride / 2, arms swing 3 px the other way; thin gaps the cuts open
  are filled. Blinks = eyelids drawn over the open eyes. Punch body = idle minus the front arm. Skins recoloured like
  sit / swim. The walk_step_* files are still the old ones (unused: everyone walks with strides).
  - Clothes on the standing frames go by MASKS (`assets/character/mask_idle|punch|walk_00..11.png`: R legs + briefs,
    G feet): `bodyMask(key, im)` picks the mask from the outfitBody key (walk_<skin>_<n>, punch_..., else idle),
    `outfitMasked` paints pants over legs + briefs and shoes over the feet (outlines kept), shading measured against
    the skin (`legSkin`) or the white briefs so every skin gets the same colour; shirts as before. With nothing worn
    the frame is drawn as it is. Sitting / swimming still use the old pictures with the briefs / flip-flop repaint
    (`bands.pose`).
  - Blue Jeans / White Sneakers are ordinary recolouring items now (no `keep`).
  - GAME_BUILD '2026-10-26 o'.

- Oct 26 2026 (build p, owner sent his own Diamond / Golden Diaper pictures, "add to wear"): the diapers are BACK, as
  his pictures (`diaper.js`, after baby.js). His 8 walking frames per diaper (porcelain, 118 x 215, same drawing,
  only the diaper's colours differ) are in `art-source/character/diaper_owner/`; `diaper_cut.py` makes
  `<skin>/diaper_walk_0..7.png` (walking bodies, skin recoloured like base_cut), `dmask_walk_0..7.png` (R diaper,
  G feet, for shirts / shoes), `items/<kind>_diaper_0..7.png` (the diaper alone per frame) and
  `items/<kind>_diaper_idle.png` (frame 0's diaper moved onto the standing frame; covers the white briefs).
  - Walking in a diaper: render.js uses `diaperFrame(c, wf)` (12-step cycle -> his 8 frames, head bob `DIAPER_DY`
    so hats / face follow), then `drawDiaper` lays the diaper over the body. Standing / blinking / punching / tool
    swing: our frame + the idle diaper. Sitting / swimming: no diaper drawn (briefs). Mannequin: not shown yet.
  - `outfitBody` gets no pants for a diaper; `bodyMask` knows the `dwalk_` keys; `wearIcon` = the diaper cropped.
  - Shop WEAR: Golden Diaper 50,000 gold, Diamond Diaper 100 Balb Coins (prices picked by Claude, same as build k);
    shop_prices rows (re-run schema.sql). GAME_BUILD '2026-10-26 p'.

- Oct 26 2026 (build q, owner):
  - Diamond Diaper renamed ANGEL DIAPER, Golden Diaper renamed WISDOM DIAPER (names only; ids stay `diamond_diaper` /
    `golden_diaper` and the picture files stay diamond_* / golden_*).
  - The diaper is now laid over the body INSIDE `outfitBody` (diaper.js wrapper, `diaperPart(key)`), so every body
    gets it: walking (his frames), standing / punching / swinging / sleeping / ghost / MANNEQUIN (idle diaper), and
    SITTING (`<kind>_diaper_sit.png`, 198 x 215 like the sitting picture, made by
    `art-source/character/diaper_sit_cut.py` from `sit_briefs_porcelain.png`: his diaper's pixels on a puffy mound
    under the shirt, left see-through over the hands and flip-flop soles so they stay in front). Swimming: none.
    render.js only swaps in his walking frames (`diaperFrame`).
  - 20 new blocks with 64 x 64 art (`blocks64.js`, after steel.js; pix64Canvas; NEWART / SHOP_ICON set to the
    picture), blocks 211-230, Balbtopia recipes (farming.json + SPLICE), prices none (recipes only):
    solid: Crystal Block = Glass Block + Ice, Ruby / Emerald / Amethyst Block = Red / Green / Purple Block + Crystal
    Block (faceted gems, `gem64`), Marble Checker Floor = Marble Block + Black Block, Cobblestone = Rock + Sidewalk,
    Mossy Cobblestone = Cobblestone + Grass (stone cells wrap, so blocks join), Cloud Block = White Block + Bubble
    Wrap, Candy Cane Block = Sugar Cane + Lollipop, Chocolate Block = Dark Brown Block + Sugar Cane, ABC Toy Block =
    A Block + Wood Block, Wooden Crate = Wood Block + Barrel; walk-through: Angel Statue = Marble Block + Cloud Block,
    Wisdom Owl = Golden Block + Bookcase, Baby Crib = Bed + Picket Fence, Baby Bottle = Glass Pane + White Block,
    Teddy Bear = Brown Block + Bubble Wrap, Rubber Duck = Yellow Block + Water Bucket, Crystal Cluster = Crystal
    Block + Rock, Baby Mobile = Lantern + Cloud Block (hangs from the top of its tile). Names / recipes picked by Claude.
  - GAME_BUILD '2026-10-26 q'.

- Oct 26 2026 (build r, owner: "more blocks, and steel + spike that opens and closes when clicked"):
  - `blocks64b.js` (after blocks64.js, same 64 px painters + `cells64` wrapping Voronoi, `bricks64`), blocks 231-246.
  - SPIKE GATE (231) = Steel Block + Death Spikes: steel frame (`SPG_FRAME`) + spiked shutter (`SPG_SHUTTER`).
    Punch = open / shut (`toggleSpikeGate`, portcullis sound, toast; only with realAccess like the Disco Ball; each
    punch still counts towards breaking). State = vari bit `SPIKE_OPEN` 64 (saved / synced; new gates are shut).
    `BLOCK[231].shut(i)`: world.js solidAt treats any block with `shut` as solid while it returns true; physics.js
    side probes (left / right only, not standing on top) hurt like a Cactus while shut. Drawn by a drawNewBlock
    wrapper: shutter eased up into the housing (`spikeSlide`, 3 openings / s), clipped under the housing.
  - Solid: Sapphire Block = Blue Block + Crystal Block, Topaz Block = Orange Block + Crystal Block, Obsidian (9 hits) =
    Lava + Dark Cave, Gold Bricks = Golden Block + Bricks, Ice Bricks = Ice + Bricks, Hay Bale = Barn Block + Grass,
    Gift Box = Red Block + Wooden Crate, Magma Block (does NOT burn) = Lava + Cobblestone, Pastel Tiles = Ceramic Tile
    + Cloud Block. Walk-through: Treasure Chest = Wooden Crate + Golden Block, Baby Rattle = Lollipop + Baby Bottle,
    Rainbow (`rainbow_arch`) = Rainbow Block + Cloud Block, Golden Trophy = Golden Block + Flower Pot, Snowman = Ice +
    White Block, Bonsai Tree = Flower Pot + Bush. Names / recipes picked by Claude.
  - GAME_BUILD '2026-10-26 r'.

- Oct 26 2026 (build s, owner: "about 30 more blocks; a chest that opens / closes: items in it vanish when shut, come
  back when opened; a stove that works the same"):
  - BIGGER BLOCK NUMBERS: `fg` is a Uint16Array (world.js). Saves keep `fg` ONE byte per tile (the server's lock
    guards and the Mailbox check read those bytes): 0-254 as is, 255 = "extended", and the new `fgx` (b64, one byte
    per tile) holds number - 254 (blocks 255-509). `fgBytes` / `setFgBytes` (worlds.js); old saves have no fgx; an
    unknown extended number loads as empty. schema.sql `alock_guard` / `alock_area_only` copy the fgx bytes of guarded
    / allowed tiles like fg (tested on a local Postgres 16) -> RE-RUN schema.sql. Realtime `tiles` messages carry
    plain numbers. Players on older builds would see blocks >= 256 wrong: everyone needs build s.
  - `blocks64c.js` (after blocks64b.js), blocks 247-276, Balbtopia recipes:
    CHEST (`storage_chest`, 247) = Wooden Crate + Steel Block, STOVE (248) = Steel Block + Fireplace: punch = shut /
    open (realAccess like the Spike Gate; door sound; toast says how many items are inside). vari bit STORE_SHUT (64;
    new = open). While shut, drops whose centre is on the tile are hidden (render.js) and can't be picked up
    (physics.js): `dropHidden(d)`. Drops stay in the world's drop list (saved / synced as usual). Pictures: closed /
    open (`CHEST_OPEN_PIC`, `STOVE_OPEN_PIC`), drawn by a drawNewBlock wrapper.
    Solid: Rose Quartz Block = Crystal Block + Rose, Onyx Block = Black Block + Crystal Block, Terracotta Tiles = Bricks
    + Sand, Sandstone Bricks = Sandstone + Bricks, Cherry Wood Planks = Wood Block + Cherry Blossom, Bamboo Block =
    Grass + Sugar Cane, Cheese Block = Yellow Block + Honeycomb Block, Cookie Block = Chocolate Block + Sand, Jelly
    Block = Candy Cane Block + Water Bucket, Starry Night Block = Dark Blue Block + Crystal Block, Circuit Block =
    Steel Block + Green Block, Snow Block = Ice + Cloud Block, Leaf Block = Foliage + Grass, Slate Tiles = Cobblestone
    + Sidewalk. Walk-through: Fridge = Ice + Steel Block, Birthday Cake = Candy Cane Block + Chocolate Block,
    Grandfather Clock = Wood Block + Golden Block, Floor Lamp = Lantern + Wood Block, Piggy Bank = Pastel Tiles +
    Golden Block, Christmas Tree = Bonsai Tree + Gift Box, Jack-o'-Lantern = Orange Block + Torch, Campfire (doesn't
    burn) = Wood Block + Lava, Globe = Blue Block + Wooden Table, Telescope = Steel Block + Glass Pane, Toy Robot =
    Steel Block + ABC Toy Block, Rocking Horse = Teddy Bear + Wood Block, Baby High Chair = Wooden Chair + Baby
    Bottle, Baby Stroller = Baby Crib + Steel Block. Names / recipes picked by Claude.
  - GAME_BUILD '2026-10-26 s'.

- Oct 26 2026 (build t, owner: "the campfire's fire just goes out, the lamp's light just goes out; make more blocks"):
  - `blocks64d.js` (after blocks64c.js and liven.js). Campfire / Floor Lamp: punch = off / on (ANIM_TOGGLE, bit
    ANIM_OFF via toggleAnim; anyone can switch them like the Torch; hits 3). Campfire: 4 dancing flame frames + the
    Torch's warm 'glow' with embers; off = charred logs, ash, two dull embers, a puff of smoke when put out and a wisp
    now and then. Floor Lamp: lit shade + a soft warm pool of light ('lamp' liveFx, drawLiveFx wrapper); off = dim
    shade, no light. Neither hurts.
  - Blocks 277-306, Balbtopia recipes (ids as in B64D; names / recipes picked by Claude):
    solid: Stained Glass = glass_block + rainbow_block, Mosaic Tiles = ceramic_tile + blue_block, Granite Block = rock + marble_block, Red Carpet = red_block + flowery_wallpaper, Wool Block = cloud_block + barn_block, Coral Block = seaweed + rose, Mushroom Block = mushroom + orange_block, Watermelon Block = green_block + apple, Ice Cream Block = snow_block + candy_block, Glow Block = neon_lights + crystal_block, Diamond Plate = steel_block + sidewalk, Rusty Metal = steel_block + water_bucket, Cardboard Box = wooden_crate + brown_block, White Bricks = bricks + white_block, Gingerbread Block = cookie_block + candy_block;
    walk-through: Fountain = cobblestone + water_bucket, Scarecrow = hay_bale + jack_o_lantern, Park Bench = wood_block + iron_bars, Potted Fern = flower_pot + leaf_block, Tulip Pot = flower_pot + rose, Beach Umbrella = rainbow_block + wooden_platform, Arcade Machine = circuit_block + black_block, Retro TV = circuit_block + glass_pane, Guitar = cherry_planks + note_block, Easel = wood_block + painting_dink_duck, Bean Bag = bubble_wrap + red_block, Toy Car = toy_block + red_block, Balloon Bunch = das_red_balloon + rainbow_block, Baby Bath = bathtub + rubber_duck, Diaper Stack = cloud_block + baby_bottle.
  - GAME_BUILD '2026-10-26 t'.

- Oct 26 2026 (build u, owner, with a picture of a cloud tile: plain inside, a puffy cloud border; "blocks next to
  each other combine, the curve in the middle goes away; neon lights too, circle to rectangle, up / down / left /
  right"): `joinblocks.js` (after blocks64d.js). `joinMask(x, y)` = same-block neighbours (4 sides + diagonals);
  `joinKey` keeps a diagonal only when both sides next to it join; pictures are made per key (64 px, cached).
  - Cloud Block: plain white inside, puffs (big 11 / small 8.5 every 32 px, on a grid shared by all tiles, tops
    inside the tile so the edge is scalloped) only on open sides, a big puff in outside corners, a small one in
    inside corners (two joined sides, diagonal missing); outline only where the cloud meets something else.
  - Neon Lights (block 68): `depth(i, j)` = distance in from the group's outer edge (open sides, outside corners
    rounded with radius 32, inside corners round the missing diagonal); pink tube at depth 7, cyan at 17, dark
    panel inside, see-through outside: alone = a round sign, a row = a capsule, 2 x 2 = rounded square, etc.
  - Both: `BLOCK.edge` removed, the lone picture is NEWART / SHOP_ICON. Collision is still the full square.
  - GAME_BUILD '2026-10-26 u'.

- Oct 26 2026 (build v, owner):
  - Cloud Block whiter: puffs white with only a faint blue shade (`CLOUD_PUFF`), softer outline `CLOUD_OL`, inside
    near-white. Neon Lights SQUARE, not round: outside corner radius `RAD` 10 (was 32), so a lone block is a square
    sign and groups are rectangles / L / plus shapes with slightly rounded outer corners.
  - `blocks64e.js` (after joinblocks.js), blocks 307-326, Balbtopia recipes (names / recipes picked by Claude):
    solid: Capiz Window = Glass Pane + White Bricks, Nipa Thatch = Hay Bale + Bamboo Block, Banig Mat = Wool Block + Rainbow Block, Pearl Block = Coral Block + Crystal Block, Hexagon Tiles = Ceramic Tile + Honeycomb Block, Mossy Bricks = Bricks + Leaf Block, Quilt Block = Wool Block + Flowery Wallpaper, Steel Grate = Iron Bars + Steel Block, Gold Coin Pile = Gold Bricks + Piggy Bank, Galaxy Block = Starry Night Block + Amethyst Block;
    walk-through: Parol = Lantern + Rainbow Block, Halo-Halo = Ice Cream Block + Glass Pane, Coconut Tree = Leaf Block + Sand, Electric Fan = Steel Block + Cloud Block, Rice Cooker = Stove + White Block, Bubble Tea = Baby Bottle + Chocolate Block, Basketball Hoop = Steel Block + Orange Block, Cactus Pot = Flower Pot + Cactus, Hammock = Wool Block + Bamboo Block, Toy Rocket = Toy Robot + Glow Block.
    The Parol glows (the Floor Lamp's 'lamp' light), the Electric Fan's blades spin (4 frames, `FAN_PICS`).
  - GAME_BUILD '2026-10-26 v'.

- Oct 26 2026 (build w, owner: "change the Air Duct into an air exhaust, steel, a fan in the middle that spins; more
  blocks"): `blocks64f.js` (after blocks64e.js).
  - Air Duct (background 29, id `air_duct` kept) is shown as AIR EXHAUST (ITEMS name / seed name / desc changed):
    64 px steel housing (bevelled frame, 4 screws), round shroud, guard grille, 5-blade fan; 8 frames
    (`EXHAUST_PICS`, 45 ms each) via a `bgImage` wrapper, so every Air Exhaust background spins (all in step).
  - Blocks 327-346, Balbtopia recipes (names / recipes picked by Claude):
    solid: Copper Block = Copper Plumbing + Steel Block, Marble Pillar = Marble Block + White Bricks, Basalt = Obsidian + Rock, Dark Oak Planks = Wood Block + Black Block, Pool Tiles = Ceramic Tile + Water Bucket, Donut Block = Cookie Block + Pastel Tiles, Moon Rock = Rock + Starry Night Block, Toy Bricks = ABC Toy Block + Bricks, Frost Block = Snow Block + Crystal Block, Vine Wall = Leaf Block + Stone Wall;
    walk-through: Air Conditioner = Air Exhaust + Fridge, Water Dispenser = Water Bucket + Fridge, Karaoke Machine = Boombox + Retro TV, Banana Tree = Leaf Block + Yellow Block, Fruit Basket = Apple + Barrel, Lucky Cat = Piggy Bank + White Block, Snow Globe = Snowman + Glass Pane, Bird Cage = Iron Bars + Sunflower, Gaming PC = Circuit Block + Retro TV, Cupcake = Birthday Cake + Cherry.
    The Snow Globe's snow falls (4 frames, `GLOBE_PICS`).
  - GAME_BUILD '2026-10-26 w'.

- Oct 26 2026 (build x, owner: "marble pillar should combine when I put one above / below; more blocks; update the
  RECIPES world"): `blocks64g.js` (after blocks64f.js).
  - Marble Pillar joins up / down: `JOIN_PIC.marble_pillar` (joinblocks.js draws it) picks one of `PILLAR_PICS` by
    the up / down neighbours: capital only on the top block, base only on the bottom one, the shaft runs through.
  - Blocks 347-366, Balbtopia recipes (names / recipes picked by Claude):
    solid: Sakura Leaves = Leaf Block + Cherry Blossom, Autumn Leaves = Leaf Block + Orange Block, Diner Tiles = Marble Checker Floor + Red Block, Caramel Block = Chocolate Block + Sugar Cane, Disco Floor = Disco Ball + Pastel Tiles, Aquarium Glass = Fish Tank + Glass Block, Ancient Ruins = Sandstone Bricks + Vine Wall, Royal Velvet = Amethyst Block + Red Carpet, Camouflage Block = Leaf Block + Dark Oak Planks, Solar Panel = Circuit Block + Glass Block;
    walk-through: Ice Cream Cart = Ice Cream Block + Baby Stroller, Desk Lamp = Floor Lamp + Steel Block, Monstera Plant = Potted Fern + Leaf Block, Unicorn Plush = Teddy Bear + Rainbow Block, Drum Set = Drum Note + Steel Block, Microphone Stand = Karaoke Machine + Steel Block, Traffic Cone = Orange Block + White Bricks, Fire Hydrant = Red Block + Water Dispenser, Pirate Flag = Skeleton + Wooden Platform, Wishing Well = Stone Wall + Water Bucket.
    Animated: Disco Floor (tiles light up in turns), Aquarium Glass (fish swim); the Desk Lamp gives a little light.
  - RECIPES world: up to 16 shelves now (was 10; signs.js buildRecipesWorld), about 750 recipes fit; version tag
    L11 so it rebuilds. Checked: all 404 recipes get a sign + Display Box / Mannequin (the Mystery Door lists up to
    QD_MAX 600).
  - GAME_BUILD '2026-10-26 x'.

- Oct 26 2026 (build y, owner: "is there really a line in the pillar? it should be continuous; make wearable weapons"):
  - The lines in the pillar preview were only gaps in Claude's test picture; in the game a stack is seamless
    (checked with 4 stacked in a world). No code change.
  - `weapons.js` (after blocks64g.js; uses art/tools.js `hdtSprite` / `hdtSeg` / `hdtDisc` / `HDT_ART`): 10 hand
    weapons added to TOOLS (`weapon: true`, `blade: true`, bonus 0, just for show; hold in the hotbar or the Hand slot,
    swung when you punch). Fire / Ice / Golden / Plasma Sword have `sparkle` colours, so hits throw sparks
    (toolSparkles). 32 px 1 px art, grip at the bottom left like the Sword. Balbtopia recipes (360 s trees):
    Katana = Sword + Steel Block, Fire Sword = Sword + Lava, Ice Sword = Sword + Ice, Golden Sword = Sword + Golden
    Block, Plasma Sword = Sword + Neon Lights, Battle Axe = Steel Block + Wood Block, War Hammer = Steel Block +
    Barrel, Spear = Wooden Platform + Death Spikes, Bolo = Sword + Bamboo Block, Arnis Stick = Bamboo Block + Red
    Block. Not sold in the Shop. Names / recipes picked by Claude.
  - GAME_BUILD '2026-10-26 y'.

- Oct 26 2026 (build z, owner: "more", in the style of the hand items of the game he copies; he asked that its name is
  NOT written in the code for these): `weapons2.js` (after weapons.js), 12 more hand items, same system as
  weapons.js (TOOLS, `hdtSprite` art, `hdtArc` helper for curved blades / bows; `sparkle` = sparks on hits).
  Balbtopia recipes (360 s trees): Hand Scythe = Bolo + Grass, Leaf Blower = Electric Fan + Leaf Block,
  Oil-paper Umbrella = Beach Umbrella + Bamboo Block, Staff of S'mores = Campfire + Cookie Block, Death Scythe =
  Hand Scythe + Skeleton, Heartbow = Rose + Spear, Fire Wand = Torch + Crystal Block, Ice Wand = Ice + Crystal
  Cluster, Chainsaw = Battle Axe + Circuit Block, Water Gun = Water Bucket + Toy Car, Dragon Hand = Fire Sword +
  Obsidian, Thunder Hammer = War Hammer + Glow Block. GAME_BUILD '2026-10-26 z'.

- Oct 26 2026 (build z2, owner): `handfx.js` (after weapons2.js) makes three hand items work:
  - Chainsaw: the chain runs while held (6 frames `CHAINSAW_PICS`, toolSprite wrapped; motor shakes, exhaust puff).
  - Water Gun: a click (act wrapper, 140 ms apart) sprays 6 water drops at the pointer (`SHOTS`, gravity, stop at a
    solid block / player with a splash). It NEVER touches blocks. The first drop that reaches another player calls
    Net.hit (they are pushed away like a punch) unless a Punch Blocker is on (`jammed(PUNCH_JAMMER)`; the receiver's
    gotHit checks it too).
  - Heartbow: a click (380 ms apart) shoots an arrow (heart tip) at the pointer; a player it reaches is knocked back
    (same Punch Blocker rule); clicking a block also punches it normally (falls through to the old act: reach,
    locks, damage). Clicking right on a player: only the arrow hits (no extra punch).
  - Others see the shots: new realtime event `shot` { id, k: 'water' | 'arrow', x, y, tx, ty } (net.js
    N.sendShot / N.onShot); only the shooter decides hits. Shots are drawn in the drawLiveFx wrapper.
  - GAME_BUILD '2026-10-26 z2'.

- Oct 26 2026 (build z3, owner): handfx.js additions.
  - Heartbow animation: `BOW_PICS` idle (arrow nocked) / draw (string pulled back, 90 ms after a shot) / twang (no
    arrow, string wobbles) / shot (no arrow) until BOW_RELOAD 420 ms. toolSprite('heart_bow') picks by the character
    being drawn (`bowWho`, set by a drawCharacter wrapper): `P.bowT` for you, `r.bowT` from their 'shot' event.
  - DOORS FIRST with hand items (owner: weapons, Water Gun, Heartbow, Chainsaw, anything but pickaxes / shovel,
    `doorFirstTool`): standing in the main door and clicking it = the main door (exitToLobby / world list in the
    lobby), even with another player there; standing in any other door and clicking it = the act from before the
    Water Gun / Heartbow wrapper (`actNoShot`: useDoor, Mystery Door list). Not standing in it: the item works as
    usual (the Water Gun sprays whoever is at the door). Tested: water gun / heartbow / chainsaw / katana on the main
    door open it with no shot; off the door the water gun sprays it.
  - GAME_BUILD '2026-10-26 z3'.

- Oct 27 2026 (build '2026-10-27 a', owner, handfx.js):
  - Water Gun / Heartbow shots fly STRAIGHT (no gravity) to the clicked point and stop there (`left` = distance);
    the point is kept inside the break / place square (`clampAim`: REACH round your tile, +1 with Red Visor / Laser
    Eyes). The Heartbow only punches a block when the click wasn't moved by the limit and no player is there.
  - Aiming pose (`aim` = { t, x, y }, `AIM_MS` 520): after a shot the arm is held straight out with the gun / bow
    pointed at the target (drawPunch with a fake `place` at `AIM_ARM` px; the swing / hold are hidden). Others get it
    from the 'shot' event. The local player is drawn from a NEW object each frame (render.js), so its `aim` / `bowT`
    (and the guitar timers) are copied from / kept on `P` in the drawCharacter wrapper; before this the bow's
    draw / twang animation never showed for yourself.
  - Heartbow art redone to the owner's picture (`bowPic`): steel blade tip, heart (red / orange / yellow) at the back,
    dark green-grey limbs crossing at the grip; idle / draw / shot frames; flying arrow matches. Icon from the same.
  - Leaf Blower: held (hand or Hand slot) and standing still on the ground for `LB_WAIT` (2 s) -> played like a guitar
    across the body with a strumming hand (`drawGuitar`), coloured music notes float up (`NOTES`, `NOTE_COLS`).
- Oct 27 2026 (build b, owner): the aiming pose is GONE again: Water Gun and Heartbow both swing in the BACK hand
  like before (P.punch + sendPunch); shots still stop at the clicked point inside the reach. The bow's draw / twang
  frames show on the swing. Leaf Blower guitar: the normal hold (the real hand over the blower), the arm rocking a
  little (strum), the mouth moving with the chat mouth shapes (drawTalk wrapper, `guitarC`); notes as before.
  Floating item drops: `drawDropBox` (end of render.js): the item in a small bevelled light frame, the amount
  bottom-right only when more than 1 (one drop still holds at most DROP_STACK 200; more spills into new drops).
- Oct 27 2026 (build c, owner): Heartbow drawn x1.4 (`BOW_BIG`) and held by its grip (`BOW_GRIP` 12.5, 19.5, the
  middle of the arc), the arm over it (drawArmWithTool wrapper, handfx.js). Leaf Blower guitar is horizontal
  (toolTurn 0.785). Thunder Hammer is now just "Hammer" (id `thunder_hammer` kept): no lightning, no sparkle.
- Oct 27 2026 (build d, owner's sketch): the Heartbow while just held is turned further right (`BOW_HOLD_TURN` 1.9
  instead of TOOL_TURN): string on top, arc below, arrow pointing down-right. Swing unchanged.
- Oct 27 2026 (build e, owner):
  - Heartbow is now FEATHER BOW (id `heart_bow` kept): white feathers (fletching) at the arrow's back instead of the
    fire heart, on the bow picture and the flying arrow; held a little up and right (`BOW_NUDGE` 5, -6 body px) so
    the hand is on the arc.
  - Spike Gate: touching a shut one no longer hurts (side probes removed). Being inside its tile when it shuts =
    death (`step`, physics.js, checked BEFORE moving since the collision would push you out). Open: harmless.
  - Chest / Stove (blocks64c.js `storeWatch`): a drop landing on a SHUT one floats in sight; only drops on it at the
    moment it goes open -> shut are kept inside (`d.stored`, hidden); opening shows them. Drops on a shut Chest /
    Stove / Spike Gate can't be picked up (`dropShutIn`, physics.js). Each game watches the tile per drop (`d.ss`);
    world-loaded drops (minAge 0) in a shut one count as inside. `spawnDrop` never tops up a stored drop.
- Oct 27 2026 (build f, owner):
  - Spike Gate redrawn after his picture (changed a little): pale steel frame, frowning brow with two glowing red
    slanted eyes, a sill; shut = dark mouth of interlocking white fangs (`SPG_TOP` down, `SPG_BOT` up, rows
    `SPG_IN` 16-54); opening pulls the jaws 15 px apart (fang tips still show at top and bottom).
  - Jumping pose (`jump.js`, after handfx.js): the owner's jump sheet (`art-source/character/jump_sheet.png`, his 4th
    figure unused) cut by `jump_cut.py` -> `<skin>/jump_00..02.png` (198 x 295 = standing frame + 40 px on the sides
    and top, 80 below; head on the standing head, crouch 12 px lower: `JUMP_INFO.hdy`). 0 crouch (first 110 ms in the
    air, 100 ms after landing when not walking), 1 going up (vy < -140), 2 top / falling. Clothes via outfitBody with
    per-frame bands (pose 'jump'; briefsIn takes `bands.bt` / `bb`). Not while punching / placing / resting /
    swimming; a held tool isn't drawn mid-jump.
  - Jetpack flies: hold jump in the air (vy > -160) -> climbs at `JET_UP` with flame + smoke particles; `JET_FUEL` 5 s
    in all, refilled after `JET_REFILL` 5 s without flying; fuel bar over your head while not full (local only).
- Oct 27 2026 (build i, owner): swimming up is smooth: no stroke impulse in water any more (also not from the
  bottom); holding jump in water accelerates you up (`SWIM_ACC` 380) to at most `SWIM_UP` (-105 px/s), physics.js.
  The swim sound / splash still play on the press.
- Oct 27 2026 (build j, owner):
  - Diapers show while jumping: `art-source/character/diaper_jump_cut.py` makes `items/<kind>_diaper_jump_0..2.png`
    (the idle diaper scaled to each jump picture's hips); diaper.js `diaperPart` maps 'jump_<skin>_<f>' to them.
  - No splash particles when pressing jump in water any more. The wings' air jump: straight white lines down from
    the feet (`jumpLines`, jump.js) instead of the feather puff.
- Oct 27 2026 (build l, owner): flying arrow smaller, about the arrow on the bow (`ARROW_PX` 0.55, was 1.15).
- Oct 27 2026 (build n, owner): tree grow time comes from RARITY (`treeTime(seed)`, farming.js `GROW_TIERS`, linear in
  each tier): Common 1-20 min, Uncommon 20-45 min, Rare 45-60 min, Epic (lots of gold) 12-24 h, Legendary 24-48 h.
  Items with no rarity keep their TREE_TIME. TREE_TIME is still the "has a tree" check everywhere; treeProgress, the
  tree bubble and the item info ("Grows in", now as 1h 02m 05s) use treeTime. Counts in Oct 2026: 15 Common, 67
  Uncommon, 150 Rare, 73 Epic, 123 Legendary. Trees already planted follow the new times (planted time is kept).

- Oct 27 2026 (build q, owner): Register asks a real E-MAIL when online (`#aEmailL`, `EMAIL_RE`; hidden on Log in /
  offline), sent to the `signup` function which saves it in `account_emails` (logins still use
  name@players.balbtopia.app). "Forgot password?" works: `forgotPassword` / `forgotCode` (auth.js) -> `Net.resetPassword`
  -> Edge Function `password-reset` (request: 6-digit code e-mailed with Brevo's API, secrets BREVO_API_KEY /
  BREVO_SENDER_EMAIL / BREVO_SENDER_NAME, only the code's hash stored in `password_resets`, 15 min, 5 tries, 1 a minute
  per account, 6 an hour per IP in `password_reset_log`; confirm: sets the password with the admin API). Older accounts
  add / change theirs in Menu -> Profile -> @ (`editEmail`, rpc `set_my_email` / `my_email`). Re-run schema.sql, deploy
  password-reset (Verify JWT off) and redeploy signup. Also this day: the owner's 8 dance pictures were tried for /dance and REMOVED again (owner didn't like
  them): /dance is the lean left / right tilt again (build r); swimming shows no wings / aura.
- Oct 27 2026 (build s): Edge Function names are configurable: `.env` / GitHub secrets `SUPABASE_FN_SIGNUP` /
  `SUPABASE_FN_RESET` (the function's URL or its last part; the dashboard editor gave the owner random slugs like
  rapid-endpoint) -> make-config.js writes `SUPABASE_FN_SIGNUP` / `SUPABASE_FN_RESET` into online-config.js; net.js
  invokes those (defaults signup / password-reset).
- Oct 27 2026 (build t, owner): walking frames go faster and follow the speed: `walkRate(vx)` (physics.js) =
  `WALK_FPS` 15 frames/s at 160 px/s, x speed/160 (0.5-2), used for you and for other players (net.js, their glide
  `vx`). World name box `#wq`: no `name`, autocomplete off, so the browser doesn't suggest world names typed by other
  accounts on the same device (the world LIST was already per account: `seenWorlds`).
- Oct 27 2026 (build u, owner): GM chat commands `/gban NAME reason` (confirm pop-up, default reason "Cheating") and
  `/gunban NAME` (`gmBanCommand`, social.js -> `Net.gmBan` -> schema.sql `gm_ban`, which now refuses banning yourself or
  another GM). Only `isGM()` players can run them; for others they are "Unknown command" and the /help list never
  shows them. A player banned while playing is signed out within ~20 s (`banCheck` in net.js, `am_i_banned` on every
  hello). Forgot password username is shown / sent in capitals. `supabase/admin/delete_non_gm_accounts.sql`: preview, then
  delete every auth user except the names in `gms` (refuses if no GM would be left), then their worlds (not
  LOBBY / RECIPES). Re-run schema.sql (gm_ban change).
- Oct 27 2026 (build v, owner): the GM account is renamed tae123 -> anTz. `supabase/admin/rename_gm.sql` (run once): gms,
  usernames, players, world owners / lock lists / area locks, keys, bans, mail. Login e-mail stays
  tae123@players.balbtopia.app (login_email finds it by the new name). `GM_USERS = ["anTz"]`; `isGM` compares
  ignoring case. schema.sql seeds gms with anTz only when no tae123 account exists.
- Oct 27 2026 (build w, owner, security):
  - WORLD READS: the worlds table can't be read directly any more (the "worlds: read" policy and the select grant are
    gone). Server functions instead (end of schema.sql): load_world(name) (refused when banned there),
    world_lock_info(name), world_infos(names[], max 60: only the worlds in your own list), my_worlds(),
    world_exists(name), world_door_exists(world, id). net.js uses them (`noFn` falls back to the table on an older
    server); qdoor.js checks Mystery Door destinations with `Net.doorCheck`. OLD BUILDS (APK) CAN'T LOAD WORLDS once
    schema.sql runs: update the game first. 7 PGlite checks.
  - GM watch (`gmwatch.js`, before main.js): every 45 s a GM's game reads new cheat_log rows (RLS: GMs only) and
    toasts the newest; `/cheats` (GM only) lists the newest 50 with a BAN button each (`gmBanCommand`). Last id seen in
    localStorage `balbtopia.gmwatch`. Note: social.js already has a global `itemName`.
- Oct 27 2026 (build x, owner):
  - Pets are drawn IN FRONT of their character and also while jumping: the drawCharacter wrapper is now the outermost
    one (end of jump.js; `drawPetOf` in pets.js). Before, pets.js wrapped drawCharacter and drew the pet first (behind),
    and the jumping pose (`drawJumping`) never called that older wrapper, so the pet vanished in the air. The name tag and
    chat bubble are noted while the character is drawn and drawn after the pet (`petTagW` gives the tag width meanwhile).
  - Eyes / face-slot items are drawn LAST in `drawWorn` (photo_wear.js wrapper): over the hair, the hood's bangs and the
    hat, so long bangs no longer hide them (render.js still has the old face line, but the wrapper passes face: null).
  - Snap Plant and Hanging Snap Plant have an idle animation: 16 frames of 110 ms (`snapPose` / `SNAP_OPEN` in
    art/deco_d.js: jaws breathe open / shut then snap, head bobs, stem / vine sways); every placed one runs on its own beat
    and pops in when placed (liven.js `drawSnap`, `LIVE_DRAW`; the hanging one grows down). Frame 0 = the bag icon.
  - GAME_BUILD '2026-10-27 x'.
- Oct 27 2026 (build y, owner's sketch): Red / Blue Fire Eyes are BIGGER (near eye 11 x 14 cells, far eye 7 x 14,
  FE_CELL 4, top-left (32, 30) / (81, 30)) and shaped like his drawing: round bottom, a tall point in the middle of the
  top, a small bump on the left, small points on the right. Built from per-column tops / bottoms by `feShape`
  (fire_eyes.js; rings by distance from the edge, top cells in the flame part are the tips); 3 flame shapes as before.
  Sparks rise from the top of their column. iconBox [26, 126, 88, 88]. GAME_BUILD '2026-10-27 y'.
- Oct 27 2026 (build z, owner): character shadows (`shadow.js`, loaded right after jump.js = the OUTERMOST
  drawCharacter wrapper). Every character (you, other players, with clothes, wings, held tool and pet) has its own
  shape behind it in black at `SHADOW_ALPHA` 0.2, offset `SHADOW_DX` -2 / `SHADOW_DY` +2 world px (down-left). The
  character is drawn on a small off-screen canvas the size of its box (`SHADOW_BOX`; wider with a big pet), turned black
  with source-in for the shadow, then both are put on the screen. For that `g` is a `let` now (input.js) and points at the
  off-screen canvas while the character is drawn. Name tags / chat bubbles are noted and drawn after (no shadow, over
  the pet); the pet wrapper at the end of jump.js no longer does that itself. Not for the portrait or while dead (the
  ghost floats out of the box). Don't use a canvas `filter` (drop-shadow) here: ~3 ms per character in tests, the
  black copy is ~0.4 ms. GAME_BUILD '2026-10-27 z'.
- Oct 27 2026 (build z2, owner): big pets (Cosmic / Fire Dragon, T-Rex, Raptor). The walking frames 0-5 of the sheets
  move the planted foot FORWARD (moonwalk), so `drawBig` plays them 5 -> 0. Their feet were cut flat in the sheet:
  `bigClaws` (pets.js, run on each frame picture in petFrames) finds every foot (run of columns whose lowest pixel is
  in the bottom 8 rows, x 28-82% of the picture, 3-16 px wide) and adds a darker sole row under it plus light claws
  (toe, 3 px back, one poking forward). The soles take the first of the 2 empty rows, so the picture's bottom is
  `(BIG_FOOT - 1) * BIG_SCALE + 1` under your feet (sinks 1 px like the player). GAME_BUILD '2026-10-27 z2'.
- Oct 27 2026 (build z3, owner: the automatic claws looked bad on the dinosaurs): T-Rex and Raptor feet are placed by
  hand per frame (`DINO_FEET` in pets.js: [first x, toe x, bottom row] per foot, walking 0-5 + 4 breathing frames) and
  drawn by `dinoFeet`: a sole row in the foot's own shade (not under the heel), the toe 1 px further forward, ivory claws
  only at the front (two off the toe, one under it, one 3 px behind). The two dragons keep `bigClaws`.
  GAME_BUILD '2026-10-27 z3'.
- Oct 28 2026 (build a, owner: "balance the drops"):
  - Breaking a block / background is ONE roll (`breakDrop`, farming.js): the block, OR its seed, OR coins, OR nothing.
    Chances slide with rarity on `rarityStep` = (ln r / ln 130)^2 (0 at Dirt, 1 at 130+): block `DROP_BLOCK` 35% -> 12%,
    seed `DROP_SEED` 30% -> 10% (owner's "10-30%"). Coins ONLY from Rare / Epic / Legendary blocks
    (`DROP_COIN_CHANCE` 15 / 20 / 25%); amount `goldDropAmount` = 1 + floor(u^2 x top), top Rare 4 + r/10, Epic r/4,
    Legendary r/3 (r capped at 130): mostly 1-3, sometimes a lot (avg ~2.5-3 Rare, 4-7 Epic, 9-15 Legendary).
    Common / Uncommon blocks never drop coins.
  - A RIPE TREE GIVES NO SEED any more (punchTree): only its 1-4 blocks (+ treeGold, unchanged). Seeds come from
    breaking those blocks. Simulated (10 seeds planted, every block broken, returned blocks broken again): back on
    average ~11.5 Dirt, ~10-10.5 other Common, 8-10 Uncommon, 6-8 Rare, 4-6 Epic, ~3 Legendary (10th-90th percentile
    e.g. Dirt 8-15), so Common / Uncommon are sometimes a loss, sometimes extra. A young tree broken still gives its
    seeds back.
  - Pet vanished while jumping (since build z): the pet trails PET_DELAY behind, so in the air it is ~50 px under your
    feet, outside the shadow off-screen box (only 10 px under the feet), and was clipped. `petBox(c)` (shadow.js) grows
    the box round the pet's last spot (petState) + a margin.
  - GAME_BUILD '2026-10-28 a'.
- Oct 28 2026 (build c, owner): the Fire Dragon's roar / new idle (build b) was tried and REVERTED (same 10-frame
  picture and drawBig as before). No light claws on the big pets any more: `bigClaws` (dragons) only adds the darker
  sole row, `dinoFeet` (T-Rex, Raptor) only the sole row + the toe 1 px forward in the foot's own colour.
  GAME_BUILD '2026-10-28 c'.
- Oct 28 2026 (build d, owner): new pet TYAPA (`pet_cyborg`), the owner's cyborg robot (his 2 GIFs, 96 x 96 facing
  right: idle 4 frames, walk 6; kept in `art-source/pets/cyborg_idle.gif` / `cyborg_walk.gif`). `cyborg_cut.py` makes
  `www/assets/pets/cyborg.png`: 20 frames of 60 x 61 (0-3 idle right, 4-9 walk right, 10-13 idle LEFT, 14-19 walk LEFT;
  left = mirrored, crop centred on the body so it stands on the same spot). A `move: 'big'` pet with `robot: true`:
  `CYBORG` in pets.js (scale 96/60 = 3 tiles tall, 1 empty row under the feet), `petScale` / `petFoot` replace
  BIG_SCALE / BIG_FOOT in drawBig and petWorldW; facing left drawBig takes the left frames instead of mirroring (the
  turn still squeezes). Walk plays forwards, a frame every ~7 px walked; idle 200 ms a frame. No fireball, no hit bonus.
  Shop PETS, 100,000 gold, Legendary (= Cosmic / Fire Dragon); schema.sql shop_prices row (re-run schema.sql). Shadow
  box: `petBox` up 110 for it. GAME_BUILD '2026-10-28 d'.
- Oct 28 2026 (build e, owner: Tyapa too big, feet floating): Tyapa is 2 tiles tall (`CYBORG.scale` 64/60) and stands
  on the floor: the strip has 2 empty rows under the feet (not 1) and one foot ends 2 rows higher than the other, so
  drawBig puts the bottom of the HIGHER sole on the ground (`CYBORG.plant` 4 rows from the strip's bottom) + `sink` 1 px,
  the other foot sinking into the grass like the player's. Shadow box up 80. GAME_BUILD '2026-10-28 e'.
- Oct 28 2026 (build f, owner): pets TURN differently (`petFor`, pets.js): not when you turn any more. Walking
  (smoothed signed speed `s.vx` over `PET_TURN_V` 25 px/s) a pet faces the way it walks; standing it faces you (when
  you are more than `PET_TURN_GAP` 6 px from its middle). So walking back past it, it keeps facing you until you have
  passed it, then turns. Instant turn: the squeeze-flip is gone (`turnT` is never set, so drawPet / drawBig's flip
  is always 1). Dragons still turn to their fireball target. Pets still draw over blocks (no collision; owner asked,
  not decided yet). GAME_BUILD '2026-10-28 f'.
- Oct 28 2026 (build g, owner): BIG pets (`move: 'big'`: Cosmic / Fire Dragon, T-Rex, Raptor, Tyapa) are drawn BEHIND
  the character (the character overlaps them); small pets stay in front. jump.js wrapper: `drawPetOf(c, ox, oy, 'big')`
  before the character, `drawPetOf(..., 'small')` after. Pets still draw over blocks. GAME_BUILD '2026-10-28 g'.
- Oct 29 2026 (build '2026-10-29 a', owner: "remove the old scythe, make Iron / Golden / Dark / Furious / Flame Scythes with
  a wooden handle like my picture; flames (his little cyan flame, recoloured) on the blade, animated; held like the pickaxe
  but horizontal"): `scythes.js` (after shadow.js). The old Hand / Death Scythe art in weapons2.js is gone; ids kept:
  `hand_scythe` = Iron Scythe, `death_scythe` = Dark Scythe; new `golden_scythe`, `flame_scythe`, `furious_scythe` (entries
  in WEAPONS2). 48 x 48 pictures drawn UPRIGHT (`scythePic(kind, frame, flames)`: `scyHandle` dark wood + wraps + red cloth
  grip + knob, `scyBlade` crescent along `SCY_ARC` with width `scyW`, `scyFerrule` collar + gem; colours `SCY_LOOK`).
  Drawn at `SCY_SIZE` (17 x 1.2 world px), hand at `SCY_GRIP` (on the red grip). Holding: handle about horizontal
  (`SCY_HOLD_TILT` 0.12 up), blade hanging down at the front like the pickaxe head (blade up covered the face; flat it
  went deep into the floor). Swing / jump turns match other tools (`SCY_SWING_TURN`, `SCY_JUMP_TURN`). Flame Scythe
  (orange) and Dark Scythe (dark purple): 4 flames on the blade (`SCY_FLAME` 7 x 11, 4 frames, `SCY_FLAME_AT`), drawn as
  an overlay that always points UP (`scyFlamesOver`); baked into the icon / toolSprite. Golden: a shine runs along the
  blade every ~2 s; Furious: blood-red with black spine spikes, edge and gem pulse. Wrapped: toolSprite, wearIcon (48 px
  icon), drawArmWithTool, drawJumpTool. Recipes (Balbtopia, 360 s trees, farming.json + SPLICE): Iron = Bolo + Grass,
  Dark = Iron + Skeleton (unchanged), Golden = Iron + Golden Block, Flame = Iron + Lava, Furious = Dark + Flame. Names /
  recipes picked by Claude.
- Oct 29 2026 (build '2026-10-29 b', owner): scythes.js changes.
  - Blades FAT like his gold scythe picture (`scyW`: ~13 px near the handle, ~7 halfway, 2 at the tip).
  - Flame / Dark Scythe: no flames on the blade any more. Their "+" sparkles are replaced by rising flames (his flame
    picture recoloured, 4 flicker frames), randomly small / medium / full size (`SCY_FLAME_SIZES` world px per flame
    pixel): `scyFlameFx` pushes particles with `draw: scyFlamePart` (render.js particle loop now calls `p.draw` when
    set). Held: from the blade in front of the body every 0.06-0.16 s (stepToolFx wrapper, random gaps); hits
    (toolSparkles from actions.js) burst flames. stepToolFx's own "+" trickle at the hand is skipped for them.
  - Garden Scythe (`garden_scythe`, Rare; Iron Scythe + Vine Block, 360 s): steel blade, a vine winding round the
    handle like a snake (`scyVineHandle`: turns behind the handle drawn before it, front turns after, leaves), carrying
    on along the blade with leaves and a curled tendril (`scyVineBlade`), pink flower on the collar. Swinging it draws a
    white see-through crescent slash (`scySlash`, drawToolSwing wrapper; the owner's moon drawing: pointed both ends,
    thick middle; grows with the swing from aim-2.3 to aim+0.35 rad round the shoulder, then fades from its back;
    smoke layer + white core, `SCY_SLASH`). Only the Garden Scythe has the slash.

- Oct 29 2026 (builds f-g, owner):
  - Every scythe its OWN design (scythes.js `SCY_LOOK`: `handle`, `blade`, `bw` width, `deco`): Iron = wooden handle,
    red cloth grip, plain blade, iron ring; Golden = gold shaft (spiral engraving, bulging rings), ivory grip with gold
    thread, ruby pommel, engraved blade, crown + ruby; Dark = the Soul Scythe look (owner's picture): glossy deep-blue
    shaft, silver bands, purple grip, silver spike at the end, slim blade with a violet streak, a big silver 4-point
    star; Furious = black iron shaft with spiked red bands, red leather cross-strapped grip, spiked ball, saw-toothed
    edge + spine spikes; Flame = charred shaft with glowing cracks, ember orb, flames licking off the blade's back; Garden =
    green bamboo shaft (nodes) with the vine, twine grip, broad leaf blade with veins, pink flower. Handles are
    `SCY_HANDLES` painters along the same line, so the grip / holding didn't change. `scyW(t, L)` uses `bw`.
  - BACK blade (`scyBackBlade`, `SCY_BACK`): like the owner's Soul Scythe picture, a short curved horn out of the back
    of the head sweeping back and UP to a point (round side under, sharp edge on top). The main blade's heel now starts
    at the handle (`SCY_ARC.a0` -1.62, was -1.8).
  - Glowing border on all but the Iron Scythe: `glow` -> `scyGlowRing` (pixel ring, icons too) + a breathing
    shadowBlur halo in the world (`scyDraw`).
  - Slash on EVERY scythe, in its colour (`slash` [core, colour]), shaped like the owner's MOON drawing
    (`scyMoonPath`: outer circle minus a second circle through both points; fat in the middle, sharp ends, `tips`
    1.85 rad), thin dark rim, bright band on the round side, glow, coloured trail; grows from small to big on the way
    (`SCY_SLASH.from` 0.22 -> `to` 1.6, r 13, thick 6.6), alpha 0.92.
  - Swimming shows the FULL hair, exactly as when standing (owner): `swimHairBack` (gates.js) draws a strip hair's
    lower part (below `split`) OVER the swimming body (so nothing is cut at the neck) and a drawn `behind` picture
    (Long Brown, Princess) behind the body, like standing (over it, that panel would cover the face).
- Oct 29 2026 (build h, owner, his screenshot of a lightning beam): Dark, Furious and Flame Scythe shoot a pixel
  LIGHTNING bolt instead of the moon slash (`scyBolt`, `SCY_BOLT`, `bolt` colours in `SCY_LOOK`: line / mid / core /
  smoke / tint / glow): a thick jagged beam (dark outline, colour, bright core) from the scythe to the spot hit, shoots
  out in 0.12 of the swing, new zigzag every 55 ms, then a dark grainy spiky smoke cloud bursts where it lands (lumps,
  rays, loose puffs, tinted specks). Painted at 1 world px a pixel into a grid on `scyBoltCv` and scaled up unsmoothed.
  Iron / Golden / Garden keep the moon slash. Both effects are drawn on the screen right AFTER the character
  (`scyFxLater` + a drawCharacter wrapper in scythes.js): inside shadow.js's small box they were cut off past ~46 px.
- Oct 29 2026 (build i, owner: "pangit yung lightning"): the long beam + smoke of build h is GONE. Dark / Furious /
  Flame Scythe now throw a short cartoon LIGHTNING SIGN like his Flame Scythe picture (`scyBolt`, `SCY_BOLT`,
  `SCY_BOLT_POLY`: a fat slanted piece, a notch back, a long point; ~32 world px from the scythe towards the spot hit,
  flickers between the shape and its mirror every 70 ms, shoots out in 0.14 of the swing, fades after 0.62). Pixel
  art: filled on a 1 world px grid, dark outline, then edge / colour / bright core by depth from the edge (`bolt`
  colours line / edge / mid / core / glow). Moon slash (Iron / Golden / Garden) alpha 0.58 (was 0.92, owner: a bit
  see-through). Jumping: the scythe is mirrored across its own handle line (`scyDraw(..., flipBlade)`), so the blade
  points to the other side while the handle stays in the fist.
- Oct 29 2026 (build j, owner: "sobrang taba, nipisan"): the scythe lightning is now a THIN zigzag bolt (`SCY_BOLT`:
  width 3.4 world px at the root tapering to a sharp point, a corner every ~9 px pushed 3 px across, alternating; the
  zigzag swaps sides every 70 ms) that runs from the scythe ALL THE WAY to the spot being hit, at most 3 tiles
  (`reach` x TS, the breaking reach). Colours: dark outline, the scythe colour, bright core along the middle.
- Oct 29 2026 (build k, owner): the lightning (builds h-j) is REMOVED; every scythe has the moon slash again, now PIXEL
  ART: `scyPixMoon` fills the moon (`scyMoonTest`: outer disc minus a disc through both points) on a 1 world px grid,
  dark pixel rim (`SCY_SLASH.line`), bright band on the round side, scaled up unsmoothed, small glow. More see-through:
  `SCY_SLASH.alpha` 0.42 (trail 3 pixel moons at 35%). Still drawn after the character (`scyFxLater`).
- Oct 29 2026 (build l, owner): longer scythe handles: `SCY_HANDLE_LEN` 54 px (was 40), carrying on past the hand on
  the same line (`SCY_HANDLE_A` moved down), so the pictures are 72 x 72 (`SCY_N`); blade, hand (`SCY_GRIP`) and all
  turns unchanged. Grip wraps are `SCY_GRIP_D` (26.5-40.1 px from the top), shaft (+ a band) below them. Iron, Dark and
  Garden have a BENT handle (`curve` in SCY_LOOK: a gentle S through the top, the hand and the knob, `scyHandleGeo`),
  Iron and Garden also two little side pegs (`nibs`, like a real scythe's hand grips, owner's picture); the others stay
  straight. `scyHandle` paints along the (maybe bent) line by nearest point; the Garden vine follows it.
- Oct 29 2026 (build m, owner): chat bubbles over heads (`drawBubble`, render.js) are just the rounded box now, the
  little arrow under it is gone.

## Pixel wings, pixel hats, Halo (Oct 30 2026, owner)

- Owner wants worn things drawn as real pixel art on the BODY'S OWN GRID: 1 art pixel = 5 body px (the body sprite's
  pixels are 5 px; its grid starts at body px 2, so cell (i, j) covers (2 + 5i, 2 + 5j)). No smooth canvas shapes.
- Wings with their own flap frames (`flaps: true` + `strip` in `WEAR`; 6 frames of 240x230, x -61 y -19, 110 ms):
  Angel Wings, Tiny Angel Wings (white cherub wings, curved top slanting down; tiny ones at the shoulders),
  Tiny Devil Wings (bat wings: dark purple skin, red bones; the big Devil Wings were taken out again, owner), Vampire Wings / Tiny Vampire Wings (the
  owner's own sample wing, `art-source/items/wings_px/vampire_sample.png`, recoloured: black bones, red skin).
  They flap ALL the time, standing and jumping (owner's choice); `drawBehind` skips the in-air squeeze for `flaps`.
  Angel / Tiny Angel are strips now (the old `wingPair` drawings for them are unused; Golden Wings still use it).
  Sources: `art-source/items/wings_px/` (cherub.py, bats.py, vampire2.py). Shop: Vampire 20,000 gold,
  Tiny Devil / Tiny Vampire 10,000 gold (prices picked by Claude), also in supabase/schema.sql `shop_prices`.
  The owner turned down: rounded wing ends, wings folded down while standing, a separate idle animation.
- Hats: `www/js/art/wear_pixel_hats.js` (loaded after wear_face_back.js) replaces every hat's WEAR_ART with pixel
  cells (palette + "i,j,colour" per frame) and sets each hat's `iconBox`. Made by `art-source/items/hats_px/hats.py`
  (shapes rasterised on the cells, shaded from the top left, game outline). Caps sit 3 cells lower than before so
  they cover the top of the head. Fire Head: 4 frames (ANIM_N 120 ms).
- Halo (new, hat slot, Shop 15,000 gold, picked by Claude): bright yellow ring with a pulsing glow and a twinkle,
  floats and bobs over the head (6 frames, ANIM_N 140 ms), kept below the fixed name tag.
- Removed (owner: the code-drawn hairs were ugly): Afro, Long Brown Hair, Princess Hair, with their recipes
  (farming.json, SPLICE). Players who had them lose them on load (ui.js drops unknown items and worn ids);
  their trees in worlds are dropped on load (worlds.js keeps only trees with a TREE_TIME).

## Guard Glass, Checkpoint Tower, more platforms, GM bag height (Oct 30 2026, owner; GAME_BUILD '2026-10-30 a')

- Guard Glass (367 = Glass Pane + Iron Bars, `www/js/blocks/blocks64h.js`): walk-through glass pane with a 5 px RED border
  (panes next to each other join, border only round the outside). A drop lying on its tile: `canTakeDrop`
  (actions.js, `dropGuarded`) says no unless the player is the world owner or has access to THAT tile
  (`hasAccess(name, i)`: the Gold Lock's list / open world, or a Red / Blue Lock's rules on its area). The one who
  dropped it is NOT an exception. In a world with no lock everyone has access, so it guards nothing there. Players
  with access still follow the usual drop rules.
- Checkpoint Tower (368 = Checkpoint + Lantern): a white stone pedestal with green rings and a round ORB on top (the
  owner's reference picture). `CHECKPOINT_IDS` (physics.js) = the flag and the tower; touching one sets `P.cp` and
  `P.cpT`; the orb blinks 3 times (`CP_BLINK_MS` 200 on / off), then glows while it is your checkpoint (dull grey-green
  otherwise). Entering a world clears `P.cp` (worlds.js), so after leaving you start at the main door again.
- Platforms (Wooden Platform behaviour: `plat: true`, join left / right like the Steel Beam; open ends are ROUNDED,
  `roundEnds` + the new `a.cut` in art64.js): Cloud Platform (369 = Wooden Platform + Cloudstone Block), Crystal
  Platform (370, purple; + Crystal Block), Bone Platform (371 = Skeleton + Steel Beam), Neon Platform (372; + Neon
  Lights), Leafy Branch (373; + Leaf Block), Candy Platform (374; + Candy Block), Golden Platform (375; + Golden
  Block), Ice Platform (376; + Ice). Recipes in farming.json and SPLICE.
- Devil Wings (the big ones) removed (WEAR, Shop, shop_prices, asset); Tiny Devil Wings stay.
- GM bag keeps the height it has on ALL when switching category tabs or searching (end of style.css, `:has(#gmTabs:
  not([hidden]))`: grid height min(50vh, 300px), phone landscape: the window takes the full available height).
  Other players' bags are unchanged (they always show every slot).
- actions.js is CRLF: edit it as bytes / with newline='' so its line endings stay.

## Swimming scarves, softer Golden Wings (Oct 31 2026, owner; GAME_BUILD '2026-10-31 i')

- Scarves (necklace slot, `scarves.js`) while swimming: the scarf BENDS with the neck (head up right, body lying down
  left) and ALL its tails stream BEHIND. `paintScarf(x, st, f, part)` with part 'tail' / 'wrap' paints the upright scarf
  (tails sloped for swimming, `scarfCells(kind, f, swim)`), then `swimScarfCells` turns it by `SWIM_SCARF.turn` (0.7 rad)
  round the standing neck `from` (62, 110) onto the swimmer's neck `to` (30, 106) and lays it back on the SCARF_CELL grid
  (crisp). WEAR_ART `<id>:swim_tail` / `<id>:swim_wrap`; `swimScarf(eq, top, sc, part)` is called by `drawSwimming`
  (gates.js): tails before the body (behind it), wrap + knot after it, and drawWorn then skips the neck item.
- Golden Wings outline softer (owner: the stroke was too strong): `wingPair(..., soft)` (art/wear_face_back.js) skips
  the dark smooth stroke and draws feather lines in the middle gold; goldwings.js pixel outline is one ring of
  `GW_OUTLINE` (#9a6410, was #3a2404).
- Scarf pins (owner, GAME_BUILD '2026-10-31 j'): `pin` on a SCARF_STYLES entry puts a 5 x 5-cell brooch in the middle of
  the wrap (`SCARF_PINS`: gold, star, pearl, ruby, sapphire, emerald; `scarfPin`, also on the swimming wrap); `goldEnds`
  makes the tails' fringe gold. Red Knit star, Blue Striped pearl, Plaid gold, Snowflake sapphire, Fluffy Pink pearl,
  Royal Silk ruby, Big Black gold + gold fringe, Black emerald + gold fringe (descriptions in wear.js say so).

## Capes, Vampire Face (Oct 31 2026, owner; GAME_BUILD '2026-10-31 k')

- Capes (back slot, `capes.js`, loaded after goldwings.js): our own hero capes (no logos), pixel art on the body grid
  (`CAPE_CELL` 5, origin 2). Hung from the shoulders (`CAPE_TOP` 104), flaring out behind (left); standing = frames 0-3
  (gentle sway, 230 ms), walking / in the air = frames 4-7 (blown back with the back corner lifted, ripples, 85 ms),
  picked by a `drawBehind` wrapper (`capeFrame(c)`): aura, cape, back of long hair. A `drawWorn` wrapper draws the neck
  strap + round clasp (`<id>:clasp`) first (not while swimming; back items aren't drawn while swimming). Styles
  `CAPE_STYLES`: main ramp, lining (back edge + blown-back hem), outline; extras collar (Vampire: tall pointed collar
  behind the head), trim + ermine (Royal), stars (Galaxy), shine (Golden). Shop gold: Red Hero / Blue Hero / Forest
  15,000, Vampire 25,000, Royal 30,000, Galaxy 35,000, Golden 40,000 (prices picked by Claude).
- Vampire Face (face slot, `vampire_face.js`, `blank: true` so the normal face is wiped): angry slanted brows, red
  glowing eyes with a slit pupil under a thick black lid (`vfEye`), purple shadows under them, small open mouth with two
  fangs; the red glow pulses (`ANIM_N` 4 x 170 ms). Shop 25,000 gold.
- schema.sql `shop_prices`: the 13 scarves were MISSING (buying them on the live server would fail); they are in now
  with the capes and the Vampire Face (insert + the keep-list of the delete). Re-run schema.sql.
- Build '2026-10-31 l' (owner: the fangs were ugly, the slit pupils didn't match): the Vampire Face is SPLIT in two.
  `vampire_face` is now **Vampire Fangs** (mouth slot, 15,000): a longer mouth line (x 63-89) and two fangs set apart
  (x 64 and 78). New **Vampire Eyes** (`vampire_eyes`, face slot, `blank`, 20,000): tired ("puyat") eyes from ONE cell
  map `VE_EYE` for both eyes (same slit pupil), heavy lid, purple bags, red glow pulse, mirrored angry brows, and the
  normal nose dot + mouth line redrawn (the fangs go over it). shop.js + schema.sql match.

## Cape jump, more clothes (Oct 31 2026, owner; GAME_BUILD '2026-10-31 m')

- Capes give the extra air jump like wings: `cape: true` on the cape WEAR entries, physics.js gives `WING_JUMPS` when
  the back item has `wings` or `cape`.
- `clothes.js` (loaded after vampire_face.js): 21 Shop wearables (WEAR tab; prices picked by Claude, shop.js +
  schema.sql). Shirts: Sailor Shirt, Flower Shirt, Camo Shirt, Red Flannel, Heart Tee, Star Tee, Ball Jersey, Sunset
  Tee. Shorts: Denim, Black, Red Track, Flower Board, Camo. Slippers: Blue, Pink, Green, Gold. Sneakers: Red, Black,
  Blue, Gold. New patterns in a `paintPixel` wrapper: hstripe, flower, camo, plaid, heart, star (`CL_STAR` polygon),
  jersey, grad, side (stripes at x 30-33 / 76-79), sole.
- wear.js support: pants `short: <row>` (bare legs below, hem 3 rows darker; swimming: legs left of shortX - 18 bare;
  sitting: full); feet `slip: { sole, strap }` recolours the standing frames' own flip-flops (`slipPixel`: grey edge +
  dark sole line -> sole, dark interior strap -> strap; outline and skin stay; sit / swim via `flipFlop(..., sl)`);
  feet `pat: 'sole'` paints the bottom 3 light rows of each foot column `col2` (`soleRow`).

## Girls' clothes, styled hair (Oct 31 2026, owner; GAME_BUILD '2026-10-31 n')

- clothes.js, 15 more (Shop WEAR; prices picked by Claude): dresses (shirt slot, `dress: true` = covers the legs too,
  wear.js outfitBody treats it like 'dress' / 'pj'): Pink Sundress, Flower Dress, Red Party Dress (pat glitter), Blue
  Polka Dress, Sailor Dress, Lavender Gown (no `short` = ankle length); Ruffle Blouse (pat ruffle), Bow Top (pat bow);
  skirts (pants, `skirt: true`, pat pleat / plaid): Pink Pleated, Plaid, Denim; Pink / Red / White Flats (pat sole),
  Lilac Slippers. A real SKIRT SHAPE: an outfitBody wrapper (`clSkirt`, cached per body canvas) paints a skirt flaring
  from `SKIRT_TOP` 150 to the hem (`short`, gown 200) over the legs and the gap between them, folds + dark outline;
  standing / walking / jumping only (not sit / swim).
- `hairstyles.js` (after clothes.js): 18 styled Shop hairs made from the 9 picture hairs (`HAIR_STYLED`: id, name, from,
  style, ramp, ramp2, extra). Styles `HS_STYLES`: ombre (tips), streak (thin random strands), full, fade (two ramps
  roots -> tips), rainbow; ramps `HS_RAMPS`; galaxy ones get white star pixels. `hsRecolor` keeps the picture's shading
  (brightness between its 5% / 95% -> ramp), outline (L <= 28) stays. Pictures are IMG getters (`hsLazyImg`, made once
  the source is loaded), icons too. Copies the base hair's strip (split / grow / x / y), `top`. Prices: streak / full
  8,000, ombre 10,000, fade 12,000, rainbow 15,000.
- Build '2026-10-31 o' (owner: the skirt wasn't even; not only recolours, new hair SHAPES too):
  - Skirt centred on `SKIRT_MID` 55 (hips x 34-79, legs x 20-88), same width both sides, folds symmetric.
  - `HAIR_SHAPES` (hairstyles.js): 10 new hairstyles put together from pieces of the owner's picture hairs (12,000 gold
    each): Space Buns, Pink Space Buns (bob + two buns from the Black Top Bun picture `HS_BUN`, drawn `under` the bob),
    Half-Up Bun (long black + a bun), Wolf Cut (Spikey top + Long Black's lower locks), Long Quiff (quiff + long back,
    recoloured brown), Long Swept Hair (silver swept + long back), Pink Top Knot (pink bun cut at y 96), Short Red
    Ponytail (cut at y 118), Blonde Bob, Blonde Top Bun. `hsCompose` draws each piece on its own layer in body px
    (`HS_BOX` -50, -70, 220 x 290; `hsRect` = drawWearStrip's grow maths), `hsCutEdges` turns every cut into jagged
    hair tips with an outline. Long ones get `split`. Icons from the drawn part.
- Build '2026-10-31 p' (owner: "pangit, wag mo na dagdagan"): the 10 HAIR_SHAPES are REMOVED again (code, shop.js,
  schema.sql rows; re-running schema.sql deletes their price rows). Don't add more hairs unless asked. The 18
  recoloured styles (HAIR_STYLED) and the centred skirt stay.

## Rides (Oct 31 2026, owner; GAME_BUILD '2026-10-31 q')

- `rides.js` (loaded right after scythes.js, so its drawCharacter wrapper is the OUTERMOST): new Wearing slot Ride
  (after Pet; `WEAR_SLOTS`, `EQ_SLOTS`, `SLOT_NAME.ride`, `equipped.ride`), Shop tab RIDES (before TOP UP), items
  `ride_horse` "Pony" (60,000, speed x1.35) and `ride_truck` "Fire Truck" (80,000, x1.5); shop_prices rows. The owner
  first asked truck / chicken / horse, then: SMALL and cute, a fire truck, no chicken, finer pixels on the horse.
- Pixel art painted in code (`ridePainter`: rect / ell / poly / line with 3-tone ramps; `rideCanvas` adds the outline),
  `RIDE_CELL` 0.5 world px a pixel, picture `RIDE_W` x `RIDE_H` with the ground at `RIDE_AY`. Each ride paints a `back`
  layer (behind the rider: far legs, tail; seat back, ladder) and a `front` layer (body covering the rider's legs, near
  legs, head; truck body, siren). States idle / walk / air, 4 frames (air 2), cached in `RIDE_PICS`.
- Riding: the rider is drawn `lift` world px higher (pony 3, truck 1; the saddle / door top sits at the rider's hip,
  9.7 px over his feet); the pet is drawn on the ground around it (`drawPetOf` big / small, with equipped.pet hidden
  from the inner draw). Not while sitting, swimming, dead or on a portrait (`rideOf`). `feetSpeed` wrapper: the higher
  of shoes and ride. `rideAirJumps()` (physics.js airJ) gives WING_JUMPS for a ride with `flap` (none now).
- Build '2026-10-31 r' (owner: less pixelated / more detailed; the first car was good; a fire truck with a BIG front):
  `RIDE_RES` 2 = every shape is painted twice as fine as its drawing units (outline one fine pixel); each ride has its
  own `cell` (world px per drawing unit). Rides: Pony (cell 0.5), Red Car (`ride_car`, 70,000, x1.4: the first truck
  drawing `paintCar`, cell 0.75, lift 6), Fire Truck (`ride_truck`, tall cab with side window, roof light bar, grille,
  long ladder from a rear post to the cab roof, bigger front wheel). A concurrent edit had turned the pixels CHUNKIER
  (RIDE_CELL 0.744 / RIDE_SCALE); that was the opposite of the owner's "bawasan mo pa pagka pixel" and was replaced.
- Build '2026-10-31 s' (owner's picture: a ride only about as wide as the character, low, rider seen from the waist
  up): `cell` Pony 0.45 (lift 2), Red Car 0.36 (lift 0), Fire Truck 0.36 (lift 0), so each is ~22-24 world px long;
  `RIDE_RES` back to 1 (one drawing unit is already finer than the body's pixels at this size). Car and fire truck got
  a side panel / door by the seat up to the rider's hip (y -27 units) so the legs stay hidden.
- Build '2026-10-31 t' (owner sent pictures of mounts: flying dragons, a turtle, a lion dance; "the horse is ugly,
  make dragons too, rides should be pixelated like these"): every ride is now CHUNKY: `cell` 0.744 world px a picture
  pixel (the body's own pixel), dark outline. Fields: `res` (picture pixels per drawing unit: car / truck 0.484, so
  they keep their size), `lift`, `seat` (the rider is CLIPPED below this height over the ground, so he sits in the
  ride; drawCharacter wrapper `g.clip`). Brown Horse = hand-drawn pixel map `HORSE_MAP` + stepping legs. Five dragons
  (`ride_<look>_dragon`: aqua, shadow, ember, frost, leaf; 100,000 gold, speed x1.4, `flap` = one more air jump):
  our own drawing `DRAGON_MAP` + `DRAGON_WING` (flaps all the time by squashing towards its base, `DRAGON_FLAP`),
  colours `DRAGON_LOOKS`, hover bob. Icons fitted from the drawn pixels. Painter `map(rows, ox, oy, pal)` added.
- Build '2026-10-31 u' (owner: the dragon was ugly; "like my pictures, but change the look; it should fly, no legs"):
  the copyrighted pictures were NOT copied; a new own drawing in that style: slim long flying body with no legs,
  spikes on the back (`s`), big head with an open jaw and swept-back horns, thin tail with a fin. Wing = a bat-like
  swept-back map drawn 1.45x (`WS`) behind the rider (`wx` = ox - 6), squashed for the flap. Dragons `cell` 0.85.
- Build '2026-10-31 v' (owner: "pangit, alisin mo na lang yung dragon"): the dragon rides are REMOVED (rides.js,
  schema.sql rows). Rides left: Brown Horse, Red Car, Fire Truck. Don't add dragon rides again unless asked.
- Build '2026-10-31 w' (owner: on a ride the wings and aura were cut off): riding draws the rider TWICE. Pass 1
  (`ridePass1`): `g` is swapped for a 2 x 2 scratch context, so the body goes nowhere, but `drawBehind` (aura, wings,
  cape, long hair's back) runs on the real canvas with the scratch's transform (`rideOnReal`), uncut; `drawAuraFront`
  (lightning) is recorded and replayed after pass 2. Pass 2 (`RIDE_PASS` 2): the rider cut at the seat, with
  drawBehind / drawAuraFront skipped. Note: anything else a drawCharacter wrapper does per call (spawning particles)
  happens twice per frame while riding.
- Build '2026-10-31 x' (owner's screenshot: on a ride the wings / aura were drawn up and to the left, away from the
  player): shadow.js draws the character on its own small canvas with moved coordinates, so pass 1's transform was
  that canvas's. Pass 1 now sets `shadowBusy` (shadow.js skips itself), so the transform is the screen's. Checked in
  the running game (not only the test drawing), with the drop shadow on.
- Build '2026-10-31 y' (owner): HARVESTER ride (`ride_harvester`, 75,000 gold, speed x1.2, `harvest: true`): green farm
  machine (`paintHarvester`: spinning reel with bats and teeth at the front, big lugged back wheel, exhaust with smoke,
  roll bar). `rideHarvest()` runs after every `stepFx` (wrapper): ripe trees (treeProgress >= 1) in the tiles the
  rider's box covers, plus the reel's 10 px in front, are harvested with `punchTree` where `canEdit(true, i)`. Tested
  live: a ripe tree beside the player was harvested by driving into it. Horse redrawn "professional": `cell` 0.5,
  5-tone shading (`HC` ramps, `ell5` / `poly5` / `leg5`, light from the top front), arched neck, head, muzzle, eye
  glint, flowing mane band, tail, knees / fetlocks / hooves, bridle with an unbroken rein, leather saddle, girth,
  stirrup (lift 4.6, seat 14).
- Build '2026-10-31 z' (owner: on rides the hand and the held weapon must be IN FRONT): order is now back layer ->
  pass 1 (aura / wings) -> FRONT layer -> the rider, cut only inside the legs' box below the seat (`RIDE_LEGS`
  -6.2..4.6 world px across, even-odd clip), so arms, hands and held tools / weapons are drawn over the ride.
- Build '2026-10-31 za' (owner: only the LEFT hand, the one with the weapon, in front): holding a tool / weapon
  (`rideArmed`: c.hand is an ITEMS kind 'tool', not fist / wrench), the cut below the seat runs from the legs' back edge
  to the far side, so only the back (weapon) hand and the weapon are drawn over the ride; empty-handed, everything
  below the seat is cut (both hands behind the ride). Mirrors with the facing.
- Build '2026-10-31 zb' (owner: "the arm and the weapon should just overlap the ride"): the body is cut everywhere
  below the seat again (free hand behind the ride), and `drawArmWithTool` (held tool and tool swing; scythes /
  pickaxes go through it too) is NOTED in pass 2 (`rideArms`, with the transform) and drawn after it, whole, over the
  ride. Pass 2 also sets `shadowBusy` so those transforms are the screen's (no drop shadow while riding).
  `rideArmed` is no longer used for the cut.
- Build '2026-10-31 zc' (owner: slow the Harvester down): `speed` 0.7 with `fixed: true` (feetSpeed uses the ride's own
  speed, shoes don't make it faster; other rides still take the higher of shoes and ride).

- Nov 1 2026 (build '2026-11-01 a', owner): sitting keeps the held weapon / tool (it used to disappear). rest.js `drawSitTool`: the tool (hand item, else the Hand slot) is gripped in the hand resting on the knees (`SIT_HAND` sit.png px [80, 144]; screen left when facing right, mirrored when facing left), drawn with `drawArmWithTool` (no arm) so every weapon keeps its standing look / size / turn, WHOLE and in front of the body and legs (owner: covering the feet is fine); then the hand (skin + outline in `SIT_HAND_BOX`, `sitHandMask` / `sitHandPic`) is drawn again over the handle.
- Nov 1 2026 (build '2026-11-01 b', owner): breaking while sitting with a weapon / tool in hand swings THAT weapon (rest.js `drawResting`: `swinging` like render.js; `drawToolSwing` with the seat's face after the body, so scythe slashes and other swing effects show) instead of the bare-fist `drawPunch`; the fist punch is only for an empty hand (and the placing arm). The resting-hand weapon (`drawSitTool`) is hidden during the swing.
- Nov 1 2026 (build '2026-11-01 c', owner): 5 FLYING dragon pets (Shop PETS, 100,000 gold, Legendary; schema.sql shop_prices rows, re-run it): Shadow, Bone, Glacier (ice blue), Pearl (white), Jade (green) Dragon (`pet_<id>_dragon`; names ours, not the classic). Art: the owner's sheets `art-source/pets/sky_dragons_sheet.png` (4 dragons x 3 wing beats), `shadow_dragon_sheet.png` (3 beats) and `shadow_dragon_roar.png` (his fire-breathing pose), cut by `sky_dragons_cut.py` (art px 4 / 5, roar resampled at 12.5 to the same length; background keyed by flood fill, Shadow gets a 1 px outline back; frames lined up on the snout, the roar on the eye) into `www/assets/pets/<id>.png`: 12 frames, 0-8 = each of his 3 beats 3 times (owner: duplicate each to 3 frames), 9-11 = breathing fire (Shadow: his roar x3; the others: frame 0 with the jaw turned down 12/20/26 deg, `open_jaw`). pets.js: `sky: true` on a `move: 'big'` pet (drawn behind you like the big ones) -> `drawSky`: flies behind you hovering over your feet line (`SKY.hover`, bob), flaps every `SKY.flapMs` 80 ms; when you hit a block / background / seed it turns to it, plays the roar frames over `SKY.roarMs` 420 ms and at `SKY.fireAt` 150 ms breathes the Fire Dragon's fireball (`pet_flame_ball`, same `breaths` / smoke / one hit less as the Fire Dragon). Size: `SKY.len` 84 world px tail to snout (`petScale`, per-pet `len`). shadow.js `petBox` up 110 for them. The unused flame_dragon / frost_dragon / *_fx pictures in assets/pets are still unused.
- Nov 1 2026 (build '2026-11-01 d', owner: the black dragon was ugly / not accurate, outline too thick): the owner's dragon PNGs are SEE-THROUGH (the dark / gradient background was only the viewer; the glow is half see-through), so `sky_dragons_cut.py` now takes the dragon from the alpha channel (median alpha >= 128 per art pixel) instead of keying colours, and adds no outline: exactly his pixels and outline (all 5 dragons re-cut). The Shadow Dragon's roar is his picture at its own pixels (7 sheet px, `www/assets/pets/shadow_dragon_roar.png`, 3 frames) instead of resampled coarser into the strip: pets.js `roarImg` / `roar` { eye, mouth, len } and `eye` (strip): drawSky draws it at SKY.len / roar.len, its eye on the wing-beat frames' eye, and the fireball leaves from `roar.mouth`. Frames 9-11 of shadow_dragon.png are unused copies of frame 0.
- Nov 1 2026 (build '2026-11-01 e', owner: "that size: not a pet, make it a RIDE, sitting on top of the dragon; fine if the wing covers a little"): the 5 flying dragons are RIDES now, not pets (pets.js back to its committed version, shadow.js petBox line back; pictures moved to `www/assets/rides/`; schema.sql rows renamed `ride_<x>_dragon`, re-run it). rides.js `kind: 'sky'` (`skyRide` / `drawSkyRide` / `skyRideIcon`, `SKYR`): 80 world px tail to snout (per-ride `len`), its lowest leg row (`foot`) hovers `SKYR.hover` 3 px (+ bob) over the ground, flapping frames 0-8 every 80 ms; the rider sits with his hip on `saddle` (picture px, top of the back) sunk `SKYR.sink` 2 px, cut below it like other rides (the dragon is drawn whole behind him, no front layer). Hitting a block / background / seed: roar (frames 9-11, Shadow: its roar strip lined up on `eye`) and the Fire Dragon's fireball (`breaths`, pets.js) from the mouth; `petHitBonus` wrapped so the ride also takes one hit off (at most 1 with a Fire Dragon pet). speed x1.4, `flap` (one more air jump), 100,000 gold, Legendary. Tested live: all 5, both ways, roar + fireball + smoke.
- Nov 1 2026 (build '2026-11-01 f', owner: "the front wing must overlap the character"): dragon rides draw the NEAR wing again over the rider (after pass 2, before the held arm / weapon): per wing-beat frame `front` [x at the top, x at the saddle's height] = a line between the near wing (left) and the far wing; `wingCut` keeps what is left of it and above the back (`skyFront`, cached; roar frames use frame 0's line; Shadow's roar picture `roar.front` [x top, x bottom, y], `skyRoarFront`). The rider's head box (`SKYR.headW/headUp/headH`) is clipped out of that front layer so the wing covers body and arms but not the face. Saddles moved 4 px back (towards the wing root).
- Nov 1 2026 (build '2026-11-01 g', owner: "the body still shows and the wing was cut"): the head box clip is GONE (the whole near wing is drawn over the rider), and the saddles moved back onto the wing root (Shadow [55, 50], Bone [60, 41], Glacier [65, 40], Pearl [63, 38], Jade [60, 34]; Shadow roar front [94, 102, 77]), so the near wing covers the rider's body; on the upstroke frames it covers most of him, on the downstroke he shows.
- Nov 1 2026 (build '2026-11-01 h', owner: "ugly, make them pets again, back to the first one"): the dragon RIDES (builds e-g) are REMOVED again: rides.js is back to the owner's own version from before them, and the 5 dragons are flying PETS again exactly as in build d (pets.js `sky` / `drawSky` / `SKY`, Shadow's `roarImg`; shadow.js petBox up 110; pictures back in `www/assets/pets/`; schema.sql rows `pet_<x>_dragon`, re-run it). Don't make dragon rides again unless asked.
- Nov 1 2026 (build '2026-11-01 i', owner: "raise the dragon a little so its head shows"): drawSky lifts each flying dragon so its head (mouth, Shadow: eye) is at least `SKY.headY` 38 world px over your feet line (above your head, which hid it): bottom = feet - max(SKY.hover, headY - head height in the picture). shadow.js petBox up 130.
- Nov 1 2026 (build '2026-11-01 j', owner: "match the dragons' fire to their colour"): each flying dragon pet breathes the Fire Dragon's fireball recoloured to it (`www/assets/pets/flame_ball_<shadow|bone|glacier|pearl|jade>.png`, made by `art-source/pets/dragon_balls.py`: brightness ^0.6 onto a 5-stop ramp, alpha kept): Shadow purple, Bone magenta (its eyes), Glacier ice blue, Pearl white / pale blue, Jade green. Same head / dir as flame_ball.
- Nov 1 2026 (build '2026-11-01 k', owner: swimming up to the top of the water should jump out, half a normal jump): physics.js `step`: when the body's middle leaves the water (`inWater` was true last step, `P.wasSwim`) while rising with jump held, vy = -JUMP_V x `SWIM_OUT` (sqrt 1/2 = half the height), `P.rise` set so letting go cuts it like any jump, jump sound 0.7. Measured in the game: normal jump 94 px, out of the water ~48 px (feet 36 px over the surface).
- Nov 1 2026 (build '2026-11-01 l', owner's video: at the top of the water he only bobbed, the feet never came out): build k's jump was too low (JUMP_V x sqrt 1/2 at normal GRAVITY = ~31 px, since a normal jump rises on the lighter RISE_GRAVITY) and needed jump held at that moment. Now: leaving the water's top while rising (held or not) sets vy = -sqrt(2 x GRAVITY x `SWIM_OUT_H` 47) = half the ~94 px normal jump, `P.rise` false, and `P.swimOut` stops the keyup cut (input.js) until it starts falling. Measured with real key presses in a 7 x 4 pool: feet 33 px over the surface (they start ~13 px under it).
- Nov 1 2026 (build '2026-11-01 m', owner): ground tiles. DIRT is plain (no pebbles / holes): `art-source/tiles/ ground_shapes.py` rewrites `www/assets/tiles/dirt_0..2.png` from the sheets kept in `art-source/tiles/before_nov1/` (edge bands of open sides kept, the rest base brown + faint grain). ROCK and LAVA are shaped in the game by the new `www/js/world/ground.js` (loaded right before main.js, wraps `drawTileBlock`, caches per sheet + frame + cut in `GROUND_PICS`), from their unchanged sheets: rock is its own stone, outlined wherever the next tile is air or dirt, every corner whose two sides are both air (cut to the sky) or both dirt (cut filled with plain dirt) is a curve (`GROUND_R.rock` 11); a corner between air and dirt stays square. Lava: top corners rounded where the top and that side are air (`GROUND_R.lava` 9); bottom over air = sky-island underside (`lavaUnder`: dark crust band `CRUST` with 3 hanging points per tile, same in every tile so rows join, tapering up at an air side). Lava on dirt etc. is drawn as before. Collisions unchanged (visual only).
  (same build, owner while it was being made: "keep these designs on the dirt" + a picture of a faceted grey boulder for the rock): dirt keeps its mottled two-tone texture and specks, only the grey pebbles and the dark holes (with their light rim / shadow) are refilled from the dirt round them. `stone.png` is now a NEW faceted rock made by ground_shapes.py: 4 big flat faces per tile (wrapped Voronoi, so it tiles), neutral greys, dark cracks, each face lit on its top-left edge, shaded bottom-right and lighter towards its top-left; open sides keep outline / light line / shadow. ground.js rock corners radius 12 with the new greys.
- Nov 1 2026 (build '2026-11-01 n', owner):
  - Rock corners are ANGULAR now ("like that drawing, not the one with a radius"): ground.js `rockCut` / `ROCK_CUTS` (a straight slanted facet per corner, each a little different) instead of the round cut; lava keeps its round top.
  - Bag: the Wearing column beside the bag is hidden (CSS `#inv .wearing` display none; the phone layout's extra left room for it removed). The slots still exist: what you wear / hold shows at the START of the bag grid as `.cell.worn` (gold frame + check, ui.js renderInvNow, not counted as bag slots, follows the search / GM tab); tap = `askUnequip`.
  - 8 pastel backgrounds, bg 33-40 (next free bg: 41): `pastel_<pink|peach|yellow|mint|aqua|blue|lavender|cream>_bg` (blocks.js NEW_ITEMS after the wallpapers, Common, 300 s trees; art `hdPastel` at the end of art/colors.js: plain soft colour + faint grain). Recipes (balbtopia): White Wallpaper + Red / Orange / Yellow / Green / Aqua / Blue / Purple / Wood Block (farming.json trees + splices, config.js SPLICE).
- Nov 1 2026 (build '2026-11-01 o', owner, his rock picture again: "still not like that"): ROCK is now a BOULDER (our own drawing in the style of his picture: lumpy outline `SIL`, 8 flat slabs `FACES` split by dark cracks, each slab lighter to its top-left, a light edge past each crack, lit top rim / shaded underside) in ground_shapes.py; all 16 frames of stone.png are that boulder. ground.js `rockTile`: each quarter of the tile is first filled with what its two sides touch (air on either = nothing, dirt = plain dirt, rock / other = dark `ROCK_GAP`), then the boulder on top, so rock in dirt is a boulder in the dirt and a patch of rock is a pile of boulders. The angular `rockCut` of build n is gone.
- Nov 1 2026 (build '2026-11-01 p', owner): the boulder's bottom-left is curved too (`SIL` / last face in ground_shapes.py), and a rock tile is ONLY the boulder: no dirt / dark fill in its corners, they are see-through (owner: transparent is fine; underground the backdrop shows there, since no background is drawn behind sheet blocks). ground.js `rockTile` just returns stone.png.
- Nov 1 2026 (build '2026-11-01 q', owner): the boulder's bottom-RIGHT is curved like its bottom-left (`SIL` and the last-but-one face in ground_shapes.py).
- Nov 1 2026 (build '2026-11-01 r', owner): lava burns. A burn throws you up (vy -520, as before) AND pushes you the way you are going (`BURN_PUSH` 340 px/s: the key held, else the way you move, else the way you face; was backwards at 140), held for `kbT` 0.22 s. The next burn can come after `BURN_GAP` 0.35 s (was 0.8), so landing in lava again burns and bounces you again and again (each burn still takes a heart). No blinking when burned: the character's `hurt` flag (render.js local, net.js `hu`) now only comes from being hit by another player (`hitT`); the red screen tint on a burn stays. Tested: walking left over 8 lava tiles = 4 bounces of ~77 px, pushed left each time.
- Nov 1 2026 (build '2026-11-01 s', owner's video: faster, burn after burn, smoke): `BURN_GAP` 0.12 s (was 0.35), the hop `BURN_UP` 400 px/s (was 520, so you land and burn again sooner); every burn puffs smoke (`smoke`, 6 puffs, 0.55) off your head when the lava touched is above you (probe 3, `headHot`), else off your feet.
- Nov 1 2026 (build '2026-11-01 t', owner): a CHAIN of burns (each within `CHAIN_GAP` 0.7 s of the last) gets `CHAIN_HP` 2 extra hearts, used before the real ones (`P.chainHp`, reset when a burn starts a new chain), so a chain kills after 7 burns; single burns still kill after LAVA_HP 5. Tested in a lava pit: dead on the 7th burn.
- Nov 1 2026 (build '2026-11-01 u', owner): Cosmic Dragon and Fire Dragon pets REMOVED (pets.js PETS, schema.sql shop_prices rows + the keep-list, re-run it). Owned ones disappear from bags (cleanInv drops unknown items). Their pictures (cosmic_dragon / fire_dragon / frost_ball / flame_ball .png) stay in www/assets/pets; flame_ball.png is the source of the flying dragons' coloured fireballs (dragon_balls.py).
- Nov 2 2026 (build '2026-11-02 a', owner; one delivery for everything since build u):
  - Leaf Blower is now the GUITAR (weapons2.js; id `leaf_blower` kept for saves, recipe Electric Fan + Leaf Block unchanged): name, description ("Type /dance while holding it to play a tune"), seed colours, and new 1 px art (acoustic guitar: gold body with sound hole and bridge at the bottom left, brown neck with frets, headstock with yellow pegs at the top right). handfx.js: own `drawArmWithTool` branch: held at the body (`GTR_GRIP` 10.5, 21.5), `GTR_BIG` 1.35 bigger than other tools, `GTR_TURN` 0.4 (neck up and forward); swinging holds the neck (`GTR_NECK`) with the body out at the end; jump.js draws it the same size / grip in the jump pose.
  - /dance with the Guitar (hand or Hand slot): NO left-right lean (jump.js), you stand and play (strumming arm, talking mouth, notes). Works on a RIDE: rides.js draws the rider with a COPY of `equipped`, so it now keeps the real one in `c.rideBase` and `isMeDrawn(c)` (handfx.js, used by jump.js too) accepts either. Works SITTING on a chair / couch: the dance is no longer cancelled by sitting (only by a bed), `guitarOn` allows `rest.k === 'sit'`, and the wrapped `drawSitTool` sets `sitStrum` so the seated arm strums. No lean on a ride or while resting, with or without a guitar.
  - Beds (`beds.js`, new, loaded right after blocks64h.js): Bed and Hospital Bed use the owner's own bed picture, resampled to its 32 x 32 pixels (`BED_ROWS`: a-f wood, p q s blanket, 1-8 sheet / pillow), outlined, and recoloured per bed (`BED_STYLE`: Bed = mahogany + red blanket, Hospital Bed = white enamel + sky-blue blanket; owner: not grey). Set on `NEWART['bed:f']` / `SHOP_ICON`. Block numbers unchanged.
  - Sleeping (owner's video; `drawResting` wrapped in beds.js): the standing body UPRIGHT like idle (no lying, no slant), eyes shut, the SAME head size as standing (`BED_SIZE` 1, top at `BED_TOP_Y` -2.5, middle x `BED_MID_X` 14), ALWAYS facing right; only the head shows over a dome of blanket (`bedDome`, drawn with the rail / legs in `BED_FRONT` over the body; the body is clipped at the mattress edge); breathing, Zzz, a snore mouth every `BED_SNORE_MS` (drawTalk). Asleep you lose your aura, wings (back items with `wings`) and the held tool / weapon (a copy `c2` of the character); hats, hair, face, clothes, capes and jetpacks stay.
  - V swing for EVERY hand tool / weapon (scythes.js `vSwing`, `NO_V_SWING`): breaking with a sword, chainsaw, hammer, wand, the Guitar... uses the pickaxe's swing turn (`PICK_SWING_TURN`: arm and weapon at an angle like the scythe) instead of straight along the arm. Not the Water Gun, Dragon Hand, Feather Bow (and scythes keep their own).
  - APK updates (owner: a new APK wouldn't install over the old one): every GitHub build made a new random debug key. android/app/build.gradle signs debug and release with ONE key from env (`BALB_KEYSTORE`, `BALB_KEYSTORE_PASSWORD`, `BALB_KEY_ALIAS`, `BALB_KEY_PASSWORD`) and sets `versionCode` = `GITHUB_RUN_NUMBER` (versionName 1.0.N); .github/workflows/android.yml decodes the secret `BALB_KEYSTORE_B64` into `$RUNNER_TEMP/balb.jks` (warning if missing). The owner keeps balbtopia.jks + its passwords outside the repo (4 GitHub Secrets). Phones need ONE last uninstall (old APK had a random key); local Android Studio builds use another key and won't update a GitHub APK.
- Nov 2 2026 (build '2026-11-02 b', owner):
  - Feather Bow: a click OUTSIDE its range (`clampAim` square: REACH + BOW_RANGE, +1 with Red Visor / Laser Eyes) does nothing at all (no shot, no pose); before, it shot to the edge of the range. The Water Gun is unchanged.
  - Spear is THROWN (handfx.js end, `SPEARS`, `throwSpear`, `spearAt`): every punch / break with it in hand (wrapped `startPunch`) throws it from the hand to the point hit at `SPEAR_SPEED` 620 px/s like the arrow (straight, point first, faint streak), it sticks there `SPEAR_STICK` 90 ms, (build c: it no longer flies back; after sticking it is gone and the spear is in the hand again). While it is out the hand is empty (`spearHide` set per character in a drawCharacter wrapper; drawArmWithTool draws only the arm) and act does nothing with the spear (no second throw). The block is broken by the normal punch as before. Others see it: `Net.sendShot('spear', ...)`, handled in a wrapped `Net.onShot` (older builds ignore the unknown kind). Known: on a ride the spear may still show in the hand while thrown (rides.js draws the arm later, after the flag is reset).
- Nov 2 2026 (build '2026-11-02 c', owner): Spear thrown WITHOUT flying back (`spearAt` returns null after `SPEAR_STICK` 120 ms stuck in the block: the spear is in the hand again). Held like the scythe (handfx.js `SPEAR_GRIP` 16, 16 near the blade, `SPEAR_HOLD_TURN` = PI/4 - 0.16: about level, pointing forward, the shaft behind). Feather Bow out-of-range clicks checked again: no shot, no draw / twang (`P.bowT` untouched), no punch pose.
- Nov 2 2026 (build '2026-11-02 d', owner's video: the bow still shot at a RED cursor square): the Feather Bow now only shoots when the tile clicked is `inReach` (the same square as breaking, where the cursor is white); `BOW_RANGE`'s extra tile only matters for `clampAim`. Red square = no shot, no draw / twang, no punch.
- Nov 2 2026 (build '2026-11-02 e', owner): flying dragons (`sky` pets) wander while you stand still (`skyWander` / `SKY_WANDER` in pets.js, used by drawSky): after `idleMs` 1.2 s without moving they fly slowly (`speed` 30 px/s, smoothstep start / stop) past you to a spot `reach` 70-100 px on your other side, then back, a little higher going right and lower going left (`loopY` 8, an oval round you); after a pass they hover facing you `pauseChance` 40% of the time for 0.9-2.6 s. Roaring at a block holds the pass; moving again glides them back behind you (`back` 4/s). Drawing only, random per screen (not synced).
- Nov 2 2026 (build '2026-11-02 f', owner: too far): the idle wander stays CLOSE round you: `reach` 26-38 px from your middle (was 70-100), `speed` 22 px/s, `loopY` 10, so it is clearly circling the character.
- Nov 2 2026 (build '2026-11-02 g', owner): SUBSCRIBER + dollar prices.
  - Subscriber (`subscriber.js`, loaded after ground.js, before main.js): $1.99 a month through Google Play (`SUB_PRICE`, `SUB_PERIOD`, Play product id `SUB_PRODUCT` 'balbtopia_subscriber'). Paying is NOT built yet (owner chose SOON): the pop-up's SUBSCRIBE button says SOON. Subscribers get a SUBSCRIBER badge (`subBadge`, gold star) under the name in Menu -> Profile and in the wrench player menu (`#pmSub`; others' status from `player_subs`, cached `SUB_RECHECK` 60 s), and the 5 Subscriber skins.
  - Subscriber skins: `SUB_SKINS` (config.js) = red, white, green, violet, orange, appended to `SKINS` (+ `SWATCH`, `ARM_COLOR` in assets.js, `FACE_COLOR` in render.js). Pictures `www/assets/character/<colour>/` = the porcelain folder recoloured by `art-source/character/sub_skins.py` (skin pixels = pixels that differ between porcelain and deep; target colour x the pixel's lightness against the porcelain face, lighter -> towards white; it prints the ARM / FACE / SWATCH colours). assets.js loads BEFORE config.js, so its loops write the skin names out (keep them equal to SUB_SKINS). Profile: the normal row skips them (menu.js), a second row "Subscriber skins" (locked with a padlock + SUBSCRIBE button when not a subscriber; tapping a locked one opens the pop-up). GMs may wear them. When the subscription ends (`subEnforce` after each `subRefresh`) a Subscriber skin goes back to `skinBase` (the last normal skin, saved in the player save). A network error never takes the skin off. Other players' games accept the new skins (SKINS); the skin itself is not checked by the server.
  - Server (schema.sql SUBSCRIBERS, end of file; re-run it): `subscriptions` (id, until, source 'gm' | later 'google_play'), `my_subscription()` -> { until }, `player_subs(ids)`, `gm_set_sub(name, days)` (GM only; adds days from now or from the running end; 0 ends it). GM chat: /sub NAME [DAYS] (default 30), /unsub NAME; offline /sub works on your own account (localStorage `balbtopia.sub.<name>`). Tested in PGlite.
  - Prices in US DOLLARS (owner: international): TOPUP gold packs $0.99 / $1.99 / $3.99 / $9.99 / $19.99 (same gold as the old P50-P1,000), Balb Coin packs $0.49 / $0.99 / $2.49 / $4.99 / $11.99 (`usd` field, `usd()` formatter, economy.js); the Shop's real-money lock packs say "$ Dollars" (shop.js). Still SOON (no payments yet).
- Nov 2 2026 (build '2026-11-02 h', owner: swimming showed other skin colours): some code sorts body pixels by COLOUR (outfitBody for swim / sit / jump: white = top, blue = jeans; outfitMasked's shirt test; armParts' reddish-skin test), so violet skin turned white when swimming, white skin could take the shirt colour, and green / violet / white arms weren't cut out for tool swings. `subSkinMask(key, w, h)` (subscriber.js) finds a Subscriber skin's skin pixels by POSITION (pixels that differ between the porcelain and deep twin of the same frame; `subTwin` maps the key, sit_ keys via sitWithHead) and returns { m, por }: outfitBody skips those pixels, outfitMasked never paints them as shirt, armParts tests the porcelain twin's colours. Sitting: `sitBody` is wrapped for Subscriber skins = the porcelain sitting body recoloured like sub_skins.py (`subRecolor`), since scaling the warm sit picture can't make white / violet.
- Nov 2 2026 (build '2026-11-02 i', owner: clothes looked wrong on the new skins while jumping): shorts' `short` hem and the skirt / dress shape (clothes.js `clSkirt`) were in STANDING-frame rows, so mid-jump shorts vanished (every row past 178 = bare leg) and skirts / dresses were drawn across the chest. `bandRow(y, bands)` (wear.js) moves a standing row onto the jump frame's pants band; `clSkirt(src, w, gown, geo)` takes the jump frame's waist (pants[0]), hips' middle (`JUMP_INFO[f].skirtMid` 67 / 96 / 94) and a wider start (half 30). Also `subPending`: outfitBody / outfitMasked don't cache a Subscriber-skin repaint made before its porcelain / deep twin mask was ready (it would keep the colour-sorted mistakes).
- Nov 2 2026 (build '2026-11-02 j', owner's video: Ball Jersey all navy mid-jump): clothes PATTERNS (paintPixel: jersey sides, stripes, heart / star / bow prints, colour fades) are laid out in standing-frame pixels. `standPaint(w, part, x, y, f, bands)` (wear.js) moves a jumping-picture pixel to the standing frame first (x by `skirtMid` - 55, y by the shirt / pants / feet band) before painting; outfitBody's shirt / pants / feet paints and the jump skirt (`geo.paint`) use it. Sitting / swimming pictures still paint in their own pixels.
- Nov 2 2026 (build '2026-11-02 k', owner): (1) the Cat Ear Hoodie vanished mid-jump (jump.js dropped every `over` shirt and with it `hideHair`). Now `drawJumping` passes `pwJump` = the jump frame and photo_wear.js draws the picture shirt with `drawOverJump`: rows above `split` (hoodie 108: hood, ears, bangs) go with the head (+ hdy), the chest part turns round `PW_NECK` (60, 110) and moves by `PW_JUMP[f]` (crouch r 0.56 dx -12 dy 9; up 0 / 0 / -3; top 0 / -2 / -4) onto the jump picture's chest. Skull Tee has no split (all chest). Hair stays hidden under the hood. (2) New app icon: the /facejoke troll face (owner's own drawing, face_joke.png) on the peach head over the game's own sunset backdrop (sun behind the head). `art-source/icon_troll_sunset.py` writes the mipmaps (ic_launcher, _round, and adaptive _foreground + new _background PNGs; mipmap-anydpi-v26 XMLs now use @mipmap/ic_launcher_background) and www/assets/icon/icon512 / 192. Needs `npm run sync` + a new APK.
- Nov 2 2026 (build '2026-11-02 l', owner: mid-jump the raised hands were hidden by long hair / the Skull Tee): `drawJumping` draws the ARMS again after drawWorn (`jumpArms(body, f)` cuts them out of the drawn body with `jumpArmMask(f)`: peach jump picture's skin outside the standing head outline placed at the jump head (+hdy, grown 1 px), above body row 150, plus the dark outline touching them; cached in a WeakMap per body canvas), so hands are in front of hair, hats and shirt pictures. NOT with a `hood` shirt (Cat Ear Hoodie: the hood stays over the arms). Skull Tee also has `armsFront` (`overJumpPic` clears arm pixels from its jump chest picture).
- Nov 2 2026 (build '2026-11-02 m', owner: on the left the hair strands still showed on the cheek / over the hand): the arm mask (`jumpArmMask`) also takes `JUMP_HAND_POLY[f]` (frames 1 / 2: each raised arm's whole shape, edges along the hand's own inner outline, so the fingers lying over the head outline are in front too) and `JUMP_EAR_POLY[f]` (the ear / cheek between the left hand and the eye, down along the jaw: ALL body pixels there are drawn over the hair, so loose strands of long hair don't hang there). Checked with long black, long blonde, black bob, spikey and no hair; still skipped with the Cat Ear Hoodie.
- Nov 2 2026 (build '2026-11-02 n', owner): HOTBAR: slot 1 = the Wrench (fixed), no fist / weapon slot any more; slots 2-0 are the player's (`HB_FIRST` 1; old stacks keep their `hb` 2-9). Tools and weapons are NOT put in the Hand slot any more: they stay in the bag like everything else and are held from the bag (pop-up Hold / Put away) or a hotbar slot (`selectHand`: clothes still `wear`, anything else is held; tapping the slot you already hold = bare fist). `wear(tool)` just holds it. `hotbar.js` (loaded after subscriber.js, before main.js) wraps applyPlayer: an old save's `equipped.hand` goes back into the bag (still held) when there is room. Mannequins keep their own `hand` slot.
- Nov 2 2026 (build '2026-11-02 o', owner): the tool / weapon held straight from the bag (`heldBagStack()`: a tool, not on a hotbar slot, qty 1) shows at the START of the bag grid with the worn items (gold frame + check, `.cell.worn`), not in the grid; tap = `askPutAway` (HAND pop-up, Put away = bare fist). Its stack still counts as a bag slot, so one cell fewer is open there (`open`, locked cells' `slotLevel(p + 1)`); the count stays bagCount / bagSize. Not while trashing or picking from the bag. NOTE ui.js has a few LF-only lines among the CRLF ones: match edits byte for byte.
- Nov 2 2026 (build '2026-11-02 p', owner: the RECIPES Mystery Door lost every destination): qdoor.js wrapped enterWorldNow to `qdoors.clear()` BEFORE the original ran, but enterWorldNow saves the world being LEFT first, so every Mystery Door was saved EMPTY on leaving (the GM leaving RECIPES saved it empty on the server, and the rv still matched, so nobody rebuilt it). Now `genWorld` is wrapped to clear qdoors instead (new worlds only; loaded ones get theirs from applyWorld). RECIPES tag `L13:` so every game rebuilds it with its 475 destinations (the GM's next visit saves it back). Mystery Doors in players' own worlds that were already saved empty can't be brought back: re-add them with the wrench. Tested offline: RECIPES 475 -> leave -> back 475; a world's Mystery Door keeps its list after leaving.
- Nov 2 2026 (build '2026-11-02 q', owner): `bounce.js` (after hotbar.js, before main.js), blocks 377-379 (NEXT FREE BLOCK: 380), 64 px art (pix64Canvas), Balbtopia recipes in farming.json (+ trees) and SPLICE:
  - Bounce Block (377, solid) = Jelly Block + Red Balloon: touching it bounces you off a little: on top a hop (`BOUNCE_UP` 380 px/s, ~1.2 tiles, again on every landing), its side pushes you back (`BOUNCE_SIDE` 300 + a small hop, ~1.5 tiles), your head knocks you down (`BOUNCE_DOWN`). The block squishes on the touched side (`BOUNCE_HIT`).
  - Spring (378, solid) = Bounce Block + Steel Block: every landing throws you up by itself; the height you fell comes back (`SPRING_K` 1, at least `SPRING_MIN_H` 80 px, x`SPRING_HOLD` 1.3 holding jump, at most 12 tiles) and you rise slowly (`fallGravity` wrapped: GRAVITY x `SPRING_G` 0.5 while `springUp`). Tested: drop 0 / 3 / 6 / 10 tiles -> 2.4 / 2.6 / 5.6 / 8.1 tiles (MAX_FALL caps the fall). The coil squashes (4 pictures).
  - Portal (379, walk-through, in DOOR_IDS: number, label, wrench EDIT DOOR, bubble) = Mystery Door + Galaxy Block: walking into it = `useDoor` at once (no click). `portalArmed`: after any door trip / entering a world you must step out of every portal before one fires again (arriving in a portal never sends you back). No destination = nothing (one hint toast). 8-frame swirl.
  - `step` is wrapped (stepBounce / stepPortal after the normal step); a synth `boing()` sound. Only your own physics: other players bounce on their own screens.
- Nov 2 2026 (build '2026-11-02 r', owner):
  - FALLING as quick as rising: `fallGravity` (physics.js) uses `FALL_GRAVITY` (= RISE_GRAVITY 1150, x APEX_K for the first APEX_VY of the fall) for every fall, not GRAVITY 1700. A held jump: 27 frames up, 28 down (91 px). An 8-tile fall takes 0.73 s. net.js's in-between guess and the Spring's fall height (bounce.js) use it too. MAX_FALL unchanged.
  - Bounce Block: no arrows on its picture.
  - The WRENCH is only SELECTED, never held (ui.js): picking it sets `hand` = 'wrench' (every wrench function as before) but keeps `wrenchKeep` = what you held; `shownHand()` is what is drawn (render.js me object `hand`, plus `wr`) and sent (`hd`, plus `wr`; liven.js shows the little mark with `c.wr`). Tapping the Wrench again goes back to that item.
  - Any hotbar slot can be selected, EMPTY ones too (`hbSel`; `selectEmpty(k)` = bare fist, `selectSlot(k)` for the number keys). The highlight follows `hbSel` while it still matches what is held, else the slot holding `hand`. CSS `.hb.empty.on`.
- Nov 3 2026 (build '2026-11-03 a', owner's video):
  - HAND SLOT IS BACK (undoes build n's "held straight from the bag"): a tool / weapon is WORN in `equipped.hand` like clothes (out of the bag, shown as a worn cell at the start of the bag, tap = Unequip). `wear(tool)`, `selectHand(tool)` (hotbar) and the bag pop-up's EQUIP (`aUse`) all put it there; the old one goes back to the bag. Picking a block / seed / the Wrench keeps it on (drawn in the hand, render.js `shown`); an EMPTY hand = `bareHand()` = that weapon, so `selectEmpty`, tapping the held slot again and coming back from the Wrench all hold the weapon with its own punch / effects (`shownHand` falls back to `bareHand()`). hotbar.js now MIGRATES saves of builds n-r: a tool held from the bag goes into the Hand slot on load.
  - Riding: the bare-fist punch / placing arm (`drawPunch`) and the Laser Eyes beam (`drawLaser`) are noted in pass 2 like `drawArmWithTool` (rides.js `rideLater`) and drawn after it, whole, over the ride: the punching hand is no longer cut at the seat.
  - ELEVATOR (`elevator.js`, after bounce.js, before main.js), blocks 380 Elevator + 381 Elevator Exit (NEXT FREE BLOCK: 382). Recipe Elevator = Door + Steel Beam (420 s; farming.json + SPLICE). Both are doors (`DOOR_IDS`: numbered, saved / synced in `signs`, wrench = EDIT DOOR), joined by door ID both ways. Placing an Elevator starts `elevPick`: a see-through exit mock-up follows the pointer (green / red dashed square, the elevator blinks gold; drawn from a `drawSetupBadges` wrapper); the next NEW press (`armed` after pointerup) on any empty tile you may edit places the exit (free, `retired` item, never dropped: `breakDrop` wrapper); tapping the elevator itself = later. Standing in it + click (`useDoor` wrapper) = `startElevTrip`: doors shut (`ELEV_CLOSE` 450 ms; 64 px art: steel frame, wood cabin, 2 sliding doors `drawElevDoors(k)`, arrow indicator lit), hold, the camera glides to the exit (`stepElevTrip` from a render wrapper, 600-1600 ms by distance), you are moved there, ding, the exit's doors open (`ELEV_OPEN`). While riding: `step` frozen, `act` ignored, your character is clipped to the doorway and the doors are drawn over you (drawCharacter wrapper, outermost). The exit takes you back. No exit (broken / old) + builder = place it again. Breaking the elevator removes its exit; breaking the exit unlinks the elevator. Wrench set to another world = a normal door trip. Other players only see you move door to door (the animation is local). Tested in Chromium (offline).
- Nov 3 2026 (build '2026-11-03 b', owner):
  - Spring (378) has NO collision now: `solid: false, plat: true` (bounce.js), so you walk through it; only landing on its top (a platform: stand on it from above, jump up through it) throws you up, same strength as before.
  - BOUNCE MUSHROOM (block 382, NEXT FREE BLOCK: 383; `bounce_mushroom`, recipe Mushroom + Spring, 360 s; farming.json + SPLICE): like the Spring (walk-through platform, lands = thrown up, slow rise) but `MUSH_K` 1.6 x higher (min ~4 tiles). 64 px art `paintMushroom` (pink spotted cap on a cream stem, squashes like the coil, `mushPic`).
  - Checkpoint kept through doors / portals / Mystery Doors inside the same world: `toDoorId` (signs.js) puts `P.cp` back after `toDoor()`; leaving the world (enterWorldNow) still forgets it, and the owner's Spawn / kick (`toDoor`) still clears it.
- Nov 3 2026 (build '2026-11-03 c', owner: bigger body, slanted): Bounce Mushroom art: a THICK stem (foot ~32 px wide) leaning right (`lean` 9 px at the top) with two ring marks, and the cap tilted with it (`th` 0.2 rad, spots placed in the cap's own frame). Squashing lowers the cap and straightens it a little.
- Nov 3 2026 (build '2026-11-03 d', owner: "left and right"): the Bounce Mushroom leans the way you face when you place it: MUSH_T is in `FACING` (furniture.js; act sets `FACE_LEFT` in vari), the bounce.js drawNewBlock mirrors it when the bit is set. Facing right = leans right.
- Nov 3 2026 (build '2026-11-03 e', owner: "one block, slanted left AND right"): builds c-d were wrong: the Bounce Mushroom no longer leans or follows your facing (FACING / mirroring removed). Its thick stem is SYMMETRIC: narrow under the cap (x 23-41 of 64), both sides slanting out to a wide foot (x 10-54), level cap.
- Nov 3 2026 (build '2026-11-03 f', owner: not so slanted): Bounce Mushroom stem x 22-42 under the cap to 15-49 at the foot (was 23-41 to 10-54).
- Nov 3 2026 (build '2026-11-03 g', owner): `fishing.js` (after elevator.js, before main.js).
  - Bubbles for timed blocks: standing on an ATM Machine or a Bait Basket shows a bubble above it like a tree's (name, "Ready in 23h 59m 59s" + bar, or "Ready! Click it" / "A Worm is inside!"): `timedBubble` from a `drawTreeBubble` wrapper (a tree under you wins).
  - BAIT BASKET (block 383, NEXT FREE BLOCK: 384; `bait_basket`, recipe Hay Bale + Dirt, 360 s; walk-through, 64 px art: woven wicker basket, braided rim, side handles, lid with a knob). Like the ATM: a new one starts EMPTY, full every 24 h; its time is kept in the ATM's `atms` map (atm.js `atmList` now also keeps `isBaitBoxT` tiles, so it is saved as `atm` and synced in the tiles message; actions.js already deletes it when broken). Empty = lid shut; full = lid lifted a little on the right (`paintBasketLid` lift 15) and ONE bait peeks out (`BAIT_PEEK`, the worm wriggles): `baitIn(i)` picks Worm / Snail / Shrimp from the tile + the last-emptied time (same on every screen). Click within reach (`useATM` wrapper; players who canEdit) = that bait drops out (spawnDrop by you), 24 h again; empty = a normal punch.
  - Items: Worm, Snail, Shrimp (kind 'bait', 64 px art `paintWorm` / `paintSnail` / `paintShrimp`, only from a Bait Basket) and the FISHING ROD (`fishing_rod`, a hand tool in TOOLS / HDT_ART: bamboo rod with joints, cork grip, reel, line with a red and white float; recipe Bamboo Block + Water Bucket, 360 s). No fishing yet (owner may ask for it next).
- Nov 3 2026 (build '2026-11-03 h', owner): FISHING + AQUARIUM, `fish.js` (after fishing.js, before main.js). Block 384 Aquarium (NEXT FREE BLOCK: 385).
  - Rods: Fishing Rod, Golden Rod (Fishing Rod + Golden Block, 420 s), Noah's Rod (Golden Rod + Rainbow Block, 600 s); `rodSprite` art (Noah's: rainbow bands). `ROD_INFO[rod].m` multiplies the chance of each size, `.wait` the bite time. Baits `BAIT_INFO` the same (worm 1, snail medium/big x1.5, shrimp medium x1.5 big x2.5 huge x2).
  - Bait pick: tapping the rod's worn cell in the bag opens FISHING ROD (`askUnequip` wrapper -> `openRodPop`: Worm / Snail / Shrimp with counts, the size odds, Unequip). `fishBait` and `fishRec` (heaviest per fish) are in the player save (playerData / applyPlayer wrappers).
  - Casting (act wrapper; only a NEW press, `pressN` counted by a capture pointerdown listener): holding a rod, a click on a tile without a block (or water on a walk-through block) up to `FISH_RANGE` 6 tiles: the float flies there (`CAST_MS`). No water (`hasWater`) = it comes back (`BACK_MS`). Water = waits, bobs, rings; a bite after 2.5-7.5 s x rod / bait wait: "!" over the float, it jerks, splashes, for `BITE_MS` 3.2 s. A click while it bites = caught (one bait used, `rollFish`, bag), the fish flies along the line to you (`CATCH_MS`), toast with lb (+ "New record!"). Click earlier = reel in (no bait used); missed = "It got away!" and it waits again. A block / tree / player under the click = a normal punch. Walking more than 8 tiles away snaps the line. No bait picked = the pop-up opens. Only your own screen draws the line (`drawFishing`, from a drawTreeBubble wrapper).
  - Fish (kind 'fish', `FISH_LIST` [id, name, size, lb min, lb max, weight in size, look]); lb = min + (max - min) x r^2. Sizes: Small (base 70%): Sardine 0.1-0.4, Goldfish 0.2-1, Clownfish 0.3-1.2, Crab 0.5-3; Medium (24%): Starfish 1-5, Pufferfish 1-8, Salmon 5-25, Octopus 10-40; Big (5%): Tuna 60-450, Swordfish 150-650, Shark 300-1,800; Huge (1%): Crocodile 500-1,500, Whale 40,000-100,000. Art: `paintFishBody` (options) + paintStar / paintOcto / paintCrab / paintCroc / paintWhale, 64 px.
  - Aquarium (384, walk-through, Glass Block + Water Bucket): dark see-through water (`AQ_TINT`) behind, fish swim (`drawAquariums` from a drawSetupBadges wrapper: one tank = touching aquarium tiles `aquaGroup`, clipped to its tiles, `SWIM` state per fish), glass front over them (sheen, frame on open sides, a round hole on each top tile). Hold a fish + click = in (`aquaPut`, `AQ_PER_TILE` 3, any tile of the tank with room); wrench = AQUARIUM pop-up (tap a fish = out, Add fish = `pickFromBag`). A tile with fish can't be broken. World save `aq` [[tile, [ids]]], show event k 'a'. NOT kept in a player's own LOBBY yet (lobby.js saves only its own keys).
- Nov 3 2026 (build '2026-11-03 i', owner, with his own sea animal sheets):
  - The drawn fish of build h are GONE. Fish now use the owner's pictures: `art-source/fish/sea_sheet_big.png` / `sea_sheet_small.png` (7 rows x 4 swim frames, see-through with a half see-through glow) cut by `art-source/fish/sea_cut.py` (alpha >= 128 kept, pieces grouped per row / column, 4 frames per animal in equal cells, longest side 96) -> `www/assets/fish/<id>.png`, loaded through `A['fish_<id>']` (IMG). Used: whale, octopus, squid from the big sheet; clownfish, dolphin, sea_turtle, jellyfish, seahorse, shark, stingray from the small one (the big sheet's ray / shark / dolphin / turtle are not used). `drawFishAt(ctx, id, L, frame)` (smooth, the pictures are drawn smaller), frames turn while they swim / fly in.
  - FISH_LIST lb: Small: Clownfish 0.2-0.6, Seahorse 0.1-0.4, Jellyfish 0.5-4; Medium: Squid 5-30, Octopus 10-40, Sea Turtle 60-300; Big: Stingray 50-350, Dolphin 150-600, Shark 300-1,800; Huge: Whale 40,000-100,000. Old fish ids (sardine, goldfish, ...) no longer exist (cleanInv drops them).
  - What comes up (`CATCH_ODDS` [fish, junk, nothing]): Fishing Rod 70/18/12, Golden 78/14/8, Noah's 86/9/5. Junk: Empty Bottle, Empty Can (kind 'junk', 64 px art). Nothing = "Nothing! The Worm was eaten". The bait is used in all three.
  - While your line is out, the rod in your hand has no line / float of its own (`rodBare`: the tip column cleared; `fishMeDraw` set by a drawCharacter wrapper for your own character only).
  - Block 384 (id `aquarium`) is now called FISH TANK (pop-up, toasts, seed); the old decoration block 128 `fish_tank` is renamed "Small Fish Tank" so the names don't clash.
- Nov 3 2026 (build '2026-11-03 j', owner):
  - The fishing line starts AT the rod's end: fish.js watches `drawImage` (prototype patch) for the bare rod picture (`rodBare`, flagged `rodBare`) and maps its tip pixel (29.5, 4.5 of 32) to the screen; drawn on shadow.js's off-screen canvas first, the point is carried over when that canvas is copied to the screen (`rodTipOff`). `rodTip()` uses it when seen within 60 ms, else the old spot near the hand.
  - FISH TANK LID (block 385, NEXT FREE BLOCK: 386; `tank_lid`, White Block + Glass Block, 240 s): a white jar lid (ridged rim, inner ring, shine) in the middle of a see-through tile. Fish go into a tank ONLY through a lid touching it (any side): hold a fish + click the lid (`lidTank`, `aquaPut(tank, id, lid)`); wrench the lid = that tank's window. Clicking the tank with a fish only says to use the lid; the tank window's Add fish shows only when the tank has a lid (`tankHasLid`).
  - Fish Tank glass is plain inside (no sheen stripes, no hole), only the frame on its open sides (`aquaGlass`).
  - Every catch weighs 50-200 lb (owner): Seahorse 50-65, Clownfish 50-70, Jellyfish 55-80, Squid 70-105, Octopus 80-115, Sea Turtle 90-130, Stingray 110-150, Dolphin 130-170, Shark 150-190, Whale 170-200. Chances unchanged.
- Nov 3 2026 (build '2026-11-03 k', owner: "3 sizes for every fish"): every animal comes in 3 SIZES, each its own item (`FISH_CLS`): Small `<id>` 50-105 lb, Medium `<id>_m` 110-150 lb, Large `<id>_l` 160-200 lb (names "Small Seahorse"...; a Large one's rarity is one tier up). FISH_LIST is now [id, name, tier, weight]; `FISH_BY[itemId]` = { sp (picture), size (tier), cls }. A catch rolls the animal by tier (as before), then its size by `clsChances` (base 60 / 30 / 10, Medium x rod / bait m[1], Large x m[2]: Fishing Rod + Worm 60/30/10 ... Noah's Rod + Shrimp 20/30/50), lb inside that size's range. Drawn length `fishLen` = tier length x 0.75 / 1 / 1.3. Bag icons carry an S / M / L badge (green / gold / red). The rod pop-up shows both odds. The build j per-animal lb ranges are gone.
- Nov 3 2026 (build '2026-11-03 l', owner):
  - 3 more animals from the owner's `art-source/fish/sea_sheet_deep.png` (6 x 6, two rows = 12 swim frames each; sea_cut.py now takes per-sheet column counts `COLS` and joins an animal's rows): Flounder (Common), Marlin and Anglerfish (Rare), each in Small / Medium / Large like the rest. `FISH_FRAMES` (12 for these, else 4) is used by `fishFrame`.
  - The FISH TANK is a BACKGROUND now: bg 41 (NEXT FREE BG: 42), item `aquarium` kind 'background', picture `NEWART.aquarium` (dark see-through water). Blocks can be placed over it; a tank tile = `isAquaAt(i)` (bg). The fish and the glass frame are drawn after the backgrounds and BEFORE the blocks (fish.js wraps render.js `blockLayers()`, which render calls right there), so blocks over the tank stand in front of the fish. Clicking / wrenching a tank tile that has a block on it hits the block as usual. Block 384 is kept only as `aquarium_old`: applyWorld turns any such tile into the background.
  - The Fish Tank Lid also works ON a tank tile (a block over the background), not only beside it (`lidTank`, `tankHasLid`).
- Nov 3 2026 (build '2026-11-03 m', owner): a broken Fish Tank Lid ALWAYS floats out as itself, like the ATM (fish.js `breakDrop` wrapper returns { block: true } for `tank_lid`: never a seed, coins or nothing). Tested: 10 lids broken = 10 lids on the floor.
- Nov 3 2026 (build '2026-11-03 n', owner: Large looked as small as Small): drawn length in a Fish Tank (`fishLen`): Small = the old Large (tier length x 1.3), Medium = 2 tiles (64 world px), Large = 3 tiles (96), for every animal (`FISH_CLS_LEN`). Swim targets (`pick`) keep a big fish's body inside its row / column of tank tiles when the tank is big enough (else the middle of the run; a tank smaller than the fish clips it). The catch flying to you is at most 44 px long.
- Nov 3 2026 (build '2026-11-03 o', owner: "thinner strokes when big"): Medium and Large fish are drawn from `thinStrip(sp, im, n)`: a copy of the strip whose outer dark outline (r + g + b < 110 touching see-through) is peeled n times (Medium 1, Large 2), cached per animal + n. Small uses the picture as it is.
- Nov 3 2026 (build '2026-11-03 p', owner):
  - Whale has a stroke like the others: sea_cut.py `OUTLINE` { whale: 2 } puts a 2 px dark navy ring round each frame (scaled smaller first so it still fits 96 px).
  - `thinStrip` only peels where the stroke is thicker than 1 px (the 2 pixels on the inner side are dark too), so faces (the clownfish's) keep their outline on Medium / Large.
  - Fish Tank recipe is now Glass Pane + Wood Block (rarity 14, Uncommon: an ordinary block that drops normal coins / seeds when broken; was Glass Block + Water Bucket = 47).
  - FISH TANK SET (Shop SETS, `set_fishing`, 5,000 gold): 1 Bait Basket, 1 Fish Tank Lid, 1 Water Bucket, 20 Fish Tanks into the bag (fish.js `FISH_SET`, own `buy` wrapper like sets.js: bag-room check, Wallet.buy on the server). schema.sql: shop_prices row ('set_fishing', 1, 5000, false, 0) + the keep list: RE-RUN schema.sql or the server refuses the purchase.
- Nov 3 2026 (build '2026-11-03 q', owner: "strokes look ugly, remove every animal's stroke"): sea_cut.py `unstroke` takes each animal's dark outline off on the full-size sheet (near-black pixels, max(r, g, b) < 48, joined to the see-through outside through other near-black pixels; eyes / mouths inside the body stay), before scaling. No outline is added (`OUTLINE` empty; the whale's of build p is gone). The game no longer thins outlines (`thinStrip` unused). Re-run the script if a sheet changes.
- Nov 3 2026 (build '2026-11-03 r', owner: build q "broke" them, go back and just make the stroke thinner): sea_cut.py no longer calls `unstroke` (the animals' own outlines are back), the whale gets a 1 px outline (`OUTLINE` { whale: 1 }). In the game EVERY size is drawn through `thinStrip` (Small / Medium 1 pass, Large 2), which never peels the stroke away completely.
- Nov 3 2026 (build '2026-11-03 s', owner):
  - Animals never stick out of a Fish Tank: drawAquariums works out the tank's box (its tiles' bounding box, minus 6 px) and draws each fish at most that big (`sz` = fishLen, shrunk to fit width and height using the picture's height / width), and swim targets use the fish's real half width / height.
  - Fish Tank window (`openAquarium`, `.tankwin` CSS in fish.js): "N fish inside · room for M" on top, then ONE ROW per kind of fish (same item = one row with "xN", biggest animals first), a Take button on the right of each row (takes one), the list scrolls (max-height min(48vh, 300px)) and keeps its scroll after a Take.
- Nov 3 2026 (build '2026-11-03 t', owner):
  - A fish that doesn't fit can't go in: `aquaPut` compares `fishNeeds(id)` (tiles wide x tall for its full drawn size `fishLen` and its picture's shape) with `tankBox(group)` (the tank tiles' bounding box) and refuses with "it needs a tank W x H tiles (this one is ...)". E.g. Small Clownfish 1 x 1, Small Whale / Medium Shark 2 x 1, Large Shark / Large Whale 3 x 2, Large Seahorse 2 x 3. Fish already inside a tank that later got smaller are still drawn shrunk to fit.
  - Fish Tank Set costs 10,000 gold (fish.js FISH_SET + schema.sql shop_prices row: RE-RUN schema.sql).
- Nov 3 2026 (build '2026-11-03 u', owner):
  - The FISHING ROD comes only from the Fish Tank Set now (set = Fishing Rod, Bait Basket, Fish Tank Lid, Water Bucket, 20 Fish Tanks; 10,000 gold). Fishing / Golden / Noah's Rod are out of the recipes (fish.js retires their seeds, removes their SPLICE lines and the "= A + B" text; farming.json lines removed). Golden / Noah's Rod will be seasonal: see "Ideas" (SEASONAL EVENT SETS).
  - SPOTLIGHT (block 386; `concert.js`, after fish.js; Galaxy Block + Neon Lights, 360 s): a black stage light on a yoke (64 px `paintSpot`, the can tilts with the beam, 9 pictures). Its beam (`drawSpotBeams`, from a drawSetupBadges wrapper: after blocks, before players, composite 'lighter') points up `SPOT_LEN` 11 tiles, swings `SPOT_SWING` 0.62 rad each way every `SPOT_MS` 2.6 s, colour going round the rainbow; each tile on its own beat from the tile number (same on every screen).
  - BLACKOUT MACHINE (block 387, NEXT FREE BLOCK: 388; weather.js `WEATHER_BLACKOUT`, weather 'blackout' after desert in currentWeather; Shop WORLD 10,000 gold, shop_prices row tracked: RE-RUN schema.sql): the backdrop is one plain colour `BLACKOUT_BG` #141419 (not pure black), no hills / sun / clouds (concert.js wraps drawBg). Glass-dome machine art, dark with a crescent moon. Switches on / off like the other machines.
- Nov 3 2026 (build '2026-11-03 v', owner): STAGE SET + DISCO MACHINE (concert.js, weather.js). Blocks 388-392 (NEXT FREE BLOCK: 393):
  - 388 Stage (`stage_block`, solid: wooden boards, gold trim, black skirt), 389 Red Curtain (`red_curtain`, walk-through, velvet folds; the top one of a stack gets a gold rail + swag, the bottom one a gold fringe), 390 Steel Truss Post (`stage_truss`, walk-through, dark steel `STL` ramp), 391 Steel Stage Platform (`stage_platform`, plat like the Steel Beam, joins sideways, end posts on open sides). 64 px art (`paintStage` / `paintCurtain` / `paintTruss` / `paintTrussPlat`, `stagePic`). Set-only items: no recipes, no rarity (a broken one drops itself).
  - 392 Disco Machine (weather.js `WEATHER_DISCO`, weather 'disco'; Shop WORLD 10,000 gold, tracked): the backdrop is a wall of little mirror squares (`drawDiscoBg`: a 40 x 40 tile of `DISCO_WALL_CELL` 14 px squares in `DISCO_WALL_COLS` pink / purple / silver / grey, lit top-left, drifting a quarter with the camera) with white flashes and 4-point stars on random squares, each living `SPK` 420 ms, staggered.
  - STAGE SET (`set_stage`, Shop SETS, 20,000 gold: price picked by Claude, owner gave none): 4 Spotlights, 20 Stage, 12 Red Curtains, 8 Steel Truss Posts, 10 Steel Stage Platforms, 1 Disco Machine. `itemSet(S)` in concert.js makes a Shop set that gives items with amounts (same buy flow as the Fish Tank Set). schema.sql rows set_stage + disco_weather_machine + keep list: RE-RUN schema.sql.
- Nov 3 2026 (build '2026-11-03 w', owner):
  - SPOTLIGHT redone: two pictures, the stand (`paintSpotStand`: base + yoke) and the HEAD (`paintSpotHead`: can + glowing lens), the head turned round its pivot `SPOT_PIV` by the beam's angle every frame (drawNewBlock), so it always points where the light goes. The beam starts AS WIDE AS THE LENS (`SPOT_LENS_R`, at `SPOT_LENS` px from the pivot along the head) and opens out from there (a quad with a linear gradient, plus a bright core), not from a point.
  - HALLOWEEN MACHINE (block 393, NEXT FREE BLOCK: 394; weather.js `WEATHER_HALLOWEEN`, weather 'halloween'; Shop WORLD 10,000 gold, tracked: RE-RUN schema.sql). concert.js `drawHalloweenBg`: sky gradient black at the top to green #2d6a33 at the horizon (= the world's ground line on screen), 90 twinkling stars up high, the owner's grim moon top right, a band of mountains, then a repeating row (`HW_ROW`) of his silhouettes (trees, castle, houses, manor) standing on the horizon; layers drift with the camera (0.01 / 0.08 / 0.15). Pictures from his sheet `art-source/halloween/halloween_sheet.png`, cut by `halloween_cut.py` (boxes in `BOX`, x0.6) -> `www/assets/halloween/*.png`, loaded via `A['hw_<name>']`.
- Nov 3 2026 (build '2026-11-03 x', owner): the Halloween moon is YELLOW like the lit windows (halloween_cut.py `moon_yellow`: the grey face -> #ffc434, the dark craters / eyes / grin -> deep amber, by brightness) with a soft light-yellow glow drawn behind it (radial gradient in drawHalloweenBg) so it blends into the sky.
- Nov 3 2026 (build '2026-11-03 y', owner): the moon's face is a dim, dusky yellow (#967022, close to dark) instead of bright window yellow; dark parts #221606. The glow behind it is unchanged.
- Nov 3 2026 (build '2026-11-03 z', owner): moon back to the bright window-yellow face (#ffc434), and its dark parts (craters, eyes, grin) are now only a little darker than that yellow (#c4841a) instead of deep amber, so the face reads softly. (Build y's dim face is undone.)

- Nov 3 2026 (owner, fishing, build za): one arm swing per cast/reel (`fishSwing`, fish.js; `P.punch.dur` 0.5 s, physics.js honours it; `swingTurn` wrapper): cast = arm swings DOWN and the float leaves at `THROW_AT` (0.2 s); reel in = reversed swing (`punch.rev`, down -> up). Cast only onto the top of a water body (`waterSurface`), `FISH_RANGE` 3 tiles. Bite after 14-30 s (`nextBite`, no rod/bait factor). `CATCH_ODDS` [fish, junk, nothing] = rod 25/65/10, golden 33/58/9, Noah 45/48/7; junk is 9 in 10 Empty Bottle. 195-200 lb = 1 in 100 Large fish.
- Nov 3 2026 (owner, build zb): fishing has NO water splashes any more (fish.js; the Fish Tank still splashes) and the float is a 7 x 7 pixel-art ball (`FLOAT_PIX`). Halloween backdrop: only 16 stars at random heights (`HW_STARS` in concert.js, mulberry32; the old hash lined them up on a curve). `art-source/halloween/halloween_clean.py` removed the stray floating bits (twigs, bats, slivers) from `www/assets/halloween/*.png` by keeping only the biggest piece of each; originals are in `art-source/halloween/before_clean/`.
- Nov 4 2026 (owner, build '2026-11-04 a'): NIGHT MACHINE (block 394 `night_weather_machine`, weather.js, Shop WORLD 10,000 gold, schema.sql shop_prices row + the delete list; next free block 395). Weather name 'night' (after halloween in `currentWeather`). Backdrop `drawNightBg` (concert.js, after the Halloween one): blue sky gradient, 48 twinkling stars at random heights (`NIGHT_STARS`, seeded `nightRnd`), a plain FACELESS moon (`assets/night/moon.png`, made by `art-source/night/night_moon.py`), two blue ridges (`nightRidge`, whole-number sine waves so they repeat every `NIGHT_PERIOD` backdrop heights) and a row of pines (`NIGHT_PINES`), each layer drifting with the camera. Like the other machines: one punch = off / on, only one machine runs at a time.
- Nov 4 2026 (owner, build '2026-11-04 b'): Night backdrop pictures are the owner's silhouette sheet (`art-source/night/silhouettes_sheet.png`, cut by `art-source/night/night_cut.py` into `www/assets/night/`: oak, pine, oak2, palm, castle (the house), grass, moon; shrunk 8x, flat dark blue, drawn without smoothing). The moon is his flat disc in cream with a radial glow; the house and the grass have a soft blue glow picture (`castle_glow.png`, `grass_glow.png`, `NIGHT_PAD` 8). The row `NIGHT_ROW` replaces the procedural pines; the procedural blue ridges stay. BOTH moons (Night and Halloween) are now FIXED on the screen (`moonSpot`: x 72% of the width, y 8% of the height, no camera term), so they stay put when you jump or walk. The earlier cratered moon (`night_moon.py`) was removed.
- Nov 4 2026 (owner, build '2026-11-04 c'): Night backdrop now uses the owner's ONE night picture (`art-source/night/night_scene.png`: grey pixel moon, dark mountains, trees + grass), split by `art-source/night/night_cut.py` into `www/assets/night/moon.png`, `mountains.png` (the mountains ALONE and WHOLE: what the trees hid is carried on and inpainted) and `front.png` (trees + grass); mountains.png and front.png are the same size (2172 x 724). `drawNightBg` (concert.js) draws the moon with a radial glow (fixed on the screen, `moonSpot`), then the mountains (drift 0.06) and the front (0.15), each repeating at 0.5 backdrop heights tall. The castle / oak / pine / palm / grass sprites and the procedural ridges of build b are gone.
- Nov 4 2026 (owner, build '2026-11-04 d'): the owner liked build b's Night look better than c's, so it is BACK (silhouette sheet: `art-source/night/silhouettes_sheet.png` -> `night_cut.py` -> `www/assets/night/` oak, pine, oak2, palm, grass (+ `grass_glow.png`), moon; flat cream moon with glow, fixed on the screen; blue procedural ridges), but WITHOUT the house (castle) and with MUCH BIGGER trees (`NIGHT_ROW` heights 0.26-0.42 of the backdrop; were 0.14-0.22). Build c's `mountains.png`, `front.png` and `art-source/night/night_scene.png` were removed.

- Nov 4 2026 (build e): Night backdrop trees are ONLY coconut palms (`NIGHT_ROW` in concert.js: [pic, height, gap, flip, opacity]); many of them, some flipped left/right, some see-through (opacity < 1, drawn first so they stand behind). Low grass tufts kept. oak / oak2 / pine sprites removed from assets/night and night_cut.py. GAME_BUILD '2026-11-04 e'.
- Nov 4 2026 (build f): FIX: build e had cut the Halloween backdrop code out of concert.js (a slice started at Halloween's identical row comment). Restored: Halloween (16 seeded stars, fixed moon) is back before the Night section. When editing concert.js use unique anchors. GAME_BUILD '2026-11-04 f'.
- Nov 4 2026 (build g): Night grass tufts have NO glow any more (grass_glow.png removed, night_cut.py `GLOW = {}`), and are scattered all along the row between the palms (bigger, mixed sizes / flips, in `NIGHT_ROW`). GAME_BUILD '2026-11-04 g'.
- Nov 4 2026 (build h): Night moon = the owner's cratered yellow moon (art-source/night/moon_ref.png), recoloured by brightness onto a cream ramp and shrunk to 72 px (`moon_from_ref.py`; run it AFTER night_cut.py, which only writes a flat moon). Drawing code unchanged. GAME_BUILD '2026-11-04 h'.
- Nov 4 2026 (build i): Night moon is a true circle (disc cropped tight, 96 x 96, circle mask) drawn at the Halloween moon's size (`mh = bh * 0.3`) with smoothing on. GAME_BUILD '2026-11-04 i'.
- Nov 4 2026 (build j): owner took back the fixed moons: Night AND Halloween moons are NOT fixed on screen any more, they sit and drift like at first (x = W * 0.72 - cam.x * Z * 0.01, y = max(H * 0.04, horizon - bh * 0.78); `moonSpot` takes horizon + bh). Night moon keeps the new cratered circle at Halloween size. GAME_BUILD '2026-11-04 j'.
- Nov 4 2026 (build k): Night moon picture is now 256 x 256 with soft anti-aliased edges (no pixel shrink / alpha threshold in `moon_from_ref.py`), so the circle is as smooth as the Halloween moon. GAME_BUILD '2026-11-04 k'.
- Nov 4 2026 (build '2026-11-04 a', owner: his picture of a green leaf with petals / wisps under it: "add it to the rides, the character STANDS on it, the leaf over his feet, remove the effects under it; behind him leaves of different colours and sizes come out, swinging, going left, fading as they get away"): LEAF GLIDER ride (`ride_leaf`, rides.js `kind: 'leaf'`, 90,000 gold, Legendary, speed x1.45; schema.sql shop_prices row + keep list: RE-RUN schema.sql). The owner's picture is in `art-source/rides/leaf_glider_source.png`; only the green leaf was kept (the petals and wisps below it dropped), cut to 56 x 21 pixels with its own dark outline (`leaf_glider_cut.png`) and copied into `LEAF_MAP` / `LEAF_PAL` (painted like the other rides, `rideCanvas` now skips the extra outline when `ol` is null), `cell` 0.45 (about 25 world px wide). `drawLeafRider` (called first in the drawCharacter wrapper for kind 'leaf', none of the seat / two-pass code): the rider is drawn WHOLE and STANDING (walking / ground faked for the inner draw, so no walk or jump pose) `rise` world px up, so his soles sit `LEAFR.feet` (11.5) leaf pixels under the top of the leaf; the leaf hovers `LEAFR.hover` 3 px over the ground, bobs `LEAFR.bob`, and is drawn AFTER him, over his feet; soft shadow on the ground. TRAIL (`leafTrail` / `drawLeafTrail`, drawn before the rider): small pixel leaves (`LEAF_BIT_MAPS`, 4 sizes, pointed and slanted, vein on the big ones; `LEAFR.cols` green / lime / yellow / orange / red / peach) come out of the back half of the leaf (`LEAFR.rate` 6 a second standing, 24 moving, max 46), blow BACKWARDS (opposite the way the rider faces, so left when facing right) and slowly sink, swinging side to side, turning and flipping over now and then; solid near the rider, fading out by `LEAFR.far` (52) world px from him and at the end of their life. Kept per player id / name in `LEAF_TRAILS` (world px, so they stay where they came out); stepped while drawing, so other players' trails show too. The name `LEAF` was already taken (render.js seed sprout colours): the ride's settings are `LEAFR`.
- Nov 4 2026 (build '2026-11-04 b', owner: "the leaf effect should start at the feet; use the leaves I sent (his picture's petals); only red, orange and the leaf's green; randomly 1, 2 or 3 at a time"): the Leaf Glider's trail now uses HIS petals: the 12 red / orange petals round the leaf in `leaf_glider_source.png` (wisps and specks left out), cut at the picture's own pixel size into `PETAL_MAPS` (tones 0 outline .. 3 lightest) and coloured by `LEAFR.cols`: red, orange, or the glider's own green; drawn at `LEAFR.px` 0.45 (the glider's pixel) so they keep his sizes; randomly mirrored (`fl`). They come out of the rider's SOLES (`fy`, behind the glider so they appear from under his feet) in bursts of 1-3 (`T.next`: `LEAFR.gap` 0.45-1.1 s standing, 0.12-0.38 s moving; a burst's petals 0.06 s apart), then swing, blow backwards and fade as before. The old drawn leaf shapes (`LEAF_BIT_MAPS`, 6 colours, steady `rate`) are gone.
- Nov 4 2026 (build '2026-11-04 c', owner: "not only behind, overlap some of the effects on the leaf ride itself"): each petal is picked to go OVER the glider or behind it (`fr`, share `LEAFR.front` 0.45); `drawLeafTrail(..., front)` is called twice in `drawLeafRider`: before the rider (behind) and after the glider (over it, so they cross the leaf and the feet).
- Nov 4 2026 (build '2026-11-04 d', owner: "make the leaf ride and the leaf effects a bit bigger"): Leaf Glider `cell` 0.45 -> 0.58 (about 32 world px wide; the feet stay LEAFR.feet leaf pixels into it), petals `LEAFR.px` 0.45 -> 0.58, ground shadow follows the cell (24 x cell). The owner also said the items placed in his world's tiles were gone: checked offline in a fresh world with a chair, sign, Display Box, Mannequin, lantern, wood block and a drop, with and without the Leaf Glider: everything draws, no errors; the ride code never touches tiles or world saves. The zip sent before held ONLY the edited files: replacing the whole www folder with it (instead of copying it over) would leave the game without most of its files.
- Nov 4 2026 (build '2026-11-04 e', owner: "a bit longer or higher, up to the waist"): Leaf Glider petals come out anywhere from the soles up to `LEAFR.waist` (12 world px, about the waist) instead of only at the feet, and the trail is longer: fades out by `LEAFR.far` 78 world px (was 52), petals live 1.9-3.3 s (was 1.3-2.4).
- Nov 4 2026 (build '2026-11-04 f', owner: "no, put that back; I meant the riding leaf itself: bigger or just a bit longer"): build e's trail change is UNDONE (petals out of the feet again, `far` 52, life 1.3-2.4 s; `LEAFR.waist` removed). Instead the glider is drawn `LEAFR.long` (1.25) times longer than tall (x scale only, so its height and the feet's place in it stay the same); the ground shadow is stretched with it. The shop / bag icon is the unstretched picture.
- Nov 4 2026 (build '2026-11-04 g', owner): FLOATING DROPS NO LONGER VANISH ONLINE ("coins and items left floating in a player's own world disappear; they must stay until someone picks them up"). Cause: a save's drop list is only what THAT game has. A game that came in later or missed a 'drop' message lacks some drops, and its save wiped them: a builder's list replaced the saved one, and a visitor's save (visitor_drops) took out every drop older than 15 s (DROP_LOCK_MS) that its list didn't have, as if it had been picked up. Offline nothing was wrong (tested: drops stay after leaving, coming back and reloading). Fix: worlds.js `dropSeen` = every drop this game has had in the current world (added each frame in stepFx, physics.js; reset in applyWorld), and `worldData` sends `dt` = `dropsGone(saved list)`: the seen drops not in the saved list (picked up, joined into a bigger coin, packed by savedDrops, cleared), at most `DROP_GONE_MAX` 3000. schema.sql `keep_unseen_drops(old, new, dt)`: the new list plus every saved drop that is in neither the new list nor `dt` (at most 500); `save_world` uses it for builders (only when `dt` is sent) and in front of visitor_drops for visitors (so a drop a visitor never had counts as still there); `dt` is never stored. Old builds (no `dt`) behave as before, so everyone must update. RE-RUN schema.sql. Tested in PGlite (merge rules + save_world with stubs: stale visitor / stale builder keep unseen drops, a real pickup still removes) and in the game (dt holds only the picked-up drop). Note: a game still doesn't SHOW a drop it never got until it re-enters the world; it only no longer deletes it.
  - Leaf Glider trail easier to see: petals are fully solid until `LEAFR.fadeFrom` (62%) of `LEAFR.far` (90 world px) from the rider and only then fade (no more fading by age, only the last 0.3 s), live 2.8-3.8 s, and start with `LEAFR.carry` (0.9) of the rider's own speed (`T.vx`, from how far he moved each frame, smoothed; jumps over 40 px ignored), losing it at `LEAFR.drag` 0.6 a second, so while gliding they follow him a moment and fall behind bit by bit instead of being left behind (and faded) at once.
- Nov 4 2026 (build '2026-11-04 h', owner: "the leaf effect must stay BEHIND, never go to the front; when idle, leaves come out round the leaf ride and fade"): Leaf Glider petals have two kinds. GLIDING: out of the feet (3-6 px behind them), each with its own backward speed `own` (slowly lost to the air) PLUS the rider's CURRENT speed (`T.vx`) x `LEAFR.carry` x exp(-`LEAFR.drag` x age): it can never get ahead of him, and when he stops it just drifts back (build g's petals kept their launch speed and flew on past a rider who stopped); small swing (1-3 px); fade by distance as in build g. STANDING STILL (`idle`): bursts every `LEAFR.gap[0]` 0.2-0.5 s, anywhere along the glider (either end, `half` = its half length incl. `LEAFR.long`), round its top and sides, drifting a little outwards and up, slowing down, fading out over their life `LEAFR.idleLife` 0.9-1.6 s. Both kinds still split between behind and over the glider (`fr`).
- Nov 4 2026 (build '2026-11-04 i', owner: "make the leaf ride red with orange; the trail only when the character moves; idle: leaves round the ride, left, right and middle at random"): the glider is RED with orange highlights (`LEAF_PAL` a #3a0808 outline, b #5e0e0c, c #a01c16, d #b8261a, e #e23a22 red, f #ff8a24 orange; the green it had is noted in a comment; the shop text says red and orange). The petals' third colour is still that green. The behind-only trail already came only while moving (`moving` = walking or in the air). Idle petals now come out at a random one of three places: left end, MIDDLE or right end of the glider (`side` -1 / 0 / 1, x = side x 0.72 x half the length +- a quarter), the ends drifting outwards, the middle either way.
- Nov 4 2026 (build '2026-11-04 l', owner: "gawa ka ng rides na cloud", then on seeing a big cloud: "no, only the little cloud effects UNDER the character, about 4: 2 big on the right and left (smaller than before), the bottom ones a little smaller; idle the four just go round; moving, the 2 at the back are left behind like an effect, fade and come straight back"): CLOUD RIDE (`ride_cloud`, rides.js `kind: 'cloud'`, 100,000 gold, Legendary, speed x1.5, `flap` = one more air jump; schema.sql shop_prices row + keep list: RE-RUN schema.sql). No big cloud: FOUR puffs (`cloudPuff(n)`: 3-lobe pixel puffs, light top, lavender bottom, outline #7d89c4, cached) go round in a flat ring under the soles (`CLOUDR.rx` 10 / `ry` 3 world px, `turn` 1.7 s a turn, `up` 4 px under the soles; the rider floats `hover` 5 px + `bob`). Size follows the place on the ring: `big` 16 px at left / right, `small` 13 at front / back. Puffs on the far half are drawn behind the rider, the near half over his feet. Moving (`cloudPuffs`): a puff that comes round to the back (behind the facing) is LEFT in the world (at most `CLOUDR.left` 2 at once), drifts back a little, fades over `fade` 0.5 s, then grows back into its ring place in `back` 0.16 s. `drawCloudRider` is shaped like `drawLeafRider` (rider standing, no walk / jump pose). `paintCloud` is only the shop / bag icon (four puffs). Then (owner's screen recording of breaking blocks: "the puffs round the feet should look like THAT, but white"): each puff is the game's own breaking-smoke picture (render.js `puffSprite(look, shade, D, thin)`) in a white shade pushed onto `SMOKE` (`CLOUD_SHADE` = index 3; actions.js only rolls shades 0-2), size `CLOUDR.big` 14 / `small` 10 world px (even sizes, drawn D x Z like `drawSmoke`), each slot its own look `v` and mirror `f`; a left-behind puff thins with the smoke's dither holes (`thin` 0-3) while fading. The 3-lobe `cloudPuff` painter is gone. Then (owner: "overlap the feet, the feet must not show, in the middle of the two clouds"): the ring sits OVER the soles (`CLOUDR.up` -3) and is narrower (`rx` 7), `small` 12, so the near puffs cover the feet. FINAL (owner's crop of the left side: "add a small one spinning there, and that is what is left behind, one after another, fading when far"): the 4 ring puffs always stay (no puffs leave them any more; the build's earlier ghost copies are gone). A SMALL puff (`CLOUDR.tiny` 9 px) goes round a little circle (`tinyR` 2.5, `tinyTurn` 0.5 s) `tinyX` 11 px BEHIND the rider (follows the facing), `tinyY` 1 under the ring. Moving, every `every` 0.045 s it leaves a copy in the world (`S.trail`, max 40) that drifts back a little and fades (alpha + the smoke's dither holes from half way) by distance from the rider (`far` 70 world px) or age (`life` 1.4 s): a dotted trail. An earlier try in the same build (one big cloud + puffs flying to every block you hit, swirling away and popping into stars) was REMOVED on the owner's word.
- Same build: FIXED leftover merge-conflict markers (`<<<<<<< HEAD`) committed in errors.js (a syntax error: GAME_BUILD and the red error box were gone), schema.sql (the shop_prices keep list: now has night_weather_machine AND ride_leaf, + ride_cloud) and this file (both sides kept). GAME_BUILD '2026-11-04 l'.
- Same build, LATEST Cloud Ride look (owner: "ugly, not going round like that: each one just turns on the spot; idle, add clouds that appear and fade"): the ring is GONE. `CLOUDR.puffs` = 4 fixed spots over the feet ([x facing-relative, y, size, seconds a turn]: big 14 px at -6.5 / +6.5, smaller 12 px at -3 / +3.5 under them), each turning round its own middle (opposite ways, 2.2-2.9 s a turn), all drawn over the feet. The small puff `tinyX` 12 px behind turns on the spot too and still leaves the dotted fading trail while moving. Standing still, little clouds pop up round the ride (`pop` 0.18-0.4 s apart, `popSize` 6-10 px, within `popW` 15 px, half behind / half in front), grow in, rise a little, thin with dither and fade (`popLife` 0.8-1.2 s). Turning is done PIXEL BY PIXEL at the puff's own size (`cloudTurned`: `CLOUD_STEPS` 24 angles, nearest pixel, cached in `CLOUD_TURNED`) and then drawn scaled, because a canvas rotate of the scaled pixel picture gave ragged edges.
- Same build, Cloud Ride (owner: "some clouds looked ugly: ONE cloud only, different sizes, some see-through"): every puff (the 4, the small one, trail copies, idle pop-ups) is the SAME cloud: puffSprite's look 0 lobes (`CLOUD_LOBES`) painted by `cloudTurned(D, r)` in the white shade with the lobes turned round the middle (24 steps) and the light kept top-left (turning the finished picture made spikes). Sizes differ (`CLOUDR.puffs` 14 / 12 / 11 / 10; trail copies 65-110% of `tiny` 9; pop-ups 6-10), and some are see-through: puffs with opacity < 1 in `CLOUDR.puffs` (0.62, 0.7) breathe up to solid, every trail copy / pop-up gets its own 0.5-1. No more dither-hole fading: copies and pop-ups fade by opacity only.
- Same build, Cloud Ride (owner: "moving, they fade ONE at a time and grow again somewhere else; the others don't fade until that one is back; idle stays as it is"): each player keeps the 4 puffs' spots (`S.spots`, start = `CLOUDR.puffs`). While moving, `S.swap` takes one puff: fades out (`swapOut` 0.3 s), moves to a new spot (best of 6 random tries within `swapX` 6.5 / `swapY` -2..3.5 world px, farthest from the others), grows in there (`swapIn` 0.28 s), then the next one (random other). Only one at a time; a started swap always finishes; standing still none starts (the puffs stay where they are, idle pop-ups as before).
- Same build (owner: "a bit small, add clouds left and right so it is longer; the weapon must overlap the rides, the leaf ride too"): Cloud Ride has 8 puffs (`CLOUDR.puffs`: the 4 middle ones + 11 px at -13 / +13 and 8 px at -18 / +18, outer ones first so the inner overlap them), the small trail puff at `tinyX` 22, ground shadow 22 px, idle pop-ups within `popW` 22. Moving swaps (one at a time) now move a puff only within `swapX` 3 / `swapY` 2 world px of its OWN home spot, so the long shape stays and the feet stay covered; the icon is longer too. Leaf Glider and Cloud Ride (standing riders) draw the rider through `rideStanding` (sets `RIDE_LATER` + `shadowBusy`): `drawArmWithTool`, `drawPunch` and `drawLaser` are noted like pass 2 of the seated rides and drawn after the leaf / clouds by `rideArmsNow` (which also draws scythe slashes noted in `scyFxLater`), so the held tool / weapon and the punch lie OVER the ride. Like every other ride, no drop shadow on the rider while on them.
- Same build (owner's crop of the front end: "the small one at the front fades and moves up and down; add 2 at the middle bottom, just offset"): `CLOUDR.tip` (1 = the 8 px puff at +18, the front end) is left out of the moving swaps and ALWAYS (idle too) stays `tipStay` 0.6-1.1 s, fades out (`swapOut`), and grows in at its other spot (`tipY`: 3.5 px up / 4 px down from home, turn about; `S.tip`). Two puffs added under the middle, offset (9 px at -4.5 / +5 down, 8 px at +2.5 / +6.5 down); `hover` 7 so they stay over the ground. 10 puffs in all.
- Same build (owner: "remove that one at the front, ugly"): the front end's small puff (+18) and its up / down hopping (`CLOUDR.tip`, `S.tip`) are REMOVED; the front end now ends with the 11 px puff at +13 (the back end keeps its 8 px puff at -18). 9 puffs in all; the icon lost its front-end puff too.
- Same build (owner: "the one at the back end must go away: moving, it gets smaller going further back, fades, then comes in again, at a fair speed"): `CLOUDR.end` (0 = the 8 px puff at -18) is left out of the moving swaps; while moving it loops (`S.endT`): `endGo` 0.55 s drifting `endFar` 14 px further back, shrinking to `endMin` 35% and fading out, then `endIn` 0.3 s growing and fading in at home. Idle it stays; a loop already started finishes when he stops.
- Same build (owner: "remove that one, ugly; and the clouds must fade (animate) even when idle"): the back end's 8 px puff and its away / back-in loop (`CLOUDR.end`, `S.endT`) are REMOVED (and from the icon), so both ends now finish with the 11 px puffs at -13 / +13 (8 puffs). The one-at-a-time fade-out / grow-in swaps run ALWAYS, standing still too. The trail's small puff moved in to `tinyX` 18.
- Same build (owner: "random spots, not fixed to their place, but still under there; same for every cloud"): a faded puff grows in at a RANDOM spot anywhere in the box under the rider (`swapX` 14 world px either side, `swapY` -2..6), the best of 12 tries that is farthest from the other puffs AND keeps the feet covered (`feetPts` (-3,-1), (3,-1), (0,1) each within 42% of some puff's size); no good try = it grows back where it was. Checked over 4,000 frames: the feet were never uncovered.
- Same build (owner: "don't put the cloud so close to the floor, it must really float"): Cloud Ride `hover` 7 -> 15 world px (soles over the ground) and random spots `swapY` -2..5, so the lowest puff stays about 6 px over the ground (the ground shadow stays on the ground).
- Same build (owner: "only as high as the Leaf Glider"): Cloud Ride `hover` = the Leaf Glider's sole height (LEAFR.hover + (LEAF_MAP rows - LEAFR.feet) x leaf cell = 8.51 world px). Every puff keeps its bottom `CLOUDR.gap` 3 px over the ground: random spots go down at most to hover - up - gap - size / 2; the two bottom-middle homes moved up (3.5 / 4.5). Checked over 4,000 frames: smallest gap 3 px, feet always covered.
- Nov 4 2026 (build '2026-11-04 m', owner: "gawa tayo ng autumn season, 1 month, parang event lang"): AUTUMN EVENT, `autumn.js` (after concert.js, before main.js). Event window `AUTUMN_FROM` / `AUTUMN_TO` = Nov 4 2026 00:00 to Dec 5 2026 00:00 Manila (`autumnOn()`): the Shop gets an AUTUMN tab FIRST (wrapped `renderShop` adds / removes `AUTUMN_TAB`), with the Autumn Chest (10,000 gold) and the Leaf Glider (its SHOP entry moved from RIDES, `event: true`); `buy` is wrapped to refuse event items after the end. Server: schema.sql shop_prices row `autumn_chest` (tracked) + keep list, and `shop_buy` refuses `autumn_chest` / `ride_leaf` outside that window for non-GMs: RE-RUN schema.sql. NEW NUMBERS (permanent): blocks 395 Fall Machine (`fall_weather_machine`, `WEATHER_FALL`), 396 Autumn Chest (`autumn_chest`, `chest: true`), 397 Autumn Leaf Block, 398 Maple Plank Block; background 42 Autumn Leaf Wall. NEXT FREE BLOCK: 399, NEXT FREE BG: 43. AUTUMN CHEST: place it, break it: actions.js act calls `openChest(i, x, y)` (for any BLOCK with `chest`) instead of breakDrop: ONE prize from `AUTUMN_LOOT` (owner's order, rarest first): Autumn Wings 1%, Fall Machine 2%, Autumn Scythe 4%, gold 5% (5,000-10,000 as coins, spawnCoins; kept under earn_gold's 10,000 an hour), Leaf Crown 8%, Autumn Leaf Shirt 10%, Autumn Leaf Shorts 10%, Autumn Leaf Block x10 13%, Maple Plank Block x10 13%, Autumn Leaf Wall x10 34% (percentages picked by Claude from the owner's order). It floats out as a drop, a toast names it, leaves burst. The roll is the game's (like every ordinary drop). ITEMS: Autumn Scythe (`SCY_LOOK.autumn_scythe`: leaf blade in orange, wooden handle, a vine of autumn leaves: scythes.js vine colours now come from the look's `vineCol`, default `SCY_VINE_GREEN`); Autumn Leaf Shirt / Shorts (clothes pattern `leafy`: two staggered layers of pointed leaves over a rust base, `autLeafAt`); Leaf Crown (hat, `WEAR_ART.leaf_crown`, 3 px cells, leaves fanned over a cap, drooping round the rim, a stem); Autumn Wings (strip `assets/items/wings_autumn.png` = the Leaf Wings recoloured red -> orange -> gold top to bottom by `art-source/autumn/wings_autumn.py`, `wings: true`); blocks / wall / chest painted at 64 px (`pix64Canvas`, preset in NEWART, art 'tex'). FALL MACHINE: weather 'fall' (weather.js `isWeatherT` / `currentWeather` know `WEATHER_FALL`): `WEATHER_RAMP.fall` recolours the sunset pictures to autumn hills, wrapped `drawWeatherSky` gives a warm golden sky, `drawFall` (render.js, behind the world like snow) drifts 70 of the Leaf Glider's petals (`leafBit`) down, swinging and turning, pinned to the world. HD_DECO art: a glass dome with an autumn tree. Only one machine at a time, one punch = off / on, like the others. Tested in Chromium offline: icons of every item, all worn together, the scythe, the shop tab, the Fall weather, a chest broken (prize drop), the roll over 20,000 tries matched the table.
- Same build, autumn items second look (owner's crops): AUTUMN SCYTHE has a LONG curved back blade out of the collar (its look's `back` { p0, c, p2, mid, w } replaces `SCY_BACK`; scythes.js `scyBackBlade` takes `L.back`), sweeping left and down to a sharp tip like the front blade's tip; held, little autumn leaves (rides.js petals via `autLeafPart` / `autLeafFx`, particles with `draw`) float up off it every 0.28-0.58 s for every player holding it, and its hits throw 2 leaves instead of sparkles (wrapped `stepToolFx` / `toolSparkles`). AUTUMN WINGS redrawn in the VAMPIRE WINGS' layout (owner: "vampire wing style but leaves"): `art-source/autumn/wings_autumn.py` paints 6 flapping frames (240 x 230, 2 px cells): a twig from the shoulder up to a hook, four big veined leaves hanging off it (red, orange, gold, orange), mirrored; the WEAR entry copies Vampire Wings' strip settings (frames 6, ms 110, y -19, `flaps`). HAT is now the LEAF HEADBAND (id `leaf_crown` kept; owner: "ugly, just a headband"): a woven twig band round the forehead (`bandY`, body y ~38, lower at the sides) with six leaves sticking up and out and a maple leaf in the middle, 2 px cells.
- Same build, third look (owner: "the scythe got ugly: just a triangle shape, not long; wings OK but MANY small leaves, not detailed, forming that shape"): the Autumn Scythe's `back` is now a SHORT triangular blade out of the collar pointing back and a little down (p0 [19, 15], c [12, 16], p2 [5, 18.5], w 9). The wings keep the four big leaves only as the wing's SHAPE (`big_leaf_hit`) and fill it with ~120 small plain leaves (`small_leaves`, seeded, the same in every frame and turning with the wing; 8-11 cells long, two tones and a dark rim, no veins; coloured by the big leaf they fall in, a third another colour), lower ones over higher ones; twig on top.
- Same build, fourth look (owner sent his Leaf Glider picture: "take those leaves and stick copies of them together"): the Autumn Wings are filled with copies of HIS petals: `wings_autumn.py` reads rides.js `PETAL_MAPS` (the 8 bigger ones) and the red / orange `LEAFR.cols`, stamps 70 of them (2 px a petal pixel, random mirror, lower over higher) over a dark red base, KEPT INSIDE the four big leaves' shape so the hooked vampire outline stays; twig on top. Scythe unchanged (owner: OK).
- Same build, fifth look (owner sent a SHEET with his own autumn pieces + a mockup of the character wearing them: "take those; add a cape too, looking like that"): `art-source/autumn/autumn_sheet.png`, cut by `art-source/autumn/autumn_cut.py` (background keyed off: median-blur estimate, pixels far from it or the dark outline, big parts per box, holes filled) into `art-source/autumn/cut/` (sheet size) and scaled to body px into `www/assets/autumn/{headband,wings,cape}_s.png` (alpha made hard). Leaf Headband (id `leaf_crown`) = his branch of maple leaves, a hat STRIP (x -17, y -10, 150 x 55) over the top of the head, drawn by a wrapped `drawWorn` (the drawn headband is gone). Autumn Wings = his pair, one picture (316 x 101, x -95, y 62), 1 frame, squeezed to flap in the air like other picture wings (the generated leaf wings and `wings_autumn.py` / `assets/items/wings_autumn.png` are gone). NEW CAPE SLOT `cape` (WEAR_SLOTS, EQ_SLOTS before hand, SLOT_NAME 'Cape', `equipped.cape`; his mockup wears the cape WITH wings, and wings use the back slot): Autumn Cape = his cape picture (136 x 122, x -9, y 95): wrapped `drawBehind` draws the part below `split` (121) behind the body over the wings, wrapped `drawWorn` the part above it (fur collar and leafy mantle) over the shoulders; not while swimming. Chest table now: wings 1, Fall Machine 2, scythe 4, gold 5, headband 6, cape 7, shirt 9, shorts 9, leaf block 13, plank 13, wall 31. 
- Same build (owner: "the boots too, from the mockup"): AUTUMN BOOTS (`autumn_boots`, feet): brown (`col` #6a3418) with cream soles (`pat: 'sole'`, `col2`), painted on every body picture like the sneakers so they walk with the legs. NEW `bootTop` on a feet item (wear.js outfitMasked): leg pixels from that row down are painted with the feet item too (boots up the shins, over bare legs or trousers); Autumn Boots use 183, and their `boot` pattern (autumn.js paintPixel wrapper) puts the cuff on the top rows (light edge, orange, a dark line). Feet masks start at body row 190-194 (mask_idle / dmask_walk_*), not 178. Chest: shirt 8, shorts 8, boots 8, leaf block 12, plank 12, wall 27 (the rest as before).
- Same build (owner: "animate the wings up and down; flying, they open; fewer leaves on the scythe"): the Autumn Wings are drawn by `drawAutumnWings` (wrapped drawBehind; the strip entry stays for the icon and the wing jump): each half of `wings_s.png` turns round its shoulder (`AUT_WING` pivots: inner top corners, body px (34, 66) and (92, 66)): standing, a slow rise and sink (±0.07 rad and ±1.5 px, 2.4 rad/s); in the air (c.ground === false) they beat, tips up 0.08 ± 0.32 rad and opening / closing (x scale 0.64-1) at 11 rad/s. Autumn Scythe leaves: one leaf every 0.8-1.5 s while held (was 1-2 every 0.28-0.58 s), and only half of the hits throw one.
- Same build (owner: "make the 27% 100%, adjust the others; wings a bit bigger, jumping just one beat; a leafy chest"): every Autumn Chest now ALWAYS drops 10 Autumn Leaf Walls (`AUTUMN_SURE`) PLUS one prize from `AUTUMN_LOOT` = the old table without the wall, scaled to 100%: wings 1.4, Fall Machine 2.7, scythe 5.5, gold 6.8, headband 8.2, cape 9.6, shirt / shorts / boots 11 each, leaf block / plank 16.4 each (checked over 20,000 rolls). Autumn Wings drawn `AUT_WING.big` 1.3x round the shoulders; leaving the ground starts ONE beat (`AUT_BEAT` 0.42 s: up, then down, `AUT_AIR` per player), then they stay open until landing; standing, the slow rise and sink as before. Chest art redone leafy: a heap of 15 leaves + 3 maple leaves on the lid, a twig vine with leaves across the front, leaves hanging off the lid edge, two fallen at its feet.
- Same build (owner: "the wings' up-down doesn't trigger when jumping; ONE item per chest, even for a GM; rare ones hard, common / uncommon most often"): the Leaf Glider / Cloud Ride draw the rider as standing (c.ground forced true), so the wings never saw the jump: rides.js keeps the real one in `c.realGround` during that draw and `drawAutumnWings` uses it. The beat is stronger and longer (`AUT_BEAT` 0.5 s, tips up to 0.55 rad, the wing lifted 4 px with it). Chest: back to ONE prize (the guaranteed walls are gone), same odds for GMs: wings 0.5, Fall Machine 1, scythe 2, gold 3, headband 4, cape 4.5, shirt / shorts / boots 6 each, leaf block / plank 18 each, wall 31 (checked over 20,000 rolls).
- Same build (owner: "ugly: no animation when idle; only when jumping, a stronger stroke down; the double jump beats too, also riding"): Autumn Wings keep STILL on the ground. One beat (`AUT_BEAT` 0.5 s: up, then a down stroke `AUT_DOWN` 1.7x deeper, the wing lifted / dropped 3 px with it) when leaving the ground AND on every air jump: physics.js calls `jumpLines` only for the air (wing / ride) jump, so autumn.js wraps it to note `P.airJumpT`, and a newer one restarts the beat (local player; others only show the leaving-the-ground beat). Works on rides (seated, and the Leaf Glider / Cloud Ride via `c.realGround`). Fixed: the bigger wings' shoulder pivots were scaled by `big` too (pushed outwards); now positions use sc x Z and only the picture is 1.3x.
- Same build (owner: his RAISED wings in Aseprite, `art-source/autumn/wing_high.ase`: "add it to the animation: going up use the high one, then mid, then down; fast, no slow motion"): `autumn_cut.py` now also reads the .ase (a small reader: one frame, one layer, one zlib cel; no library) into `art-source/autumn/cut/wing_high.png` and `www/assets/autumn/wings_hi_s.png` (scaled like the wings, 129/357). Each beat (leaving the ground, every air jump) is now three quick pictures, `AUT_BEAT` 0.07 s each: HIGH (his raised wings, each half placed by `AUT_HI` so its root lands on the mid wing's root), MID, LOW (the mid wings turned tips-down `AUT_LOW` 0.38 rad), then mid; no easing / slow motion. Standing: still (mid). Then ("raise the wings on the back a bit"): the shoulder pivots moved 10 body px up (`AUT_WING` pivots y 56, picture top 52). FALL MACHINE BACKDROP (owner's picture `art-source/autumn/fall_backdrop_source.png`: "use these clouds and mountains; keep our sun, not his"): `art-source/autumn/fall_backdrop.py` splits it into pieces, drops his sun and specks, and lays the clouds on `assets/autumn/fall_clouds.png` and the snowy mountain range (peaks at y 250, foot filled down to the bottom with its own colour) on `assets/autumn/fall_mountains.png`, both 1620 x 971 like the sunset layers (tiled mirrored, seamless). autumn.js wraps `weatherLayer`: for 'fall', bg_clouds -> his clouds (parallax 0.05), bg_far -> his mountains (0.14), bg_big / bg_mid / bg_front not drawn; the sun is still the sunset sun recoloured (`WEATHER_RAMP.fall.bg_sun`, same parallax). His original colours are kept (blue-white clouds and snowy mountains under the golden fall sky).
- Same build (owner's screenshot of the old fall hills: "make the mountains taller and bigger, the clouds too, and SILHOUETTES like the mountains you did"): `fall_backdrop.py` draws his clouds 1.35x and his mountains 1.5x (wider than the backdrop, cut to 1620: the mirrored tiling still joins), peaks at y 130, and recolours them by brightness onto a few FLAT autumn tones (clouds 3 creams #f4c094 / #ffe0bc / #fff3e2, mountains 3 reds #7e2612 / #a23c18 / #c4582a), hard alpha. His original colours are no longer used.
- Fall backdrop: mountains' dark outline pixels are filled with the nearest lighter colour (unstroke() in art-source/autumn/fall_backdrop.py) so the silhouette has less stroke.
- Sunset (no machine), Sun Machine and Snow Machine: the hills are replaced by the owner's mountain range in its OWN snowy blues (`assets/background/mountains.png`, made by art-source/autumn/fall_backdrop.py next to fall_mountains.png). autumn.js `mountLay(w)` / `MOUNT_LAY` (bg_far -> bg_mountains, big/mid/front not drawn); render.js drawBg uses it like DESERT_LAY and draws a swapped picture as it is (never weather-recoloured). Each weather keeps its own sky, sun and clouds. Rain / desert / fall unchanged. GAME_BUILD '2026-11-04 n'.
- Sunset (no machine) now uses the Fall Machine's autumn silhouette range (`SUNSET_LAY`: bg_far -> fall_mountains) with its own sunset sky, sun and clouds; Sun / Snow Machine keep the blue mountains. GAME_BUILD '2026-11-04 o'.
- (build o) Sunset (no machine) now uses the Fall pictures as they are (fall_mountains + fall_clouds); Sun / Snow Machine: the owner's mountains AND clouds in his own blues / whites (mountains.png, clouds_plain.png); Desert keeps its own hills but uses fall_clouds. All in autumn.js `mountLay` / `MOUNT_LAY` (render.js asks it first, then DESERT_LAY). Rain unchanged. GAME_BUILD '2026-11-04 o'.
- Nov 5 2026 (build '2026-11-05 a', owner: "yung sa night weather, yung taas lagyan mo ng stars, kagaya nung sa Halloween"): Night backdrop gets a second star set at the TOP of the sky (`NIGHT_TOP_STARS`, 56, seeded `nightRnd(0x7a11)`) in the Halloween look (warm white rgba(255,255,240), 0.35-1 twinkle), y = horizon - bh x (0.5..1.15), so the upper sky and the band above the backdrop on tall screens have stars too; drawn before the moon. GAME_BUILD '2026-11-05 a'.
- Nov 5 2026 (build '2026-11-05 b', owner sent a sheet of 15 pixel autumn leaves: "use these, random, for the falling leaves of the Fall Machine; and when jumping with the wings, autumn leaves come out from under the wings"): sheet saved as `art-source/autumn/fall_leaves_source.png`, cut by `art-source/autumn/fall_leaves_cut.py` (white keyed out, one connected piece per leaf) into `www/assets/autumn/fall_leaves.png` + boxes `FALL_LEAF_BOX` (autumn.js; `FALL_LEAF_PX` 6 picture px = one of his art pixels, `drawFallLeaf(n, k)` draws leaf n at k screen px per art pixel, smoothed). `drawFall` uses them instead of the Leaf Glider petals (`leafBit`): a random leaf each, a new random one each time it goes round. Autumn Wings: every beat (leaving the ground, and every air jump for yourself) `autWingLeaves` drops `AUT_SHED.n` (3) of his leaves from under EACH wing as world particles (`parts`, draw `autWingLeaf`): out sideways a little, then falling 14-26 px/s, swinging, turning, growing in, fading over 1.1-1.7 s, `AUT_SHED.art` 0.75 world px per art pixel. The Autumn Scythe's leaves are unchanged (still the petals). GAME_BUILD '2026-11-05 b'.
- Nov 5 2026 (build '2026-11-05 c', owner: "too many falling leaves, just right; the dragons a bit bigger"): Fall Machine leaves 70 -> 30 (`FALL_COUNT`, autumn.js); flying dragons `SKY.len` 84 -> 100 world px tail to snout (pets.js, about 19% bigger; head height / fireball spots scale with it). The walking Green / Ice Dragon are unchanged. GAME_BUILD '2026-11-05 c'.
- Nov 5 2026 (build '2026-11-05 d', owner: "the Leaf Glider's leaf effect: use the leaves I sent, random, but as big as its leaves were"): the trail (rides.js drawLeafTrail part) draws one of HIS autumn leaves (`p.lf`, random of autumn.js `FALL_LEAF_BOX` / `IMG.autumn_fall_leaves`), scaled so its longest side equals the old petal's longest side (`leafBit(p.size)` x `LEAFR.px`), smoothed; same sizes, timing, swing and fade as before. Falls back to the old petal if the picture isn't loaded. The petal colours (`LEAFR.cols`) are no longer seen on the glider trail (his leaves have their own colours). GAME_BUILD '2026-11-05 d'.
- Nov 5 2026 (build '2026-11-05 e', owner: "can you make t-shirts where the sleeves / arms get the shirt's colour too? make different t-shirts or polos"): `tees.js` (NEW, loaded LAST before main.js because it wraps outfitBody, drawToolSwing, drawArmWithTool, drawPunch and armPic). 12 Shop WEAR shirts with SLEEVES (`TEES`, `sleeve` rows): White / Red / Blue / Green / Yellow / Black Tee 3,000, Striped Tee (hstripe) and Ringer Tee (`trim` navy neck + sleeve ends) 4,000, Navy / Pink / Green / White Polo (`polo`: collar flaps col2, placket, 2 buttons col3) 5,000 (prices picked by Claude; schema.sql shop_prices rows + keep list: RE-RUN schema.sql). How: after outfitBody paints the shirt, `teeSleeves` finds the tank top's first row (`teeTop`) and paints the SKIN still unchanged from that row down `TEE_SLEEVE` 28 rows (shoulders + upper arms; forearms / hands stay bare), at most `TEE_REACH` 52 px from the torso's middle (the crouching jump picture's arm held out), shaded by the skin's light, darker last `TEE_HEM` 3 rows, the tank's grey strap edges too; a round neck hole (`TEE_NECK` 8 x 6) stays skin with a darker rib. Works on standing / walking / jumping / sitting pictures, the Mannequin and bag icons (all through outfitBody); swimming is left as it was. The arm swinging a tool (cut from the bare body by armParts) gets the sleeve in a drawArmWithTool wrapper while drawToolSwing runs (`teeArm`), the punching arm's shoulder end (armPic, `TEE_PUNCH_COLS` 5) in a drawPunch / armPic wrapper. Subscriber skins use subSkinMask for their skin. GAME_BUILD '2026-11-05 e'.
- Nov 5 2026 (build '2026-11-05 f', owner: "jumping, the sleeves don't match the arms; do it for swimming too"): tees.js sleeves now FOLLOW THE ARM instead of a band of rows. `teeFrame` = where the shirt starts (standing / walking / jumping / sitting: the tank top's first row; swimming: the tank top's right end, `swim`), `teeHead` = the head, filled from the eyes' whites through everything that isn't outline down to `TEE_HEAD.chin` px under the eyes, grown 2 px (so nothing on the face is painted), `teeReach` = distance along the skin (crossing outlines, never the head or the neck hole) from shoulder seeds (`TEE_SEED` 8 px under to `TEE_SEED_UP` 6 above the neck line, at most `TEE_SEED_OUT` 2 past the torso's sides); skin within `TEE_LEN` 24 is sleeve, the last `TEE_HEM` 3 darker. The jump pictures' raised / held-out arms are separate outlined pieces the reach can't find, so their upper arms are hand-drawn polygons (`TEE_JUMP_ARMS`, jump picture px, per frame [left, right]); swimming: skin within `TEE_LEN` of `TEE_SWIM_SHOULDER` [128, 110] that isn't head. Swimming now gets the shirt's sleeves too (the outfitBody wrapper no longer skips 'swim'). The swing arm (`teeArm`) uses the same reach on the bare body. GAME_BUILD '2026-11-05 f'.
- Nov 5 2026 (build '2026-11-05 g', owner painted the sleeves himself on a sheet of the jump / swim frames: "apply this to those pngs"): his sheet is `art-source/character/sleeves_mockup.png` (the blank sheet Claude made: `sleeves_sheet_blank.png`, jump 198 x 295 at x 10 + n x 208, y 16; swim 218 x 171 at x 10 + n x 228, y 337), cut by `art-source/character/sleeves_cut.py` into `www/assets/character/sleeve_jump_0N.png` / `sleeve_swim_0N.png` (every pixel he changed, his colours; the rest see-through; all skins share the frame shapes). The ORIGINAL body frames are unchanged. tees.js `teeMask` / `teePaintMask`: on jump_ / swim_ pictures ONLY his sleeves are painted (his light pixels -> the shirt's colour shaded by his brightness / 238, his dark pixels as drawn, Ringer Tee trim where his sleeve meets bare skin); while a mask is still loading the old reach is used and not cached. The hand polygons (TEE_JUMP_ARMS) and the swim shoulder circle are gone. Standing / walking / sitting / tool swing / punch keep the reach. GAME_BUILD '2026-11-05 g'.
- Nov 5 2026 (build '2026-11-05 h', owner: "sitting, fill the shoulder with the shirt colour, the same for every t-shirt; put designs on the front of the other t-shirts; make polo t-shirts too"): tees.js. SITTING: `TEE_SIT_ARMS` (hand-drawn shoulder + upper-arm areas on the sit picture, 198 x 215) add to the reach, last 2 rows the hem; every sleeved shirt. PRINTS (`print` on a TEES entry, colours `pcol` / `pcol2`, drawn by `teePrint` in a paintPixel wrapper, standing-frame px round the chest's middle (62, 126)): Red Tee bolt, Blue Tee num7 (FONT57's 7 at 3 px a dot), Green Tee paw, Yellow Tee smile, Black Tee moon (+ 4 little stars), Sky Polo pocket; a standPaint wrapper moves prints onto the sitting chest (x - 39.5, rows scaled) and leaves them off when swimming. White Tee stays plain. Those five tees now 4,000 gold. 6 MORE POLOS: Red, Black (gold buttons), Yellow 5,000; Striped Polo (hstripe, navy `collar`) and Flower Polo (`aloha_polo`, flower pattern, cream collar) 6,000; Sky Polo (pocket) 5,000. `collar` overrides col2 for the collar when col2 is the pattern's colour. schema.sql rows + keep list: RE-RUN schema.sql. GAME_BUILD '2026-11-05 h'.
- Nov 5 2026 (build '2026-11-05 i', owner painted the sitting sleeves on the sitting frame Claude sent, `art-source/character/sleeves_sit_blank.png` = the sit picture as the game draws it, sit.png + the standing head, peach): his `sleeves_sit_mockup.png` -> `www/assets/character/sleeve_sit_00.png` (sleeves_cut.py, end). tees.js: sit_<skin>_<eyes> pictures use that mask like jump / swim (`teeMask`, `isPose` includes sit); the hand-drawn `TEE_SIT_ARMS` of build h are gone. GAME_BUILD '2026-11-05 i'.
- Nov 5 2026 (build '2026-11-05 j', owner: "do that on every t-shirt; make polos with a collar round the neck"): tees.js. `TEE_OLD`: the older t-shirts get `sleeve` too (plain_white_tee, tan_shirt, green_shirt, referee_shirt, tie_dyed_shirt, sailor_shirt, flower_shirt, camo_shirt, red_flannel, heart_tee, star_tee, sunset_tee), so they use the same sleeves (reach standing / walking, his masks jumping / swimming / sitting). Left sleeveless on purpose: tuxedo, green_blouse, red_coat, santa_vest, checkered_pajamas, ball_jersey, ruffle_blouse, bow_top, autumn_leaf_shirt, dresses, picture shirts. POLO COLLAR redone (`teeCollar`, `TEE_COLLAR`): painted on EVERY picture after the sleeves (also on the mask poses): two pointed flaps either side of an open V at the throat, a band behind the neck, a dark shadow under the flaps, a placket with 2 buttons; in the shirt frame (u, v) so it turns with the swimming body; never on the head or on outlines. GAME_BUILD '2026-11-05 j'.
- Nov 5 2026 (build '2026-11-05 k', owner's sketch: "jumping, the shorts' end is a straight line: slant it like this, left and right, and give the end a stroke"): tees.js `jumpShorts` (an outfitBody wrapper before the sleeves one; jump pictures, pants with `short`, not skirts / dresses): every jeans pixel of the pants band is repainted: each leg's hem is slanted `JUMP_HEM.slope` 0.45 px down per px to the right round that leg's own middle (left / right of `skirtMid`, measured on the hem row `bandRow(short)`), bare leg below (wear.js skinAt formula), a dark stroke `JUMP_HEM.stroke` 2 px along it (the pants' paint at `dark` 0.32). Standing / walking / sitting / swimming shorts unchanged. GAME_BUILD '2026-11-05 k'.
- Nov 5 2026 (build '2026-11-05 l', owner: "leave the first frame as it was, only add the stroke at the shorts' end; do it on the other shorts too"): `jumpShorts` uses slope 0 on JUMP_INFO[0] (the crouch: straight hem, with the stroke); frames 1-2 stay slanted. It already covers every shorts item (denim, black, track, board, camo, autumn leaf; anything with `short` that isn't a skirt / dress). GAME_BUILD '2026-11-05 l'.
- Nov 5 2026 (build '2026-11-05 m', owner: "a Hawaiian polo, open, the sando showing down the middle"): tees.js Hawaiian Polo (`hawaiian_polo`, blue with red hibiscus) and Red Hawaiian Polo (`hawaiian_polo_red`, red with white hibiscus), 8,000 gold each, Epic (schema.sql rows + keep list: RE-RUN schema.sql). `pat: 'hibiscus'` (`teeHibiscus`: a flower every 18 px staggered, 5 round petals with a darker rim, yellow middle (col3), two leaves (col4)). `open: true` (teeCollar, `TEE_OPEN`): in a strip down the front (half width 4 px at the neck, +0.05 per px down) the body's own white tank top (the sando) and its scoop neck show again, the shirt's front edges beside it are shaded, the collar flaps lie open outside the strip, no placket / buttons; stops where the shirt stops (`inShirt`: the standing body mask's briefs / legs, `bands.pants[0]` on jump / sit pictures, right of `shortX` swimming). GAME_BUILD '2026-11-05 m'.
- Nov 5 2026 (build '2026-11-05 n', owner: "a watch too, and wristbands; the watch with a twinkling effect"): NEW `wrist.js` (loaded right after tees.js). Two new slots `watch` and `wrist` (WEAR_SLOTS / EQ_SLOTS / SLOT_NAME like the cape). WATCHES: Gold Watch 25,000, Silver Watch 15,000, Sport Watch (`black_watch`) 8,000 gold, Diamond Watch 150 BC (`big`). WRISTBANDS: Red / Blue / Black / White (red stripe) 3,000, Rainbow 6,000, Gold Bracelet (`shiny`) 12,000 (prices picked by Claude; schema.sql rows + keep list: RE-RUN schema.sql). Painted into the body picture in an outfitBody wrapper (swimming: hidden): the watch (strap round the wrist, a case 7 x 7 / 9 x 9 with a face, glint and clock hands) on the screen-right arm, wristbands on the other wrist (both when no watch). Wrists: standing / walking = each arm's skin left / right of the tank top, hand at its bottom, band `WRIST.band` 4 rows starting `WRIST.up` 15 above the hand's end (`wristSpots`); jumping / sitting = hand-placed fist + elbow per arm (`WRIST_ARMS`, picture px), band across the forearm `t0` px from the fist. TWINKLE: the picture is made again per phase (`WATCH_PHASES` 8 x `WATCH_MS` 110 ms, cached per output canvas): a 4-point star on the case's top-right corner growing to 6 px (`WATCH_TWINKLE`), with a glow at its biggest. The punching arm gets the watch case / band colour just before the fist (armPic wrapper). Icons: `wristIcon` canvases put in IMG as `icon_<id>` (`iconImg`). GAME_BUILD '2026-11-05 n'.
- Nov 5 2026 (build '2026-11-05 o', owner's pictures: the watch / band on the screen-LEFT wrist right above the hand, standing and jumping; "not when sitting"; "on a ride the character must jump too, the ride stays"): wrist.js: the watch (or a lone wristband) is on the LEFT arm (`S.left`, the watch face there), a wristband worn WITH a watch on the right wrist; `WRIST.up` 11 / `band` 3 (closer to the hand); nothing while sitting (or swimming); the punching (right) arm only shows a wristband worn with a watch. rides.js: the Leaf Glider and Cloud Ride no longer force `c.ground = true` for the rider, so in the air he uses the jumping pictures on top of the leaf / clouds (the seated rides already did). GAME_BUILD '2026-11-05 o'.
- Nov 5 2026 (build '2026-11-05 p', owner: "you didn't follow where I put the watch, make it exact"): his three pictures (`art-source/character/wrist_owner_stand.png`, `wrist_owner_jump0.png`, `wrist_owner_jump12.png`) were aligned to the frames by their dark outlines (`wrist_align.py`: scale + offset by FFT correlation: standing x1.80, jump0 x0.42, jump1/2 x0.62) and his band pixels mapped back (`wrist_extract.py`), then fitted to a line: wrist.js `WRIST_LINES` (middle + direction across the forearm, picture px) for idle / jump0 / jump1 / jump2. The LEFT band = arm skin within `WRIST_HALF` 2 of that line, at most `WRIST_LONG` 10 across (`wristLine`); standing / walking frames move the idle line with the left hand (its end + the arm's middle 20-30 px above it, vs `WRIST_IDLE_HAND` measured on skin_porcelain_open); jumping frames use their own line. The watch face sits on the line's middle. The right wrist (a band worn with a watch) keeps the old placing. GAME_BUILD '2026-11-05 p'.
- Nov 5 2026 (build '2026-11-05 q', owner drew the watch / band as thin dark lines on the jump / swim sheet: "jumping, the watch's face and twinkle must not show, like this"): his sheet `art-source/character/wrist_owner_jump_swim.png` -> `wrist_cut.py` (every DARK pixel he changed vs sleeves_sheet_blank.png) -> `www/assets/character/wrist_jump_0N.png` / `wrist_swim_0N.png`. wrist.js `wristMask`: on jump_ / swim_ pictures only his lines are painted (the watch's strap colour, or the wristband's colours), no case, no twinkle; swimming now shows it too; while a mask is loading nothing is drawn. Standing / walking keep the band + face + twinkle (WRIST_LINES); sitting nothing. GAME_BUILD '2026-11-05 q'.
- Nov 5 2026 (build '2026-11-05 r', owner: "apply the shiny watch you made"): on the jump / swim pictures a watch now also gets its case and twinkle (`paintWatch` with no band) on the middle (centroid) of his strap lines; wristbands stay lines only. GAME_BUILD '2026-11-05 r'.
- Nov 5 2026 (build '2026-11-05 s', owner: "wear different wearables with the watches / wristbands, they don't appear"): tested in the real game (offline account, LOBBY, wear() with wings, beanie, aura, hair, cape...): they WERE painted but far too small at the game's size (1 body px = ~0.5 screen px; the gold case blended into the skin). Now: case 11 x 11 (Diamond 13 x 13) with a dark 1 px outline and a 2 px rim (case[1] / case[2], case[0] only the corner glint); `WRIST_HALF` 3 (left band 7 px thick), right-wrist band `WRIST.band` 5 rows; the TWINKLE is drawn on the screen in a drawWorn wrapper (`WRIST_LAST` / `wristFace` on the body canvas, `WATCH_STAR` 750 ms, arms 4.5 world px, a glow), standing / walking / jumping; the in-picture twinkle is only used while swimming. GAME_BUILD '2026-11-05 s'.
- Nov 5 2026 (build '2026-11-05 t', owner: "with a weapon or a ride the watch isn't there; add a slot for a ring and for a bracelet, the watches and wristbands go in the bracelet slot"): wrist.js. SLOTS: the build-n `watch` / `wrist` slots became ONE `bracelet` slot (watches have `watch: true`) + a `ring` slot; `wristMigrate` (at load and after applyPlayer) moves a save's eq.watch / eq.wrist into bracelet (the other back to the bag); `braceletOf(eq)` / `ringOf(eq)` also read old remote players' keys. One bracelet, on the LEFT wrist. RINGS (`RINGS`, slot ring): Gold 10,000, Silver 6,000, Ruby / Emerald / Sapphire 18,000 gold, Diamond 120 BC (`big`) (prices picked by Claude; schema.sql rows + keep list: RE-RUN schema.sql). `paintRing`: a 2 px metal band across the fingers + a gem 7 x 7 (9 x 9) with a dark outline, `RING_OFF` 9 px from the band's middle along `h` (WRIST_LINES now carry `h`, the direction to the hand); standing / walking / jumping (not sitting / swimming); gem rings twinkle on screen too (`wristStar`, 0.7 size, off beat). WEAPONS: the arm that holds / swings a tool was cut from the BARE body (armParts) and hid the bracelet, ring and sleeve: drawHeldTool / drawToolSwing wrappers set `ARM_DRESS` = the dressed picture of that frame and a drawArmWithTool wrapper takes the arm's pixels from it (same shape, `destination-in`). Rides checked in the game (horse, car, leaf + sword, cloud): the bracelet and ring show. GAME_BUILD '2026-11-05 t'.
- Nov 5 2026 (build '2026-11-05 u', owner: "on the truck, car, every ride, the weapon and the arms must overlap the ride, like the cloud / leaf ride"): rides.js seated rides (horse, car, truck, harvester): pass 2 no longer cuts the whole body below the seat: only the legs' box (`RIDE_LEGS`, world px from the middle) from the seat down to `RIDE_HAND_ROW` 176 (just under the hanging hands), and the full width below that (so the feet stay hidden). Both arms, hands, the bracelet / ring and the weapon are now in front of the ride; the weapon arm was already drawn over it. Checked in the game with a sword / bow on all four. GAME_BUILD '2026-11-05 u'.
- Nov 5 2026 (build '2026-11-05 v', owner: "only the left hand; facing right the right hand doesn't overlap, facing left the left one doesn't"): seated rides' pass-2 cut now runs from the legs' BACK edge (`cx + face * RIDE_LEGS[0]`) to the front side, so only the back hand (screen-left facing right, the weapon hand) is in front of the ride and the front hand stays behind it. GAME_BUILD '2026-11-05 v'.
- Nov 5 2026 (build '2026-11-05 w', owner: "on the horse the hand still doesn't show, the horse covers it"): two reasons: the cut started at RIDE_LEGS[0] (-6.2 world px = body x 18), which is INSIDE the back hand (body x 14-30); now `RIDE_BACK_EDGE` -4.1 (body x 31, the back leg's outer edge). And on the horse (seat 14, lift 4.6) the hand hangs below the seat, so the full-width cut starts at max(hand row, seat + `RIDE_HAND_BELOW` 6 world px). GAME_BUILD '2026-11-05 w'.
- Nov 5 2026 (build '2026-11-05 x', owner: "the ring needs no look, it's just there, but rings give effects; with one ring you wear the Cloud Ride; take the Cloud Ride out of the Shop, leave only one ring"): wrist.js RINGS = only the CLOUD RING (`cloud_ring`, 100,000 gold, Legendary, `ride: 'ride_cloud'`); the other rings of build t are gone (cleanInv drops them from old bags). Rings draw nothing (`rg = null`, no paintRing / star). `ringRide(eq)`; rides.js `rideIdOf(eq)` = eq.ride || ringRide(eq), used everywhere the ride was read (rideOf, rideLocal, harvester, feetSpeed, rideAirJumps), so wearing the ring = riding the cloud (speed 1.5, one more air jump) for you and for others (they get eq.ring); the Ride slot wins if something is in it. Cloud Ride `noShop: true` (not in the Shop; owned ones still work). schema.sql: cloud_ring row added, ride_cloud and the 6 old ring rows removed (RE-RUN schema.sql). GAME_BUILD '2026-11-05 x'.
- Nov 5 2026 (build '2026-11-05 y', owner: "take the zoom / far out of Settings; desktop: the scroll wheel zooms in and out; mobile: two fingers; smooth, no big jumps"): Menu -> Settings has no Camera slider any more (menu.js; `ZOOM_MAX` / `settings.zoom` only read once to start `zoomF`). NEW `camzoom.js` (loaded right before main.js): render.js resize() asks `camZ(far, near)` (far = the old farthest view, near = ~4 tiles tall); the goal `camGoal` is set by the mouse WHEEL on the canvas (x exp(-delta x `CAM_WHEEL` 0.0012), wheel ignored on the log in screen) or a TWO-FINGER PINCH (window capture pointer listeners: from the second touch the game never sees that finger, `ptr.down` is let go, goal = start x finger distance ratio); a render wrapper glides Z to it (`CAM_EASE` 10 / s) on 1/32 steps (tile = whole px, no seams) keeping the screen's middle on the same world point. Saved as `settings.zoomF` (0 far .. 1 near) 1.5 s after the last change. Own LOBBY keeps its fixed zoom. GAME_BUILD '2026-11-05 y'.
- Nov 5 2026 (build '2026-11-05 z', owner: "floating coins / items (ATM coins, dropped items) left in my world vanish when I put a new zip in and reload"): two causes fixed. (1) A drop was only saved at the next 4 s tick, so reloading right after an ATM pay-out / a drop lost it: worlds.js now saves the world within `DROP_SAVE_MS` 400 ms whenever the drop list changes (uid + qty signature; own LOBBY: the player save) and also on `beforeunload` (earlier than pagehide, while the request can still go out). (2) An OLD build still open somewhere (another tab, the phone app, a cached page) saved without `dt`, and the server took its drop list as it was, wiping drops it never had: schema.sql save_world now treats a missing `dt` as "nothing went away" (keep_unseen_drops with '[]'), for builders and visitors, so old builds can add drops but never remove them (a pickup made by an old build may come back: update every device). RE-RUN schema.sql. Tested offline: drops made 0.9 s before a reload are still there. GAME_BUILD '2026-11-05 z'.
- Nov 5 2026 (build '2026-11-05 za', owner: "more blocks: vines that work like a platform but look like a block; arrow blocks, cyberpunk style: an arrow pointing left moves you one tile left and you can't come back (collision), up / down / left / right; more Neon Lights in gray / green / red / orange or other colours, same function"): NEW `cyberblocks.js` (after the art/ files, before camzoom.js / main.js). Blocks 399-411 (NEXT FREE BLOCK: 412): 399 Hanging Vines (`hanging_vines`, plat + walk-through, a whole tile of vines that join neighbours) = Vine Block + Wooden Platform; 400-403 Up / Down / Left / Right Arrow Gate (`arrow_gate_*`, BLOCK.arrow = [dx, dy], walk-through; dark panel, magenta frame, 3 neon chevrons running the arrow's way, 6 frames x 110 ms) = that Arrow Block + Neon Lights; 404-411 Gray / Green / Red / Orange / Blue / Purple / Yellow / White Neon (`neon_<colour>`, solid, joinblocks.js neonPic in other colours: `NEON_COLORS` outer / inner tube, panel, rim) = Neon Lights + that colour block. All trees 300 s; recipes in farming.json (trees + splices) and SPLICE. ARROWS: a step() wrapper pushes the player (body middle inside the gate) `ARROW_PUSH` 300 px/s the arrow's way (up: vy -420, down: vy +300) until the middle is out = one tile on; a collide() wrapper makes the gate solid only when ENTERING it against the arrow (left gate: moving right with the right edge outside the tile before the step, `arrowPrev`), so up = a floor from above, down = a ceiling from below. Local player only (others are drawn where they say they are). Tested in the game: walked into a left gate, pushed one tile left, blocked walking back; up gate lifts you and holds you from above. GAME_BUILD '2026-11-05 za'.
- Nov 5 2026 (build '2026-11-05 zb', owner: "the vine platform: just one vine, as big as a block"): Hanging Vines redrawn (`vinePic`, joinMask bits 2 / 8 only): a leafy branch along the top (what you stand on; side-by-side ones join into one branch, open ends rounded) and ONE thick vine (5 px, swaying) hanging down the whole tile with leaves on alternate sides; the rest see-through. Still a platform. GAME_BUILD '2026-11-05 zb'.
- Nov 5 2026 (build '2026-11-05 zc', owner: "nicer, professional; the top leaves too, not straight: two leaves facing opposite ways; the vine a bit fatter"): Hanging Vines repainted: two big shaded leaves (`vineLeaf`: pointed, lit half up, midrib, veins, dark outline) spread left and right from a bud on the vine's head to the tile's edges (the standing surface; a row reads as one leafy line), and one 8 px vine (outlined, lit left, twisted bands) with 4 smaller leaves on alternate sides. GAME_BUILD '2026-11-05 zc'.
- Nov 5 2026 (build '2026-11-05 zd', owner: "fatter leaves; stacked ones must join; like a ladder / stairs: holding W or Space you go up"): Hanging Vines: `vinePic` uses all 4 joinMask bits: a vine ABOVE = the vine runs on from the top edge with no top leaves (an extra small leaf instead), a vine BELOW = it runs on to the bottom edge (no end cap), so a column is one long vine with the two big leaves only on its top block. Leaves fatter (top 9.5, small 5.6 wide, 15 long). CLIMBING (cyberblocks.js step wrapper, `inVine`: the body's middle column touches a vine tile): holding Space / W / Up (the phone jump button) climbs at `VINE_UP` 150 px/s, S / Down goes down at `VINE_DOWN` 220, otherwise you slide down slowly (`VINE_SLIDE` 45); at the top you step onto the leaves (still a platform). Tested: a 5-tall column climbed in 1.5 s, standing on top. GAME_BUILD '2026-11-05 zd'.
- Nov 5 2026 (build '2026-11-05 ze', owner: "a platform block that's a springboard: the left side fixed, from the middle to the right it springs, like a divers' board; one block, works like a Spring"): DIVING BOARD (block 412 `diving_board`, NEXT FREE BLOCK: 413; cyberblocks.js) = Spring + Wooden Platform (360 s; farming.json + SPLICE). Walk-through platform: a concrete foot + steel post + clamp hold the board's LEFT end, the blue / white board with a red tip runs to the right edge (`divePic(b)`: the board curves down by b px at the tip from `DIVE_HINGE` 14). A stepBounce wrapper (before bounce.js's Spring): land on it = thrown up like the Spring (same slow rise, springUp, SPRING_K / SPRING_HOLD / SPRING_MAX_H), at least `DIVE_MIN_H` 96 px, x (1 + `DIVE_TIP` 0.6 x how far out you landed); the board bends down at once, whips back and wobbles for `DIVE_WOBBLE_MS` 900 (`DIVE_HIT`), sags 3 px while you stand on it. Tested: landing by the stand ~3 tiles up, at the tip ~5.4 tiles. GAME_BUILD '2026-11-05 ze'.
- Nov 5 2026 (build '2026-11-05 zf', owner: "no stand, just the board on top, one rectangle, a bit taller; land on its left side and it flicks you left, right side right, middle straight up"): Diving Board redrawn: only the board, one rectangle `DIVE_H` 12 px tall across the top of the tile (white grip top, blue body, red ends, dark outline); `divePic(b, cx)` dips it by b px round where you landed (cx, bands of 8). Throw: at least `DIVE_MIN_H` 112 px up (like the Spring); landing on the left third flicks you LEFT, the right third RIGHT (`diveSide`: `DIVE_SIDE` 330 px/s fading over `DIVE_SIDE_T` 0.7 s, a step wrapper moves you and collide('x') stops it at walls), the middle straight up. Tested: ~3.4 tiles up, ~3.4 tiles left / right from the sides, 0 from the middle. GAME_BUILD '2026-11-05 zf'.
- Nov 5 2026 (build zg, owner):
  - Unlit Neon (block 413, id `neon_off`, cyberblocks.js NEON_COLORS): the neon look switched off (dull grey glass
    tubes, no glow), joins like the other neons. Recipe Neon Lights + Black Block.
  - Beach Blast (`blast.js`, after cyberblocks.js): consumable `beach_blast` (capsule icon, Shop WORLD 20,000 gold,
    tracked; price picked by Claude). Use (bag / hold + tap, `RENAME_USE.beach_blast`) -> BEACH BLAST pop-up
    (`namePopup` now takes `okLabel`: "Create"). Name taken -> error. `beachWorld(name)` builds the data: sand island
    in the middle (flat top at SURF, beaches sloping into the sea), sea water (vari WATER) from row `BEACH_SEA` 27 on
    both sides down to a sandy floor, sandstone + granite below, no lava, bedrock floor; Coconut Trees, Beach
    Umbrellas, Sand Castle, Seashells, Starfish, Seaweed; door in the middle on bedrock, a Gold Lock 3 tiles left,
    owner = you. Online: schema.sql `create_beach_world(p_name, p_data)` (name free and not just moved, use_owned,
    saved through save_world as a new world locked for you); offline: the local save. World flag `wbg: 'desert'`
    (worldData / applyWorld wrapped, genWorld clears it): `currentWeather` returns 'desert' when no machine is on.
  - Sand has NO recipe any more (Dirt + Water Bucket removed from SPLICE and farming.json): only the Beach Blast
    island has it. New beach decorations (blocks 414-416, 64 px): Seashell = Sand + White Block, Starfish = Sand +
    Orange Block, Sand Castle = Sand + Sandstone Bricks. Next free block: 417.
  - Re-run schema.sql (create_beach_world + beach_blast price row).
- Nov 5 2026 (build zh, owner: "a sign like the Danger Sign, and a grave / tombstone"): `graves.js` (after blast.js),
  blocks 417-418, both SIGNS (`sign: true`: wrench to write, stand on it to read), walk-through, 64 px art.
  Tombstone (417) = Rock + Sign: rounded grey headstone, carved cross and "RIP", moss and grass at the foot.
  Skull Sign (418) = Danger Sign + Skeleton: black board with a red border, skull and crossbones, on a wooden post.
  farming.json + SPLICE. Next free block: 419.
- Nov 5 2026 (build zi, owner: "put a danger sign on the Beach Blast island, the bent style, and a skeleton on the
  beach"): Bent Danger Sign (block 419, `bent_danger_sign`, graves.js, sign, 64 px: the yellow triangle tilted ~22
  degrees on a metal post bent over to the right) = Danger Sign + Sand. The ordinary Danger Sign is unchanged.
  `beachWorld` puts one at the edge of the right beach (mid + 17) and Skeletons at mid - 17 and mid + 10. Islands made
  before this build don't get them (a world is generated once). Next free block: 420.
- Nov 5 2026 (build zj, owner): Sand (145) has no outline / stroke any more: blast.js clears `edge` on its BLOCK and
  NEW_ITEMS entry (world and icon).
- Nov 5 2026 (build zk, owner: "a Rocket Ship block, door open; click = it shuts and goes to the moon map like the
  elevator; a moon backdrop from the attached space pictures; the recent Sand made dark; the asteroid made a stone;
  backgrounds of those; built like the Beach Blast world; small twinkling stars that grow and shrink"): NEW `moon.js`
  (after graves.js, before camzoom.js). NEW NUMBERS (permanent): blocks 420 Rocket Ship (`rocket_ship`, a door,
  Elevator + Toy Rocket, 900 s), 421 Moon Sand (HD_TEX: Sand's texture in dark greys, no outline), 422 Moon Rock
  (64 px asteroid stone, edge outline); backgrounds 43 Moon Sand Wall (Moon Sand + Stone Wall), 44 Moon Rock Wall
  (Moon Rock + Stone Wall). NEXT FREE BLOCK: 423, NEXT FREE BG: 45. ROCKET: 2 tiles tall (128 px pic drawn from the
  tile above); stand in it + click (`useDoor` wrapper) = hatch shuts (RK_CLOSE), engine + shake (RK_IGNITE), climbs
  (RK_LIFT), screen fades, `enterWorld`; on arrival a rocket there (Moon pad, or the one you left from:
  `rocketHome`, localStorage `balb_rocket_home`) comes down, smoke, hatch opens. Destination: wrench world if set,
  else MOON, and from the MOON back to rocketHome (else LOBBY). Local animation only (like the elevator). MOON world
  (`MOON_WORLD` 'MOON', in NO_MOVE): genWorld wrapper `buildMoon` (seeded hills, craters with rims, slope <= 1 tile,
  Moon Sand over Moon Rock, walls behind, boulders, no lava), main door in the middle, the Moon's rocket at door.x+3
  (`moonPadI`: nobody but the GM can break / wrench it); no locks on the Moon; saved `wbg: 'moon'` (blast.js
  worldBg), the name alone also turns it on. Backdrop: weather 'moon' (when no machine is on), `drawMoonBg`: space
  gradient, 110 small stars that grow and shrink, 9 small pulsing sparkle pictures, the owner's pictures
  (`www/assets/moon`, cut by `art-source/moon/moon_cut.py` from `space_sheet.png`): Milky Way / nebula bands,
  galaxy, black hole, Saturn, purple planet, Mars drifting (`MOON_SKY` strip), Earth fixed on screen (moonSpot), a
  comet every 11 s, nebula clouds on the horizon, two grey lunar ridges. No server change. Tested in Chromium
  offline: rocket to the Moon and back, landing, backdrop. GAME_BUILD '2026-11-05 zk'.
- Nov 5 2026 (build zl, owner: "the asteroid as I gave it, not a square block"): Moon Rock (422) is now drawn as one
  of the owner's five asteroid pictures (`www/assets/moon/rock1..5.png`, cut by moon_cut.py; `drawMoonRock`, picked
  per tile by `rockPick(x, y)`), standing on the tile's bottom, no square, no outline (BLOCK art 'deco', solid: true;
  the drawNewBlock wrapper in moon.js draws it). Icon = rock1. The MOON's ground is Moon Sand all the way down with
  asteroids buried in it (12% below the top 3 rows), like rocks in dirt; worlds already made keep their tiles (they
  just look like asteroids now). Moon Rock Wall (bg 44) stays the square cratered wall. GAME_BUILD '2026-11-05 zl'.
- Nov 5 2026 (build zm, owner: "the asteroid when broken: mostly 90% nothing, 3% green acid, 2% green crystal, 2% red
  crystal, 1.5% white crystal, .5% black crystal"): moon.js `ROCK_LOOT`; breaking a Moon Rock never gives the rock,
  its seed or coins (breakDrop wrapper returns nothing and keeps `rockPrize`; an act wrapper drops it on the broken
  tile + toast). The owner's numbers add up to 99%: the missing 1% is nothing too (91% nothing). New items (kind
  'material', no block number, can't be placed): green_acid (Uncommon, flask), green_crystal / red_crystal (Rare),
  white_crystal (Epic), black_crystal (Legendary); 64 px art (`paintCrystal` shard cluster on a rock lump,
  `paintAcid`). Tested: 200,000 rolls match the table; a real break dropped its crystal. GAME_BUILD '2026-11-05 zm'.
- Nov 6 2026 (build '2026-11-06 a', owner: "coins left floating vanish after 1-2 hours when there are a lot; I want them to stay until someone takes them; Moon: no main door, not searchable, only by Rocket Ship, no effects on the rocket while you're inside; space-like jump and fall"):
  - VANISHING DROPS, the cause: worlds.js `savedDrops(MAX_DROPS 400)` packed per tile and then CUT the OLDEST (`list.slice(-cap)`), and dropsGone reported the cut ones as gone, so the server deleted them too. A farm harvested and left floating easily has 400+ tiles with drops (gold + block + seed per tree). Now nothing is ever cut: past the cap it packs over 2x2, 4x4 ... tile squares up to the whole world (coins into one bigger pile, items into DROP_STACK stacks, `by` dropped from the key past 1 tile), same totals. MAX_DROPS 1200. schema.sql: keep_unseen_drops (limit 2000, was 500) and visitor_drops (2000, was 400) rewritten with jsonb-object lookups (the old ones were n^2), alock_area_only's drops limit 2000. Tested in Postgres 16 and the game (6,000 drops -> 987 saved, gold / item totals equal). RE-RUN schema.sql.
  - MOON (moon.js end): no main door (`noMainDoor`: render.js doesn't draw it, world.js isDoorTile is false there; the old bedrock under it becomes Moon Sand on load; buildMoon no longer puts one); spawn / respawn without a Checkpoint / Spawn by owner = inside the Moon's rocket (`moonSpawn`). Rocket only: enterWorldNow refuses MOON unless `moonByRocket` (set by rocketGo) or you're already there; hidden from listWorlds, the list search's "New world" row (`worldHidden`), goWorld, rememberWorld. No smoke / screen shake from the rocket on take-off or landing (engine roar + flame stay). LOW GRAVITY: fallGravity x `MOON_G` 0.35, a jump starts at `MOON_JUMP` 0.84 (step wrapper), falls capped at `MOON_MAX_FALL` 380 px/s; net.js's guess uses `gravK()` / `maxFallNow()`. Measured: jump 196 px / 2.3 s in the air on the Moon vs 94 px / 0.94 s at home.
  - GAME_BUILD '2026-11-06 a'.
- Nov 6 2026 (build '2026-11-06 b', owner: MOON EVENT; answers: open 24 h from 8 PM PH time every 3 days, one player per rocket per event, Rocket Ship recipe removed and only the GM flies a placed one):
  - NEW `moonevent.js` (right after moon.js). Schedule `mevInfo`: ev = 3-day periods since MEV_ANCHOR (Nov 6 2026 8:00 PM Manila = 12:00 UTC), open the first 24 h; online the server's clock (`mevSkew` from moon_status). MOONEVENT world (`buildMoonEvent`, built by the game like RECIPES, GM-locked, rv `MOONEVENT_V` 'MEV:1', desert backdrop): 5 Steel Block tiers (`mevFloor(t)` = FLOOR_ROW-1-5t; odd tiers x 5-99 with steel stairs up on the left, even ones x 0-94 with stairs on the right), 2 groups of 20 rockets per tier (x 9.. / 53.. every 2 tiles) with a sign at each group's start, sorted MOON, MOON1 (bottom) .. MOON8, MOON9 (top); every rocket's door label "MOONn seat s"; main door (96, 52) bottom right + welcome sign. Rocket k (0-199): `evRocketXY` / `evRocketTile` / `evRocketK`, goes to MOON_WORLDS[k/20], lands on pad rocket k%20. Seats: server `moon_status` / `moon_claim` (schema.sql MOON EVENT, table moon_seats, one per player and per rocket per ev), offline localStorage `balb_moon_seats`; your trip `balb_moon_trip` {ev, k} (`moonTripNow`). Your own seat's rocket keeps flying you (after a disconnect); other used rockets / all rockets while closed draw with the hatch shut. GM flies any rocket, no seat. Non-GMs can't change anything in MOONEVENT (act wrapper). Always in the world list after RECIPES. Every 6 s: refresh seats in MOONEVENT; on a Moon when the event is closed, non-GMs go back to MOONEVENT. enterWorldNow calls `moonWorldsFix(name)` (worlds.js, after the RECIPES rebuild): builds MOONEVENT if needed and rebuilds a Moon whose rv isn't 'MOONEV:<ev>'.
  - moon.js: MOON_WORLDS (MOON, MOON1-9), `isMoonName`; every Moon rule (no main door, rockets only, hidden from the list, low gravity, no locks) covers all ten. `buildMoon(name, ev)` seeded by name + event: hills / craters, Moon Sand all the way down (no buried asteroids any more), landing pad = Steel Blocks on row SURF with MOON_PAD_N 20 rockets (`padX(j)` = WW/2-19+2j, `padI`), surface boulders, FLOATING ASTEROIDS in climbing chains (steps 2-4 up, 2-6 across, some in pairs). Moons: non-GMs can't place anything (fist / tool / wrench only), the pad rockets and pad Steel can't be broken. `rocketDest`: on a Moon -> MOONEVENT (GM without a trip -> rocketHome); a placed rocket -> its wrench world (not a Moon); none: only the GM flies (to MOON), others get a toast. Rocket Ship recipe removed (farming.json + seed `retired`).
  - Moon Rock collision follows its picture (`rockShape`: per column top / bottom, per row left / right, alpha > 110, from drawMoonRock at 1 px), BLOCK solid false + `rockCollide` in a collide wrapper (land on the real top, head on the real bottom, sides; steps up a lip of ROCK_STEP 6 px). Other players' in-between guess still treats rocks as empty (a short dip at most).
  - Backdrop: the Earth was replaced by a fixed teal planet here; UNDONE in build c (the Earth is back, see below).
  - Tested offline in Chromium: MOONEVENT built (200 rockets), MOON3 typed = refused, closed = no flight, open: rocket 45 -> MOON2 pad seat 6, placing refused, landed on a floating asteroid's own outline, back to MOONEVENT on rocket 45, a second rocket refused, closing the event sent the player back. Server functions tested in Postgres 16. RE-RUN schema.sql; the GM must enter MOONEVENT once online so it is saved locked to him (like RECIPES). GAME_BUILD '2026-11-06 b'.
- Nov 6 2026 (build '2026-11-06 c', owner: "put the buried asteroids back; the floating ones spin and drift with a direction, stepping on / bumping one pushes it that way, slowly; unlimited jumps; it lags, optimize; don't change the Earth's look and don't fix it: it moves with the character like the other planets; the MOONEVENT stairs are steel platforms"):
  - NEW `moonroids.js` (after moonevent.js): floating asteroids are ENTITIES now, not tiles: `roids` [{ id, x, y, vx, vy, hx, hy (home), da / dsp / dw (drift direction, speed, turn), a, va (angle, spin), k, s (size), hp }]. Made in buildMoon's climbing chains (`roidNew`, seeded, `roidSeq` reset so ids match on every screen), saved as world `roids` (compact arrays). `stepRoids` (render wrapper, every frame): drift along a slowly turning direction + soft spring home (ROID_SPRING), velocity eases back (ROID_EASE), spin, bounce off ground / edges. `roidPlayer` (step wrapper): circle (ROID_R x size) vs your box: stand on its top and ride it, landing pushes it down (ROID_PUSH, at most ROID_KICK_MAX 45 px/s), standing sinks it slowly (ROID_SINK), head / side bumps push it that way + a little spin. Breaking: fist / tool on it within reach (act wrapper), ROID_HITS 4 (minus a pickaxe's bonus), ROCK_LOOT roll. Online: `coinBoss` sends all of them every 1.2 s, pushes ({ u }) and breaks ({ b }) at once; net.js 'roid' event / `Net.sendRoid` / `netRoid`; corrections glide (ex / ey). Drawn with cached scaled pictures (`roidPic`), rotated, only on screen (drawSetupBadges wrapper).
  - Buried asteroids are back (12% below the top 3 ground rows). world.js `solidAt`: a Moon Rock is solid only when buried (`rockEmbedded`: solid ground right above, rocks stacked count through); buried ones are drawn over Moon Sand (no hole); uncovered ones keep the shape collision.
  - Unlimited jumps on the Moons: the step wrapper keeps `P.airJ` at 1, so every new press jumps in the air; any sudden upward kick (ground or air jump) starts at MOON_JUMP of its speed.
  - Lag: Moon Rock tiles use a cached pre-scaled picture per size (`rockTileCanvas`), the sky pictures + Earth are one cached layer (`drawMoonSky`) painted again only when something drifted a whole pixel sideways; jumping just moves the layer with the horizon.
  - The Earth is the original picture again (the teal planet of build b and its script are gone): x 72% of the width drifting 0.01 with the camera, y = half a backdrop above the horizon, so it goes up and down with the character like the other planets.
  - MOONEVENT stairs = Steel Beam platforms (jump up through them); `MOONEVENT_V` 'MEV:2' rebuilds the world (the GM must enter it once online again).
  - Tested offline: 54 asteroids moving / spinning, riding one (on its top 31 of 40 frames, pushed down 44 px), 5 air jumps in a row, an asteroid broken in 4 hits with loot, buried rock solid, render ~6 ms. GAME_BUILD '2026-11-06 c'.
- Nov 6 2026 (build '2026-11-06 d', owner: "the asteroids in the ground: back to their old look, no sand and no wall behind them"): no Moon Sand drawn behind buried Moon Rocks any more, and their tiles have no background (buildMoon sets bg 0 on rock tiles; moon.js applyWorld clears it on Moons already built). Collision unchanged (buried = solid tile). GAME_BUILD '2026-11-06 d'.
  Also build d (owner: "the event every 6 hours, not 3 days"): moonevent.js MEV_ANCHOR Nov 5 2026 12:00 UTC (8 PM Manila), MEV_PERIOD 6 h, MEV_OPEN 2 h (Claude's pick, the owner gave no length): events at 2 AM, 8 AM, 2 PM, 8 PM PH time; signs / toasts say so, MOONEVENT_V 'MEV:3' (the GM enters MOONEVENT once online again). Every Moon is rebuilt each event (every 6 h). schema.sql moon_event_now uses the same numbers (1793880000000, 21600000, 7200000), old seats kept 12 events: RE-RUN schema.sql.
- Nov 6 2026 (build '2026-11-06 e', owner: "on time: when another character uses a rocket it disappears from that world; a rocket ship shows on the Moon only once the player has got there, none before"): moonevent.js. MOONEVENT: while the event is open a rocket someone else took is NOT drawn (`evRocketGone`; yours stays, you come back in it); closed = every hatch shut (`evRocketShut`). The taker's game sends `mev` { t: 'take', ev, k } on world:MOONEVENT at once (net.js `N.sendMev` / `netMev`), the 6 s moon_status check is the backup; `mevMerge` only ever adds taken seats. MOONS: a pad rocket shows only once its seat's player has landed (`padShown` / `padSeat`; your own from your landing on; the GM sees all): landing calls `mevArrive(k, ev)` (server `moon_arrive(true)` + `mev` 'arr', sent again 2.5 s later once the Moon's channel is joined); flying back in your own pad rocket (startRocketTrip wrapper) = `moon_arrive(false)` + 'left', so it leaves the pad with you. Players' news overrides the server's `arrived` list for 12 s (`mevHere`). A pad rocket that isn't there ignores clicks; a non-GM can only fly back in their OWN pad rocket (toast). schema.sql: moon_seats.arrived, moon_status returns `arrived`, new `moon_arrive(p_here)`: RE-RUN schema.sql. Tested in Postgres and the game (offline). GAME_BUILD '2026-11-06 e'.
- Nov 6 2026 (build '2026-11-06 f', owner, with his astronaut sheet: "add this as a set for the moon; normal jump, only 2 jumps on the moon, you must wear it to jump like now; the face isn't seen, just black like the helmet; floating asteroids break but show no crack: crack them like underground; fewer floating asteroids; the set must jump, swim and walk"):
  - NEW `spacesuit.js` (after moonroids.js). Art: `art-source/items/astronaut_sheet.png` cut by `astronaut_cut.py` -> `www/assets/items/space_helmet.png` (his helmet, visor hole filled dark navy + a glint), `space_suit_icon.png`, `space_boots_icon.png`. Three Epic pieces: `space_helmet` (hat, `strip` x -27 y -12 w 151 h 122, hideHair; drawWorn wrapper hides face / mask / mouth / stache / ear items under it), `space_suit` (shirt slot, covers pants too; gloves are part of it), `space_boots` (feet). Shop SETS `set_astronaut` (Astronaut Set, 20,000; schema.sql shop_prices row + keep list: RE-RUN schema.sql).
  - The suit / boots are PAINTED on the body picture (outermost outfitBody wrapper, `astroPaint`, cached `ASTRO_PAINT`), so every pose has them (stand, walk, punch, jump, swim, sit, Mannequin): skin / tank / briefs / jeans -> white ramp by each pixel's light against its own material, outline navy, navy collar, chest panel with cyan screen (`F.uv` from tees.js teeFrame), belt, blue shoulder pads, knee band; boots below `astroGeo(...).boot` (swimming: left of a column) with cuff, navy band, cyan lights, navy sole. The head is left alone: the standing head's shape placed per pose (`astroHead`: jump JUMP_PAD + hdy minus jumpArmMask, sit SIT_PAD, swim SWIM_HEAD; swim / sit intersected with the picture's own teeHead). Collar pixels are cut from jump.js's re-drawn arms (`jumpArms` wrapper, `astroNeck`) so they don't cover the helmet. Punching arm / fist: `ARM_COLOR.spacesuit` while `ASTRO_NOW` (drawCharacter wrapper); a tool's arm repainted (`astroArm`).
  - MOON JUMP (moon.js): `gravK(c)` / `maxFallNow(c)` low gravity only with the full set (`moonSuit`, net.js passes the remote player). step wrapper: set = unlimited jumps + MOON_JUMP as before; no set = normal jump + ONE air jump (2 in all). Landing on a Moon without the set: a hint toast. Measured offline: no set 1 press 90 px, 2 presses 159, 3 presses 157 (no third); with the set 198+ px.
  - ASTEROIDS (moonroids.js): a hit floating asteroid shows render.js's block cracks (IMG.cracks, 3 steps by hp / ROID_HITS), clipped to its picture and turning with it, gone after 5 s; other players' hits show too (roidSet copies hp). buildMoon: 4-5 chains of up to 6 (was 9-11 of 8), and `roidThin` keeps at most `ROID_MAX` 22 (an even spread by id, same on every screen), also on Moons built before this build.
  - GAME_BUILD '2026-11-06 f'.
- Nov 6 2026 (build '2026-11-06 g', owner: "jumping, the hand in front cut into the helmet: the front of the helmet must stay whole; MOONEVENT can't be visited before the event's time; back to every 3 days, open 24 hours, like CLAUDE.md said; no text pop-up when a crystal drops"):
  - spacesuit.js: with the Space Helmet on, jump.js's re-drawn arms (`jumpArms` wrapper) have the helmet's picture cut out of them (destination-out at JUMP_PAD + strip x / y + hdy), so a raised hand goes BEHIND the helmet and the visor stays whole (`ASTRO_HELM`, set with ASTRO_NOW in the drawCharacter wrapper).
  - moonevent.js: SCHEDULE back to build b: MEV_ANCHOR Nov 6 2026 12:00 UTC (8 PM Manila), MEV_PERIOD 3 days, MEV_OPEN 24 h; signs / lock text say so, MOONEVENT_V 'MEV:4' (the GM enters MOONEVENT once online again). schema.sql moon_event_now: 1793966400000 / 259200000 / 86400000, old seats kept 4 events, and a one-time delete of seats whose ev is in the future (numbered by the old 6-hour schedule): RE-RUN schema.sql. MOONEVENT CLOSED outside the event: enterWorldNow refuses it for non-GMs (toast with the time left; still listed); when the event closes, non-GMs on a Moon OR in MOONEVENT are sent to LOBBY (was: Moons -> MOONEVENT).
  - moon.js / moonroids.js: no "The asteroid broke open: ..." toast any more (buried Moon Rock and floating asteroids); the drop still floats out.
  - Tested offline: helmet whole over raised hands (jump 1 / 2), MOONEVENT refused while closed / entered while open, closing sent the player to LOBBY, 22 asteroids broken with no toast. GAME_BUILD '2026-11-06 g'.
- Nov 6 2026 (build '2026-11-06 h', owner: "now the arm / hand is behind: it should be in front like before, just remove the dirt stuck on it"): spacesuit.js jumpArms wrapper no longer cuts the whole helmet out of the re-drawn arms. The raised hands are IN FRONT of the helmet again; only the dark VISOR (`astroVisor`: the helmet picture's dark pixels at least 10 px from its edge, so not the outer outline) is cut out of them, then inside the helmet's box loose outline pixels (dark, no light arm pixel within 2 px) and arm pieces under `ASTRO_BIT` 60 px are removed (`astroDropBits`). GAME_BUILD '2026-11-06 h'.
- Nov 6 2026 (build '2026-11-06 i', owner: "good, but the arm by the ear disappeared"): build h's visor cut also took the dark RIM, where the far arm crosses near the ear. Now only the visor's GLASS is cut out of the raised arms: a mask `www/assets/items/space_helmet_glass.png` (the filled hole, written by astronaut_cut.py), `astroVisor` returns it. Loose-line removal is off (`astroDropBits(..., false)`: only pieces under ASTRO_BIT go), and the arms get a 1 px navy outline inside the helmet's box (`astroArmLine`) so a white arm shows on the white shell. GAME_BUILD '2026-11-06 i'.
- Nov 6 2026 (build '2026-11-06 j', owner: "the white on the helmet came back, it shouldn't be there"): build i's glass-only cut, outline and space_helmet_glass.png are GONE. The raised arms (jumpArms wrapper) lose only what lies on the helmet's DARK parts (`astroVisor`: helmet pixels darker than 110 at least 10 px from its edge = glass, its dark rim, the ear ring; build h's mask), and nothing else is wiped (build h also removed loose outline / pieces under 60 px, which hid the arm's edge on the white shell). Hands stay in front, no white on the visor. Compared side by side offline (f / g / h / h2 / i): this is "h2". GAME_BUILD '2026-11-06 j'.
- Nov 6 2026 (build '2026-11-06 k', owner: "on the Moon the steel and rocket ships can't be broken; take the rockets and steel out of the middle, put them at the side, only 4 rows and 5 columns"):
  - moon.js LANDING PAD at the LEFT side: `PAD_ROWS` 4 shelves `PAD_DY` 4 tiles apart (`padFloor(r)` = SURF - 4r), `PAD_COLS` 5 rockets each from `PAD_X0` 4, two tiles apart (`padX(j)` = PAD_X0 + 2(j % 5), `padI(j)` on shelf j / 5). Bottom shelf Steel Blocks on SURF, shelves above Steel Beam platforms (jump up through them), x PAD_L..PAD_R (3..13). `onPadSteel` covers every shelf; floating asteroids keep clear of the whole pad. moonevent.js `padSeat` reads column + shelf. Moons rebuild with rv 'MOONEV2:<ev>' (was 'MOONEV:'), so the current event's Moons get the new pad.
  - UNBREAKABLE on the Moons for EVERYONE (the GM too): any Steel Block, Steel Beam or Rocket Ship (moon.js act wrapper, toast; standing in your rocket and clicking it still flies; the wrench is left alone).
  - Tested offline: 20 rockets on 4 x 5 shelves, padSeat(padI(j)) = j for all, spawn in seat 0, a Steel Beam punched 12 times stayed. GAME_BUILD '2026-11-06 k'.
- Nov 6 2026 (build '2026-11-06 l', owner: "change the crystals' look: just ONE crystal, standing up, leaning a little, big at the top, going down straight and getting a little smaller"): moon.js `paintCrystal` (Green / Red / White / Black Crystal, 64 px via pix64Canvas, colours from CRYSTALS[id].C) is now one long crystal: pointed top, widest at the shoulders, straight sides narrowing to 0.68 of that width, a short point at the bottom, leaning `CRY_TILT` 0.17 rad; lit left face, middle face, dark right face, bright ridge down the middle, a shine on the top facet, two sparkles. The cluster of shards on a rock lump is gone. GAME_BUILD '2026-11-06 l'.
- Nov 6 2026 (build '2026-11-06 m', owner, with a screenshot of rockets with Steel Block columns between them: "give the crystals a glow; add steel blocks like I did; put a point in the middle of the rocket so players coming in go straight there; remove the main door; coming into the world go straight into a door that still has its rocket, never one another player already used; fill MOONEVENT with the Air Exhaust background where there's no steel"):
  - moon.js `crystalPic`: the crystal picture over a radial glow in its light colour (C[3], 0.75 -> 0.3 -> 0 alpha).
  - moonevent.js MOONEVENT_V 'MEV:5' (the GM enters MOONEVENT once online again): every rocket stands in a STALL, `MEV_STALL_H` 3 Steel Blocks on both sides (one tile of air under the shelf above); the whole room's back wall (rows above the bottom floor) is the existing Air Exhaust background (`AIR_EXHAUST_BG`, bg 29) wherever there's no Steel Block; NO main door (`noMainDoor` true there too; door.x / y just a spot).
  - SPAWN IN A ROCKET (`mevSpawn`, on entering, respawn, toDoor): your own seat's rocket this event (mevStatus.mine or your trip), else a random FREE one (has its rocket, not taken / gone); the GM: rocket 0 if none free. After the seats' news comes in (awaited mevRefresh) and every 2 s (`mevReseat`): standing in a rocket somebody else took -> moved to a free one.
  - Tested offline: spawned standing in a rocket (MOON5 seat 11), marking it taken moved me to another within 2 s, stalls + Air Exhaust wall drawn, crystals glowing. GAME_BUILD '2026-11-06 m'.
- Nov 6 2026 (build '2026-11-06 n', owner: "I meant only a stroke glow; make a hole in this row at the side so there's a way through, and put a spring"):
  - moon.js `crystalPic`: no round halo any more; a glowing EDGE that follows the crystal's outline (the picture drawn twice with shadowBlur 5 in C[3], then once plain on top).
  - moonevent.js MOONEVENT_V 'MEV:6' (the GM enters MOONEVENT once online again): every shelf is full width now (the Steel Beam stairs are gone); at both sides each shelf above the bottom has a 2-tile HOLE (`MEV_HOLES[t & 1]`: x 5-6 / 93-94 on odd shelves, x 2-3 / 96-97 on even ones, taking turns so a Spring never stands on its own shelf's hole) with SPRINGS under it on the shelf below. bounce.js: in MOONEVENT a Spring always throws you at least `MEV_SPRING_H` 6.6 tiles (one shelf is 5), so it carries you up through the hole; step aside to land on the shelf.
  - Tested offline: from the bottom shelf's springs the feet rose to 2.5 tiles above the next shelf's floor; crystals with the edge glow. GAME_BUILD '2026-11-06 n'.
- Nov 6 2026 (build '2026-11-06 o', owner, two screenshots: "the row my arrow hovers and up: no background, make that row steel; the broken part straight down: a Fish Tank, with a lid at the side"): moonevent.js MOONEVENT_V 'MEV:7' (the GM enters MOONEVENT once online again). `MEV_TOP` (= mevFloor(5), one shelf above the top rockets) is a full-width Steel ceiling; above it NO background (the desert sky shows). Under it the Air Exhaust wall as before, except the side areas outside the rockets (`MEV_TANK_X` x 0-7 and 93-99) are Fish Tank background (AQUA_BG 41, one tall tank each side, fish.js), and every shelf has a Fish Tank Lid (LID_T 385) at its outer edge (x 0 and x 99) to put fish in. Holes + springs unchanged. Claude's reading of "the broken part": the side areas; owner may point at other columns. GAME_BUILD '2026-11-06 o'.
- Nov 7 2026 (build '2026-11-07 a', owner, screenshot of the Autumn Wings' beat + falling leaves on an Up Arrow Gate: "take that effect off when stepping on the up arrow, the asteroid too; the wings' effect only when jumping, Space or W"): autumn.js. A step wrapper notes `P.jumpPressT` when a fresh jump press shows up in `P.buf` (keys Space / W / ArrowUp or the touch jump button). Leaving the ground starts the wing beat + leaf shed ONLY if you pressed jump within `AUT_PRESS_MS` 300 ms; otherwise (lifted by an Up Arrow Gate, a Spring, an asteroid, falling off a ledge) the air state is `still`: wings stay in the mid pose, no leaves. An air jump (jumpLines / P.airJumpT) still beats. Other players' wings: unchanged (their key presses aren't sent; they beat on leaving the ground). Tested offline: lifted = still, 0 leaves; Space = beat, 6 leaves. GAME_BUILD '2026-11-07 a'.
- Nov 7 2026 (build '2026-11-07 b', owner: "the floating items' border thinner with a radius, in the colour of this (his magenta neon panel) but no stripes, the red a bit darker; drops on the Moons free for all: even if someone else broke it, anyone takes it at once"):
  - render.js `drawDropBox` (EVERY floating drop): the white bevelled square frame is gone; a rounded box (radius 0.2 x its size, `roundRect`), dark plum see-through inside rgba(43,0,33,.55), a thin border (Z/2 px, at least 1) in dark magenta #a8287f. The amount label is unchanged.
  - moon.js (end): on a Moon `canTakeDrop` is always true and `takeOk` only checks the taker is near (no owner, wait or Guard Glass): every drop there is free for all at once.
  GAME_BUILD '2026-11-07 b'.
- Nov 7 2026 (build '2026-11-07 c', owner: "MOONEVENT in the list / search: if the event isn't on, tapping it doesn't go in; an Exit World button in the menu under Settings, to the lobby; while the event is on MOONEVENT is at the top of the list, highlighted, with a green countdown 24:00:00 -> 00:00:00 instead of the owner; after that it's gone from the list and search until the next event"): moonevent.js end. `listWorlds`: MOONEVENT only while the event is open, FIRST, flagged `mevent`; `worldHidden` true for MOONEVENT while closed (no "New world" row for it; GM excepted); `goWorld` refuses it while closed with the time to the next event in the list's error line (the list stays open). `renderWorldList` wrapper + a 1 s ticker (`mevListRow`): the row gets class `mevrow` (green border, green/purple gradient) and a green `mevclock` HH:MM:SS of the time left (re-renders when the event starts / ends while the list is open). EXIT WORLD: a button appended to the menu's tab column after Settings (`#exitWorld`, dark red): closes the menu and `exitToLobby()` (toast if already in the lobby). Styles injected by the same file. GAME_BUILD '2026-11-07 c'.
- Nov 7 2026 (build '2026-11-07 d', owner at 00:44 Nov 7: "the event always starts at 5 PM; for now take it off, it starts tomorrow; but not for the GM"): moonevent.js MEV_ANCHOR = Nov 7 2026 09:00 UTC (5:00 PM Manila), still every 3 days, open 24 h: Nov 7 5 PM - Nov 8 5 PM, Nov 10 5 PM - Nov 11 5 PM, ... Before the first one ev = -1, closed (non-GMs can't see / enter MOONEVENT, are sent to LOBBY from it or a Moon). Signs / lock text say 5 PM, MOONEVENT_V 'MEV:8' (the GM enters MOONEVENT once online again). The GM always sees MOONEVENT in the world list (on top; highlighted + countdown only while open) and can go in. schema.sql moon_event_now anchor 1794042000000 (its one-time delete of "future" seats then clears all old seats): RE-RUN schema.sql. GAME_BUILD '2026-11-07 d'.
- Nov 7 2026 (build '2026-11-07 e', owner):
  - HOTBAR (undoes build '11-02 n''s Wrench-on-slot-1): slot 1 = the PUNCH (fist icon, fixed), slot 2 = the Wrench (fixed), slots 3-0 = the player's (ui.js `HB_FIRST` 2, `hotbarList()` = ['fist', wrench, ...]). Picking slot 1 (tap or key 1) lets go of the held block / seed / item and holds the empty hand `bareHand()`: the weapon / tool worn in the Hand slot stays worn and punches, else the bare fist (`selectHand('fist')`). Its highlight follows `hand === bareHand()`. hotbar.js moves an old stack on slot 2 (`hb` 1) to the first free slot 3-0, else back to the bag. DON'T move the punch off slot 1 or the Wrench off slot 2 again unless the owner asks.
  - Menu: the "Exit World" button (moonevent.js `#exitWorld`) is now labelled "Leave" (same action: back to your lobby).
  - VACUUMS, NEW `vacuum.js` (after spacesuit.js, before camzoom.js). NEW BLOCK NUMBERS (permanent): 423 Item Vacuum (`item_vacuum`, Shop WORLD 20,000), 424 Coin Vacuum (`coin_vacuum`, Shop WORLD 30,000; prices picked by Claude, owner gave none). NEXT FREE BLOCK: 425. schema.sql shop_prices rows + keep-list: RE-RUN schema.sql. Walk-through (like the Vending Machine), Epic, broken = always drops itself (breakDrop wrapper), can't be broken or Cleared (clearWorldTiles wrapper) while it holds something.
    Look: a teleporter capsule, 64 px frame (`vacPic`: rounded cap with emitter, two pillars with light sockets, base with a landing pad and a round BUTTON in front), drawn per frame by `drawVacuum`: tinted glass, a pulsing beam pad -> emitter, rings rising, sparks, the item floating + bobbing + tilting in the middle (`drawFitted`), or for the Coin Vacuum a gold coin spinning; button green while it collects (flashes white as drops arrive, `vacPulse`), red when it can't (world not locked / item not set / full); pillar lights chase upward. Cyan for items, gold for coins (`VAC_STYLE`).
    Item Vacuum: the world's owner wrenches it -> bag picker (`vacuumable`: a block / background with a tree, or a seed) -> it collects THAT item, up to `VAC_MAX` 20,000. Wrench again (`vacItemWin`): N inside, Take out (amount box, Enter, limited to bag room), Change item (only when empty). Coin Vacuum (`vacCoinWin`): N gold inside, Collect = `Wallet.earn` (server earn_gold, hourly limit as with picked-up coins) + coins fly to the counter. Others wrenching it get a toast with what's inside.
    Collecting (`vacTick` every 400 ms): only in a LOCKED world, only drops nobody dropped by hand (`by` empty: trades, gifts and ATM coins are left alone), older than `VAC_MIN_AGE` 0.6 s, not joining (`mg`), not inside a shut Chest / Stove; each drop goes to the nearest machine that takes it, at most 40 per machine per tick; anywhere in the world. ONE game collects (`vacBossMe`): the owner when he's here, else the lowest id among players here with access (offline: you). It removes the drops, sends `show` { i, k: 'vac', v: { t, id, n, u: [uids] } } on the build channel (receivers drop only matching uids and see them fly in, `vacFly` / `vacFlights`, drawn from a drawSetupBadges wrapper), and saves the world 2.5 s later. Saved as world `vac` [[tile, { id, n }]].
    Tested offline in Chromium: drops + coins flew in (15 Dirt, 137 gold), a hand-dropped stack was left, Take out 200 of 450, Collect 1,234 gold, busy machine refused to break, empty one broke and dropped itself, received message removed only the matching drop, key 1 with a pickaxe worn + Dirt held = hand back to the pickaxe (still worn). GAME_BUILD '2026-11-07 e'.
- Nov 7 2026 (build '2026-11-07 f', owner):
  - VACUUM WRENCH WINDOW (`vacWin`, vacuum.js): the SLOT comes first (Item Vacuum: tap it = bag picker, only while it is empty; Coin Vacuum: the coin), then the item's name, the number inside (big, `toLocaleString`), an ON / OFF switch (state `off`, saved / synced; off = collects nothing, no beam, red button), then Claim (Item Vacuum: askQty pop-up, max = min(inside, bag room)) / Collect (Coin Vacuum: all the gold). `VAC_MAX` is now 10,000,000 (owner: "can reach millions"). Locks are never collected: `vacuumable` refuses Gold / Diamond / Black Diamond Locks, area locks and any `lock` block (and their seeds); coins only ever go to a Coin Vacuum.
  - HOLOGRAM BOARD, NEW `hologram.js` (after vacuum.js). NEW BLOCK 425 `hologram_board` (Shop WORLD 15,000, price picked by Claude; schema.sql shop_prices row + keep-list: RE-RUN schema.sql). NEXT FREE BLOCK: 426. Walk-through, always drops itself. Look: the vacuums' base (`holoBase`, cyan trim, pad + round button), a light cone up from the pad, the listed items (and the coin when Gold is on) shown one after another every `HOLO_CYCLE_MS` 2.2 s as a see-through cyan picture with scan lines (`holoPic`), flickering, a scan line sweeping up; button green on / red off / white when changed. Stand on it (like a Sign; drawSignBubble wrapper): a glowing panel "FLOATING IN <world>" with a row per listed item (icon, name, how many floating in the whole world) and Gold; nothing listed = the kinds floating most (up to 8). Wrench (players who can build there): 8 slots (empty = bag picker, full = shows the floating count, tap = off the list), Gold ON / OFF, board ON / OFF. Saved as `holo` [[tile, { ids, gold, off }]], synced with `show` k 'holo'.
  - LANDING PAGE, NEW `landing.js`: while #start shows (log in / register / PLAY), `body.landing` hides the hotbar + bag, the top-right gold / Balb Coins / SHOP / CHAT / menu, the Global Chat globe, the touch pads, the world name; the pop-up's panel is see-through (rgba .72 + slight blur). In the game nothing changed.
  - Tested offline in Chromium: landing without HUD, in game HUD back; slot -> bag -> Dirt; 2,345,678 shown; ON/OFF; Claim 300 through the pop-up; locks refused; hologram panel Grass 24 / Rock 11 / Gold 321; hologram window. GAME_BUILD '2026-11-07 f'.
- Nov 7 2026 (build '2026-11-07 g', owner):
  - HOLOGRAM BOARD: 5 slots (`HOLO_MAX` 5, was 8); a Players row (how many players are in the world: you + `Net.remotes`, green person icon) with its own ON / OFF (`pl`, saved / synced like `gold`); Gold stays a plain ON / OFF.
  - MOON STAY LIMIT, NEW `moonstay.js` (after landing.js, before main.js): non-GMs get `MOON_STAY_MS` 30 min on the Moons per Moon Event, counted only while on a Moon (not during rocket trips / loading), kept in localStorage `balb_moon_stay` { ev, used } (leaving or logging out doesn't reset it). Countdown `#moonStay` at the top ("Moon time left MM:SS", red + blinking in the last minute; hidden on the landing page), toasts at 5 and 1 min. Time up: you are put in your own pad rocket (padI(trip.k % MOON_PAD_N)) and it takes off by itself (startRocketTrip -> MOONEVENT; moonevent.js tells the others it left the pad; you land in your own rocket in MOONEVENT, rocketGo). No rocket on the pad: straight to MOONEVENT. With the time used up, startRocketTrip / enterWorldNow refuse a Moon for the rest of the event (toast). The event closing still sends everyone to the lobby as before.
  - Tested offline in Chromium (event forced open): MOONEVENT -> MOON on seat 3, countdown 01:00 red, at 00:00 the rocket took off and landed in MOONEVENT on rocket 3's tile, flying up again refused. GAME_BUILD '2026-11-07 g'.
- Nov 7 2026 (build '2026-11-07 h', owner's video: a Steel Grate he dropped and the ATM's coins were NOT vacuumed and went to his bag / gold counter instead):
  - vacuum.js: a machine that is ON takes EVERY matching drop, also what a player drops by hand and the ATM's coins (the `by` exclusion is gone). `vacWantsUpdate` (every tick, on every game) lists what the ON machines want (`vacWantIds`, `vacWantGold`); `canTakeDrop` is wrapped to say no for those drops and `dropHint` stays quiet for them, so no player picks them up (no bag / gold-counter animation): they fly straight into the machine. `VAC_MIN_AGE` 0.15 s (was 0.6), `VAC_TICK_MS` 200 (was 400). Locks are still never collected (an Item Vacuum can't be set to a lock; a Coin Vacuum takes only gold).
  - hologram.js: only the items in the slots are listed (no "floats most" list when the slots are empty: the owner saw a Stove he never put in); Gold / Players rows still follow their ON / OFF.
  - Tested offline: 12 Grass dropped from the bag while standing on them -> all 12 in the Item Vacuum, bag 30 -> 18; 5 ATM coins (by = me) on my tile -> Coin Vacuum 5, my gold stayed 0; empty Hologram = Gold + Players rows only. GAME_BUILD '2026-11-07 h'.
- Nov 7 2026 (build '2026-11-07 i', owner):
  - The two vacuums are RENAMED (owner: "not vacuum, pick a good name"): Item Vacuum -> ITEM WARP POD, Coin Vacuum -> GOLD WARP POD (names, descriptions, window titles, toasts). The ids stay `item_vacuum` / `coin_vacuum` (saved in bags / worlds / shop_prices) and the code keeps its vac* names. Shop price 100,000 gold each (owner); schema.sql rows changed: RE-RUN schema.sql.
  - GOLD WARP POD ACCESS: the owner's window has an Access list (up to `VAC_ACC_MAX` 20 player names, lower case, Add / ×; saved as `acc` in the pod's state). A listed player wrenches the pod (no ON / OFF or list for them) and Collects all the gold inside (Wallet.earn, the server's hourly earn limit applies). Their claim goes out as realtime `vacc` { i, a, c, s } on the WORLD channel (net.js `N.sendVacc` / `N.onVacc`, since they may not be builders); every game takes it only from a player here who is the owner or on the list, with `c` = its claim count + 1 and `a` <= the gold inside, then lowers the gold. Every pod state carries the claim count `c` (owner's Collect bumps it too); a `show` 'vac' message with a lower `c` doesn't overwrite the amount (its drops still go in). Trust is client-side like the rest of drops / vends; the gold itself only enters a wallet through earn_gold.
  - PROFILE PORTRAIT MOVES, NEW `portrait.js` (after moonstay.js): wraps `profile` (menu.js / levels.js / subscriber.js) and swaps the `img.pav` for a canvas redrawn every `PORTRAIT_MS` 70 ms while the Profile is open (`charPortrait(c, true)` in ui.js now returns the untrimmed box); the crop box is the union of `PORTRAIT_SAMPLES` 12 drawings over 2 s (the global `now` set for each and put back), so the aura's growing and shrinking doesn't make the picture jump. Stops when the menu closes.
  - Tested offline: Shop shows Item Warp Pod / Gold Warp Pod 100,000; profile canvas changes frame to frame with Golden Aura + Golden Wings; access Buyer1 added, a claim from buyer1 accepted (5,000 -> 2,000), a replay and a non-listed player refused, as an access player in someone's world: window without ON / list, Collect 2,000 -> my gold. GAME_BUILD '2026-11-07 i'.
- Nov 7 2026 (build '2026-11-07 j', owner):
  - GOLD WARP POD ACCESS is ONE player at a time (`VAC_ACC_MAX` 1; older saves with more keep only the first) and is given from a list of the players IN THIS WORLD now (`vacHereNames`: Net.remotes names, not you), in a scrolling box (max 132 px): each row "Give access" (replaces whoever had it), the one who has it is outlined gold ("has access"), × on the chip takes it away. No typing names any more. A claim still needs the player to be here (N.onVacc checks Net.remotes).
  - Both pods' window: the slot, the name / number / "inside" and the ON button are ONE ROW (`.vtop`, `.vmid`); the number is smaller (16 px pixel font). An access player sees the row without ON plus a note under it.
  - Tested offline (fake players): two old names -> one kept; Give access carla, then bob (carla replaced); carla's claim refused, bob's accepted (5,000 -> 4,000); layouts checked for both pods. GAME_BUILD '2026-11-07 j'.
- Nov 7 2026 (build '2026-11-07 k', owner, screenshots: standing on a Moon asteroid / an Up Arrow Gate showed the jump / landing pose instead of idle):
  - Cause: those blocks' own collisions (moon.js `rockCollide`, moonroids.js riding, cyberblocks.js Arrow Gate collide wrapper) only catch the feet once they sank a hair into the block, so `P.ground` was false for one step every few frames (measured: Up Arrow Gate 0111101111..., Moon Rock 1110111101...), and every flip restarted jump.js's landing crouch.
  - Fix, NEW `groundhold.js` (after portrait.js, before main.js): `shownGround()` = P.ground, or (not rising, vy < 160, and on the ground within `GROUND_HOLD_MS` 150 ms). render.js draws your character with it and net.js sends it as `g`, so other players see you idle too. Physics unchanged; a jump (vy < 0) shows the air pose at once.
  - Tested offline: on an Up Arrow Gate and on a Moon Rock the shown state was 1 on all 40 sampled steps (raw still flickers), Space = air pose at once. GAME_BUILD '2026-11-07 k'.
- Nov 7 2026 (build '2026-11-07 l', owner):
  - MOON ASTEROIDS: at most `MOON_ROCK_MAX` 200 per Moon, the floating ones included (owner: 362 was too many). moonstay.js wraps `buildMoon`: after the build, of the Moon Rock tiles only 200 - roids.length stay (picked by a hash of tile + Moon name + event, the same on every screen, spread evenly); the rest become Moon Sand (wall from the tile below / above) or, on the surface, nothing. moonevent.js Moon tag `MOONEV3:<ev>` (was MOONEV2) so this event's Moons are rebuilt. Tested: MOON = 178 tiles + 22 floating = 200.
  - DEMON / DRAGON WINGS OPEN WHEN JUMPING, NEW `wingsopen.js` (after groundhold.js): the owner's two pictures of the wings spread (1st, pale bones = Dragon Wings; 2nd, dark bones = Demon Wings), cut by `art-source/items/wings_open_cut.py` (sources `wings_<demon|dragon>_open_src.png`: alpha < 128 dropped, cropped, BOX-scaled to 215 body px tall, alpha hard) into `www/assets/items/wings_demon_open.png` (474 x 215) / `wings_dragon_open.png` (441 x 215), added to `A` (loaded by loadAssets). `drawBehind` is wrapped to note the character; the `drawWearStrip` wrapper for these two ids draws: on the ground / Mannequin = the original folded strip, still; in the air going UP (your P.vy, another player's r.vy, else the y change since last frame) = the spread picture, centred on the folded one's middle, same top line, still; falling = the folded strip again, still (no flap squeeze for these two). Tested offline: idle folded, jump spread, landing folded, both wings.
  - GAME_BUILD '2026-11-07 l'.
- Nov 7 2026 (build '2026-11-07 m', owner):
  - Demon / Dragon Wings stay SPREAD the whole time in the air (owner: "it folded again while still in the air; only when it lands"): wingsopen.js now uses `c.ground === false` (yours debounced by groundhold.js, others' from net.js `g`) instead of rising / falling; folded again on landing. Tested: spread going up, at the top and coming down, folded once landed.
  - BLURRY BLOCKS under the Night weather: concert.js `drawNightBg` left `g.imageSmoothingEnabled = true`, so every tile drawn after it was smoothed (dirt, stone...). groundhold.js wraps `drawBg`: smoothing is switched off after any backdrop. Tested: Night world, smoothing false after drawBg, tiles sharp.
  - GAME_BUILD '2026-11-07 m'.
- Nov 7 2026 (build '2026-11-07 n', owner: "when he jumps the wings must open even with a block above him"): with a block right over the head the jump is stopped at once, so `ground` never went false and the Demon / Dragon Wings stayed folded. groundhold.js: the step wrapper notes `jumpSeenAt` when a jump press is used up off the ground; `shownGround()` is false for `JUMP_SHOW_MS` 350 ms after a jump and while pressed against a block above (`P.ceilT`), so the jump pose and the spread wings show (for others too: net.js `g`). Tested frame by frame under a row of rocks: jump = spread, 0.4 s later folded. GAME_BUILD '2026-11-07 n'.
- Nov 7 2026 (build '2026-11-07 o', owner):
  - GALAXY, PHOENIX and SHADOW WINGS open in the air too (wingsopen.js `WING_OPEN`), with the owner's three pictures of them spread (1st, blue with halos = Galaxy; 2nd, orange = Phoenix; 3rd, purple = Shadow): sources `art-source/items/wings_<galaxy|phoenix|shadow>_open_src.png`, cut by wings_open_cut.py (now a table: each as tall as its folded strip: galaxy 241, phoenix 232, shadow 253) into `www/assets/items/wings_galaxy_open.png` (434 x 241), `wings_phoenix_open.png` (341 x 232), `wings_shadow_open.png` (478 x 253). The spread picture is still (the folded strips' 8 twinkle frames only play on the ground). Tested in the air for all three.
  - MOON LOOT (moon.js `ROCK_LOOT`, also used by floating asteroids): + BLUE CRYSTAL (`blue_crystal`, Epic, 1.5%, the same single leaning crystal as the others in blues, `CRYSTALS`) and + GLOWING STONE (`glowing_stone`, Rare, 3%, material: a slate-grey lump with glowing cyan veins, `paintGlowStone`, cyan glowing edge `stonePic`). Chances picked by Claude (owner gave none): nothing is now 86.5%. 200,000 test rolls matched.
  - GAME_BUILD '2026-11-07 o'.
- Nov 7 2026 (build '2026-11-07 p', owner): CRYSTALS SPLIT, GLOWING ones made in a STOVE (moon.js).
  - The crystals the asteroids drop (`green_crystal`, `red_crystal`, `blue_crystal`, `white_crystal`, `black_crystal`) are PLAIN now: icon = `paintCrystal` without the glowing edge.
  - New items `glowing_<colour>_crystal` ("Glowing Red Crystal"...; rarity one up: Rare -> Epic, Epic -> Legendary, Black stays Legendary), icon = `crystalPic` (the glowing edge). Not dropped anywhere: only made in a Stove.
  - STOVE COOKING (`stoveCook`, a `toggleStore` wrapper): drop 1 crystal + 5 Glowing Stones (`STOVE_STONES`) on an OPEN Stove, punch it shut (they go inside, blocks64c.js), punch it open: each colour (in `CRYSTALS` order) makes min(crystals, stones / 5) glowing crystals; the used drops are taken (Net.takeDrop / Net.sendDrop), the glowing one floats out on the Stove (spawnDrop), sparkles + toast. Not enough = everything comes out as it went in. Only drops that were inside (`d.stored`) count; only the opener's game cooks; a Chest never cooks. The Stove's description says so.
  - Tested: red + blue + 9 stones -> Glowing Red, blue, 4 stones; green + 4 stones -> unchanged; 2 white + 1 black + 15 stones -> 2 Glowing White + 1 Glowing Black. GAME_BUILD '2026-11-07 p'.
- Nov 7 2026 (build '2026-11-07 q', owner: "dropping 1 block or 1 seed must not combine; only in the inventory"): actions.js `spawnDrop`: a drop made by a player (`by` set: Drop from the bag / hotbar, spawnItemDrop) never tops up the drops already lying on that spot; every one stays its own floating drop (spread with DROP_SPREAD). Drops out of blocks / trees (`by` null) and gold still join as before; picking them up stacks them in the bag as always. Tested: 5 x 1 Dirt + 5 x 1 Dirt Seed on one spot = 10 drops; walking over them = one stack each in the bag. GAME_BUILD '2026-11-07 q'.
- Nov 7 2026 (build '2026-11-07 r', owner): CRYSTAL WINGS, NEW `crystalwings.js` (after wingsopen.js, before main.js).
  - `crystal_wings` is now called BLUE CRYSTAL WINGS (same id, still in the Shop) and spreads in the air with the owner's picture (`wings_crystal_open.png`, 389 x 248, wings_open_cut.py `HEIGHT.crystal` 248).
  - New wearables (back slot, `wings: true`, Legendary, NOT in the Shop): `red_crystal_wings`, `green_crystal_wings`, `white_crystal_wings`, `black_crystal_wings` = the blue ones recoloured by `art-source/items/crystal_wings_colors.py` (folded 8-frame strips `wings_crystal_<colour>.png` and spread `wings_crystal_<colour>_open.png`; white and black keep a dark outline; black = near-black body with lavender edges like the Black Crystal). Same strip size / place as the blue, spread in the air (WING_OPEN).
  - STOVE RECIPE (stoveCook wrapper, runs BEFORE the glowing-crystal recipe): per pair, 20 plain crystals of that colour + 10 Green Acid + 5 White Crystals (`CW_NEED`); White Crystal Wings = 25 White Crystals + 10 Green Acid. Several pairs at once; leftovers can still make Glowing Crystals. Not enough = nothing changes. Item and Stove descriptions give the recipe.
  - Tested: 20 blue + 10 acid + 5 white -> Blue Crystal Wings; 25 white + 10 acid -> White Crystal Wings; 20 red + 9 acid + 5 white -> unchanged; 21 black + 10 acid + 5 white + 5 Glowing Stones -> Black Crystal Wings + Glowing Black Crystal. All five spread in the air. GAME_BUILD '2026-11-07 r'.
- Nov 7 2026 (build '2026-11-07 s', owner, screenshot: "too bright, the shadows / detail don't show like on the blue wings"): `art-source/items/crystal_wings_colors.py` rewritten. Build r forced one hue (red / green) and changed the value, so the blue art's cyan highlights and deep shadows became one flat colour, and red / green look brighter than blue at the same value. Now: red / green / black TURN the hue (each pixel keeps its own offset from the blue's 0.6) and then scale the pixel so its luminance equals the blue pixel's (black x 0.5, less saturated); white = grey from the luminance (lift 0.24, x 0.9, faint cool tint). Every shadow, highlight and outline keeps its brightness. All 8 PNGs (folded strips + spread) regenerated. GAME_BUILD '2026-11-07 s'.
- Nov 7 2026 (build '2026-11-07 t', owner, a picture of the blue wings glowing on black: "make the crystal wings glow with a recipe; the glow by code"):
  - GLOWING CRYSTAL WINGS (crystalwings.js, end): `glowing_crystal_wings` (Glowing Blue) and `glowing_<red|green|white|black>_crystal_wings`, Legendary, not in the Shop. The glow is baked by code once the plain picture has loaded (`cwGlow`: the wings drawn 5 times with canvas shadowBlur 36/26/16/8/3 in `CW_GLOW[colour]`, then the wings, then +22% 'lighter'), for the folded strip (all 8 frames) and the spread picture, padded `CW_PAD` 38 body px all round (the strip / WING_OPEN entry is that much bigger, same middle, same top line), stored as IMG `glow_<img>` (`cwEnsure`, called from a drawWearStrip wrapper). Icons `cwIcon`. Spread in the air like the others.
  - LEGENDARY STONE (moon.js): `legendary_stone`, Legendary material, 0.005% (`ROCK_LOOT` 0.00005) from Moon Rock / floating asteroids. Art `paintLegendStone` (dark gold lump, golden veins, rainbow flecks) with a gold glowing edge (`legendPic`). Owner's "glowing stone ... 0.005%" read as the Legendary Stone's chance (20 Glowing Stones at 0.005% each would be impossible); Glowing Stone stays 3%.
  - STOVE (stoveCook wrapper, runs FIRST): 1 pair of <colour> Crystal Wings + 20 Glowing Stones + 1 Legendary Stone (`CW_GLOW_NEED`) -> that colour's Glowing Crystal Wings. Not enough = nothing changes; leftovers still go through the other recipes.
  - Tested: Blue Crystal Wings + 20 stones + 1 Legendary -> Glowing Blue; red wings + 19 stones -> unchanged; green wings + 25 stones + Legendary + red crystal -> Glowing Green wings + Glowing Red Crystal; 2,000,000 rolls -> 95 Legendary Stones (~0.005%). All five glow folded and spread. GAME_BUILD '2026-11-07 t'.

### Build 2026-11-07 u — crystal wing shards, bigger glowing wings, flapping in the air
- `crystalwings.js`: every crystal wing (blue/red/green/white/black and the Glowing ones) now uses a single-frame clean picture
  `wings_crystal[_<colour>]_clean.png` (made by `art-source/items/crystal_wings_clean.py`, which strips the baked-in sparkles:
  components under 300 px of frame 0). The sparkles are drawn by code instead (`cwShards`): CW_SHARDS (16) diamond shards
  start at random solid pixels of the wing (`cwMask`), rise CW_RISE px and fade in/out over CW_LIFE s, only while the wings
  are folded (ground / Mannequin). On Glowing wings the shards get a coloured shadowBlur.
- Glowing wings are CW_BIG (1.3×) bigger, folded and spread, scaled round the wing root (s.y + s.h*0.4).
- Glowing wings in the air alternate folded/spread every CW_FLAP_MS (170 ms) until landing (a last drawWearStrip wrapper
  sets wingChar=null on the folded half). Plain crystal wings stay spread in the air.

### Build 2026-11-07 v — no flapping
- Glowing crystal wings no longer alternate folded/spread in the air: folded idle (with shards) on the ground, spread the
  whole time in the air until landing, like every other open-wing.

### Build 2026-11-07 w — glowing wings idle animation
- On the ground the Glowing crystal wings now animate: folded and spread in turn every CW_IDLE_MS (450 ms) — the spread
  beat draws with wingChar = CW_AIR ({ground:false}). The shards keep rising the whole time. In the air: spread only.

### Build 2026-11-07 x — smooth idle opening
- The Glowing wings' idle now opens and folds smoothly: folded (CW_IDLE_MS) → 3 in-between frames (CW_TWEEN, CW_TWEEN_MS
  70 ms each: the open picture squeezed to 1/4, 2/4, 3/4 of the way from the folded size) → open (CW_IDLE_MS) → the same
  3 back. `cwIdlePhase()` gives 0 / 0.25 / 0.5 / 0.75 / 1.

### Build 2026-11-07 y — Laser Gun, five Moons, no stay limit, fossils, Legendary Stone recipe, Shop scythes
Owner: "need a laser gun from the astronaut set to break asteroids; breaking them by hand stops working; one shot, then
every 15 min; sand and walls still break; remove the 30 min per player, unlimited visits during the event (24 h, then 3
days until the next); only MOON1 to MOON5; top left next to the world chat a placeholder 'asteroid: left / total'; no
pop-up errors; the laser shows its info and duration, 'ready'; only the normal scythe in the recipes, the others Shop-only;
the Legendary Stone no longer from asteroids: a Stove recipe, 5% (usually fails, nothing comes out): 5 White Crystals,
5 Black Crystals, 15 Glowing Stones, 10 Acid; add 3 kinds of fossil dropped by asteroids".
- NEW `asteroids.js` (after camzoom.js, before main.js; its act / stoveCook wrappers are the outermost).
  - LASER GUN `laser_gun` (tool, Epic, HDT_ART 32 px blaster, in NO_V_SWING). Not sold alone: the Astronaut Set gives it
    (`ASTRO_SET.extra`; sets.js `setPieces` now adds a set's `extra` items). Players who already own a set piece and no
    gun get one once (`laserGrant`, flag `balb_laser_grant:<name>` in localStorage). Its `desc` is a getter that ends
    with "Status: READY" / "charging, ready in MM:SS".
  - On a Moon (act wrapper): a floating asteroid or a Moon Rock tile only breaks with the Laser Gun when charged: one
    shot breaks it at once (floating: `breakRoid(o, true)` within LASER_REACH 6 tiles; tile: dmg set to need - 1, then
    the normal break with its ROCK_LOOT roll, normal reach). Then LASER_CD 15 min (`balb_laser:<name>` in localStorage;
    the GM too). Fist / tools / a charging laser on an asteroid do NOTHING (no damage, no toast). Sand / walls as before.
    Beam: red glow + white core + hit flash, LASER_BEAM_MS 320 (drawSetupBadges wrapper), 'laser' sound.
  - HUD `#astHud` (right of the Global Chat globe, only on a Moon, hidden while the chat panel is open):
    "Asteroid: left/total" (left = floating + Moon Rock tiles; total = world `ast0`, set when buildMoon runs; Moons
    built before have none: MOON_ROCK_MAX) and "Laser Gun: READY / MM:SS / none (Astronaut Set)".
  - FOSSILS (materials, 64 px art, Claude's chances): Ammonite Fossil (Uncommon, 2%), Fish Fossil (Rare, 1%), Dino Skull
    Fossil (Epic, 0.5%), pushed onto ROCK_LOOT.
  - LEGENDARY STONE: removed from ROCK_LOOT (moon.js). Stove recipe (runs before every other Stove recipe): per set
    5 White + 5 Black Crystals + 15 Glowing Stones + 10 Green Acid, used up every try; 5% (LEGEND_CHANCE) a Legendary
    Stone floats out, else smoke + "The Stove failed: nothing came out".
  - SCYTHES: Golden / Flame / Garden / Dark / Furious recipes removed (config.js SPLICE + farming.json, 484 splices
    now); Iron Scythe (`hand_scythe` = Bolo + Grass) keeps its recipe. Shop TOOLS: Garden 15,000, Golden 30,000, Flame
    30,000, Dark 60,000, Furious 80,000 (Claude's prices); schema.sql shop_prices rows (tracked false) + keep list:
    RE-RUN schema.sql. Their seeds are retired (old trees still grow).
  - Old Moons MOON, MOON6-9 (`MOON_RETIRED`): enterWorldNow refuses them, hidden from the list (GM excepted).
- moon.js: MOON_WORLDS = MOON1-5 (MOON_WORLD, the GM's default, = MOON1). moonevent.js: MEV_SEATS 100 (rockets 0-99;
  MOONEVENT_V 'MEV:9' rebuilds MOONEVENT with 100 rockets: the GM enters MOONEVENT once online again); signs say MOON1-5;
  `mevSeat` folds seat numbers from before (0-199) into 0-99 everywhere they come in (server, localStorage, 'mev').
- moonstay.js: the 30-minute stay limit is gone (countdown, forced trip back, refused flights). Schedule unchanged:
  every 3 days from 5 PM Manila, open 24 h.
- Tested offline in Chromium: 5 Moons, 100 rockets in MOONEVENT, MOON refused, set gives 4 items, fist x10 on an
  asteroid = no damage, laser = broken in one shot then 15:00 charging (next shot refused), buried rock: fist no, laser
  yes; sand still breaks by hand; Stove forced 1% roll = 1 Legendary Stone, 90% = nothing left; no error box.
  GAME_BUILD '2026-11-07 y'.


### Build 2026-11-07 z — laser beam that burns, guns held lower, nicer Laser Gun, recharge in the item info
Owner (screenshot of the gun pointing up, and the HUD): "bend the water gun and the laser gun down; make the gun nicer;
one click on an asteroid: it cracks little by little and the laser keeps firing until it breaks; the duration under
Status, counting down; take the laser out of the top-left box and put it in its info".
- asteroids.js: one click starts a beam (`laserCh`) that burns the asteroid for LASER_CHANNEL 3 s: cracks grow in 3 steps
  (floating: hp 1-3, sent with 'roid' u so others see them; tile: dmg), sparks / smoke at the spot, the buzz every 0.7 s,
  the arm held aimed at it (P.punch kept at its aimed moment, `dur` 1e9), a flickering beam with a growing burning spot
  (drawSetupBadges). Then it breaks (floating: breakRoid; tile: the normal act chain `laserInner` with dmg need-1, so
  moon.js still rolls the loot) and the 15-min charge starts. Stopped early (gone, out of reach, gun away, dead, rocket)
  = no charge used, cracks cleared. Clicks while firing are ignored.
- New Laser Gun picture (HDT_ART): white shell + red stripe, glowing red energy cells with vents, fin sight, dark barrel
  with two rings, glowing emitter, ribbed grip + trigger guard.
- Guns (`GUN_IDS`: water_gun, laser_gun) are held pointing down: GUN_HOLD_TURN 1.25 standing (drawArmWithTool wrapper;
  other tools TOOL_TURN 1.05), GUN_JUMP_TURN 0.9 in the air (drawJumpTool wrapper; others point up at -0.55).
- HUD `#astHud` shows only "Asteroid: left/total". The Laser Gun's item info has a "Recharge" row under Status
  (READY in green or MM:SS counting down, `.laserCd` ticked every 250 ms); the Hand-slot pop-up (askUnequip) too.
  Its description no longer carries the status.
- Tested offline in Chromium: beam on a floating asteroid (hp 2 halfway, broken at 3 s, 15:00 charge), next click
  refused; buried rock: dmg 4 halfway, broken at the end; info shows Recharge 14:59 -> 14:58; guns drawn lower; no
  error box. GAME_BUILD '2026-11-07 z'.

### Build 2026-11-07 za — green radiation pulls the asteroid in, quick green beam on every break, new gun pictures
Owner, with two reference pictures (a silver ray gun with a green tank and green coils, a blue super soaker): "the water
gun and laser gun broke: put their angle back; worn, the Laser Gun shows 'Laser Gun: Ready' in the top-left box in any
world; instead of a laser, green radiation to the asteroid, the asteroid comes to the character in front of the gun and
breaks, its drop straight / flying into the bag; a quick laser beam when breaking sand or walls, in other worlds too;
make the guns look like these".
- Build z's GUN_HOLD_TURN / GUN_JUMP_TURN wrappers are GONE (both guns held and jumping like every other tool again).
- Gun pictures: `gunSprite64(shape)` draws 64 x 64 (drawArmWithTool scales any size; GRIP stays in 32-px units) from a
  shape function of (u along the barrel, v across, + down) measured from GRIP x 2, then a 1 px outline. `laserShape`:
  silver body with vents, a glowing green orb, green tank with caps and posts on top, three dark rings with green
  coils at the front, green wave crescents out of the tip, red trigger in a guard, ribbed dark grip, a cable.
  `soakerShape` (water_gun): blue body + dark stripe, big rounded green tank, orange cap / tubes / pump ring / trigger,
  white nozzle, blue grip. SHOP_ICON for both = the 64 px picture.
- RADIATION (`laserCh`, LASER_CHANNEL 3 s): the gun stays HELD (no swing; muzzle at LASER_MUZZLE [9, 10] world px from
  the body's middle, measured); `drawRadiation`: three wavy green streams moving to the target, a bright core, 4
  travelling ring arcs, glows at the muzzle and round the target (additive). The target is PULLED in front of the gun
  (`laserDest`: muzzle + face x (radius + 5)) over LASER_PULL 62% of the time (ease out), cracking in 3 steps and
  spinning faster: a floating asteroid is moved (sent every 150 ms with 'roid' u); a Moon Rock tile is not drawn
  (drawNewBlock wrapper) while its picture (roidPic + roidCracked) flies there. At the end it bursts there (green
  burst); the drops of the break are put on the player (`laserLootToBag`, age >= minAge) so the pickup flies them into
  the bag. Then the 15-min charge. Stopped early = nothing used (a floating one drifts on from where it was let go).
- QUICK BEAM: every startPunch with the Laser Gun in hand (any world: sand, walls, blocks...) draws a green beam for
  LASER_QUICK_MS 150 ms from the shoulder towards the spot (`laserFrom`); not for the radiation's own clicks.
- HUD `#astHud`: "Asteroid: left/total" row only on a Moon; "Laser Gun: READY / MM:SS / FIRING" row (gun icon) whenever
  the Laser Gun is in the Hand slot, in ANY world. The item info / Hand pop-up Recharge row stays.
- Tested offline in Chromium: asteroid pulled to 28 px in front, hp 2 halfway, broken at 3 s, drop in the bag, charge
  15:00; tile lifted out and broken; HUD in LOBBY shows only "Laser Gun: 14:54"; quick beam on an ordinary block; no
  error box. GAME_BUILD '2026-11-07 za'.

### Build 2026-11-07 zb — radiation rings, bigger held guns, a little bend when idle
Owner, with a drawing of four ovals growing from small to big: "the radiation is rings animating small to big, the
asteroid goes inside; more detail on the gun while he holds it; bend the hold a little, only when idle".
- asteroids.js `drawRadiation(X0, Y0, X1, Y1, z, k, R1)`: RAD_RINGS 5 rings standing across the beam (ellipses, rx =
  0.32 ry), born small (2.5 px) at the muzzle and growing to 1.25 x the asteroid's radius as they travel out (RAD_MS
  520 ms a trip, faded in / out at the ends), each a wide see-through green stroke (glow) + green + a thin white line;
  a soft green cone fills the tunnel; a pulsing big ring round the asteroid; small radial glows. NO shadowBlur (it
  dropped headless Chrome from 57 to 16 fps, and game time slows with it): 51 fps while firing now. The quick beam
  lost its shadowBlur too (wide see-through stroke instead).
- Guns in the hand (`GUN_IDS` water_gun + laser_gun): drawn GUN_BIG 1.4 x the tool size so the 64 px detail shows,
  round the fist. Our drawArmWithTool wrapper draws the gun itself (same shoulder turn, hand spot, tool turn) and then
  calls the chain with an empty gun picture (`gunBlank`, toolSprite wrapper -> GUN_BLANK) so the arm and every arm
  wrapper (sleeves, watches, space suit) still draw over it. Idle (a drawCharacter wrapper sets `gunIdle`: on the
  ground, not walking / punching / placing / sitting) the hold is turned GUN_IDLE_BEND 0.12 rad further down; walking,
  swinging, sitting keep TOOL_TURN. In the air (drawJumpTool wrapper): the bigger picture at JUMP_TOOL_TURN.
- LASER_MUZZLE [12, 14] world px from the body's middle (measured with a marker on the idle, bigger gun).
- Tested offline: radiation rings from the muzzle to the asteroid, asteroid pulled to ~30 px, broken at 3 s, tile too,
  LOBBY HUD "Laser Gun: 14:54", quick beam, no error box. GAME_BUILD '2026-11-07 zb'.

### Build 2026-11-07 zc — hand on the guns' grip, ONE rocket per Moon
Owner (crop of the water gun's grip): "the hand should be there, raise it a little; on the Moon only one rocket ship,
everyone going to the Moon comes out of it".
- asteroids.js `gunSprite64`: the shape is sampled `GUN_SHIFT` [-1.5, 7] (u, v, 64-px units) away, so the grip's middle
  sits in the fist and both guns ride higher. LASER_MUZZLE now [14, 10] (measured again with a marker).
- moon.js: `moonRocketI()` = the middle of the pad's bottom shelf (x PAD_X0 + 4, row SURF - 1); `moonPadI()` returns it.
  buildMoon builds only the bottom Steel shelf and that ONE rocket (no Steel Beam shelves, no 20 seat rockets).
  rocketGo lands and moonSpawn puts everybody in it (fallback: the first rocket in the world).
- moonevent.js: padShown is always true for it; the "That is another player's rocket" refusal skips it (everybody flies
  back from it); flying back from a Moon always sends mevArrive(left) for your seat.
- asteroids.js `moonOneRocket` (applyWorld wrapper): Moons built before keep only that rocket (old pad rockets and
  upper Steel Beam shelves in the pad area cleared, bottom shelf Steel, the rocket put in its spot).
- Tested offline: MOON2 has 1 rocket, you arrive standing in it; MOON3: standing in it + click = trip to MOONEVENT;
  radiation still from the muzzle; no error box. GAME_BUILD '2026-11-07 zc'.

### Build 2026-11-07 zd — MOONEVENT: one rocket too
Owner: "MOONEVENT too: only one rocket ship, everybody boards it".
- moonevent.js MOONEVENT_V 'MEV:10' (the GM enters MOONEVENT once online again so the new layout is saved): one room
  (Steel floor at mevFloor(0), Steel ceiling at mevFloor(2), sky above, Air Exhaust wall), ONE rocket at x EV_ROCKET_X 50
  on the floor (door label "MOON ROCKET"), a sign on each side (<= 120 characters). The old tiers / 100 rockets / stalls
  / holes + springs / Fish Tanks are gone from the build (their constants stay for bounce.js etc.).
- Seats are unchanged (0-99, 20 per Moon, server moon_claim, one per player per event). `evRocketTile(k)` = that one
  rocket for every k (landing back, mevSpawn); `evRocketK(i)` = `mevPickSeat()` for it: your seat if you have one (server
  / trip), else a random free seat on the Moon with the most free seats; all taken -> 0 (boarding says "Every seat is
  taken this event"). The rocket is never hidden as "gone"; closed = hatch shut as before.
- Tested offline: MOONEVENT has 1 rocket, you come in standing in it; click -> MOON1 seat 13, landed in the Moon's one
  rocket; click it -> back in MOONEVENT's rocket; no errors. GAME_BUILD '2026-11-07 zd'.

### Build 2026-11-07 ze — MOONEVENT: a small cabin
Owner: "less size and fewer steel blocks and background in MOONEVENT". moonevent.js MOONEVENT_V 'MEV:11' (the GM enters
MOONEVENT once online again): only a cabin round the one rocket: Steel floor + roof + walls on x MEV_ROOM [44, 56],
MEV_ROOM_H 5 tiles tall, Air Exhaust wall only inside it; the desert backdrop everywhere else. Rocket (x 50) and the two
signs (x 47, 53) unchanged. Tested offline: 1 rocket, round trip MOONEVENT -> MOON1 -> MOONEVENT. GAME_BUILD '2026-11-07 ze'.

### Build 2026-11-07 zf — back to the wavy green beam, without the arcs
Owner: "the laser from before (build za) was better, not the rings (zb); just take out the wave-like arcs". asteroids.js
`drawRadiation` is build za's again: three wavy green streams moving to the asteroid, a bright core, glows at the muzzle
and round the asteroid; the travelling ring arcs and zb's ellipse rings / cone are gone. Still no shadowBlur (a wide
see-through stroke under each stream instead): 52 fps firing vs 56 idle in headless Chrome. Pull, cracks, break, drops
to the bag unchanged. GAME_BUILD '2026-11-07 zf'.

### Build 2026-11-07 zg — Moon Museum upstairs in MOONEVENT, crystals as buried tiles that glow
Owner: "upstairs in MOONEVENT a museum with Mannequins wearing what the Moon Event gives; the crystals can be placed on
a tile that looks buried in the ground; a glowing crystal in its tile animates its glow, with particles".
- CRYSTAL TILES (asteroids.js, end). NEW BLOCK NUMBERS (permanent) 426-435 = `CRYSTAL_T0` + n in `CRYSTAL_TILES` order:
  green, red, blue, white, black crystal, then glowing green, red, blue, white, black. NEXT FREE BLOCK: 436. Those ten
  items are kind 'block' now (still Stove ingredients as drops; icons unchanged). BLOCK { crystal: true, glow, hits 4,
  art 'deco', solid }; breakDrop: always itself. Look (`crystalTile`, 64 px, cached): a dark cracked rock square, a dark
  hole with a lit back rim, the crystal (its icon, 44 px) standing in it with its foot hidden behind the hole's front
  rim. Glowing ones (drawNewBlock wrapper): an additive radial glow in the crystal's colours breathing over CRY_GLOW_MS
  1.4 s (phase per tile), and "+" sparkles rising off them (~2 a second per tile on screen).
- MOON MUSEUM (moonevent.js buildMoonEvent, MOONEVENT_V 'MEV:12': the GM enters MOONEVENT once online again): on the
  cabin's roof, walls x MEV_MUSEUM [38, 62], MEV_MUSEUM_H 8 tall, Steel floor / walls / ceiling, Moon Rock Wall behind.
  11 Mannequins on even x 40-60, all in the Astronaut Set: no wings, then the 5 Crystal Wings, then the 5 Glowing
  Crystal Wings. The museum floor on odd x is the 10 crystal tiles (x MEV_HOLE 45 skipped). 7 Display Boxes under the
  ceiling (x 44-56): Laser Gun, Green Acid, Glowing Stone, Legendary Stone, 3 fossils. Two signs (x 39, 61). Way up: a
  Spring in the cabin at x MEV_HOLE under a 1-tile hole in the roof (bounce.js: a Spring in MOONEVENT throws >= 6.6 tiles;
  measured 6.5 tiles up, the cabin is 5).
- Tested offline: MOONEVENT 1 rocket, 11 Mannequins, 7 Display Boxes, 10 crystal tiles; the Spring lifts you into the
  museum; crystal tiles placed in a lobby: buried look, glowing ones pulse with sparkles; no errors. GAME_BUILD '2026-11-07 zg'.

### Build 2026-11-07 zh — crystal tiles: a block with the crystal set in it
Owner: "ugly; it's a block: cut the crystal's bottom straight across, its tip attached to the top of the block".
asteroids.js `crystalTile`: no hole any more. A full cracked rock block; the crystal picture (its icon, 64 px, moved up
2 px so the tip touches the block's top edge) is cut flat at row CRY_CUT 54 (everything below cleared), the last 3 rows
of it repainted as a flat cut face (C[1], bottom line C[0]); a black copy 2 px down-right at 55% under it as its shadow
in the stone. Glow centre for glowing tiles at 45% of the tile height. GAME_BUILD '2026-11-07 zh'.

### Build 2026-11-07 zi — crystal tiles: just the crystal
Owner: "no background, only the crystal itself; push it further down". asteroids.js `crystalTile`: no rock behind, no
shadow; the crystal picture drawn at 68 px from (-2, 4), cut flat at CRY_CUT 64 (the tile's bottom edge), the last 3 rows
the dark cut face. Glow centre for glowing tiles at 55% of the tile height. Still a solid block. GAME_BUILD '2026-11-07 zi'.

### Build 2026-11-07 zj — crystal tiles walk-through, Hologram Sign
Owner: "crystals and glowing crystals: no collision when placed; make a sign that looks like a hologram (copy the
Hologram Board, but a rounded square hologram with writing inside), it works just like a sign".
- asteroids.js: the 10 crystal tiles (426-435) are `solid: false` (walk through them like decorations).
- moonevent.js: the Moon Museum's floor was the crystal tiles (now holes), so the floor is all Steel again and the 10
  crystals stand ON it at odd x 41-59 between the Mannequins. MOONEVENT_V 'MEV:13' (the GM enters MOONEVENT once
  online to rebuild it).
- NEW `holosign.js` (after hologram.js). NEW BLOCK 436 `hologram_sign` (permanent; NEXT FREE BLOCK: 437), Shop WORLD
  5,000 (price picked by Claude; schema.sql shop_prices row + keep-list: RE-RUN schema.sql). `sign: true`, so wrench /
  read / save / sync are the normal sign code. Walk-through, always drops itself. Look: `holoBase` + light cone + a
  floating see-through cyan rounded square (`hsignScreen`) with glowing dash lines of "writing" (2-4 lines from the
  text, `hsignLines`), blinking cursor when blank; bobs, flickers, scan lines; button green with text, white blank.
  Stand on it: a cyan hologram panel (drawSignBubble wrapper) with a beam down to the sign.
- Tested offline: walked through crystal tiles; Hologram Sign shows the screen + hologram bubble; museum rebuilt with
  10 crystals on a Steel floor (hole at x 45 kept). GAME_BUILD '2026-11-07 zj'.

### Build 2026-11-08 a — co-owners, wings behind long hair, other players' hit effects
Owner: "a player given access to a world (Gold / Diamond Lock) should have the owner's functions, like they own it
too; access taken away = a normal visitor again. Long hair breaks with wings: wings behind the hair, the aura behind the
wings. Breaking / laser gun / other effects of one player aren't seen by the others: show them, for every weapon".
- CO-OWNERS (lock.js `isAdminName(name)`, `isAdmin()`, `isCoOwner()`): names on `lockCfg.access` of a LOCKED world
  (not "everyone can build", not your lobby). They get: drops at once (canTakeDrop / takeOk), Spawn / Kick / Pull /
  Ban / Unban + the ban list (player wrench menu, /pull /kick /ban, and the Players / Banned lists in the World Lock
  window's non-owner view), Vending Machines, Item / Gold Warp Pods (vacuum.js), Door Mover (`ownWorldOnly(what, coOk)`),
  removing Suggestion Board posts. A co-owner can't do any of it to the owner or another co-owner (`canBoss` in
  social.js; Net.onKick ignores a co-owner's kick on a co-owner). OWNER ONLY still: the lock window's settings (access
  list, description, open), "Allow building here", breaking the World Lock, World Key, Clear World, moving / renaming,
  Red / Blue Lock areas, the owner's song list, mailbox. Server (schema.sql, RE-RUN IT): `world_admin(owner, data, me)`;
  kick_player / ban_from_world / unban_from_world / world_ban_list allow it and refuse a co-owner acting on the owner
  or another co-owner (checked in a local Postgres).
- LAYERS: the base drawBehind already was aura -> back item -> back of long hair. autumn.js drew the Autumn Wings and
  the Autumn Cape AFTER all of it (over the long hair): now aura + other back item, Autumn Wings, Autumn Cape, then the
  back of the hair (prev called in two parts, like capes.js).
- NEW `remotefx.js` (after asteroids.js): net.js calls `Net.onPunchFx(r, payload)` on every remote punch: block bits,
  smoke and a growing crack (`rCrack`, drawn in a drawSetupBadges wrapper, heals like yours) when that player may break
  there; the held tool's sparks via toolSparkles with `fxWho` = them (wear.js `fxWho` / `fxBody()`; scythes.js and
  autumn.js throw their flames / leaves from fxBody()); punch sparks on a player; the Laser Gun's quick beam; the
  RADIATION on the Moons (asteroids.js sends 'shot' k 'rad' { o | tl } on laserStart and 'radx' when it ends;
  `N.sendShot` takes an extra-fields object). Water Gun punches make no block effects.
- GAME_BUILD '2026-11-08 a'.

### Build 2026-11-08 b — Sultan's Flying Carpet, Prism Ring
Owner: "add this carpet as a ride, you name it; and a ring that leaves an animated see-through rainbow shadow; walking
leaves 1 to 3, gone at the 4th, only 15 px apart; just his look in rainbow, no face".
- rides.js: `ride_carpet` "Sultan's Flying Carpet" (kind 'carpet', 95,000 gold, speed x1.45, `flap` = one more air
  jump; names / price picked by Claude). The owner's 4 frames (`art-source/rides/flying_carpet_source.png`) cut by
  `flying_carpet_cut.py` (4.6 source px per art px, white background flood-filled away, frames lined up on the body's
  middle) into `www/assets/rides/flying_carpet.png` (4 frames 132 x 27). `drawCarpetRider` = the Leaf Glider's way: the
  rider standing (`rideStanding`), the carpet over his soles (`CARPET`: px 0.34 world px a picture px, soles on row 12 (owner: higher up the feet),
  underside row 20 hovering 4 px + bob), ripples through the frames (130 ms idle, 85 ms moving). Icon `carpetIcon`.
- NEW `prismtrail.js` + `prism_ring` in wrist.js RINGS (85,000 gold, Legendary, icon = the ring with a rainbow stone).
- schema.sql: shop_prices rows + keep-list for `ride_carpet`, `prism_ring` (RE-RUN schema.sql).
- (owner, same day) carpet higher up the feet (soles row 12); copies follow 2 px apart so only ~10% of each shows.
- Tested offline (Playwright): carpet ride idle / walking, 3 rainbow copies trailing, fading one by one after
  stopping, with and without the carpet; no errors. GAME_BUILD '2026-11-08 b'.
- (owner, later the same day) carpet: soles on row 14 (the carpet's middle), the carpet drawn FIRST and the rider over
  it. Ring: no rainbow any more, renamed Phantom Ring (id `prism_ring` kept): 5 dark copies of the character only (no
  ride: `prismGrab` hooks in rides.js rideStanding / pass 2), 9 world px apart (50% of the body). Tested again offline.
- (owner, his screenshot of the first build: "that distance, a little more to the left; appear frame by frame, go one by
  one") copies `first` 19 + 15 apart behind him; one shows per 0.07 s beat while moving, one goes per beat when still
  (checked frame by frame: 1, 2, 3, 4, 5 then 4, 3, 2, 1, 0). Still the dark look, not the rainbow.
- (owner's recording: the copies followed him when he jumped and were dark at once) copies are LEFT on the spot of his
  last step (ground only), start in his own colours, darken and fade over 0.65 s; character only (no aura / pet / ride).
  The `prismGrab` hooks in rides.js were removed again (replaced by `rideRiseOf`).
- (owner: "no scarf or dragon; stay longer or 2 more; left in the air too") copies leave out the neck slot (scarf +
  reaper) and pets, last 1.3 s, up to 7, and are left in the air too (still never moving).
- (owner: "include the aura, stay longer, on the carpet jumping = idle") copies keep the aura, last 2 s; drawCarpetRider
  sets c.ground = true for the rider (standing picture in the air too), and the copies use the same pose.

### Build 2026-11-08 c — Display Box dark gray frame
- (owner: "the Display Box border dark gray instead of white") art/misc.js `DISP_PIX.pal`: every white / light-grey frame
  colour (208-255) mapped to a dark grey 52-82 (same order, so the bevel shading stays); the outline `b` 118 grey -> 28
  so it still shows around the darker frame. The glass colours (g, h, k, s) are unchanged. Shop icon uses the same art.
  GAME_BUILD '2026-11-08 c'.

### Build 2026-11-09 c — Bathtub on/off, bath effects, emotes on rides, Leaf Glider colours, Arrow Gates, Stage, block fit
Owner (Taglish): "the bathtub must have on and off; in the bath remove the other effects (weapon, boots...), keep only the
scarf's; /omg on a ride doesn't work; the leaf ride: 2 more autumn colours, green and yellow"; then "the arrow blocks:
push further, you must end up in the middle of the tile; in a row of them you sometimes come out through a solid block;
the Stage like a Wooden Platform; the Bone Platform's bar at the top, still a bone; blocks whose picture doesn't reach
the tile's bottom must reach it; platforms with extras on top (Candy Platform): the bar flush with the tile's top, the
extras sticking out above".
- bath.js: Bathtub ON / OFF = one punch (like the Campfire: `ANIM_TOGGLE` + bit `ANIM_OFF` of `vari`, blocks.js
  `toggleAnim`, saved and synced with the tile, toast "Bathtub: off / on"); hits 2 -> 3. Off = `BATH_OFF` picture
  (`paintBathtub(..., off)`: empty tub, no water / foam / bubbles / drip), and `bathOn(i)` is false: rest.js won't let
  you get in (updateRest, restFromNet) and a bather gets out at once. A new tub is on.
- bath.js: in the bath only the Royal Silk Scarf's reaper stays. A drawCharacter wrapper draws a bather with
  `bathEq(eq)` (BATH_KEEP head items minus `BATH_NO_FX` Fire Eyes, plus the scarf) and no hand item / pet; particles
  made for a bather (stepToolFx wrapper: scythe flames, tool sparkles, autumn leaves; or while he is drawn) are removed
  by `bathDropFx`, except the soap bubbles. `c.bathBase` keeps the real equipped (the local player's bubble timer).
  scarfreaper.js `reaperOn` no longer hides the reaper in a bath.
- emotes.js: `emoArmPose` no longer refuses riders (`c.rideBase`): /omg and /thumbsup raise the arms on every ride
  (seated rides cut only below the seat; a held weapon goes through drawArmWithTool, drawn over the ride).
- rides.js: `ride_leaf_green` "Green Leaf Glider" and `ride_leaf_yellow` "Yellow Leaf Glider" (90,000 each, Legendary,
  same as the red one; `pal` -> `LEAF_PALS` green = the leaf's original colours, yellow golden; `paintLeaf(state, f, r)`,
  `ridePic` passes the ride). autumn.js `AUTUMN_RIDES`: all three in the AUTUMN tab, event only. schema.sql: shop_prices
  rows + keep list, `shop_buy` autumn-window check for both: RE-RUN schema.sql.
- cyberblocks.js Arrow Gates: a left / right gate pushes you until your middle is at the MIDDLE of the next tile
  (`arrowRun`, target x, gives up after `ARROW_RUN_MAX` 0.8 s or at a wall); a row of gates chains (each new gate sets a
  new target). Up / down gates also slide you to the middle of the column. The push moves through `arrowMoveX` (4 px
  steps, P.vx set to the push's direction for collide('x')): before, collide('x') snapped by the sign of P.vx, so standing
  still (vx 0) a push went into a wall and out the other side. Tested: 1 / 3 gates end at x.50; with a wall after them
  you stop against it, never inside.
- concert.js: Stage (388) is `solid: false, plat: true` (Wooden Platform behaviour); picture unchanged.
- NEW `blocks/blockfit.js` (right before main.js, outermost drawNewBlock wrapper): measures each deco block once
  (drawn alone at 64 px on a small canvas) and moves only its DRAWING: platforms up by their bar's top row (first row
  >= `FIT_BAR` 70% full), so the bar is flush with the tile's top and gumdrops / bone knuckles / cloud puffs / leaves
  stick out over the tile above (the Bone Platform's shaft is now at the top); other walk-through decos down by the
  empty rows under them (at most `FIT_DOWN_MAX` 25%) so they stand on the tile. `FIT_KEEP`: whole-tile / bouncing
  platforms, vines, the Stage, and things that hang or float (disco ball, baby mobile, clouds, AC, tank lid, music
  notes, Big Arrow...). Collisions, icons and saves unchanged.
- Tested offline (Playwright): tub off / on by punching, getting in only when on; bath with scythe / pet / wings / fire
  eyes / scarf shows only the head and the reaper; /omg on horse, car, leaf, carpet, cloud; the three Leaf Gliders; Arrow
  Gate rows; jumping up through a Stage and landing on it; every block 9-436 drawn with no errors. GAME_BUILD '2026-11-09 c'.

### Build 2026-11-09 d — Esc menu, Leave zoom, more backgrounds
Owner: "Esc should pop up the menu; clicking Leave must zoom the camera like clicking the main door, onto the character
himself; add more background blocks in dark pastel colours and other designs".
- input.js: Escape with nothing open (no dialog, Shop, trade, lock window, world list) opens the menu; Escape again
  closes it (it already did). Escape also closes the Shop now.
- liven.js `exitToLobby` (main door click AND the menu's Leave button): the doorTrip zoom goes into the PLAYER's middle
  instead of the main door's tile (Leave from far away zoomed into a door off the screen). Standing in the main door
  it looks the same as before.
- NEW `blocks/backgrounds2.js` (before blockfit.js): backgrounds 45-60 (permanent; NEXT FREE BG: 61). 45-52 Dark Pastel
  Pink / Peach / Yellow / Mint / Aqua / Blue / Lavender / Cream Background (`dark_pastel_<c>_bg`, plain deep pastel +
  grain) = <colour> Block + Grey Block (cream: White + Brown Block); 53 Pastel Checker Wall (`pastel_check_bg`) =
  Checker Wallpaper + Green Block; 54 Candy Stripe Wall = Stripey Wallpaper + Yellow Block; 55 Polka Dot Wall = Polka Dot
  Block + Black Block; 56 Argyle Wall = Blue Block + Black Block; 57 Starry Wall = Blue Star Wallpaper + Black Block;
  58 Heart Wall = Flowery Wallpaper + Dark Red Block; 59 Dusk Brick Wall = Bricks + Dark Grey Block; 60 Pastel Wave
  Wall = Glass Pane + Aqua Block. Cheap block recipes on purpose: the pastel walls are rarity 108+, so recipes on top of
  them would grow for days. 32 px seamless HD_TEX art (`BG2_PAINT`), SHOP_ICON = the texture. Recipes in SPLICE and
  data/farming.json (trees + splices).
- Line endings: rides.js, autumn.js, cyberblocks.js, concert.js, liven.js, input.js and schema.sql are CRLF files;
  build c's edits had turned them to LF, they are CRLF again (farming.json too).
- Tested offline: Esc opens / closes the menu; Leave from 7 tiles away zooms into the character and lands in the lobby;
  the 16 walls tile without seams; recipes resolve (rarity 15-51). GAME_BUILD '2026-11-09 d'.

### Build 2026-11-09 e — Plain dark-pastel backgrounds
Owner: "add plain colours too, pastel colours that are a bit dark".
- backgrounds2.js: backgrounds 61-72 (permanent; NEXT FREE BG: 73), `plain_<c>_bg` "<Name> Plain Background": ONE
  flat colour (`BG2_PAINT.flat`, no grain / pattern), medium-dark pastels: Rose #b07a8c = Red + White Block, Coral
  #b8806e = Orange Block + Glass Pane, Apricot #b8946a = Orange + Brown Block, Butter #b0a46a = Yellow Block + Glass Pane,
  Sage #8aa88a = Green + White Block, Teal #6fa8a0 = Aqua + White Block, Sky #7a9cc0 = Blue + White Block, Periwinkle
  #8a8cc0 = Blue + Marble Block, Lilac #a088b8 = Purple + White Block, Mauve #a87a9e = Red + Purple Block, Sand #a89a84
  = Yellow + Brown Block, Slate #7e8a98 = Grey Block + Glass Pane (rarity 14-53). SPLICE + data/farming.json.
- Tested offline: all 12 draw, recipes resolve, no errors. GAME_BUILD '2026-11-09 e'.

### Build 2026-11-09 f — Plain greys, Samurai Umbrella
Owner: "I meant dark grey / gray, things like that; add an umbrella to the weapons: worn it is closed, jump and in the air
it opens and you come down slowly; a samurai look"; then, on seeing a second open umbrella drawn over the head: "corny:
the one he is HOLDING must open, don't make a new one".
- backgrounds2.js: backgrounds 73-80 (permanent; NEXT FREE BG: 81), flat plain greys `plain_<name>_bg`: Charcoal
  #2c2d31 = Black + Dark Grey Block, Graphite #393b40 = Black + Grey Block, Dark Gray #46484d = Dark Grey Block + Glass
  Pane, Iron Gray #55585e = Dark Grey + White Block, Gray #6a6c71 = Grey + White Block, Ash Gray #85878b = Grey + Marble
  Block, Warm Gray #5b5550 = Grey + Brown Block, Blue Gray #4b5560 = Dark Grey + Blue Block. (The 12 pastel plain ones
  of build e stay.)
- NEW `items/umbrella.js` (after emotes.js, before bath.js): `samurai_umbrella` "Samurai Umbrella" (REPLACED in build g by `blue_umbrella`; Epic hand item,
  TOOLS like weapons2.js; recipe Oil-paper Umbrella + Katana, SPLICE + farming.json, 360 s tree). Closed picture
  `HDT_ART.samurai_umbrella`: katana-like, red / black diamond-wrapped grip, round gold guard, black folded canopy with
  red rib lines and a gold tie band, gold finial. In the AIR (`umbOpenFor`: held or Hand slot, not riding / swimming /
  resting / dead, c.ground false) the held one opens IN THE FIST: a drawJumpTool wrapper draws, at jump.js's own place
  and turn for the held tool (JUMP_HAND, JUMP_TOOL_TURN, + 45 deg = along the closed picture), the shaft (closed length,
  wrapped grip, bamboo with gold nodes) and the canopy unfolding at its tip (`umbOpenPic(n)`: black lacquer dome, red
  rim and scalloped red underside, 14 ribs, white mon with three commas, gold finial; `UMB_STEPS` 6 widths, `umbAmount`
  per player over `UMB.openMs`, reset closed after 250 ms not drawn). Slow fall (you): a step wrapper eases P.vy down to
  `UMB.fall` 62 px/s while it is open (tested: a jump stays in the air 1.4 s instead of 0.46 s). The first try (a
  separate open umbrella on a long shaft over the head, closed one hidden) was removed on the owner's word.
- GAME_BUILD '2026-11-09 f'.

### Build 2026-11-09 g — the umbrella is the owner's Blue Umbrella
Owner sent his picture (blue umbrella, closed and open, golden hook handles): "use this instead, held by the yellow
handle".
- umbrella.js rewritten: id `blue_umbrella` "Blue Umbrella" (the build-f `samurai_umbrella` was never released; its
  recipe in farming.json renamed; still Oil-paper Umbrella + Katana). Pictures: `art-source/items/umbrella_source.png`
  cut by `umbrella_cut.py` (cells of 13.2 source px, most common colour per cell) into `www/assets/items/
  umbrella_closed.png` (19 x 59) and `umbrella_open.png` (66 x 59), drawn at `UMB.cell` 0.36 world px per picture px,
  held at the yellow handle (`UMB_GRIP` closed [12.5, 8], open [33.5, 49.5]).
- Ground / Hand slot / sitting / rides: the closed one, via a coded drawArmWithTool id ('umb|hand,turn,toolTurn,lift')
  that the toolSprite wrapper paints in that draw's transform (rides.js still notes and replays the arm) and answers
  with a blank picture; the bag / shop icon is the closed picture across a 64 px square (`UMB_ICON`).
- Air: the drawJumpTool wrapper draws the held one in the raised fist: closed first, then the open picture widening
  (`umbAmount`, 280 ms); slow fall unchanged (`UMB.fall` 62 px/s; tested 1.43 s in the air vs 0.46 s).
- GAME_BUILD '2026-11-09 g'.

### Build 2026-11-09 h — umbrella in the fist, Crystal Blocks / Walls, Moon Museum recipes, MOON1-9, Moons reset after the event
Owner: "don't show this (the hook's stem next to the fist) so it looks held; a bit right and down"; "don't remove the
yellow at the end"; "flip it when jumping like the other weapons"; "add crystal blocks and crystal backgrounds (the
Moon's); in MOONEVENT a Mannequin, a hologram with the recipes and the blocks in Display Boxes, the other things from
the Moon"; then (asked what removing the event means): "don't delete MOONEVENT, the players go there when the event
starts, every 3 days; after its 24 hours the world they went to and broke must reset for the next event; remove the
MOON world, keep MOON1-9"; refill "after the event, after the 24 hours it is open".
- umbrella.js: in the air the hook's straight STEM is cleared from the picture (`UMB_STEM` boxes, `umbFistPic`), so the
  shaft goes into the fist and the curled yellow end shows under it; moved `UMB.fistX` / `fistY` 1.5 world px forward /
  down; MIRRORED (`g.scale(-1, 1)` before the turn) so it leans back like the other weapons when jumping.
- NEW `events/mooncrystals.js` (after asteroids.js): blocks 437-441 `<colour>_crystal_block` (green, red, blue, white,
  black; solid tex, faceted toroidal-Voronoi crystal in `CRYSTALS[..].C`; NEXT FREE BLOCK: 442) and backgrounds 81-85
  `<colour>_crystal_wall` (dark Moon stone with that colour's crystal shards; NEXT FREE BG: 86). Stove (wrapper before
  the older recipes): 2 crystals + 5 Moon Rock = 5 Crystal Blocks; 1 crystal + 5 Moon Rock Wall = 5 Crystal Walls.
  breakDrop: always themselves. Tested: 5 blue + 12 Moon Rock -> 10 blocks, 1 left + 2 rock left.
- moon.js `MOON_WORLDS` = MOON1 .. MOON9 again (180 seats; schema.sql allows rockets 0-199, no server change);
  asteroids.js `MOON_RETIRED` = ['MOON'] only.
- moonevent.js MOONEVENT_V 'MEV:14' (the GM enters MOONEVENT once to rebuild it): museum ceiling = one row of 21 Display
  Boxes (Laser Gun, Green Acid, Glowing / Legendary Stone, 3 fossils, Moon Sand / Rock, both Moon walls, the 5 Crystal
  Blocks + 5 Crystal Walls); the museum's two signs and 4 new ones on the cabin floor (x 46, 48, 52, 54) are Hologram
  Signs with the recipes (Glowing Crystal, Crystal Wings, Glowing Crystal Wings, Legendary Stone, Crystal Blocks /
  Walls). Mannequins unchanged (11, Astronaut Set + the wings).
- Moons reset after the event: `moonWorldsFix` key is 'MOONEV3:<ev>' while open and 'MOONEV3:<ev>:c' once closed, and
  buildMoon is seeded with that, so the first entry after the 24 hours rebuilds the Moon (broken blocks back, asteroids
  in new random places), and the next event's start does it again. Tested: closed build differs from the open one.
- GAME_BUILD '2026-11-09 h'.

### Build 2026-11-09 i — new umbrella picture (whole), gem Crystal Blocks that sparkle, MOONEVENT labels, no rebuild
Owner: new umbrella picture (straight yellow handle, no hook); "the crystal blocks / walls are ugly, change them"; his
screenshot of the Moon Museum as HE decorated it in MOONEVENT: "the design must be like this, just put holograms under
them with the name and recipe; raise the space if it is small"; then "the first one was better, the whole umbrella as in
your first answer, but with this umbrella; the crystal blocks must sparkle, animated".
- Umbrella: `art-source/items/umbrella_source.png` is his new picture, cut again by umbrella_cut.py (closed 15 x 58,
  open 66 x 58); grips at the middle of the yellow handle (`UMB_GRIP` closed [7.5, 6], open [33, 51]). In the air the
  WHOLE picture is drawn again (no cut stem, no shift, no mirror: `UMB_FISTGRIP` / `UMB_STEM` / inFist are unused now).
- mooncrystals.js: new look. Crystal Block = a cut gem: bevelled frame, octagonal table, 8 facets lit from the top left,
  shine; animated in a drawNewBlock wrapper: a light band sweeping across every `MC_SHINE_MS` 2.6 s (phase per tile,
  'lighter') + two four-point twinkles. Crystal Wall = a dark seamless pattern of small cut-crystal diamonds (black:
  one tone lighter).
- moonevent.js `moonWorldsFix`: MOONEVENT is only built when it isn't the GM's built world yet (owner not the GM or rv
  not 'MEV:...'). A new MOONEVENT_V NO LONGER rebuilds it, so the GM's own decoration stays. (Build h's 'MEV:14' would
  have rebuilt it: if build h was used and the GM entered MOONEVENT, his design was replaced; it can't be brought back
  by the game.)
- NEW `events/mevlabels.js` (after mooncrystals.js): once per MOONEVENT (rv + ':L1') every Mannequin (its back /
  shirt / hat item), Display Box, crystal tile and Crystal Block gets a Hologram Sign with its name + how to get it
  (`mevLabelText`, <= 120 chars) in the first empty tile of the 3 under it (through platforms, stopping at a solid
  floor, never just above a Mannequin); on the floor with no room under it: next to it. Neighbours (<= 2 tiles) with
  the same text get one. Only empty tiles are used. The GM's save keeps it (saveWorld 1.5 s after, GM only). Tested on
  a copy of his layout (truss shelf of Mannequins in pairs, Display Boxes on the wall, crystals on the floor): 12 signs,
  none missed.
- GAME_BUILD '2026-11-09 i'.

### Build 2026-11-09 j — Crystal Blocks in the owner's designs, no Crystal Walls
Owner sent a sheet of 12 crystal block pictures (+ a background picture): "like these but in the colours of the game's
crystals; leave the background one out, blocks only, no backgrounds".
- NEW `art-source/items/crystal_blocks_source.png` + `crystal_blocks_cut.py`: the 12 blocks (4 x 3 on the left) cut to
  32 x 32 (most common colour per cell) and recoloured by brightness into each crystal's 5 tones (outline -> C[0],
  quantiles -> C[1..4], brightest 3% -> white) -> `www/assets/items/crystal_blocks_<colour>.png` (12 frames each).
- mooncrystals.js: each placed Crystal Block draws one of the 12 designs picked by its tile (hash of x, y), then the
  sparkle (light band + twinkles, unchanged). Icon = design 0. The gem painter stays only as the fallback before the
  pictures load. Crystal Walls (bg 81-85) REMOVED (items, art, Stove recipe, museum Display Boxes, labels); NEXT FREE BG
  back to 81. Museum sign text updated.
- GAME_BUILD '2026-11-09 j'.

### Build 2026-11-09 k — Crystal Walls from the block designs, brighter blocks, MOONEVENT crystals, Furious Scythe beam
Owner: "make backgrounds of them, the same as the blocks but dark; add them to MOONEVENT with the recipes"; "the
Furious Scythe: the same effects as the Nocturn Scythe, but the break effect dark red"; "make the blocks' colours
brighter".
- crystal_blocks_cut.py: block tones shifted up one step (outline C[0], then C[2], C[2]/C[3], C[3], C[4], white; 1.25x
  saturation). Also writes `crystal_walls_<colour>.png`: the same 12 frames over the darkest tone (corners filled),
  x 0.42 brightness.
- mooncrystals.js: backgrounds 81-85 `<colour>_crystal_wall` again (NEXT FREE BG: 86), one of the 12 dark designs per
  tile: render.js now calls `bgImage(bg[i], i)` (tile index added) and a bgImage wrapper picks the frame. Stove: 1
  crystal + 5 Moon Rock Wall = 5 Crystal Walls (Crystal Blocks unchanged).
- mevlabels.js ':L2' (once, on entering MOONEVENT): `mevAddCrystals` puts Display Boxes for the 5 Crystal Blocks + 5
  Crystal Walls the museum doesn't show yet in the first free run of 12 tiles inside the Moon Rock Wall background with
  an empty row under it; then `mevLabel` (now skips items that already have their sign under / next to them) adds their
  Hologram Signs. Fresh builds (buildMoonEvent) list them too.
- Furious Scythe (reaperscythe.js): `NOCT_BEAMERS` { reaper_scythe: green, furious_scythe: `RAD_DARKRED` }: every
  swing shoots the radiation beam from its blade tip (`FUR_TIP` [47, 40.5] in the 72-unit picture, noted in a scyDraw
  wrapper), no crescent slash, dark red flames rising off it (SCY_FLAME_COL.furious_scythe). asteroids.js
  `drawRadiation(..., pal)` takes a palette (`RAD_GREEN` default; a non-object 7th argument, which one caller passes,
  is ignored as before).
- GAME_BUILD '2026-11-09 k'.

### Build 2026-11-09 l — round-bottomed flames on the Nocturn and Furious Scythes
Owner (crop of a green flame): "curve the bottom of the Nocturn Scythe's effect, the Furious Scythe's too".
scythes.js `scyFlame`: kinds in `SCY_FLAME_ROUND_KINDS` (reaper_scythe, furious_scythe) use `SCY_FLAME_ROUND` = the
4 flame maps with the last two rows '.OMWMO.' / '..OOO..' (a round bottom) instead of the flat 'OMLWWMO' / '.OOOOO.'.
Other flame scythes unchanged. GAME_BUILD '2026-11-09 l'.

### Build 2026-11-09 m — the umbrella works on every ride
Owner: "on rides too: wearing a ride, the umbrella's effects must still work; every ride".
umbrella.js: `umbOpenFor` / the slow-fall step no longer skip riders. A drawCharacter wrapper (outside rides.js's) works
out `UMB_CUR` { u, sway } once per draw from the REAL ground state; drawJumpTool (seated rides and the Leaf Glider /
Cloud Ride use the jump pose in the air) reads it; drawArmWithTool adds u / sway to the coded 'umb|' id, so poses that
keep the rider standing in the air (Sultan's Flying Carpet) draw it OPEN straight up from the hand, lifted `UMB.stand`
14 world px on a longer grey shaft so the canopy is over the head. Tested: horse, car, Leaf Glider, Cloud Ride, carpet:
open in the air, ~1.4 s in the air each (slow fall). GAME_BUILD '2026-11-09 m'.

### Build 2026-11-09 n — on the carpet the umbrella arm is raised
Owner: "on the carpet too, just the hand holding the umbrella raised". umbrella.js wraps emotes.js `emoArmPose`: while
the umbrella is open (UMB_CUR.u >= 0.3) in a pose drawn standing (the carpet rider in the air), the back arm is cut off
the dressed body (emoCut) and turned up `EMO_WEAPON_TURN` (eased in) round its shoulder, the umbrella in its hand via
drawArmWithTool; the coded open umbrella sees turn > 1 and is held right in the hand (no `UMB.stand` shaft). Tested on
the carpet: arm up, open umbrella over the head, slow fall. GAME_BUILD '2026-11-09 n'.

### Build 2026-11-09 o — carpet umbrella arm flipped
Owner: "can you just flip the arm?" (answered: the same arm, bent the other way). umbrella.js emoArmPose wrapper: the
raised arm (and the umbrella in it) is mirrored round its shoulder (scale -1 at SHOULDER x) and turned `UMB.armTurn`
2.7, so it goes up beside the head with the hand over it instead of out to the side. GAME_BUILD '2026-11-09 o'.

### Build 2026-11-09 p — crystal blocks / walls really placed in the GM's museum
Owner: "you haven't added the crystal blocks and backgrounds with their recipes to MOONEVENT yet". Cause: build k's
`mevAddCrystals` wanted 12 free tiles in a row and his museum has none, so nothing was added (and ':L2' then marked it
done). mevlabels.js `MEV_CRYSTALS_V` ':L3' (runs again once): the museum = the box round its Display Boxes and
Mannequins (+3 tiles each side, +2 up); row by row from the top, a slot is a free tile with a background, a free tile
under it (the label) and not just above a Mannequin; the 10 Display Boxes go in pairs (block + wall of one colour side
by side when two slots touch) with a gap between pairs; then mevLabel adds the Hologram Signs (name + Stove recipe).
Tested on a copy of his museum from his screenshot: all 10 in the top row round his two fossil boxes, every one
labelled. GAME_BUILD '2026-11-09 p'.

### Build 2026-11-09 q — the museum grouped: blocks left, glowing middle, wings / wearables right
Owner: "put them together: from the left the blocks, on the right side the normal wings and wearables, in the middle
the glowing ones". mevlabels.js ':L4' (once, on entering MOONEVENT; also does ':L3' first if it never ran): the auto
labels are taken off (`mevUnlabel`: only signs whose text is exactly one `mevLabelText` writes), then `mevArrange`
shuffles what the museum's slots hold, per kind of slot (Display Boxes, Mannequin outfits, crystal tiles / Crystal
Blocks standing in the museum's box), nothing of the building moves: `mevAssign` puts the glowing things (id
glowing_...) into the slots nearest the museum's middle, then the blocks / materials into the leftmost others and the
wings / tools (ITEMS kind clothing / tool) into the rest; inside a group by kind then colour (`mevSortKey`). Then
mevLabel writes the labels again. Mannequins hold no blocks: glowing in the middle of their row, normal wings round
it. GAME_BUILD '2026-11-09 q'.

### Build 2026-11-09 r — MOON is a normal world
Owner (screenshot of the old MOON world): "take this Moon world away: a normal default world, like when you search a
random world". asteroids.js: `MOON_RETIRED` is empty (MOON is no longer closed / hidden); a moonWorldsFix wrapper:
entering MOON while it still holds the old Moon (worldBg 'moon' or rv 'MOON...') replaces it with exactly what a world
nobody saved yet gets (genWorld('MOON'), trees / signs / vends / songs / displays / mannequins / drops cleared, no
owner, no lock settings, worldBg null, rv null) and saves it. The Moons are MOON1-9 only. Tested: after the fix the
tiles equal a fresh genWorld('MOON'). GAME_BUILD '2026-11-09 r'.

### Build 2026-11-09 s — thinner outlines on the backdrop mountains and clouds
Owner (screenshot of the sunset backdrop): "the weathers with these mountain and cloud assets: less stroke".
art-source/autumn/fall_backdrop.py `unstroke(img, dark, edge)`: outline pixels (brightness < dark) more than `edge` px
inside the shape are filled with the nearest non-outline colour, so only a thin line stays on the outside; now used
for the clouds too (dark 0.62, edge 1.5) and the mountains (dark 0.42, edge 1.5). Re-run, it rewrote
www/assets/autumn/fall_clouds.png, fall_mountains.png (Sunset, Fall Machine; Desert uses the clouds) and
www/assets/background/clouds_plain.png, mountains.png (Sun and Snow Machines). GAME_BUILD '2026-11-09 s'.

### Build 2026-11-09 t — crystal blocks / walls drop nothing, the world list as bricks
Owner: "the crystal blocks and backgrounds: no drop and no seed when broken, just blocks and backgrounds"; and, with a
screenshot of WORLDS: "take the owner's name off the right; smaller and a bit wider; the list like windows / bricks;
your own worlds light blue; about 5 random worlds that have at least 1 player show too; keep the scroll but at most
10 worlds".
- mooncrystals.js breakDrop: Crystal Blocks / Walls give NOTHING when broken (no block, seed or gold).
- NEW `ui/worldgrid.js` (after blockfit.js, before main.js): `renderWorldList` replaced: a 2-column grid of bricks
  (raised, light top-left / dark bottom-right edges), name only (no owner / "Unlocked" / "You are here"); your own
  worlds (`wgMine`: lock owner = you) light blue, the one you are in outlined, a green dot + count where players are
  (Net.people). The list = listWorlds() + up to `WG_LIVE` 5 random worlds with players (picked once per opening,
  `wgLive`, openWorlds wrapper), at most `WG_MAX` 10, still scrolling; a typed name filters, "New world" first;
  mevListRow still adds MOONEVENT's countdown. Pop-up 500 px wide, list max min(34vh, 250 px). GAME_BUILD '2026-11-09 t'.

### Build 2026-11-09 u — yellow own worlds, soft green MOONEVENT, no PLAY box, NEWS papers
Owner: "your own worlds yellow instead of blue, the event green but not bright; take away the welcome / PLAY box: after
logging in, loading, then straight to the lobby; for the GM a news paper: when players log in and are in the lobby
the news pops up with updates / events and a picture; a GM-only button to fill one in with Cancel and Broadcast; a
button under the menu button with a white scroll icon listing the past news; tapping one opens the paper; its Back
closes it and opens the scroll list again".
- worldgrid.js: `.mine` bricks yellow; MOONEVENT always a soft green brick (`.mevbrick`; not `.mevrow`, which
  moonevent.js's 1 s check uses to know the event state).
- NEW `ui/news.js` (after worldgrid.js, before main.js):
  - showPlayBox wrapper: the box is hidden and PLAY is pressed for you (the world LOADING box shows while the lobby
    loads); if entering fails the box shows again.
  - PAPER `#newsPaper` (cream newspaper: BALBTOPIA NEWS masthead, UPDATE (blue) / EVENT (green) stamp, date, title,
    picture, text; Close, or Back from the list = back to the list). The newest paper you haven't seen pops up when
    you come into your LOBBY (enterWorldNow wrapper, 1.2 s) and on the 60 s check while there (`newsSeen`, localStorage
    `balb_news_seen:<name>`).
  - `#newsBtn`: white scroll icon (inline SVG) placed under the menu button (`newsPlace`, from #burger's box), a
    count badge for unseen papers; opens `#newsList` (newest first, stamp + title + date, unseen outlined). The GM gets
    "+ NEW" (`#newsEdit`: title 60, Update / Event, text 1500, picture: scaled to <= 640 px wide JPEG, <= 380k chars;
    Cancel / Broadcast) and an x per paper (dialog to confirm).
- net.js `N.newsList` (no pictures, `has_img`), `N.newsImg(id)`, `N.newsPost`, `N.newsDelete`.
- schema.sql: table `news` (title, body, kind update / event, img data URL, has_img generated, by_name, created_at;
  everyone signed in reads) + `post_news(p_title, p_body, p_kind, p_img)` / `delete_news(p_id)` (GM only; picture must
  be a data:image/jpeg|png|webp base64 URL <= 400,000 chars). RE-RUN schema.sql. Offline: localStorage
  `balbtopia.news`.
- Tested offline as the GM: login -> straight into LOBBY; + NEW with a picture -> Broadcast -> list -> paper -> Back ->
  list; an unseen paper pops up on coming back into the lobby. GAME_BUILD '2026-11-09 u'.

## Chat bar + red news number (build 2026-11-09 v)
- `www/js/ui/chatbar.js` (loaded after ui/news.js): top left is now [bar][globe]. Closed, the bar (`#gTick`) shows the
  newest world-chat line from social.js `chatLog` (polled every 400 ms) and opens `openChat()` when tapped.
  The globe opens the Global Chat: `gShow` is wrapped to move globalchat.js's own `#gText` into the bar (Enter = gSend,
  same handler) and the old panel drops down under the row (scaleY animation from the top). The panel's own form is
  hidden (`.gform-moved`); the globe stays visible while open and toggles it closed; `#gMin` still works.
- News button badge now uses the same red number tag as `.gchat .gbadge`.
- Build w: the chat column is as wide as the old panel (bar fills it next to the globe). Open, the panel sits ON TOP
  (`order:-1`, full width) and grows down (max-height animation), sliding the bar + globe below it.
- Build x: tapping the chat bar now opens the Global Chat too (same as the globe), not the world CHAT pop-up.

## Game blocks (build 2026-11-09 x) — `www/js/blocks/gameblocks.js` (after blockfit.js)
- Blocks 442 Dice Block, 443 Colour Roll Block (now "Lucky Color Block"), 444 Roulette Block (walk-through since build z), 445 Rainbow Shift Block (now "Prism Crystal Block"); 446 Hologram Gate (id crystal_gate) + 447 Crystal Gate (id crystal_shard_gate) (crystalgate.js), 448 Plain Portal (plainportal.js), 449 Red Crystal Gate (crystalgate.js). NEXT FREE BLOCK: 450.
- A punch rolls (they're in ANIM_TOGGLE, and toggleAnim is wrapped to `gbRoll`); hits 5. The result + a flip bit are
  packed into the tile's `vari` bits except WATER (8) (`gbRaw`/`gbSetRaw`), so tiles sync and everyone sees the roll.
  Each client notices a raw change per tile (`gbSeen`, cleared on world change, reset if the block type changes)
  and plays the animation: dice/colour flick 1.3 s fast-to-slow; roulette spins 3.2 s (ease-out, 4 extra turns, real
  European order), then the wheel dims to 45% while the number fades in, holds 1.5 s, fades out, wheel back to full.
- Build y (owner didn't want the bevel look): Dice = a real rounded white die (`gbDice`, vector); Roulette = only the
  round wheel filling the tile; Colour Game Block (id `colour_roll_block`, renamed) and Rainbow Shift use `gbGem`, a
  64 px cut-gem picture like the owner's pink sample (square table + 4 facets). Rainbow Shift = 36 neon hue gems
  (`GB_RAINBOW`) cross-faded (`gbRainbow`, hue pos now/220 + (x+y)*1.4) plus a soft 'lighter' glow.
- Recipes: Dice = White + Black Block; Colour Roll = Red + Blue Block; Roulette = Dice + Red Block;
  Rainbow Shift = Rainbow Block + Glass Pane (farming.json + SPLICE).

## Build 2026-11-09 z — 4 s rolls, walk-through roulette, black Colour Game Block, growing cracks, umbrella icon
Owner: "roulette: remove the collision; ~4 s before it stops, the dice and colour block too; colour block: like the
Display Box but black, the border in its colour (white = white...), new icon; breaking blocks / trees: a small crack
first that gets bigger; the umbrella's bag icon must be the closed umbrella itself".
- gameblocks.js: Roulette Block `solid: false` (walk through it). `GB_DUR` dice / colour / roulette all 4000 ms; dice /
  colour flick through `GB_FLICKS` 22 faces (fast to slow); roulette does 5 extra turns. Colour Game Block = `gbBox`:
  art/misc.js `DISP_PIX` (Display Box shape) filled all over in the colour (owner, same build, after first seeing black
  glass: "the inside the same colour as the border, make it one colour"): frame + inside = the colour's main tone
  (`GB_GAME` M), outline / bevel lines darker, a faint diagonal shine inside; icon = that box in the four colours, one
  per quarter.
- render.js `drawCrack`: a procedural crack network (`crackPics`, `CRACK_STEPS` 16 pictures, 5 wobbly arms from the
  middle that fork, each pixel knowing its distance along the branch); `crackPic(r)` shows the part up to r x 1.15 of
  the way (min 0.14), so the first hit is a small crack in the middle and each hit grows it. Used for blocks, trees,
  walls, other players' cracks (remotefx.js) and the floating asteroids (moonroids.js `roidCracked`).
  `assets/tiles/cracks.png` is no longer drawn.
- umbrella.js: bag / hotbar / shop icon `umbIcon()` (`SHOP_ICON.blue_umbrella`) = the whole closed picture
  (umbrella_closed.png) across the 64 px square, tip top-right, handle bottom-left (wearIcon used to draw the old 64 px
  icon into a 32 px canvas, showing only a corner).

## Build 2026-11-09 za — no shake on rolls, slow sideways with the umbrella
Owner: "remove the shaking of the colour game and dice blocks; in the air with the umbrella, left and right must be just
as slow".
- gameblocks.js: dice / colour rolls no longer jiggle (the `jx` / `jy` shake is gone); only the faces change.
- umbrella.js: `UMB.side` 62 px/s (= `UMB.fall`). The step wrapper sets `UMB_SLOW` for that step while you are in the
  air holding it (not dead / resting / in water); a feetSpeed wrapper then returns `UMB.side / 160`, so sideways speed
  eases to 62 px/s whatever shoes or ride (walking is 160). Measured: in the air vx -60, vy 62; without it vx -155.

## Build 2026-11-09 zb — umbrella sideways speed back to normal
Owner: "too slow, put the umbrella effect back". The build-za sideways slowdown (`UMB.side`, `UMB_SLOW`, the feetSpeed
wrapper) is removed: in the air with the umbrella you move left / right at the normal speed again; only the fall is
slow (`UMB.fall` 62 px/s). The no-shake rolls of build za stay.

## Build 2026-11-09 zc — renamed game blocks, Prism Crystal Block on the Moon, Crystal Gate
Owner: "rename the rainbow block and the colour block, your choice; put the rainbow block on the Moon too, combined;
make a gate of crystal like the Portcullis".
- Names only (ids unchanged, saves keep working): `colour_roll_block` = "Lucky Color Block", `rainbow_shift_block` =
  "Prism Crystal Block" (gameblocks.js GB names / descs; farming.json notes).
- NEW `www/js/events/crystalgate.js` (after gameblocks.js in index.html):
  - Block 446 `crystal_gate` "Crystal Gate" (Epic, `gate: true`, art 'tex' with `NEWART.crystal_gate` = `cgArt()`, a
    32 px ice-blue crystal portcullis: faceted bars, 3 beams, gems at the crossings, pointed tips; see-through between
    the bars). gates.js does the rest (shut without access, slides up, wrench "Open to all", portcullis sound); two
    twinkles while shut (drawNewBlock wrapper); breakDrop: always itself, no seed. NEXT FREE BLOCK: 447.
  - Stove (wrapper, runs before the older Stove recipes): 1 Portcullis + 3 White Crystals = 1 Crystal Gate;
    1 Green + 1 Red + 1 Blue + 1 White + 1 Black Crystal + 5 Moon Rock = 5 Prism Crystal Blocks (the splice Rainbow
    Block + Glass Pane still works). Several sets at once. Tested: 2 Portcullis + 7 White + 2 of each other crystal +
    10 Moon Rock -> 2 gates + 5 prism blocks, 1 Green / Red / Blue / Black and 5 Moon Rock left.
  - MOONEVENT museum: `MEV_PRISM_V` ':L5' (once, after mevlabels.js's ':L4'): `mevAddItems([prism, gate])` puts a
    Display Box for each one not shown yet in the museum's free slots (`mevBox`, a free tile with a background + a free
    tile under it, not above a Mannequin, not next to another Display Box), then `mevLabel` writes their Hologram Signs
    (`mevLabelText` wrapper: the Stove recipes). The GM's save keeps it.

## Build 2026-11-09 zd — Crystal Gate is one jelly slab
Owner (on the barred Crystal Gate of build zc): "not all bars like that; one straight piece, like jelly, going up and
coming down". crystalgate.js: the bars picture is gone. `cgSlab` draws ONE rounded slab of see-through ice-blue crystal
filling the tile (gradient light top-left to blue bottom-right, dark edge + light inner rim, gloss bands at the top,
three bubbles); icon = the same at 64 px. The drawNewBlock wrapper now draws it itself (gates.js `gateAmount` still
decides open / shut, plays the sound, who may pass): per tile a spring `cgSpring` { p, v } (stiffness 260, damping 13,
stepped once per frame) pulls it up (open, `CG_LIP` 10% left showing at the top) or down; it overshoots and wobbles,
stretching tall / thin while moving fast and squashing wide / flat on landing (from its bottom edge). Twinkles only
while shut. GAME_BUILD '2026-11-09 zd'.

## Build 2026-11-09 ze — Crystal Gate is a blue / green laser
Owner (on the jelly slab of build zd): "wrong, haha; it should just be like a laser, blue and green". crystalgate.js:
the slab and its spring are gone. Now: `cgEmitter` (a small dark-blue crystal emitter with a blue-to-green lens, at the
top of the tile; in a column of gates only the top one has it) and `cgBeam` (one straight beam down the tile's middle:
a green glow round it, a blue beam, a light core, blue / green light bands running down, a soft flicker); the bottom
gate of a column shows `cgHit` (a green / blue glow and sparks where it meets the floor) while shut. Opening
(gates.js `gateAmount`, eased) pulls the beam back up into the emitter; shutting shoots it back down. Icon = emitter +
full beam (64 px). Same gate rules, sound, Stove recipe and museum labels. GAME_BUILD '2026-11-09 ze'.

## Build 2026-11-09 zf — Crystal Gate is a one-tile hologram wall
Owner (on the laser of build ze): "it doesn't fit; just a hologram gate, one tile". crystalgate.js: emitter / beam
gone. `cgHolo` fills the tile with a see-through hologram panel in the Hologram Sign's colours (cyan at the top to green
at the bottom), a faint 4x4 grid, moving scan lines, a light line sweeping up (shared by the whole wall, by world y),
a soft flicker with an odd blink, a small pulsing diamond in the middle, and glowing edges only on sides that don't
touch another Crystal Gate (`cgAt`), so a row / column is one wall. Opening (gates.js `gateAmount`, eased) switches it
off like a screen: squeezed to the middle line (scaleY), a bright line flashes, then gone; shutting is the reverse.
Icon = the panel with all four edges. Same gate rules, sound, Stove recipe, museum labels. GAME_BUILD '2026-11-09 zf'.

## Build 2026-11-09 zg — Crystal Gate: Warp Pod base on top, hologram curtain down
Owner (on the hologram panel of build zf): "like the Item Warp Pod: its bottom part with the button, put that at the
top, a hologram coming down from it, the gate a bit bright; when you pass the gate goes up; blue and green".
crystalgate.js: `cgHousing` = vacuum.js `vacPic(VAC_ITEM_T)` rows 50-63 (the pod's base: plate, body, trim band,
button ring) turned upside down at the top of the tile (`CG_HOUSE` 14/64 of it, picture `cgHousePic`), its round button
lit green / blue in turn, a lit emitter slot along its underside. `cgCurtain` = a bright hologram curtain under it
(6/64 in from each side): blue at the top to green at the bottom over the WHOLE column (gradient from the column's top
tile to its bottom tile), a brighter middle, light streaks running down, scan lines, glowing sides, a bright glowing
bottom edge. Only the top gate of a column has the housing. Opening (gates.js `gateAmount`, eased) pulls the curtain up
into the housing; shutting lets it down again. Icon (`NEWART.crystal_gate`, 64 px) = housing + full curtain. Same gate
rules, sound, Stove recipe, museum labels. GAME_BUILD '2026-11-09 zg'.

## Build 2026-11-09 zh — Crystal Gate (crystals), Hologram Gate renamed, Plain Portal
Owner: "make one like that too, but crystals, the top the same; and make a portal, just plain: touch it and you go to
the destination, the same as the doors' wrench option".
- crystalgate.js: block 446 (id `crystal_gate`, the pod-housing hologram) is now named "Hologram Gate". NEW block 447
  `crystal_shard_gate` "Crystal Gate" (Epic, gate): the same housing (`cgHousing`), under it `csCurtain`: 4 faceted
  crystal shards across (blue / green in turn, `CRYSTALS` tones: lit left face, dark right face, edge lines, light
  ridge, facet lines), pointed tips of different lengths at the bottom of the column, sparkles running down. Opening,
  the shards SLIDE up into the housing (translated up, clipped under it). Stove: 1 Portcullis + 2 Blue + 2 Green
  Crystals = 1 (runs before the Hologram Gate recipe). breakDrop: itself. `cgAt(x, y, t)` takes the block type, so a
  column is per kind. Museum: `mevLabelText` gives both; ':L6' (once, after ':L5') takes off the old label text
  "Crystal Gate. STOVE: 1 Portcullis + 3 White Crystals.", adds a Display Box for the new Crystal Gate, re-labels; a
  fresh ':L5' pass adds all three and marks ':L6' too. Tested: 3 Portcullis + 2 Blue + 2 Green + 3 White -> 1 Crystal
  Gate + 1 Hologram Gate + 1 Portcullis left.
- NEW `www/js/blocks/plainportal.js` (after crystalgate.js): block 448 `plain_portal` "Plain Portal" (Rare,
  walk-through, art 'tex' + live vector drawing `ppDraw`: an upright oval, white glowing rim, pale-blue inside lighter
  in the middle, breathing glow, faint rings drifting in). In DOOR_IDS (door number, label, bubble, wrench EDIT DOOR =
  world + door ID). bounce.js `stepPortal` now checks `PORTAL_TS` (a Set: Portal 379 + Plain Portal 448), so walking
  into it goes at once, with the same `portalArmed` rule. Recipe Plain Portal = Portal + White Block (SPLICE +
  farming.json tree 420 s + splice). Tested: a Plain Portal set to door #1 (another Plain Portal) in the same world
  moved the player there; arriving didn't send him back.
- GAME_BUILD '2026-11-09 zh'.

## Build 2026-11-09 zi — the Crystal Gate is ONE crystal that drops
Owner (on the 4 shards of build zh): "just one crystal that drops". crystalgate.js `csCurtain`: one big faceted crystal
as wide as the curtain (6/64 in from each side): left half blue (`CRYSTALS.blue_crystal` C[3]), right half green
(green C[2]), lighter facet strips, dark edges, a bright ridge down the middle, two facet lines across, a pointed tip
(34% of the tile) at the bottom of the column, sparkles. Moving: lift = 1 - (1 - u)^2 of the free height (u = gates.js
`gateAmount`): it rises quickly and settles in the housing; shutting, it starts slowly and falls faster and faster
(drops). Icon the same. GAME_BUILD '2026-11-09 zi'.

## Build 2026-11-09 zj — Crystal Gate in the Blue Crystal Block's look, darker Plain Portal
Owner: "ugly; it should look like the blue Crystal Block, like that going down, one colour only; and change the
portal's colour, make it a bit dark".
- crystalgate.js `csCurtain`: the crystal is now the Blue Crystal Block's own picture (mooncrystals.js
  `mcFrame('blue', CS_FRAME)`, design 5 = long up-and-down facets, the same on every tile; only its inside 28 px, so a
  column runs on without seams) stretched over the curtain, cut to the crystal shape (pointed tip, 30% of the tile, at
  the bottom of the column), a dark-blue outline (`CRYSTALS.blue_crystal` C[0]), the Crystal Blocks' light band
  (`MC_SHINE_MS`) and two twinkles. Blue only (no green). Icon remade once the crystal sheet has loaded.
- plainportal.js: dark colours: deep indigo inside (violet in the middle, `#10082a` at the edge), a dim violet rim and
  purple glow, violet rings. Block fx / seed colours to match.
- GAME_BUILD '2026-11-09 zj'.

## Build 2026-11-09 zk — still Plain Portal, flat-bottomed Crystal Gate
Owner: "no animation on the portal; the crystal door: just a straight horizontal bottom, not the pointed one".
- plainportal.js: drawn with t = 0 every frame (`ppDraw(g, px, py, T, 0)`): no breathing glow, no moving rings.
- crystalgate.js `csCurtain`: no tip; the crystal is a plain rectangle down to the bottom of the tile (flat bottom,
  outlined). GAME_BUILD '2026-11-09 zk'.

## Build 2026-11-09 zl — Red Crystal Gate
Owner: "make a red one too". crystalgate.js: block 447 is now named "Blue Crystal Gate" (id crystal_shard_gate);
NEW block 449 `red_crystal_gate` "Red Crystal Gate" (Epic, gate): the same pod housing and flat-bottomed crystal, in
the Red Crystal Block's look (`csCurtain(..., col)` takes the colour: `CS_COLOUR` id -> 'blue' / 'red'; picture
`mcFrame(col, CS_FRAME)`, outline `CRYSTALS[col + '_crystal'].C[0]`). Stove: 1 Portcullis + 4 Red Crystals = 1 (after
the blue one, before the Hologram Gate). breakDrop: itself. Icons remade once the crystal sheets have loaded.
Museum ':L7' (once): the old label "Crystal Gate. STOVE: 1 Portcullis + 2 Blue + 2 Green Crystals." is taken off, a
Display Box for the Red Crystal Gate is added, labels written again (fresh ':L5' / ':L6' passes add it and mark ':L7').
NEXT FREE BLOCK: 450. GAME_BUILD '2026-11-09 zl'.

## Build 2026-11-09 zm — sounds for the new blocks, gate recipes in MOONEVENT
Owner: "change the crystal gate's sound, like ice; the roulette too when it spins, the dice and the Lucky Color Block,
and the hologram gate; add the crystal (gates) to the MOONEVENT recipes".
- NEW `www/js/gameplay/blocksfx.js` (after plainportal.js): synthesized Web Audio sounds (`Sfx.ctx()`, no files;
  Settings sound off = silent; `BSFX_VOL` 0.5). Gates: a `gateAmount` wrapper notes a move starting (shut -> opening)
  / ending (-> shut) for the gates in `BSFX_GATE` and mutes their portcullis sound (Sfx.play wrapper, flag
  `bsfxMutePortc`): Blue / Red Crystal Gate = `sfxIceOpen` (frosty hiss + rising glassy pings) / `sfxIceLand` (ice
  crack, thud, clinks); Hologram Gate = `sfxHoloOff` (falling filtered buzz) / `sfxHoloOn` (rising buzz + ping + hiss).
  Game blocks: gameblocks.js `gbState` calls `gbRollSfx(kind, s, i)` when a new roll starts (on every screen drawing
  it): dice = a wooden click at each face change (`gbFlickTimes`, the same timing as the picture) and a knock at the
  end; Lucky Color = a random-pitch blip per change and a 3-note chime; roulette = a whoosh, a click per pocket going by
  (cubic ease-out like the wheel, >= 28 ms apart), a bell when it stops. Tested: each one creates its oscillators /
  noise sources at the right moments, no errors.
- crystalgate.js ':L8' (once, after ':L4'): `mevAddRecipeSigns` puts 4 Hologram Signs (Blue Crystal Gate, Red Crystal
  Gate, Hologram Gate, Prism Crystal Block recipes, `MEV_GATE_RECIPES`) on free floor tiles (solid under them) of the
  row where most "(Stove" recipe signs stand, every other tile outwards from them (right, then left); without such a
  row, at the bottom of the museum box. Tested on a copy: 4 placed at +3, -3, +5, -5.
- GAME_BUILD '2026-11-09 zm'.

## Build 2026-11-09 zn — Crystal Gates sound like freezing
Owner: "the crystal sound is ugly; like something freezing / frozen". blocksfx.js `sfxFreeze(len, big)`: 26 / 46 tiny
band-passed noise crackles (2.6-7.8 kHz, 8-26 ms) spaced sqrt-wise so they get thicker towards the end (ice spreading),
a cold-wind noise swell (band-pass sweeping 1.8 -> 5.2 kHz), two slightly detuned sines rising 1.5 -> 2.9 kHz (cold
shimmer), then a clear "ting" (3520 + 5280 Hz) when frozen (+ a low crunch on the big one). Shutting (the crystal comes
down) = `sfxFreeze(0.55, true)`, lifting = `sfxFreeze(0.28, false)`. Rendered offline to check: builds up over 0.6 s,
the ting rings ~0.5 s. GAME_BUILD '2026-11-09 zn'.

## Build 2026-11-09 zo — freeze sound without tones
Owner: "take out the one with the tone, just the freeze". blocksfx.js `sfxFreeze`: the rising shimmer sines and the
"ting" are gone; only the spreading ice crackles, the cold-wind swell and (big one) the soft low crunch at the end.
GAME_BUILD '2026-11-09 zo'.

## Build 2026-11-09 zp — loading screen first, nothing else until the game has loaded
Owner: "bug on loading, before logging in: a pop-up shows, and the top-right UI and the hotkeys show; it should be only
the loading, then after loading the log in pop-up". Cause: the page's HTML (log in pop-up, .topr buttons, hotbar, touch
pads) shows while the ~130 scripts and the pictures load; landing.js only hides the buttons once it has run.
- index.html: `<body class="booting">` and a `#boot` loading screen first in the body (BALBTOPIA, a progress bar
  `#bootBar`, `#bootTxt`). css/style.css: `body.booting > *:not(#boot)` is visibility hidden (every pop-up, the HUD,
  the pads); `#boot` covers the screen (z-index 100000, #1c1033); `body.booted` fades it out (0.35 s).
- config.js: `bootTotal` counts the pictures + farming.json; `boot()` moves the bar; when the last one is in, `ready()`
  then `bootRelease()`: keeps the loading screen ("Logging in...") while a saved session logs you in by itself
  (`AUTH_RESTORING`, set by auth.js initOnline while it checks the session) or while you are being taken into the
  lobby (authBox hidden, start showing, news.js has hidden the PLAY box), at most 20 s; then removes `booting`.
- Tested in Chromium: fresh start = only the loading screen, then the log in / register pop-up with no HUD (landing);
  "Stay logged in" reload = loading screen, "Logging in...", then straight into the lobby with the HUD (the log in
  pop-up never flashes). GAME_BUILD '2026-11-09 zp'.

## Nov 10 2026

- Death Spikes under a block point DOWN (`blocks/spikeflip.js`, outermost drawNewBlock wrapper, loaded right before
  main.js): a solid tile right above and nothing solid right under = drawn upside down. Picture only; the whole tile
  still kills.
- Chat: see `globalchat.js` in the Files table. The NEWS scroll button sits in the top-right row between SHOP and the
  menu button (news.js; it was under the menu button).
- Chat SYSTEM is read only (owner, Nov 10 2026): with the SYSTEM mode or the SYSTEM tab picked, the box and Send are
  hidden (`chatReadOnly`, `.gform.ro`). /commands are typed in LOCAL mode.
- Swimming sinks slowly (physics.js `SWIM_SINK` 38 px/s, `SWIM_G` 150; a fall into water is slowed by `SWIM_DRAG`).
- `blocks/pwdoor.js`: block 450 Password Door (door; wrench = world, door ID, label, password, all with placeholders;
  click = only a password box; right = the normal door trip; saved as a hash in `pwdoors` / world `pw`, `show` k 'pw'),
  Screen Door redrawn to fill the tile, block 455 Steel Screen Door. Recipes: Door + Iron Bars, Screen Door + Steel Block.
- `blocks/blowers.js`: blocks 451-454 Air Blower Right / Left / Up / Down (own look since Nov 10 2026: teal wind
  machine, hazard band at the back, turning motor, horn-shaped mouth with louvers and gusts on the blowing side). In its row
  (right / left) or column (up / down), up to `BLOW_RANGE` 8 tiles until a solid block, it pushes YOUR player slowly
  but only while idle (no walk key, no jump). Recipes: Air Exhaust + the Arrow Block of that direction.
- NEXT FREE BLOCK: 456. None of these are in the Shop (that needs shop_prices in schema.sql); they come from splices.
- Password Door look (owner, Nov 10 2026): a purple MONSTER door (horns, toothy mouth) whose eyes look ahead / left /
  right and blink (`HD_DECO.password_door` frames 0-4, `PW_EYE_SEQ` via decoFrame). The wrench shows the password as
  typed (kept as `p` in `pwdoors`, world `pw`: [tile, { p, d, id }]; first-build hashes `h` still open) and has a
  Description (`d`, 160 letters) shown above the password box when you click the door.
- Water ends are rounded (gates.js `drawWaterTile`, `WATER_ROUND` 5 px of 32): the surface corner where there is no
  water beside it, and the bottom corner too when the water floats.
- `blocks/traps.js` (owner, Nov 10 2026): block 456 Needle Trap (needles up 3 s = deadly, down 3 s = safe; one shared
  clock `Date.now() % NEEDLE_CYCLE`; BLOCK[456].kill is a getter `needleUp`), 457 Saw Blade (spinning, always deadly),
  458 Caltrops (bobbing, always deadly). HD_DECO art with decoFrame frames; flipped under a block (spikeflip.js).
  Recipes: Death Spikes + Iron Bars / Steel Beam / Rock. NEXT FREE BLOCK: 459.
- `blocks/lasers.js` (owner, Nov 10 2026): blocks 459 / 460 Green / Red Laser Gate (green_laser_gate, red_laser_gate:
  steel posts left and right, FOUR beams across). On 3 s / off 3 s, timed per tile from when it was PLACED (`lzT`,
  world `lz`, `show` k 'lz'; earliest time heard wins; owner Nov 10 2026); switching
  on the beams come out of both posts and meet in the middle, off is the same backwards (HD_DECO frames via
  laserFrame(i): 0-7 on with running pulses, 8-15 part-way, 16 off). Touching the beams while fully on = die('laser').
  Recipes: Steel Beam + Green / Red Block. (Vertical versions removed by the owner: blocks 461-462 are unused.)
- `blocks/pushers.js` (owner, Nov 10 2026): blocks 463-466 Stone Pusher Left / Right / Up / Down (rounded stone square
  that slides one tile out: ease-in out in 0.65 s, back 3 s after the trigger, slowly in 1.5 s; shoves YOUR player,
  shoved into a wall = die('crushed')) and 467 Pressure Plate (triggers resting pushers within `PUSH_RANGE` 10 tiles;
  sent as `show` k 'pp'). Recipes: Rock + Arrow Block of that way; Pressure Plate = Rock + Wooden Platform.
  A stone that comes all the way out onto a plate presses it too (`pushLandCheck`, chains; each game works it out).
  While its stone is out a pusher's own tile is NOT solid (BLOCK.shut): only the stone collides.
  A plate sets its pushers off one after another (nearest first, `PUSH_STAGGER` 220 ms); the plate sinks / rises
  animated (`PLATE_FRAMES`); sounds made with Web Audio (`pushSound`: plate click, grind out, thud, grind back, thud).
  NEXT FREE BLOCK: 468.
- `items/autumnbeam.js` (owner, Nov 10 2026): the Autumn Scythe shoots the Nocturn's radiation beam in autumn colours
  (`RAD_AUTUMN` in reaperscythe.js NOCT_BEAMERS), and when a swing really hits a block the laser HOPS to up to 3 more
  touching tiles (8 directions) of the same block, straight on first (`autumnChain`), 130 ms apart; each hop = one
  punch via actions.js `hitBlockAt(x, y, i)` (the block-damage part of act(), split out for this). Other players'
  hops are drawn too (no damage). Each hop's beam is weaker (`AUTUMN_HOP_ST` 0.65, 0.42, 0.24: drawNoctBeam's `st`, thinner
  and fainter). Loaded right before main.js.
- `gameplay/fishjunk.js` (owner, Nov 10 2026): fishing also brings up the game's own Seaweed (106) and Starfish (415),
  a new Old Shoe (block 471, walk-through) and the wearable Holey Pants (fish.js `JUNK`). The Starfish got a new 64 px
  curved picture (`paintStarfish` -> NEWART 'starfish:f'). Blocks 468-470 are UNUSED (a first try clashed with the
  existing Seaweed / Starfish ids: never reuse an id that exists). NEXT FREE BLOCK: 472 (461-462, 468-470 unused).
- `ui/starterpack.js` (owner, Nov 10 2026): Shop tab PACKS, Starter Pack 2,000 gold = 5 different random items from
  `starterPool()` (recipe wearables Common / Uncommon + recipe weapons Common / Uncommon / Rare; no set pieces);
  needs 5 free slots; server row shop_prices 'starter_pack' 2000 in schema.sql (re-run it). Reveal pop-up after.
- `ui/shopstyle.js` (owner, Nov 10 2026): the Shop's right column shows GROUPS (AUTUMN, CHARACTER = wear / sets /
  tools / rides, WORLD = locks / world ("ITEMS") / music, PETS, PACKS, TOP UP) with a sub-tab row (`#shopSub`) for
  groups of more than one part; `shopTab` is still the part. Each card gets a painted background for its part
  (`shopBg`, pixel art made in code). Never name the game this one is inspired by in it.
- `wear/musicset.js` (owner, Nov 10 2026): the Guitar (leaf_blower) is Shop-only (MUSIC tab, 5,000; recipe removed from
  SPLICE / config.js / farming.json, seed retired, so never in the Starter Pack); Music Set (set_music, SETS 20,000:
  Music Tee (tees.js print 'note'), Rocker Jeans, Rocker Sneakers, Guitar in the Hand slot); Holey Pants = Pants-slot
  clothing (pattern 'holey' via a paintPixel wrapper); Octopus Beard (kraken_beard, Mustache slot, Rare, animated
  WEAR_ART + ANIM_N, mouth cut out), `KRAKEN_CHANCE` 1.2% of fished-up junk, Shrimp bait only. schema.sql rows leaf_blower / set_music.
- Music Set (musicset.js) also gives Piano, Drum Set and Boombox (`extra`), sold in the MUSIC tab; the Piano alone is
  no longer sold. Octopus Beard = the owner's own neon octopus pictures (assets/sea/kraken_beard.png, 4 frames lined up on the octopus's
  head; its head top pinned at the mouth top, KRAKEN_AT / KRAKEN_AY; KRAKEN_MS 230 per frame).
- `gameplay/drums.js` (owner, Nov 10 2026): the Drum Set (361) plays like the Boombox (punch: ANIM_OFF = playing): a
  Web Audio rock beat (`Drums`, DRUM_BPM 112, heard within DRUM_HEAR 12 tiles) and it moves on the beat (jump, hit
  flashes, cymbal, sticks, notes).
- `gameplay/sea.js` (owner, Nov 10 2026, his picture sheet): blocks 472 Shipwreck (5 tiles wide), 473 Torn Ship Flag,
  474-477 Orange / Pink / Teal / Purple Coral: walk-through, from fishing only (corals in JUNK; Shipwreck / Flag Shrimp bait
  only, SHIPWRECK_CHANCE 3% / SHIP_FLAG_CHANCE 6% of junk). Pictures in assets/sea/ cut by art-source/sea/sea_cut.py; the Shipwreck / Flag are
  drawn after all blocks (drawMannequins wrapper). NEXT FREE BLOCK: 478.
- `gameplay/goldsea.js` (owner, Nov 10 2026): what a bait brings up when it isn't a fish (`FISH_DROPS`, weights per
  bait: worm = rubbish, snail = seaweed / starfish / corals, shrimp = sea things + rarely Flag / Shipwreck, very rarely
  Octopus Beard, golden_shrimp = + Golden Shipwreck / Golden Octopus Beard); the old rollFish wrappers in sea.js /
  musicset.js are gone (one place now). Golden Shrimp bait (Epic, `GOLD_BAIT_CHANCE` 5% of full Bait Baskets via a
  baitIn wrapper, best fish odds in BAIT_INFO). Golden Octopus Beard (Legendary, gold frames + stroke via `goldify`,
  shine fading in / out, 12 cached frames). Golden Shipwreck block 478 (gold + stroke, pulsing glow, rising glowing
  circles; drawSea wrapper). NEXT FREE BLOCK: 479.
- `wear/pirate.js` (owner, Nov 10 2026, his picture): Pirate Hat (Hat slot, hideHair) and Pirate Beard (Mustache slot),
  cut by art-source/sea/pirate_cut.py into assets/sea/; drawn at their measured place on the body frame (`PIRATE_AT`,
  WEAR_ART space = the 118 x 215 frame). From fishing with Shrimp / Golden Shrimp (FISH_DROPS, about 3.6% of the junk each).
- `gameplay/sea.js` ship shape (owner, Nov 10 2026): the Shipwreck and Golden Shipwreck collide on their picture itself
  (alpha > SHIP_ALPHA mask as column / row runs, `shipShape`; `shipCollide` in a collide wrapper, like moon.js
  rockCollide: land on its tops, bump its underside, stopped by its sides, step up lips <= SHIP_STEP px). Empty air in
  the picture doesn't collide. Punching any solid pixel of the picture (on a tile with no block of its own) punches the
  ship's tile (act wrapper); broken, it drops itself as a floating item. Water on its tiles is untouched.
- `wear/afro.js` (owner, Nov 10 2026, his picture): Afro (Hair slot, Rare, shop), cut by art-source/hair/afro_cut.py into
  assets/items/hair_afro.png (face cut out); a strip hairstyle at its measured place on the body frame. His picture is
  lined up on the eyes (game idle eye whites vs his picture's: 4.4 picture px per frame px), at full size, the face
  (and the game's own eyes) cut out; gaps between the hair and the game head by the ear / down to the jaw are filled with
  the nearest hair. Hair-on-head matches his picture; the game body is just smaller than his picture's.
  The Pirate Hat (Hat) and Pirate Beard (Mustache) stay separate items.
- `events/moonevent.js` (owner, Nov 10 2026): while the moon event is open EVERY world shows the Moon's space backdrop,
  over any weather machine that is on (currentWeather wrapper; weatherNow kept 'moon' so no rain / snow / sand or rain
  sound, flashT kept so no flash); after it closes each world's machine / backdrop shows again.
- Rainbow Afro (owner, Nov 10 2026, `wear/afro.js`, Epic): the Afro recoloured in rainbow arcs round the face
  (art-source/hair/afro_rainbow.py). Shop: afro_hair 8,000 and rainbow_afro 15,000 (shop.js, schema.sql rows + keep list).

## Nov 11 2026

- `blocks/ice.js`: block 479 Slide Ice (`slide_ice`, solid, Ice + Water Bucket). (Build c, owner: "it stopped before
  speeding up; a light walk stays slow, only holding makes it faster, with a limit, unless a bounce hits you".) Holding
  a direction speeds you up STEADILY (`ICE_ACCEL` 230 px/s², linear, no per-tile steps / pull) up to `ICE_MAX_K` 2.8 x
  walking speed (448 px/s); let go = you keep the speed (`ICE_COAST` 0.93/s), no pull; faster than the limit only from a
  fling (bounce blocks): then it just coasts. Tested: a 0.25 s tap = 57 px/s and stays; holding 0 -> 448 in ~2 s.
  The other way brakes (`ICE_BRAKE` 520 px/s²); a jump off it keeps the speed (`ICE_AIR`). A step wrapper: works out physics.js's
  own walk speed and moves you by the difference. No particles (owner). Look (owner): the Blue Crystal Block's 12
  pictures recoloured paler / icier (`ICE_RECOLOR`, `iceFrame`), dark patches lightened, a snow cap on top when open.
  The old Ice (72) is unchanged.
- `blocks/bouncedir.js`: ONE block 480 Super Bounce Block (`super_bounce`, Bounce Block + Spring; owner: "no arrows, one
  block, up / down / left / right, strong"): orange quilted rubber cushion in a steel frame. Top: thrown ~7 tiles up
  (`SB_UP_H`, more holding jump); a side: flung away STRAIGHT ~5 tiles (`SB_SIDE` 760, kbT `SB_KB`, no hop, no gravity
  while `sbFlatT`: fallGravity wrapper); bottom (head): slammed down; up / down zero your sideways speed
  (`SB_DOWN`). Blocks 481-483 (the first try's Bounce Left / Up / Down) are the same block and turned into 480 on load:
  NEVER reuse 481-483.
- `blocks/machines.js` (FACTORY MACHINES, the Air Blower's teal look): 484 Factory Gate (solid shutter, opens on a
  signal for `GATE_OPEN_MS`, never shuts on you: BLOCK.shut), 485 Spin Trigger (walk-through turnstile: walk in = signal
  + spin, every pass), 486 Factory Button (walk-through floor button), 487 Steam Pipe (SOLID teal steel block like the Cutter: diamond tread plate, hazard stripes on closed sides, vent grilles, steel collars at the edges, a gauge in a bend; bends are a superellipse `PIPE_BEND_P` swelling into the open corner, the hose inside it in a channel under steel
  clamps, casings of joined pipes merge; the hose joins pipes / machines round it: straight, bent corners, T, cross hub, end cap; signals run along it tile by tile,
  `PIPE_STEP_MS` 110, glowing + steam puffs), 488 Factory Cutter (solid; on a signal a saw blade shoots into the tile
  above or below (`cutterSide`): ripe tree = harvested, cuttable block = broken, `cutterMayCut`), 489 Generator (solid;
  with fuel a signal every `GEN_EVERY` 3 s on the shared Date.now clock; flywheel, gauge, lamp, exhaust), 490 Fuel Can
  (walk-through; hold + click a Generator = +10 min, `FUEL_MAX` 24 h; wrench the Generator = fuel left). Sources
  (trigger, button, generator) send `machFire` breadth first through pipes; gates / cutters next to a reached pipe (or
  the source) get it. Online: presses are `show` k 'mx'; fuel `show` k 'gf' (ms left); world `gen` [[tile, until]].
  Only ONE game cuts: the presser's, or for Generators `genActor()` (world owner if here, else first name A-Z); it
  needs canEdit there. Recipes: Portcullis + Steel Block, Electric Fan + Steel Beam, Pressure Plate + Steel Block,
  Air Exhaust + Steel Beam, Saw Blade + Steel Block, Air Exhaust + Steel Block, Barrel + Lava (farming.json + SPLICE).
- Pressure (owner): a signal runs through at most `PIPE_RANGE` 8 Steam Pipes in a row; block 491 Pressure Booster
  (`pressure_booster`, solid, Electric Fan + Steam Pipe) on the line refills it: its 4-blade rotor turns ONE turn per
  signal the way it goes (`boostAngle`: right / down clockwise, left / up anticlockwise) and a red siren light sweeps.
- Factory Cutter blade kills: touching the blade disc while it is out (`cutterHitsYou`) = die('saw').
- `blocks/vacuumhose.js` (renamed the same day): BACKGROUND 86 Suction Intake (`suction_intake`, Suction Hose + Electric
  Fan: hose with a round intake, the only one that sucks) and BACKGROUND 87 Suction Hose (`suction_hose`, Steam Pipe +
  Air Exhaust: plain hose, only carries; NEXT FREE BG: 88). Drops on an intake run along the hoses (`vhPathFrom`,
  `vhRuns`, smoke) into block 492 FACTORY CORE (`factory_core`, Steam Pipe + Retro TV; was "Vacuum Monitor"): the
  heart of the factory. It holds the FUEL (machines.js `coreFuel` / `fuelCore` / `coreLeft`, `show` k 'cf', world
  `cfuel`; fuel slot in its window, or click it / a Generator beside it holding a Fuel Can). Generators only run right
  next to a Core with fuel (`genLeft` = best Core touching it); intakes only suck into a Core with fuel. Storage
  `VMON_SLOTS` 5 kinds (full = nothing new), screen shows power bar / slots / NO FUEL. Wrench = `openCore`: styled
  panel (header, POWER CRT with fuel bar + +1 / +5 / FILL, STORAGE: a box per slot with only the item, name + count + Claim under it; builders only).
  Hoses lie OVER background walls: a hose tile shows the wall most of its neighbours have behind it (`vhUnder`,
  `vhOver`, any wall incl. the Factory Wall).
  Can't be broken while holding items. WALK-THROUGH (owner). Its screen always looks busy: power bar, slots, lines of
  text being typed and scrolling, blinking lights (dimmer without fuel; no NO FUEL). One game sucks (vacBossMe /
  genActor): `show` k 'vh'; world `vmon`.
- Block 493 Lift Gate (`lift_gate`, Factory Gate + Steel Beam, machines.js): a whole plain teal steel block (the machines' colour), MUSTARD corner plates (no red), the bottom
  two rounded a little with a screw each, a
  yellow valve wheel on its side; NO timer: every signal flips it (`liftToggle`: lifts open / comes down shut, `LIFT_MS`, the wheel
  turns with it); coming down on you CRUSHES you (`liftCrushesYou`, die(crushed)); open ones saved as world `lift`.
- Air Blowers in the factory (owner): a blower touching a Steam Pipe or machine (`blowerLinked`) starts OFF and every
  signal flips it on / off (`blowSwitched`, world `blow`; blowers.js `blowerActive` in its push + drawing); a lone
  blower blows all the time as before. Steam Pipes join blowers in their picture.
- The wrench mark (signs.js, wrenchBlock) now shows over the Generator and the Factory Core too.
- `blocks/factoryplate.js`: block 494 Factory Plate (`factory_plate`, solid, Lift Gate + Steel Block) and BACKGROUND 88
  Factory Wall (`factory_wall`, Factory Plate + Rock Background; NEXT FREE BG: 89). Plate (owner: like the Cutter, changed):
  riveted teal panel, hazard stripes top and bottom, a steel vent plate with slots and bolts in the middle. Wall: a
  darker plain teal panel with a screw in each corner. One picture each (no joining).
- `ui/factorypack.js`: Shop SETS `set_factory` FACTORY PACK, 25,000 gold (price picked by Claude; schema.sql shop_prices
  row + keep list: RE-RUN schema.sql), via concert.js itemSet: 1 Spin Trigger, 1 Factory Button, 10 Steam Pipes, 1 Pressure
  Booster, 2 Factory Gates, 2 Lift Gates, 5 Factory Cutters, 1 Air Blower Right, 1 Factory Core, 10 each Suction Intake /
  Suction Hose / Factory Wall, 10 Factory Plates (Generator + Fuel Can stay recipe-only). Poster (`factoryPoster`, LANDSCAPE 384 x 192 (owner: a shorter pop-up), shown by a shopPic wrapper; square middle crop for SHOP_ICON;
  its SHOP_ICON; `fposter` class = shown big on the card / pop-up): a factory of the machines' pictures, blurred and
  darkened, FACTORY PACK on a hazard band on the left, on the right the character (tan) from the waist up with the /omg
  face and arms up (`posterCharacter`), blurred / faded from the bottom up.
- NEXT FREE BLOCK: 495 (blocks go up to 509, see worlds.js fgBytes).
- Pirate Beard (owner, Nov 11 2026: "raise it, the mouth in the middle of the beard"):
  `art-source/sea/pirate_beard_fix.py` cleans the first cut (ear line, skin, tank-top grey, the head's outline strokes;
  the original is kept as `pirate_beard_cut1.png`) and cuts a mouth opening under the mustache's parting; pirate.js
  places that opening (`BEARD_MOUTH`) on the idle frame's mouth (`BODY_MOUTH` 75.5, 95), same size (`BEARD_K` 0.5).
- Factory changes (owner, Nov 11 2026, build b):
  - Fuel: `FUEL_MS` = `FUEL_MAX` = 3 min. One Fuel Can fills a Factory Core to full (only when it has under 2:55 left);
    the Core window has one REFILL (1 Can) button; gauges are scaled to FUEL_MAX; old saves are cut to 3 min on load.
    `fmtFuel` shows m:ss under 10 min.
  - Spin Trigger / Factory Button: `SPIN_GAP` 2000 ms between firings. They join ONLY the tile right under them
    (`MACH_DOWN_ONLY`, `machLink(a, b)`): the signal goes down only, pipes / blowers / booster collars join them only from below.
  - Factory Cutter: no block bits / sparks where it cuts, only smoke (`cutterQuiet`, `cutQuietAt` kept `CUT_QUIET_MS`
    2.5 s so the other players' net.js applyTiles skips its burst too; wraps `burst` and `toolSparkles`).
  - Suction Intake: a drop floats `VH_MIN_AGE` 1.1 s, then for `VH_SUCK_MS` 700 it lifts, swirls and SHRINKS into the
    hole (vhRun gets the drop's position; online `vh` sends uids, the others look the positions up), then runs the hose.
  - Lift Gate shutting: rattles `LIFT_SHAKE_MS` 480 (`liftShake`, synth 'rattle'), then drops in `LIFT_DROP_MS` 130
    (gravity ease), slam = lift_gate.mp3 timed so its hit (`LIFT_SLAM_AT` 270 ms in) lands on impact, smoke + small screen
    shake nearby. Opening is unchanged (LIFT_MS ease, clank).
  - Owner's sounds (sound.js NAMES, cut with ffmpeg, originals art-source/sfx/*-original.mp3): steam_hiss.mp3 = every
    'hiss' (pipes, at most one per 600 ms; suction), lift_gate.mp3 = Lift Gate slam, factory_gate.mp3 = Factory Gate
    opening (the first sound only, 0.27-2.9 s of the owner's 34 s file). machSound plays them through Sfx.play with distance volume.
- Build c (owner, Nov 11 2026): the Factory Pack is in the Shop's PACKS tab (factorypack.js sets its SHOP cat to
  'packs'); its pop-up is landscape (`#dlg:has(.sdet .fposter)` 640 px wide: poster left, text right; stacks under
  460 px). The Factory Core window is landscape too (`#dlg:has(.fcore)` 720 px: header across, POWER | STORAGE side by
  side; stacks under 520 px). No wrench mark over the Generator any more (wrenching it still says the fuel).
- Build d (owner, Nov 11 2026): Factory Pack pop-up = wide (620 px) with the poster ON TOP across it (height capped
  `min(300px, 30vh)` so phones in landscape still show Buy) and the text under it. The Moon's Asteroid / Laser Gun box
  (#astHud) moved to the top RIGHT under the gold / SHOP / menu buttons (`top: 10px + 46px * --btnz`), off the chat bar.
  The chat (.gchat) is wider: min(460px, 62vw), landscape phones min(400px, 56vw).
  Storage note (asked by the owner): SYSTEM lines are only in the game's memory (chatSys -> chatAdd), never sent or
  saved. LOCAL chat = send_chat (realtime broadcast + a row in chat_sent, rows older than 1 min deleted). SHOUT =
  global_chat table, the newest 200 kept (send_broadcast deletes older). FRIEND = lobby 'dm' broadcast, not a table.
- Build e (owner, Nov 11 2026), `ui/hudcard.js` (loaded right before main.js): a profile card (top left since build f): your
  HEAD only (charPortrait with only the head slots `PCARD_SLOTS` worn, cut at the neck `PCARD_NECK` 15.5 world px over
  the box bottom, squared round the head; redrawn only when skin / head items change, `pcardKey`), "Lv N" right of it
  and the gold under it (#gold is MOVED into the card, so its ids / coin pop still work). Gold shows short:
  `goldShort` (ui.js) = under 1,000 as is, else 1 decimal rounded down + k / M / B / T (122,862 -> 122.8k), used by every
  #goldN writer (ui.js, quests.js, liven.js, levels.js). (The chat bar over the hotbar of build e was replaced in build g, below.) #astHud top offset is now 52px * --btnz (the card is 42 px tall).
- Build f (owner, Nov 11 2026): the profile card is at the TOP LEFT (in #wrap, own position, zoomed by --btnz, hidden
  on the landing screen), not in .topr; the Balb Coins (#bcBox, moved in) sit beside "Lv N", the gold under them.
  .topr now holds SHOP, News and the menu only; #astHud back to top 46px * --btnz under them.
- Build g (owner, Nov 11 2026): no chat bar any more (not over the hotbar either). hudcard.js puts `#chatBtn` on the
  LEFT edge, middle of the screen height (a tab with 3 dots in a column, red unread number from globalchat.js gUnread,
  lit while open); a click opens / closes the chat panel, which FLOATS beside it, vertically centred, z-index 60 over
  every window (Shop, pop-ups), `CHAT_FLOAT_W` 35% of the screen width (at least 270 px), list height min(150px, 30vh).
  Closed, .gchat is hidden entirely (.gtick never shows). Enter still opens it (social.js openChat -> chatOpen).
- Build h (owner, Nov 11 2026): the chat moved to the RIGHT: `#chatBtn` is a tab on the right edge (middle of the
  height); open, the chat is a FULL-HEIGHT drawer along the right edge, `--chatW` = max(CHAT_MIN_W 250px, CHAT_FLOAT_W
  26vw), z-index 60 over everything, and the tab slides with it, stuck to the drawer's left side (`#chatBtn.on`). The
  list fills the height (flex). (Build g's left-side 35vw floating panel is replaced.)
- Build i (owner, Nov 11 2026), `ui/titlescreen.js` (after hudcard.js, right before main.js): a TITLE SCREEN before
  the log in pop-up. Each time the landing screen comes up (after the boot screen): the world fades in from black
  (`TITLE_FADE_MS` 1400, `.tfade`) while the camera glides down from the map's top (`TITLE_PAN_MS` 2600, render
  wrapper lifts cam.y for drawing only and puts it back), then the owner's LOGO (assets/icon/logo.webp, 900 px,
  transparent; original art-source/logo/balbtopia_logo_original.png) and a COLUMN of buttons come in
  (`body.titlemenu`, the pop-up hidden): PLAY (shows the log in / register pop-up, which now has a "◀ Back" to the
  title and the logo as its heading, padding 30 px top / 26 px bottom; a remembered account presses #play at once), OPTIONS (Settings in a dialog
  without the Account row; the choice is put back over the save after log in: applyPlayer wrapper), EXIT (Capacitor
  App.exitApp, browser window.close + toast). No character drawn behind the landing screen (drawCharacter skipped
  inside render while body.landing). Note: titleSync runs from a MutationObserver on body's class: only touch
  classList when something changes (remove() rewrites the attribute even when unchanged = endless loop).
- Build j (owner, Nov 11 2026): log in pop-up keeps the logo heading, padded (44 px top, 28 px bottom; the Back button
  sits in the top padding). Landing BACKGROUND MUSIC (titlescreen.js `tmus*`): a soft piano loop synthesised with Web
  Audio (no file): 8 bars C-G-Am-Em-F-C-F-G at `TMUS_BPM` 76, rolling left hand + bass + a tune, small convolver
  room, master `TMUS_VOL` 0.16, fades in / out (`TMUS_FADE` 1.2 s); plays only while body.landing and Sound is on;
  starts after the first tap / key (browser rule). Chat tab sync (hudcard.js): the tab's `.on` is set at once by a
  gShow wrapper (the 120 ms timer made it lag); opening, the drawer slides in from translateX(100%) and the tab's
  `right` transitions to --chatW with the same `CHAT_SLIDE` .22s / `CHAT_EASE`; closing, both go at once.
- GAME_BUILD '2026-11-11 j'.
- Build k (owner, Nov 11 2026):
  - LANDING LINKS (`ui/landinglinks.js`, after titlescreen.js): round buttons at the bottom right of the landing / title
    screen (inside #start): MUSIC on / off for the landing piano (localStorage `balbtopia.titleMusic`, '0' = off;
    titlescreen.js tmusSchedule asks `landMusicOn()`; the game's Sound setting is untouched), then Facebook, YouTube,
    Discord: `SOCIAL_LINKS` (EMPTY until the owner gives the links: an empty one toasts "coming soon").
  - BACKGROUND TAB (`core/bgtick.js` before main.js + `core/keepalive-worker.js`): while `document.hidden` a Worker
    timer (not slowed by the browser; a file because the CSP only allows 'self') runs `bgTick` every BG_TICK_MS 250:
    moves `now`, steps physics, `Net.tick` (position heartbeat, so others don't drop you after 8 s), `Net.helloDue()`
    (net.js startHello: the world_hello beat even when setInterval is slowed) and `afkCheck`. Skipped while the rAF loop
    is still alive (`last` < 400 ms ago). net.js createClient: `realtime: { worker: true, workerUrl:
    'js/core/keepalive-worker.js' }` so the socket heartbeat / presence survive a hidden tab. The only way out while
    tabbed is the AFK logout (afk.js, 15 min). Android pauses the app itself in the background (not covered).
  - `blocks/blocks64i.js` (before hudcard.js), blocks 495-507: 495 FUEL TANK (walk-through, Barrel + Glass Pane, Rare):
    24 h like the ATM / Bait Basket (its time in atm.js `atms`; atm.js atmList keeps Fuel Tanks; `atmPlaced` on place
    via an act wrapper; bubble via a `timedUnderPlayer` wrapper); full = click within reach -> `FUEL_TANK_OIL` 3-5
    CRUDE OIL drops (`crude_oil`, kind 'material', icon a glossy black drop); empty = punch, breaks like any splice.
    496 JAR (`glass_jar`, walk-through = no collision, Glass Pane + Rock). 497 FUEL JAR (`fuel_jar`, walk-through,
    shimmers, no seed): STOVE recipe (stoveCook wrapper, outermost): `FUEL_JAR_OIL` 15 Crude Oil + 1 Jar = 1 Fuel Jar
    (several at once). (Fuel Jar is not wired into the Factory Core yet; the Core still takes Fuel Cans.)
    498-501 RICH TREES, Rare (`RICH_TREES`): Gold Vein (Granite Block + Yellow Block) 72 h, Pot of Gold (Flower Pot +
    Honeycomb Block) 80 h, Lucky Cat (Dice Block + White Block) 88 h, Coin Fountain (Marble Block + Water Bucket, animated)
    96 h; treeTime / treeGold wrappers: a ripe one pays 1,500-3,600 gold; their blocks: coinDropChance 40%,
    goldDropAmount 20-80. 502-507: Oil Drum (Barrel + Black Block), Tire Stack (Black Block + Toy Block), Jam Jar (Jar +
    Blueberry), Honey Jar (Jar + Honeycomb Block), Firefly Jar (Jar + Torch, animated), Copper Block (Orange Block +
    Bricks). All recipes in SPLICE + farming.json (source balbtopia). NEXT FREE BLOCK: 508 (blocks go up to 509).
  - MUSIC PACK: concert.js STAGE_SET (id `set_stage`, price 20,000 and server row unchanged) renamed "Music Pack",
    gives 1 each Piano, Drum Set, Guitar (block), Karaoke Machine, Microphone Stand, Boombox + 10 Red Curtain, 10 Steel
    Stage Platform, 10 Steel Truss Post, 5 Stage, 2 Spotlight (the Disco Weather Machine is no longer in it). `ui/musicpack.js`
    (after factorypack.js): moved to PACKS, poster `musicPoster` (384 x 192, `.fposter` like the Factory Pack): curtains,
    truss platforms with the instruments on them, the stage with 3 slightly blurred characters (Music Set clothes, one
    with the Guitar, /omg, /love), spotlight beams, MUSIC PACK band.
- Build l (owner, Nov 11 2026):
  - Landing links at the TOP RIGHT, smaller (32 px buttons, 16 px icons).
  - Fuel Tank: hits 10 (hard to break); always animated (`paintFuelTank(a, full, f)`, 4 frames each, FUEL_TANK_MS 260):
    EMPTY = needle low and trembling, low oil window, dim red lamp, wisp from the cap; FULL (ready to click) = needle on
    F, green blinking lamp with a glow, oil brimming over the top in thick streaks, a drop growing / falling under the
    tap, a puddle, a gold glint sweeping the body.
  - Factory Cutter: no more one-hit breaks: each cut = `CUT_HITS` 2 punches (a normal punch + 1, machines.js), so hard
    blocks need several signals. Ripe tree fruits no longer bob (farming.js drawTrees).
  - HARVESTER FUEL, NEW `items/harvfuel.js` (after blocks64i.js): the Harvester only harvests with fuel (`harvFuel` ms,
    saved as player `hf`); it burns only while driving. Fill: ride it, hold a Fuel Can (`HARV_CAN_MS` 3 min) or a Fuel
    Jar (`HARV_JAR_MS` 15 min) and click (not on a Generator / Core); max `HARV_FUEL_MAX` 15 min. Gauge #harvFuel at
    the top middle while riding; empty = toast when a ripe tree is under the reel. (So the Fuel Jar has a use now.)
- Build m (owner, Nov 11 2026): Fuel Tank has a BULB LIGHT at the top middle (on a steel socket, replaces the filler
  cap): RED blinking while it fills, GREEN blinking with a glow once it is ready to click (paintFuelTank, last layer).
- Build n (owner, Nov 11 2026): Fuel Tank: the yellow / black hazard band moved lower (y 23-28, black edges; the oil
  window starts under it); the bulb light is bigger, on top (socket at y 12) and really BLINKS (on = bright with a
  glow ring, off = dark glass, every other frame), red while filling, green when ready.
- Build o (owner, Nov 11 2026): the Fuel Tank's blinking bulb sits RIGHT ABOVE the yellow / black band (BY 16, its
  socket on the band at y 20), not at the very top.
- Build p (owner, Nov 11 2026): the Fuel Tank's bulb a little smaller (radius 3.3 + 1 px rim, BY 17, glow ring 5.6 px).
- Build q (owner, Nov 11 2026): WALL SIGNS, NEW `blocks/wallsigns.js` (after harvfuel.js): BACKGROUNDS 89-93 (blocks
  only go up to 509 and 508-509 are the last two): Wooden Wall Sign (Sign + Wooden Background), Steel Wall Sign (Sign +
  Pressure Plate), Stone Wall Sign (Sign + Stone Wall, chipped edges), Golden Wall Sign (Danger Sign + Yellow Block),
  Octagon Wall Sign (Pointy Sign + Blue Block: wide octagon, navy, soft blue stroke, white line). The same sign side by
  side in a row JOINS into one plate (`wsRun`, up to WS_MAX 40 tiles; only the outer ends get the end shape). Each plate:
  outline, a lit / shaded band, a STROKE line in a medium-bright colour, the body (wood seams + grain, brushed steel,
  stone speckles, gold shine band). The "writing": one continuous 2 px engraved line across the whole plate, straight
  near the ends and winding (sine, smooth envelope) only round the middle of the WHOLE plate, so joined plates share one
  line. Pictures per (sign, run length, place) cached in `WS_PICS`; bgImage wrapper (uses the tile index). NEXT FREE BG: 94.
- Build r (owner, Nov 11 2026, with his two pictures: "it looks like this, change it a little"): wall signs redrawn in
  chunky 16 x 16 cells a tile (2 px each), the plate fills cells 1-14: corners cut in steps (`shape`: octagon = cut
  corners (wood, gold), oval = rounder steps (Octagon Wall Sign), square, chipped (stone)), a DARK OUTLINE (`ol`), a
  coloured STROKE ring inside it (`trim`, lit along the top; the cream Octagon sign has none, only its rust edge), grain
  lines in the body, and the WRITING = two rows of little 3 x 3 pixel "snake" letters (`WS_GLYPHS`, each one joined
  stroke that turns) with a soft shadow, 1 cell apart, centred on the WHOLE plate (`wsWriting(w, n)`), so joined signs
  carry one row of letters across. (Build q's single winding line is gone.) This supersedes the art notes of build q.
- Build s (owner, Nov 11 2026: "take out the three in the middle; the yellow border white, the brown one blue, the
  bottom one's writing red; it must work like a sign with the wrench"): wallsigns.js now has only TWO wall signs and
  they are BLOCKS (walk-through, `sign: true` = wrench to write, stand on it to read, like the Sign): 508 Wooden Wall
  Sign (Sign + Wooden Background; WHITE stroke ring) and 509 Octagon Wall Sign (Pointy Sign + Blue Block; BLUE edge, RED
  letters). Joining reads `fg` (`wsRun`), drawn by a drawNewBlock wrapper. Steel / Stone / Golden Wall Signs removed
  (items, recipes, farming.json). Backgrounds 89-93 (builds q-r) are left unused: NEXT FREE BG stays 94.
  BLOCK NUMBERS ARE NOW ALL USED (509 is the last one; worlds.js fgBytes / fgx limit). A new block needs a wider fg save
  format first.
- GAME_BUILD '2026-11-11 s'.
- Build t (owner, Nov 11 2026, with a video):
  - Chat: the MODE menu (`#gModes`) opens UPWARD (`bottom: calc(100% + 4px)`); the box is at the bottom of the screen,
    opening down it went off-screen.
  - Autumn Scythe laser hops = ONE CLICK on the tile (autumnbeam.js `autumnClick`): `useATM` first (full ATM / Bait
    Basket / Fuel Tank pays out, its own startPunch muted so no second beam), else `hitBlockAt`. Clicking a full ATM
    with it (pay-out, `atms` changed) also starts the hops. Before: hops on ATMs only cracked them.
  - Slide Ice + bounces (owner: "it stops at the end of the push; it should keep getting faster, even bouncing"):
    ice.js: a knockback that starts on / just over Slide Ice (`iceBelow`, `iceKb`) no longer fades (physics.js x0.02/s),
    it coasts (`ICE_COAST`) and carries on as `iceAir`. bouncedir.js: sliding on ice (`iceSliding`), a SIDE bounce
    (Super Bounce or Bounce Block, seen through a `bounceHit` wrapper) that turns you round throws you back at your
    incoming speed + `SB_ICE_ADD` 120, at most `SB_ICE_MAX` 1800 px/s (15 px per 1/120 s step). Tested between two
    Super Bounce Blocks 19 tiles apart: 760, 880, 1000 ... 1800. Holding the key against the slide still brakes.
  - Background play (owner: "alt-tabbed / on Facebook the game stops and the player vanishes; only gone after the
    15 min AFK"): bgtick.js no longer waits for `document.hidden`: Chrome can stop / crawl rAF (~1 frame a second)
    while visibilityState stays 'visible' (tested: background tab, rAF 1 / s, hidden false, bgTick did nothing). It now
    ticks whenever no frame came for `BG_STALL_MS` 150, its clock running from its own last tick. Also holds a Web Lock
    (`balbtopia-keepalive`) so Chrome's tab freezing (Energy / Memory Saver) leaves the page alone (best effort).
- GAME_BUILD '2026-11-11 t'.
- Build u (owner, Nov 11 2026):
  - Password Door (pwdoor.js): clicking it shows ONE box, plain text (a wrapping textarea, Enter = try; was
    type=password); no description block above it: the door's hint `d` is the box's PLACEHOLDER. Wrench: the
    Description textarea is now "Placeholder", an input of `PW_HINT_MAX` 100 letters (old longer ones are cut when shown).
  - Red / Blue Lock days away (NEW `world/alockaway.js`, before bgtick.js): the game asks the server
    (`alock_days_away(names)`, schema.sql: days since the owner's last hello `world_here.at` or last save
    `players.updated_at`, via `days_away`) for the owners of this world's locks (`alockSeen`, again after 10 min); online now
    = 0. A tag "Nd" over other players' locks (drawSetupBadges wrapper; green from 1000), a line in the lock window
    (`.alaway`), and the "Only X can break" toast says it (`alockAwayNote`, actions.js). From `ALOCK_AWAY_DAYS` 1000 the
    lock is abandoned: alockMine / alockAllows wrappers let anyone break it and build in its area. Server: alock_guard
    (now STABLE) doesn't keep an abandoned lock's tiles (`alock_abandoned`), lets it leave the `al` list, and keeps it
    unchanged (never re-owned) while it stays. RE-RUN schema.sql.
  - Suction hoses no longer show the natural cave / dirt background under them (`VH_NO_UNDER` in vhUnder: bg 1 and ids
    with cave / dirt); built walls still show.
  - (Build u's Hose Valve, background 94, was replaced in build v, below.)
- GAME_BUILD '2026-11-11 u'.
- Build v (owner, Nov 12 2026: "drop the new block; the hoses themselves, set with the wrench, automatic or not; the
  wrench icon on them"): `blocks/hosevalve.js` now works on the Suction Hose / Intake themselves (no new item; build u's
  background 94 tiles turn into plain hoses on load, NEVER reuse 94: NEXT FREE BG 95). `hoseCfg` tile -> { s: shut side
  0-3 / -1, a: auto }; only with 3+ joined sides (`hvJoined`, vhJoins) is a side shut (`hvShut`); nothing set = all open
  as before. AUTO ROTATE: the shut side moves on every `HV_AUTO_MS` 3 s on the Date.now clock (same in every game).
  Factory signals next to a hose with a shut side turn it on by one (machines.js -> `hvSignalled` / `hvTurn`). Shut =
  drawn with straight arms, valve housing + yellow wheel, hazard cap on the shut side (`hvPaint`). Wrench (builders): a
  hose tile with no block on it is a `wrenchBlock` (so the wrench icon shows), act wrapper opens `openHoseWin`: joined
  sides, Shut side buttons (All open / each side), Auto rotate checkbox (switching keeps the side shut now). `show` k
  'hv' { s, a }; world `hv` [[tile, side, auto]]. vhPathFrom checks `hvOpen` on hoses.
- GAME_BUILD '2026-11-11 v'.
- Build w (owner, Nov 12 2026: "the Steam Pipe too"): hosevalve.js also does STEAM PIPES. Wrench a pipe (wrenchBlock:
  every pipe tile, the wrench icon shows) = the same window (joined = pipes / machines it joins: MACH_NET, blowers,
  machLink); entry `p: true`. A shut side passes no signal: machines.js machFire's neighbour loop asks
  `pipeShutBlocks(i, j, side)` (sides now numbered in that loop). Auto rotate the same (3 s, Date.now). Signals do NOT
  turn pipes. Drawn by a drawNewBlock wrapper: pipeArt without the shut side + `pvOver` (hazard plate across the
  channel on that edge, yellow wheel in the middle). Saved in world `hv` as [tile, side, auto, 1]; `show` 'hv' with p.
  Tested: button over a T of pipes to two gates: shut right = only the lower gate, shut down = only the right, shut the
  input side = none.
- GAME_BUILD '2026-11-11 w'.
- Build x (owner, Nov 12 2026):
  - Only hoses / Steam Pipes with 3 or 4 joined sides are wrench blocks (icon + window): hosevalve.js hoseAt / pipeAtXY.
  - Backgrounds: NO pickaxe bonus any more (was: any pickaxe = 1 hit). Each background takes `bgHits(v)` (blocks.js:
    BGS[v].hits, default 2), in actions.js act and render.js's crack. Suction Hose / Intake `hits: 3`. Pickaxes still
    take hits off BLOCKS (wear.js hitsNeeded `bonus`), unchanged.
- GAME_BUILD '2026-11-11 x'.
- Build y (owner, Nov 12 2026: "auto rotate shouldn't turn by itself all the time; it turns ONCE when triggered"):
  hosevalve.js has no clock any more (HV_AUTO_MS gone; hvShut = the set side). Auto rotate ON = every factory signal
  turns it by one side; OFF = it never moves (signals or not). Hoses: a signal next to it (hvSignalled needs `a`).
  Steam Pipes: machines.js machFire marks the pipe event `turn` when the signal reaches an auto pipe valve (machTick
  'pipe' -> hvTurn, after the signal went through), and a signal STOPPED at its shut side still queues a 'valve' turn
  (`pvAuto`); once per signal (the `valves` set). Picking a side in the window keeps the Auto switch. Tested: T of
  pipes, shut right + auto: signals give D, R, none, D (turning each time); auto off: D, D.
- GAME_BUILD '2026-11-11 y'.
- Build z (owner, Nov 12 2026: "the way the pressure goes stays open, the one without pressure is switched in, the side
  it came from shuts"): an Auto rotate STEAM PIPE valve, after a signal goes through it, shuts the side the signal CAME
  IN BY (hosevalve.js hvTurn(i, from); machines.js pipe events carry `from`). A signal stopped at the shut side opens it
  (the next joined side shuts) so a valve never stays stuck. Hoses still just turn one side per signal. Tested (one
  source on the left of a T, auto, shut down first): R, blocked, D, blocked, D...
- GAME_BUILD '2026-11-11 z'.

## Nov 12 2026

- RED vs BLUE (NEW `events/rvb.js`, before hudcard.js; owner's two screenshots = the lobby and a base). Full notes at
  the top of the file. In short:
  - Shop PACKS `set_rvb` "Red vs Blue Pack", `RVB_GOLD` 20,000 (price picked by Claude; schema.sql shop_prices row +
    keep list: RE-RUN schema.sql). buy wrapper -> `openRvbBuy` (description + world name) -> `rvbCreate`: name A-Z0-9
    1-16, not LOBBY / RECIPES / MOON*, must not exist (Net.loadWorld / offline store), Wallet.buy, enterWorldNow,
    `buildRvbWorld()`, worldOwner = you (Gold Lock in the lobby), saveWorld. Poster `rvbPoster` (shopPic wrapper, fposter).
  - Template (absolute places, door (50, 53)): `RVB_LOBBY` 17 x 7 at (42, 47): Purple Neon walls, Iron Bars on top,
    centre room with the ARCADE MACHINE (298) = console (world `rvb.c`), Up Arrow Gate, Red / Blue Crystal Gate (GATE_OPEN)
    into the RED (Red Crystal Wall bg) / BLUE rooms (couches, Steel Stage Platform), Gold Lock. `RVB_BASES` red x 0-9,
    blue x 90-99, rows 51-53 (Checkpoint, Iron Bars exit). Arena bg Factory Wall; maze `rvbMaze`: runs of 1-6 Purple
    Neon on rows 52, 50, ... 4 (a jump is ~2.8 tiles), never touching, built as branching STAIRS from the floor (each run
    2-3 tiles beside a reachable run of the row below, left / right halves in turn, max 7 a row, +1 loose): tested on 6
    names, ~100% of standing spots reachable from both bases up to the top row.
  - Console (owner wrenches rvb.c; wrenchBlock wrapper): tabs PLAYERS (+ Red / + Blue) / RED / BLUE (Pull = brought to
    his team room, Remove), `RVB_MAX` 7, START (1+ each team) / STOP. Teams saved as world `rvb.red/blue`.
  - Phases (every game runs its own clock from the owner's 'st'; the owner re-sends every 3 s): wait 30 s (team players
    to the centre room) -> ready 10 s (to the bases, held inside: P.x clamped to `RVB_BASE_X`; Checkpoint set; Water Gun
    forced in hand; paint cleared) -> play 5 min (base bars GATE_OPEN; `rvbPaintMe`: every non-solid tile your body is in,
    outside lobby / bases, sent as 'pt' batches; HUD #rvbHud: red count, clock, blue count; team rings at feet) -> end 8 s
    (owner sends 'res'; result pop-up; back to team rooms; hand given back) -> idle.
  - Water Gun: shotHit wrapper: your water shot on an enemy = 'out' -> his game (shooter on the other team, within 14
    tiles, not spawn-protected) does die('water') (physics.js message) -> respawn at his base Checkpoint. Team-mates: splash.
  - net.js: world-channel event 'rvb' (`N.sendRvb`, listener -> `netRvb`); sender looked up in Net.remotes; 'st', 'pull',
    'res' only from the world owner; 'pt' only for the sender's own team colour.
- GAME_BUILD '2026-11-12 a'.
- Build b: the pack's Buy did nothing: the Shop's Buy button is a dialog() button, which calls closeDialog() after its
  run returns, so the name pop-up opened by buy() was shut at once. rvb.js's buy wrapper now opens it with
  setTimeout(0). (Any buy() wrapper that opens its own dialog must do the same.)
- GAME_BUILD '2026-11-12 b'.
- Build c (owner: "unlimited jumps there, with or without wings, like the Moon in the Astronaut Set, nothing to wear"):
  in an RvB world (rvbOn) everyone gets the Moon space jump: gravK -> MOON_G and maxFallNow -> MOON_MAX_FALL wrappers
  (net.js's guess for others uses them too), and a step wrapper keeps P.airJ >= 1 (every press jumps again) and
  slows the jump kick by MOON_JUMP, like moon.js does for the suit. Tested: 5 presses = 7 tiles up.
- GAME_BUILD '2026-11-12 c'.
- Build d (owner's picture): RVB_LOBBY row 4 = 'NccckBPPPPPBkcccN': Iron Bars (shut: owner / builders pass) on both
  sides of the door room, between it and the team rooms; the Gold Lock moved to row 1 col 6 (the centre room's top left
  corner). Only new Red vs Blue worlds get it (the template is laid once, when bought).
- GAME_BUILD '2026-11-12 d'.
- Build e (owner, Nov 12 2026):
  - "The Red vs Blue block disappears; make it another block, broken it floats like a Vending Machine": the console
    is now its own block, the Red vs Blue Console (block 461, id `rvb_console`, `RVB_CON_T`; 461 was one of the unused
    numbers 461-462 / 468-470; still free: 462, 468-470). The Arcade Machine (Rare) could break into nothing. breakDrop
    wrapper: always itself as a floating drop, no seed. Not in the Shop, no recipe. Animated picture `rvbConPic`
    (red / blue cabinet, VS screen; drawNewBlock wrapper, SHOP_ICON / HD_DECO icon). Can't be broken while a game is on
    (hitBlockAt wrapper).
  - Bug "moved the Gold Lock, the console lost its wrench icon and pop-up": the console was only the ONE tile saved
    as rvb.c, and the world's `rvb` record is the only thing that made it a game world (a save from an older build of
    the game drops that record). Now the console is found by BLOCK TYPE anywhere in the world (`rvbConsoleAt`,
    `rvbFindConsole`; worldData keeps rvb.c = where it is now); a world with the console AND both base Checkpoints but
    no rvb record is still a RvB world (empty teams); old worlds' Arcade Machine at rvb.c turns into the console on load.
    Wrench with no Gold Lock placed: "Put your Gold Lock back first". The console in a normal world: decoration only.
  - Water Gun in a RvB world: stops at solid blocks (handfx.js stepShots: `rvbOn()`); the one hit also checks the
    line from the shooter's hand to his head / middle / feet is clear (`rvbClearLine`, `rvbSees`), so nobody is
    splashed through a wall. Outside RvB worlds water still goes through blocks (owner, Oct 27 2026).
- GAME_BUILD '2026-11-12 e'.

## Nov 12 2026, build f: SPLASH WARS (Red vs Blue becomes a summer event)

- Owner: "When you die a countdown 3 2 1, then spawn again. Take it out of the Shop, make it an event only in summer,
  March 15 to April 15, change its name. A world where players register and queue, then they go to the list, prepare
  10 s, then a 5 s countdown already at the bottom left and right, then it starts. The winners get 5 tickets each, the
  losers nothing. The tickets are saved up and exchanged for items (I'll send the list)." Full notes: the SPLASH WARS
  section at the end of `events/rvb.js` (internal names stay rvb* / spw*).
- Name: SPLASH WARS (`SPW_NAME`, picked by Claude; teams still RED / BLUE). The Red vs Blue Pack is OUT of the Shop
  (no SHOP entry; schema.sql set_rvb price row + keep-list entry removed: RE-RUN schema.sql). Worlds already bought
  keep working as before (owner + console), only renamed.
- Event world `SPLASHWARS` (`SPW_WORLD`): the pack template, built by the game (rv `SPW_V`), locked by the GM. Open
  March 15 00:00 to April 15 23:59 PH time every year (`spwInfo` / `spwNow`, server clock skew from moonevent.js
  `mevSkew`); outside that no way in, hidden from the list (the GM always gets in, to test); at the close players are
  sent to their lobby. THE GM SHOULD ENTER SPLASHWARS ONCE before March 15 so the server saves it with his lock (same
  as MOONEVENT; a world first saved by a normal player has no owner).
- Registration: click (or wrench) the console = `openSpwDesk`: Register / Leave queue, the queue, the match on now,
  your tickets. No owner runs it: a HOST player's game does (`rvbBoss`, `spwTakeHost`, `spwTick`): the oldest claim
  (`rvb.hs`) stays host while here; when he leaves the first name A-Z takes over with the state everyone has; new
  arrivals listen 4 s first. 'reg' / 'unreg' go to the host; 'st' (+ queue `q`, claim `hs`) / 'res' only count from him.
- Match: 2+ registered -> FILL 15 s (14 = at once) -> first 14 of the queue, RED / BLUE in turn -> WAIT 10 s in the
  team rooms, team list on top (#rvbTeams) -> READY 5 s at the bases with a big 5 4 3 2 1 (#rvbBig) -> PLAY 5 min ->
  END 8 s -> idle, teams emptied (register again) -> next match.
- Dying in any match: ghost, then a big 3 2 1, then back at the base (respawn wrapper, `P.rvbCd`, `RVB_RESPAWN`);
  sent as `rc` in the position message (net.js) so the others keep him gone; gone players don't block water
  (Net.bodyAt wrapper).
- Tickets: item `splash_ticket` "Splash Ticket" (kind material, own icon). Each player of the winning team gets
  `SPW_WIN_TIX` 5 from the host's result (`rvbPay`, once per match id; a draw / the losers get none). Client-side like
  other ordinary items (not server-checked).
- TODO (owner will send the list): the TICKET EXCHANGE: which items cost how many Splash Tickets, and where players
  exchange them (e.g. a shop pop-up at the SPLASHWARS lobby or a Shop tab). Nothing is exchangeable yet.
- GAME_BUILD '2026-11-12 f'.

## Nov 12 2026, build g: SPLASH WARS matches made by the SERVER, each in its own new world

- Owner: "When many have registered, make NEW worlds, each one 10 v 10; the world goes away after, then new ones
  again. And do it on the server side." This REPLACES build f's host-player queue (spwTakeHost / spwTick / spwForm,
  'reg' / 'unreg' messages and the bag-item tickets are gone). Full notes: the SPLASH WARS section at the end of
  `events/rvb.js`, and the SPLASH WARS section at the end of `supabase/schema.sql` (RE-RUN schema.sql).
- Server (schema.sql): tables spw_queue (user, name, at, seen), spw_matches (id = world name 'SPW' + 6, t0, red / blue
  names + ids, settled, scores, winner), spw_reports, spw_tickets (tickets, wins, played). RPCs for players:
  `spw_status()` (also keeps you queued: not seen 12 s = off), `spw_register(p_on)`, `spw_report(p_match, p_red, p_blue)`;
  internal: spw_make (advisory lock; 20 queued = a 10 v 10 at once, else 2+ once the first waited 30 s; RED / BLUE in
  queue order; several matches at once if there are many), spw_settle (all reported or 15 s after the end: the side
  2/3 of the reports name wins, else a draw; median score of the agreeing reports; +5 tickets to every winner;
  played + 1 for all; the world row deleted), spw_event_now (open MMDD 0315-0415 Asia/Manila; the GM may register when
  closed). save_world returns 'saved' and keeps NOTHING for names ^SPW[A-Z0-9]{6}$. Times must match rvb.js:
  prep 10 s, countdown 5 s, play 5 min, end 8 s (`spw_len` / `SPW_T`). Tested on a local Postgres 16 with the whole
  schema.sql (fake auth): queue, 2v1 after 30 s, 10v10 at 20, 12 s timeout, "finish your match first", 1v1 liar =
  draw, 2v2 split = draw, 3 of 4 agree = win, 1 report after 15 s, permissions (internal functions not callable).
- Game: SPLASHWARS = the lobby (registration desk only, no match there; `spwLobby()`). It asks spw_status every 2 s
  (`spwRefresh`); a match of yours still on = `spwGo` -> enterWorld(match id). A match world (`spwIsMatch`, `rvbEv()`):
  built in a moonWorldsFix wrapper (before the world channel is joined, so the template isn't sent as tile changes),
  locked by the GM, never saved / listed / typed in; only its players (and the GM) get in. The phase comes from t0 on
  the server's clock (`spwMatchTick`, `spw.skew`); no host, no 'st'. At the end every player reports his tally; the
  result pop-up waits for the server's answer (TIME! -> RED / BLUE WINS / DRAW + tickets), then back to SPLASHWARS
  (5 s after the result, or 30 s after the end at most). 10 a team (`SPW_TEAM`; more room / base spots). #spwBar
  shows your place in the queue. Offline the same rules run in the game (`spwLocal`, localStorage 'balb_spw_local').
- Tickets are now the SERVER's (spw_tickets), shown at the desk (TICKETS / WINS / MATCHES). The exchange is still TODO:
  when the owner sends the price list, add a server RPC (e.g. spw_exchange(item) taking tickets and giving the item
  through owned_items / the bag like shop_buy) and a pop-up at the SPLASHWARS desk.
- The GM should enter SPLASHWARS once (any day) so the lobby is saved with his lock. The lobby world still has the
  30-player limit (WORLD_MAX); players leave it for their match worlds, so the queue keeps moving.
- GAME_BUILD '2026-11-12 g'.

## Nov 12 2026, build h: SPLASHPRIZE and the Ticket Master

- Owner: "SPLASHWARS is one world; the worlds they play in multiply and go away when done, and come back when new
  players play. After the game there is a world where they stay; they take the ticket from an NPC: wrench, Take
  ticket. Only the winners go there; the losers go straight to their own lobby." Then: "after the claim, a next page
  with GO HOME and a description, to the lobby."
- Server (schema.sql, RE-RUN): spw_settle no longer adds tickets; it puts 5 for each winner in `spw_prizes` (user,
  match). `spw_claim()` moves all of mine into spw_tickets and answers status + `got`. spw_status has `prize` (tickets
  waiting). Tested on the local Postgres: winners get a prize, losers none, claim once (second claim got 0).
- After a match (rvb.js, the back-to rule in the poll interval): settled and my team won -> SPLASHPRIZE; lost / draw /
  no answer in 30 s -> LOBBY (my own). The result pop-up says where you go and is closed before the trip. A winner who
  missed the hall: the SPLASHWARS desk shows "N tickets are waiting" and a GET TICKETS button.
- SPLASHPRIZE (`SPW_PRIZE`, rv `SPWP_V`, built in the moonWorldsFix wrapper, locked by the GM, hidden from the list
  and the search for everyone but the GM): a hall (red / blue walls, couches, a Hologram Sign, a door back to
  SPLASHWARS, the main door). Only players with tickets waiting get in (the GM always).
- THE TICKET MASTER: block 462 (`SPW_NPC_T`, id ticket_master; 461-462 used now, 468-470 still free), a red / blue mat
  on the tile; the character standing on it is drawn with drawCharacter (`SPW_NPC`: cap, shades, red tee, Water Gun,
  his name over his head), faces you, a ticket bobs over him while you have tickets waiting, a wrench by his name
  when you hold the wrench. Wrench (or click) him in reach: `openSpwPrize` -> TAKE TICKET (`spwTake`, spw_claim) ->
  the next page: +N tickets, your total, a description, GO HOME = enterWorld(LOBBY).
- Offline (`spwLocal`): the same, prizes in db.p.
- GAME_BUILD '2026-11-12 h'.

## Nov 12 2026, build i: event papers in the NEWS (Moon Event, Splash Wars)

- Owner: "make a banner and a description for when the Moon Event is on, and for SPLASHWARS, and put them in the
  news." NEW `ui/eventnews.js` (after events/rvb.js, before main.js): the game adds EVENT papers to the News by itself,
  no GM post needed: THE MOON EVENT IS ON! while `mevNowInfo().open` (id 'mev:<ev>': every event is a new paper) and
  SPLASH WARS: THE SUMMER EVENT! while `spwNow().open` (id 'spw:<year>'). At the top of the list, they pop up once in
  the lobby like the GM's papers, count in the red number, and go away when the event closes; the GM can't take them
  down (no x). Banners 640 x 300 drawn in the game (`mevBanner`: space backdrop parts, Saturn, Earth, a comet, the
  Rocket Ship lifting off from Moon ground, MOON EVENT / EVERY 3 DAYS · 5 PM / OPEN 24 HOURS; `spwBanner`: red | blue
  painted tiles, a sun, splashes, two Water Guns, the Splash Ticket, SPLASH WARS / SUMMER EVENT / MARCH 15 – APRIL
  15 / 10 v 10), cached once their pictures and the Press Start 2P font are loaded. The text says how to join, how
  to play, the prizes and when it ends (the player's own clock / time zone).
- news.js: `newsExtra()` (the game's papers), `newsIsNew(n)` (text ids are kept seen in localStorage
  'balb_news_evseen:<name>'; the GM's numbered papers keep the old rule), `n.mkImg` draws a paper's picture, `n.auto`
  = no take-down button.
- GAME_BUILD '2026-11-12 i'.

## Nov 12 2026, build j: security fixes (owner: "is there anything else to fix in security?")

- Splash Wars result (schema.sql spw_settle + rvb.js spwLocal): each TEAM's reports give that team's verdict (most of
  its reports; tie = draw); both teams agree = that result, only one team reported = its verdict, they disagree = a
  draw. Before, 2/3 of ALL reports decided, so the bigger team of an uneven match (2 v 1, 6 v 5...) could always
  report itself the winner. Tested: 2v1 lying reds vs an honest blue = draw; honest 2v1 = red; 3v3 with one lying
  blue = red; only blue reported = blue.
- Painting (rvb.js netRvb 'pt'): another player's tiles only count within RVB_PAINT_NEAR (6) tiles of where his
  position says he is, and not while he is dead. Before, a changed game could paint the whole arena from its base,
  every honest game counted it, and its team won the tickets.
- Event worlds on the server: save_world never lets a non-GM create SPLASHWARS / SPLASHPRIZE / MOONEVENT and treats
  every non-GM save there as a visitor's (drops / Vending sales only), even if one was saved without an owner;
  can_send_build is false there for non-GMs. (The "GM must enter them once first" note is no longer needed for
  safety; the GM's first visit still saves the built world.)
- spw_make: pg_try_advisory_xact_lock (no queue of waiting calls) and at most once a second (table spw_tick), since
  every player in SPLASHWARS / a match calls spw_status every 2 s.
- Known, NOT fixed (design): water-gun hits ('out') are checked by the one hit (distance 14 tiles + a clear line), not
  the server; ordinary bag items are client-side (the old design), so the coming ticket exchange should give items
  through the server (owned_items, like shop_buy) or it is only as safe as the bag.
- GAME_BUILD '2026-11-12 j'.

## Nov 12 2026, build k: Water Gun jet + hits checked against real shots

- Owner: "go, fix it; and the Water Gun's flash must look different: straight, not spreading." handfx.js:
  SHOT.water = ONE drop, no spread, speed 520 (was 6 drops, spread 0.07, 430); drawn as a straight jet: a streak from
  the gun (at most WATER_JET 34 px behind its front; `s.sx/s.sy` = where it left) with a dark-blue edge, light core,
  white highlight and a round front. The splash where it ends is unchanged. Other players' Water Guns look the same.
- Red vs Blue / Splash Wars hits (rvb.js): a 'splashed' ('out') message only counts when the hit player's game saw a
  real water jet of that shooter in the last RVB_SHOT_MS 1.5 s coming at him (Net.onShot wrapper keeps the last 8 per
  player in `rvbShots`; `rvbShotAtMe`: the line gun -> aim (x1.25) passes within RVB_SHOT_NEAR 30 px + half a body),
  on top of the 14-tile range and the clear line of sight. A changed game can no longer splash players it never shot at.
- Still a design limit (needs a decision, not done): ordinary bag items are kept client-side (the player's save), so
  anything only as safe as the bag. Moving the whole bag to the server is a big change (every item, trade, drop, save).
  The ticket exchange must give items through the server (owned_items, like shop_buy) when it is made.
- GAME_BUILD '2026-11-12 k'.
- Build l (owner's picture of how the water must look): the Water Gun's shot is a DROP, not a streak: a teardrop at
  the front (point towards the gun, light-blue gradient, white rim, glow, a white shine) and behind it, on one straight
  line, tiny drops (squares, every 6-12 px, smaller and fainter further back, a few sparkles just off the line) and
  one little bubble ring, at most WATER_JET 70 px behind and never behind the gun. Each shot has its own `seed` so its
  trail doesn't flicker. Still one drop, no spread, speed 520.
- GAME_BUILD '2026-11-12 l'.

## Nov 12 2026, build m: THE BAG ON THE SERVER + privacy

- Owner: "nobody plays yet, so fix it: it really must be on the server, above all the players' privacy."
  Full notes: schema.sql "SERVER BAG + PRIVACY" (end of the file; RE-RUN schema.sql) and the top of
  `www/js/online/bag.js`. Supersedes "NOT secured: items come from the client" in the Oct 20 Security notes.
- SERVER: `bag` (user, item, qty) is the truth of what each player owns (bag + hotbar + worn; not gold / BC = wallets,
  not World Keys = world_keys). `bag_get()` (first time: `bag_init` copies the save once, > 3,000 logged),
  `bag_sync(p_delta)` ({ item: +n / -n } from play: losses always taken; gains through `bag_earn`: hourly amount per
  class `bag_cap` basic 20,000 / common 8,000 / uncommon 3,000 / rare 800 / epic 200 / legendary 50 / World Lock 300 /
  Diamond Lock 5 / Black Diamond Lock 1, the rest waits in `bag_held` (cheat_log 'bag held: <class>', at most once an
  hour) and is given when the hour allows; Shop-only (tracked) items only out of `bag_pool` = what players lost of
  them, so they never grow except through the Shop; class 'none' (packs, rvb_console, ticket_master, splash_ticket)
  never from play), `bag_lock_convert(item, up)` (100 <-> 1 locks). `item_info` = every game item's class, made from
  the game's ITEMS (1,608 items, Nov 12 2026): ADD NEW ITEMS THERE (an unknown item counts as 'legendary').
  Moved on the server for EVERY item now (not only Shop-only ones): trade_move / trade_lack (bag checked), give_item,
  gift_send (every item but World Keys waits in gift_escrow) / gift_take / gift_back, mailbox_send / mailbox_claim,
  shop_buy (into the bag unless the class is 'none'; returns `bag`), claim_level_reward.
- GAME (bag.js `Bag`): off offline / for a GM / on an old server. `Bag.start()` after login (signInOnline wrapper);
  every 1.5 s `sync`: delta = what the game has (`local()`: bag + worn + `stash`) - the server's last answer (`base`);
  the answer is applied as target = server + (now - what was sent), so play during the request isn't lost or doubled.
  What doesn't fit waits in `stash`; what the server says you don't have leaves the bag (then the worn slot). Toasts
  for the stash and for held items. Flows the server moves no longer change the bag themselves when `Bag.on()`; they
  call `Bag.pull()`: social.js applyTrade (only World Keys move locally) / sendGift / giftBack / receiving a gift
  (`giftHeld`: every item but keys goes through gift_send), mailbox.js send / claim, shop.js buy (not packs),
  compressLock / breakLock (`Bag.lockConvert`), levels.js item rewards.
- PRIVACY: `online_people()` gives WHERE a player is only to his friends (server table `friends`, mutual: lobby_send
  remembers friend_req in `friend_asks`; a friend_ok to someone who asked = friends both ways; friend_no clears the
  ask; `friend_remove(id)` from the Friends tab's x; mutual friends already in saves were copied once) and to players
  in the same world (GMs see all); everyone else sees only that he is online. `world_counts()` = players per world
  (no names): net.js `Net.worldCounts`, used by the world list's live worlds (worldgrid.js) and the 30-player limit
  (worlds.js). `board_list` needs a login. Checked: every table has row level security; players read only their own
  save; DMs / trades / gifts / friend requests already went through the server inbox (lobby_send, build v).
  Left as is: `login_email(name)` (needed before login) shows the login address of a name, which is the account's
  FIRST name for renamed accounts; the world channel carries the positions of the players in that world (like seeing
  them there).
- TESTED: the whole schema.sql on a local Postgres 16 (twice: safe to re-run; fake auth): bag copy from a save, play
  gains / losses, refused fake Shop item and console, legendary 50 + 20 held -> given after the hour, clamp, Shop-only
  pool (1 dropped -> 1 picked up, the 2nd refused), gifts (too many refused), trades both ways, locks up / down,
  friends (an OK nobody asked for does nothing), world counts, anon / internal functions refused; and the game against
  the REAL functions through a test bridge (scripts not shipped): login copy, +30 dirt, fake Shop item taken back,
  hourly limit + held toast, losses, a server gift appearing, lock compress / break, play during a request (no double),
  a full trade (5 dirt for 4 rock: both sides right on the server and in the bag). Splash Wars, console, water tests
  still pass. (Splash Wars' spw_make runs at most once a second, so back-to-back calls in a test may not make a match
  until 1 s later.)
- GAME_BUILD '2026-11-12 m'.

## Nov 12 2026, build n: the cool old man's hair, beard, mustache and shades

- Owner (his picture of the character in a tank top with them): "add this hair, beard, mustache and shades too,
  accurate to the character's size". NEW `wear/oldman.js` (after afro.js): Silver Wild Hair (hair, Rare; white
  spiky hair round a bald top + white eyebrows drawn right over the character's own, frame x 54-67 / 91-101, y 47-50),
  Silver Full Beard (stache, Rare; with sideburns, open at the mouth), Silver Mustache (mouth slot, Uncommon; so it is
  worn WITH the beard, like the picture), Boss Shades (face, Rare). Shop WEAR (prices picked by Claude): 12,000 /
  9,000 / 5,000 / 6,000 gold; schema.sql shop_prices rows + keep list + item_info classes (RE-RUN schema.sql).
- Pictures: `art-source/oldman/oldman_cut.py` cuts `oldman_ref.png` into www/assets/items/oldman_{hair,beard,
  mustache,shades}.png at 2x frame size. His picture is the idle frame drawn bigger but not in the same proportions
  (the face is ~10% shorter), so it is lined up on the eyebrows (picture y 329.5 = frame 48.9) and the mouth (picture
  735, 548 = frame 75.5, 95) with KX 5.32 / KY 4.74; the places on the 118 x 215 frame are `OLDMAN_AT`. The shades'
  pixels are cut out of the hair and the beard (they are drawn under them: face, then stache, mouth, then hair); the
  tank top's neckline and the lens shine are left out of the beard. Checked in the game: facing right / left, with a
  cap on top (hatfit), bag icons.
- GAME_BUILD '2026-11-12 n'.
- Build o (owner, with a close-up of the shades: "there is white under them, it should be skin too; and separate: the
  hair, the beard WITH the mustache, the shades"): the Silver Mustache item is gone (never released); the Silver Full
  Beard is the beard + sideburns + mustache in one picture (oldman_cut.py saves `beard_all`; oldman_mustache.png
  deleted), Shop 12,000 (was 9,000). Boss Shades: the character's eye whites reach frame y 83, the shades end at
  81.1, so a drawWorn wrapper paints frame x 45-104, y 80-84.5 in the wearer's skin colour (`oldmanSkin`: the skin
  picture's cheek pixel at 60, 88, cached per skin) before the worn items. Checked on peach, brown and deep skins.
  schema.sql: silver_mustache price / keep-list / item_info rows removed, beard 12,000.
- GAME_BUILD '2026-11-12 o'.

## Build p (Nov 12 2026): swim rings + SPLASH WARS Ticket Exchange
- Owner (with a picture of two characters in a cow and a duck swim ring): "add these swim rings, worn in the shorts
  slot; exchanged for tickets in the Splash event, 500 each; glowing ones with a sparkling border, 2k each; also the
  shades, the old man's hair, the beard, the Hawaiian shirts and tatang's shorts: hair 700, beard 500, Hawaiian 300,
  shorts 200; and give the ticket exchange a barrier so players can't cover it."
- NEW `wear/floaties.js` (after oldman.js): cow_swim_ring, duck_swim_ring (Epic), glow_cow_swim_ring,
  glow_duck_swim_ring (Legendary), all slot 'pants', NOT in the Shop. outfitBody wrapper drops the pants (white briefs
  show); drawWorn wrapper draws the ring over body + shirt (before face/beard/hair) when `floatShown(c)` (not dead,
  resting, swimming). Glowing: gold shadow glow (pulsing), 1 px gold border, 7 sparkles running round the border
  (ANIM_N 8 frames x 110 ms). Pictures: `art-source/floaties/floaties_cut.py` + `floaties_ref.png` ->
  assets/items/floatie_{cow,duck}.png (2x frame size). Owner: "not accurate, must look like my picture" -> FLOAT_PICS
  [x, y, w, h] lined up with his picture (4.0 px across / 4.7 up-down, bottom on the briefs, head past the front hand,
  tail behind the back arm) and the BACK ARM drawn again over the ring like his picture (FLOAT_ARM region of the
  dressed body, kept by the outfitBody wrapper in `floatLast`, drawn by the drawWorn wrapper; not on jump frames).
- Ticket Exchange (rvb.js, end): server table `spw_shop` (item, tickets, excl) + RPC `spw_exchange(p_item)` (takes
  tickets, add_owned if tracked, bag_add); spw_status returns `shop` {item: tickets}. `excl` items (the 4 rings) count
  as Shop-only: is_tracked() redefined at the END of schema.sql to include them (owned_items, bag_pool; can't be
  earned by play). Prices: rings 500, glowing 2,000, Silver Wild Hair 700, Silver Full Beard 500, Boss Shades 400
  (Claude's pick: owner gave none), Hawaiian Polo / Red Hawaiian Polo 300, Cargo Shorts 200, Penguin pet (pet_penguin, Shop item, tracked) 1,500
  (added after; 11th prize on the floor at (37, 53), rv SPW:4) (Claude read "tatang's
  shorts" as the Lolo set's Cargo Shorts; change in spw_shop + SPW_SHOP_OFF if he meant another).
- The booth: SPLASHWARS world rv 'SPW:3' (rebuilt once; owner: "make the place smaller" -> 7 x 5 tiles). `spwBooth()`: maze cleared x 12-41; a tunnel along the floor
  row from the lobby's bottom-left (x 42-49, y 53) to the arena; a GLASS BOX x 32-38, y 49-53 (glass walls + roof)
  with 10 Display Boxes (SPW_SHELF, two shelves; the price tags under them were REMOVED, owner: "remove those"), and the clerk "Tatang" (block 462, like
  the Ticket Master, wearing the prizes) at (35, 53); shelves y 50-51, x 33-37. Players can't get in, so nobody covers it. Click/wrench anything
  in the box within SPW_BOOTH_NEAR (8) tiles -> `openSpwShop` (ticket balance, grid, pick, EXCHANGE); after an
  exchange Bag.pull(). Offline: spwLocal 'spw_exchange'.
- Owner then: the glowing duck "not accurate" -> glow only OUTSIDE the black outline (no tint over the ring), thinner
  rim + softer glow; the duck's glow is white-blue (FLOAT_GLOW; gold on the yellow duck blurred it into a blob); both
  rings moved forward; then (owner: "move the duck right, even with the cow") duck at x -2, same bottom as the cow; then (owner: "lower, so the briefs don't show") both 8 px
  lower (bottom at frame y 168, under the briefs).
- RE-RUN schema.sql. GAME_BUILD '2026-11-12 p'.
- TEMPORARY (owner: "just put a button, I'll have it deleted later once I've tried the game: PLAY WITH AI"): NEW
  `events/spwai.js` (after rvb.js). The SPLASHWARS desk gets PLAY WITH AI -> your own test world SPLASHAI + 4 chars
  (never saved / listed, match template, you are its "owner" so the local RvB engine runs it), 10 v 10: you + 9 AI on
  RED, 10 AI on BLUE (Net.remotes bots: walk/jump to unpainted spots, paint, shoot the nearest enemy in sight; out ->
  back at base after 3 s; your hits via Net.sendRvb 'out' caught there). No server, no tickets. Console in the test
  world: PLAY AGAIN / LEAVE. TO REMOVE: delete the file and its <script> tag; nothing else uses it.
- Owner: "add the penguin pet to the exchange 1.5k, the water gun 800, and a bigger water gun, 3k, with a glow".
  spw_shop + SPW_SHOP_OFF: pet_penguin 1,500, water_gun 800, mega_water_gun 3,000 (excl: only here). NEW
  `items/megagun.js` (after asteroids.js): Mega Water Gun (Legendary tool, no recipe/seed, not in Shop) = the soaker
  shape recoloured (purple body, glowing aqua tank, gold), drawn GUN_SIZE 1.3 x the Water Gun in the hand with a
  pulsing aqua glow (asteroids.js GUN_SIZE / GUN_GLOW hooks in drawGunAt + drawJumpTool). Shoots the same water as the
  Water Gun (handfx.js WATER_GUNS / isWaterGun; remotefx, scythes NO_V_SWING, rvb rvbArm keeps it in hand) - looks
  only, no advantage in matches. Booth: a third shelf (y 52, SPW_V 'SPW:4'); Tatang holds the Mega Water Gun.
- Owner (with his picture of a purple / pink blaster): "give it a stroke, and put the penguin on the exchanger; like
  this if it can be drawn" -> the Mega Water Gun is now HIS picture: `art-source/megagun/megagun_cut.py` +
  megagun_ref.png -> assets/items/mega_water_gun.png (128 x 128 hand picture: barrel up-right, grip middle (33, 43) of
  his picture on the hand spot, 2 px dark outline = the stroke). megagun.js loads it as HDT_ART (soaker in mega
  colours only until it loads). MEGA_SIZE 1.15, a soft PINK glow. Tatang (SPW_CLERK, id 'npc_tatang') has the Penguin
  pet (equipped.pet; pets.js draws it behind him).
- Owner: "point like the Nocturn when it breaks: it comes out of the very tip; with the mega gun the other player
  flies back harder; make it splashy, held down lots of water; the water and the gun a little darker; a different
  name" ->
  - ALL water guns: the water starts at the gun's MUZZLE. asteroids.js `GUN_TIP` (muzzle in 32-unit tool space:
    water_gun [21.4, 5.2], mega [15.9, 10.2]) + `gunNoteTip` (every drawGunAt / drawJumpTool: tip and barrel
    direction in world px per player, via reaperscythe.js noctBody like the Nocturn) -> `gunTips`. handfx.js
    `waterShot` (yours, others' via Net.onShot, the AI's in spwai.js) marks the shot `who`; `waterFromTip` moves it to
    the tip once the barrel points at the target (first frames of the pose can swing up), within 0.15 s; not drawn
    until then.
  - mega_water_gun renamed TSUNAMI BLASTER (id kept): rate 0.09 (held down = a stream; main.js repeats act at the
    tool's rate; click wait 90 ms), each shot = jet + MEGA_SPRAY 4 smaller drops (s.sc, not lead), darker water
    (s.dark palette in the water drawing), picture 20% darker (megagun_cut.py DARK 0.8), MEGA_SIZE 1.25. A hit sends
    Net.hit d = +-2: actions.js gotHit clamps |d| <= 2 (face = sign), 2 = twice the push and a higher hop; net.js
    clamps the shove it shows too. In SPLASH WARS a hit is still just "out".
- Owner: "with it [Tsunami Blaster] a longer range: 5 tiles; remove the box-like water effects; add to the exchange
  Water Bucket 50 tickets for 20, Sand 10 tickets for 30, Beach Umbrella 5 tickets for 20; and make the beach umbrella
  look professional: like the blue umbrella, but bent" ->
  - handfx.js clampAim: the Tsunami Blaster aims up to 5 tiles (max(5, REACH)); its water has no square bits (round
    trail drops, no sparkles; splash kind 'mwater' = no square splash particles); actions.js gotHit accepts its push
    (|d| 2) from 6 tiles.
  - spw_shop.qty (alter table add column; default 1): water_bucket 50 x20, sand 10 x30, beach_umbrella 5 x20;
    spw_exchange gives pr.qty; spw_status `shop_qty`. rvb.js SPW_QTY_OFF / spwQty ("for 20" in the grid); a 16th
    display slot on the floor at (37, 53); SPW_V 'SPW:5'.
  - Beach Umbrella block (297) picture: art-source/beachumbrella/beach_umbrella_build.py -> assets/items/
    beach_umbrella.png (128 px): the Blue Umbrella's open picture (no handle, long shaft), tilted 18 deg, in a sand
    mound; blocks64d.js draws it into B64D_PIC.beach_umbrella once loaded.
- RE-RUN schema.sql.
- Owner: "take the sand mound off the beach umbrella, straight on the ground" -> beach_umbrella_build.py: no mound, the
  shaft's foot at the tile's bottom (80, 128).
- Owner: "the guns point where the mouse points, but only after you fire, so they don't go up-down-up-down; the Laser
  Gun too" -> asteroids.js (after drawJumpTool): swingTurn wrapper = guns (GUN_IDS: Water Gun, Tsunami Blaster,
  Laser Gun) never swing, the arm points straight at the spot; a step wrapper keeps YOUR arm pointing at the mouse
  (P.punch { aim: true }, following ptr, facing it) for GUN_AIM_HOLD 0.8 s after each real shot / punch (before the
  first shot the gun hangs as usual); net.js keeps a remote player's gun pointing at his last spot as long between
  shots. The Laser Gun's asteroid pull (laserCh) still holds it forward as before.
- Owner: "the laser isn't lined up with the gun's end" -> GUN_TIP.laser_gun [20.1, 5.9] (its emitter); the quick
  beams (yours: startPunch wrapper; others': remotefx.js) carry `who` and start at gunTips' tip when the barrel points
  at the spot (hidden for up to 90 ms while it turns), else at the old shoulder + 17 px point.
- Owner: "on a ride it isn't lined up with the pointer; with a water gun the dragon pets mustn't breathe fire (other
  items fine); the storage icon: stretch it and centre it like an item" ->
  - asteroids.js swingTurn wrapper: the spot is turned back through the current canvas transform (a ride draws the
    rider lifted / tilted) before aiming, so on every ride the gun points at the pointer.
  - pets.js (ground dragons + sky dragons): no fireball for a punch while holding a Water Gun / Tsunami Blaster
    (isWaterGun(c.hand)), nor for a gun's held aim punch (c.punch.aim). Other items as before.
  - megagun.js SHOP_ICON: the picture cut to the gun's own box, scaled to fill 56 of 64 px, centred, pink glow.
- Owner: "still the same on the flying rides (leaf, cloud, carpet)" -> the GUN itself now turns in the hand so its
  BARREL'S LINE goes through the spot (not just the arm): swingTurn hands the spot (screen px) along on a copy of the
  hand point (`hand.aim`, kept through a ride's later drawing of the arm), drawGunAt turns the gun with `gunAimTurn`
  (atan2 of the spot seen from the grip + asin(GUN_AXIS offset / distance) + 45 deg; GUN_AXIS: water_gun 3.5,
  laser_gun 4.25, mega 4.5 in 32-unit space). In the air (jump pose, drawJumpTool) the same, from drawJumping's
  ox / oy (`gunJumpO`).
- Owner: "still not from the gun's point on the leaf / carpet / cloud rides; the Water Gun and Laser Gun too" ->
  gunNoteTip no longer goes through the body's drawBehind transform (rides draw the rider with transforms it doesn't
  see): the tip is taken in SCREEN px from the canvas transform and turned to world px with the ox / oy the character
  is drawn with (`gunDrawO`, set by asteroids.js's drawCharacter wrapper). On the drop shadow's canvas shadow.js now
  exposes `shadowOff` (its offset to the screen); `gunScreenPt` turns the aim spot into the canvas being drawn on
  (this also fixes a small aim error on foot). Same for all three guns.
- Owner: "take Pot of Gold, Coin Fountain and Lucky Cat out of the game, the database too; Gold Vein: a bit lower coin
  chance, make it Legendary" -> blocks64i.js `B64I_GONE` {499 pot_of_gold, 500 lucky_cat (money one), 501
  coin_fountain}: numbers stay taken, BLOCK kept (retired) for old worlds; no recipe / seed / coins; their tiles are
  cleared when a world loads (a 500 tile becomes the OLD Lucky Cat 342, whose id `lucky_cat` the money one had taken;
  that older Lucky Cat stays in the game, Piggy Bank + White Block), Pot of Gold / Coin Fountain trees removed, and
  the items + seeds taken out of your bag (every 4 s; kept as retired ITEMS names only so a bag can show them until
  then). data/farming.json: their 3 recipes removed (CRLF file kept). RICH_TREES: only gold_vein; Gold Vein shown
  Legendary, RARITY_BASE.gold_vein = 90 (Legendary drops), coin chance GOLD_VEIN_COIN 0.25 (was 0.4), 20-80 each
  (~64k gold per 5,000 breaks, was ~100k); its tree still pays 1,500-2,500 every 72 h. schema.sql (end): bag /
  bag_held / bag_pool rows of pot_of_gold, coin_fountain (+ seeds) deleted, item_info 'none' for them, gold_vein
  'legendary'. RE-RUN schema.sql.
- Owner: "raise the others to 1k, 2k, 3k, 5k, 7k, 9k and the Legendary ones 12k, 14k, 15k, by rarity" (coins per
  5,000 breaks) -> config.js COIN_PER_5K { Rare [16-40 -> 1,000-3,000], Epic [41-80 -> 5,000-9,000], Legendary
  [81-130 -> 12,000-15,000] }; farming.js goldDropAmount (ordinary blocks): mean = target / (5000 x chance), each drop
  50-150% of it. Money blocks / Gold Vein unchanged. (Server earn_gold still caps 10,000 gold an hour.)
- Owner: "Gold Vein: about 30k" -> its coin drops 12-36 (25% of breaks): ~29-30k per 5,000 breaks.
- Owner: "make the limit 30k an hour" -> schema.sql earn_gold: lim 30,000 per rolling hour (was 10,000; held + logged
  above it). RE-RUN schema.sql.
- Owner: "only the exchanger himself opens the pop-up, not clicks round him; bring him a bit closer, to the right" ->
  booth moved to x 34-40 (SPW_V 'SPW:6'), Tatang at (39, 53) by the right-hand glass (players stand at x 41 out of
  the tunnel), shelves x 35-39 (the 16th on the floor at 35, 53). The booth act wrapper opens the pop-up only for a
  click on Tatang's tile or the one above it; other clicks in the booth do nothing. Sign: "click Tatang ...".

## Nov 13 2026, build a: Water Gun like the Tsunami Blaster, two hands on the Tsunami Blaster, angry face, /omg eyes
- Owner: "the normal Water Gun the same range as the mega, one at a time, held down like the mega but one straight jet";
  handfx.js: clampAim gives BOTH water guns (isWaterGun) 5 tiles; TOOLS.water_gun.rate 0.09 (held down = a stream,
  main.js), click wait 90 ms; still ONE drop a shot (the mega keeps its MEGA_SPRAY). actions.js gotHit accepts a
  push from 6 tiles when the shooter holds a water gun (was 3 for the Water Gun).
- Owner: "shooting the Water Gun and Tsunami Blaster makes the angry face, like breaking" -> handfx.js water shot sets
  P.angry = ANGRY_TIME (others already got it from net.js 'punch').
- Owner: "/omg (wow): the character's normal eyes" -> emotes.js omg no longer wipes / redraws the eyes (brows up and
  the O mouth stay).
- Owner: "raise the right hand when shooting the mega; it just hangs down, it should be on the handle" then "the right
  hand should be BEHIND". megagun.js gunFrontArm (render.js hook `gunArm`, only while swinging = shooting / aiming on
  the ground): the FRONT arm is cut off the dressed body (emotes.js emoCut(dressed, 'front'), new 'front' mode) and
  drawn turned round its shoulder (stretch 0.8-1.2) so the hand is on the gun's FRONT (pink) handle,
  MEGA_HOLD_AT [61, 47] in megagun_ref.png px (Claude's reading of "first handle": the back handle is right at the
  front shoulder, a straight arm can't reach it; the back hand holds it). Drawn BEHIND the gun: render.js queues it
  (gunArm.draw) before drawToolSwing, the GUN_GLOW wrapper (runs in drawGunAt right before the picture, already turned)
  works out the hold point and draws the arm, gunArm.finish() draws it hanging if the gun never drew.
- Owner then: "the same for the Guitar so it doesn't look held with one hand, and the Laser Gun and Water Gun too" ->
  the two-hand code is general now (megagun.js `TWO_HAND` { id: { at: point in 32-unit tool space, when } },
  `twoHandArm(c, dressed, shown, swinging, still)` from render.js, `twoHandAt(id, k, grip)` called right before the
  tool's picture by asteroids.js drawGunAt and handfx.js's Guitar drawArmWithTool). Guns (Tsunami Blaster, Water Gun
  [14.5, 16.5] under the barrel, Laser Gun [13.5, 17]) while shooting / aiming; the Guitar [18.5, 12.5] on its neck
  whenever held standing still (and playing it with /dance), not swinging / walking / in the air / resting.
  The front hand is always drawn behind the tool.
- Owner: "the Guitar: under the neck, only the underside of the arm showing, the arm stretched like the Water Gun"
  -> TWO_HAND.leaf_blower at [24.5, 10.9] (under the neck, further out), `reach` 1.4 (the arm may stretch to 1.4x).
- Owner: "the gloves must be worn on the character's hand, and its effect: the glove flies to what it hits" + his
  picture (Bald_Pixel_Boxer_Sprite: the glove on the back hand at the hip, red round fist, white cuff on top). NEW
  `items/glovepunch.js` (after megagun.js): the Boxing Glove (just_one_boxing_glove) is drawn as GLOVE_PIC (14 x 17
  cells of GLOVE_CELL 2.4 body px, made in code: red fist lit top-left, white cuff + red tag, shine, thumb line,
  dark outline) ON the back hand, upright in the arm's space (turns with the arm, e.g. /thumbsup). Punching: no swing
  (NO_V_SWING; swingTurn wrapper points the arm at the spot like the guns) and the glove flies off the hand to the
  spot and back (punchReach of the real punch.t; drawToolSwing wrapper hands the spot as `gloveFly`), with three
  speed streaks behind it (on the far side on the way back); the bare hand shows meanwhile. Hits unchanged.
- GAME_BUILD '2026-11-13 a'.
- Owner then (gloves): "the effect glove small, growing; it must not leave the hand (still worn, only an effect glove);
  the push on another player stronger like the Tsunami Blaster; remove the wind lines at its end; bigger when idle"
  -> glovepunch.js: the worn glove stays on the hand (upright in the arm's space, so its fist points at the spot
  while punching), GLOVE_CELL 3.1; a separate glove effect flies hand -> spot in the first GLOVE_FLY_OUT 55% of the
  punch, growing GLOVE_FLY_SIZE 0.35 -> 1.45 x, then fades there; streaks removed; punchPlayer wrapper sends
  Net.hit d = +-2 with the glove (gotHit / net.js already handle 2).

## Nov 13 2026, build b: Tribal Tattoo (topless shirt)
- Owner (picture Bald_Tribal_Tattoo_Pixel_Sprite, then a close-up of the chest: "add this to the t-shirts, the topless
  one, accurate; the body itself must look like this when worn"). NEW `wear/topless.js` (after floaties.js):
  `tribal_tattoo` "Tribal Tattoo", Shirt slot, Rare, Shop WEAR 10,000 gold (Claude's price; schema.sql shop_prices row
  + keep list + item_info 'rare': RE-RUN schema.sql). outfitBody wrapper: the body is dressed with a hidden pure
  magenta marker shirt (TOPLESS_MARK, never an item) to find the tank-top pixels of any picture; those become the
  wearer's skin (legSkin, shaded by the marker's brightness), then `assets/items/topless_tattoo.png` (118 x 215 on the
  idle frame, made by art-source/topless/topless_cut.py from his picture topless_ref.png, lined up on the torso:
  frame x = 58.5 + (px - 600) / 5.2, y = 109 + (py - 600) / 6.5) is laid on: alpha 255 tattoo ink (on skin), 253
  his body lines (on the bare top), 254 abs / chest / nipple shading (skin x rgb x 1.25, contrast x1.35). Other
  pictures: moved by the top's top-left corner vs the idle frame's (TOPLESS_TOP), skipped when the top's width is
  off by more than 8. Checked on idle, walk, punch frames and peach / tan / deep skins.
- GAME_BUILD '2026-11-13 b'.
- Owner: "the glove effect starts at the idle size and grows" -> glovepunch.js GLOVE_FLY_SIZE [1, 1.9]. (A change to the
  Tribal Tattoo's chest at the same time was undone at the owner's word: he will erase the strip by hand.)

## Nov 13 2026, build c: Ceiling Spotlight + Christmas Lights (Music Pack)
- Owner (picture of a dark room with two lamps hanging in the top corners and a string of coloured lights): "a
  spotlight on the ceiling too, in the Music Pack, animated; and a Christmas light, animated, one block; with more
  beside it, it gets longer, joined". NEW `gameplay/xmaslights.js` (after concert.js). Blocks 510 `ceiling_spotlight`
  and 511 `christmas_lights` (permanent, walk-through, set-only: no recipe / rarity, a broken one drops itself;
  NEXT FREE BLOCK: 512; 468-470 still free too).
  - Ceiling Spotlight: the Spotlight's stand + head drawn flipped from the tile's top with a ceiling plate
    (paintCeilMount); the head swings (ceilState = spotState(i * 7 + 3)) and its beam shines DOWN (drawCeilBeams,
    drawSetupBadges wrapper, 'lighter', the same rainbow colours as the Spotlight).
  - Christmas Lights: a sagging green wire near the tile's top with XMAS_BULBS 3 bulbs (colours round XMAS_COLS by
    their place along the row, each twinkling on its own beat with a glow). A neighbour left / right = the wire runs
    to that edge, so a row is one long string; a string's ends hang from little hooks.
  - Music Pack (STAGE_SET.get): + 2 Ceiling Spotlights, + 10 Christmas Lights (desc rebuilt). schema.sql item_info
    'basic' for both (RE-RUN schema.sql).
- Owner, about the Tribal Tattoo strip: he will erase it by hand in www/assets/items/topless_tattoo.png (x 34-47 and
  75-83, y 124-151; make pixels transparent, never repaint them: the alpha values 255 / 254 / 253 mean ink / shading /
  body lines).
- Owner: "line the light ray up with the lamp itself, like the Spotlight" -> drawCeilBeams: dx = -sin(ang) (the
  flipped head turned by -ang points that way; the beam swung the other way before).
- Owner (his edited porcelain/idle_open.png: the grey bit of the tank top between the back hand and the body made
  see-through, x 34-37 y 137-145, and an outline column x 38 y 136-145): "do it like this on all of them" -> the same
  pixels changed on every skin's idle_open / idle_half / idle_closed / punch_body / walk_stride_00-11 (frames where
  that strip sits 2 rows higher / lower got it moved with them; the old strip was checked to be there first). The
  dance / jump / swim / walk_step / diaper frames are other poses: unchanged. topless.js TOPLESS_TOP -> [37, 109, 44]
  (the top's corner on the idle frame now).
- Owner: "the middle doesn't point, the line is crooked from the light itself; make a left and a right" -> block 510
  is now Ceiling Spotlight (Left) (aimed down-left), NEW block 512 `ceiling_spotlight_right` (down-right): each
  CEIL_AIM 0.62 rad from straight down, swaying CEIL_SWAY 0.1 (no swinging across), beam from the lens along the
  head; Music Pack: 2 Left + 2 Right + 10 Christmas Lights; schema.sql item_info 'basic' (RE-RUN). NEXT FREE BLOCK 513.
- Owner: "align the light with the end of the lamp's circle, like the Spotlight" -> drawNewBlock works out the lens'
  FRONT (CEIL_LENS_FRONT 2.5 px past its middle line), its two ends and the head's axis from the very transform the
  head is drawn with and keeps them per tile (CEIL_GEO); drawCeilBeams starts the beam there, as wide as the lens,
  along that axis. Then (owner's close-ups of the Spotlight: "the beam must sit on both ends of the lens") the beam
  starts ON the lens' middle line (CEIL_LENS_FRONT 0), and CEIL_GEO is kept in the canvas' OWN px (another
  drawNewBlock wrapper moves / scales the tile before ours, so tile-relative numbers came out ~0.1 tile off); the
  beam uses it only when it was noted this frame (t === now) on an untransformed canvas.
- GAME_BUILD '2026-11-13 c'.
- Owner (his animated GIF of Christmas lights: "change the Christmas light, like this") -> art-source/xmas/xmas_cut.py
  cuts xmas_lights_ref.gif (8 frames x 180 ms) into www/assets/items/christmas_lights.png (170 x 57 a frame, stacked).
  drawXmas draws one frame across the tile's top (frame offset by the tile so a row doesn't blink together); with a
  neighbour, a piece of the same dark green wire runs from the string's peak (XMAS_PEAK 30 / 310 of 340) to the
  tile's edge at the peak's height, so a row is one garland. The bag / Shop icon is frame 0.
- Nov 13 2026 (owner: "is chat heavy on the database? make it cheaper and safe"; he asked about sending shouts to only
  some random players: NOT done, a Microphone costs 2,000 gold and /go needs everyone to see the same shout):
  - globalchat.js `gPoll`: the `global_chat` table is read every 8 s ONLY while the live 'global' topic is down
    (`Net.globalLive`, set by the channel's subscribe status in net.js `joinGlobal`); while it is up, every
    `GPOLL_LIVE_MS` (2 min) as a safety net, and when the panel opens (`gPoll(true)`, at most once every 10 s).
    Before, every online player read it every 8 s (~13.5M requests a month at 1,000 players x 1 h a day).
  - schema.sql `send_broadcast`: the whole server takes at most one shout every 10 s (GMs skip it; an advisory lock
    so two at once take turns), checked BEFORE `use_owned('microphone')`, so a refused shout uses no Microphone
    ("Someone just shouted! Try again in a few seconds"). Just this function: supabase/migration_2026-11-13_shout_limit.sql.
  - Run the migration (or re-run schema.sql).
- Nov 13 2026, later (owner's video: "the microphone doesn't trigger any more; fix the ceiling spotlight left / right,
  make one in the centre too; there's a bug, objects flying around"). GAME_BUILD '2026-11-13 d'.
  - FLYING OBJECTS: xmaslights.js asked `blockLayers()` (to know which canvas the lamp was on), but fish.js wraps
    blockLayers() to DRAW THE FISH TANKS (drawAquariums): every lamp drew all Fish Tanks + their fish again inside its
    flipped, turned transform (huge tilted tanks / glass / fish swinging with the lamp). Now `BLOCK_LAYERS.g`.
    Never call blockLayers() from a drawing function (it draws).
  - NEW block 513 `ceiling_spotlight_center` (Ceiling Spotlight (Center), aimed straight down, CEIL_SWAY like the
    others; `CEIL_SIDE` 0, so `isCeilSpot(t)` checks `!== undefined`; the lamp's side comes from `CEIL_BY_ID[b.id]`, not
    fg, so the place preview works). Music Pack + 2. schema.sql item_info 'basic' (also in the migration file).
  - SAVE FORMAT: blocks 510+ were saved as 509 (fgx tops out at 255) and came back as Octagon Wall Signs (the Ceiling
    Spotlights and Christmas Lights never survived a reload). worlds.js fgBytes / setFgBytes: fgx 255 + NEW `fgy` (one
    byte a tile, written whenever the world has a block 509+, 0 for 509) = 509 + fgy, so blocks go up to 764. Old saves
    (no fgy) read 509 as before. The server keeps fgy as it is (alock_guard / alock_restore only touch fg / bg / vari /
    fgx; a lock does not guard swapping one 510+ block for another, only placing / breaking). NEXT FREE BLOCK 514
    (468-470 still free). Lamps placed before this build were already saved as Octagon Wall Signs: place them again.
  - MICROPHONE: the shouts reached other players through the table read, not the live 'global' topic (when private
    channels were refused, net.js `privRT` false, 'global' is joined as a PUBLIC channel, but send_broadcast sends a
    PRIVATE message: never received). With the read every 2 min it looked broken. Now: GPOLL_LIVE_MS 30 s while live,
    and `Net.globalBroken()` (globalDead) puts it back to every 8 s for the session when a shout turns up in the table
    that never came live (older than 6 s), or our own shout doesn't come back live within 5 s.
- Nov 13 2026, later still. GAME_BUILD '2026-11-13 e'.
  - Owner asked for the Spotlight beams over the players, then took it back ("leave it"): the beams stay where they
    were (drawSetupBadges: behind the players).
  - SNOW over everything (owner): render.js draws `drawSnow()` near the end of the world pass (after the particles and
    floating text, right before drawWeatherFlash), so the flakes fall in front of the blocks, players and drops. Rain,
    sand and falling leaves still sit behind the world (top of render()).
  - SHOUT: one every 5 minutes per player (owner). globalchat.js `GSHOUT_WAIT`; when you shouted is kept per player in
    localStorage `balbtopia.gshout.<name>`; the wait counts down after the mic count (`gMicShow`, "3 mics · 4:12",
    ticking every second while the panel is open in SHOUT mode); placeholder says "once every 5 min". Server
    send_broadcast: the same 5 min per player (GMs skip it), error "You can shout again in 4:12" (also in
    migration_2026-11-13_shout_limit.sql, together with the 10 s whole-server limit). gShoutLeft / gClock / gShoutKey are
    FUNCTION declarations on purpose: chatSetMode('local') -> gMicShow runs while the file is still loading.
  - AMOUNTS (owner: numbers for how many of a block, bottom right): GMs see them too now (bag cells, hotbar, the item
    pop-up title, Info "Amount"); the old "GM bag shows no amounts" rule is gone. Still only for stacks of 2+.

- Nov 13 2026 (owner: "a bit bigger amounts, on the hotbar slots too and on floating items"). GAME_BUILD '2026-11-13 f'.
  Bag cells and hotbar `.n` 7px -> 10px (landscape-phone bag 6px -> 8px), white with a dark outline all round,
  z-index over the icon. Floating drops (render.js drawDropBox): the number 4.2 * Z -> 5.6 * Z (at least 9 px), round
  stroke joins. Still only stacks of 2+.
- Nov 13 2026 (owner: "put it inside the box, a thicker font"). GAME_BUILD '2026-11-13 g'. The amounts use Rubik 800
  (index.html Google Fonts link now loads Rubik 400;500;800): bag / hotbar `.n` var(--body) 800, 12px (landscape-phone
  bag 10px), right 3px / bottom 2px. Floating drops: the number sits INSIDE the drop box's bottom-right corner, size
  from the box (0.38 of it, 0.32 for 3 digits), '800 ... Rubik' with a dark round-joined outline.
- Nov 13 2026 (owner: "the floating one a little smaller, just right"). GAME_BUILD '2026-11-13 h'. Drop box number:
  0.31 of the box (0.26 for 3 digits), at least 7 px, outline fs / 4.
- Nov 13 2026 (owner: "Microphone 20k each; a shout reaches only 200 online players (worlds hold 30); 5 min wait after a
  shout"). GAME_BUILD '2026-11-13 i'.
  - Price 20,000 (globalchat.js SHOP + schema.sql shop_prices; the migration file updates the row).
  - REACH: send_broadcast picks the listeners itself: players online now (world_here, hello in the last 75 s, not
    banned, not the sender), the sender's world first, then random, at most `shout_reach` 200 (a constant at the top
    of the function; a GM's shout: everyone online). It stores them in `global_chat.to_ids` (sender included) and sends
    the shout (event 'g') to each one's own 'inbox:<id>' (+ the sender's, so the game sees it came back). RLS "global
    chat: read": only the sender and to_ids can read a row (old rows, to_ids null: everyone), so the backup table read
    can't leak it to the others. The shared 'global' topic is NOT used any more: net.js joinInbox listens for 'g' and
    sets `Net.globalLive`; `Net.joinGlobal` is a no-op kept for globalchat.js. No inbox (old server / public channels)
    = never live = the table every 8 s (it still only returns the rows meant for you).
  - The 5 min wait per player (and 10 s for the whole server) were already in (see above).
  - Tested on a local Postgres 16 with stubs: 300 online -> 200 + sender got it, all 19 others in the sender's world
    in, banned / offline players out, one Microphone used, a second shout refused ("You can shout again in 5:00") with
    no Microphone used, RLS: sender 1 / a listener 1 / a player not picked 0, a GM's shout reached all 299 + self.
- Nov 13 2026 (owner: "even just 100 online players, to save"). GAME_BUILD '2026-11-13 j'. send_broadcast
  `shout_reach` 100 (was 200; schema.sql + migration file), texts in globalchat.js say 100. Re-tested on the local
  Postgres: 100 + sender got it, all 19 in the sender's world still in, a player not picked can't read it.
- Nov 13 2026 (owner, with a screenshot: "a few minutes and I can shout again: 5 minutes, SHOUT switched off but LOCAL
  still works; smaller text over the head; in the LOBBY nobody chats, only commands; the Microphone droppable and
  tradable; the world key droppable too"). GAME_BUILD '2026-11-13 k'.
  - He was a GM, and GMs skipped the 5 min: now GMs wait too (globalchat.js gShoutLeft, server send_broadcast). While
    it runs, SHOUT mode greys out the box and Send (`.gform.wait`, gFormState / gPlaceholder: "You can shout again in
    4:57", ticking every second); LOCAL / FRIEND stay on. (gFormState / gPlaceholder / chatInLobby were written by a
    first try of this request that stopped when the session restarted; checked and kept.)
  - LOBBY: no chatting in any mode, for everyone, only /commands (globalchat.js gSend, social.js sendChat, server
    send_chat refuses 'LOBBY'); the box says "Only /commands in the LOBBY (/help)".
  - Speech bubble (render.js drawBubble): letters 4 * Z (was 5), lines 5.8 * Z, padding to match.
  - MICROPHONE droppable / tradable / mailable (noDrop gone). send_broadcast takes it out of the server BAG
    (bag_qty / bag_add, owned_items follows), so a picked-up or traded one works; the game then calls Bag.pull()
    instead of takeItem when the server bag is on (else bag.js would send the loss a second time).
  - WORLD KEYS droppable (not in the LOBBY): keys.js dropKeyFromSlot -> server drop_world_key(world, here) (holder_id
    null, dropped_in, only if you hold it and are in that world) -> a normal drop. Touching it: physics.js ->
    keys.js pickKeyDrop -> pick_world_key (only a player in dropped_in, first come) -> into the bag; "isn't here any
    more" = taken / dead: the drop goes away for everyone. get_world_key lets the owner take a NEW key while one
    lies somewhere (the dropped one dies). Vacuums skip keys. netDrop / applyWorld make the key item (ensureKey) for
    key drops; drop_ok accepts wkey_ ids. SECURITY FIX: use_world_key checked `holder_id <> me`, which a null holder
    (a dropped key) would have passed: now `is distinct from`.
  - All of it in migration_2026-11-13_shout_limit.sql. Tested on the local Postgres (bag mic, picked-up mic, no mic,
    GM wait, LOBBY chat refused; keys: drop elsewhere refused, pick from another world refused, using a dropped key
    refused, first picker wins, owner re-take kills the dropped one) and in headless Chromium (SHOUT greyed for 5:00
    after a shout with LOCAL still on, LOBBY chat refused, smaller bubble).
- Nov 13 2026 (owner: "Genie Teapot quests hard too: 200 of a block or 200 each, break 10k blocks, sometimes 2
  requirements; no gold reward, Balb Coins only; and in the Profile achievements, icons only, a pop-up on hover, dark
  until you get it; lots of them, from the game"). GAME_BUILD '2026-11-13 l'.
  - quests.js "the quests": a day = 1 or 2 PARTS (online the server's `quest_parts_for`, 350 in 1,000 days have 2;
    offline the same share from a hash). A part: any block (break 3,000 / 5,000 / 10,000, harvest 100-150 trees, plant
    200-300 seeds) or one item (send 200 of a block, send 50 of its seeds, break 250 of it, harvest 40 of its trees,
    plant 100 of its seeds); 2 parts are never the same thing, and 40% of 2-part days are "send 200 each" of two blocks.
    Items: farmable blocks (have a seed), rarity <= QUEST_MAX_R 20. Picked by `questBuild(day, name, parts)` with a
    seeded random (mulberry32 on the day + name + 'v2'), the same on every device. Progress `quest.n` / `quest.sent` are
    per part now (old saves: the one number goes to part 1). The pop-up lists each part with its bar; SEND sends every
    "send" part you have all of. Reward: 1 Balb Coin per part, nothing else (gold rewards and goldReward are gone).
  - Server: quest_kind_for always 'bc'; quest_parts_for(id, day); quest_today also returns `parts`; claim_daily_quest
    pays `parts` Balb Coins whatever the game asks for (old builds asking 'gold' get Balb Coins), after 15 min of play
    today per part (GMs not checked). quest_play_check stays for nothing. Tested on the local Postgres (1 part: refused
    at 10 min, paid 1 at 16; 2 parts: refused at 20 min, paid 2 at 31, old 1-argument call too; once a day).
  - NEW ui/achievements.js (see its header): 59 achievements in 3 tiers (bronze / silver / gold ring), icons = the
    game's own items (fall back to Dirt if an id is missing) or pictures made there (level stars, gold coin, Balb Coin,
    World Key, heart, skull). Lifetime counts wrap questTick / placeFx / splice / reel / die / applyTrade / gSendShout /
    enterWorldNow (+ achAdd('quests') from claimQuest); values read live for level, gold, Balb Coins, days, locked
    worlds, friends, different items, pets, wings, rides, World Key. Saved in the player save as `ach` { s, g, w }.
    Profile: "Achievements n / 59" grid under the character card; locked = grayscale + very dark; hover / focus / tap =
    a dark pop-up (name, tier, what to do, a progress bar "1,234 / 10,000" or "Unlocked"). New ones: a SYSTEM chat
    line (toast when the panel can't show); the first check after loading is silent.
- Nov 13 2026 (owner: "no slots for the achievements; a badge like the trophy, and a pop-up that lists them; draw the
  pictures differently, not paired with the items"). GAME_BUILD '2026-11-13 m'. achievements.js: the Profile grid is
  gone; a square badge button (`#pAch`, ACH_BTN_SVG, a gold medal on a ribbon, blue dot = how many unlocked) goes right
  after the trophy in levels.js `.prow`; it opens ACHIEVEMENTS (openAchievements: "13 of 59 unlocked" and a scrolling
  list, each row a badge, name, tier tag, what to do, a bar or "Unlocked"; locked rows dark). Badges are drawn there
  (achBadge): bronze = round medal, silver = shield, gold = 16-point star with two red ribbons; a dark middle with a
  16 x 16 symbol (ACH_GLYPH: pick, brick, sprout, tree, dna, fish, coin, gem, scroll, cal, lock, globe, moon, key,
  heart, swap, horn, chest, paw, wing, wheel, skull; drawn on its own canvas and scaled up without smoothing) or the
  level number (`num`). No item pictures any more.
- Nov 13 2026 (owner's video: "the tattoo is fine worn but jumping it's gone / he looks different, swimming too; the
  watch: jumping, the round face goes and only the black shows, back on landing; achievements listed like that but 6
  columns, the rest scrolls, bronze / silver / gold together; the world pop-up: recent visits"). GAME_BUILD '2026-11-13 n'.
  - topless.js: pictures that aren't the idle frame's shape (jump: the top drawn ~1.5x wider; swim: lying down) get the
    idle frame's chest stretched over their bare top's box (TOPLESS_TOP now has the idle top's height, 48), turned a
    quarter for swim (su = v, sv = 1 - u: the neck towards the head on the right). Only ink (255) and shading (254),
    only on the bare top; the body lines (253) are left off there (they looked like straps).
  - wrist.js: in the jump pictures a watch paints only its strap (no case, no wristFace, so no twinkle); landing
    brings the face back. Swimming unchanged.
  - achievements.js openAchievements: GOLD / SILVER / BRONZE groups, each a 6-column grid of badges (.achgrid), the
    groups scroll (.achscroll); hover / focus / tap a badge = the box under them (.achinfo) shows name, tier, what to
    do, bar or "Unlocked".
  - worldgrid.js: RECENT VISITS (`wgRecent`, WG_RECENT 6, newest first, no LOBBY), a 3-across row of blue bricks above
    the list (#wrecent, with "RECENT VISITS" / "WORLDS" labels), hidden while a name is typed; filled by an
    enterWorldNow wrapper, saved in the player save as `recent`.
- Nov 13 2026 ("is the achievements pop-up responsive on mobile?"). Checked in headless Chromium at phone sizes: portrait
  390 x 844 fit; landscape 844 x 390 / 740 x 360 cut off the Close button. style.css (end): in landscape with height
  <= 520px the badge area scrolls in max(96px, 100dvh - 248px), smaller gaps / info box. GAME_BUILD '2026-11-13 o'.
- Nov 16 2026 (owner: "the Factory Cutter: one cut = one click, like the scythe's hopping laser"): machines.js
  `cutterClick` (in cutterStrike, before the normal cut): a FULL ATM / Bait Basket / Fuel Tank the blade cuts into pays
  out, the same as clicking it (useATM and its wrappers, startPunch skipped, like autumnbeam.js autumnClick); an empty one
  is cut like any block (CUT_HITS). Only the actor's game does it.

- Nov 19 2026 (build '2026-11-19 a', owner: "use this as the default character itself"): the STANDING FRAMES of every
  skin are now the owner's blocky 32 x 35 sprite (`art-source/character/default_look.aseprite`: bald, white sando, navy
  shorts; walking legs from `walkleft.aseprite`), cut by `art-source/character/blocky_cut.py <root>` (reads the
  .aseprite files itself) -> `<skin>/idle_open|half|closed.png`, `punch_body.png`, `walk_stride_00..11.png`,
  `angry_face.png`, `arm_front.png`, and `mask_idle|punch|walk_00..11.png` (R shorts + shins, G feet). Mirrored (the
  sprite faces left), x6 whole pixels, feet on row 213, 1 px cut each side. Walking: the two sleeve layers swing from
  the shoulder in OPPOSITE directions, one full swing per 12-frame cycle; legs = walk frame 0 then 1. The replaced
  base_owner frames / masks are kept in `art-source/character/old_frames_base_owner/`.
  - `js/render/blockybody.js` (right after render.js): angry face = `angry_face.png`; talking mouth off for now.
    hudcard.js `PCARD_NECK` 10 (was 15.5).
  - Build '2026-11-19 b' (owner): the body frames have NO sleeves (cutting the punching arm out left bits behind);
    both sleeves (`<skin>/sleeve_back.png`, `sleeve_front.png`) are drawn by `blockySleeves` from render.js
    drawCharacter ('back' before the body, 'front' after the face), turned round their shoulders (`BLOCKY.back` /
    `front`, frame px): walking = opposite swing (`BLOCKY.swing`); punch / place = the FRONT sleeve (screen left when
    facing right) turns only CLOCKWISE from hanging down until it points at the block (x punchReach), then back;
    drawPunch is a no-op. Jumping: `js/player/blockyjump.js` (after jump.js) wraps jumpFrame -> sets `c._bj`
    ('up' / 'down') and returns -1 (the old jump_00..02 pictures are unused); render.js draws
    `<skin>/blocky_jump_up|down.png` (jump.aseprite's wide-eyed o-mouth face: looking up / down); going up both
    arms are raised in towards the chest (`BLOCKY.jumpUp`, both in front), falling they hang down.
  - NOT refitted yet (still placed for the old big head / body): hats, hair, face items, shirts, held tools and tool
    swings (SHOULDER / armParts), emote faces, /facejoke, sitting, swimming, dancing, sleeping, diapers.
  - Build '2026-11-19 c' (owner sent an updated jump.aseprite): going up, the feet are tucked in one row (the jump
    file's own shape is used for blocky_jump_up / down; falling = normal legs). Re-run blocky_cut.py after any change.
  - Build '2026-11-19 d' (owner's video of the look he wants + jump.aseprite with raised brows):
    - Punch / place: the front sleeve swings FORWARD (the short way) until it points at the block (was clockwise).
    - Going up: both arms thrown forward (`BLOCKY.jumpFar` -1.6 far arm straight out, `jumpNear` -2.4 near arm up by
      the face); falling: hanging; arms ease between poses (`BLOCKY.ease`, per player in `BLOCKY_ARM`).
    - Landing (`c._bj` 'land', jump.js LAND_CROUCH_MS): squashed on the feet (`BLOCKY_LAND` 1.18 x 0.8, outer
      drawCharacter wrapper in blockyjump.js), half-shut eyes (the blink frame).
    - Swimming: upright, no more drawSwimming: blockyjump.js wraps swimPose to always answer false and set
      `c._swim`; both arms circle forward half a turn apart (`BLOCKY.swimMs` 700), both drawn in front. (Capes,
      floaties etc. now treat a swimmer as not swimming.)
  - Build '2026-11-19 e' (owner): new default_look.aseprite (fixes a pixel left at the shoulder when an arm goes up;
    frames re-cut with blocky_cut.py). Softer jump: config.js GRAVITY / RISE_GRAVITY x0.72, JUMP_V / WING_JUMP_V /
    APEX_VY x0.85, MAX_FALL 810 (physics.js FALL_GRAVITY = RISE_GRAVITY follows); BURN_UP 400 -> 340. Measured in
    Chromium: same height (~94 px), up ~0.52 s, down ~0.56 s (about 18% slower each way).
  - Build '2026-11-19 f' (owner, dpickaxe.aseprite: how the pickaxe is held):
    - Pickaxes on the blocky body: held in the FRONT sleeve's hand, head down in front, handle across
      (`BLOCKY_AXE_MAP` = the file's 'axe' layer, recoloured per pickaxe from TOOLS head / handle, no outline), drawn
      under the front sleeve and turning with it (walk swing, punch). `blockyOwnsTool(id)` (= /pickaxe$/):
      render.js then skips drawHeldTool / drawToolSwing (no arm cut out of the body) for it. Other tools unchanged.
    - wear.js pickaxeSprite: the dark outline is gone (icons too), like the owner's diamond_pickaxe.png.
    - Swimming: the far sleeve stays BEHIND the chest (only the near one is drawn in front).
    - Walking: the sleeves swing a bit faster than the legs (`BLOCKY.swingSpeed` 1.35, from the smooth c.walkPh).
  - Build '2026-11-19 g' (owner: "every wearable weapon in the hand like the pickaxe, the handle straight"): every hand
    tool / weapon with TOOLS art (swords, axes, hammers, wands, chainsaw, pencil, flashlight, scythes incl. the
    Nocturn Scythe...) is held in the FRONT sleeve's hand (`BLOCKY_HAND` [0, 5.5] sprite px from the front shoulder),
    turned so the handle is LEVEL, pointing forward, head out in front, under the sleeve and turning with it (walk
    swing, forward punch swing). Tool pictures: grip GRIP, +45 deg (their handle is at -45), `BLOCKY_TOOL_LEN` 17
    world px; scythes: scyDraw with -SCY_HANDLE_ANG (and the crescent slash started from blockyTool, since
    drawToolSwing isn't called for them). `blockyOwnsTool` now = every TOOLS id except `BLOCKY_TOOL_SKIP` (Feather Bow,
    Guitar, umbrella, Water Gun, Fishing Rod, Spear, Dragon Hand, Boxing Glove, wrench), GUN_IDS and TWO_HAND (those
    keep their old drawing, still placed for the old body). Pickaxes keep their own drawn picture (`blockyIsPick`).
  - Build '2026-11-19 h' (owner: no stroke on the code-drawn weapons): `js/render/nostroke.js` (last before main.js)
    strips the dark outline off every TOOLS picture: held, swung, scythes, bag / hotbar / shop icons.
  - Build '2026-11-19 i' (owner): capes.js `CAPE_CLASP` false: no cape clasp (it sat on the new face). Outlines: only
    Common tools lose theirs (Flashlight, Pencil, Boxing Glove), the Guitar keeps 40% of its outline, every Uncommon
    and up tool keeps it; the pickaxes stay without (the owner's diamond_pickaxe.png).
  - Build '2026-11-19 j' (owner): no outline on the Leaf Glider (all 3 colours) and its trail petals: rides.js
    `mapNoOutline` takes the outline colour off the edge of LEAF_MAP ('a', drawn from `LEAF_MAP_CLEAN`) and of
    PETAL_MAPS ('0'). LEAF_MAP itself is unchanged (its size is still used for the feet / hover).
  - Build '2026-11-19 k' (owner): more tools held by the blocky front sleeve (`BLOCKY_TOOL_SKIP` now only Feather Bow,
    the rods, Dragon Hand, Boxing Glove, wrench):
    - Blue Umbrella: closed = shaft level forward in the hand; open in the air = the FRONT hand raised straight up
      (`blockyUmbOpen`, umbrella.js UMB_CUR / umbPaint), no extra arm: render.js skips emoArmPose / twoHandArm when
      the blocky sleeve holds the tool (`bOwn`). Paper umbrella, Guitar (under the front sleeve), Spear (hidden while
      thrown, handfx spearHide) like the other tools.
    - Guns (GUN_IDS: Water Gun, Laser Gun, Mega Water Gun): GUN_BIG / GUN_SIZE size, barrel level; shooting turns the
      front arm so the barrel points at the spot (front angle = the spot's angle); gunNoteTip notes the muzzle so the
      water / laser starts there. The Mega Water Gun is held in one hand on the blocky body.
    - render.js: bsl.tool is set when bsl is made (both sleeve calls know the tool).
  - Build '2026-11-19 l' (owner: "the blocks with a black stroke: use the 2nd colour before the stroke, a little
    darker, black looks bad; the character the same size as a tile"):
    - NEW `js/render/softstroke.js` (see the Files table): black block outlines become a slightly darker copy of the
      colour right inside them, in the world, the place preview, bag / hotbar / shop icons and the main door. Blocks
      with a coloured (not black) outline are unchanged. Tuning: `SOFTSTROKE` { dark, max, mul }.
    - config.js `CHAR_H` 32 -> 41: the blocky body (rows 46-214 of the 118 x 215 frame) is now 32 px tall = one tile
      (was ~25). Everything drawn with `sc = CHAR_H / FR.h` (hats, hair, sleeves, faces, Mannequin, Profile picture)
      grows with it; blockybody.js `BLOCKY_TOOL_LEN` = 17 * CHAR_H / 32 so held tools keep their size on the body.
      The hitbox (`P.w` 11, `P.h` 29) is unchanged, so 1-tile gaps still fit. Hats still sit a little above the head
      (they were placed for the old head before this build too: not refitted yet).
  - Build '2026-11-19 m' (owner: "the wings and capes lower, level with the character's shoulders"): NEW
    `js/wear/backfit.js` (see the Files table). Every wing (strips, open wings in the air, golden / crystal wings) and
    the back items move down 41 frame px; capes start at the shoulders and end at the feet. Hair, aura unchanged.
  - Build '2026-11-19 n' (owner: "breaking: the hand goes round like swimming; swimming the other way, counter-
    clockwise"): blockybody.js `blockySpin(c, u)` = the arm angle after u turns, always COUNTER-CLOCKWISE on the screen
    (flipped with c.face, since the picture is mirrored facing left: facing right the hand goes down -> forward -> up
    -> back). Swimming: both arms with it, half a turn apart (was forward in the character's own space, so clockwise
    on the screen facing left). Breaking (c.punch, not placing, not guns): the FRONT arm (with the held tool) goes
    once all the way round per punch (PUNCH_TIME), from hanging to hanging, so holding the button keeps it circling;
    placing still points the arm at the block. Checked: hand path bottom -> right -> top -> left for both facings.
- Build '2026-11-19 o' (owner: "changing clothes only the top changed, the white stayed: put it in the shirt colour;
  swimming facing right should be clockwise; delete all the hairs, I'll make new ones; delete every code-drawn hat
  too, and the beards and octopus beards"):
  - wear.js `BODY_BANDS.shirt` [98, 156] -> [98, 177]: the blocky body's white sando reaches row 176 (the shorts start
    at 178), so a shirt now covers all of it (standing, walking, jumping).
  - blockybody.js `blockySpin` = 2 pi u in the character's own space again: facing RIGHT the arms go CLOCKWISE on
    the screen, facing LEFT counter-clockwise (down -> back -> up over the head -> forward). Swimming and the
    breaking swing both use it.
  - DELETED (code, art, Shop rows, recipes, sets, server rows): every hair (the 32 WEAR hairs, Spiky Black Hair
    `hair_spiky_black`, Red Hair `red_hair`), every code-drawn hat (Top Hat, Santa Hat, Ski Cap, Rooster Hat, Baseball
    Cap, Old-Timey Hat, Frog Hat, Fire Head, Green Visor, TV Head, Red Riding Hood, Bridal Veil, Halo) and the
    beards (White Beard, Pirate Beard, Silver Full Beard, Octopus Beard, Golden Octopus Beard). Kept: the picture
    hats (Pirate Hat, Black Beanie, Leaf Headband, Space Helmet), the two mustaches (Long / Curly Mustache), Boss
    Shades.
    - Files removed: js/wear/hairstyles.js, js/wear/afro.js, js/art/wear_hats.js, js/art/wear_pixel_hats.js (and their
      script tags); pictures assets/items/hair_*.png, oldman_hair / oldman_beard.png, assets/sea/kraken_beard.png,
      pirate_beard.png (assets.js entries gone).
    - Edited: wear.js (WEAR entries, WEAR_ART painters, long-hair helpers, ANIM hot_head), blocks.js (red_hair),
      config.js (12 SPLICE lines, hair_spiky_black), farming.json (12 splices, 24 trees), shop.js, sets.js (sets keep
      their other pieces), oldman.js (only Boss Shades left), pirate.js (only the hat), musicset.js / goldsea.js (no
      octopus beards, not in FISH_DROPS), rvb.js (Ticket Master / Tatang wear none; not in the ticket exchange),
      spwai.js (bots are bald), hatfit.js (HAT_NO_HAIR / HAT_ON_TAIL empty, the machinery stays for new hairs),
      wear_face_back.js (white_beard), dyes.js (HS_RAMPS moved in from hairstyles.js; HAIR_STYLED empty, so no stove
      hair recipes until new hairs exist; the dye items stay).
    - schema.sql: their shop_prices rows, keep-list entries, spw_shop rows and item_info rows removed (RE-RUN it).
    - Old saves: applyPlayer / cleanInv drop unknown items from bags and worn slots; Display Boxes, Mannequins,
      floating drops and trees holding a deleted id show nothing (checked in headless Chromium, no errors).
- Build '2026-11-19 p' (owner: "remove the clothes too; the scythes' stroke: the colour of the 2nd pixel, a little
  darker"; answers: shirt / pants / shoes only; ALL of them, the Astronaut suit too; the scythes are NOT deleted, only
  their stroke changes):
  - DELETED every shirt, pants and shoe (100 items: wear.js, clothes.js and tees.js lists now empty, the painting
    patterns stay for new clothes; photo_wear.js Skull Tee / Cat Ear Hoodie; autumn.js leaf shirt / shorts / boots (out
    of the Autumn Chest); musicset.js Music Tee / Rocker Jeans / Rocker Sneakers / Holey Pants (out of fishing);
    spacesuit.js Space Suit / Space Boots), the 13 outfit sets (sets.js OUTFIT_SETS empty, machinery kept) and the
    files js/wear/floaties.js (swim rings), js/wear/diaper.js (render.js calls diaperFrame only if it exists),
    js/wear/topless.js (Tribal Tattoo) with their pictures (floatie_*, diamond/golden_diaper_*, dmask_walk_*,
    <skin>/diaper_walk_*, topless_tattoo, skull_tee, cat_ear_hoodie, space_suit_icon, space_boots_icon).
  - Astronaut Set = Space Helmet + Laser Gun now; `astroFull` is always false (no space jump on the Moons any more:
    normal gravity + one extra jump); the suit painting code is gone, the helmet code (face hidden, jump arms) stays.
  - Music Set = Guitar + Piano, Drum Set, Boombox. Level rewards: level 50 (Cat Ear Hoodie) removed, client and
    schema.sql claim_level_reward (70 / 80 / 90 / 100 left). Splash Wars: NPCs, AI bots and Tatang wear no clothes;
    the ticket exchange lost the swim rings, Hawaiian polos, Cargo Shorts (schema.sql deletes those spw_shop rows).
  - Recipes (7 in farming.json, 7 in SPLICE), shop.js rows, schema.sql shop_prices / keep list / item_info rows: gone.
    RE-RUN schema.sql.
  - softstroke.js: scythe strokes (see the Files table). Checked in headless Chromium: old saves with deleted clothes
    load (bag and worn slots cleaned), Shop tabs, Starter Pack pool, Mannequins, walking / jumping: no errors.
- Build '2026-11-19 q' (owner: "the scarves too, keep only the Royal Scarf; and remove the hats too"):
  - DELETED every scarf but the Royal Silk Scarf (11 scarves + the Red Bandana: wear.js entries, scarves.js styles;
    the scarf painter and the Royal Silk Scarf's reaper stay) and every hat that was left: Pirate Hat (js/wear/pirate.js
    removed, out of FISH_DROPS), Black Beanie (photo_wear.js list empty), Leaf Headband (autumn.js, out of the Autumn
    Chest), Space Helmet. Pictures gone: assets/sea/pirate_hat.png, assets/items/black_beanie.png,
    assets/items/space_helmet.png, assets/autumn/headband_s.png. Shop rows, schema.sql rows gone (RE-RUN it).
  - spacesuit.js is now only the Astronaut Set = the Laser Gun (Shop picture: the gun) and `astroFull` (false).
    asteroids.js laserGrant does nothing now; the MOONEVENT Mannequins only wear the crystal wings; the Splash Wars
    Ticket Master wears no scarf.
  - Not refitted yet: the Royal Silk Scarf's wrap is still placed for the old body (it sits over the blocky mouth).
- Build '2026-11-19 r' (owner, with a picture of the Golden Scythe in the hand: "the scythe a bit bigger in the hand so
  it looks fierce, and a little longer, every scythe"): blockybody.js `BLOCKY_SCY` { big 1.3, long 1.15 }: a scythe
  held by the blocky front sleeve is drawn 1.3x bigger round the hand and stretched 1.15x more along its (level)
  handle, so handle and blade both reach further; the grip stays in the hand, and the Nocturn / Furious tips (beam)
  follow since they are read from the transform. Icons and the scythe pictures themselves are unchanged.
- Build '2026-11-19 s' (owner, with a picture of the fire eyes sitting above the eyes: "put the flame ones right on the
  eyes; remove the glasses you made, and the mustaches"):
  - fire_eyes.js: both fires use the near eye's shape in 3 px cells (`FE_CELL`, was 4), centred on each blocky eye
    (`FE_EYES`: frame x 42-77 / 84-117, y 75-98), the round bottom on the eye's bottom row; icon crop [38, 142, 84, 84].
  - DELETED the code-drawn glasses (Shades, Big Glasses, Gold-Rimmed Glasses, X-Ray Specs) and both mustaches (Long /
    Curly Mustache): wear.js entries + painters, wear_face_back.js painters, the Ticket Master's shades, recipes (4
    SPLICE lines, 4 farming.json splices that made or used them), schema.sql rows (RE-RUN it). Kept: Boss Shades (the
    owner's picture), Red Visor and Laser Eyes (not glasses; the visor's reach and the Laser Eyes recipe stay).
- Build '2026-11-19 t' (owner's screenshot: the big Golden Scythe cut off under the feet; "don't cut it, keep the
  size"): shadow.js's off-screen character box (only SHADOW_BOX.b 10 px under the feet) now also holds a circle round
  the shoulder of the held tool's reach (`shadowToolReach(c)` in blockybody.js: hand + tool picture size, scythes x
  BLOCKY_SCY big x long, the Nocturn x REAPER_SCY_BIG), so the scythe shows whole while standing, walking and turning
  round when breaking. Sizes unchanged.
- Build '2026-11-20 u' (owner's wear.zip: rod.aseprite / knife: "add how he holds them; with the line in the water the
  arm raised a little, slanted, so the rod is up; a bite bends the rod's tip; a pop-up bar with a fish in it and a
  green bar you keep on the fish with left / right; the fish goes left and right at random; a progress bar for the
  catch"; answers: the knife is a NEW item from a recipe; his rod replaces the normal rod, Golden / Noah's Rod the same
  shape in their own style, no outline). NEW js/items/rodknife.js (see the Files table); pictures
  assets/items/held_rod.png, held_rod_golden.png, held_rod_noah.png, held_knife.png (cut from his .aseprite layers by
  art-source/items/held_cut.py <root>, his files in art-source/items/held/; stray rod pixels left of the blade removed), knife_icon.png (his knife.png).
  farming.json / SPLICE: Knife = Bolo + Iron Bars, tree 360 s. schema.sql item_info: knife / knife_seed common (RE-RUN).
  Fishing is otherwise as before (cast range, bait, 14-30 s wait, rewards); the old "click while it bites" is replaced
  by the catch bar.

- Build '2026-11-20 v' (owner's appearance.zip: swim_look / sit_look .aseprite + a screenshot: "swimming: only the face
  changes in water; sitting: looks like this; make the dirt block, the cave background and the lava simpler; the dirt
  green on top, not snow"):
  - NEW `art-source/character/look_cut.py <root>` (his files copied to art-source/character/swim_look.aseprite,
    sit_look.aseprite; VISIBLE layers only, same fit / skin tones as blocky_cut.py) ->
    `<skin>/swim_face.png` (only the face pixels that differ: puffed cheeks, held breath) and `<skin>/sit_look.png`
    (198 x 215 = frame + SIT_PAD; the brown shorts keep their colour on every skin).
  - render.js drawCharacter: while `c._swim` the swim face is drawn over the face (instead of the talking mouth;
    angry / joke / blank faces still win); blinking stays. blockybody.js `swimFace(skin)`, preloads swim_face / sit_look.
  - rest.js: `sitBody` = blockyImg(skin, 'sit_look') (the old sit.png + runtime recolour only without blockybody.js);
    `SIT_HEAD_CUT` 142 (blocky head, still the standing head so it blinks), `SIT_SEAT_ROW` 193 (bottom of the shorts),
    `SIT_BANDS` refitted, `SIT_HAND` [102, 184] / `SIT_HAND_BOX` [87, 172, 123, 190] (front sleeve's hand, mask read
    from porcelain sit_look.png).
  - NEW `art-source/tiles/simple_ground.py <www/assets/tiles>` rewrites dirt_0..2, cave.png, lava_0..3 (old ones in
    art-source/tiles/before_nov20/): dirt = two browns in wavy bands (repeat every 32 px, seamless), a thin dark edge on
    open sides, a GREEN grass cap with drips (`DRIP`, the same in every tile) on an open top, variants differ only by
    two specks; Cave Background = flat dark brown + a lattice of round darker dots; lava = the same waves in orange
    drifting 8 px per frame, a bright crust line on an open top. ground.js (rounded lava corners, underside crust) unchanged.
- Build '2026-11-20 w' (owner's wearables.zip: 15 t-shirts / polos, 6 shorts, 8 shoes / flip-flops, 3 shades, each a
  32 x 35 .aseprite on the blocky body with the piece on its own layer; "the t-shirt without the shorts, the shorts
  without the t-shirt, in the bag and when worn"; names picked by Claude):
  - His files: art-source/wear/pixel/<tshirt|pants|shoes|shades>/. NEW `art-source/wear/pixelwear_cut.py <root>` ->
    `www/assets/wear/<id>/` idle / walk0 / walk1 / up / sit .png (198 x 215 = frame + 40 px each side), shirt
    sleeve_back / sleeve_front (cut like the bare sleeves), icon.png (the piece alone, 1 px). A shirt replaces the
    sando (an open polo shows skin), shorts replace the navy ones; skinned pieces (open polos, kung fu shirts) have
    per-skin pictures `<pose>_<skin>.png`. Sitting: shirt above the belt + sleeves, the sitting shorts / shoes
    recoloured from the piece's colours. Meta printed to art-source/wear/pixelwear_meta.json.
  - NEW `js/wear/pixelwear.js` (after oldman.js): `PXW_LIST` (id, name, slot, rarity, gold, desc), addWear + SHOP
    (WEAR tab) + WEAR_ICON getters; wraps `outfitBody` (pose from the frame key: walk_<skin>_<n> -> walk0 / walk1,
    *_bjup -> up, a 198-wide frame -> sit, else idle; the old colour painting gets the clothes taken out of eq);
    shades are WEAR_ART (Eyes slot). blockybody.js `blockySleeve(..., c)` draws `pxwSleeve(c, name)` over each sleeve.
  - Items: Midnight / Brown / Gray / Green / Orange / Pink / Red Tee 800, Smiley Tee 2,000, Black / White Button Polo,
    Charcoal / White / Red Open Shirt 2,500, Black / White Kung Fu Shirt 5,000 (Rare); Black / Blue / Lime / Orange /
    Red / White Shorts 600; Black / Charcoal Sneakers 1,500, Retro Sneakers 3,500 (Rare), Black / Gray / Green /
    Orange / Red Flip-Flops 400; Black / Green / Yellow Shades 2,500. schema.sql: shop_prices rows, keep list,
    item_info rows (RE-RUN it).
- Build '2026-11-20 x' (owner's burst-fade.aseprite, layer 'hair'): Burst Fade (`burst_fade`, Hair slot, Rare, Shop
  5,000 gold) in pixelwear.js `PXW_LIST`, drawn as WEAR_ART like the shades (the head is in the same place in every
  pose: standing, walking, jumping, sitting, swimming). His file: art-source/wear/pixel/hair/; pixelwear_cut.py
  category 'hair'. schema.sql rows added (RE-RUN it).
- Build '2026-11-20 y' (owner's screenshots: sitting on a couch the rod lay flat; on a ride the front sleeve / weapon
  went behind the ride): "sitting, the rod should still slant; on a ride the sleeve / hand holding the weapon must
  overlap the ride":
  - look_cut.py also writes `<skin>/sit_noarm.png` (sit_look without the front sleeve); rest.js `sitBody` uses it and
    drawResting draws the FRONT sleeve with blockybody.js `blockySleeves(pc, 'front', ...)` (same shoulder / angles
    as standing: fishing ROD_HOLD slant, cast / reel swings, punch spin, held tools via blockyTool). Tools the blocky
    sleeve holds skip the old sitting arm (`drawSitTool`, drawToolSwing); BLOCKY_TOOL_SKIP ones still use it.
    pixelwear_cut.py: the sit pictures no longer bake the shirt's front sleeve (pxwSleeve draws it on the turned sleeve).
  - rides.js: `blockySleeves(c, 'front', ...)` is wrapped with rideLater (noted in pass 2, drawn after, uncut, over
    the ride), like drawArmWithTool / drawPunch: horse, car, truck, harvester, carpet, leaf, cloud.
- Build '2026-11-20 z' (owner's hair.zip: 6 more hairs; burst-fade.aseprite in it is the same file as before):
  Wild Fade (`wild_fade`, burst-fade-2) and Wild Side Part (`wild_side_part`, burst-fade-3) Rare 5,000; Red Wild Fade
  (`red_wild_fade`, burst-fade-red-2) and Red Side Part (`red_side_part`, burst-fade-red: the one with the parting
  line) Rare 6,000; Bob Cut (`bob_cut`, girl-hair) Uncommon 4,000; Good Boy Cut (`good_boy_cut`, goodboy-hair)
  Uncommon 3,000. pixelwear_cut.py: a hair is the visible layer whose name starts with 'hair' (girl-hair uses
  'hair2', goodboy-hair 'hair2 Copy'). schema.sql rows added (RE-RUN it).
- Build '2026-11-20 z2' (owner's white-hair.aseprite, girl-hair-yellow.aseprite): Silver Wild Fade
  (`silver_wild_fade`, Rare 6,000) and Golden Bob Cut (`golden_bob_cut`, Uncommon 4,500) in pixelwear.js / cut
  script / schema.sql (RE-RUN it).
- Build '2026-11-20 z3' (owner's set-1.aseprite, updated once, + assorted-shoes-2.aseprite; "from set-1 only the mask
  and the t-shirt; with the mask on the hair is gone"):
  - Shadow Hood (`shadow_hood`, Head slot, Epic 8,000, `hideHair: true` -> photo_wear.js hides the worn hair): the
    'mask' layer above the shoulders (rows < 23), WEAR_ART like the hairs. Shadow Robe (`shadow_robe`, Shirt, Epic
    8,000): 'costume' + the mask layer's red line below the head (rows >= 23) + the file's sleeves. The file's
    shades layer is not used. Cloud Sole Sneakers (`cloud_sole_sneakers`, Rare 3,500): assorted-shoes-2 (gray soles).
  - pixelwear_cut.py: ITEMS keys may be 'file#part' (set-1#hood / set-1#robe); icon of a shirt built from cels.
    pixelwear.js: PXW_LIST rows take a 7th `extra` (addWear fields), `PXW_ART_SLOTS` face / hair / hat.
    schema.sql rows added (RE-RUN it).
- Build '2026-11-20 z4' (owner: "the weapon should overlap the mask; the ATM: when it shows $ a click gives coins and
  doesn't break it, it breaks only when empty ('ATM' on the screen)"; set-1.aseprite updated 3 more times):
  - render.js drawCharacter / rest.js drawResting: the blocky FRONT sleeve + held tool now come AFTER drawWorn, so a
    raised weapon / the fishing rod is in front of hats, the Shadow Hood and hair.
  - atm.js `atmPress` (pointerdown count, capture) / `atmHoldOn` / `atmHeld`: actions.js act() — after a full ATM paid
    out to your click, the punches repeating while the SAME press is held do nothing to it (before: held down, it paid
    and then broke ~1.5 s later). A new press on the empty ATM punches it as before (6 hits). Tested offline.
  - set-1: the red line is now in the 'costume' layer, the mask layer is only the hood (rows 3-23, a collar row 23
    and two pixels inside added). pixelwear_cut.py `HOOD_ROWS` 24 (mask rows below go to the robe, none now).
  - Factory Cutter: tested offline, still cuts (dirt gone after 2 cuts); asked the owner what he meant.
- Build '2026-11-20 z5' (owner: the Factory Cutter "should not break blocks any more"): machines.js cutterStrike no
  longer punches blocks (the CUT_HITS hitBlockAt loop is gone): a cut only harvests a ripe tree or pays out a full ATM /
  Bait Basket / Fuel Tank (cutterClick); an empty one is left alone. `cutterSide` prefers a tree, then a full ATM-like,
  then empty air. Item desc updated. (cutterMayCut / CUT_HITS are unused now.) Blade still kills players. Tested
  offline: dirt stays after 4 cuts; a full ATM pays 1 drop then is not hurt.
- Build '2026-11-20 z6': owner's set-1.aseprite again (a hole in the hood filled); Shadow Hood pictures re-cut.
- Build '2026-11-20 z7' (owner's hoodie.aseprite + hoodie-nohair.aseprite: "with a hair on, use the one with the
  transparent part: the hair shows only there, the rest of the hair hidden; with no hair, the nohair one"; "the whole
  t-shirt, the hood and the sleeves" = one item, in the shirt slot): Gray Hoodie (`gray_hoodie`, Shirt, Uncommon
  4,000, hideHair). pixelwear_cut.py part '#hoodie': 'tshirt' + sleeves as a shirt, plus hood_idle.png (mask layer of
  hoodie.aseprite), hood_nohair.png (mask of hoodie-nohair.aseprite), hood_hole.png (the face opening: inside the
  ring, flood fill from the edge); icon includes the hood. pixelwear.js `PXW_HOOD`: a drawWorn wrapper put on at
  DOMContentLoaded (outermost): face pieces, the hair alone on a canvas cut to hood_hole (destination-in), the hood,
  a hat, then the eyes slot. schema.sql rows added (RE-RUN it). Tested: no hair / 5 hairs / sitting.
- Build '2026-11-20 z8' (owner: "a line shows between the hair and the hoodie"): hood_hole.png now also covers the
  hood's DARK inner outline pixels next to the opening (sum of rgb < 300), and pixelwear.js draws the hood FIRST and the
  hair over it (cut to hood_hole): the hair runs straight into the gray; where there is no hair the outline stays.
- Build '2026-11-20 z9' (owner updated hoodie.aseprite + hoodie-nohair.aseprite: gray outer outline, dark inner one):
  re-cut. hood_hole is now found per row (between the hood's left and right side, minus the hood) instead of a flood
  fill (which found no opening in the new hood: hair didn't show). Tested: no hair / 5 hairs / sitting.
- Build '2026-11-20 z10': owner's final hoodie.aseprite + hoodie-nohair.aseprite (body: 'tshirt' rows 24-27 and both
  sleeves' shoulders redrawn; the hood unchanged); Gray Hoodie re-cut, tested no hair / 5 hairs / sitting.
- Build '2026-11-20 z11' (owner's scarf.zip + cap.aseprite; "the Royal Silk: remove the old one, make it the
  green-black scarf with the royal effects, add a glow"; "the cap like the hoodie, but hair only below the cap"; the
  file's hidden plain 'Cap' layer not used):
  - Royal Silk Scarf (`royal_silk_scarf`, same id: owners keep it, scarfreaper.js's reaper stays) is now the owner's
    green-black pixel scarf (pixelwear.js, Neck slot, Epic 15,000) + glow.png (green, blurred, pixelwear_cut.py) drawn
    under it pulsing (`PXW_GLOW`, in the DOMContentLoaded drawWorn wrapper). Its old wear.js / shop.js entries and its
    scarves.js painted style are gone (SCARF_STYLES is empty now).
  - Black Silk Scarf / Crimson Silk Scarf (`black_silk_scarf` / `crimson_silk_scarf`, Uncommon 3,000) from
    black-scarf / red-black-scarf. Trucker Cap (`trucker_cap`, Head, Uncommon 2,500, hideHair): layer 'Cap2';
    `PXW_CAP_HAIR`: the hair is cut to hair_hole.png (under the cap's lowest pixel in each column) and the cap drawn
    over it (no hatfit lift). pixelwear_cut.py categories 'scarf' (layer 'Scarf') and 'cap' (visible 'Cap*').
  - schema.sql rows for the 3 new items (RE-RUN it).
- Build '2026-11-20 z12' (owner: "it looked bad, what you did before was fine"): the Trucker Cap is back to a normal
  hat on the hair (no hideHair; hatfit.js lifts it onto the hair like any hat). `PXW_CAP_HAIR` is empty and
  pixelwear_cut.py `CAP_HAIR_HOLE` is empty (no hair_hole.png); the mechanism is kept for a later hat.
- Build '2026-11-20 z13' (owner: the scarves sat too far forward; "I moved the character itself in those files, follow
  the look in the zip"): in his scarf files the BODY is 4 px left of the default body. pixelwear_cut.py `align()`:
  every file's layers are moved by the offset between its 'shape' layer and default_look's (best overlap, here +4, 0)
  before cutting, so a piece sits on the game's character as in his file (prints the files it shifts). Re-cut.
- Build '2026-11-20 z14' (owner: "change this on the rod: the shrimp, snail and worm tied at the middle", the red /
  white float): fish.js drawFishing: while the line is out (cast / waiting / biting / coming back) the BAIT you cast
  with (`fishing.bait`: fishing.js baitPic, the worm wriggling) hangs on the line's end instead of the float,
  `BAIT_SIZE` 13 world px, centred on the line's end, swaying (jerking on a bite), head away from you, with the line
  wound twice round its middle. No bait known = the old float. The rod's own hanging float (not cast) is unchanged.
- Build '2026-11-20 z15' (owner: "the worm is fine, the snail and shrimp look off"): fish.js — the worm unchanged;
  the snail / shrimp now HANG from the line by the top of their body's middle (`baitTie(id)`: the middle column of
  the bait picture's pixels, the first row there with 4 solid pixels in a row, so feelers don't count), with a small
  loop of line round that spot instead of the two strokes across.
- Build '2026-11-20 z16' (owner: "on the body itself like the worm, the strokes accurate, tie the line there"): fish.js
  snail / shrimp are tied like the worm, two wraps of line across the body, at fixed spots `BAIT_TIE` (64 px picture
  px, from paintSnail / paintShrimp): snail's foot under the front of the shell (24, 52), shrimp's middle segment round
  its curl, each with its thickness and the direction across the body. (baitTie / BAIT_TIES removed.)
- Build '2026-11-20 z17' (owner's expressions.zip: dead / nice / sleep / troll; "the thumbsup becomes /nice"; "the
  sleep Zzz without outline"; "only the head shows in the bed and the bathtub"; "/nice: the arm turns clockwise to
  9 o'clock, then back counter-clockwise when done"):
  - look_cut.py writes `<skin>/expr_<dead|nice|sleep|troll>.png` (face pixels that differ from the standing frame,
    sprite rows 7-22, per skin tone; files in art-source/character/expressions/); blockybody.js preloads them.
  - emotes.js: /thumbsup renamed /nice (EMO_MS / EMO_CODE / EMO_STILL; net code 1 kept); drawEmoFace: /nice = his
    nice face, /sleep = his sleep face (no painted snore mouth); the old cut-off raised arm (emoArmPose) is /omg only
    now; a blockyTarget wrapper turns the blocky FRONT sleeve to -PI/2 (level across the chest, 9 o'clock on his
    left-facing sprite) in NICE_UP_MS 320, holds, and back down in the last 320 ms. emoZzz: no outline. social.js help.
  - render.js: /troll = his troll face (jokeFace 'troll' -> expr_troll; /facejoke unchanged); drawDead uses his dead
    face (X eyes) instead of weakFace.
  - rest.js beds: his sleep face on the lying body, Zzz without outline, and the bed's blanket (`BEDS[id].blanket`
    colours) drawn over the body from `BLANKET_ROW` 140 (the blocky chin) down: only the head shows.
  - bath.js: `BATH_CHIN_ROW` 140: the blocky chin goes where the old chin (row 101) was, just over the water: the
    whole face shows (it was under the water up to the hair).
- Build '2026-11-20 z18' (owner: "/sleep standing should also show only the head"): emotes.js sleep sway wrapper draws
  a blanket (`SLEEP_BLANKET`, the Bed's colours, folded top edge) over the body from rest.js `BLANKET_ROW` 140 down
  (frame top from drawCharacter's `bald`), inside the sway; the hand tool is hidden while sleeping (a copy of c with
  hand / Hand slot null).
- Build '2026-11-20 z19' (owner's picture of the old in-bed look: "use the bed like this"): rest.js beds no longer lay
  the body down: upright like the bathtub, the sleep face on, the BED'S OWN PICTURE (decoCanvas(id)) drawn over the
  body, the chin at `bedChinY(id)` (the bed picture's highest pixel + BED_TUCK 1.5 world px): the whole face shows over
  it. The z18 blanket rectangle is gone. emotes.js /sleep standing: a Bed picture over the body the same way, the
  sleeper lifted so the bed stands on the ground (no tool in the hand).
- Build '2026-11-20 z20' (owner: "wrong, the character's head goes OVER the bed, like my picture"): rest.js beds draw
  the BED first, then `bedHead()`: only the head over it (the body picture cut off at the chin, chin on the blanket
  line `BEDS[id].top` * 2 world px), sleep face, worn head things. bedChinY / BED_TUCK removed. emotes.js /sleep
  standing: the Bed on his spot, then bedHead (drawCharacter isn't called: it draws his name tag itself; no tool).
- Build '2026-11-20 z21' (owner: "the head a bit smaller, and the blanket over the head too"): rest.js `bedHead(c, body,
  cx, sc, k, bedId, bedX, bedY, blanketY)` draws the bed, the head `BED_HEAD` 0.8 the size (scaled round the chin),
  chin `BED_SINK` 3 world px under the blanket line, then the bed picture again from the blanket line down OVER the
  head; returns the bald top (Zzz / name tag). Used by beds and /sleep standing (emotes.js).
- Build '2026-11-20 z22' (owner: "raise the head a little, up to the neck"): rest.js `BED_SINK` 0 (was 3): the
  blanket line is right at the chin, the whole face shows over it.
- Build '2026-11-20 z23' (owner's picture "like this"): rest.js `BED_SINK` 1.5 world px: the mouth just over the
  blanket, the chin under it.
- Build '2026-11-20 z24' (owner's bedsleep.png, 32 x 35: "like this", the head over his own red bed): look_cut.py cuts
  it (art-source/character/bed/bedsleep.png) into www/assets/character/bed_back.png (pillow / headboard, right of the
  face, above his blanket row 18) and bed_front.png (blanket + bed: every non-skin pixel from row 18 down), fitted
  like the body (198 x 215, IMG.bed_back / bed_front). rest.js `bedSleep(c, cx, feetY, sc)`: back, then the
  character's own head (closed frame, sleep face, hair / hat) moved BED_HEAD_DX 2 / DY -5 sprite px (where his
  picture has it), cut at his blanket row, then front. Used for the Bed (feet on the tile's bottom + FOOT_SINK) and
  /sleep standing (emotes.js; name tag 12 px over it). The Hospital Bed still uses bedHead (its own tile picture).
- Build '2026-11-20 z25' (owner: "the other bed the same as the red one"): the Hospital Bed uses his bed picture too,
  recoloured by look_cut.py `HOSP` (red blanket -> light blue, wood -> light gray metal) into bed_back_hospital.png /
  bed_front_hospital.png (IMG keys). rest.js `BED_PICS` (bed / hospital_bed -> back, front), `bedSleep(..., id)`.
- Build '2026-11-20 z26' (owner, Nov 21: "/sleep: he just sleeps standing; that bed look is for staying on the Bed
  block"): emotes.js /sleep standing is back to the plain doze (sway round the feet, his sleep face, Zzz without
  outline, tool kept); no bed / blanket. The Bed / Hospital Bed blocks keep bedSleep.
- Build '2026-11-20 z27' (owner's screenshots: sleeping on the Bed block still showed the old blanket dome): the real
  sleep in a bed (`P.rest.k === 'sleep'`) is drawn by blocks/beds.js's drawResting wrapper (rest.js's own lying branch
  is only reached by other kinds; my tests had used k 'lie' and missed it). beds.js now calls rest.js `bedSleep(c2,
  tile middle, tile bottom + FOOT_SINK, sc, r.id)` (his bed picture; hospital recoloured) instead of its dome +
  BED_FRONT, Zzz without outline; still no aura / wings / tool while asleep. Tested by standing still on the bed.
- Nov 21 2026 (owner, with pictures): GAME_BUILD '2026-11-21 a'.
  Catch bar (items/rodknife.js): the fish never stops, it swims on to new targets with a wiggle (`MG.wig`).
  Hotbar (ui/ui.js): 4 slots, HOTBAR_SIZE 5 / HB_FIRST 2; slot 1 (index 0) = punch <-> wrench toggle (`hbToggle`),
  keys 1-4; index 1 is never drawn. A new picked-up stack goes on the first free slot 2-4 (addItem wrap in ui/dock.js).
  Dock (ui/dock.js + css/dock.css): #dock = handle (3 dots, lying) + #hotbar + #inv as a drawer under it. Drag the
  handle up to open (snaps), tap it to open/close; old #bag button and the bag header hidden. Right column inside the
  drawer: Info / Use / Drop / Trash / Shop / Search (they call aInfo / aUse / aDrop, askTrash, shopBtn, bagSearchBtn).
  Tapping a bag slot = openPop replaced: selects it (highlight), no pop-up, puts a placeable item in your hand.
- Nov 21 2026 build b (owner): drawer = categories in a column on the LEFT (blue like the right buttons, open one gold),
  search box on top, only the slots scroll, open drawer flush with the screen bottom (dock.css / dock.js `.dleft`).
  In the air (jump, fall, vines, stairs) the feet go up and down like walking: render.js draws the walk frame
  (time-based `wf`) with only the jump face pixels over it (blockybody.js `blockyAirFace`); the arms keep the jump pose.
- Nov 21 2026 build e (owner): /dance = the /nice smile (render.js, c._dance set by jump.js), the arms circle like
  swimming but the other way, half a turn apart (blockybody.js BLOCKY.danceMs), the body bobs up/down and steps
  left/right (jump.js danceShift, DANCE_SWAY / DANCE_BOB; was a tilt). Going up in a jump: both sleeves at jumpNear
  (same as the weapon sleeve, ~1 o'clock). The air face is the jump picture's whole head (rows < BLOCKY_NECK_ROW 142).
  worlds.js visibilitychange: `typeof account` guard (auth.js loads later).
  Build f: /dance no longer steps sideways: it stays in place and turns (faces left, then right) while bobbing.

- Nov 21 2026 (builds k-o, owner):
  - The "fix merge conflicts" commit had left `<<<<<<<` markers in 7 files (render, ui, blockybody, jump, emotes,
    rodknife, errors): resolved to the Nov 21 side (d69768b). Check with the node --check line above before committing.
  - Dock (ui/dock.js, css/dock.css): hidden on the landing page (`body.landing #dock`); stuck to the bottom edge like
    the chat tab (no bottom border / corners); z-index 2, UNDER every pop-up and window (was 20: it covered Unequip).
    Closing slides down the same way it opens, reversed (`DOCK_MS` 220, `.open` kept till the end; the bag is shut at
    once and only stays drawn while sliding: `#inv.closing`); dragged to the bottom it shuts by itself.
  - Autumn Cape deleted (autumn.js: item, Cape slot, chest prize; purged from drops / Display Boxes / Mannequins /
    Vending on world load; bags clean themselves via cleanInv). schema.sql rarity row removed: RE-RUN schema.sql.
  - default_look.aseprite: owner's new one (a shading pixel on each hand); re-cut with blocky_cut.py (only the
    sleeve_back / sleeve_front pictures changed).
  - MANNEQUIN = owner's gray dummy (`art-source/character/mannequin.aseprite`, the player's exact shape with a face and
    both hands), cut by `mannequin_cut.py <root>` into `assets/character/mannequin/` (idle_open = body without sleeves,
    sleeve_back / sleeve_front, idle_full for the icon). display.js `mannBody`: clothes are put on the porcelain body as
    before, every other pixel becomes the dummy's; `mannSleeve` draws both sleeves hanging (pixel-shirt sleeves over
    them), a blocky-held tool goes in the front hand (`blockyTool`). A pixel outfit still loading is no longer cached.
  - Build p: DAY AND NIGHT = the default weather (`world/daynight.js`, right after weather.js; no Weather Machine on,
    in a world). One cycle `DN_CYCLE_MS` 24 min on Date.now (everyone sees the same time): 0 sunrise (sun at the right,
    behind the mountains), 0.08 full day, 0.46 sunset, 0.54 sun down behind the mountains at the left, 0.60 full night,
    0.97 dawn. Sun = drawn disc + glow on an arc right -> left, orange -> white-yellow -> orange-red. Backdrop: the
    sunset range / clouds (`mountLay(null)`) with the blue day ones (`mountLay('sunny')`) faded over them (`DN_DAY`),
    darkened at night on a screen canvas (`DN_NIGHT`); stars (concert.js NIGHT_STARS) and the owner's moon (nightImg)
    from the top right to the left. World: render.js calls `drawDayNightLight` after drawWater: a warm tint at sunrise /
    sunset (`DN_WARM`), at night darkness `DN_DARK` 0.66 with a soft fading light (`DN_LIGHT_R` 4.6 tiles) cut round
    every character (you and the other players). Test: `DN_TEST_T = 0..1` in the console (null = the clock).
  - Build q (owner): day/night mountains BIGGER (`DN_MOUNT_W` 1.8 screens per picture, about 3-4 mountains showing),
    each picture's foot (`DN_MOUNT_FOOT`: the row where it turns into one flat colour) on the ground line (or the
    bottom of the screen), so the flat colour and the doubled seam don't show; the highest peak (`DN_MOUNT_PEAK`) stays
    on the screen. Blue mountains WITHOUT strokes: `art-source/background/mountains_nostroke.py` (reads the original
    `mountains_stroked.png`; also used by the Sun / Snow Machines). The SUN is now the Sun Machine's own sun cut from
    sun.webp (`dnSunPic`, round its disc at `DN_SUN_AT`, `DN_SUN_SIZE` 0.6): the sunset's orange one low, the Sun
    Machine's yellow one higher up. The moon is the Night Machine's (nightImg 'moon'). LIGHT BLOCKS at night: `DN_LIGHTS`
    (torch, lanterns, lamps, fireplace, campfire, lava, magma, neon_*, glowing_* crystals, glow block, firefly jar,
    christmas lights, spotlights, disco, holograms, laser gates: [colour, radius in tiles]) cut the same soft light out
    of the darkness as a character, plus a soft glow in their colour ('lighter'); one cached sprite per colour
    (`dnSprite`), only tiles on the screen, at most `DN_MAX_LIGHTS` 160.
  - Build r (owner: "the moon like the Night Machine's lighting"): the day/night moon is the Night Machine's size
    (0.3 of the backdrop height) and glow, drawn IN FRONT of the clouds and behind the mountains, never cut off at the
    top; the world's night darkness leaves it bright (`DN_MOON_HOLE`: its soft bright spot minus the mountains in front,
    cut out of the darkness like a light).
  - Build s (owner: "it grows when jumping; a fixed size, bigger, lower"): the mountains' size no longer depends on the
    camera (it was capped by where the ground was on the screen): `min(DN_MOUNT_W 2 screens wide, DN_MOUNT_MAXH 1.75
    screen heights)`; their foot sinks `DN_MOUNT_SINK` 0.12 of the picture's height under the ground line.
  - Build t (owner: "lights must not add up, only combine; many lights = the brightness and colour of one"): night
    lights are drawn as OPAQUE pictures with 'lighten' (each pixel keeps the brightest light, never the sum):
    grey canvas = how much light (`dnGrey` by strength, + the moon's spot), then the darkness canvas = the night colour
    (`DN_NIGHT_MUL`) screened with it, put on the world with 'multiply'; colour canvas = the strongest light colour per
    pixel (`dnTint`), put on with 'screen'. Measured: 6 torches together = exactly the light of 1 under them.
  - Build u (owner: "the dirt looked see-through, the mountain showed in it; other blocks too"): the moon's bright spot
    lit every block in front of the moon (only the mountains were cut out of it). Now every tile with a block or a
    background wall (`fg[i] || bg[i]`) is cut out of `DN_MOON_HOLE` too, so only the open sky round the moon stays bright.
  - Build v (owner: "the mountain changes as if swapped; use ONE mountain so the colour change looks good"): day/night
    now uses ONE picture each for the mountains (bg_mountains, no strokes) and clouds (bg_clouds_plain); the sunset look
    is the same picture recoloured by brightness (`dnRecolored`, ramps in `DN_RECOLOR`: the owner's sunset range colours
    / peach clouds), so day <-> sunset only changes colour, never shape. (The Sun / Snow / Fall machines are unchanged.)
  - Build w (owner: "the line where two lights meet shows; just combine, same colour, a bit lighter"): the 'lighten'
    (per-pixel max) of build t left a crease where two lights met. Now each light is a soft see-through picture laid
    normally (grey canvas: white over black = 1 - (1-a)(1-b); colour canvas: the colour over nothing), so they blend
    smoothly, never past white, and same-colour lights stay that colour. Lights a bit brighter (strength 0.97 blocks /
    0.92 characters, fuller middle, colour up to `DN_TINT_MAX` 0.45). A character in a light is lit and tinted by it.
  - Build x (owner: "the blocks have a square shadow; only their picture, not the empty part"): blocks in front of the
    moon are cut out of `DN_MOON_HOLE` by their own pixels (render.js's `blockLayers().cv` of this frame), not by whole
    tile squares; background walls still cut their tile. Vines / signs / platforms leave no dark square on the moon.
  - Build y (owner): day/night MOUNTAINS = his Alpine panorama (`art-source/background/alpine_source.png`, cut by
    `alpine_cut.py` into `assets/background/alpine_mountains.png`, 2119 x 651, clean straight sides for the mirrored
    repeat; `A.bg_alpine`). Fixed size (`DN_MOUNT_W` 1.7 screens wide, at most `DN_MOUNT_MAXH` 0.8 screens tall), the
    hills' foot `DN_MOUNT_SINK` under the ground line (or the screen bottom), and under it the picture's bottom colour
    (`dnBottom`) down to the BEDROCK, so caves never show empty sky. Sunset = the same picture recoloured
    (`DN_RECOLOR.bg_alpine`). The sun's low point is behind these mountains, its high point at least 16% down the screen.
    Lights: a switched-off block (`vari & ANIM_OFF`, canStopAnim: a clicked-off torch, campfire, floor lamp...) gives no
    light; no more flame flicker; softer (`DN_BLOCK_LIGHT` 0.78, `DN_CHAR_LIGHT` 0.8, `DN_TINT_MAX` 0.32).
  - Build z (owner: "the bedrock is where the mountain's bottom starts, even if dirt hides it; bigger, so from up top some
    still shows"): the Alpine mountains are a FIXED size in world tiles (`DN_MOUNT_TILES` 14, so they scale only with
    the zoom). Camera at the ground: the foot just under the ground line (`DN_MOUNT_SINK`); as the camera goes down the
    picture slides down with it, and at the deepest camera its foot is on the top of the bedrock row (in between its
    lower part is behind the dirt). The big peak (`DN_MOUNT_MID` 0.53 of its width) is in the middle of the screen at the
    main door. (Tried: bottom fixed on the bedrock at all times; the picture had to be ~57 tiles tall and each screen
    showed only a thin slice of it, no mountain above the ground near spawn.)
  - Build z2 (owner: "the bedrock is the world's bottom: fix the picture's bottom there, no white when jumping, trees at
    its bottom showing; zoom it out a bit, it's pixelated"): `DN_MOUNT_TILES` 13 (about the picture's own 651 px at the
    normal zoom: not pixelated). The foot slides from just under the ground line (camera at the ground) to EXACTLY the
    bedrock floor's top (`FLOOR_ROW`) with you standing on the bedrock (`deepest` = the camera's middle there; the camera
    stops at the world's bottom, so min(FLOOR_ROW-2 tiles, WH*TS - half a screen)). Under the foot its own bottom green
    (`dnBottom`) down to the bedrock, so no empty colour shows in between. (Tried: the bottom fixed on the bedrock at all
    times = a 60-tile picture, too zoomed in / pixelated.)
  - Build z3 (owner: "no green under it; its bottom FIXED on the bedrock, also when jumping; smaller when zoomed out;
    it needn't follow when the character goes up"): the Alpine picture is tied to the world: its bottom row always on
    the bedrock floor's top (FLOOR_ROW), its top `DN_MOUNT_ABOVE` 10 tiles above the ground line (40 tiles tall), sized
    in world tiles (zooms with the world); no slide, no green fill. The big peak still centred at the main door.
  - Build z4 (owner: "put this mountain in the other weathers: night, rainy, sunny, sunset, autumn"): daynight.js
    `drawAlpine(ctx, look)` (same place as day/night: `dnMountGeo`, bottom fixed on the bedrock) with looks
    `DN_ALPINE_LOOK` (sunset / rain / fall / night ramps; 'sunny' = as it is). render.js drawBg: `alpineLook(wx)` =
    sunny (Sun Machine), rain (Rain Machine), fall (Fall Machine), sunset (no weather outside a world: the landing page)
    -> the Alpine mountains replace bg_far + the hills (bg_big / mid / front). concert.js drawNightBg: the Alpine
    mountains in the night look replace the two ridges, the tree row and the dark ground (the old ones still draw
    until the picture has loaded). Snow, Desert, Halloween, Blackout, Disco, Moon keep their own backdrops.
  - Build z5 (owner: "the snow too"): the Snow Machine uses the Alpine mountains as well (`alpineLook('snow')`,
    `DN_ALPINE_LOOK.snow`: snowy whites and blues).
- Nov 22 2026 build a (owner's bonnet / frog / topless .aseprite: "add these wearables to the character"):
  Black Beanie (`black_beanie`, Hat, Uncommon 2,000; layer 'Bonnet', a normal hat: hatfit.js lifts it onto hair; the
  file's hidden frog 'Mask' not used), Frog Hood (`frog_hood`, Hat, Rare 5,000, hideHair; frog.aseprite 'Mask'),
  Six-Pack Abs (`six_pack_abs`, Shirt, Rare 5,000, skinned: topless.aseprite has no sando, its 'shape' layer has the
  abs; part '#topless' = the file's body where the sando was). Files in art-source/wear/pixel/hat/ and tshirt/.
  pixelwear_cut.py: category 'hat' = the top visible non-body layer; SKINS skips the 'mannequin' folder.
  NOTE: re-running pixelwear_cut.py now changes ~227 OLD pictures (the Nov 21 default_look hand pixels make some tees
  "skinned", e.g. brown_tee idle.png -> idle_<skin>.png, which PXW_SKINNED doesn't know). Only the 3 new folders were
  kept; the old ones restored. schema.sql rows added (RE-RUN it).
- Nov 22 2026 build b (owner: "remove the wearables made in code, keep only the ring; the raptor too; the code-made
  weapon tools; delete them in the whole database; the old character too; the pacifier, the diapers, the Faceless
  Head"; asked: "everything but the pixel clothes and the rings, PNG wings / auras too"; Water Gun + Laser Gun KEPT
  (Splash Wars / asteroids need them); watches / wristbands deleted; rides KEPT; "old character" = unused old body
  frames). GAME_BUILD '2026-11-22 b'.
  - `core/gone.js` (right before main.js): GONE_ITEMS = every deleted id (+ its seed). Takes any leftover ITEMS / TOOLS /
    WEAR / SHOP / SPLICE entry out; applyWorld wrapper takes them out of drops, Display Boxes, Mannequins, trees, and
    empties a Vending Machine's stock (its earned locks stay). Bags / worn: cleanInv (no ITEMS entry). It replaced
    autumn.js's AUT_GONE (the Autumn Cape is in the list).
  - Deleted: every WEAR entry of wear.js (visor, packs, all wings, auras, Laser Eyes, Fire Eyes, pacifier, capes,
    Vampire Fangs / Eyes, Faceless Head) with WEAR_ART painters, wingPair, AURAS, jetpack flame; `auraHalfW` (0),
    `drawAuraFront`, `drawLaser` (empty) and `laserFace` (false) stay as hooks for their callers; the aura / bracelet
    slots stay (empty). Boss Shades (oldman.js), Autumn Wings + Autumn Scythe (autumn.js; chest loot now: Fall Machine,
    gold, blocks), watches / wristbands / Gold Bracelet (wrist.js: rings only now, no band painting), the Raptor (pets.js),
    the Jetpack's flying (jump.js). Weapons: weapons.js (swords, axe, war hammer, spear, bolo, arnis stick) and every
    weapons2.js one but the Water Gun (scythes, Guitar, Oil-paper Umbrella, S'mores staff, Feather Bow, wands,
    Chainsaw, Dragon Hand, Hammer); handfx.js lost the Chainsaw, Bow, Spear and Guitar code; scythes.js lost every
    painter (SCY_LOOK starts empty; reaperscythe.js adds the Nocturn, its Furious Scythe beam is gone); the Music Set
    is Piano + Drum Set + Boombox. Recipes out of farming.json + SPLICE. New recipes for kept items whose seeds were
    deleted: Knife = Sword + Iron Bars, Blue Umbrella = Beach Umbrella + Blue Block. Moon museum: one bare Mannequin.
  - Pictures deleted: assets/items aura_* / wings_* / diaper / floatie / hair_* / oldman_* / space_* / tex_* / skull /
    cat hood / topless tattoo / old black_beanie, assets/autumn wings / cape / headband, assets/pets/raptor.png; old body
    frames: <skin>/fist, arm_front, dance_*, diaper_walk_*, dmask_walk_*, wrist_jump / wrist_swim; art-source/character
    old_frames/, the old walk sheets, base_cut / diaper / wrist scripts (old_frames_base_owner/ STAYS: the cut scripts
    read the skin tones from it).
  - Database: schema.sql (shop_prices rows + keep list, spw_shop Boss Shades, item_info rows -> 'none', and a block at
    the end that empties every bag table / tracked count / gift / vending count of them; RE-RUN schema.sql) and the
    one-off supabase/admin/2026-11-22_delete_items.sql (STEP 1 counts, STEP 2 also cleans every player save: bag list,
    worn, hand; every world: drops, Display Boxes, Mannequins, trees, Vending stock; trades). Tested on a scratch
    Postgres 16 with sample rows (and run twice).

- Nov 22 2026 build c (owner: "the torch makes a sound when you come near, gone when you walk away; the bonfire like the
  boombox"; his breakeffect.png: "use this for the break smoke, 3 only, a small one and ones this size, with the smoke's
  effects; on a break remove the little squares in the block's colour, on every block"). GAME_BUILD '2026-11-22 c'.
  - render.js `fireplaceVol` / `FIRE_SOUNDS`: the fire loop (sound.js 'fireplace', the owner's bonfire) now also plays
    near a LIT Torch (vol 0.55, gone by 4 tiles) and a LIT Campfire (heard to 12 tiles like the Boombox, BOOM_HEAR, same
    smooth fade); switched off (ANIM_OFF) = silent; the loudest fire counts. Fireplace unchanged (5 tiles).
  - actions.js `breakPuffs(x, y, power, hit)`: his puff (art-source/fx/breakeffect.png, cropped to
    www/assets/fx/break_puff.png, IMG.break_puff) drawn at his scale (his 32 x 35 canvas = the character's: CHAR_H / 35
    world px a pixel). A break = 3 puffs (`BREAK_PUFF_SIZES` 0.6, 1, 1); a punch that doesn't break yet = 1 small puff
    (`HIT_PUFF_SIZES`), the breaking punch only the 3. They move like the old smoke (render.js drawSmoke, `p.img`: swirl
    out, rise, grow 15%, fade). Used for blocks, backgrounds and trees (yours: actions.js / farming.js; others':
    remotefx.js hits, net.js tile breaks) and a broken asteroid. The `burst` squares are gone from all of those
    (burst stays for placing chips and the Stove's "made it" sparkles). Tested: dirt broken = 3 puffs, 0 squares.
- Nov 22 2026 build d (owner, his bag screenshot + the sign bubble: "the chat head and the signs in the inventory's
  style: gold border, that violet background, white text, less padding, a bit smaller font, no arrow like the chat"):
  render.js `bagBox(x, y, w, h, r, u)` / `BAG_BOX` = a bag slot's look (fill #251443 = css --slot, gold #ffd23f border,
  the slot's thin darker gold ring #9d7c41 inside it). `drawBubble` (chat over the head): bagBox, white text, font
  3.4 world px (was 4), padding 5 / 3.4 (was 7 / 4.5). signs.js `drawSignBubble` (signs and door labels): bagBox,
  white text, font 3.4 U (was 4), padding 6 / 4.6 U (was 10 / 8), and the arrow under it is gone. GAME_BUILD '2026-11-22 d'.
- Nov 22 2026 build e (owner: "the smoke must spin; 3 come out on every hit, the break the same; from the centre
  outwards, not too far, then fade"): actions.js `breakPuffs(x, y, power = 1)`: EVERY punch on a block / background /
  tree gives the 3 puffs (0.6, 1, 1 of his size; the breaking punch only its 3, not 3 + 3; HIT_PUFF_SIZES gone), all
  the same (no bigger break). Each puff starts at the tile's centre and goes straight out `dir` / `out` 7-11 world px
  (ease-out, the three spread round), spinning round its own middle (`rot0`, `rot` 3-5.5 rad/s), growing 20%, fading
  (render.js drawSmoke `p.img`; the old orbit / rise is not used for them). GAME_BUILD '2026-11-22 e'.
- Nov 22 2026 build f (owner: "do the Cloud Ring with this smoke too: they appear and fade at the feet, about 4, each in
  a different spot, at the feet only"): rides.js `cloudPuffs` now returns `CLOUD_SMOKE.n` 5 puffs of his break smoke
  (IMG.break_puff at actions.js BREAK_PUFF_PX x 0.7-1.1) over the rider's soles: each lives 0.9-1.4 s (fade in 25%,
  stay, fade out the last 35%), turns slowly (0.8-2 rad/s), then comes back at a new random spot (x +-10, y -3..2 world
  px from the soles); out of step, so about 4 show. drawCloudPuffs draws `p.img` puffs (turned, mirrored). The old
  turning white clouds, the trail and the idle pop-ups are no longer drawn (their code in CLOUDR / cloudTurned stays for
  the hover height and the icon). Cloud Ride desc updated. GAME_BUILD '2026-11-22 f'.
- Nov 22 2026 build g (owner: "Cloud Ring is ok, but the puffs must be LEFT BEHIND when he moves, like the Phantom
  Ring but further apart; the bonnet: only the hair at the bottom, under the curve; remove the bits at the sides").
  GAME_BUILD '2026-11-22 g'.
  - rides.js `cloudPuffs`: the 5 feet puffs stay; moving (ground or air), every `CLOUD_SMOKE.gap` 26 world px (Phantom
    Ring: 15) one break-smoke puff is left on that spot at the feet (`S.trail`, max `trailMax` 8, size `trailSize`
    0.6-0.95, +-`trailX` 4 px): it never moves, keeps turning, fades out over `trailLife` 1-1.4 s, drawn behind the
    rider. A jump of > 200 px (door / respawn) restarts it. Tested walking: 5 puffs left in a row.
  - pixelwear.js `PXW_FRINGE` (black_beanie: 12): the Black Beanie is still lifted onto the hair (hatfit.js
    `hairLift`, drawn by the pixelwear drawWorn wrapper, translate -lift), but the worn hair is cut to a strip right
    under the lifted beanie's bottom edge, down to 12 body px under where its bottom is on the bald head, and only in
    the columns where the beanie's bottom is within `PXW_FRINGE_FRONT` 14 px of its highest bottom row (the fold over
    the forehead): no spikes beside it, no side locks / back hair under the part that curves down at the back. Mask
    made at runtime from the beanie's idle.png (`pxwFringeHole`, cached per lift); no new picture. Tested with Silver
    Wild Fade, Burst Fade, Bob Cut, Good Boy Cut, Red Side Part.
- Nov 22 2026 build h (owner, his green / violet head crops + the skin swatches: "the ear the same colour as the mouth,
  on the other colours too"; then: "on the rides (cars, trucks, the leaf) the hands move, they shouldn't").
  GAME_BUILD '2026-11-22 h'.
  - The ear in default_look's 'shape' layer is (187,112,117), the eyebrows' colour, which fails the cut scripts' skin
    test (g < b), so it stayed pink on every skin. NEW `art-source/character/ear_fix.py <www/assets/character/>`:
    on every skin but porcelain, in every picture, the 8-connected blobs of that exact colour about as tall as wide
    (the ear; the brows are flat bars) take that skin's mouth colour (sampled from its idle_open where porcelain's
    mouth is). 21 pictures a skin (idle / half / closed, punch, walk_stride, jump up / down, sit_look / sit_noarm).
    Eyebrows unchanged. RE-RUN ear_fix.py after blocky_cut.py / look_cut.py (they bring the pink ear back).
    Sitting Subscriber skins get the standing head (sitWithHead), so the fixed ear shows there too.
  - blockybody.js `blockyTarget`: riding (`c.rideBase`, set by every ride while it draws the rider) the arms stay
    down: no walk swing, no jump arms. Punching / placing / a gun / the open Blue Umbrella still move them (checked
    before). Tested car, truck, horse, leaf, carpet, cloud: walking and jumping, both arms 0.
- Nov 22 2026 build i (owner, a crop of the Frog Hood's front edge: "looks like there's a cut"; then "the flying rides
  a bit higher"). GAME_BUILD '2026-11-22 i'.
  - The cut: a 1 px see-through column at frame x 158 (body x 118, just past the 118 px frame) between the face and
    the hood's front strip; the 120 px sprite lost its outline column there when it was put in the 118 frame, and
    the pixel-wear pictures (cut against the 120 px sprite) leave that column empty. NEW
    `art-source/wear/pixelwear_gapfix.py <www/assets/>` (add `fix` to write): in every assets/wear/*/idle*.png /
    hood*.png, a see-through pixel at x 158 (or 39 on the back side) with the body opaque beside it and the picture
    opaque on the other side takes that picture neighbour's colour. Fixed: frog_hood 72 px, gray_hoodie hood_nohair 78 /
    hood_idle 36, the hairs (bob_cut, golden_bob_cut, burst_fade, wild_fade, wild_side_part, red_wild_fade,
    red_side_part, silver_wild_fade), black_beanie, trucker_cap. RE-RUN it after pixelwear_cut.py.
  - rides.js: Leaf Glider `LEAFR.hover` 3 -> 7 (the Cloud Ride's height follows it), Flying Carpet `CARPET.hover`
    4 -> 8 world px.
- Nov 22 2026 build j (owner: "can you bring back the scythes' looks?" + his GitHub repo with the old code; "the name is
  too far from the character, bring it down"; "the chat, the signs too, like this [the blue ALL button], a border round
  it, still shrunk to the chat"; "change the UI colour, instead of gold and violet make it like that, the buttons a bit
  darker, the Shop too, everything"). GAME_BUILD '2026-11-22 j'.
  - SCYTHES BACK from github.com/BroOk421/balbtopia HEAD (build 2026-11-21 z5, the last copy before build b):
    scythes.js = that file (painters for Iron / Golden / Flame / Garden / Dark / Furious; NO_V_SWING kept as today),
    weapons2.js gets the 6 WEAPONS2 entries back, reaperscythe.js = that file (the Furious Scythe's dark red beam
    `RAD_DARKRED`, `FUR_TIP`, its flames), autumn.js gets the Autumn Scythe back (look, item, rising leaves) and its
    chest row (`AUTUMN_LOOT` 2 %), index.html loads autumnbeam.js again (after spikeflip.js, as before). Shop
    (asteroids.js SCYTHE_SHOP): Garden 15,000, Golden / Flame 30,000, Dark 60,000, Furious 80,000. The Bolo is gone,
    so the Iron Scythe = KNIFE + GRASS (config.js SPLICE "grass+knife", farming.json splice + the 6 trees). Out of
    gone.js, schema.sql (shop_prices rows + keep list, item_info rarities back, out of the delete block at the end) and
    supabase/admin/2026-11-22_delete_items.sql (running it again keeps them). RE-RUN schema.sql. Players whose
    scythes were already deleted on the server don't get them back by this. Tested: all 8 scythes held, items / tools
    / Shop / recipe there.
  - Name tag: render.js `NAME_TOP` -26 -> 4 (body px from the body picture's top, plus 4 world px): just over the
    tallest worn thing (spiky hairs row 4, a hat lifted onto them about -14). jump.js / rest.js / gates.js use it too;
    the chat bubble moves down with it.
  - Chat bubble + sign bubble: render.js `bagBox` is now the blue ALL button (gradient `BAG_BOX.top` #4a8fe8 ->
    `bot` #2559c2, navy edge #10285c, darker bottom band, light top line) and `bagBoxText` (white with a dark shadow);
    still sized to the text, a bit more room at the sides. signs.js drawSignBubble uses both.
  - BLUE UI: style.css / dock.css :root = dark navy (--night #0a1530, --plum #102347, --panel #16305f, --slot #0d1c3c,
    --ink #eaf3ff, --muted #a3bde2), --glow #3f8ae6 (was peach), --sun #8fd0ff (was gold), --line blue; every violet /
    gold / peach colour written out in the CSS and in the UI chrome scripts (hudcard, titlescreen, landing, chatbar,
    landinglinks, news) swapped by `art-source/blue_map.py <files>` (its HEX / RGB tables). NEW `css/blue.css`
    (loaded last): every button (.btn, Shop button, tabs, menu / shop tabs, player-menu buttons, dock buttons, chat
    tabs...) = the ALL button a little darker (`--b-top` #4a8fe8 -> `--b-bot` #2559c2, edge `--b-edge` #10285c, inset
    bottom shade, light top line, white text); ghost buttons / tabs not chosen deeper blue (`--b-dim-*`); the chosen
    tab / switched-on button light blue (`--b-on-*`, light edge); danger / SPAWN / Ban red in the same shape; X and the
    burger small dark blue squares. Pixel art (item icons, flags, the Shop cards' painted backgrounds, achievements,
    news / event art) is unchanged. Checked: title, login, HUD, bag, Shop, Profile, Worlds, Settings, chat.
- Nov 22 2026 build k (owner: "the chat: just make the background see-through"): render.js `bagBox(..., bg)` takes the
  inside's opacity (the edge and the text stay solid); drawBubble (the chat over the head) passes `CHAT_BG_ALPHA` 0.6.
  Sign bubbles stay solid. GAME_BUILD '2026-11-22 k'.
- Nov 22 2026 build l (owner: "the capes went too"): the 7 capes are BACK from the GitHub copy of build 2026-11-21 z5:
  Red Hero / Blue Hero / Forest Cape (Rare, 15,000), Vampire Cape (Epic, 25,000), Royal Cape (Epic, 30,000), Galaxy
  Cape (Legendary, 35,000), Golden Cape (Legendary, 40,000). Their WEAR entries are back in wear.js (`cape: true`,
  `art`, `iconBox`), the Shop rows in shop.js (cat wear), and index.html loads wear/capes.js (after scarves.js: art,
  swaying standing, flying out moving) and wear/backfit.js (after softstroke.js: moves the cape to the blocky body's
  shoulders and squeezes it to end at the feet); both files had stayed in the folder unchanged. Out of gone.js,
  schema.sql (shop_prices rows tracked + keep list, item_info rarities, out of the delete block) and the admin delete
  SQL. RE-RUN schema.sql. The Autumn Cape (deleted Nov 21, before build b) is NOT back. Tested: all 7 worn, standing
  and walking. GAME_BUILD '2026-11-22 l'.
- Nov 22 2026 build m (owner: "the pickaxes: make breaking normal, they break too fast"): wear.js TOOLS pickaxe /
  golden_pickaxe / diamond_pickaxe / black_diamond_pickaxe: `bonus` 0 (was 1 / 2 / 2 / 2 punches off every block) and
  no `rate` (was 0.2 / 0.18 / 0.16 s between held punches; main.js default 0.24): they break exactly like the bare
  hand (also on the moon's asteroids: moonroids.js reads the same bonus). Looks, sparkles and the swing unchanged;
  descriptions no longer promise faster breaking. The Shovel keeps its dirt bonus (2). Dragon pets still take one hit
  off (pets.js petHitBonus). Tested: fist and every pickaxe = dirt 3, rock 6 punches, 0.24 s. GAME_BUILD '2026-11-22 m'.
- Nov 22 2026 build n (owner: "Splash Wars: a list of how many kills each one has; when the AI die they must go back to
  their spawn at the base; their water gun's range the same as the character's"; "the asteroids: instead of 200 make
  it 50, and the Laser Gun unlimited for the asteroids"). GAME_BUILD '2026-11-22 n'.
  - KILL LIST (rvb.js, end: `RVB_KILLS`, `rvbKill(by, victim)`, `#rvbKills`): while a match is in PLAY and on its END,
    a list at the left under the player card: RED then BLUE, each player with his kills (players of the other team he
    splashed), most first, the team's total in its header, you outlined. Cleared when a match goes to READY / WAIT.
    Real matches: the splashed player's game, after it accepted the hit (netRvb 'out' -> die), adds the kill and sends
    a new rvb message `{ t: 'ko', g, by }`; every other game adds it on 'ko' (old builds don't send it: their deaths
    aren't counted). PLAY WITH AI: spwai.js spwAiOut calls rvbKill (bots and you).
  - spwai.js: a dead bot comes back after RVB_RESPAWN at ITS OWN place in its team's base (`spwAiBaseSpot`: the
    RVB_SPOTS.base slot it starts the match on) instead of the Checkpoint (RVB_CP) at the base's door.
  - spwai.js: the bots' Water Gun range = yours (handfx.js clampAim): they only aim at enemies inside the square of
    `spwAiReach()` = max(5, REACH) tiles round their tile (was 8.5 tiles round), and the aim point is clamped to that
    square (`spwAiClamp`). Tested: longest bot jet 5.8 tiles from the hand (the edge of the square).
  - moonstay.js `MOON_ROCK_MAX` 200 -> 50 (the HUD's "Asteroid: left / total" counts the Moon Rock tiles: 50; the
    floating ones, ~20, come on top as before). moonevent.js tag 'MOONEV4:' (was 3), so every Moon is BUILT AGAIN the
    first time someone enters it with this build (what was broken this event comes back, with 50 asteroids).
  - asteroids.js `LASER_CD` 15 min -> 0: the Laser Gun never needs charging (HUD / item info always READY, FIRING
    while a shot runs); its texts say unlimited.
- Nov 22 2026 build o (owner: "in Splash Wars, whoever is the leader / first gets more tickets: 10"): the TOP SPLASHER
  of a match (most kills; ties: all of them; at least 1 kill) gets `SPW_MVP_TIX` 10 Splash Tickets instead of 5, on
  EITHER team (Claude's call: a top splasher on the losing team gets 10 too; winners still get 5 each).
  - The game sends its kill list with its report: spw_report(p_match, p_red, p_blue, p_kills jsonb) (p_kills =
    RVB_KILLS, { lower-case name: kills }).
  - SERVER (schema.sql, RE-RUN it): spw_reports.kills (jsonb, only the match's names, whole numbers 0-500),
    spw_matches.mvp (text[]); the old 3-argument spw_report is DROPPED and the 4-argument one made (grants updated).
    spw_settle: each player's kills = percentile_disc(0.5) of what the reports say (missing = 0), so one player can't
    give himself kills; the best (> 0) = mvp; spw_prizes: 10 for an mvp (winning or losing team), 5 for the other
    winners. spw_status's match has `mvp`. Tested on a scratch Postgres 16: red wins, Alpha 3 kills -> Alpha 10, Bravo
    5; a blue player with the most kills while red wins -> him 10, the red players 5; a liar's own 50 kills, a
    stranger's name and a 2.7 are ignored / floored. The offline stand-in (spwLocal) does the same (tested).
  - Result pop-up: "TOP SPLASHER: name (kills): 10 tickets" for everyone; the top splasher himself "TOP SPLASHER! You
    won 10 Splash Tickets!" and is sent to SPLASHPRIZE like the winners (also from a losing team). Desk, ticket and
    Ticket Exchange texts mention the 10. Old builds' reports have no kill list (they count as 0 for everyone).
- Nov 22 2026 build p (owner: "breaking can be spammed by clicking fast: prevent it"): every click punched at once
  (input.js pointerdown -> act()), so tapping broke much faster than holding (one punch per 0.24 s). Now input.js
  keeps `lastHitT` (game ms of the last punch; main.js's held repeat sets it too) and a click with a punching hand
  (`punchHand()`: not placing a block / background / seed, not the wrench) that comes sooner than `hitGap()` (the held
  tool's `rate`, else 0.24 s) after it does NOT punch: actT is set to the time left, so if the button is still down the
  punch comes then. Placing and the wrench are not held back. Tested: 50 clicks in ~2 s = 11 punches, holding 2 s = 9
  (was one punch per click). GAME_BUILD '2026-11-22 p'.
- Nov 22 2026 build q (owner: "the worlds: instead of only dirt, stone and lava, add empty dirt below, water, wood,
  hedges like trees, vines and flowers and grass"; "roses too"): world.js `natureWorld(name)` (+ `natureOk`), called by
  worlds.js enterWorldNow right after genWorld for a world nobody has saved yet (not LOBBY, RECIPES, MOONEVENT,
  SPLASHWARS, SPLASHPRIZE, START, SPW* / SPLASHAI* match worlds, Moons). Its own random numbers from the name
  (`hashName(name + ':nature')`), so genWorld's dirt / rock / lava are unchanged. `NATURE` = { caves 9 winding tunnels,
  pockets 7 round caves (60% with water in their lower half), ponds 3 (3-6 wide, 1-2 deep, in the surface), trees 4-7
  (Wood Block trunk 2-4 tall, a round crown of Hedge = bush_block, Hanging Vines under its edge, at least 7 apart),
  grass 45% / flower 12% (Daisy, Rose x2, Sunflower) / bush 4% on the grass line, door 3 (nothing within 3 tiles of
  the main door) }. Caves = blocks taken out with the dirt background (bg 1) left, never in the 2 rows under the surface
  or below WH - 10 (lava band / bedrock). Water = the WATER bit in vari (gates.js), only where it rests (a water tile with
  air under it loses its water). Worlds already saved are untouched. Tested: GREENVALE / TESTWORLD7 maps, a tree and a
  pond in the game. GAME_BUILD '2026-11-22 q'.
- Nov 22 2026 build r (owner: "no water after all, it's a bit hard; add more dirt like mountains"): world.js
  natureWorld: NO water any more (the pockets are dry, no ponds; the WATER bit is never set). HILLS: `NATURE.hills`
  2-4 mounds (`hillW` 9-20 wide, `hillH` 3-7 high, rounded tops: h x (1 - u^2)^0.8, a little jitter; overlapping ones
  take the higher) of dirt over the surface (5% rock inside, dirt background behind), never over the main door's
  columns (it stays on the flat ground). Trees, grass, flowers and bushes now go on each column's own top (`top(x)`:
  the hills too); a tree only where the columns beside it are as high. Tested: GREENVALE / TESTWORLD7 / HILLTOP maps
  (0 water tiles), a hill with a tree, grass, a rose and a bush in the game. GAME_BUILD '2026-11-22 r'.
- Nov 22 2026 build s (owner: "inside the caves too: grass or roses; don't use the Wood Block, make a trunk"; then
  with two screenshots: "the stone shows the weather behind it: with a background there the background must show, with
  none the weather"). GAME_BUILD '2026-11-22 s'.
  - NEW `blocks/treetrunk.js` (after cyberblocks.js): block 514 `tree_trunk` (Tree Trunk, Common, 3 hits,
    WALK-THROUGH, permanent; NEXT FREE BLOCK 515, 468-470 still free). Picture made in code (`trunkPic(roots, cut)`,
    32 x 32, 14 px wide bark lit from the left, grooves, a knot): roots when what is under it is something other than
    a trunk; a cut top with rings when nothing (no trunk, no Hedge / Rose Hedge / Leaf Block / Foliage / Autumn Leaf
    Block / Leafy Branch) is on it. Drawn through drawNewBlock; NEWART / SHOP_ICON for icons. Recipe Tree Trunk = Wood
    Block + Hedge (SPLICE + farming.json; tree 120 s). schema.sql item_info 'common' (+ seed): RE-RUN schema.sql.
  - world.js natureWorld: the trees' trunks are Tree Trunks (was the Wood Block). Cave floors: every dug tile with dirt
    / rock right under it gets a Rose (`NATURE.caveRose` 14%) or Grass (`caveGrass` 40%).
  - render.js background pass: the background is now drawn behind ROCK too (it skipped every `sheet` ground block:
    dirt, rock, lava, bedrock): the round boulder shows its tile's background, or the sky / weather when the tile has
    none. Dirt / lava / bedrock unchanged (their rounded edges still show the sky).
- Nov 22 2026 build t (owner: "the trunk as fat as the blocks, not thin; the vine: with a block above, take the 2
  leaves away; only with nothing above"). treetrunk.js `trunkPic`: the bark fills the whole tile's width (columns
  0-31, outline at both edges, lit from the left, grooves, two knots); roots = dark root arches in the bottom rows
  (inside the tile); the cut top's ring oval is tile-wide. cyberblocks.js: a Hanging Vines tile with ANY block on the
  tile above is drawn as if a vine were above (`joinMask | 1`): the vine runs on from the top edge, no two top leaves;
  with nothing above, the leaves as before. (The vines under a tree's hedge crown now have no top leaves.)
  GAME_BUILD '2026-11-22 t'.
- Nov 22 2026 build u (owner: "when he gets burned, above all by lava, use the death sound; the sound it had for a burn
  goes to breaking"; "take the blocks' strokes away too, or make them the dark of the colour next to them").
  GAME_BUILD '2026-11-22 u'.
  - sound.js top level: `SFX_BURN` = 'ouch' (the death sound), `SFX_BREAK` = 'fire' (the old burn sound). physics.js
    lava burn plays SFX_BURN (cactus / spikes unchanged); a block / background / tree / asteroid / vending machine /
    vacuum break plays SFX_BREAK (actions.js x2, farming.js x2, vend.js, vacuum.js, moonroids.js). A tool's hit before
    the break still plays 'break' (actions.js startPunch). Tested: dirt punched = punch, punch, punch, fire; lava = ouch.
  - softstroke.js: `hdCanvas` (every HD_TEX / HD_DECO painter: Hedge / Rose Hedge, flowers, Leaf / Vine Block...) and
    treetrunk.js `trunkPic` added to the still-picture makers, so their black outlines also become the darker colour of
    the pixel inside (they were drawn with black outlines). Safe: they always make new canvases, never repainted.
    Checked side by side: Hedge, Tree Trunk, Wood Block, Leaf / Vine Block, Rock, Hanging Vines, flowers softer.
- Nov 22 2026 build v (owner: "foliage too, not only hedge"; "no ring on top of the trunk, just the whole bark").
  world.js natureWorld: each tree's crown is FOLIAGE (block 161, walk-through, drawn in front of players) for about half
  of them (`NATURE.leafy` 0.5), else Hedge; the vines go under whichever crown; on the ground's top a Foliage now and
  then (`NATURE.foliage` 5%). Tested: 4 new worlds have 39-73 Foliage tiles, a Foliage tree in the game.
  treetrunk.js: the cut top with rings is never drawn (world and icon): the bark goes all the way up; desc updated.
  GAME_BUILD '2026-11-22 v'.
- Nov 22 2026 build w (owner: "I mean one tree with hedge AND foliage"): natureWorld crowns are no longer all-Hedge or
  all-Foliage per tree: each crown tile is Foliage when it is near the crown's edge (ellipse value > 0.45) with
  `NATURE.leafy` 0.75, else (and 15% of the middle tiles) Hedge; the vines go under either. Tested: 4 new worlds with
  41-46 Foliage and 31-62 Hedge tiles; trees in the game show Hedge in the middle and Foliage round it.
  GAME_BUILD '2026-11-22 w'.
- Nov 22 2026 build x (owner: "the trunk like a platform on top: you can step on it"; "the break sound: not at the end,
  all of it, take the old one away"). GAME_BUILD '2026-11-22 x'.
  - treetrunk.js: Tree Trunk `plat: true` (blocks.js isPlat): stand on its top, jump up through it, walk through it
    from the side. Tested: dropped on a 2-trunk pillar, the player stands on its top row.
  - actions.js startPunch: a punch on a tile with a block, a background or a tree plays SFX_BREAK ('fire') on EVERY hit
    (was 'punch' / tool 'break', and SFX_BREAK only for the breaking hit); the breaking hit plays nothing more
    (actions.js block / background break, farming.js tree break: their SFX_BREAK calls removed). A punch at the air or a
    player keeps 'punch' / tool 'break'; Laser Eyes 'laser'. Vend / vacuum / asteroid breaks unchanged. Tested: dirt =
    fire, fire, fire (3 hits, nothing extra); air = punch.
- Nov 22 2026 build y (owner: "add sound: take the landing page's, but quiet; birds that sing only now and then; wind now
  and then"). GAME_BUILD '2026-11-22 y'.
  - titlescreen.js: the landing piano loop (tmus) now also plays IN A WORLD (`tmusMode()`: 'land' on the landing page,
    'game' in a world with the start screen hidden) at `TMUS_GAME_VOL` 0.05 (landing TMUS_VOL 0.16); going between
    the two glides the volume (TMUS_FADE). Off with the Sound setting or the landing page's music button (landMusicOn).
  - NEW core/ambient.js (after landinglinks.js): Web Audio nature sounds, only in a world, Sound on, tab visible, not on
    the Moons / MOONEVENT. BIRDS every `AMB.bird` 14-38 s: one phrase of 2-5 chirps (sine whistle sweeping up or down
    2.6-4.2 kHz with a warble, `birdVol` 0.035, panned left / right), 35% a second bird answers. WIND every `AMB.wind`
    28-70 s: a 4-7.5 s gust of band-passed noise swelling and fading (`windVol` 0.05), its pitch rising then falling,
    panned across. Tested in headless Chromium: music in game at 0.05, a bird and a gust played, no errors.
- Nov 22 2026 build z (owner: "the world's default sound only plays when there is no piano; once a piano plays, the
  default goes; only when it's off does it come back"): music.js `pianoMusicOn()` = a song you started (preview) or a
  Piano in this world that is on with a song (not while the song maker is open, when the world's Pianos are quiet
  anyway). titlescreen.js tmusSchedule: in a world the default (landing) music is not wanted while pianoMusicOn(), so
  it fades out (TMUS_FADE) and starts again when no Piano plays. Birds / wind (ambient.js) unchanged. Tested: no piano =
  music on; a Piano switched on = off; the Piano off = on again. GAME_BUILD '2026-11-22 z'.
- Nov 22 2026 build za (owner: "put back the worlds I broke: keep only START; delete RECIPES too, and BUYGATESPIKE, ATM,
  those" -> asked: keep the special worlds, every player's worlds; "delete RECIPES: make an icon and a whole section
  appears with everything needed for fishing, the recipes, the combining for the events; the blocks / items listed;
  click one and its info shows: icon, name, info, seeds combine, time and rarity"). GAME_BUILD '2026-11-22 za'.
  - NEW supabase/admin/2026-11-22_reset_worlds.sql: STEP 1 lists, STEP 2 (one transaction) deletes every saved world
    except START, MOONEVENT, SPLASHWARS, SPLASHPRIZE, MOON1-9, with their vend_backed stock, world_bans, world_kicks,
    world_moves, world_keys. A deleted world comes back brand new (with the build q-z nature). Tested on a scratch
    Postgres 16. NOT run here: the owner runs it.
  - RECIPES world gone: worlds.js listWorlds pins only LOBBY, enterWorldNow no longer builds it (signs.js
    buildRecipesWorld / recipeList stay unused); moonevent.js puts MOONEVENT under LOBBY (during the event it is still
    at the top). Typing RECIPES opens the Guide's RECIPES tab instead (guide.js wraps enterWorld; no loading screen).
  - NEW ui/guide.js: a book button (#guideBtn, class newsbtn guidebtn) in the top-right row before the news scroll ->
    #guide window (Esc / X closes). Tabs: ITEMS (every non-seed, non-retired, non-deleted item A-Z, search + kind chips
    ALL / BLOCKS / BACKGROUNDS / WEAR / TOOLS / OTHER, a grid of icons; tap = its card), RECIPES (every SPLICE: result =
    seed + seed, searchable), STOVE (`gStove()`: Blue / Red / White Crystal Gates, Rainbow Shift Block, the Moon crystal
    blocks / walls, Legendary Stone with its 5%, Fuel Jar, hair dyes: read from crystalgate.js / mooncrystals.js /
    asteroids.js / blocks64i.js / dyes.js constants), FISHING (how to fish, rods with how to get them: the Fishing Rod
    from the Fish Tank Set, Golden / Noah's "not out yet (seasonal)", baits, Bait Basket, every fish with its tier, Fish
    Tank). The card: big icon, name, type, rarity (rarityOf number + tier, or the item's rarity), info text, seeds
    (tappable), grows in (treeTime / fmtLeft), punches (blocks), Stove recipe, used in (up to 24), "In the Shop".
    Any item button in the guide shows its card. Tested: 774 items, 525 recipes, 16 Stove combines.
- Nov 22 2026 build zb (owner: "not a pop-up: the whole screen, only an X at the top to close it"): guide.js #guide
  covers the whole screen (inset 0, z-index 70: over the HUD, the chat drawer 60, under toasts 101), plain --panel
  background, no border / shadow, safe-area padding; a bigger X (38 px) top right; the card column up to 380 px / 40%.
  GAME_BUILD '2026-11-22 zb'.
- Nov 22 2026 build zc (owner: "animate the blocks that weren't in the first view: they appear when you scroll, better
  with a flip"): guide.js `gFlipIn(box, sel)`: after a list is drawn (ITEMS grid cells, RECIPES / STOVE / FISHING rows),
  every item gets `.gwait` (hidden, rotateY 90deg); an IntersectionObserver on the list (its first callback = what is
  on screen at once: just shown, no animation) flips the others in as they scroll into view (`.gflip`, 0.42 s,
  cubic-bezier overshoot, staggered 28 ms each, up to 12), then stops watching them. prefers-reduced-motion: no
  animation. Tested: 774 items, 110 on screen at once, scrolling 400 px flipped 88 in.
  GAME_BUILD '2026-11-22 zc'.
- Nov 22 2026 build zd (owner, his bag screenshot: "wider on PC only; bigger slots, or the whole screen's width with a
  50px margin left and right"): css/dock.css (end) for `(hover: hover) and (pointer: fine) and (min-width: 900px)` and
  not body.touch: the open dock is calc(100vw - 100px) wide (50 px each side), bag slots minmax(58px, 1fr) with 6 px
  gaps (icons grow with them: .cell canvas 72%), the button column 110 px. ui/dock.js `DOCK_PC()`, `DOCK_MAX_H` 380 px
  on PC (300 elsewhere). Phones / touch unchanged. Tested at 1280 x 760: margins 50 / 50, slots 59 px.
  GAME_BUILD '2026-11-22 zd'.
- Nov 22 2026 build ze (owner: "add about 50 more slots to the inventory"): config.js BAG_FREE 24 -> 74 (open from the
  start), BAG_MAX 80 -> 130; BAG_LEVEL 10 / BAG_STEP 2 unchanged, so levels 10-37 each open 2 more (slotLevel(129) =
  37). The server has no bag-size limit (only the game's bagSize). Tested: a new level-1 account = 74 open slots
  ("1 / 74"), 56 locked shown, 130 cells. GAME_BUILD '2026-11-22 ze'.
- Nov 22 2026 build zf (owner: "put the old break sound back"): sound.js SFX_BREAK = 'break' again (was 'fire' since
  build u); actions.js startPunch back to 'punch' / tool 'break' on each hit (build x's break-sound-on-every-hit is
  undone) and the breaking hit plays SFX_BREAK again (actions.js block / background, farming.js tree x2). The lava
  burn keeps the death sound (SFX_BURN 'ouch'). Tested: dirt = punch, punch, punch, break; lava = ouch.
  GAME_BUILD '2026-11-22 zf'.
- Nov 22 2026 build zg (owner: "the slots that were passed: scrolling back up they must flip in again"): guide.js
  gFlipIn keeps watching every item: leaving the list's view puts `.gwait` back (hidden), coming back in from either
  side flips it in again (animation restarted with a reflow, staggered). The ones on screen when the list is drawn
  still just show the first time. Tested: scrolled down = top cells hidden; back to the top = 110 flip again.
  GAME_BUILD '2026-11-22 zg'.
- Nov 23 2026 build zh (owner: "the guide lags on mobile when it animates"; "the asteroids: more on the ground than
  flying; the wings went too, bring them back"; "the chat over the head and the signs: white, brown border, black
  letters, thin, not bold"):
  - Guide speed: guide.js icons drawn lazily (`data-lazy`, gLazyIcon when a cell comes into view, the rest in idle time,
    12 a batch: gIconsInIdle), the flip on `contain: layout paint` cells (at most GFLIP_MAX 18 at once, 24 ms apart;
    phones/touch a cheaper scaleX flip `gFlipM` .26 s); main.js skips the world render and doorZoom while the guide is
    open. Opening 7.5 s -> about 1 s (4x CPU throttle), first scroll 179 -> 121 ms a frame.
  - Asteroids: moonroids.js ROID_MAX 22 -> 10 flying; moonstay.js keeps MOON_ROCK_MAX - ROID_MAX = 40 on the ground
    (50 in all, astLeft counts both). moonevent.js tag MOONEV5 so the Moons rebuild once.
  - Wings back (from the GitHub copy): wear.js WEAR entries (the 6 pixel flap wings, the 10 sheet wings) + WING_WHITE /
    WING_GOLD; core/assets.js the wings_* pictures; index.html loads art/wear_face_back.js (wingPair), goldwings.js,
    wingsopen.js, crystalwings.js again (old order); autumn.js the Autumn Wings section and its chest prize (0.5 %);
    mevlabels.js the Crystal Wings STOVE labels; shop.js the 16 shop rows (old prices); gone.js no wings; schema.sql
    shop_prices rows + keep list, item_info classes back from 'none', out of the delete block; the admin delete file
    too. 26 wings in all (with the coloured / glowing Crystal Wings). The owner must re-run schema.sql.
  - Bubbles: render.js BAG_BOX white (#ffffff -> #f3efe8) with a brown edge #7a4a24, black text #141414, no shadow /
    bands (`bands: false`), BUBBLE_FONT = Rubik 400 (thin, not the pixel font), 4.4 px a zoom; CHAT_BG_ALPHA 0.88.
    The sign bubble (signs.js) uses the same.
  GAME_BUILD '2026-11-22 zh'.

## Nov 24 2026 (owner)

- Trade (social.js): at most `TRADE_MAX` 4 items a side (was 6; the server still allows 6). The window shows each side as
  the player's NAME, then 4 square slots in a row (picture + amount only, no item names; an empty slot of yours = add),
  then the Add button. When a trade is done the items fly with NO name label: they rise and CIRCLE round the giver's head
  (`TFLY`, `drawTradeFlyer`), then get VACUUMED (pulled faster and faster, shrinking, a thin trail) into the taker.
  `flyItems(..., trade)`; the `fly` broadcast carries `tr: 1` so watchers see the same.
- Placing a block / background (actions.js `placeFx`, yours and others') uses the break smoke `breakPuffs` (was the old
  `smoke`; the Gold Lock's extra smoke was removed). ATM, Bait Basket and Fuel Tank pay-outs use `breakPuffs` too.
- Blocks with a job (actions.js `isFnBlockT`: Weather Machines, every `ANIM_TOGGLE` block = Disco Ball / Torch / Boombox /
  Bathtub / Campfire / Floor Lamp / Drum Set / Dice / Lucky Color / Roulette, Spike Gate, Chest / Stove, Signal / Punch
  Jammer, ATM, Bait Basket, Fuel Tank): ONE click only does its job, no crack (`fnFirstTap`); a second click within
  `FN_DOUBLE_MS` 650 ms starts cracking; once cracked every punch cracks it (until it heals). Holding the punch still
  breaks it (the 2nd repeat is 0.24 s later). remotefx.js mirrors it per player (`rFnTaps`) so others see no crack either.
- (Nov 24 2026 b) Sitting on a Wooden Chair / Couch flipped back (rest.js sit + `seatFace`): a seat turned left
  (`FACE_LEFT`) seats you facing LEFT, against its back. The Couch's picture is mirrored the other way (furniture.js
  `couchPic` flips `left`): placed facing left it LOOKS left. Wooden Table: `plat = true` (stand on its top like a
  platform); one tile high (owner: "ok na yung mataas isang tile"): the table top at the tile's top edge, legs to the
  floor, 6 px thick (blocks.js, both sizes). (physics.js / blocks.js `platTop` also take a block `platY` = a platform top
  lower in its tile; no block uses it now.)
- (Nov 24 2026 d) The cursor box on the pointed tile (render.js) has rounded corners (`roundRect`, radius 0.2 tile) and
  is see-through (white .45, out of reach red .4).
- (Nov 24 2026 c) Fishing (rodknife.js): the fish getting away (catch bar progress empty, or a bite timing out in
  fish.js) sets `fishing = null`: the line just disappears, no reel-back, the rod is back to idle. Tug of war while the
  bar is up: `mg.tug` (eased, -1 fish winning / +1 you winning) drives `rodBend` (hard down + fast shake vs. less, slow
  strain), the arm (`blockyTarget`: dragged down to the water vs. pulled up and back) and the bait (`fishPos` wrapper:
  dragged away / under with splashes vs. towards you). Catching is unchanged.
- (Nov 24 2026 e) blockfit.js `floorGap`: a decoration standing on a floor whose picture starts under its tile's top
  (empty top rows, measured once per floor kind + open sides, at most `FLOOR_GAP_MAX` 0.2 tile) is drawn that much lower,
  so its bottom touches the floor; the Wooden Table is stretched down instead (its top stays where you stand). Every
  solid block tested had no such gap (Nov 24 2026), so today it changes nothing unless a floor picture has one.
- (Nov 24 2026 f) Wooden Chair picture = the owner's own PNG (`assets/items/wooden_chair.png`, 32 x 32, facing right; his
  edit of paintChair's with new legs; source copy in `art-source/furniture/wooden_chair.png`). furniture.js `chairPic`
  draws it (mirrored for a left-facing chair); `paintChair` only until it has loaded. Seat height unchanged (SEATS 9).
  Its dark outline is softened when the picture is made (softstroke.js `ssSoften`, band 1, all sides outside): the
  stroke takes the colour just inside it, darker (owner: no black stroke).
- (Nov 24 2026 g) Fishing, you winning the tug of war (rodknife.js `tugNow`, `TUG_KEYS`, one round `TUG_MS` 1.25 s):
  yank up, the fish tugs back a little, a hard pull, a small tug, a SUDDEN yank; arm up `TUG_ARM` x key, the rod bent
  hard (bend up to 26 px at the sudden yank; a big bend also curves further down the rod), the bait jerked towards you.
  Fully winning, the arm follows the round exactly (`direct`). (An extra top row on the Wooden Platform was tried and
  taken back: the owner is redrawing it.)
- (Nov 24 2026 h) Wooden Platform pictures = the owner's own PNGs (`assets/items/wooden_platform_{single,left,right,middle}.png`,
  32 x 32; sources in `art-source/furniture/`). furniture.js `woodPlatPic(f)` (f: 1 joined left, 2 joined right; 0 single,
  1 right end, 2 left end, 3 middle), drawn from canvas copies; the old blocks.js drawing only until they have loaded.
  Its top is row 0, so a fence on it touches it. Icon = single. (Owner's final version installed Nov 24 2026.)
- (Nov 24 2026 i) The catch bar is smaller: one bar pixel = `MG_PX` 1.5 screen px at zoom 1 (was 2), so the track, the
  green bar, the fish, the progress bar and the arrows all shrink together; it stays at the same height over the head (`u0`).
- (Nov 24 2026 j) A player with access took a GM's items out of a Display Box / Mannequin and they vanished (owner):
  the GM's bag is not on the server, so Shop-only items the GM put into the world never reached `bag_pool` and
  bag_sync refused them. Now online/bag.js runs a GM mode (`gmLost`): every BAG_EVERY what the GM's bag LOST (put in a
  Display Box / Mannequin / Vending Machine, placed, dropped, traded / gifted away too) goes to the new RPC
  `bag_gm_lost` (schema.sql, also supabase/admin/2026-11-24_gm_pool.sql: RUN IT), which adds the Shop-only ones to the
  pool. Items a GM put into a world BEFORE this aren't in the pool: take them out and put them back once. Refused items
  now show a toast (was only a console warning).
- (Nov 24 2026 k) Hotbar: tapping a CLOTHING item (not tools / weapons: those still go into the Hand slot) only SELECTS
  it (`hand` = its id, highlighted), it is not worn; the character's hand stays empty (`shownHand` -> bareHand) and a
  click punches like the fist. Tap it again = unselect. Clothes are worn from the bag. Mannequin: no wrench / pop-up any
  more (`openMannequin` no longer reachable; not in `wrenchBlock`): click it holding a selected wearable to dress it
  (display.js `useMannequin`): what it wore in that slot (the same item or another) goes back to the bag; the last one
  used = back to the bare hand. A click with the fist takes everything off.
- (Nov 24 2026 l) Bubble Gum works while only SELECTED on the hotbar too (bubblegum.js `bubWorn`: worn, or `hand` =
  bubble_gum with one in the bag): click your character to blow.
- (Nov 24 2026 m) Loading (owner: "very slow"): measured locally ~7-8 s to the log in page: ~4.5 s for the 199 script
  files, ~1.6 s more for the pictures (620 in `A`, 1,256 files / 21.5 MB before the page), ~1.5 s of boot steps.
  bootflow.js now asks app_status and the OTA manifest at DOMContentLoaded (`bfPre`), in parallel with the pictures,
  and BF_STEP_MS is 150 (was 380). Tried, not done (owner to decide): one bundled script file (saved ~2 s locally),
  loading in-world-only pictures after the log in page (needs the icon / picture caches cleared when they arrive),
  lossless PNG recompression (only ~10% smaller).
- (Nov 24 2026 n) New blocks (blocks/, loaded right after furniture.js in this order; recipes in data/farming.json
  splices + trees, item_info rows in schema.sql): 468 Zigzag Stairs (zigzagstairs.js: the owner's picture
  `assets/items/zigzag_stairs.png`, faces the way you place it like the chair (FACING), each of its 4 steps' tops is a
  one-way platform (a `step` wrapper; see p below); Staircase + Wooden Platform),
  469 Chain (chain.js: the owner's reference look, small: 7 x 11 px octagon rings and same-size edge-on links in
  turn every 8 px (2 rings a tile), joined across an edge to a Chain or any block above / under it; alone = rounded;
  Iron Bars + Black Block), 470 Iron Lantern (ironlantern.js: whole tile, flickering flame, a click switches it off /
  on (ANIM_TOGGLE), lights the night (DN_LIGHTS); Torch + Iron Bars). chain.js `softCanvas` = a 32 px painter with NO
  black stroke (owner: "the stroke is just the colour next to it, darker"). Recipes come from farming.json (its splices
  replace SPLICE at load): a new splice item needs its tree + splice there. BLOCK NUMBERS: 377-509 are now all taken;
  the next block needs a number past 509 (worlds.js fgBytes / fgx: check it can save it first).
- (Nov 24 2026 o) Every block / decoration / block icon softened by softstroke.js: besides black strokes, the
  OUTERMOST pixel touching outside also counts as stroke when it is only darkish (`isEdgeDark`: lightness <
  SOFTSTROKE.edge 100, no channel over edgeMax 112): a dark grey / green / brown outline takes the colour inside it,
  darker (owner: "the others with a stroke too"; the Daisy first). Deeper pixels still need the black test (dark
  details stay); calls with opt.dark (scythes) are unchanged.
- (Nov 24 2026 p) Zigzag Stairs: no walking up any more (owner: "so you can still walk through"): only landing on a
  step top from above (or standing on it) holds you, like a Wooden Platform; walking into it goes straight through.
- (Nov 24 2026 q) Mannequin wrench again, but like a SIGN (owner): `BLOCK[MANNEQUIN].sign = true`, so the wrench opens
  signs.js editSign (title EDIT MANNEQUIN) and whoever stands at it sees the text in the sign bubble; its text is kept in
  `signs` (goes with the block when broken). Dressing it is still a click with a selected wearable (useMannequin); the
  old clothes pop-up (openMannequin) stays unused. needsSetup checks a Mannequin's clothes before the sign rule.
- (Nov 24 2026 r) Holding a rod, a background with no water on it is punched / broken (fish.js act; it used to try to
  cast there). The dock handle over the hotbar is three LINES stacked, see-through until used (css/dock.css).
- (Nov 24 2026 s) THE CHAT moved to the TOP (hudcard.js, replaces the right-edge #chatBtn drawer): `.gchat` fills the
  gap between the profile card and the top-right buttons (`gcLayout`); closed = the newest line + a handle (three lines,
  unread number) — drag the handle down and the panel comes out as tall as pulled (`gcH`), tap = open / close.
  `#chatIcon` (top right) opens `#chatBar`: one whole-width input at the top; Enter sends (via the panel's gText /
  gSend, mode button cycles LOCAL / FRIEND / SHOUT) and it hides; Enter on a keyboard (chatOpen) opens it too.
  FIXED: guide.js had its own `gRender` (same name as the chat's) and, loaded later, replaced it: the chat panel's list
  never drew. Renamed `guideRender`. (Other same-name functions found, NOT changed: `splash` in gates.js / handfx.js,
  `stoveCook` in dyes.js / moon.js — the later file's wins.)
- (Nov 24 2026 t) Splash Wars on a touch screen (events/swstick.js, after rvb.js): while a round is played
  (rvbPlaying) body.swplay swaps the left arrows for `#swStick` (drag left / right without lifting: holds the walk key
  past SW_DEAD px) and hides Jump; back to normal after. body.rvbrun (any round phase) hides the closed chat strip and
  the guide / news row (the round's scoreboard / team panels are there).
- (Nov 24 2026 u) ui/hudbtns.js (after guide.js): guide + news buttons in `#hudLeft` under the profile card; the
  top-right buttons drawn at HB_TOPR_ZOOM 0.82; the chat's fonts a size smaller; the Shop button is a white house icon
  (no SHOP text); Settings -> Buttons: opacity / colour (Default or a swatch) / corners for SHOP, chat, guide, news and
  menu (localStorage `balbtopia.hudbtn`, CSS vars --hbOp / --hbCol / --hbRad, body.hbcol).
- (Nov 24 2026 v) Chat panel: no Send button (Enter sends, keydown + a keyup fallback for phone keyboards), the mode
  button beside the box is the tabs' size (62 px wide); its height while open is kept between `gcMinH()` (measured: the
  header + the 4 tab buttons + the box fit, nothing overlaps) and GC_MAX_H (min(300 px, half the screen)).
- (Nov 24 2026 w) Chat panel: the box is as tall as the mode button (22 px, hudbtns.js), and there is no minimise
  button (#gMin hidden): the handle closes it (drag up / tap).
- (Nov 24 2026 x) farming.json: the Hose Valve's tree and splice removed (the item has been gone since build v; they
  only gave "skipped tree / splice" warnings). The "inline script violates the Content Security Policy" message seen
  with VS Code Live Server (:5500) is Live Server's own reload script, not the game's (index.html has none).
- (Nov 24 2026 y) index.html CSP script-src also allows one hash: 'sha256-vvt4KWwuNr51XfE5m+hzeNEGhiOfZzG97ccfqGsPwvE='
  = VS Code Live Server's injected reload script (owner tests on :5500). Only that exact script; still no other inline
  scripts allowed. (If Live Server changes its script, the console shows the new hash: replace it.)
- (Nov 24 2026 z) The phone app (LIVE_APP: opens the Pages site) went blank after the day's big update; most likely
  its WebView mixed cached OLD scripts with the new index.html. scripts/stamp-build.js (Pages workflow, after
  make-config, before make-ota) adds ?v=<WEB_BUILD> to every local <script src> / stylesheet in the deployed
  index.html, so a new build never loads old cached files. Local testing unchanged.
- (Nov 24 2026 za) hudbtns.js: the profile card wraps, the DAY + time are a row under it; #hudLeft (guide / news) is a
  column; on a short screen (max-height 520 px) the log in window is drawn at HB_LOGIN_ZOOM 0.64 and the world list at
  HB_POP_ZOOM 0.78; both narrower everywhere (log in min(88vw, 400px), world list min(88vw, 360px)).
- (Nov 24 2026 zb) Chat panel glides open / shut (`gcOpen` / `gcClose`, GC_ANIM 200 ms, height + fade; class `anim`
  lifts the min-height while gliding); pulled up past its smallest it follows the finger, and letting go glides it shut.
- (Nov 24 2026 zc) hudbtns.js: the profile card is a GRID (a wrapping flex box was as wide as its one-line content),
  so no empty space; every window but the bag drawer / world list is drawn at HB_WIN_ZOOM 0.82 on a short screen; the
  chat's mode list is a ROW of chat-sized buttons (62 x 22) in their own colours (SYSTEM gold, SHOUT blue, LOCAL navy,
  FRIEND green; ids `#gModes .gm-*` / `#gModeBtn.gm-*` beat blue.css's `#gModes button`), with `#gModesShade`
  darkening the rest while it is open (tap = close; picking one closes it).
- (Nov 24 2026 zd) BAG SLOTS ARE BOUGHT, no more level unlocks: ui/bagslots.js (after economy.js; wraps `buy`,
  `signInOnline`, `playerData` / `applyPlayer`). Shop WORLD tab, first card: "Extra Bag Slot" (`bag_slot`, never in
  the bag) opens 1 slot at once; price 2000 + 500 x slots bought (BSLOT_BASE / BSLOT_STEP), up to BAG_MAX (56 buys over
  BAG_FREE 74). player.js bagSize = BAG_FREE + bagSlotsBought(); slots a level had opened before (2 a level from 10)
  count as bought once (bslotLegacy, and the server's first my_bag_slots). Online the server keeps the count and takes
  the gold: schema.sql bag_slots table, my_bag_slots(), buy_bag_slot() (returns gold/held/bc/slots; GM free); the same
  numbers on both sides. Offline: save field `bagSlots`. Locked bag cells say "Shop" and open the Shop on that card
  (`bslotOpenShop`); "bag is full" toasts point to the Shop; menu.js no "+2 bag slots" level toast.
  Run supabase/admin/2026-11-24_bag_slots.sql once.
- (Nov 24 2026 zd) Chat strip: GC_GAP 50 px from the profile card and from the top-right buttons (8 px when the
  screen is too narrow for that), hudcard.js gcLayout.
- (Nov 24 2026 zd) Name tag height follows the head: render/nametop.js `nameRow(c)` = the highest solid row of the
  bald head (per skin) or of the hair / hat / face / ear items drawn alone through drawWorn (so hatfit's hat lift
  counts), cached per outfit; render.js, gates.js, jump.js, rest.js use it instead of NAME_TOP (now only the fallback
  while the body picture loads). Bald: the tag is just over the head, with the same 4 world px gap as over hair.
- (Nov 24 2026 ze) Wooden Table joins its neighbours: furniture.js `tablePic(f)` (f: 1 joined left, 2 right; softCanvas,
  no black lines) is one long top + apron, legs only at the ends; the band across the legs is gone (blocks.js too).
- (Nov 24 2026 ze) Bubbles: a sign's SIGN_LIFT 6 px over its tile (was 2); a Mannequin's over the figure's head / hair
  (nameRow) + MANN_LIFT 5 (signs.js drawSignBubble).
- (Nov 24 2026 ze) Mannequin faces the way you face when placing it: MANNEQUIN in FACING (furniture.js), bit FACE_LEFT
  -> drawMannequinAt(..., face) flips it.
- (Nov 24 2026 ze) Seated (chair / couch) every emote works: rest.js draws drawEmoFace / the /dance smile, the back
  sleeve while /omg, /nice or /dance moves the arms; emotes.js allows /sleep seated (not in bed); jump.js /dance
  seated = c._dance only (arms go round, no turning / breathing).
- (Nov 25 2026 a) Owner's new.zip, all added (names / prices / rarity by Claude; schema.sql rows + supabase/admin/
  2026-11-25_new_items_bubble_pack.sql: RUN IT once):
  - Clothes (pixelwear.js, cut by pixelwear_cut.py; the new files call the shirt layer 'shirt', read as 'tshirt'):
    Gold / Crimson / Silver Trim Jacket (shirt-1..3), Caveman Fur (shirt-4), Messy Mop hair (messy-hair).
  - Swords, NEW items/pxswords.js (after rodknife.js), pictures by art-source/items/pxsword_cut.py (6 frames x 100 ms in a
    row, assets/items/held_<id>.png): Silver Blade (sword), Prism Blade (sword-effect: colours cycle), Void Cleaver
    (bigsword; owner: "change its name"): held by the raised BACK arm, the sword lying behind the head, drawn behind the
    body (blockySleeves 'back'), back arm kept up (blockyTarget). Shop TOOLS. BREAKING (owner: "the weapon itself breaks
    it, spinning"): the sword turns PXS_SPIN (2) times round the hand per punch on top of the arm's swing. The Cleaver
    stays in ITS hand (owner: "facing right, the right hand; facing left, the left"): that (back) arm goes round once
    a punch from hanging down (0) back to 0, exactly like the pickaxe's arm (blockySpin; owner: "from 0 to 0 like the
    pickaxe, only the other hand"), the sword turning with the arm (no extra spin), all of it BEHIND the body (owner:
    "when swinging it stays at the back"; `pxsCleaverHit`); between punches the arm eases back up. The other two
    swords also spin PXS_SPIN round the hand.
  - Bubble Gum (bubblegum.js): (1) when it pops, the owner's popped gum (bubblegumpop.aseprite 'bubble' layer ->
    assets/wear/bubble_gum/pop.png, bubblegum_cut.py) sticks on the mouth while you fall, gone when you land
    (P.bubPop; net bg 3; render.js passes bubPop). (2) Not unlimited: the Shop sells a pack of BUB_PACK 10 for 6,000
    (shop_prices ('bubble_gum', 10)); every bubble uses one (`bubUse`: the bag's first, then the worn one), toast
    "N left". A bubble already blown keeps going after the last piece. (3) Gum SELECTED on the hotbar + click another
    player (Net.playerAt, within BUB_GIVE_RANGE 10 tiles, not dead / sitting / already floating): uses one of yours,
    net.js `N.sendBub` -> broadcast 'bubgive' { to, from } on world:NAME -> `Net.onBub` in the target's game starts
    their bubble (free for them, toast "X blew a bubble on you!").
  - THE DEFAULT CHARACTER IS BARE (owner's default_look without sando / short layers, kept as
    art-source/wear/pixel/bare/default_bare.aseprite; the old one as bare/default_dressed.aseprite). The body frames
    were NOT re-cut (every clothing picture was cut against them): pixelwear.js paints hidden pieces over an EMPTY slot
    instead: `bare_chest` (shirt slot empty) and `bare_legs` (pants slot empty, no dress), per skin tone, idle + sit
    (`pxwBareFor`; not on the Mannequin or bag icons); one old shorts outline pixel outside the body is cut out first
    (bare_legs/erase_idle.png by art-source/wear/bare_erase.py, PXW_ERASE). The old look is now 2 Common items, White
    Sando and Navy Shorts (200 gold each; their pictures are empty: wearing one just stops the skin being painted).
    Not done: his 1 px changes (sleeve tips a lighter pixel at row 29, a nose pixel gone) apply only through
    bare_chest's sleeves; the face is unchanged.
- (Nov 25 2026 a, owner: "the Gold Trim Jacket and the other new shirts lose the part at the neck when jumping") in the
  air render.js draws the jump head (blockyAirFace: every row above BLOCKY_NECK_ROW) over the body, covering a collar
  that reaches above the neck. pixelwear.js wraps blockyAirFace: the worn pixel shirt's rows above the neck are drawn
  back over it (cached per skin / pose / shirt, PXW_AIR; the character from PXW_CHAR_NOW, set in its drawCharacter wrapper).
- (Nov 25 2026 b, owner) Build '2026-11-25 b':
  - Menu open = things BLINKING on the left of the screen (wings, a piece of the world): charPortrait (ui.js) drew the
    Profile picture on the screen canvas's top-left corner every 70 ms and put the pixels back. It now draws on its own
    canvas (swaps the global `g` for a moment); musicpack.js / factorypack.js posters the same way. Never draw a
    character "on the corner of the screen and put it back" again.
  - Placing a solid block on a tile where ANOTHER player stands is refused too (actions.js `overlapsPlayer` also checks
    `Net.remotes`, ghosts don't count; render.js place preview and shop.js use the same function).
  - Respawn / toDoor at the main door (Menu -> Spawn, death, owner's Spawn): no smoke any more, only the fade-in.
  - Others see the WHOLE death animation: net.js onPos no longer snaps a dead remote to its new spot (the door) until
    its death animation is over; the position message has `dd` (dead), which starts the animation if the 'die' message
    was missed (`r.diedAt` stops it starting twice).
  - The soul flying up has the dead body's face (expr_dead: X eyes, frown) instead of the weak face (render.js ghostSprite).
  - Shop / Menu one height (css/style.css end + ui/winsize.js): the card list is always two rows (or what fits in 84vh),
    a shop tab without sub-tabs (AUTUMN, PETS, PACKS) keeps an invisible sub-tab row (`.ssub.ph`), the shop's height is
    --shopH and every Menu tab is at least that tall; the tab columns (#shopTabs, #menu .tabs) are as tall as the
    window, buttons stretched to fill it with bigger text (10 px, 8 px on short landscape screens).
  - events/autumnseeds.js: Autumn Leaf Block (= Leaf Block + Red Block, Rare), Maple Plank Block (= Wood Block + Orange
    Block, Rare), Autumn Leaf Wall (= Wooden Background + Red Block, Uncommon) and Bubble Gum (= Bubble Wrap + Amber
    Glass, Rare) grow from seeds (SPLICE here + data/farming.json trees / splices); breaking the blocks / wall rolls
    breakDrop like any grown block; their ripe trees give 1-3 (`SEEDED_FRUIT`, plant / splice wrappers). Bubble Gum is
    out of the Shop (bubblegum.js; schema.sql shop_prices row + keep-list entry removed, item_info rows for the 4 items
    and seeds added: RE-RUN schema.sql).
  - Autumn Chest rare prizes much rarer (AUTUMN_LOOT: wings 0.1, Fall Machine 0.15, scythe 0.2). Getting one plays
    events/rareprize.js (build c changed it, see below): 3 white blinks like the weather flash, the prize rises out of the chest in a big bubble
    (owner's bubble.aseprite -> assets/fx/rare_bubble.png by art-source/fx/rare_bubble_cut.py, his layers with their
    opacity, WITHOUT 'Layer 4' = the ring / stroke), gold glow behind it, it pops at RARE_FX.pop (the drop is hidden and
    can't be picked up until then: `d.outT` in the future), lots of small bubbles and pixel stars (no outline) rise
    and wobble; everything has a drop shadow. Only on the opener's screen. Drawn from a drawWeatherFlash wrapper.
  - Splash Wars stick (swstick.js) moves every way: up past SW_UP 20 px = jump (P.buf on the push, ArrowUp held),
    down = ArrowDown; left / right as before.
- (Nov 25 2026 c, owner) Build '2026-11-25 c':
  - Autumn Chest: the three Leaf Gliders (ride_leaf / _green / _yellow, 0.1 each) are very rare prizes now and OUT of the
    Shop (autumn.js removes them from SHOP; schema.sql shop_prices rows + keep-list entries removed). Gold prize
    1,000 - 2,000 (was 5,000 - 10,000; owner picked "1,000-2,000"). Breaking the chest: only the break smoke (the burst of
    little square leaves is gone).
  - rareprize.js: the prize no longer floats up in a big bubble (and isn't hidden): only the bubbles and stars rise out
    of the chest. Blinks `RARE_FX.blinks` [start, ms, strength]: two quick (170 ms) then one slow (1,100 ms). The Leaf
    Gliders are in RARE_PRIZES.
  - Walking: the hair / hats / face pictures / back items bounced on a still head (the blocky walk frames keep the head
    on one row, the body is drawn with no bob, but those got WALK_BOB's dy). render.js `wornDy` = 0 while walking
    (drawBehind, the faces, drawWorn); the sleeves still use dy.
  - The soul's wings sit on the back at the shoulders (render.js WING_ROOT { x, y, up }), not up by the head.
  - Void Cleaver: no `sparkle` (no rising "+" sparks while held or on hits).
  - Shop pop-up: a Quantity row (- [n] +, 1..SHOP_QTY_MAX 99, capped by what you can pay) for ordinary things
    (`shopQtyOk`: not sets / packs of pieces, bag slots, real-money things, clothes); the price shown is for all of
    them. The count goes to buy() through `shopCnt` (the buy wrappers pass on only `s`). Online: economy.js
    `Wallet.buyN` -> new schema.sql `shop_buy_n(item, qty, count)` (one call; an old server: shop_buy count times).
    After buying (shop.js, sets.js, starterpack.js, fish.js, bagslots.js, concert.js) the Shop STAYS OPEN
    (`shopBought()`: re-render, keeps the list's scroll); only the pop-up closes. RE-RUN schema.sql.
- (Nov 25 2026 d, owner) Build '2026-11-25 d':
  - blocks/seasonbush.js: Hedge / Rose Hedge / Foliage follow the season (`bushSeason()`: Snow machine -> 'snow', Fall
    machine -> 'fall', else the Autumn event dates -> 'fall', WINTER_FROM..WINTER_TO (Dec 5 2026 - Mar 1 2027) ->
    'snow'). 'fall' repaints the green pixels in orange / red / gold soft patches (`seasonFall`, `bushBlob`) and every
    0.35-0.8 s a petal (autumn.js autLeafPart) leaves a hedge / foliage on the screen drifting right and down (max 14).
    'snow' adds a snow cap on top sides with nothing above and a few flakes (`seasonSnow`). Bag / Shop icons stay green.
  - items/balloon.js: Red Balloon (`red_balloon`, Shop TOOLS 3,000; owner's balloon.aseprite in art-source/items/pixel,
    cut by art-source/items/balloon_cut.py -> assets/items/balloon.png). A pendulum on a string from the front hand
    (the hand's spot noted in a blockyTool wrapper that draws nothing; the balloon drawn BEHIND the character with the
    hand from the frame before): standing it floats over the hand swaying / bobbing, moving it swings back up to
    `BAL.trail` rad. State per character (`balKey`: yours on P, render.js makes a new object for you every frame).
  - Autumn Stick (`autumn_stick`, owner's autumn-stick.aseprite in art-source/items/held, cut by pxsword_cut.py):
    pxswords.js entry with `frames: 1`, `noShop`, `noSpin`; a 0.1 Autumn Chest prize (rare show too). items/autumnstick.js:
    every punch with it throws a copy from the hand to the spot hit, turning counter-clockwise and fading; the stick
    stays in the hand (yours and others').
  - schema.sql: red_balloon shop_prices row + keep list; item_info red_balloon / autumn_stick. RE-RUN schema.sql.
  - (his bubble.aseprite sent again: the same file as before, nothing changed.)
- (Nov 25 2026 e, owner) render/seasonnature.js: the nature blocks follow the season like the hedges (bushSeason):
  NATURE_IDS (grass, daisy, rose, poppy, bushes, sunflower, vines, leaf / moss / bamboo blocks, potted plants, palm /
  banana / bonsai trees, mushrooms...) + Dirt's grassy top. A drawTileBlock wrapper (outside softstroke's) swaps every
  STILL picture they draw for a season copy (`natPic`, kept per picture): 'fall' = seasonFall on the green pixels,
  'snow' = `natSnow` (snow on the top of each leafy column when the tile above is empty, a few flakes). Pictures with
  under 4% green are left alone. Animated / repainted pictures are not swapped (the round Bush stays green in snow).
  The mountains (daynight.js, no machine): drawAlpine 'sunny' -> the season's look ('fall' / 'snow') by the calendar
  (`seasonByDate`); sunrise / sunset / night unchanged.
- (Nov 25 2026 f, owner) Build '2026-11-25 f':
  - Red Balloon: the string's end no longer lags off the hand when moving: the hand is kept RELATIVE to the body
    (`st.rel`) and moved with the body to this frame before the balloon is drawn behind the character.
  - Autumn Stick throw: counter-clockwise facing left, clockwise facing right.
  - Falling leaves: smaller (autumn.js FALL_LEAF_SCALE 0.55, the Fall Machine's too), and they fall in the background in
    the autumn SEASON as well when no Weather Machine is on (render.js, `seasonByDate() === 'fall'` + dnOn).
  - Boxing Glove: his boxing-gloves.aseprite (art-source/items/pixel) -> assets/items/boxing_glove.png
    (art-source/items/glove_cut.py); glovepunch.js draws HIS picture (mirrored; GLOVE_CELL 6 body px a pixel,
    GLOVE_HAND [4, 6]) worn and flying; the drawn glove (GLOVE_PIC painter, art/tools.js icon) removed; icon = his glove.
  - Void Cleaver: his new bigsword.aseprite (16 frames of 100 ms) re-cut by pxsword_cut.py; PXS.void_cleaver
    `frames: 16`, at [-5.83, -14.5]; a back sword's grip = -at.x.
- (Nov 25 2026 g, owner) Void Cleaver: his bigsword.aseprite again, now with an 'effect-blade' layer (opacity 220)
  and one 'effects' layer (the file before had TWO layers both named 'effects': pxsword_cut.py keys cels by layer name,
  so one was lost). Re-cut: every frame now has the blade glow + the sparks. Same box (38 x 14), same `at`.
- (Nov 25 2026 h, owner) Boxing Glove placed exactly as in his boxing-gloves.aseprite: out of BLOCKY_TOOL_SKIP, drawn on
  the blocky FRONT hand (`gloveOnHand`, pxsDraw's transform, GLOVE_AT [-3.83, 1.5] from the front shoulder) AFTER the
  front sleeve (his top layer); the old drawArmWithTool / swingTurn / drawToolSwing glove wrappers and gloveDraw removed.
  A punch throws a copy of his glove from the hand to the tile (`gloveThrows`, GLOVE_FLY: fist first, growing 1 -> 1.9,
  fading), drawn from drawWater; yours (startPunch) and others' (their punches). punchPlayer's double push kept.
- (Nov 25 2026 i, owner) Build '2026-11-25 i':
  - items/vcbreak.js: a block hit with the Void Cleaver shows his claw marks (void-cleaver-break-effect.aseprite ->
    assets/items/void_cleaver_break.png, art-source/items/vcbreak_cut.py) instead of the crack: hit 1 plays frames 1-3
    (100 ms), then frame 4 / 5; a tougher block: the hits after the first split over 4 then 5 (`vcbFrame`: 1-3, 4, 4,
    5, 5 for 6 hits). drawCrack now gets (px, py, T, r, i, n, need[, remote crack]); remotefx.js rCrack keeps the
    hand id (`tool`) and the first hit's time (`t1`). Yours: hitBlockAt wrapper (`VCB_MINE`).
  - /love = his heart-eye.aseprite (art-source/character/expressions; expr_love_cut.py): <skin>/expr_love.png = his
    mouth + his eyebrows raised 1 px, the hearts taken out; assets/fx/love_eyes.png = the two hearts, drawn each
    PUMPING round its middle (`emoBeat`, `loveEyeBoxes`); the floating hearts = one of his eye hearts, small
    (assets/fx/love_heart.png). The old drawn hearts / grin / heart helpers removed.
  - Shifty Eyes (`shifty_eyes`, Eyes slot, Shop 5,000; his eye-1.aseprite in art-source/wear/pixel/eye): 7 frames of
    100 ms. pixelwear_cut.py cuts an animated 'eye' file into idle.png + idle_f1..6.png; pixelwear.js PXW_ANIM ->
    ANIM_N (wear.js wearArt frame).
  - wear/salbabida.js: a new FLOAT slot (side column) and 4 Swim Floats (blue / green 4,000, chicken / monster 8,000;
    his *-salbabida.aseprite in art-source/wear/pixel/salbabida, art-source/wear/salbabida_cut.py -> assets/wear/<id>/
    ring.png + icon.png). The ring is drawn over the body under the front arm (blockySleeves wrapper). In water
    (`ringFloating`: water at FLOAT.ring of the height) you float: held with the ring on the surface (step wrapper),
    counted as standing (walk / jump off); upright (jumpFrame `_bj` null), arms circling only while moving
    (`c._swim` = moving), normal face (render.js `!c._ring`). (The older pants-slot cow / duck rings are unchanged.)
  - schema.sql: shop_prices + keep list + item_info for shifty_eyes and the 4 floats. RE-RUN schema.sql.
- (Nov 25 2026 j, owner) Void Cleaver (items/vcbreak.js): no break smoke on its hits / breaks (breakPuffs wrapper:
  `vcbHitting` during your hitBlockAt, your / others' punch on that tile, or a recent rCrack with its tool); a neon rim
  round the sword in the hand (`neonSheet`: 1 px bright #c8b8ff + 1 px soft #7a4cff, 2 px bigger each side; drawn
  under it in a pxsDraw wrapper, pulsing VCB_NEON.pulseMs); the same rim round the claw marks flares on every hit and
  fades out over VCB_NEON.markMs (VCB_MINE .t / rCrack .t = the last hit).
- (Nov 25 2026 k, owner) Void Cleaver: the neon rim goes round the SWORD only (pxsword_cut.py also writes
  held_void_cleaver_core.png = layers 'sword' + 'effect-blade', same box; vcbreak.js VCB_CORE_IMG), not the sparks.
  Claw marks: the hit before the breaking one always shows frame 5 (`vcbFrame`: a 3-hit block's 2nd hit plays 4 then
  5). Wings (backfit.js BF_WING_LIFT, frame px up from the shoulder line): every pair 6, Tiny Vampire and all
  (glowing) Crystal Wings 14, Tiny Devil Wings 0 (owner: fine as they are).

## 2026-11-25 l — new Void Cleaver art + blade-only glow
- art-source/items/held/bigsword.aseprite replaced with the owner's new file; re-cut (38x17, at [-5.83, -16.5], 16 frames).
- pxsword_cut.py CORE = effect-blade only → held_void_cleaver_core.png is just the effect-blade.
- pxswords.js: back-sword grip is now `[-at.x, -5.5 - at.y]` (keeps the same hand point when `at` changes).
- vcbreak.js: the sword neon is now a GLOW (VCB_GLOW: soft 3 px halo fading out, under the sword, pulsing) + the blade brightened with 'lighter' on top. Break-mark neon unchanged.

## 2026-11-25 m
- Void Cleaver back to the earlier art (bigsword.aseprite = the 12:16 upload; 38x14, at [-5.83, -14.5]). The neon STROKE
  (rim) is round the effect-blade layer only (CORE in pxsword_cut.py). neonSheet's glow mode stays unused.
- vcbreak.js: the hits are smokeless, the BREAKING click puffs (yours: SFX_BREAK sets vcbBreakAt the same frame; remote:
  rCrack n >= need). Tested: a 6-hit block = 0,0,0,0,0 puffs then 3 on the break.
- actions.js: burst() is off everywhere (BURST_OFF) and placeFx has no chips: placing = the smoke only.
- Swim floats: out of the Shop, into the Splash Wars Ticket Exchange (blue/green 500, chicken/monster 1000 tickets,
  excl). SPW_V 'SPW:7' rebuilds the lobby booth shelves. schema.sql: new block at the end (re-run).

## 2026-11-25 n
- Shifty Eyes: pixelwear_cut.py writes the WHOLE eyes layer for every frame of an animated eye piece (idle.png too, it was
  empty), not the diff against the body: the smoothed diff's soft edges let the body's own pupil show as a dark
  rectangle outline. All his frames have the body's eye shape, so it covers it exactly.
- /love hides eye pieces (render.js LOVE_HIDES: shifty_eyes, bold_eyeliner); the check is in photo_wear.js's drawWorn
  wrapper (it draws the face slot LAST) and render.js drawWorn. Glasses still show.

## 2026-11-25 o
- Void Cleaver smoke ONLY when the thing breaks, for every punch: vcbreak.js wraps `act` (and Net.onPunchFx for other
  players) so the whole punch is smokeless (vcbHitting), and a puff goes through only if what was hit is gone
  (vcbBroken: block damage >= its hits, background cleared, tree taken; punchTree wrapper marks the tree tile).
  Build m's break-SOUND trick is gone: a background hit plays that sound too, so its hits puffed. Tested: block 0x5 then
  3 on the break; background 0 then 3.

## 2026-11-25 p — Boomerang, Bow, Pamalo, Obsidian Cleaver (names / prices by Claude)
- art-source/items/held: boomerang.aseprite, bow.aseprite, pamalo.aseprite, bigsword-1.aseprite; pxsword_cut.py cuts
  held_wooden_boomerang / held_hunter_bow (ROWS: only rows 10+, the top rows are the arrow) / held_pamalo /
  held_obsidian_cleaver, and EXTRA bow_arrow.png (the bow file's top rows).
- pxswords.js PXS: wooden_boomerang (Epic 15k, noSpin), hunter_bow (Epic 20k, noSpin), pamalo (Rare 9k, back),
  obsidian_cleaver (Epic 30k, back). All in the Shop (TOOLS); schema.sql shop_prices + keep-list + item_info.
- autumnstick.js: THROWN table (autumn_stick, wooden_boomerang): every punch throws a spinning copy that fades.
- items/bow.js (new, after autumnstick.js): inReach is 5 tiles with the bow (like the water guns); every punch shoots
  the arrow from the hand to the spot (BOW.speed 900 px/s), it fades in the block (stayMs). Remote players too.

## 2026-11-25 q
- Hunter's Bow: no swing. bow.js wraps blockyTarget: the front arm (with the bow, which points ALONG the arm in his
  picture) points at the spot: at the punch while shooting, and for you also at the pointer while just holding it.
  Angle = atan2 - PI/2, clamped to [-PI, 0] (straight up .. straight down).
- Wooden Boomerang, Hunter's Bow, Pamalo grow from seeds, not sold (PXS `seed`/`noShop`, PXS_SEED in pxswords.js +
  data/farming.json): Boomerang = Red Block + Wood Block, Bow = Death Spikes + Wooden Platform, Pamalo = Rock + Wood
  Block (tree 360 s, seed chance 0.3, as weapons.js). Obsidian Cleaver stays in the Shop. schema.sql: their
  shop_prices rows removed (+ a delete at the end).

## 2026-11-26 a — own realtime server (owner: "run the realtime on my own PC")
- rt-server/ (Node 18+, `ws`): server.js, start.bat (restarts it), config.example.json -> config.json (gitignored),
  README.md (Tagalog setup steps). Carries world:NAME, build:NAME:LOCKV and lobby. chat:NAME and inbox:UID stay on
  Supabase (the database sends on them: send_chat / lobby_send).
  - Login: auth/v1/user with the player's token. Each join: rpc rt_check(topic) with that token (same rules as the
    realtime.messages policies: banned, world bans, can_send_build) -> recv / send. Sends without `send` dropped.
  - Presence keyed by the login's user id (can't be faked). 80 msgs/s per connection, 512 KB per message, ping 25 s.
  - Address: "tunnel": "quick" spawns cloudflared (cloudflared.exe in the folder, or on PATH) and writes the
    trycloudflare wss:// address to Supabase (rt_set_url, with the secret) every minute; Ctrl+C writes null.
    Or "publicUrl" (named tunnel / own domain), or RT_URL in .env (make-config.js -> online-config.js).
- schema.sql: rt_check, rt_server table (secret_hash; the owner sets it once in the SQL editor), rt_set_url, rt_url
  (only if checked in within 3 minutes).
- www/js/online/rt.js (before net.js): RT.channel = a stand-in with the Supabase channel API net.js uses (on,
  subscribe, send, track, untrack, presenceState, unsubscribe). On subscribe it picks: own server (RT_URL, or rt_url;
  must log in within 5 s) or a real sb.channel with every handler moved over. Refused topic -> Supabase. Lost: retries
  (1, 2, 4, 8 s); not back in 20 s -> all stand-ins to Supabase for the session. RT.reset() on sign out.
  net.js: world / build / lobby use RT.channel; dropChannel unsubscribes stand-ins; RT.init(sb).
- Tested in Node with a fake Supabase: presence, broadcasts, build send rights, banned -> Supabase, server down at
  start -> Supabase, server restarted -> rejoined (SUBSCRIBED again), server gone -> Supabase.

## 2026-11-26 b
- index.html CSP connect-src now has wss://*.trycloudflare.com (build a's own realtime server was blocked by it: the
  Node tests didn't load the page). A named tunnel / own domain must be added there too (rt-server/README.md).
- ui/announce.js + style.css .annc (DRAFT, owner to approve the look): announce(kind, text, title?) shows a 100 px
  banner under the chat for 5 s (ANNC.ms), queued: 'announce' blue ANNOUNCEMENT!, 'rare' rainbow CONGRATS!, 'event'
  gold SPECIAL EVENT!; the title's gradient flows and it pulses. Not called from anywhere yet.

## 2026-11-26 c
- Banner redone with the owner's art (art-source/ui/annc_*_full.png -> www/assets/ui/annc_{announcement,event,special}
  .png at 0.4, shown at ANNC.scale 0.6): his title centred over a full-width band (his RECTANGLE: black 51 %), the
  text in it ([words] coloured: announce yellow, event green). Fades in moving up, out moving down after 5 s. Under the
  chat. Gong sound (assets/sfx/gong.mp3; Sfx gong; see 26 d). His title says
  "ANOUNCEMENT" (his spelling). 'special' isn't used yet (owner: "stay muna").
- WORLD_EVENTS (announce.js): entering SPLASHWARS / MOONEVENT shows the EVENT banner.
- ui/announcements.js: GM -> NEWS -> "+ ANNOUNCE": text (200), Now / Later (datetime), Preview, a Waiting list with x.
  schema.sql gm_banners + post_banner / delete_banner (GM); Net.bannersDue / bannerPost / bannerDelete. Players poll
  every 30 s and time each one; up to 60 s late still shows; seen ids in localStorage.
- Moons: MOON_ROCK_MAX 100 (moonstay.js), moonevent.js tag MOONEV6 (moons rebuilt once for it).
- rvb.js: the kills list (#rvbKills) is hidden; tapping the top clock (#rvbHud) opens it centred, RED | BLUE side by
  side, X closes; closes itself when the round isn't playing.
- swstick.js: the stick's middle follows the thumb past the edge (swO), so turning / going up from a side is a short
  move; held up re-jumps each time you're on the ground (P.buf, ground only).

## 2026-11-26 d
- Gong = the owner's file (art-source/sfx/gong-original.mp3, 8 kHz mono) -> www/assets/sfx/gong.mp3 (loudnorm -16
  LUFS, 44.1 kHz, fade at the end). The made one (gong_make.py) is gone.
- Background music louder in worlds: TMUS_GAME_VOL 0.09 (was 0.05).
- Settings: "Music" (settings.music: the landing / game background loop, titlescreen.js tmusSchedule) and "Sound
  effects" (settings.sound, as before; it no longer stops the music). The landing page's music button stays too.
- Splash Wars kills panel bigger (12 px text, 210 px columns, bigger X).

## 2026-11-26 e — the GM's SPECIAL EVENT
- ui/specialevent.js: NEWS header (GM): + NEW, + ANNOUNCE, SPECIAL EVENT, then X on the right (news.js .nl-head).
  The SPECIAL EVENT box (also a tab in the ANNOUNCEMENT box): worlds with players in each (Net.worldCountsNow =
  world_counts; tick, or type a name), 8 item slots (name from a list + amount; 400 in all), optional message, START.
- Everyone: SPECIAL EVENT banner (poll gm_events every 30 s, up to 90 s late). In a picked world the first game to
  ask claims it (claim_gm_event) and puts every item, one per drop, on random tiles with no block (fg 0; drops float),
  uid 'ev<event>_<n>', sends them 20 / 0.5 s, saves the world. Others accept 'ev' drops from anywhere once
  gm_event_ok says the event is for this world; takes of ones not seen yet are remembered (spTaken). A world nobody is
  in gets them when someone comes in within a day.
- schema.sql: gm_events, gm_event_done, post_gm_event (GM; 20 worlds, 400 items), claim_gm_event, gm_event_ok.

## 2026-11-26 f
- Special event duration: the box has 1 / 3 / 5 min buttons + minutes (1-60). schema.sql gm_events.dur_s,
  post_gm_event(worlds, items, body, dur) (4 args), claim_gm_event refuses after created_at + dur_s. Games drop the
  event's items when its time is up (spEnds; sweep every 1 s, then saveWorld), also old 'ev' drops of no event they
  read (spKnown), not fresh ones from another game (d.spLive, then it reads the event to learn its end). The banner
  says "for N minutes". Clock: the server's created_at against the phone's clock.
- NEWS / news editor / ANNOUNCEMENT / SPECIAL EVENT windows: the Shop's width (min(100vw - 150px, 560px)) and height
  (--shopH or 400 px, at most 84vh - 14px), contents scroll inside (style.css end).

## 2026-11-26 g
- Special event slots are buttons: tap -> spPicker (every item like the GM bag: GM_TABS / itemCat tabs + search, 240
  icons at most, search for more) -> askQty (1-400) -> the slot shows icon, name, xN; its x empties it. No more text
  inputs / datalist.
- The fixed-height windows (style.css end) get grid-auto-rows: max-content so a list in them isn't squashed to 0.

## 2026-11-26 h
- Special event items only on a tile with a floor under it (solidAt or isPlat below, not lava; the tile itself
  empty), still random among those. Tested: 40 drops, all on floors, 29 rows / 35 columns.

## 2026-11-26 i
- Special event: 4 slots (SP.slots), each a square bag cell (.cell: icon, the amount in the corner `.n`, + when
  empty, a round x to empty it). The picked duration button is lit. Default text: "lying around" (not floating).

## 2026-11-26 j — faster start
- config.js loadAssets: the loading waits only for the non-skin pictures + SKIN_KEEP (porcelain, peach, honey) + the
  last skin used (localStorage balbtopia.skin, saved by render/skinwait.js): 310 pictures instead of 622. The other
  skins (assets/character/<skin>/) load right after (LAZY_SKIN, loadLazySkins); skinReady(s).
- render/skinwait.js (last before main.js): drawCharacter draws a not-yet-loaded skin as its SKIN_STANDIN (tan /
  brown / deep -> honey, Subscriber skins -> porcelain) so no cache keeps half-loaded pictures; skinLoaded(s) clears
  OUTFIT, ARMS, BLOCKY_ARM, PXW_*, TOPLESS_CACHE, TEE_ARMS, HAIR_LIFT keys with that skin.
- bootflow.js: BF_STEP_MS 0; the loading screen shows no step text / bar (style.css end), fades in 0.2 s; then
  bfLandFlash: three white blinks (rare prize timing) and the log in pop-up after the two quick ones (body.landflash).

## 2026-11-26 k
- news.js newsEl puts its windows (NEWS, editor, ANNOUNCEMENT, SPECIAL EVENT, the item picker) in #wrap like the
  other windows (they were on body, above #wrap's whole layer, so #dlg - inside #wrap - could never come in front).
  The special event's how-many dialog gets #dlg.dlg-top (z-index 12) while open. Tested with real clicks.

## 2026-11-26 l
- Special event result: 6 s after the time is up, everyone who knew the event (start banner) gets the SPECIAL EVENT
  banner "Time's up! [got / total] items were grabbed. You got [n]!" (n = your pickups, counted on Net.takeDrop).
  The claimer reports total (gm_event_result after spPlace), the games in the world report how many were still lying
  there at the end (lowest kept); gm_event_results(id) sums the worlds. schema.sql: gm_event_done.total_n / left_n.
- Duration: 30 sec / 1 / 3 / 5 min buttons + min and sec boxes (10 s to 60 min); spMins says "1 minute 30 seconds".

## 2026-11-26 m — new wearables, no profile card on the landing page
- hudcard.js: .pcard hidden while #start (landing / log in) shows.
- art-source/wear/pixel/hat/{banana,orange,clown,spartan,gold-spartan,mask}.aseprite, set/warrior.aseprite (helmet,
  armor, pants, boots layers) -> pixelwear.js PXW_LIST: banana_suit, orange_suit, jester_hat, spartan_helmet,
  golden_spartan_helmet (hats), smiling_mask (face), warrior_helmet / warrior_abs (shirt, bare chest, per skin) /
  warrior_loincloth (pants, per skin) / warrior_sandals (feet). Shop; schema.sql shop_prices + keep-list + item_info.
- pixelwear_cut.py: align() on a bigger canvas now finds the body, fine-shifts, and cuts ONCE from the padded file;
  WIDE keeps SIDE_MAX (11) columns each side: a head piece reaching past the body's 32 columns gets a wider picture
  (meta "side", pixelwear.js PXW_SIDE, drawn that much further left inside the 110 px art pad). HAT_EXTRA: spartan's
  crest is on its 'sleeve left' layer. Parts '#helmet/#armor/#pants/#boots'. Taller files: shirt / pants / shoes use
  the bottom 35 rows. PXW_TOP for the taller ones (30 / 90).
- Hair with these hats (owner: "only in the open parts round the face"): HAT_OPEN -> hair_hole.png ('inside' = the
  face opening of the suits / helmets, 'below' = under the jester hat) and PXW_CAP_HAIR (the hair cut to it, the hat
  over it; hideHair still stops hatfit's lift and the long-hair back).
- (He also sent a gold-warrior.png preview but no gold-warrior .aseprite.)

## 2026-11-26 n
- gold-spartan.aseprite replaced by the owner's update; golden_spartan_helmet re-cut (same size / side / top).

### Build 2026-11-26 o: Warrior Abs / Loincloth match the .aseprite
- Owner said the Warrior Abs had white at its side, and the pants overlapped the abs.
- Cause: the body frames still hold the default white sando and navy shorts. Some poses showed them past the pieces.
- Fix in pixelwear.js:
  - `PXW_BARE_UNDER` (warrior_abs, six_pack_abs, caveman_fur → bare_chest; warrior_loincloth → bare_legs) paints the bare body under those items too.
  - `PXW_PANTS_OVER` (warrior_loincloth) draws the pants after the shirt. The abs reach one row into the waist, so the loincloth's belt now shows as in the file.
- No schema change.
- rt-server/.gitignore now uses `config.json*` and `cloudflared*`. Windows hid the extension, so the files were really config.json.json and cloudflared.exe.exe, and the old names didn't match them. cloudflared.exe.exe got pushed (52.9 MB). Take it out with `git rm --cached`.
- The APK build failed because Maven Central answered "429 Too Many Requests" (rate limit). Changes to android.yml:
  - Gradle cache via setup-java `cache: gradle`.
  - An init script (~/.gradle/init.d/mirror.gradle) puts Google's Maven Central mirror first for every project and buildscript.
  - assembleDebug gets up to 3 tries, 60s apart.

### Build 2026-11-26 p: other players show up sooner
- Owner said other characters show up late. They were only shown after world_names confirmed them, and that waited on several Supabase trips.
- net.js:
  - The world_hello goes out at the START of joinWorld (`helloP`), not after SUBSCRIBED.
  - A "not here" answer is asked again after 400 / 800 / 1500 ms (`NAME_RETRY_FAST`, counted in `retryTries`) before the old 3 s.
  - Name asks are batched for 60 ms instead of 250.
- rt-server/server.js:
  - whoIs answers are cached for 5 min and rt_check answers for 60 s (`CACHE_MS`), so logins and re-joins don't wait on Supabase. A ban still takes effect within 60 s.
  - cloudflared is also found as cloudflared.exe.exe.
- Restart start.bat to use the new server.js. No schema change.

### Build 2026-11-26 q: alt-tabbed players stay
- Owner asked that an alt-tabbed player not vanish, only when AFK for a long time.
- Checked: bgtick.js already keeps the game ticking when the loop stalls. With rAF stopped, Net.tick still ran 4 times a second, so the position heartbeat keeps going. AFK logout (5 min) is still the only way out.
- net.js: others now drop a silent player after `REMOTE_DROP_MS` 15 s instead of 8 s, to give room for tunnel hiccups and reconnects. A real leave still removes them at once via presence leave.
- Phones: Android pauses the app itself in the background, so this can't hold there.

### Build 2026-11-26 r: realtime fallback option B, locks without the box
- rt.js (owner picked option B):
  - `giveUpMs` went from 20 s to 120 s, so a server restart fits. Retries are 1/2/4/8/15 s.
  - While on Supabase, `tryBack` checks every `backMs` (60 s) whether the own server is up again. If it is, every stand-in moves back with `Chan.toRT()`, and net.js gets SUBSCRIBED again.
  - The old Supabase channel's status callbacks are ignored once it isn't `this.sc`.
  - Tested with test/rt/back.js: server killed → Supabase → restarted → back on the own server.
- misc.js lockSprite (Gold / Crystal / Shadow Lock), at the owner's request:
  - The dark box is gone and the padlock fills the tile.
  - The body is 30 px wide. The shackle is a squared arch: 4 px legs, flat top bar, rounded corners.
  - Red and Blue area locks are unchanged.
- Build s: the owner asked for a bigger lock with less metal. The body is now 30x23 (from y 8), and the shackle is 14 wide with 3 px legs and bar (y 1–12). The keyhole is bigger too.
- Build t: the owner asked for a thicker shackle with its ends out to the left and right. It is now 24 wide (x 4–27) with 4 px legs and bar.
  - The drawing moved into `paintPadlock(C)` (misc.js), with C = K / G / Y / W / O.
  - The owner then asked for the blue and red locks too: alocks.js `alockSprite` now uses the same padlock in ALOCK_COL colours (Y=B, W=L, O=b, steel shackle).
- Build u: fixed "ReferenceError: helloP is not defined". It was declared with const in joinWorld but used in openWorld's subscribe callback. It is now a shared `let helloP` beside worldSeq.
  - node --check misses this kind of bug. Check by concatenating the scripts in index.html order and running eslint no-undef (/home/claude/lint).

### Build 2026-11-26 v: shared fish paths, the green key in the lock
- fish.js drawAquariums: the owner said fish jumped back to the lid on leaving and returning, and other players saw them elsewhere.
  - A fish's path now comes from `Date.now()`. Spot n is `pick(n)`, seeded by `fishRng(key + '#' + n)` (key = tile:slot:id). One stretch takes `seg` s (FISH_SEG 2.5 + tank diagonal / speed / 2) with an eased move after a seeded rest.
  - Tested: two browsers gave the same positions, and clearing SWIM ("leaving") gave the same positions again.
- World Key shown in the lock: the owner asked that the lock show a green key until the key is taken.
  - schema.sql adds `world_key_out(p_world)` (anon + authenticated). **Re-run schema.sql.**
  - net.js keeps `N.keyOut`. It is asked on SUBSCRIBED and on every 'lockv' broadcast (checkKeyOut), and reset on joinWorld.
  - keys.js calls `Net.keyMoved(true/false)` after get/use, which also broadcasts lockv.
  - lockSprite(kind, keyIn) is cached as kind + ':key'. render.js and lock.js pass `!Net.keyOut`.
  - The owner found my green-key drawing ugly and will draw it himself. I sent him the 5 lock PNGs (32x32, no key). When his picture comes, replace the `if (key)` part of paintPadlock with it.
- Build w: the owner said other players' cracks weren't seen.
  - `PUNCH_NET_MS` 240 dropped every other punch (PUNCH_TIME is 220 ms), so remote cracks stayed about half grown. It is now 180.
  - A block punch now carries `n` (dmg after the hit, read in a microtask after act) and `nd` (hitsNeeded). remotefx.js uses them for rCrack, so the crack matches the hitter's even if a message is lost.
- Build x: the locks are now the owner's own PNGs, in www/assets/locks/ as gold/crystal/shadow/red/blue_lock.png plus *_key.png.
  - They are registered in `A` as lockpng_* (misc.js LOCK_PNG) and drawn by lockSprite.
  - Red / Blue area locks always use their _key picture, since they have no World Key.
  - Until the pictures load, the drawn padlock (paintPadlock / alockSprite) stands in and isn't cached. The alocks.js HD_LOCKS preset is gone, and SHOP_ICON uses lockSprite.

### Build 2026-11-26 y: scythe slash on rides, live GM banners, special-event pickups
- Owner said scythe effects were wrong on a ride.
  - Cause: blockybody.js blockyTool drew the slash right away when run from a noted ride arm (rides.js rideLater), which still has the arm's turned canvas (transform e=640), so the slash landed far off.
  - Fix: `RIDE_ARMING` (rides.js runRideArms) makes blockyTool note it in scyFxLater. rideArmsNow(oy0) and the seated path draw the noted slashes with the un-lifted oy, so they reach the clicked spot.
  - Tested: the same screen spot with and without the carpet.
- Owner said announcement / special-event banners came late (30 s poll).
  - schema.sql adds `gm_ping()` (realtime.send 'gmping' on 'global', errors ignored), called by post_banner and the 4-arg post_gm_event. **Re-run schema.sql.**
  - net.js joinGmPing listens on 'global' (joined with the inbox) and calls `Net.onGmPing`, which specialevent.js sets to annsPoll + spPollBanner + spPollWorld.
- Owner said vacuumed event items never reached players. Item Warp Pods were sucking up event drops of their item.
  - vacuum.js `vacEvent` (uid ev*) is skipped by pods.
  - specialevent.js canTakeDrop: event drops can be taken at once by anyone in any world (the locked-world wait doesn't apply). A GM can never take them (dropHint says so).

## 2026-11-27 a: owner's .aseprite rides + Frost Horns (NOT in the Shop), new clown.aseprite
- Owner: "add mo nga ito sa game pero wag mo ilagay sa shop"; rides: "sundin mo lang yung pagkakalagay sa aseprite yung
  layers"; icons: "ilagay mo yung mismong icon nila na buo" (the bag icon = his whole picture); parachute + nimbus:
  "nalipad parang sa carpet, taas mo pa yung lipad".
- items/aserides.js (right after rides.js): `ASE_RIDES` kind 'ase', `noShop`: Wheelchair `ride_wheelchair` (x1.2, on
  the ground), Witch's Broom `ride_nimbus` and Red Parachute `ride_parachute` (x1.45, `flap`, hover 14 world px + bob,
  higher than the carpet's 8; the parachute also eases your fall to `ASE_CHUTE_FALL` 70 px/s). Names by Claude.
  - His files' body is the game's sitting pose (same silhouette as sit_look.aseprite; only his leg colours differ), so
    the rider is rest.js drawResting with a rest that exists only while drawing (`SEATS.__ase` 0, seat worked out from
    the ride's lowest row `low` on the ground + hover): own skin, clothes, hair, held tool, emotes.
  - art-source/rides/aseride_cut.py <root> splits the ride layers by his order: before every body layer -> `_back.png`;
    after 'shape' -> `_front.png` (only what still shows in his picture: the broom under the near leg / front sleeve);
    between body layers before 'shape' (parachute 'line') -> front where it lies on the body, else back. Prints
    w/h/bx/by/low/high for ASE_RIDES. `_icon.png` = his whole picture (mirrored like the pixel wear icons).
  - The name tag / bubble are drawn after the front layer and lifted over the ride's top (`high`), so the canopy doesn't cover them.
- Frost Horns `frost_horns` (HAT slot since 2026-11-28 a, Epic, not sold): art-source/wear/pixel/hat/horn-1.aseprite, 10 frames x 100 ms.
  pixelwear_cut.py `COMBINE` (his 'horn' + 'fx' glow + 'line' shine blended into one picture 'hornset', every frame:
  idle.png, idle_f1..f9.png; PXW_ANIM now draws with PXW_SIDE), icon = his whole first frame (pixelwear.js
  `PXW_OWN_ICON`: not the Mannequin's head; the fallback icon canvas grows past 32 px). PXW_LIST extra `{ noShop: true }`
  = no SHOP entry.
- Jester Hat re-cut from his updated hat/clown.aseprite (taller: PXW_TOP jester_hat 30 -> 90, side 18).
- schema.sql: item_info rows for the 4 new items (no shop_prices). RE-RUN schema.sql. A GM gives them (not sold).
- Tested offline (Chrome): all 3 rides both ways, on the ground / flying, with hairs and the horns; parachute fall
  speed 70; icons; no errors.

## 2026-11-28 a: Frost Horns -> hat, Witch's Broom under the hand
- Owner sent horn-1.aseprite again WITHOUT the hair ("tinanggal ko yung buhok, yung horn dapat sa hat"): Frost Horns is a
  HAT now (file moved to art-source/wear/pixel/hat/, re-cut; COMBINE = ('hornset', ['horn', 'fx', 'line'])).
  "ganun lang din gawin mo sa horn" (like the Banana / Orange Suit): it stays where he drew it on the head, NOT lifted
  onto the hair: NEW hat flag `noLift` (hatfit.js: no hairLift, no ponytail fitting), the worn hair still shows.
  Icon = his whole first frame (bald character + horns). Banana / Orange Suit: unchanged (owner said keep them; a
  try moving them to the Hair slot was put back).
- Witch's Broom ("sa nimbus dapat yung hand nasa harap tyaka yung weapon naka overlap sa nimbus"): `underHand` in
  ASE_RIDES: the broom (front layer) is drawn from inside drawResting just before the front sleeve (blockySleeves
  wrapped during the rider's draw), so the front hand and a held weapon are over it. aseride_cut.py `UNDER_HAND`
  (nimbus): his 'sleeve right' is left out when working out what of the broom shows, so it runs on under the hand.
- Tested offline: broom with Silver Blade both ways, horns with Messy Mop / Fluffy Afro / bob / bald, on rides, the suits.

## 2026-11-28 b: Emote button
- Owner: "yung mga command na emotions ... lagay ka ng isang icon na parang modal, pag click lilitaw yung list ng icon
  ng emotions, pag click sa isa tyaka gagana ... sa baba ng menu mo ilagay, lagyan mo ng mga icons"; "5 columns".
- NEW ui/emotebtn.js (right after hudbtns.js): `#emoBtn` under the menu button (inside `.topr`, so it zooms with it;
  same opacity / corners / colour settings vars as hudbtns.js), opens `#emoPanel` (5 columns): Thumbs Up /nice, Love,
  Wow /omg, Cry, Sleep, Dance, Silly /facejoke, Troll; tapping one runs social.js `chatCommand('/' + k)` (the same as
  typing it) and closes the panel; the one going on now has a gold edge. Tap outside / Esc closes. Pixel icons painted
  in code (`EMO_BTN_ICONS`, 13 x 13 maps, faces on one round yellow face `emoFace`). Hidden on the landing screen.
- Tested offline at 1100 x 700 and a phone 740 x 360: Love and Dance start, the panel closes.

## 2026-11-28 c: bow aim / reach, /angry, dance squat, Devil Horns
- Hunter's Bow (bow.js): the front arm follows the pointer ONLY while you hold the break down (`ptr.down`) or a shot is
  going on (c.punch); let go = it hangs like any held weapon ("tyaka lang siya mag direksyon sa mouse kapag diniinan
  yung break at titira, kapag tumigil babalik sa idle"). Reach `BOW.reach` 4 tiles each way (was 5): "4 tile lang".
- /angry (owner's expressions/angry.aseprite, one frame on a 48 x 50 canvas): art-source/character/expr_angry_cut.py
  (reuses expr_cry_omg_cut.py's readers / fit / skin tones; finds the body by default_look's silhouette) ->
  <skin>/expr_angry.png for every skin. emotes.js EMO_MS angry 3000 ms, EMO_CODE 6 (older clients ignore it),
  drawEmoFace draws it like /omg. blockybody.js preloads it; social.js help lists /angry; emotebtn.js: Angry button
  (red-browed pixel face) after Cry (9 buttons, 5 columns).
- /dance (jump.js) squat from his dance.aseprite: 5 frames of 100 ms, the body from the hips up goes down 0, 1, 2, 1, 0
  of his pixels with the feet planted (`DANCE_SQUAT`, `DANCE_SQUAT_MS`, hips line sprite row `DANCE_HIP_ROW` 29).
  Drawn in two passes: legs (below the hips line, no name tag / bubble), then the rest lower by the squat, clipped at
  the moved hips line. Turning left / right, arms, breathing: unchanged ("left at right parin, add mo lang yung taas baba").
- Devil Horns `devil_horns` (devil.aseprite, 9 frames, dark purple, purple glow) and Azure Devil Horns `azure_horns`
  (devil2.aseprite, 11 frames, blue): hats like the Frost Horns (COMBINE glow + horn + line, PXW_ANIM, PXW_TOP 90,
  `noShop`, `noLift`, PXW_OWN_ICON). Names by Claude. schema.sql item_info rows (RE-RUN).
- Tested offline: /angry from the panel (code 6), both horns, the dance frames, bow reach 4 (5 is out), bow arm idle ->
  aims while held -> idle after.

## 2026-11-28 d: bow string + arrow start, his tree, no tile growth bar, Fish Tank fixes
- Hunter's Bow: his new bow.aseprite (layer now 'bow', a string across row 23) re-cut (pxsword_cut.py EXTRA reads
  layer 'bow'). bow.js `bowFrom(c, tx, ty)`: the arrow leaves from the arrow ON the bow (`BOW_MID` [2, 30] frame px
  from the front shoulder, arm hanging), turned with the arm toward the spot like blockyTarget (was a fixed spot low
  by the hand). Checked on screen in 4 directions.
- Trees (farming.js treeSprite): HIS tree (art-source/trees/tree.aseprite, 32 x 32, a pine with a brown trunk) for every
  seed: his greys A / B / C -> the seed's SEED_COLOR dark / main / light, trunk browns kept (`TREE_ART32`; old TREE_ART
  unused). No growth bar on the tile any more (the standing-on-it bubble still shows the name / time / bar).
- Fish Tank (fish.js): wrenching the TANK opens nothing now (only the Fish Tank Lid opens its window; wrenchBlock true
  only for the lid; the "take the fish out first" toast says the lid).
- Fish Tank BUG (owner's video: walking moved the fish; others saw them elsewhere): `aquaGroup` was cut at 400 tiles
  counted from the tile asked, and drawAquariums asks from the first tank tile on screen, so a big tank changed (tiles,
  order) with the camera and every fish path (picked from the group) jumped. Now the whole tank, sorted, cached per
  tile (`AQ_COMP`) until the tank tiles change (`aquaComps` signature, once a frame). drawAquariums clips / draws the
  glass only for tiles on screen. Tested: a 3,150-tile tank is one group from any tile; fish positions at the same
  clock are identical from two camera spots (so every player sees the same).

## 2026-11-28 e
- Hunter's Bow reach (owner: "start bilang ng 4 sa tile san nakatayo yung character"): 4 tiles COUNTING your own tile =
  `BOW.reach` 3 past it each way (build c's 4 counted 5 with yours). Pickaxe for comparison: REACH 2 = 3 with yours.

## 2026-11-28 f: 15 new pixel wear pieces (owner's files; names / prices by Claude)
- Owner: "eto add mo lahat, isipan mo na ng mga name"; laser: "gawin mo yan na yung recipe, tapos steel, medyo
  uncommon, wag mo lagay sa shop" (+ an updated laser_eye.aseprite: gray visor).
- pixelwear.js PXW_LIST (Shop, wear): Blackout Shades `blackout_shades` (shades/eye1; NOTE `onyx_shades` already
  existed: a first cut overwrote its folder, restored from the original), Crimson Shades (eye2), Emo Bangs (girlhair),
  Scene Shag (hair2), Teal / Red Aloha Shirt, Board Shorts, Beach Sandals, Beach Specs (set/hawaiian, hawaiian2: 4
  pieces each; shirts and shorts skinned), Sky Boots `sky_boots` (shoes/flyingboots, Epic 15k), Rocket Jetpack
  `rocket_jetpack` (back/jetpack, Epic 20k). schema.sql shop_prices + keep list + item_info. RE-RUN schema.sql.
- Laser Visor `laser_visor` (shades/laser_eye, 'laser' + 'Layer' blended), Uncommon, NOT sold: grown from a tree,
  Red Laser Gate + Steel Block (pixelwear.js `PXW_SEED`: seed item, SEED_COLOR, TREE_TIME 360, SPLICE; farming.json
  tree + splice). item_info for it and its seed.
- pixelwear_cut.py: parts 'aloha' (polo + polosleeves over the arm layers), 'alohashorts', 'alohasandals', 'flyboots'
  (+ glow_f0..6.png from 'effects back' + 'effects front'), 'eyestyle' / 'laser' (shades), 'jet' (new cat 'back': the
  whole layer every frame). `FEET_ALIGN`: flyingboots / jetpack bodies are 1 leg row longer, aligned by the feet.
- Sky Boots glow: pixelwear.js `PXW_FEET_GLOW` (7 frames x 100 ms, drawn over the feet in the drawWorn wrapper).
  Jetpack: WEAR_ART via PXW_ANIM (3 frames), drawn behind the body by wear.js drawBehind; PXW_TOP 48.
- `airJump` on a back / feet piece (Sky Boots, Rocket Jetpack): one more jump in the air like wings (physics.js).
- Tested offline: every piece worn (both ways for the jetpack), air jump with the boots, the recipe, not in the Shop.

## 2026-11-28 g: what the Rocket Jetpack, Sky Boots, Laser Visor do (NEW wear/pxpowers.js, after aserides.js)
- Rocket Jetpack: his frame 0 (no flame) unused; HOLD Jump > `JET.delay` 0.2 s = fly up (vy to -`JET.up` 300,
  `JET.acc` 2600), frames 1-2 flicker; fuel `JET.fuel` 2.5 s; empty -> `JET.cool` 6 s, then full; part-used fuel
  comes back on the ground (`JET.back` 0.4 /s). Fuel / wait bar over your head when not full. net.js sends `jt`
  (firing) -> remote `jet`. No extra air jump any more (its `airJump` taken off). Placement: backfit.js moved EVERY
  back item down 41 frame px for the old body; `px` pieces are left alone now (the jetpack sat 7 rows too low).
- Sky Boots: the wearer floats `SKYB.hover` 14 world px (carpet 8) bobbing `SKYB.bob` 1.5 (sin, `ms` 520) with a soft
  ground shadow, drawn like a ride (drawCharacter wrapper lifts oy); not while sitting / riding / swimming. Glow:
  his 7 frames (PXW_FEET_GLOW). Keeps the one extra air jump.
- Laser Visor: wear.js `laserFace` is real again (`LASER_FACES`: laser_visor) and pxpowers.js `drawLaser` draws a red
  beam (glow + core + hit spark) from the middle of the visor's red line (`LASER_EYE` [21, 85] frame px; owner: "sa gitna ng horizontal red") to the punch spot, for every punch
  (also seated / riding: their hooks); the laser sound plays. NO extra reach (actions.js inReach no longer adds 1).
  The front arm is raised to `LASER_ARM` (-0.62 PI) while you hold break or a punch lasts, hangs again after
  (blockyTarget wrapped on DOMContentLoaded: outside the swords' own swing).
  CURRENT RULE (owner, Dec 8 2026; replaces the Dec 2 "visor over any hand item" method, removed from these notes):
  the visor works ONLY BARE-HANDED. wear.js `laserWeapon(h, eq)` = a TOOLS item held (not the wrench) or one in the
  Hand slot; `laserBare(h, eq)` = laserFace && !laserWeapon. With a weapon / tool the weapon works as usual (its own
  break power, shots, effects, sound) and there is no beam (visorfx.js drawLaser wrapper), no laser arm pose
  (pxpowers.js blockyTarget), no laser sound (actions.js punchSfx uses laserBare). visorfx.js (last before main.js)
  keeps only: drop a gun's held `aim` punch while laserBare, and no beam for an aim punch or with a weapon.
- Tested offline: jetpack fly (1.87 fuel left after 0.7 s), empty -> 5.4 s wait, back on the ground; boots hover +
  glow; visor beam + raised Silver Blade, idle after letting go; jetpack placement matches his file.

## 2026-11-28 h
- Sky Boots glow (owner's recording of his file): flyingboots.aseprite fades its 'effects' layers with the CEL opacity
  (0, 27, 104, 255, 255, 104, 27 per frame); pixelwear_cut.py read_frames now applies a cel's opacity to its alpha
  (no other pixel-wear file uses cel opacity: checked). Re-cut: glow_f0 is empty, f3 / f4 strongest (the boots go
  blue). Drawn without smoothing (crisp like his file).
- Rocket Jetpack: no fuel bar over the head (owner: "wag mo na lagyan ng progress bar sa taas").

## 2026-11-28 i: Sky Boots glow under the feet, arms still while floating
- Glow (owner: "naputol yung glow sa ilalim, kumpleto dapat"): his effects go 3 rows under the feet, which the cut
  dropped (pieces stop at the body's bottom). pixelwear_cut.py `LAST_ALIGN` keeps the padded layers of the last
  bigger-canvas align; 'flyboots' builds glow_f*.png from the body's top down to `GLOW_BELOW` 6 rows under the feet
  (picture 251 px tall: 36 px more than the frame, drawn from the same top so it hangs below).
- Arms (owner: "kapag nakagamit yun hindi nag swing yung kamay kapag naglakad", read as: on the boots the arms should
  not swing, like riding): pxpowers.js blockyTarget wrapper: walking on Sky Boots = arms down (punching / placing /
  jumping / the Laser Visor's raised arm still move them).

## 2026-11-28 j: GM gives / drops / trades, scrolling on phones, rods break backgrounds, long phone pads, guide sort
- GM items given to players (owner: a GM's dropped / given / traded item was refused as "not bought in the shop"):
  a GM's bag is not kept by the server, so trades judged the GM by the CALLER. New `is_gm_id(uuid)`; `trade_lack`
  skips the item checks for a GM side (gold still checked) and `trade_move` does not take items from a GM's bag but
  gives the receiver the full amount. **RUN supabase/admin/2026-11-28_gm_trade.sql (or re-run schema.sql).**
  bag.js: a GM's drop is reported to the drop pool AT ONCE (dropItem wrapper -> gmLost), and an item the server
  refuses is retried once after 2.5 s before it is taken away (the pickup could race the pool update).
- Scrolling (owner: "kailangan pa i-touch yung hindi slots para ma-drag"): the global `canvas{touch-action:none}`
  blocked drags that start on an icon canvas (bag slots, dropdowns). Now `canvas{touch-action:pan-x pan-y}` and
  only the game canvas `#c` is `none`.
- Rods: holding a fishing rod, a background tile now breaks (only a water surface casts the line).
- Phone pads (owner: longer, 15px from each side, ride up with the inventory): `.touch .pad.l` (◀ ▶, 60%) and
  `.pad.r` (▲, 40%) make one row across the screen 15px from each edge, 58px tall, 8px above the dock. dock.js
  sets `--padLift` = the dock's height (ResizeObserver), so the row sits above the hotbar and follows the drawer
  frame by frame as it is dragged / slides open and shut. Divided by `--btnz` (Settings button size zoom).
- Guide ITEMS tab: SORT chips A-Z / RARITY (highest first) / GOLD (Shop gold price, dearest first; not sold = last);
  tapping the chip that is on flips the order (▼ / ▲). The card shows a Gold row for things the Shop sells.

## 2026-11-28 k: a GM's floating drop really reaches the player who picks it up
- Owner: "nawawala talaga kapag floating drop ng gm tapos kinuha ng player". Cause: a GM's drop never leaves the GM's
  bag (ui.js askDrop -> spawnItemDrop straight: a GM's items never run out), so bag.js gmLost (before / after count)
  never saw anything lost and `bag_pool` never got it; the player's bag_sync was refused for the Shop-only item and
  it vanished. Now bag.js wraps spawnItemDrop: in GM mode every drop is sent to `bag_gm_lost` AT ONCE with its exact
  amount (queued while one is on its way, put back and retried on a network error), and gmBase is lowered to what
  is left so gmLost never counts it twice. (The dropItem wrapper of build j is gone.) Server side checked on local
  Postgres: bag_gm_lost {atm_machine: 2} then the player's bag_sync {atm_machine: 2} = given, nothing refused.

## 2026-11-28 l: GM catalogue vs bought items; guide GOLD = gold dropped
- New www/js/ui/gmbag.js (after online/bag.js). A GM's free catalogue stacks are tagged `gm: true` (old GM saves:
  every stack becomes the catalogue once, then Bag.gmRebase so it isn't "lost"), show a gold "GM" tag top left (bag
  + hotbar), Info adds "(not tradable)", and can't be dropped / traded / gifted (toast GM_NO_GIVE). What a GM buys
  in the Shop (free), picks up or is given goes on SEPARATE untagged stacks (never merged into the catalogue): those
  are real, run out, and are the only ones a GM can drop / trade / gift (social.js uses gmRealHave + gmTakeReal;
  a drop goes into the server pool at once, bag.js). Placing / using takes the hand's stack, else the catalogue
  first. Wearing remembers the source in `settings.gmRealEq` (slot -> id): a catalogue item taken off goes back to
  the catalogue (no free real copy). bag.js local() skips catalogue stacks in GM mode.
- Guide GOLD sort (owner: the one that gives / drops the most gold on top): gGoldDrop(id) = per 1,000: chance of a
  coin drop x average goldDropAmount + average treeGold, worked out once with fixed rolls (Math.random stubbed
  briefly); nothing = last. The card shows "Gold drop ~N per 1,000 breaks" and the Shop price as "Shop".

## 2026-11-28 m: phone pads round again, phone inventory wider with bigger slots
- Owner: "yung button ang hahaba, balik mo sa pagiging bilog ... yung inventory yung ihaba tapos medyo lakihan yung mga
  slots". Build j's long pad row was a misread: removed (style.css `.touch .pad` block, dock.js `padLift` /
  `--padLift`), so ◀ ▶ ▲ are the old round 58 / 66 px buttons in the bottom corners again.
- dock.css (end): `.touch .dock.open` spans the screen less 15 px each side (safe areas too), grid
  `minmax(52px, 1fr)` gap 5 (slots ~55 px on an 844 px wide phone, were 41). PC keeps build zd.

## 2026-11-28 n: voice chat (NEW www/js/ui/voice.js, after ui/emotebtn.js)
- Owner: a speech voice button under the Emotes button; talk, a chat head with 3 animated dots shows while talking;
  one tap ON, tap again OFF (picked: real voice chat, everyone in the world hears).
- `#vcBtn` (mic pixel icon, red + pulsing while ON) right under `#emoBtn` in .topr; `#emoPanel` moved down to 100px
  so it opens under the mic button. OFF on: tap, leaving the world / landing, app to background (visibilitychange).
- Sending: getUserMedia (echo cancel / noise suppression / AGC) -> ScriptProcessor -> 16 kHz mono -> IMA ADPCM 4-bit
  (~8 KB/s), chunks `VOICE.chunkMs` 200 ms (own rt-server) / `chunkMsSb` 400 ms (RT.mode 'sb': Supabase counts
  messages), only while talking (`VOICE.vad` RMS 0.012 + `hangMs` 450). net.js: `Net.sendVoice` -> world event `vc`
  { id, q, n, p, i, d(base64) } only when othersHere(); `Net.onVoice` = voiceIn; `vc` flag in the position message
  (remote `r.vc`); `Net.sendPosNow()` on mic on / off.
- Playing: one AudioContext, per speaker a GainNode, `VOICE.jitter` 0.18 s buffer, loudness by distance (full within
  12 tiles, 0.25 from 45). Not tied to Settings -> Sound.
- Chat head: drawCharacter wrapper (`VC_HEAD` 18x12 pixel bubble, 3 dots in a wave, faster while sound comes);
  liven.js hides its small typing / wrench mark while it shows (`vcTalking`).
- Android: AndroidManifest.xml RECORD_AUDIO + MODIFY_AUDIO_SETTINGS (Capacitor's WebChromeClient asks at runtime):
  needs ONE new APK install; the live site alone can't get the mic on an old APK.
- Tested in headless Chromium with a fake mic: 9 chunks in 2 s (3200 samples, 2136 b64 chars each), played back as
  another player, button on / off, emote panel under the mic button.

## 2026-11-28 o: others see your fishing; Dice / Roulette / Lucky Color / Torch usable without access; Moon backdrop only on the Moons
- Fishing (owner: others didn't see the cast and the catch): fish.js `fishNetSend` sends every change of `fishing.st`
  as world event `fsh` { s: out|wait|bite|back|catch|off, x, y, b, w, c, sw (1 cast swing, 2 reel swing) }
  (net.js Net.sendFish, othersHere only); fishSwing no longer sends a punch (it puffed / cracked the tile under the
  water on others' screens). `Net.onFish` sets `r.fish`; `drawRemoteFishing` steps it (out -> wait / back, back /
  catch end) and draws it with the same `drawLineOf` as yours (bait, rings, "!", the fish flying to them). Their rod:
  bare while out, the tip noted per player (`rTips`, fish.js drawImage hook + rodknife.js blockyTool), the hold pose,
  swing (`punch.dur` / `rev`: net.js N.tick now ends a remote punch at `dur || PUNCH_TIME`) and bend on a bite
  (rodknife.js). Position message `fs` [x, y, bait, bite] while the line is in the water (late joiners; a missing
  `off` clears after 1.5 s). `fishPos` is a function again (rodknife.js wraps it). Break effects of others were
  already shown (remotefx.js).
- NEW blocks/publicuse.js (after gameblocks.js): `PUBLIC_USE_IDS` dice_block, roulette_block, colour_roll_block,
  torch. actions.js act calls `publicUse(i)` right before canEdit: a player WITHOUT access gets the job (toggleAnim:
  roll / spin / torch on-off), never a crack or break, no "locked" toast. Sent as world event `use` { i, f, v }
  (Net.sendUse; the build channel refuses visitors); receivers apply it only to those blocks (water bit kept),
  Net.tookTile keeps it out of diffTiles, a receiver with access saves the world (visitor saves never change tiles).
- Moon event (owner: "sa mismong moon na lang yun na background"): moonevent.js currentWeather wrapper only forces the
  space backdrop where worldBg === 'moon' (the Moons); every other world keeps its own backdrop / weather machine.
- Tested offline: a fake remote's cast / bite / catch drawn, own cast sends out + wait; in a locked world 4 dice
  clicks = 1 roll, 0 damage, torch on / off, dirt not hit, a `use` for dirt ignored.

## 2026-11-28 p: Starter Week, /facejoke removed, mute voice / block players
- /facejoke removed (owner): social.js chatCommand only /troll now (help list too), emotebtn.js panel without
  "Silly". render.js keeps drawing `jk: 1` from old builds (harmless).
- STARTER WEEK (NEW www/js/ui/starterweek.js, after voice.js; name and look by Claude): 7 gifts, ONE per Manila day
  you come in, a missed day loses nothing: Pickaxe, Worm x10, Gold Lock, Fishing Rod, 5,000 gold, 5,000 gold,
  1 Balb Coin (`STARTER_GIFTS`). Pop-up `#stwPop` (gold-framed card, red ribbon, progress bar, 4 + 3 grid with day 7
  a wide purple GRAND GIFT; one row of 7 on a landscape phone) opens by itself when a gift is ready (login, every world
  entered, when no other window shows) until claimed; gift button `#stwBtn` in #hudLeft (red dot when ready). After
  the 7th both are gone. Claim -> card stamp -> the gift flies to you (flyers). Online: schema.sql STARTER WEEK
  (`starter_week` table, `starter_status()`, `claim_starter(p_n)`: items via bag_add like Shop buys, then Bag.pull;
  gold / bc into the wallet), only accounts made on / after `starter_since()` 2026-11-28 +08 (and GMs).
  **RUN supabase/admin/2026-11-28_starter_week.sql (or re-run schema.sql).** Offline: localStorage per name.
  Tested on local Postgres 16 (whole schema.sql loads): 7 claims, same day refused, skipped days fine, wrong day
  refused, 8th refused, old account refused; bag pickaxe 1 / worm 10 / world_lock 1 / fishing_rod 1, gold 10,000, bc 1.
- MUTE / BLOCK (NEW www/js/ui/blockmute.js, after starterweek.js): player menu buttons Mute voice / Block (red, asks
  first); chat panel name pop-up (gPlayer) gets Mute voice and a permanent Block / Unblock (was 10 min). Muted: voice
  not played (voice.js voiceIn -> `vcHush`), chat head still shows. Blocked: no world chat / bubble (Net.onChat), no
  shout / friend / private lines (globalchat.js gMuted also checks `isBlockedName`), no DMs (gotDM), no voice and no
  chat head. Saved in the player save: settings.blocked / settings.vmute [{ id, n }]; Menu -> Settings lists both
  with UNBLOCK / UNMUTE.

## 2026-12-01 a: skateboards, Wraparound Shades, Ladder, streetlamps join (GAME_BUILD '2026-12-01 a')
- Owner's files: skateboard-idle / skateboard-run / fire-skateboard / flying-skateboard / shades / ladder .aseprite
  ("yung skateboard na idle kapag naka wearable dapat yun gamit pero kapag nag lakad yung animation naman is yung run
  ... add mo yan sa tools tapos yung iba sa rides"). Names / prices by Claude.
- NEW items/skaterides.js (right after aserides.js), Ride slot, kind 'skate'. His files are the STANDING body moved up
  onto the board, so the rider is the game's own standing draw (rideStanding, no walking legs) and only the board
  comes from his files: art-source/rides/skate_cut.py -> www/assets/rides/<id>_board.png (32 x 35 frames side by side,
  file place, bottom row = ground; `lift` = rows the body is moved up), <id>_icon.png (his whole picture, mirrored),
  ride_skateboard_held.png (skateboard-idle 'skateboard' layer, frame 1 = wheels showing, body moved back down).
  - Skateboard `ride_skateboard` (Shop TOOLS 8,000, Uncommon, x1.3): standing still on the ground = normal character
    carrying the board at the hip (drawn inside blockySleeves before the front sleeve: his layer order); walking or
    in the air = on the board (skateboard-run, lift 4).
  - Hover Skateboard `ride_flying_skateboard` (RIDES 60,000, Epic) and Blaze Skateboard `ride_fire_skateboard` (RIDES
    100,000, Legendary, 12 glow frames x 100 ms): always on the board, lift 6 + hover 6 + bob 1, `flap`, ground shadow.
  - prismtrail.js: skate riders' copies don't walk.
- Wraparound Shades `wrap_shades` (face, Uncommon, Shop WEAR 2,500): art-source/wear/pixel/shades/wrap-shades.aseprite;
  his shades are on a layer named 'hair': pixelwear_cut.py part `hairshades`. Cut with `pixelwear_cut.py . wrap_shades`.
- NEW blocks/ladder.js (after treetrunk.js):
  - Ladder, block 515 (NEXT FREE BLOCK: 516), his 32 x 32 picture www/assets/tiles/ladder.png (art-source/tiles/
    ladder.aseprite), walk-through + platform on top, climbed like the Hanging Vines (cyberblocks.js `vineAt` now also
    takes 'ladder'). Recipe Staircase + Wood Block (180 s; farming.json + SPLICE).
  - Streetlamp (97): stacked streetlamps join into one post (`lampPic(head, foot, f)`): only the top one has the head
    (and the night light: daynight.js skips a streetlamp with one above it), only the bottom one the foot, plain pole
    pieces in between get a ring. A lone one is drawn as before.
- schema.sql: shop_prices + keep list (wrap_shades, 3 skateboards), item_info (+ ladder, ladder_seed). RE-RUN schema.sql.
- Tested offline (Chrome): all 3 boards idle / walking both ways, the held board, shades worn, a 4-tall ladder climbed,
  3 stacked streetlamps + a lone one.

## 2026-12-01 b: voice-chat mouth, no fish S/M/L, Vending Machine chat head, stacking chat bubble, ladder down
- Voice chat mouth (owner: "sa mic kapag nag sasalita ... hanggat hindi tapos hindi titigil. titigil lang kapag hindi
  na nagsalita"): the REAL talking mouth is render/blockybody.js `drawTalk` (the jump face's O, talk_o.png; render.js's
  own drawTalk is replaced by it). Now `talkChatOpen(c)` (the chat message, as before, goes first) else, while
  ui/voice.js `vcSpeaking(c)` (ours: mic on and our level over VOICE.vad less than VC_MOUTH_HANG 250 ms ago, vcLoudAt;
  others: their last voice chunk less than VOICE.chunkMsSb + 150 ms ago, c.vcAt), the O opens / shuts in the
  TALK_VOICE rhythm (TALK_LETTER s a step) and stops when they go quiet. Muted (vcHush) players still move their mouth.
- Fish: gameplay/fish.js `fishPic` no longer draws the S / M / L badge (bag, Display Box, everywhere); the names still
  say Small / Medium / Large.
- Vending Machine chat head (blocks/vend.js end, wraps signs.js drawSignBubble): standing in front of a machine with
  stock (`vendUnderPlayer`, like signs) a bubble over it: [item picture] item name, and under it `priceText` ("10 for 1
  Gold Lock" / "5 Gold Locks each": the game's name for the World Lock). A sign / door bubble there wins.
- NEW ui/chatstack.js (after render/skinwait.js, right before main.js: the outermost drawCharacter wrapper): every new
  c.say is remembered in CHAT_STACKS (keyed by c.id || c.name: render.js draws our player from a new object each frame)
  and while 2+ messages still show they share ONE bubble (drawBubble wrapper): newest at the bottom sliding in
  (CHAT_STACK_IN 200 ms, the bubble grows up), older ones above, each leaving on its own time; at most CHAT_STACK_MAX 4
  messages / CHAT_STACK_LINES 8 lines (oldest drop off the top). Spam: social.js CHAT_BURST / CHAT_COOLDOWN as before.
- Ladder / vines: S / Down now climbs DOWN through the column and off the top (cyberblocks.js step: just before the
  feet reach the next vine / ladder tile's platform top they are put 0.6 px past it, so collide doesn't catch them).
- Tested offline (Chrome): 3 chats stacking + slide in, vend bubble both price kinds, a Large fish icon (no badge), the
  mouth moving while "speaking" and shut after, ladder up then down to the floor.

## 2026-12-01 c: Skateboard is a hand tool, Vend head neon, no Starter Week, no Red Parachute, world save guard
- Owner: "nawala yung start ko na world parang naging lobby siya" (asked: the START world itself now looks like the
  lobby). NOT reproduced offline (START with stacked streetlamps, ladders, a vend and a Display Box saves and loads
  fine), and nothing in builds a / b touches world loading. But found a way it CAN happen: worlds.js enterWorldNow sets
  `worldName = name` before `applyWorld(w)`; if applyWorld throws part way the screen still holds the old world (the
  GM's LOBBY) under the new name and the next save writes it OVER that world. Guard: applyWorld is now in a try/catch;
  a world that failed to load is marked `worldNoSave` (saveWorld refuses it, console warning) with a toast showing the
  error; cleared by the next world entered. The owner's START itself needs his backup (if any) to come back.
- Skateboard `ride_skateboard` is now a HAND TOOL (owner: "ilagay mo sa tool pero yung animation nagagamit niya tapos
  yung speed ng pag lakad tapos ... pang break paikot ... nag ooverlap e kaya dapat sa tools siya"); same id (Shop TOOLS
  row / bags / schema rows unchanged). items/skaterides.js: TOOLS / ITEMS kind 'tool', out of SKATE_RIDES. drawCharacter
  wrapper (`skbHeld`: in the hand, or worn in the Hand slot with a bare hand): drawn with `c.hand = 'fist'` and
  `c.equipped.hand` emptied (render.js falls back to the worn Hand slot's tool), then: on a real ride = board put away;
  punching / placing (owner, after a first try with a spinning loose board: "wag mo i pa swing o ibahin yung pag break
  yung idle niya ikot mo lang yung kamay kasama yung skateboard") = NO punch pose / swing: the carrying pose drawn with
  c.punch / c.place cleared, and `skateHeldDraw(c, ox, oy, spin)` turns the front sleeve AND the held board together
  round the front shoulder (BLOCKY.front) one turn every SKB.spinMs 420 ms, POSITIVE turns (owner: "baliktad igaya
  mo sa iba": back, up and over to the front, the way the other tools swing); else drawSkateRider with `SKB_R` (still on
  the ground = carried at the hip via skateHeldDraw(..., null), walking / in the air = on the board). feetSpeed x SKB.speed 1.3 while shownHand() is it (no ride). Icon = the
  board alone (`skbIcon`). One still in the Ride slot (build a) moves to the Hand slot (or the bag) by itself.
- Vending Machine head (vend.js): no item picture; black bubble, green border, item name neon green #39ff14, price
  neon yellow #ffff33 (`VEND_HEAD`), only the vend's bubble.
- Starter Week: hidden ONLY for the GM (owner: "alisin mo lang mismo sa gm wag sa ibang player"; a first try took
  the whole script out): starterweek.js `stwMark` never shows the gift button and `stwOpen` never opens for isGM();
  everyone else has it as before.
- Red Parachute removed: its line is out of aserides.js ASE_RIDES; core/gone.js GONE_ITEMS + `ride_parachute` (and
  RIDES / RIDE_BY_ID cleaned there); schema.sql: in the delete block (bags, shop, etc., class 'none'), out of the
  Nov 27 item_info insert. RE-RUN schema.sql.
- Owner then sent a screen recording of what START looked like before (a big built town: shops, Display Boxes, ATM,
  GM House): the data can only come back from a database backup (Supabase Backups / PITR), not from code.
- Tested offline (Chrome): skateboard held still / riding when walking (x1.3) / arm + board turning while punching, hand slot
  only (no other weapon drawn), vend head both price kinds, START saved and reloaded with the new blocks, no errors.

## 2026-12-01 d: fix "drawImage ... not of type (fish.js:465)" with the Skateboard (GAME_BUILD '2026-12-01 d')
- Owner's error screen on build c. Cause: art/tools.js `toolSprite` returns null for a tool with no drawn picture, and
  a Mannequin given the Skateboard in its hand draws the held tool through toolSprite (not through skaterides.js's
  drawCharacter wrapper); drawImage(null) threw every frame (fish.js:465 is only its global drawImage wrapper).
  Reproduced offline, then fixed: skaterides.js wraps toolSprite so `ride_skateboard` gives `SKB_TOOL_PIC` (the board
  itself, 32 px, along the 45 deg way held tools point). Tested: held / jump / emotes / a remote holding it / a
  Mannequin holding it, no errors (without the fix the same test shows the owner's error).
- Also in this zip (asked the same morning): Starter Week hidden only for the GM; the skateboard's break spin reversed.

## 2026-12-01 e: skateboard carried on rides, stronger Blaze glow + pulsing stroke, Brown Horse removed
- Owner: "nawawala yung idle niya kapag nag suot na ng ibang ride": skaterides.js `skateWithHeld(c, spin, draw)` (the
  blockySleeves front hook, now shared) also goes round a whole ride's draw, so the Skateboard stays carried in the front
  hand on every ride (carpet, leaf, car, hover / blaze boards, and the seated ones: rest.js / aserides hand
  blockySleeves a COPY of the character, so the hook matches by id + name too); breaking on a ride = the same arm +
  board turn. (Before: on a ride the board was put away.)
- Owner: "yung blaze skateboard ang hina ng glow tapos dapat lagyan mo ng stroke medyo kulay din ng glow", then "yung
  pagkaroon ng stroke dapat isabay sa pagka glow fade to glow": skate_cut.py `FIRE` (fire-skateboard): the 'glow'
  layer's alpha x2.4 (cap 0.9), and a 1 px stroke round the board ('skating') in the glow's colour (its strongest 20 %
  pixels' average, 25 % lighter: ~#f07d4a), alpha 0.9 x that frame's glow total / the brightest frame's (his glow
  goes 63 / 39 / 12 / 39 ... over the 12 frames, so the stroke fades in and out with it). Re-cut.
- Owner: "alisin mo na yung kabayo na ride": core/gone.js + `ride_horse`; schema.sql delete block + ride_horse(_seed).
  (rides.js's line is left; gone.js takes it out of RIDES / ITEMS / SHOP at load.) RE-RUN schema.sql.

## 2026-12-01 f: skateboard over the Salbabida, smaller wings (GAME_BUILD '2026-12-01 f')
- Owner (screenshot: the Salbabida ring over the carried board): "naka overlap yung salbabida sa skateboard e pero
  kapag ... scythe naka overlap naman ... yung skateboard naka overlap sa short". skaterides.js `skateWithHeld` now
  hooks `blockySleeve` (the ONE sleeve, name 'sleeve_front') instead of blockySleeves: that is the last step of the
  front arm, after salbabida.js's ring (drawn in its blockySleeves wrapper), so the board is over the ring, shorts and
  shirt, and only the front sleeve is over it (like a scythe). Breaking: the board turned round the shoulder `sh` and
  the sleeve drawn at `ang + spin`.
- Owner: "yung mga wings nga liitan mo na lang yung size wag lang lalagpas yung ilalim ng wings sa mismong paa ...
  pwera lang sa maliliit na wing". NEW wear/wingsize.js (right after backfit.js): every strip pair of wings but
  /^tiny_/ is drawn scaled round its own TOP (body middle, the highest drawn pixel; a first try round the shoulders
  made them tiny and hidden behind the body), f = min(WING_FIT.min 0.92, (WING_FIT.bottom 200 - top) / (bottom -
  top)), at least 0.6; top / bottom measured from the strip picture's alpha (`wingLow`, cached) where backfit.js puts
  it (BACKFIT.drop, bfLift). Spread / glowing copies get the same scale (drawn inside drawWearStrip). Golden Wings
  (code-drawn, drawWearArt) a fixed 0.84 round frame row 40 (`WING_CODE_FIT`; WING_ART is a render.js name). Scales
  now ~0.72-0.92 (glowing crystal 0.76). Tested: all 26 wings above the feet, tiny ones unchanged.

## 2026-12-01 g: Silver Blade breaking effects (GAME_BUILD '2026-12-01 g')
- Owner's slash_light_right (128 px frames, 4 x 2 = 8) and air_shockwave (64 px, 4 x 2 = 8) sheets: "ilagay mo sa silver
  blade na effect kapag nag brebreak siya alisin mo na yung usok yung sa 2nd image isabay mo yan pero start sa 3 frame
  hanggang matapos wag mo na sama yung 2 frame tapos i bagay mo sa kulay nung silver blade yung effects".
- art-source/items/silverfx_cut.py (sources in art-source/items/held/): every pixel keeps its alpha, its brightness
  (stretched 2-98 %) mapped on a steel ramp #2a2a32 -> #5a5c68 -> #a8acb8 -> #e8e8ec -> #fff -> www/assets/items/
  silver_blade_slash.png (8 x 128) and silver_blade_wave.png (8 x 64).
- NEW items/silverfx.js (after vcbreak.js): every punch with the Silver Blade (startPunch wrapper; others:
  Net.onPunchFx with r.hand, not 'place') adds an effect on the clicked tile's middle (`svbFx`, max 24): the slash's 8
  frames (SVB_FX.slashMs 45, drawn 64 world px, mirrored by the facing) and AT THE SAME TIME the shockwave from frame 3
  (`waveFrom` 2) to 8 (waveMs 50, 44 world px), drawn after the break smoke (drawSmoke wrapper; it resets globalAlpha
  to 1: drawSmoke leaves the last puff's fading alpha). No break smoke at all with it (breakPuffs: your act, their
  onPunchFx, or rCrack.tool === 'silver_blade' within 800 ms).
- Owner also asked for the Silver Blade's .aseprite: it is art-source/items/held/sword.aseprite (sent).

## 2026-12-01 h: Silver / Prism Blade poses, Prism Blade effects + white leaves (GAME_BUILD '2026-12-01 h')
- Owner's silver_blade_sword_idle / silver_blade_sword_break / prism_blade_sword_break .aseprite (50 x 35; the body =
  the game's standing body 9 columns right, arms down; layers back / sleeve left / shape / (effects) / sword /
  (another aura) / sleeve right / face). 'back' = the scabbard on the back (idle: the sword in it, hilt over the
  shoulder; break: empty, behind the body). "kapag nag brebreak ... silver_blade_sword_break ang lalabas same sa
  prism_blade_sword_break pero kapag idle same silver_blade_sword_idle lang".
- art-source/items/swordpose_cut.py (+ art-source/items/ase_read.py, a generic reader, straight alpha) ->
  www/assets/items/sb_sheath_idle.png, sb_sheath_empty.png, sb_break.png, pb_sheath_empty.png, pb_break.png (6 frames:
  effects 166 + sword + aura 133 opacity).
- NEW items/swordpose.js (after silverfx.js): for a character holding either blade (hand, or worn Hand slot with a
  bare hand; `swpOf`): drawn with c.hand 'fist' + the worn Hand slot emptied (pxswords' in-hand sword not drawn), then
  - not breaking: the sheathed sword behind the body (blockySleeves 'back' hook, before the body), both blades
  - breaking / placing: c.punch / c.place cleared for the draw (arms down, no swing), the sword level in the front
    hand under the front sleeve (blockySleeve 'sleeve_front' hook): Silver sb_break, Prism pb_break (100 ms frames),
    the empty scabbard behind. `swpPic`: his column x -> frame px 6 * (x - 9) - 37, mirrored.
  Mannequins etc. drawing the held tool themselves still show pxswords' picture.
- Prism Blade effects (silverfx.js, owner: "same mo na ng effects sa silver pero ibahin mo kulay ... lagyan mo pa ng
  effects na kunin mo yung autumn leaf ... kulay puti ... mga 5 kada break ... iba iba ng size at area ng pag layo
  tapos nag fafade pawala wag mo lagyan ng stroke medyo i smoke mo lang"): silverfx_cut.py prism_blade_slash.png /
  prism_blade_wave.png (3 rows: yellow #f0ec88 / pink #eca8d8 / blue #b0b8ec ramps; the row taken = floor(now/100)%3
  at the hit, the blade's colour then) and prism_leaf.png (his oval autumn leaf [132,0,63,74] of fall_leaves.png:
  outline dropped, light grey -> white, a third of its size, alpha blurred = feathered, no stroke). Each Prism hit:
  slash + shockwave (frames 3-8) in its colour and SVB_LEAF.n 5 leaves out from the tile (each its own angle +/-0.5
  rad round a circle, 9-17 px, 18-46 px away, 420-700 ms, turning, fading; drawn smooth). No smoke with either blade.
- Tested offline: both blades idle (sheathed) / breaking (level sword, prism colours + aura), effects + leaves, jump.

## 2026-12-01 i: Silver / Prism Blade break = the old spin again (GAME_BUILD '2026-12-01 i')
- Owner: "yung sa pag break dapat umiikot parin yung kamay yung gaya ng effects bago yung update na dagdag lang yung pag
  idle na meron lalagyan sa likod at break". swordpose.js: breaking / placing now leaves the character as pxswords.js
  draws it (the arm and the sword in it going round, PXS_SPIN) and only adds the EMPTY scabbard behind the body;
  not breaking = the sword in the scabbard on the back, nothing in the hand (as in h). His level break sword
  (sb_break / pb_break.png) is kept but off: `SWP_LEVEL_BREAK = false`. The Prism slash / shockwave colours and the
  white leaves stay.

## 2026-12-01 j: brighter Prism Blade leaves (GAME_BUILD '2026-12-01 j')
- Owner: "medyo tingkadan mo pa ... yung leaf effect sa blade dapat parang random din rotate sa direksyon nila".
  silverfx_cut.py prism_leaf.png: near white (236-255) and a little less blur (0.8). silverfx.js: full white while it
  flies, fading only after 45 % of its life; drawn twice (its soft edge less see-through) over a bigger 'lighter' halo
  copy (0.35); each leaf starts pointing the way it flies (angle + 90 deg) give or take a random 0.9 rad, then turns
  its own random way; 10-18 px.

## 2026-12-01 k: Silver leaves, mustache mouths, 4 tools gone, gun hold, crystal wings stroke + jump feathers
- Silver Blade (silverfx.js): the white leaves too, and NO shockwave ring (the Prism keeps its ring). Owner: "yung sa
  silver blade yung effects na leaf gawin mo rin gaya sa prism tapos yung slash alisin mo na yung bilog pero wag sa
  prism". Others see it (Net.onPunchFx; tested with a fake remote). Others also see the Skateboard / scabbards: they
  use the remote's hand / equipped / walking / ground / punch from net.js.
- Mustaches (owner: "kung ano itsura ng bibig dun dapat ganon mo itsura ng character kapag naka suot"): his stache files
  each have their own 'mouth' layer. pixelwear_cut.py (stache branch, `stache_mouth`): when it differs from the bare
  body's, mouth_<skin>.png = the bare mouth (+1 px) painted in plain skin + his file's mouth (FACT skin tones); meta
  "mouth": true. Handlebar, Gentleman, Button, Grandpa Beard have one (Silver Walrus / Lumberjack: same mouth as
  bare). pixelwear.js PXW_STACHE_MOUTH + a drawTalk wrapper draws it on the plain face (render.js calls drawTalk only
  there), under the talking O and under the mustache. Taken off: back to normal.
- Removed (owner: "alisin mo na yung lapis at flashlight, sword at shovel gagawa ako na lang ako ng bago"): gone.js +
  'pencil', 'flashlight', 'sword', 'shovel'; schema.sql delete block (+ their seeds). RE-RUN schema.sql.
- Water Gun / Tsunami Blaster / Laser Gun hold (owner: "kapag naka idle or kahit mag lakad ... nguso nun nakatapat sa
  baba tapos kapag inangat ... tumapat"; then "mas ok yung handle ... kapag nag break itaas na lang yung kamay kung
  pano yung handle"): asteroids.js `gunDown` (no c.punch / c.place, not resting, on the ground) + GUN_DOWN (PI/2 -
  0.12). blockybody.js blockyTool gun branch: hanging = rotate(GUN_DOWN - ang) (barrel straight down whatever the
  walk swing); shooting / aiming = rotate(GUN_DOWN - PI/2): the same grip as hanging (barrel along the arm), the arm
  raised at the spot. (asteroids.js drawArmWithTool, the old non-blocky path, also points it down when hanging.)
- Crystal Wings stroke (owner: first "alisin mo na yung stroke", then "wag mo na pala tanggalin yung stroke gawin mo na
  lang kakulay nung katabing kulay pero medyo i dark mo lang"): art-source/items/crystal_wings_nostroke.py (originals
  in art-source/items/crystal_wings_stroke_backup/): in the 4 px band from the edge, pixels darker than 0.82 x the wing
  just inside take the inside pixels' average colour x SHADE 0.72 (thin tips: lighter pixels within 8 px). All 5
  colours, *_clean (folded) and *_open; the glowing ones are made from these at runtime.
- NEW wear/cwfeathers.js (after swordpose.js; owner: "kapag nag jump may lumalabas na feather sa ilalim ... ganun na
  lang gawin mo sa mga crystals pero kakulay medyo naka opacity lang"): wearing any Crystal Wings (CW_META), leaving
  the ground going up or a fresh push up in the air (the extra jump; vy from the position between frames, per id /
  name) lets CWF.n 6 feathers fall from under the feet: prism_leaf.png tinted CW_SPARK[colour] (multiply), alpha 0.6,
  8-15 px, drifting 10-34 px sideways and 14-34 px down, turning, fading (550-900 ms). Drawn in drawSmoke.

## 2026-12-01 l: guns aimed like a bow (GAME_BUILD '2026-12-01 l')
- After several tries the owner settled it ("mag rorotate lang yung kamay kasama yung baril pa diretsyon dun ... parang
  sa bow", with a screenshot of the hanging hold): the gun is held as when it hangs (barrel GUN_DOWN from the arm,
  pointing down) and, shooting / aiming, the WHOLE ARM turns round the shoulder so that barrel points right at the
  spot. blockybody.js blockyTarget gun case: front = clamp(aim - GUN_DOWN, -3.4, 0.4), direct; blockyTool gun branch:
  hanging = rotate(GUN_DOWN - ang), aiming = rotate(GUN_DOWN). (Rejected on the way: arm raised with the barrel 90 deg
  off; the arm left hanging with only the gun turning.)
- Also sent to the owner (not in the game): default_character_skins.zip, the default look (default_look.aseprite,
  32 x 35, with the sleeves / hands, tank top and shorts) in all 11 skin tones (+ x10 copies): the skin layers (shape,
  sleeves, mouth, nose, eyebrows; not eyes / clothes) scaled per channel by the game's own sleeve colours
  (assets/character/<skin>/sleeve_front.png vs porcelain, the nearest sleeve shade's ratio).

## 2026-12-01 m: Starter Week wing pick, rare world names cost gold (GAME_BUILD '2026-12-01 m')
- Owner: "sa start week yung 2 na coins ... alisin mo yung isa palitan mo ng wing mamimili ng isa sa tatlo kung seraph
  wing, leaf wing or celestial wing". STARTER_GIFTS day 6 (was a 2nd gold gift) is `{ kind: 'pick', ids: [seraph_wings,
  leaf_wings, celestial_wings] }`: the card says PICK 1 / Wings and cycles the three pictures; CLAIM opens `stwChoose`
  (three buttons + Back in .stwfoot), then it's an item gift. Server: `claim_starter(p_n integer, p_pick text default
  null)` (old one-argument version dropped) checks the pick on day 6 and bag_adds it; day 5 = 5,000 gold. RE-RUN schema.sql.
- Owner: rare world names must be bought: 1 letter 200k, 2 letters 100k, 3 letters 80k, 4 letters 60k, 5 letters 50k;
  a name equal to an item / block / seed (name or id, A-Z0-9 only: DIRT, DIRTSEED) or BUY + that name (BUYDIRT) 200k at
  any length; random names free. New www/js/world/worldprice.js (after economy.js): `worldNamePrice(name)`; wraps
  `enterWorld`: a priced name (not GM, not the world you're in) asks the server `world_name_info` -> exists / already
  bought by you / price 0 = go in; taken by someone else = toast; else ask() "Rare world name ... Buy N" ->
  `buy_world_name` (Wallet.show). Offline: this device's gold, bought names in localStorage `balb_world_names`. The
  world list's "New world" row shows the price instead (worlds.js + worldgrid.js). Free: LOBBY, START, RECIPES, MOON,
  MOON1-9, MOONEVENT, SPLASHWARS, SPLASHPRIZE, SPW + 6.
- schema.sql (end) RARE WORLD NAMES: tables world_name_items (the item names, made by scripts/make-world-names.py
  from ITEMS: re-run it and paste its insert when items are added) and world_name_buys (name, buyer); functions
  world_name_price, world_name_info, world_name_ok (GM or free or bought by you), buy_world_name (takes the gold, keeps
  the name for the buyer; refuses an existing world / a name someone bought). save_world's NEW-world path and
  transfer_world refuse a priced name you didn't buy ("Buy the world name X first"), so Beach Blast / World Transfer
  onto a rare name need it bought too. Entering existing worlds is untouched. RE-RUN schema.sql.
- Economy check asked by the owner ("mag start ka sa walang wala ... hanggang 200k"): simulated in the game page with
  the real breakDrop / treeGold / treeTime / randFruit / SPLICE (fresh worlds mined for Dirt / Rock / Lava / Cave seeds,
  400 plots, ~0.3 s a hit). Cheapest Gold Vein chain: Granite (Marble (Rock + White (Bricks + Mushroom)) + Rock) +
  Yellow (Bricks + Daisy), ~16 base seeds a tree, Rock the bottleneck (~25 worlds mined for it). Gold Vein route:
  200k on ~day 9 at 3 h/day (~31 h played), ~day 25 at 1 h/day; the gold comes in one burst at the first Gold Vein
  harvests (72 h trees, 1.5-2.5k each), so ~100k+ of it lands above earn_gold's 30k/hour (held for a GM check).
  Without Gold Vein (Common grind or Rare blocks like Globe): ~178 days at 3 h/day (~620 h played).

## 2026-12-01 n: Guide gold numbers fixed (GAME_BUILD '2026-12-01 n')
- Owner: "legit pala yung nasa diary na 1m per 1k block nung vein?" No: gGoldDrop (guide.js) added the average
  treeGold to EVERY break (1000 x (coin chance x avg drop + avg tree gold)), so Gold Vein showed ~2M per 1,000
  breaks. Now `gGoldInfo(id)` -> { drop (coins per 1,000 breaks), tree (average gold of one ripe-tree harvest) }; the
  card shows "Gold drop ~6,000 per 1,000 breaks" and a separate "Tree gold ~2,000 when harvested (every 72 h)".
  GOLD sort (gGoldDrop): blocks that drop coins first by `drop`, then the rest by `tree`.

## 2026-12-01 o: brighter crystal feathers, jetpack flame on jumps, slower jetpack (GAME_BUILD '2026-12-01 o')
- Owner: "yung sa effects feather nung mga crystal wing medyo liwangan mo pa yung opacity di na kasi makita".
  cwfeathers.js: CWF.alpha 0.6 -> 0.92, the tint gets the colour SCREENED over the multiplied leaf (0.55) so it is
  lighter, and the fade starts at 60% of its life (was 50%).
- Owner: "yung sa jetpack hindi lumilitaw yung ibang frame kapag na trigger o jump". The flame frames (1-2) only
  showed while the jetpack fired (Jump held > JET.delay). pxpowers.js drawCharacter wrapper: `jetDrawOn` is also on
  while going up in the air (c.ground === false and vy < 0; others: their net vy). pixelwear.js PXW_ANIM preloads
  frame 0 (`idle`) too, not only idle_f1..
- Owner: "babaan mo lang yung pag angat ng jetpack medyo mabilis": JET.up 300 -> 190, JET.acc 2600 -> 1500.
- Answer to the owner (no code): 200k without Gold Vein, one block of each rarity as the target (Bricks, Granite,
  Globe, Bubble Tea / Slide Ice (rich Epic), Art Wall / Spotlight (rich Legendary)): sim2 gave ~120-195 days at 3 h a
  day (~350-640 h played), ~46-75 days at 8 h a day; most gold is still slow: Common / Uncommon blocks drop no coins.

## 2026-12-01 p: jetpack flame for sure, steady blade scabbard (GAME_BUILD '2026-12-01 p')
- Owner: "ayaw parin lumabas nung fire sa jetpack ... yung 3 frame ata yon wala". Found: swordpose.js (and other
  drawCharacter wrappers) pass a COPY of `equipped`, so pxpowers' `pxIsMe` (c.equipped === equipped) said "not you"
  and the jetpack stayed on frame 0 (no flame). pxIsMe now also matches by name (not a Net.remotes player, not a
  mannequin), and the jetpack frame is also worked out from backfit.js `BF_CHAR` (the character drawBehind is
  drawing) inside the drawWearArt wrapper. The zip also carries www/assets/wear/rocket_jetpack/ (idle, idle_f1,
  idle_f2) in case the owner's copy lacks the flame frames.
- Owner: "wag mo i vibrate yung idle ng blade at yung silver blade normal lang or naka steady kahit nag lalakad yung
  nasa likod": swordpose.js the scabbard on the back is drawn with dy 0 (no walking bounce) and on whole screen
  pixels (swpPic rounds), so it stays still idle and walking.

## 2026-12-01 q: "Balb Diary", fast GM bag (GAME_BUILD '2026-12-01 q')
- Owner: "palitan mo na nga rin name imbis na guide balb diary na lang". guide.js: header BALB DIARY, aria-label /
  title on the book button and the window "Balb Diary" (code names guide* unchanged).
- Owner: the GM's bag (every item, ~1,400 stacks) took seconds to open; other players fine. Measured offline as GM:
  2.7 s first open, ~1 s after. Two causes:
  - gmbag.js gmTags called getComputedStyle on every cell right after adding to the DOM: a forced layout per cell.
    Now it adds class `gmrel` (position:relative) instead.
  - every cell drew its icon (iconCanvas made + copied) at once. ui.js `bagIcon(id, lazy)`: with more than
    BAG_LAZY_FROM (120) shown stacks the cell gets an empty 32 px canvas that an IntersectionObserver (rootMargin
    120 px) fills when it scrolls into view; fewer stacks draw at once as before. renderInvNow disconnects the
    observer before building the new cells.
  - After: ~140 ms first open, ~80 ms after. The Balb Diary opened in ~50 ms already.

## 2026-12-01 r: skateboard spin speed, board-only ride icons, no Prism Blade "+" (GAME_BUILD '2026-12-01 r')
- Owner: "bakit yung pag ikot ng iba ang bilis dapat i same mo ... medyo mabagal pa yung sa skateboard na green".
  skaterides.js `skbSpin(c)`: breaking = one turn per punch like every tool (c.punch.t / PUNCH_TIME, blockybody.js
  blockySpin); otherwise SKB.spinMs 220 (was 420, clock-based).
- Owner: the Hover / Blaze Skateboard icons (bag, hotbar, Shop) = the board alone like the green one. skbBoard(id) /
  skbIcon(id) take any board id (frame 0 of <id>_board.png, cropped, x2-scaled to 64 px, mirrored);
  SHOP_ICON[ride id] = skbIcon(id) (was aseRideIcon: the character on it).
- Owner: "alisin mo na yung mga particles na effects dun sa prism blade na puro +": swordpose.js (end) deletes
  TOOLS.prism_blade.sparkle, so wear.js toolSparkles makes none (and no sparkle stars on its old icon path).

## 2026-12-01 s: the owner's Flashlight (GAME_BUILD '2026-12-01 s')
- Owner (flashlight.aseprite, 32 x 35, frame 0 idle, frame 1 lit): "first frame idle lang ... kapag click ng madiin
  tyaka mag iilaw ... gawa ka using code ng ilaw niya ... parang spotlight ... limit 5 tiles lang ... sumusunod yung
  ilaw sa mouse kapag nakadiin kapag binitiwan yung diin babalik sa idle".
- art-source/items/flashlight.aseprite + flashlight_cut.py -> www/assets/items/flashlight_hold.png ('flashlight' +
  'glow' layers, frame 0 | frame 1, 64 x 35). Lens: his col 13, rows 26-30 -> FL.lens [18, 175] frame px.
- NEW www/js/items/flashlight.js (after swordpose.js): `hand_flashlight` (the old grown `flashlight` stays removed:
  gone.js + schema.sql delete it on every run), Shop TOOLS 3,000 gold, Common; icon = his flashlight cropped, 45 deg.
  Held: c.hand / worn Hand slot emptied for the draw (like the Skateboard); blockySleeve 'sleeve_front' hook draws
  his picture (skatePic) turned round the front shoulder with the arm's own angle (walking swing). On (your own: the
  pointer held down on the world with it in the hand, no bag / dialog / start screen open: flMineOn; others: net `lt`
  = [dx, dy] world px from their middle): frame 1, you face the pointer (step wrapper), the arm angle = aim from the
  shoulder (clamped +-(PI/2 + 0.15)); the lens position is worked out by math (the sleeves can be drawn on a side
  canvas: no getTransform) into FL_LENS; drawSmoke wrapper draws each light ('lighter'): a cone (FL.spread 0.26 rad)
  + a core + the spot + a lens glow, FL.reach 5 tiles, stopped at the first solid block (solidAt ray, 3 px steps).
  Only on the world canvas (the HUD portrait draws you too). act() does nothing with it in the hand (no breaking /
  placing). net.js: sendPos `lt` (flNet), remotes `lt`.
- schema.sql: shop_prices ('hand_flashlight', 3000) + keep list; item_info common. RE-RUN schema.sql.

## 2026-12-01 t: Flashlight end fades, the owner's Red Fist (GAME_BUILD '2026-12-01 t')
- Owner: "sa dulo ng ilaw na ginawa mong code is naka fade na": flashlight.js cone gradient ends at alpha 0, the
  bright spot at the end removed.
- Owner (red_fist.aseprite, 32 x 35, 3 frames x 100 ms): "add mo ito sa tools". art-source/items/red_fist.aseprite +
  red_fist_cut.py -> assets/items/red_fist_hold.png ('Layer' glow + 'glowing fist', 96 x 35) and red_fist_throw.png
  ('glowing fist' frame 0 cropped, 8 x 9). NEW www/js/items/redfist.js (after flashlight.js): `red_fist`, Shop TOOLS
  5,000 gold, Rare; drawn as a bare fist with his 3 frames over the front hand (blockySleeve 'sleeve_front' hook, after
  the sleeve, turned round the shoulder by the arm's angle, so it goes round when breaking); breaks like the fist.
- Owner (his fist picture): "yung pang break niya kunin mo to ... bumabato parang sa gloves yan lumalaki pag nag break
  papunta sa tile": every punch throws red_fist_throw.png from the hand to the spot, tip first, growing RF_FLY.grow
  1.3 -> 2.6, fading after 55% (drawWater wrapper, like glovepunch.js); others' punches too (stepToolFx).
- schema.sql: shop_prices ('red_fist', 5000) + keep list; item_info rare. RE-RUN schema.sql.

## 2026-12-02 u: mobile error, no error box for players, plain login page, 8 AM starter days, coin on world prices, Red Fist throw (GAME_BUILD '2026-12-02 u')
- Owner's phone: "Uncaught ReferenceError: resize is not defined (js/core/input.js:156)": the first touchstart came
  while the scripts were still loading (before render.js). input.js calls resize only when it exists.
- Owner: "walang ganyan na nakikita mismo sa screen ng mobile": errors.js keeps every error in window.BALB_ERRORS and
  console.warn; the red box shows only for a signed-in GM.
- Owner: "alisin mo na yang mga character at dirt sa login screen ok na yung balbtopia na lang": index.html #boot has no
  #bootWalk / #bootFly (bfSceneStart returns early: no boxes), #boot::after (the grass strip) display:none.
- Login slow on phones ("ilang minutes"): NOT changed. Measured: the loading waits for 341 pictures (~11 MB: 224 game
  pictures + 4 skins x 39) plus ~240 scripts (4.6 MB of JS) before the log in page shows. Ideas told to the owner:
  load wear / aura / wing / background pictures after the log in page (needs checking every cache built from IMG at
  ready()), or let the log in page show while the rest loads.
- Owner: Starter Week "start ng pag claim every 8am ng morning": a day runs 8 AM to 8 AM Manila. Client stwToday =
  Manila date of (now - 8 h); schema.sql starter_status / claim_starter d = ((now() at time zone 'Asia/Manila') -
  interval '8 hours')::date; "unlocks at 8 AM" / "Your next gift is ready at 8 AM". RE-RUN schema.sql. The gift button
  is already under the news button top left (#hudLeft: guide, news, gift) for players; hidden for the GM as he asked
  on Dec 1.
- Owner: "sa pag buy ng world bago mag numbers lagyan mo ng gold coins icon": worldprice.js wnpCoin (drawCoin to a data
  URL, cached) / wnpGold(n); the buy question is its own dialog (wnpAsk) with the coin in the text and on the Buy
  button; the world list's price row (worlds.js / worldgrid.js) too.
- Owner (Red Fist): "pabaliktad yung effects ... dapat kung pano yung pa turo nung red fist ganun din papunta sa block
  ... lagyan mo ng medyo glow tapos random part papunta ... pero sa isang tile lang": the thrown fist is turned
  knuckles first (rotate(ang - PI/2), mirrored with the thrower's facing), a soft red 'lighter' glow behind it, and it
  flies to a random spot inside the punched tile (+-35% of a tile from its middle).

## 2026-12-02 v: quieter Starter Week claim, level-up blinks + stars, Balb Pass (coming soon) (GAME_BUILD '2026-12-02 v')
- Owner: "kapag nag claim ... start week wag mo na lagyan ng text at yung effects na square square medyo liitan mo lang
  yung animation ng pag jump ng item": the flyer has noLabel, sparkS 1 / sparkK 0.55 (small, short sparks), liftK 0.35
  (a low hop), size 12, from 34 px above you; no toast. social.js drawFlyers reads noLabel / liftK / sparkS / sparkK.
- Owner: level up = "yung sa screen ng landing page ... mag black n white muna ... tapos may lalabas na stars galing sa
  character". NEW www/js/player/levelfx.js (after redfist.js): addXP wrapper -> levelFx(): lvBlink (a white overlay with
  bootflow.js BF_FLASH's quick-quick-slow blinks) + lvBurst (22 pixel stars, plus shapes, from your middle in random
  directions, 35-105 px/s, 0.9-1.5 s, twinkling, fading), drawn BEFORE your character (drawCharacter wrapper, world
  canvas only) so they are behind it.
- Owner: BALB PASS: a monthly paid pass (Google Play later), different rewards each month, quests give pass XP; "i appear
  mo na coming soon lang". NEW www/js/ui/balbpass.js (after starterweek.js): ONLY THE LOOK, nothing buys / earns / claims.
  #bpBtn (pixel ticket, "SOON" tag) in #hudLeft under the Starter Week gift; #bpPop: header (BALB PASS, season, COMING
  SOON), pass level + XP bar (moving green stripes), a sideways-scrolling rectangle of the 30 levels (rewards in circles,
  milestones bigger with gold rims, locks, a green striped line behind the circles' middles), GET BALB PASS (disabled),
  and on the side the QUESTS list (vertical: name, +XP, bar, count, CLAIM on the right, disabled). Season 1 (BP_SEASON):
  10 Frost Spikes (hair), 15 Cloud Sole Sneakers (boots), 20 Gold Trim Jacket ("armor": none in the game), 25 Fairy Wings
  (Epic: no Rare wings), 30 Hero Cape; Balb Coin x1 on 10 levels (10 a month); 5,000 gold on levels 5/12/18/27; 20 common
  seeds on the rest. BP_QUESTS: 14 quests. Classes all bp-prefixed (the game has global .x / .gold / .lv styles).

## 2026-12-02 w: Balb Pass season 1 = warrior set, login calendar, OUTFIT tab; Warrior Glaive (GAME_BUILD '2026-12-02 w')
- Owner: "5 - warrior loincloth, 10 - warrior helmet, 15 - warrior sandals, 20 - 6-pax abs, 25 - ikaw na magpangalan
  haha 30 - red hero cape ... alisin mo na yung fairy wings ... bawasan mo yung seeds gawin mo yung iba gold na ...
  rare na seeds". balbpass.js BP_SEASON.big {5 warrior_loincloth, 10 warrior_helmet, 15 warrior_sandals, 20
  six_pack_abs, 25 warrior_glaive, 30 hero_cape}; gold 5,000 on 3/8/12/14/18/21/26/29; Balb Coin on 10 levels; 6
  levels of 20 Rare seeds (bpRareSeeds: every non-gone *_seed whose plant is Rare, 6 spread out). BP_REWARDS is made
  on first open (bpRewards()).
- "yung 7 days na login wag lang 7 days sa loob ng calendar yon": the login quest is this month's calendar (from
  menu.js playDays): "Log in every day of <month>", days played green, today ringed, n / days.
- "sa taas ng tabs para sa quest at ma claclaim na itsura na nag aanimate random like lakad, or emotion suot yung set":
  tabs QUESTS | OUTFIT on the side; OUTFIT = a canvas where you (your skin, or peach while yours loads) wear BP_SET and
  walk about / do emotes (love, omg, angry, cry, nice; no sleep) at random (bpStageStep: drawCharacter on its own
  canvas, swapping g / Z like ui.js portraits), plus chips of the set's items with their levels.
- His glaive ("ikawnamagpangalan.aseprite", sent twice, the 2nd with a grey metal shaft): art-source/items/
  warrior_glaive.aseprite + warrior_glaive_cut.py -> assets/items/warrior_glaive_hold.png (the 'spear' layer, 40 x 40;
  his body sits +8 cols / +3 rows from the usual 32 x 35). NEW www/js/items/glaive.js (after redfist.js):
  `warrior_glaive` "Warrior Glaive" (named by Claude), Rare hand tool, not sold (the pass's level 25); drawn over the
  front hand under the front sleeve, turning with the arm (glvPic draws his 40 x 40 at -144k / top - 14k). schema.sql
  item_info rare.

## 2026-12-02 x: hit sounds, beds face your way, Red Car (GAME_BUILD '2026-12-02 x')
- Owner: "scythe sound like laser ganon din sa nocturn scythe ... yung mga blade na sword gawing sound lang blade kapag
  nag break ganon din sa warrior glaive". actions.js `punchSfx(hand, equipped)`: Laser Visor -> laser; any *scythe*
  (Iron, Golden, Flame, Garden, Dark, Furious, Nocturn, Autumn) -> laser; Silver Blade / Prism Blade / Warrior Glaive
  -> 'slash'; other tools break; fist punch. NEW sound slash.mp3 made in code (art-source/sfx/slash_make.py: a swept
  noise swoosh + a short metal "shing"), Sfx NAMES / VOL slash 0.55. net.js: others' scythe / blade hits nearby play it.
- Owner: "yung bed kung san din nakaharap ... parang function ng couch": beds.js (end) adds Bed / Hospital Bed to
  furniture.js FACING (bit FACE_LEFT of vari, set when placed facing left); drawNewBlock draws BED_PIC mirrored for a
  left one; sleeping in a left bed: drawResting mirrored round the tile's middle (name tag / bubble drawn unmirrored).
- NEW www/js/wear/visorfx.js (LAST script before main.js) for the Laser Visor: see the CURRENT RULE in the
  2026-11-28 g notes (the visor only works bare-handed).
- Owner asked for the unicorn pet PNG: sent from pets_art.js (23 x 23 + x16); nothing changed.
- Owner (red-car.aseprite, 70 x 50, 3 frames): "frame 1 kapag naka idle kapag umandar na Kahit naka jump tuloy tuloy yung
  frame 1-3 lagay mo sa rides". art-source/rides/red-car.aseprite + red_car_cut.py (ase_read, every frame; the sit-body
  fit like aseride_cut.py: bx 22, by 9, low 46, high 16) -> assets/rides/ride_red_car_front.png ('car' + 'tires' +
  'light' where they show; his 'sleeve right' over the car left out), _back.png (empty), _icon.png. aserides.js
  ASE_RIDES `ride_red_car` "Red Car", speed 1.5, Legendary, frames 3 / ms 100 (r._fx: frame 0 standing, cycling while
  c.walking or in the air; aseRideLayer draws frame r._fx of the sheet); `shop` 120,000 -> SHOP rides (other ase rides
  stay noShop). schema.sql shop_prices + keep + item_info legendary. RE-RUN schema.sql.
- BUG FIXED (aserides.js): `frontDone = !r.underHand || !oS` meant a ride WITHOUT underHand never drew its front layer
  (the Wheelchair's parts over the body were missing); now only underHand rides use the sleeve hook, the rest draw the
  front layer after the rider.

## 2026-12-02 y: Red Car under the hand (GAME_BUILD '2026-12-02 y')
- Owner (screenshot, Void Cleaver in the Red Car): "dapat i overlap mo yung weapon kasama nung right hand" (both
  facings). Red Car `underHand: true` (aserides.js: the car is drawn just before the front sleeve, so the front hand
  and what it holds are over it); red_car_cut.py re-cut leaving his 'sleeve right' out of what-shows (the car is whole
  under the hand). Back-held swords (cleavers) are still drawn with the back arm, behind the body / car.

## 2026-12-02 z: Red Car headlight, only beam scythes laser (GAME_BUILD '2026-12-02 z')
- Owner: "sira yung nasa harap ng kotse nawala yung sa ilaw" (his picture: the yellow lamp under a soft glow).
  red_car_cut.py put each pixel of the TOP ride layer over the others (the see-through 'light' glow replaced the lamp);
  now the front sheet = ase_read flat of 'car' + 'tires' + 'light' blended in his order.
- Owner: "yung ibang scythe nag iba yung tunog dapat yung laser lang yung mismong autumn scythe nocturn tyaka yung red":
  actions.js SFX_LASER_TOOLS = autumn_scythe, reaper_scythe (Nocturn), furious_scythe (its dark red beam); the other
  scythes break-sound again.

## 2026-12-02 aa: Dinosaur Set, Astronaut Set wearables back, Black Car, red car re-cut (GAME_BUILD '2026-12-02 aa')
- Owner (dinosaur.aseprite 35 x 50, astronaut.aseprite 35 x 35, red-car + black-car.aseprite): "add mo yung iba full set
  yan check mo yung layer pano inilagay apply mo sa game pero yung may weapon laging unahan parin"; "yang astronaut
  ginagamit yan na set para sa moonevent meron na yan jan apply mo na lang din".
- pixelwear_cut.py: art-source/wear/pixel/set/dinosaur.aseprite + astronaut.aseprite; new parts SUITS (body layer + its
  sleeve layers over the arm layers, like the aloha shirts) / LEGS / FEET, '#helmet' = the last layer (head piece).
  Items (pixelwear.js PXW_LIST, noShop): dino_hood (hideHair, PXW_TOP 90), dino_suit, dino_pants ("Dino Legs"),
  dino_feet; astronaut_helmet ("Space Helmet", hideHair), astronaut_suit, astronaut_pants, astronaut_boots. (A
  `dinotail` part was tried and dropped: the tail lies inside the body's 32 columns but its last one.)
- NEW www/js/wear/costumesets.js (after pixelwear.js): ASTRO_SET.eq = the 4 space pieces (+ Laser Gun extra), its icon =
  the character wearing it; astroFull(eq) = all 4 worn -> on a Moon the old space jump again (moon.js gravK / unlimited
  air jumps). Dinosaur Set `set_dinosaur` (SETS tab, SET_GOLD 20,000). The dino tail: the clothes are painted into the
  118 px body frame, so the tail (in the pictures' 40 px side room) was cut off: drawBehind wrapper draws the Dino
  Suit + Dino Legs idle pictures' columns OUTSIDE the frame behind the body. Held weapons stay in front (drawn after).
- Cars: red_car_cut.py now cuts CARS {red-car: ride_red_car (his updated file), black-car: ride_black_car}; aserides.js
  `ride_black_car` "Black Car" (same numbers, underHand, frames 3, Shop 120,000).
- schema.sql: set_dinosaur shop_prices + keep + item_info none; ride_black_car shop + keep + legendary; the 8 pieces'
  item_info. RE-RUN schema.sql.

## 2026-12-03: Weather Machines have morning and night; Common / Uncommon wear is seedable (recipes)
- Owner: "gawin mo sa sunny, rainy, snow at night weather machine nag uumaga at gabi rin", then "ok na yung iba, pero sunny
  puro liwanag at night puro night, hindi na nagbabago". daynight.js: the cycle (same clock as the default weather) also
  runs under the RAIN and SNOW Machines only. `dnLightOn()` (night darkness, lights, warm sunrise / sunset light in
  drawDayNightLight; Rain / Snow warm x0.5), `dnCycleWx`; `dnVeil` lays a dark blue veil over their own backdrop at
  night / dawn (rain and snow drawn after it). Sun Machine = always day, Night Machine = always night (as before, they
  are untouched; a first version made them cycle and was removed). `dnOn()` / `dnBgOn()` = no machine only.
- pixelwear.js `PXW_SEED` now has 68 more pieces: every Common / Uncommon pixel wear (tees, polos, open / aloha shirts,
  hoodie, caveman fur, white sando, all shorts + board shorts + loincloth, sneakers, flip-flops, sandals, shades, specs,
  eyeliner, hairs, scarves, beanie, cap, mustaches) + Messy Mop, Messy Wolf Cut, Fluffy Afro (Rare). `t` = grow seconds
  (Common 150, Uncommon 240, Rare 360); seed colours cut from each piece's picture. Still sold in the Shop. farming.json
  has the same 68 trees + splices (it REPLACES the built-in SPLICE when it loads, so both must list them). Generator
  record: `art-source/wear/pxw_seed_gen.py` (already run; don't run again). Recipes use colour blocks + a theme seed
  (wool_block tees, carpet_block shorts, seashell flip-flops, glass_pane shades, hay_bale hair ...). `pencil` is a skipped
  tree (pre-existing), don't use it as an ingredient.
- (Dec 3 2026, later) Owner: Rocket Jetpack and Frog Hood seedable too (`rocket_jetpack` = Rocket Ship + Fuel Can, Epic, 480 s;
  `frog_hood` = Green Block + Water Bucket, Rare, 360 s); the Black Beanie stays Shop-only (its seed was removed). The eight
  Aloha / Board Shorts / Beach Sandals / Beach Specs pieces (teal + red) are `noShop` and NOT seedable now: they are SETS
  (costumesets.js: `set_teal_aloha`, `set_red_aloha`, Shop SETS tab, SET_GOLD 20,000, rarity Uncommon). schema.sql: the 8
  pieces' shop_prices rows + keep entries removed, the two set rows added (shop_prices, keep list, item_info 'none'):
  RE-RUN schema.sql. PXW_SEED has 61 pieces + laser_visor now.

## 2026-12-03 b: spikes stick to a side wall, Hanging Grass, Ice Spikes
- Owner: "sa spike kapag meron sa gilid na block at wala sa top / bottom / kabila, didikit siya dun, parang pag may spike
  sa taas bababa yung tulis, ganun din sa left at right". blocks/spikeflip.js `spikeWall(x, y)`: a Death Spikes / Needle
  Trap (`SPIKE_SIDE`; the saw and caltrops stay ceiling-only) with a solid block on ONE side and nothing solid above, below
  or on the other side is turned 90 degrees round the tile's middle (wall on the left: points right; wall on the right:
  points left). The ceiling rule (point down) still comes first; a block under it keeps it pointing up. Picture only,
  the whole tile still kills.
- NEW blocks/hangspikes.js (after ladder.js; `index.html` has the tag; NEXT FREE BLOCK 518):
  - Hanging Grass, block 516 (`hanging_grass`, walk-through, Uncommon, Grass + Hanging Vines, 240 s): a turf band along
    the top and grass strands hanging down; JOINS like the Cloud Block (`hangGrassPic(k, v)`, k = same above / right /
    below / left, v = strand pattern by tile x % 3): the band runs on sideways, a block above carries the strands from the
    top edge, a block below runs them to the bottom edge, so a stack is one curtain.
  - Ice Spikes, block 517 (`ice_spikes`, Uncommon, Ice + Death Spikes, 300 s): frosty band + 4 icicles (big, small, medium,
    medium-small, `ICE_SPIKES`) pointing DOWN only; `kill: true` = instant death on touch like the Death Spikes.
  - Both in blockfit.js `FIT_KEEP` (no "stand on the ground" shift); farming.json trees + splices; schema.sql item_info
    rows (RE-RUN schema.sql). Tested offline in Chrome: wall left / right, floor, ceiling, floor + wall spikes; a row, a
    stack and a lone Hanging Grass; two Ice Spikes.
- (Dec 3 2026, later) Owner (his pictures): "pangit nung vine" -> Hanging Grass redrawn as chunky pixel vines (16 x 16 grid
  of 2 px cells, dark / mid / light leaves, yellow buds, pink flowers on the shorter strand ends; `hangGrassPic`, seeded
  random, same joining). Ice Spikes: no white at all (no frosty band; light blue highlights), icicles start at the tile's
  top edge.
- NEW Flower Grass, block 518 (`flower_grass`, hangspikes.js; NEXT FREE BLOCK 519): his grass-strip reference. One
  walk-through tile of blade grass with 4 flowers (blue, pink, yellow, red) + a small white one, swaying in the wind (6
  frames x 150 ms, tops move most) and a butterfly flitting over it; each tile starts at its own moment. Common, Grass +
  Daisy (150 s; farming.json too; schema.sql item_info rows: RE-RUN it).

- (Dec 3 2026 c) Owner asked for the best block to give ~8,000 coins per 1,000 breaks (it was ~6,000, Gold Vein), tried a
  x1.334 scale on every coin drop, then said "balik mo na sa dati": REVERTED, nothing changed (Gold Vein ~6,000, money
  blocks ~4,700, Legendary ~3,000 per 1,000 breaks).
- (Dec 3 2026 d) Owner: "night weather machine, madilim din paligid kapag naka on, same sa default na gabi, goods ako sa kulay
  na blue". daynight.js: `dnCycleWx` takes 'night' again, drawDayNightLight with the Night Machine = full night (nightK 1,
  no warm light, no moon spot): the same darkness (`DN_DARK`) with the soft light round every character and light block as
  the default night, over the Night Machine's own blue backdrop (unchanged). Sun Machine still always day.
- (Dec 3 2026 e) Owner: "yung bago na grass i apply mo rin sa season yung itsura". render/seasonnature.js `NATURE_IDS` + `hanging_grass`,
  `flower_grass`; hangspikes.js adds each picture it draws (Hanging Grass joins, each Flower Grass frame) to
  softstroke.js `SS_STILL` (only still pictures are recoloured), so in autumn (Fall Machine / calendar) their greens turn
  red / orange / gold (flowers, buds, butterfly keep their colours) and in winter they get snow flecks, like the other
  nature blocks. Checked in Chrome with `bushSeason` forced to 'fall' / 'snow'.

### Sponge / Sand-recipe drops fix
- Cause: `rarityOf` returned null for Sand (no recipe, not in `RARITY_BASE`), so every recipe using Sand had no rarity and `blockDropChance` was 1 (always the block, never a seed / coins).
- Fix (`gameplay/farming.js`): `RARITY_BASE` += sand 2, moon_sand 3, piano 4, rocket_ship 6, drum_note 3. Now Sponge (10), Seashell, Starfish, Sand Castle, Terracotta, Cookie, Gingerbread, Donut, Coconut Tree, Bent Danger Sign, Drum Set, Moon Sand Wall all drop block / seed / coins like other blocks.
- Still always-return-whole by design (65 blocks, no seed): locks, weather machines, jammers, vending / ATM / genie teapot, stage blocks, spotlights, christmas lights, autumn chest, crystals, vacuums, holograms, old shoe, shipwrecks, ship flag, corals, fuel jar, rvb_console.

### Trim shorts / boots + new default look (Dec 3 2026)
- Owner: the jackets' own `short` and `shoes` layers were missing. `pixelwear_cut.py` += parts `shorts` / `trimshoes` for shirt-1..3 -> `gold|crimson|silver_trim_shorts` (pants, Rare 3000) and `..._trim_boots` (feet, Rare 3500); cut into `www/assets/wear/<id>/`, listed in `pixelwear.js` PXW_LIST + schema (shop_prices / item_info). Not seedable (Rare). shirt-4 (Caveman Fur) has no shorts / shoes: its hidden `short` is just the default blue shorts.
- Owner's new `default_look.aseprite` (no sando, no shorts) is now `art-source/character/default_look.aseprite`; the old dressed one is kept as `default_look_dressed.aseprite`, and blocky_cut / look_cut / expr_cry_omg_cut / pixelwear_cut / skate_cut read that (so re-runs give the same frames). The shipped body frames still have the sando / shorts baked in; the bare skin is painted over them (`PXW_BARE`), so the default already looks bare in game.
- `white_sando` and `navy_shorts` (the old default look as items) are retired: `noShop`, `ITEMS.*.retired = true` (ui.js removes retired items from bags), removed from PXW_SEED, farming.json (trees + splices) and schema `shop_prices` (insert rows + keep list). Re-run schema.sql.

### Shop: clothes / hair off sale, Caveman Fur icon (Dec 3 2026)
- Owner: some clothes / hair are for the Balb Pass and sets. `pixelwear.js`: `PXW_SHOP_OFF` (slots shirt, pants, feet, hair) are no longer pushed to SHOP; `PXW_SHOP_KEEP` (empty Set) lists ids that stay on sale. Hats, shades, face, neck, mustaches, jetpack are still sold. Common / Uncommon pieces still come from seeds. schema.sql `shop_prices` rows are untouched on purpose (tracking), only the client Shop list changed.
- Caveman Fur's bag icon was a blank grey torso (its fur is skin-coloured, so the grey Mannequin recoloured it): added to `PXW_OWN_ICON`, so it uses its own icon.png (brown fur).

### Red / Blue Lock inside an open area + public Stove (Dec 3 2026)
- Owner: a player the area lets build (Everyone can build, or on the list) may place anything in it, Red / Blue Lock blocks too. `alocks.js`: `alockForeign(i)` (tile in another player's area) + `alockCanPlace` returns true first when `alockAllows`; `actions.js` skips `alockPlace` for it, so the lock there is a plain block (no area, no data: `alockMine` = true, anyone who can build may break it) and the owner's area is unchanged. Closed areas / non-listed players still can't; outside any area in a locked world only the world's owner can place a lock.
- Stove: added to `PUBLIC_USE_IDS` (`publicuse.js`), so anyone, owner or not, clicks it open / shut like the Torch (`publicUse` calls `toggleStore` for it; shut bit 64 is in the low byte so it syncs through the `use` message). The Storage Chest still needs access.

### Everyone can access, Friends sub-tabs, smaller key button (Dec 3 2026)
- World Lock window (`lock.js`): new checkbox under "Everyone can build": **Everyone can access** (`lockCfg.use`, saved with the world's `lock` JSON, synced with `lk`; the server only reads `open` / `access`, so no schema change; a transferred world resets it). With it on, players without access: (1) use every block that switches on / off or open / shut (`publicuse.js isPublicUseT`: `canStopAnim` blocks = lamps, Disco Ball, Boombox, Campfire, Bathtub, Drum Set, Torch, Dice..., Spike Gate; the Stove, Dice, Roulette, Lucky Color and Torch always work for everyone), without cracking or breaking them; (2) take drops at once (`actions.js canTakeDrop`). They still can't place or break. Not included: Storage Chest, Weather Machines (solo switching can't travel as one tile), Jammers, ATM. Disabled / dimmed while "Everyone can build" is on (it already covers it). Non-owner lock window shows "Everyone can use blocks and take items here".
- Friends tab (`blockmute.js`): buttons FRIENDS / BLOCKED / MUTED; Blocked players and Muted voices moved out of Settings into them (`bmSub`).
- `.lkey .btn` (GET THE KEY / USE THE KEY) font 9px.

### Mannequin: more wearables show, one item off per click (Dec 3 2026)
- Checked every wearable on the Mannequin (draw with and without it, count changed pixels). Fixed the ones that stayed invisible: **Caveman Fur** (its brown fur was read as skin and turned into the gray dummy: `PXW_MANN_KEEP` in `pxwWornMask`), **Blank Face** (`mannBody` paints the piece's picture in the dummy's three grays, cache key `…bf`), **Just One Boxing Glove** (`gloveOnHand` after the front sleeve), **Pamalo / Obsidian Cleaver / Void Cleaver** (back arm held up: `mannSleeve(…, ang)` + `pxsDraw`), **Red Balloon** (`balloon.js` wraps `drawMannequinAt`, a still balloon from the hand's spot).
- Still nothing to see by design (no picture on a body): Phantom Ring (effect only), Bubble Gum (blown when you use it), Pets, Rides, Swim Floats (they stay put-on-able and come off again).
- A click with the bare hand now takes off ONE item, from the top down (`MANN_TOP_DOWN`: hat, hair, mask, face, ear, mouth, stache, neck, aura, back, shirt, bracelet, ring, hand, pants, float, feet, pet, ride), "click again for the next one"; it used to take everything at once. The wrench pop-up's slots were already one by one.

### Dec 3 2026 — animal rides (unicorn, t-rex, panda, husky, fox)
- Owner's `unicorn/t-rex/panda/husky/fox.aseprite` (character already seated on the animal) are now rides, copied to `art-source/rides/ride-<name>.aseprite` and cut by `art-source/rides/aseride_cut.py` (new optional 2nd arg = only those files). Their `ride` layer is after the head, so it is the front layer (under his right leg / sleeve). T-rex file has the body above row 0, so its `by` is set by hand to -5 in `ASE_RIDES`.
- `js/items/aserides.js`: 5 new ASE_RIDES rows (Shop > Rides: fox 40k, husky 40k, panda 60k Epic; unicorn 100k, t-rex 150k Legendary). Animation = a WALK like the small pets (owner: "naglalakad yung animation hindi tumatalon", the first version bounced): `aseride_cut.py` `WALK` cuts 4 frames (stand, lift the even feet, stand, lift the odd feet; feet = runs of the lowest row, as pets.js feetOf) into `_front.png` (W*4 wide); `frames: 4, ms` play while moving or in the air, frame 0 standing.
- schema.sql: shop_prices rows, keep-list entries, item_info rows added (re-run it).

### Dec 3 2026 b — animal rides: feet as fast as the pets, new T-Rex
- Walk speed is by distance like the pets (pets.js `s.ph += |dx| / 3.2`): ASE_RIDES `stride` = px walked per frame (3.2 for fox/husky/panda/unicorn, 7.7 for the t-rex = its pet's 6 frames x 5.1 px / 4 frames); `c._rph` accumulates it in `drawAseRider`; standing = frame 0. Red/black car keep their time-based `ms`.
- The owner's updated `t-rex.aseprite` (100 x 60) replaces the old one: `BODY_AT` in aseride_cut.py sets the sit body place by hand (33, -4) because its head is above row 0; WALK trex = (10 rows, lift 2).
- (owner, Dec 3 2026: "laging una yung kamay na may weapon laging overlap") the animal rides are `underHand` (aserides.js) and in `UNDER_HAND` of aseride_cut.py: the ride goes in just before the rider's front sleeve, so the front hand and a held weapon are always over it; the rest of the layer order is as in his file.
- (owner, Dec 3 2026: right_leg must overlap the ride) `NEAR_LEG` in aseride_cut.py paints his right_leg layer onto the animal rides' front picture (the game's own sit leg is hidden under the ride otherwise); it is his default-skin colour.

### Dec 3 2026 c — only the Unicorn and Husky rides stay
- (owner: "tira mo na lang yung unicorn at husky") the Fox, Panda and T-Rex rides are removed: their ASE_RIDES lines, art, source files, cutter entries; ids in core/gone.js and in the schema.sql delete list (shop_prices / item_info rows dropped). Re-run schema.sql.

### Dec 3 2026 d — Gold Wing (owner's gold_wing.aseprite + feather.aseprite), not in the Shop
- NEW `js/wear/goldwingfx.js` (index.html, after cwfeathers.js): wear item `gold_wing` (back, Legendary, `shop:false`, no seed / tree; pushed into WEAR + its own ITEMS entry like crystalwings.js). Walking / standing: no wing. `c.ground === false` starts the 6 frames (GWX.ms each, held on the 6th); landing fades it (GWX.fade). No `ground` flag (Mannequin / preview) = the spread frame. The wrapper on `drawWearStrip` picks one of `assets/items/wings_gold_ase_<0-5>.png`; per-rider state in `gwxState`.
- On the 4th frame (GWX.fireFrame) `gwxBurst` throws 3-5 feathers a side (`gold_wing_feather.png`) from random spots over the wing, straight out in WORLD space (they don't follow), random start rotation + spin, fade (drawSmoke wrapper).
- Placement: 1 ase px = 5.9 body px, body at (30,30) of his 80x80 picture; box x14..70, y15..51 -> strip x -94.4, y -88.5, w 330.4, h 212.4. Art by `art-source/wear/gold_wing_cut.py` (needs `ase_parse.py` next to it). schema.sql: item_info `gold_wing` legendary (no shop_prices row).
- (owner: "gamit double jump din parang sa ibang wing") `gold_wing` has `airJump: true` (physics.js gives one more jump in the air); the wing's 6 frames and the feather burst play again on that jump (push detected from the position, like cwfeathers.js).
- (owner: wing "naging blurry", new gold_wing.aseprite) the wing is drawn with `imageSmoothingEnabled = false` (pixel art scaled 5.9x was smoothed); updated art box x14..70, y17..53 -> strip y -76.7.
- (owner: "gawa ka naman ng dark niya yung pang fallen angel") NEW `fallen_wing` (Fallen Wing, Legendary, not in the Shop): the Gold Wing recoloured dark by `dark()` in gold_wing_cut.py (wings_fallen_ase_<0-5>.png, fallen_wing_icon.png, fallen_wing_feather.png). goldwingfx.js now has `GWX_SETS` (both wings share the same behaviour: hidden until a jump, 6 frames, fade on landing, feathers, air jump). schema.sql item_info row added.
- Bag icons (owner, Dec 3 2026): `gold_wing_icon.png` is now the owner's own single-wing picture (art-source/wear/gold_wing_icon.png, 60x60); `fallen_wing_icon.png` is the same picture recoloured dark by `dark()`.

### Dec 3 2026 e — single-wing bag icons for all wings; Skateboard icon = idle picture
- (owner: "gawin mo rin sa ibang mga wing yung left side kunin lahat din") NEW `js/wear/wingicons.js` (index.html after goldwingfx.js): `wearIcon` wrapper — every wing (`w.wings`, strip or art) gets a bag icon of ONE wing: the left half of its picture (body centre = 59 - strip.x body px), in the strip frame that shows most of it, cut to what is drawn and fitted into 32x32. Gold / Fallen keep their own `iconImg`. Glowing crystal wings: `cwEnsure` first (picture baked on demand); a picture not loaded yet gives an empty icon that is not cached.
- (owner: "gawin mo sa skateboard na tools yung idle gawing icon sa inventory") `art-source/rides/skate_cut.py`: `ride_skateboard_icon.png` is now the whole `skateboard-idle` picture (frame HELD_FRAME, wheels showing, mirrored, cut to what is drawn); the fire / flying boards keep theirs. All other skate assets are byte-identical after the run.

## Dec 3 2026 f — glowing crystal wings: single-wing icon + normal size
- `CW_BIG` in www/js/wear/crystalwings.js is now 1 (glowing wings worn at the same size as the normal crystal wings).
- The glowing crystal wings' bag/GM icon came from `SHOP_ICON[gid] = cwIcon` (whole pair). wingicons.js now re-points `SHOP_ICON` of every `glowSrc` wing to the single left-wing icon (null until the baked picture is ready).

## Dec 3 2026 g — no outline on some wing bag icons
- wingicons.js: `WING_NO_STROKE` {tiny_devil_wings, vampire_wings, tiny_vampire_wings, autumn_wings}: dark outline pixels (colour sum under the listed limit, within 9 px of the picture's edge) of the bag icon take the colour of the nearest inner pixel (`wingNoStroke`). Worn wings are unchanged.

## Dec 3 2026 h — worn wings without outline, vampires higher
- wingicons.js: the worn pictures of `WING_NO_STROKE` wings are swapped in `IMG` for an outline-free copy (poll every 500 ms once loaded); icon cache redone.
- wear.js: vampire_wings and tiny_vampire_wings `strip.y` -19 -> -27 (8 body px higher, nearer the shoulders).

## Dec 4 2026 — Ivory Wings (owner's sheet of 8 cream wings)
- art-source/wear/ivory_wings_sheet.png + ivory_wing_cut.py (`<root> [scale]`, now run with 0.66): top row = right wing, bottom row = left wing (runs the other way), pair per frame, strip of 6 (1 2 3 4 3 2) -> www/assets/items/wings_ivory.png (2 px per body px, frame 460 x 340 body px).
- wear.js `ivory_wings` (Legendary, `shop: false`, `flaps: true`, strip x -171, y -80, w 460, h 340, ms 120); assets.js `wings_ivory`. Wing root at the shoulder-back, owner-approved height. Bag icon = the left wing (wingicons.js). Not in the Shop and no supabase item_info row yet (owner did not ask).
- Also this round: vampire/tiny vampire wings 8 px higher (wear.js).

## Dec 4 2026 b — Ivory Wings by the jump + cream feathers
- www/js/wear/ivorywingfx.js (index.html after goldwingfx.js): idle/walk = frame 1 (folded); leaving the ground opens 1 -> 4 (IVX.ms 65 a frame), held on 4 in the air; landing closes 4 -> 1; Mannequin/preview (no `ground`) = frame 4. Frame 4 (and an air jump) throws cream feathers with `gwxBurst` (goldwingfx.js). The 4 frames are cut from the wings_ivory strip into IMG.wings_ivory_f0..3 (polled).
- www/assets/items/ivory_wing_feather.png = the gold feather recoloured cream (ivory_wing_cut.py). wear.js ivory_wings desc updated.

## Dec 4 2026 c — Ivory Wings colour twins
- ivory_wing_cut.py also writes wings_ivory_{dark,green,red,pink}.png and ivory_wing_feather_{...}.png (luminance gradient maps; the cream is nearly all 0.85-0.97 so the map stretches that range).
- ivorywingfx.js: `IVX_SETS` {ivory_wings, ivory_wings_dark/green/red/pink}; the 4 twins are cloned from `WEAR_BY_ID.ivory_wings` (names "Dark Ivory Wings" ...), `shop: false`, same behaviour and their own feather colour. ITEMS entries added there; no supabase item_info rows yet.

## Golden Crown, Goddess Dress, Goddess Sandals (Dec 4 2026)
- Owner's crown.aseprite (hat/) and dress.aseprite (tshirt/) in art-source/wear/pixel/; `pixelwear_cut.py` += ITEMS `golden_crown`, `goddess_dress` (part `dress`), `goddess_sandals` (part `dressslippers`, the file's 'slippers' layer), `ONE_FRAME` (the crown layer has a cel only in frame 2, so frame 2 is its one picture), cut with `pixelwear_cut.py . golden_crown goddess_dress goddess_sandals` -> www/assets/wear/<id>/ + pixelwear_meta.json.
- pixelwear.js PXW_LIST: Golden Crown (hat, Epic 12000, Shop), Goddess Dress (shirt, Rare 4000) and Goddess Sandals (feet, Rare 2500) (shirt / feet are off sale, PXW_SHOP_OFF); PXW_TOP golden_crown 90, PXW_SKINNED goddess_dress. schema.sql: shop_prices rows + keep list + item_info (re-run schema.sql).

### Goddess Dress colours (Dec 4 2026)
- `pixelwear_cut.py` += `DRESS_TWINS` and parts `dressdark/green/pink/red` -> `dark|green|pink|red_goddess_dress` (dress layer recoloured by luminance, gold clasp kept); pixelwear.js PXW_LIST + PXW_SKINNED, schema.sql shop_prices / keep list / item_info (re-run schema.sql). Wings: the red Ivory Wings already existed (`ivory_wings_red`).

### Goddess Sandals colours (Dec 4 2026)
- `pixelwear_cut.py`: parts `dressslippersdark/green/pink/red` -> `dark|green|pink|red_goddess_sandals` (the 'slippers' layer recoloured with DRESS_TWINS); pixelwear.js PXW_LIST (feet, Rare 2500), schema.sql shop_prices / keep list / item_info (re-run schema.sql).

### Default body flashing the old sando / shorts (Dec 4 2026)
- Owner's screenshot: now and then a character showed the old dressed look (white sando, blue shorts) instead of the bare body. Cause: `outfitBody` (pixelwear.js) returned the plain body frame while any worn picture was still loading, and the bare chest / legs pictures were only requested when the first character was drawn. Fix: every skin's `bare_chest` / `bare_legs` pictures (idle, sit, sleeves) are requested at script load, and while another worn piece is still loading the ones that are here (the bare body) are painted anyway (not cached).

### Goddess Dress: gold clasp + white under the arm (Dec 4 2026)
- Owner: the gold clasp on the shoulder was gone and a bit of white showed under the left arm when walking. Cause: the file draws the dress OVER the arm layers; the cut kept those pixels in the body piece, so the game's arm covered the shoulder clasp and the pixels stayed behind when the arm swung. `pixelwear_cut.py` `dress_split()`: dress pixels over 'sleeve left' / 'sleeve right' now go onto the sleeve pictures (swing with the arm), the body piece keeps the rest. Re-cut goddess_dress + the 4 colours.
- (Dec 4 2026, again) `dress_split`: matches the file's layer order exactly (the dress is OVER 'sleeve left', UNDER 'sleeve right'): pixels over the left arm go on that sleeve, pixels under the right arm are dropped (the arm hides them, so the hip clasp no longer shows). Checked against a composite of dress.aseprite in headless Chrome.
- (Dec 4 2026, final) owner: the dress must look like dress.aseprite with only the 'dress' layer shown. `dress_split` now keeps the WHOLE dress layer in the body piece (shoulder gold + hip clasp over the arms) and also copies the over-arm pixels onto both sleeve pictures; pixelwear.js `PXW_BARE_UNDER` += the 5 goddess dresses ('shirt'), so the bare chest is painted under them and the baked sando never shows round the arm.
- (Dec 4 2026, fixed for real) the owner's screenshot of dress.aseprite = the file composited in its layer order (checked pixel for pixel: sleeve left < shape < dress < sleeve right). In game 'sleeve left' is the BACK sleeve (blockybody.js draws it behind the body) and 'sleeve right' the FRONT one (over the body). `dress_split` now: body piece = the dress minus what lies under the front sleeve; nothing goes on the sleeves (the hands carry no dress). Bare chest still painted under the dresses (PXW_BARE_UNDER).

### Check of the Dec 4 work against the owner's last good zip (Dec 4 2026)
- Owner sent back the Dec 3 h zip (crystalwings.js, wear.js, wingicons.js, CLAUDE.md): those files match the project except the Ivory Wings entry added after. Smoke test: all 188 WEAR icons build, all 171 wearables in back/shirt/pants/feet/hat/face/hair/neck equip with no page errors; re-cutting gold_trim_jacket / black_beanie / frost_horns / red_aloha_shirt with pixelwear_cut.py gives byte-identical pictures and meta.
- Fixed: pixelwear_cut.py's dress-colour branches called `part.startswith` and would crash on an item without a `#part` (a full re-run or a plain-file item): now `part and part.startswith(...)`.

### Bag icons blinking on a click (Dec 4 2026)
- Owner: clicking a bag cell made every item in the bag blink. Cause: a click (openPop -> renderBars -> renderInv) rebuilds the grid, and a bag of more than `BAG_LAZY_FROM` (120) shown stacks (a GM's bag) made every cell an EMPTY canvas filled later by the IntersectionObserver. `bagIcon` (ui.js) now draws an icon already in the `ICON` cache at once; only never-made icons wait for the observer. Checked: 74 blank cells right after a click before, 0 after.

## Giant Ring (Dec 4 2026)
- Owner's giant.aseprite (70 x 50, 6 frames 100 ms; layers left_sleeve, katawan, shadow, air, head, mouth, nose, eyes, eyebrows, right_sleeve) in art-source/character/giant/; `giant_cut.py <root>` writes per skin assets/character/<skin>/giant_body_0..5.png (katawan + shadow + air, no head), giant_arm_back.png (left_sleeve), giant_arm_front.png (right_sleeve), mirrored, skin pixels scaled by (skin colour / 255,180,159), and prints the shoulders.
- www/js/wear/giant.js (index.html right BEFORE jump.js, so jump.js's wrapper sets c._bj first): `giant_ring` (slot ring, Legendary, not in the Shop; own 32 px icon). drawCharacter wrapper: with the ring (not dead / resting / swimming / portrait / riding) `drawGiant` draws back arm, body frame, then the NORMAL head (outfitBody rows above the neck, only GIANT.headSlots worn: hat hair face mask mouth stache ear) lifted GIANT.headDy (-79 frame px; the giant's head matches the normal head pixel for pixel at canvas offset -152,+4), the face overlays (angry / air face / talk / emote), drawWorn of the head items, then the front arm; name tag over the lifted head. Arms: rising (y going up while off the ground; jump.js calls most of a jump 'down') = raised GIANT.up, falling / standing = hanging, walking = swing, breaking = the front arm once round per punch (blockySpin), placing = forward.
- schema.sql item_info: giant_ring + the Ivory Wings (all legendary).

### Giant Ring b + bag lag (Dec 4 2026)
- giant.js: floats up and down all the time (GIANT.floatPx / floatMs, like a ride); the arms stay raised from take-off for at least GIANT.upHold ms and until the top of the jump; breaking spins the front arm round continuously (GIANT.spinMs a turn, `giantSpin`) and finishes its turn when the punches stop (was: one turn per punch, cut short); the Back item (wings, capes) is drawn too, scaled GIANT.wingScale (1.9) with its point wingFrom put on wingTo (only the back slot: `drawBehind` on a view of the character wearing just that).
- ui.js bag: the click fix above drew every cached icon of a big (GM) bag again on each rebuild (lag). Now `renderInvNow` keeps the cells' canvases that already show their icon (`BAG_OLD`, data-done) and moves them into the new cells; never-shown cells stay lazy (BAG_LAZY_FROM 120). Click on a 74-cell bag: 4 ms, 0 blank cells.

### Slow APK start + giant cut off (Dec 4 2026)
- Owner: the APK took long to show the login page. Measured (headless, CPU x6): the boot list (A) held the five Ivory Wings strips, 5.7 MB at 2 px per body px (each 5520 x 680, ~15 MB decoded), the five biggest files loaded before the login page. Fix: `ivory_wing_cut.py` Z = 1 (strips 2760 x 340, ~0.35 MB each); the strips are no longer in A (assets.js / ivorywingfx.js): `ivxNeed` loads one the first time it is drawn or its icon is asked for, and all of them 8 s after window load; when one arrives its cached bag icons (ICON, WEAR_ICON, the bag's reused canvases) are dropped and the bag is drawn again. giant.js no longer preloads every skin's giant pictures. Before login: 28.0 MB / 29.3 s -> 22.2 MB / 22.7 s in that test.
- Owner's video: the giant's wings and raised / spinning arms were cut off flat. Cause: shadow.js draws each character on a box-sized canvas (SHADOW_BOX); a giant's box now uses GIANT.box (140 world px each side, 120 above).

### Service worker: files kept on the phone (Dec 6 2026)
- Owner: the app still took 3-5 minutes to open on a phone with fast internet (browser fine). The app plays the live Pages site and asks for ~1,600 files on every start; the Android WebView's HTTP cache is small next to the 20+ MB the game loads, so most came over the network again. NEW www/sw.js + js/core/swreg.js (index.html right after errors.js; registers only on https, not localhost): every file in ota/manifest.json (make-ota.js, Pages workflow) is kept in Cache Storage `balb-files-v1` under `<path>?h=<sha12>`; a start serves them from the phone, only files whose hash changed are downloaded (`?h=` also skips Pages' 10-min CDN cache). The manifest is fetched fresh (`?t=`) with every page load (kept copy offline); index.html network first (4 s) with a kept copy; other sites, non-GET, files not in the manifest, and any request with its own ?query go straight to the network. 25 s after load the page asks the worker to fetch every file it lacks (4 at a time, ~46 MB once) so the NEXT start is from the phone; old builds' entries are removed when the manifest's build changes.
- Tested (local server, headless): 1st load 1,625 requests; after the background fill 3,702 files kept; 2nd load 3 requests (index.html, manifest, sw.js); after changing one file + manifest only that file was fetched. Not tested inside the Android WebView (needs the deployed https site): the first start after the update is still the slow one.
- To turn it off: delete the swreg.js script tag (an installed worker keeps serving until unregistered: then also add a sw.js that calls self.registration.unregister()).

### Slow phone start, round 2 (Dec 6 2026)
- Owner: still slow after the service worker. Found: (1) the deployed index.html asks for every script / stylesheet with `?v=<build>` (stamp-build.js) and sw.js skipped ANY request with a query, so the ~250 scripts never came from the phone: sw.js now keeps `?v=` requests too (by the manifest hash of the plain path). (2) The scripts were fetched one after another (each only when the parser reached it), ~37 s of round trips at 150 ms latency: every `<script src>` in index.html is now `<script defer src>` (same order, run after the page is read, before DOMContentLoaded; no code reads document.readyState). (3) Scripts that run early asked for ~700 pictures (blockybody arms for every skin, pixelwear pieces) that took the connections: swreg.js holds every `img.src` set before DOMContentLoaded, then sets the loading screen's own pictures (A) first and the rest when `pending` is 0 (or after 20 s).
- swreg.js also shows a small grey line under the loading bar: seconds, files loaded, step (code / N pictures left / server), and whether files come from the phone or the internet (to find what is slow on a phone).
- Test (headless, 150 ms latency, 15 Mbps, deploy-like: stamped ?v=, manifest): before ~65 s to the server step (code alone ~45 s); now first start ~11-21 s, second start 5 s with 2 requests (index.html + manifest). Not run in the Android WebView (no emulator here).

### Giant Ring c (Dec 6 2026)
- Skateboard (hand tool) / any ride + Giant Ring: the giant is drawn (rides.js `rideOf` gives null while giantOn; skaterides.js's held-board wrapper steps aside). Walking: the arms stay down (no swing). /troll (and /facejoke) faces show on the giant (jokeFace). /dance: both arms go round (c._dance u / dir), the /nice smile; jump.js turns him left / right and no longer cuts a giant in two with its squat passes.
- Sitting on a chair / couch: owner's giant-sit.aseprite (art-source/character/giant/; same canvas, 'short' = shorts and legs instead of the air) -> giant_cut.py also writes assets/character/<skin>/giant_sit.png; `giantSeat` puts canvas row GIANT.sitRow (39.5, the bottom of the shorts) on the seat line (SEATS), facing as the seat turns him; a bed: the normal sleeper.
- Skateboard held, normal character: PLACING a block keeps the carrying pose (owner: "dapat yung normal lang na idle niya"); only breaking spins the arm with the board.
- Owner asked for the chair / couch pictures to edit: sent wooden_chair.png (his own, assets/items/) and the couch's four pictures as the game paints them (furniture.js couchPic: single, left end, middle, right end, facing right). If he sends edited couch PNGs, couchPic should use them (like chairPic uses wooden_chair.png).
- (Dec 6 2026, owner's video) the giant showed bits of clothes past the neck (suits in the Hat slot like the Banana Suit, beards, a mouth drip): giant.js `neckClip` cuts everything of the normal head (drawBehind of the head things, the dressed head, faces, drawWorn) at the neck line (GIANT.neck, lifted). A held tool on the giant: only a SAMPLE picture was sent (tool in the front fist at canvas ~(26, 40), turning with the arm); not in the game yet.
- (Dec 6 2026, more) giant head order: the dressed head (outfitBody WITHOUT the hat) -> faces -> [cut at the neck] eyes / mask / mouth / beard (drawWorn) -> hair (not with a hideHair hat) -> the hat WHOLE, not cut: a pixel hat / suit's pixels come from `giantHatLayer` (outfitBody with the hat minus without, cached), so the Banana Suit shows its whole shape over the giant; hat and hair always over the eyes. Held tool: drawn in the front ('right_sleeve') fist under the arm picture (gripped), turning with the arm (GIANT.fist / grip / toolSize; `giantTool`, toolSprite).
- (Dec 6 2026, later) held tool: drawn OVER the front arm, turned GIANT.toolTurn (+0.3 rad, clockwise: about 2 o'clock), then only the fingers round the grip (a circle of GIANT.fingers canvas px) drawn again over the handle, so the whole tool shows and the handle passes through the hand. Jumping: the jump face is asked with PXW_CHAR_NOW = the head-only view, so pixelwear.js no longer puts the worn shirt's collar on it. /dance: no spinning, the arms take turns going up a little (GIANT.chacha) and down, like a cha-cha.
- (Dec 6 2026) owner: no weapon on the giant after all ("wag mo na lagyan ng weapon"): drawGiant no longer passes a tool to giantArm (the code for it stays unused).

### Old default look flashing + giant weapon effects (Dec 6 2026)
- Owner: the old default body (white sando, shorts) still showed sometimes after login. pixelwear.js `PXW_BARE_PICS` / `pxwBareReady(skin)`: skinwait.js draws a character with its stand-in skin until that skin's bare pictures are in (a stand-in only if its own are in, else porcelain); a `loadAssets` wrapper makes the loading screen wait (pending / boot) for the bare pictures of SKIN_KEEP + your last skin; swreg.js releases assets/wear/bare_* with the loading screen's own pictures (not held till later).
- swreg.js loading line: no "from phone / internet" part any more (owner).
- Giant Ring: no weapon effects. giant.js `giantNoTool` (run by skinwait.js, the outermost drawCharacter wrapper) empties c.hand / equipped.hand for a giant's whole draw and puts them back; `giantLateHooks` (called at the end of skinwait.js, after every tool's own wrapper): toolSparkles skipped for a giant's hits (fxWho, null = you), stepToolFx runs with giants' hands (hand / equipped.hand / r.hand / r.equipped.hand) emptied, noctShoot (Nocturn beams) and autumnHops (Autumn Scythe hops) skipped for giants. Breaking power is unchanged (the real hand is kept for actions).

### Rare world names stopped working (Dec 8 2026)
- Owner: "hindi na gumana yung sa world letters". The index.html sent in the zips since Dec 4 (Ivory Wings, giant, swreg, defer) came from a copy that lacked two script tags: js/world/worldprice.js (rare world names cost gold, Dec 1 m) and js/wear/wingsize.js (smaller wings, Dec 1 f), so both were off on the live game. Put back: worldprice.js right after online/economy.js, wingsize.js right after wear/backfit.js. wingsize skips the Ivory Wings too (`WING_FIT.skip` /^(tiny_|ivory_wings)/: the owner sized them while wingsize was off). Every js file not in index.html is now one the notes say was removed (hairstyles, afro, wear_hats, wear_pixel_hats, weapons, chatbar, baby, diaper, floaties, oldman, pirate, topless, vampire_face, fire_eyes; keepalive-worker is a Worker, online-config is the template).
- (Dec 8 2026, owner: "kahit yung mga recent na na search at wala pang lock dapat may price" / "kapag nabili na ... kahit mawala yung lock ok lang") a rare-name world that EXISTS but has no World Lock and whose name nobody bought must be bought too. schema.sql: world_name_info returns `locked` (worlds.owner not null); buy_world_name refuses only a world that has an owner (was: any existing world). worldprice.js wnpCheck: bought -> go in (forever, lock or not); exists and (locked or taken by someone else) -> go in; else ask to buy. Offline: locked = store().worlds[name].owner. An older server without `locked`: existing worlds stay free. RE-RUN schema.sql.
- (Dec 8 2026) a bought world name goes with its world: trigger `balbtopia_world_name_owner` (after insert / update of owner on worlds, `on_world_owner_name`) makes the world's new owner (World Lock placed, World Transfer, rename) the name's buyer in world_name_buys. Names nobody bought are untouched. RE-RUN schema.sql.
- (Dec 8 2026, owner: "basta nabili na yung world or nabayaran, kahit kailan hindi na siya magkakaroon ng value, mawala man yung lock or iba na ang owner") a name in world_name_buys (paid once, by anyone) is free for everyone forever: world_name_ok = GM or price 0 or bought by anyone; buy_world_name returns paid 0 for a bought name (no error); worldprice.js wnpCheck: bought or taken -> go in. Still priced: a rare name nobody ever paid for, new or an existing world without a lock. RE-RUN schema.sql.

### Cloud Ring back on the Hover Skateboard; planting smoke; Fall Machine night (Dec 8 2026)
- Owner: "kapag nag lalagay ng seeds sa tile ibang smoke yung nalabas dapat isame na lang din sa pag break". farming.js
  `plant`: `breakPuffs(x, y)` (the break smoke) instead of the old grey `smoke(x, y, 4, 0.6)`. (Splice / uproot keep smoke.)
- Owner: "maglagay ka ng cloud ring tapos yung smoke ng break ... umiikot fade sa mismong paa, dapat natatakpan yung paa;
  yung ride niya is yung hover skateboard tapos may cloud na smoke na nasa paa niya". The Cloud Ring was removed with the
  Cloud Ride (Nov 23). Now: gone.js keeps only 'ride_cloud'; wrist.js cloud_ring `ride: 'ride_flying_skateboard'`,
  `cloudFeet: true`, new desc. NEW js/wear/cloudring.js (right after skaterides.js in index.html) wraps drawSkateRider:
  ring on + nothing in the Ride slot + on the board -> `CLOUDRING.n` 7 break-smoke puffs (IMG.break_puff) circling the
  soles on a flat ellipse (rx 9, ry 2.2 world px, `spin` 2.6 rad/s), each turning round its middle, fading in / out and
  coming back at a new place; far half behind the rider, near half over the feet and the board. The old Cloud Ring trail
  (rides.js cloudPuffs, puffs left every 26 px when moving) is kept, its own 5 feet puffs are not drawn.
  schema.sql: cloud_ring / cloud_ring_seed out of the delete list, item_info cloud_ring 'legendary' (RE-RUN schema.sql).
  Shop: back (wrist.js `shop: true`, 100,000). Preview sent to the owner first.
- Owner: "yung sa autumn weather machine dapat nag gagabi rin". daynight.js: `dnCycleWx` + 'fall'; drawBg puts the night
  veil over the Fall Machine's backdrop too (`dnVeil`, 0.62); warm sunrise / sunset light x0.5 like Rain / Snow.
  Tested offline (DN_TEST_T 0.3 / 0.62 / 0.8). GAME_BUILD '2026-12-08 a'.

### Tiny / Water / Coin / Twin Rings (Dec 8 2026 b)
- Owner: "ring na kasing laki lang ng half tile yung character ... yung water sa bucket water na circle nakapalibot sa
  character, nalipad rin gaya sa ride ... coin na umiikot sa character, marami, nag fafade parang cloud, iba ibang
  direksyon ... twin ring na may kamuka sa tabi niya, gagayahin kung ano ginagawa niya at itsura niya".
- Two files: js/wear/morerings.js (after cloudring.js: the hidden ride `ride_water_orb`, kind 'waterorb', noShop, speed
  1.45, flap; its drawCharacter + rideRiseOf wrappers; inside skinwait like the other rides) and js/wear/ringfx.js
  (after skinwait.js = the OUTERMOST drawCharacter wrapper: MORE_RINGS registration with wristIcon icons, the coins,
  the Tiny Ring, the twin). (`ringOf` is salbabida.js's name: ringfx uses `rfxRing`.)
  - Tiny Ring `tiny_ring` (75,000, Epic): drawn TINY.h = TS/2 world px tall, scaled round the middle of the feet; the
    name tag is drawn at normal size (`tinyTag` maps its point back). Picture only: the hitbox is unchanged.
  - Water Ring `water_ring` (100,000, Legendary): ring.ride = 'ride_water_orb' (unless the Ride slot is used). WATERORB:
    hover 7 + bob 1.6, ball radius 25 world px with a wobbling edge, painted per pixel at world size (`waterOrbPic`):
    back layer = the water tile's blue rgba(40,130,220,.38) + rim; front = light tint, crest rim, shine, 2 drifting
    streaks, rising bubbles. Ground shadow. The rider stands (rideStanding), jumps with it.
  - Coin Ring `coin_ring` (90,000, Legendary): COINRING n 16 coins (coinCanvas gold_s / gold_b, spinning like drops),
    each on its own tilted circle (r 18-27, squash 0.25-0.6, either way 2-3.6 rad/s) round his middle, fading in / out
    over 1.1-1.8 s then a new circle; behind (z < 0) drawn before him.
  - Twin Ring `twin_ring` (120,000, Legendary): a copy (Object.assign of c, no name, ring / pet null) drawn TWIN.gap 30
    world px on his back's side, before him; same pose / look / actions. Name tag and bubble stubbed for it.
- schema.sql: shop_prices rows + keep list for cloud_ring (it had none since its delete) and the four; item_info rows
  (ride_water_orb 'none'). RE-RUN schema.sql. GAME_BUILD '2026-12-08 b'. Tested offline (standing, walking).

### Coin Ring fewer coins; the twin follows like a pet (Dec 8 2026 c)
- Owner: "yung sa coins bawasan mo lang" -> ringfx.js COINRING.n 16 -> 8.
- Owner: "yung sa twin dapat sumusunod sa kanya parang pet yung moves niya ... ok na yung iba, yung pag sunod na lang na
  parang pet". ringfx.js `twinStep(c)` (TWIN_FX per character): his path is kept (`keep` 900 ms); the twin goes after
  the spot `gap` 30 world px behind his back as he was `delay` 240 ms ago (height / ground from then, so it jumps after
  him), closing in at `ease` 7 / s, at most `speed` 260 world px / s; walking while it moves (> 18 px/s), facing its way,
  standing it faces his way. A jump of > 220 px (door / respawn) puts it straight back by him. Breaking / placing /
  emotes / held tool are copied at the same moment (unchanged). GAME_BUILD '2026-12-08 c'. Tested offline.

### Water Ball higher + swimming; taller bag drawer (Dec 8 2026 d)
- Owner: "yung sa water taasan mo pa yung pag lipad kasing taas sa mga rides, tapos kung pano siya lumangoy sa tubig
  dapat ganun din siya yung animation niya". morerings.js WATERORB.hover 7 -> 17 (the ball's bottom is ~4.5 world px
  under the soles, so the ball floats ~12 px over the ground like the Hover Skateboard / carpet); a swimPose wrapper
  sets `c._swim` for a Water Ball rider (blockybody.js: upright, arms circling half a turn apart, no jump pose), the
  same as in real water; the name tag is lifted `tagUp` 7 world px over the ball.
- Owner: "yung inventory medyo taasan mo pa yung limit max ng height, dagdag ka pa nga 30px". ui/dock.js `DOCK_MORE` 30:
  DOCK_MAX_H = min(innerHeight x 0.52 + 30, (PC 380 / touch 300) + 30). GAME_BUILD '2026-12-08 d'.

### Balb Coin Ring (Dec 8 2026 e); block corners: list sent first
- Owner: "gawa ka balb coin na effect same sa coin na umiikot sa character". ringfx.js `balb_coin_ring` (Balb Coin
  Ring, Legendary, 150 Balb Coins: `bc`, MORE_RINGS SHOP push takes bc): the Coin Ring's 8 coins, drawn with
  economy.js `balbCoin()` (64 px picture, x1.15 of the coin size). Switching between the two rings starts new coins
  (`S.ring`). schema.sql: shop_prices row (gold 0, bc 150) + keep list + item_info. RE-RUN schema.sql.
  GAME_BUILD '2026-12-08 e'.
- Owner (his picture of a lone grass block with rounded corners, bigger at the bottom): "yung mga block lagyan mo ng
  corner, medyo mas malaki sa ilalim, tyaka water o anoman; i list mo muna". NOT DONE YET: sent block_corner_list.png
  (tools/blk_list.py + blk_sheet.py: every solid, non-platform block drawn alone, opaque ones listed): A = 135 terrain /
  building blocks with a preview (corner 3 px top, 6 px bottom, only where no neighbour), B = 41 machines / special
  (bedrock, crates, jammers, neon, arrows, blowers, pushers, factory, plumbing, gift box, solar panel), C = 36 letters /
  numbers. Waiting for his OK.

### Rounded block corners (Dec 8 2026 f)
- Owner, after block_corner_list.png: "go pero dapat curve parin kapag may katabi na yung mga block". NEW
  js/blocks/blockcorners.js (after blockfit.js): the 136 group-A blocks (CORNER.ids, the list's A; dirt, bricks, the
  colour blocks, gems, crystals, planks, tiles, sand, snow, leaves ...) have EVERY tile's corners cut round, also next
  to other blocks: CORNER.top 3 / CORNER.bot 6 art px of 32. drawTileBlock wrapper (innermost of the softstroke /
  seasonnature / ground wrappers): only when drawing on the block layer (g === BLOCK_LAYERS.g, so not the place
  preview), a cached stamp (`cornerStamp(T)`: the corner pixels as a staircase) is drawn with destination-out on the
  tile; the block shadow follows the layer. Group B (machines / special, bedrock, crates, neon, arrows, blowers, pushers,
  factory, plumbing, gift box, solar panel) and C (letters / numbers) keep square corners.
- Water: gates.js `WATER_ROUND_BOT` 8 (was 5) for the bottom corners of floating water ends; inside a lake the tiles
  stay joined (rounding every water tile would open holes). Lava keeps its own rounded corners (ground.js).
- GAME_BUILD '2026-12-08 f'. Tested offline (lone blocks, a stack, a row on the floor).

### Balb Coin Ring -> Green Cash (Dec 8 2026 g)
- Owner: "yung balb coin na umiikot wag mo na gawing ring, imbis na balb coin kulay green na paper money na lang", then
  (his picture of a pixel green bill) "hindi na ring, gawin mo na icon yung paper ganyan itsura pero i dark mo pa yung
  green". ringfx.js: `balb_coin_ring` replaced by `green_cash` (Green Cash, Legendary, 150 Balb Coins, still worn in
  the Ring slot = where the effect lives): its bag / Shop icon is `cashPic()` (32 x 32 tilted dark green bill drawn in
  code: dark outline, light rim, dark body, lighter oval with a dark mark; `cash: true` skips wristIcon) and the 8
  flying things are that bill (x1.5 of the coin size), spinning like the coins. schema.sql: shop_prices / keep list
  rows renamed, item_info green_cash 'legendary', balb_coin_ring 'none'. RE-RUN schema.sql. GAME_BUILD '2026-12-08 g'.
- (Dec 8 2026 h) Owner: "dapat nag aanimate din, nag straight din yung curve ng pera". ringfx.js `cashPic(f)`: CASH_FRAMES 8
  pictures, the paper's wave amp = 1.1 x cos(f / 8 turn): curved -> straight -> curved the other way -> straight
  (flapping); each flying bill shows frame floor((now + ph x 300) / CASH_MS 90), out of step. The icon is frame 0.
  GAME_BUILD '2026-12-08 h'.
- (Dec 8 2026 i) Owner: "kapag may kadikit siya mag combine yung block, walang separation gaya ng dati ... naka curve kapag
  solo, pero kapag may katabi na block na same mag combine pero naka curve parin yung magkabilang sulok".
  blockcorners.js: a corner is cut only when both tiles beside it (up / down and left / right) are NOT the same block
  number; mask m (1 TL, 2 TR, 4 BR, 8 BL) -> `cornerStamp(T, m)` (cached per size + mask). A row / column / wall of one
  block = one piece with round outer corners; different blocks side by side each keep theirs. GAME_BUILD '2026-12-08 i'.

### Floating drop limit 3000 (Dec 8 2026 j)
- Owner: "ilang floating item ang limit?" (1200) -> chose 3000 in the game, 4000 on the server. config.js MAX_DROPS
  1200 -> 3000 (worlds.js savedDrops still packs past it, never cuts). schema.sql: the save's drop list check
  (<= 4000), keep_unseen_drops `room` 4000, the merge loop's cap 4000 (all were 2000). RE-RUN schema.sql.
  A save is ~70-90 bytes per drop (3000 = ~250 KB); every frame still walks every drop (render / pickup / coins /
  vacuums): if it ever goes past ~5000, skip off-screen drops first. GAME_BUILD '2026-12-08 j'.

### Floating item warning; one login at a time (Dec 8 2026 k)
- Owner: "dapat may warning sa system kung malapit na ma reach yung limit". NEW js/world/droplimit.js (before gone.js):
  every 1.5 s in a world, drops.length >= 90% of MAX_DROPS -> a SYSTEM chat line (chatSys; toast if the chat is
  hidden) "This world is almost full of floating items (n / 3,000)"; >= MAX_DROPS -> "limit reached ... packed into
  piles". Once each; again after going under 85% or in another world. Tested offline (2,750 / 3,050 drops).
- Owner: "kapag nag login ng sabay yung isang account, dapat mag log out yung naunang nag log in". NEW
  js/online/onesession.js (after auth.js): SESS_ID random per page load; signInOnline wrapper -> claim_session; every
  12 s + on visibilitychange -> session_ok; false = a newer login: saveWorld / savePlayer / Net.saveWorld /
  Net.savePlayer become no-ops (no older progress written over the new login), alert, Net.signOutLocal (NEW in net.js:
  sb.auth.signOut({ scope: 'local' }), so the newer login's session isn't revoked), reload. net.js also NEW `N.rpc`.
  schema.sql (end): table play_sessions (id = auth user, sess, at), claim_session(text), session_ok(text) (true when
  no row). Old server without them: nothing happens. RE-RUN schema.sql. Not testable offline (needs two logins).
  GAME_BUILD '2026-12-08 k'.

### Chat, GM pings and inboxes through the own realtime server (Dec 8 2026 l)
- Owner: "realtime sa sariling server lang" -> step A now (B = no Supabase fallback, later). schema.sql: every
  `realtime.send` (send_chat chat:NAME, send_broadcast shouts inbox:UID 'g', lobby_send x2 inbox:UID, gm_ping global)
  is now `public.rt_emit(payload, event, topic, private)`: while the own server checked in during the last 75 s
  (`rt_alive()`) the message goes into NEW table rt_outbox; else realtime.send as before. NEW `rt_pull(secret, after)`
  (after null = only the newest id; then up to 500 newer rows; clears rows older than 2 min). rt_check: recv also for
  chat:%, global, inbox:<own uid> (send false). RE-RUN schema.sql.
- rt-server/server.js: okTopic + chat: / inbox: / global; unknown topics now answer joined ok:false; `pull()` every
  PULL_MS 300 (rt_pull with the secret) -> toTopic as {t:'b'}; check-in every 30 s (was 60). RESTART start.bat.
- net.js: chat:NAME, global and inbox:UID made with RT.channel (were sb.channel). rt.js: `RT_CFG.joinMs` 8 s: a join
  with no answer (older server.js) -> Supabase for that topic.
- Tested: schema.sql on local Postgres 16 (rt_emit alive / not alive, rt_pull, wrong secret, rt_check per topic) and
  server.js with a fake Supabase + 2 ws clients (chat to both, inbox only to its owner, other's inbox refused, a
  player's own send on chat: dropped). rt-server/README.md: Tagalog VPS section (pm2, Caddy / named tunnel, CSP).
  GAME_BUILD '2026-12-08 l'.

### PLANNED for when the owner moves rt-server to a VPS (Dec 8 2026, not done)
- Owner: "mas safe yung ngayon, wag na baguhin; soon kapag nag vps na alisin na yung mga nasa supabase na pang
  realtime". When he says he is on the VPS:
  1. B: no Supabase Realtime fallback (rt.js toSupabase / tryBack / giveUpMs; rt_emit: outbox only, no realtime.send).
  2. Faster sends while RT.mode === 'rt': POS_EVERY 0.25 -> ~0.1, TILES_EVERY 0.25 -> 0.1, SHOT_EVERY 250 -> 100
     (they were slowed only for Supabase's 100 msgs/s Free limit).
  3. If he gets a domain: its wss:// in index.html connect-src; config.json publicUrl, tunnel "".
  4. He can then turn Supabase Realtime off / leave the realtime.messages policies unused.

### Blank Face to the Mask slot; hair over eyewear; drops at the world's ends; own drops not sucked back (Dec 8 2026 m)
- Owner: "yung sa faceless dapat sa mask siya hindi sa eye na slot para nalalagyan din ng shades". pixelwear.js
  PXW_LIST blank_face slot 'face' -> 'mask' (blankFaceOn already checks mask; worlds.js setWorn moves a saved
  face-slot Blank Face into the mask slot, or back to the bag if that is taken); display.js mannBody checks mask too.
- Owner: "yung shades o uri ng shades sa mata dapat mas overlap ang buhok kaysa eyewear". photo_wear.js drawWorn: the
  face (eye) piece is now drawn FIRST, the hair / hood bangs / hat over it (was last since Oct 27 2026); pixelwear.js
  hood / cap / beanie path likewise (face right after the neck / mouth pieces, before the hood and hair).
- Owner: dropping at the very left / right end of the world put the drop past the edge (unseen, unreachable).
  ui.js spawnItemDrop: x clamped to [DROP_EDGE 10, WW*TS - 10]; at the edge the extra drops spread inward.
- Owner: "yung pag drop medyo ilayo mo ng very konti, kapag nag drop ng marami o nakatayo lang na vavaccum niya".
  DROP_AHEAD 26 (was 22); spawnDrop(..., dir): a bag drop's extra drops spread only away from you (|DROP_SPREAD|);
  every bag drop of yours gets local `d.mine`: physics.js doesn't pick it up while touching it, until your body has
  been off it once (not sent / saved). Tested offline: 5 drops standing still stay; at x = 2 facing left -> 10, 17, 17.
  GAME_BUILD '2026-12-08 m'.

### Fishing bar shrinks, Parol night light, even ladder rungs, coins from blocks not trees, aloha shirts under pants (Dec 8 2026 n)
- "sa fishing progress bar dapat lumiliit yung green na bar kapag malapit na makuha": rodknife.js MG.shrink 0.5:
  m.w = MG.green[z] x (1 - 0.5 x progress) every step.
- "light ng parol parang light lang din ng torch nag cocombine": daynight.js DN_LIGHTS.parol ['#ffd860', 3.6] (it had
  only its own additive 'lamp' halo, kept).
- "ladder ... same lang yung size ng space": ladder.js drawNewBlock wrapper: a stacked ladder is drawn from
  `ladderPhasePic(p)` (rows rebuilt so 4-px rungs + 2-px spaces run every 6 px from the stack's top; p = (tiles below
  the top x 32) mod 6). A lone ladder = his picture.
- "mas marami pang gold sa tree kaysa blocks ... ang drop lang ng tree is seeds or blocks, coins sa blocks":
  farming.js: a ripe tree no longer calls treeGold / spawnCoins; breakDrop has a last roll `smallCoinChance(id)` =
  (TREE_GOLD_CHANCE + min(0.5, r/120)) / BLOCK_COIN_SPLIT 2.5 for `smallCoinAmount` (the tree's old handful). Rare+
  coin rolls unchanged. guide.js: the per-1,000-breaks number includes these; tree = 0.
- "aloha shirts teal / red: laging naka overlap yung short kaysa sa tshirt": pixelwear.js PXW_SHIRT_UNDER: with these
  shirts the pants are drawn after the shirt (like PXW_PANTS_OVER). GAME_BUILD '2026-12-08 n'.

### Blades spin once, crown on the mohawk, faster Spike Gate (Dec 8 2026 o)
- "hindi accurate yung pag ikot ng prism blade at silver blade ... parang ang daming ikot": pxswords.js PXS
  silver_blade / prism_blade `noSpin: true` (no PXS_SPIN 2 extra turns: they go round once with the arm).
- "yung crown kapag suot yung rocker mohawk tumataas ... dapat normal parin": hatfit.js HAT_KEEP_ON
  ('golden_crown|rocker_mohawk'): no hairLift for that pair (the crown sits where it does on a bald head).
- "spikegate ... mabilis yung pag sara at pag bukas": blocks64b.js SPIKE_SPEED 8 a second (was 3).
  GAME_BUILD '2026-12-08 o'.

### Void Cleaver: a flying slash; the claw marks face the breaker's way (Dec 8 2026 p)
- Owner sent a new void-cleaver-break-effect.aseprite (2 frames of 50 x 50, layers Layer 1 / shadow 150 / light: a
  purple crescent): "lagay mo kapag nag break lumilipad papuntang tile or block na binabasag niya, tapos yung break
  effect na nasa tile i flip mo kung san siya naka harap". Saved as art-source/items/held/void-cleaver-slash.aseprite;
  NEW art-source/items/vcslash_cut.py (layers composited with their opacity) -> www/assets/items/void_cleaver_slash.png.
- vcbreak.js: `vcsAdd` on every Void Cleaver punch (startPunch wrapper; Net.onPunchFx for others, not 'place'): the
  crescent flies from the hand to the hit tile's middle (VCS: 300 world px/s, 140-320 ms, eased out), its 2 frames
  every 70 ms, turned along its path, mirrored flying left; fades 140 ms at the tile. Drawn in a drawSmoke wrapper.
- The claw marks (drawCrack wrapper) are mirrored when the breaker faces left: VCB_MINE entries keep P.face;
  remotefx.js rCrack entries now carry `face: r.face`. GAME_BUILD '2026-12-08 p'. Tested offline (both ways).
- (Dec 8 2026 q) Owner: "kung san siya naka direct dun yung position ng slash at nung break na tile; kapag nasa taas,
  pababa yung slash, dapat ganun din sa break tile". vcbreak.js `vcbAim(dx, dy, face)` -> { left, ang }: the flying
  slash AND the claw marks are mirrored when the hit goes left and turned by `ang` (round the tile's middle), so up /
  down / diagonal hits turn both alike. VCB_MINE entries keep ax / ay (tile middle minus the body's middle,
  `vcbAimOf`); remotefx.js rCrack entries carry ax / ay too. GAME_BUILD '2026-12-08 q'. Tested offline (left, right,
  up, up-right).
- (Dec 8 2026 r) Owner: void-cleaver-smoke-effect.aseprite (4 little purple puffs, layer 'shadow' at 150): "random na
  position kada break, lalabas galing sa tile papalayo in different direction; gawin mong 6, duplicate mo yung 2".
  Saved as art-source/items/held/void-cleaver-smoke.aseprite; NEW vcsmoke_cut.py (puffs cut by 8-connected pixels
  into 12 x 8 cells, opacity kept) -> www/assets/items/void_cleaver_smoke.png. vcbreak.js `vcmAdd` (vcsAdd wrapper,
  so every Void Cleaver hit, yours and others'): VCM.n 6 = his 4 + 2 random repeats, each from a random spot within
  6 px of the tile's middle, out round the circle (jittered) 12-26 world px, eased out, 380-620 ms, maybe mirrored,
  x1.25, fading over the last 40%. GAME_BUILD '2026-12-08 r'.
- (Dec 8 2026 s) Owner: "kapag nag change ng position naiiba rin yung naunang break position, dapat mag overlap lang;
  wag mo na isama yung 2 na maliit, puro gitna na lang 1-3, nag ooverlap sa naunang break". vcbreak.js drawCrack: each
  hit keeps its OWN mark { t, ax, ay, face } (VCB_MINE entry `marks`, remotefx.js rCrack `marks`, newest
  VCB_MARKS_MAX 8), each turned its own way and playing frames 1-3 only (then staying on 3; frames 4-5 = the two small
  claws, unused; vcbFrame unused), laid over the earlier ones; each mark's neon rim flares on its own hit.
  GAME_BUILD '2026-12-08 s'.
- (Dec 8 2026 t) Owner sent fnx_sound-alien-underworld-sound (16.7 s, several whooshes): "gawin mong sfx pero isang sound
  lang, yung mismong pag bato sakto dun sa tile". Original in art-source/sfx/void_slash-original.mp3; the first whoosh
  2.60-3.35 s cut (fade in 30 ms, out 150 ms, loudnorm -16 LUFS, mono 96k) -> www/assets/sfx/void_slash.mp3: its
  loud part ends ~0.6 s in, about when the flying slash lands. sound.js NAMES + VOL void_slash 0.65; actions.js
  punchSfx: the Void Cleaver -> 'void_slash' (others hear it via net.js at 0.55). GAME_BUILD '2026-12-08 t'.
- (Dec 8 2026 u) Owner: "yung break effect tyaka yung lumilipad na effect, gawin mong 8 dimension na lang". vcbreak.js
  vcbAim snaps the direction to the nearest 45 degrees (8 ways; straight up / down keep the facing side for the
  mirror): the flying slash and every claw mark use it. GAME_BUILD '2026-12-08 u'.
- (Dec 8 2026 v) Owner: "yung sa pag hawak niya ... yung sword naka 9 oclock, yung dulo ng blade gawin mo lang 11 oclock
  kasama yung kamay, parang naka puppet lang yung pag rotate". pxswords.js PXS.void_cleaver `holdTurn: Math.PI / 3`;
  blockyTarget held (not breaking): back arm = PXS_UP + pxsHoldTurn(id), and the sword (drawn at the arm's angle -
  PXS_UP) turns with it round the shoulder: blade tip at 11 o'clock facing right (1 o'clock facing left, mirrored),
  the teal grip / hand beside the body. Breaking unchanged. GAME_BUILD '2026-12-08 v'.
- (Dec 8 2026 w) Owner: "10 lang sobra" -> PXS.void_cleaver holdTurn Math.PI / 6 (blade tip at 10 o'clock).
  GAME_BUILD '2026-12-08 w'.
- (Dec 8 2026 x) Owner: "yan gawin mo rin sa pamalo na tools pero ibahin mo name nun wag pamalo". PXS.pamalo
  `holdTurn: Math.PI / 6` like the Void Cleaver; name 'Timber Club' (by Claude; id stays `pamalo`, its seed is now
  "Timber Club Seed"); data/farming.json note updated. GAME_BUILD '2026-12-08 x'.
- (Dec 8 2026 y) Owner: "yung sa dark scythe kapag nag break may slash na lumalabas, yung sa void cleaver gawin mong
  ganun yung position ng effects niya; yung sa break i random mo na lang yung pagka slash ... sa ibat ibang dimension
  pero random". vcbreak.js: the flying slash leaves from scySlash's spot (body middle + face x 8, a third of the way
  down) and grows from VCS.from 0.3 to full size on the way (eased out). Each hit's claw mark gets `vcbRandMark()`
  (rnd = one of the 8 ways, flip = mirrored, at random; remotefx.js too, each client its own roll); drawCrack turns
  a mark by its rnd (ax / ay only for old entries). The slash itself still points the way it flies (8 ways).
  GAME_BUILD '2026-12-08 y'.
- (Dec 8 2026 z) Owner: "yung slash effect mali parin, i rotate mo ayon sa position: sa up dapat pa up yung pa curve,
  top right -> top right, pa left -> pa left". His crescent's round side points ~31 deg up from right in the picture
  (measured from its tips / middle): vcbreak.js VCS.artAng -0.54, the flying slash is turned by A.ang - artAng, so
  its round side points exactly the way it flies (8 ways; left mirrored). Checked with 8 frozen slashes round him.

### Torch / Campfire put out: the break smoke + a douse sound (Dec 8 2026 z)
- Owner: "yung smoke ng bonfire at torch iba yung smoke, gawin mo same sa pag break, tapos lagyan mo ng sfx kapag
  pinapatay". liven.js liveState (Torch) and blocks64d.js (Campfire): put out -> breakPuffs (was smoke()) + NEW
  `liveDouseSfx(x, y)` = Sfx 'douse' (quieter with distance, none past 14 tiles). NEW art-source/sfx/douse_make.py
  (made in code: a band-passed noise "pssshh" ~0.6 s + a soft low puff) -> www/assets/sfx/douse.mp3; sound.js NAMES +
  VOL douse 0.7. The off Campfire's occasional grey wisp is unchanged. GAME_BUILD '2026-12-08 z'.
- (Dec 8 2026 z2) Owner on the douse sound: "pangit, dapat wind". douse_make.py remade: a short gust of wind (narrow
  band-pass noise rising ~500 -> 1100 Hz then falling, a lower soft layer, swell 0.18 s, gone by ~0.75 s, slight
  flutter); same file name www/assets/sfx/douse.mp3 (no code change). GAME_BUILD '2026-12-08 z2'.
- (Dec 8 2026 z3) Owner sent hasin2004-switch-on-and-off (4.2 s, two clicks): "eto na lang, pero yung una lang".
  Original in art-source/sfx/douse-original.mp3; the first click 1.32-1.52 s (fade in 3 ms / out 60 ms, loudnorm -16)
  -> www/assets/sfx/douse.mp3 (the put-out sound of the Torch / Campfire; the made wind is gone, douse_make.py marked
  NOT USED). GAME_BUILD '2026-12-08 z3'.

### Twin Ring: the twin dances, and its hits have effects (Dec 8 2026 z4)
- Owner: "yung sa twin ring yung dance hindi ginagawa nung twin, tapos yung pag break goods naman pero walang
  effects". ringfx.js: your twin copy also gets `dance: P.dance, danceT: P.danceT` (jump.js reads your dance from P,
  anyone else's from the drawn object). NEW: every hit of a Twin Ring wearer is played again from the twin through
  Net.onPunchFx (yours: startPunch wrapper; others': Net.onPunchFx wrapper) with `twinFxOf(c)` (the twin's spot from
  TWIN_FX) and payload `twin: true` (never sent): tool sparks, Laser Gun beam, Void Cleaver slash + smoke, blade
  light... remotefx.js: a twin payload skips rfxCanHit and the crack / break smoke part. GAME_BUILD '2026-12-08 z4'.
- (Dec 8 2026 z5) Owner: "kapag naka wear yung black car or red hindi lumalabas yung void cleaver at timber club". Seated
  (cars and other sitting rides use rest.js drawResting; chairs too) the back sleeve was only drawn for /dance and
  /omg, and the back-hand weapons (pxswords.js `back`) are drawn by it: rest.js `backHeld` -> the back sleeve is drawn
  whenever one is held (punching: true while hitting). And "i 10 oclock mo rin yung obsidian cleaver": PXS
  obsidian_cleaver holdTurn Math.PI / 6. GAME_BUILD '2026-12-08 z5'.
- (Dec 8 2026 z6) Owner sent laser.mp3 + scythe.mp3: "yung scythe = yung mga scythe na kapag nag break may laser; yung
  laser = laser eye at laser gun". Originals: art-source/sfx/laser-original.mp3 (new; the old one renamed
  laser-old-original.mp3) and scythe_laser-original.mp3. Cut (leading silence off, short fades, loudnorm -16) ->
  www/assets/sfx/laser.mp3 (replaced: Laser Eyes / Visor punches, the Laser Gun in asteroids.js / remotefx.js) and NEW
  www/assets/sfx/scythe_laser.mp3 (sound.js NAMES + VOL 0.6). actions.js punchSfx: SFX_LASER_TOOLS (Autumn, Nocturn,
  Furious Scythe) -> 'scythe_laser'; net.js plays it for others too. GAME_BUILD '2026-12-08 z6'.
- (Dec 8 2026 z7) Owner: "yung sa laser visor, kapag naka wear hindi gagana yung laser niya kapag may hawak na weapon,
  pero kapag wala yan yung gagana; tapos sa laser gun wala pa yung laser na sfx". The Laser Visor rule now: see the
  CURRENT RULE in the 2026-11-28 g notes. actions.js punchSfx: the Laser Gun -> 'laser' (it had the break sound).
  Tested: laser gun 'laser', autumn scythe 'scythe_laser', visor + Silver Blade 'slash', visor bare 'laser'.
  GAME_BUILD '2026-12-08 z7'.
- (Dec 8 2026 z8) Owner: "sa claude.md alisin mo na yung luma na method para sa laser visor". The Dec 2 notes on the
  visor working over any hand item were taken out; visorfx.js's old header and its unused visorBare went too.

### Laser Visor reach (Dec 9 2026 a)
- Owner: "pag suot yung laser visor kahit anung weapon or wala man, magiging 4 tile yung range ng pag click or break or
  put niya, pati yung bow". wear.js NEW VISOR_REACH 3 (= 4 tiles counting your own, the Hunter's Bow's reach; normally
  REACH 2) and `myReach()` (the visor on: max(REACH, VISOR_REACH), any hand item or none). actions.js inReach,
  handfx.js clampAim (water guns keep max(5, ...)) and bow.js's inReach use myReach(). Tested: bare 2, visor 3 (fist,
  Silver Blade), bow 3 with or without the visor. GAME_BUILD '2026-12-09 a'.
- (Dec 9 2026 b) Owner: "yung warrior glaive at red fist kapag suot yung visor, visor parin ang nagana": both are drawn as
  a bare fist (their drawCharacter wrappers set c.hand = 'fist'), so drawLaser / the laser pose saw no weapon. They
  now also set `c._asFist` (= their id) for the call; visorfx.js drawLaser and pxpowers.js blockyTarget treat it as a
  weapon held (no beam, no laser pose). (Their sound / break already used the real `hand`.)
- Owner: "yung sa boomerang kapag nag break nawawala sa kamay, tapos lilitaw kapag nawala na or nakalagpak na sa tile".
  autumnstick.js: stickThrow notes `who` ('me' / remote id); THROWN.wooden_boomerang.gone; a blockyTool wrapper draws
  no boomerang in the hand while one its holder threw is still flying (`stickOut`); back once it has faded at the tile.
- Owner (screenshot of him and his Twin Ring twin with Red Balloons): "igaya mo yung character na original sa twin
  kapag nag hawak ng balloon": balloon.js draws your / others' swinging balloon and string AFTER the character (over
  it, from this frame's hand) like the twin's still one, not behind. GAME_BUILD '2026-12-09 b'.
- (Dec 9 2026 c) Owner: "autumn stick din pala gaya mo sa boomerang": THROWN.autumn_stick.gone = true (autumnstick.js),
  so the Autumn Stick is also not in the hand while its throw is flying. Owner: "i usog mo bandang right yung tali sa
  kamay, dun mismo sa iba kulay na balat (dark brown)": balloon.js BAL_KNOT [2, 0] sprite px from BLOCKY_HAND (in the
  sleeve's frame, so it follows the facing) ties the string on the hand's darker skin pixel. GAME_BUILD '2026-12-09 c'.
- (Dec 9 2026 d) Owner: "yung sa pag sayaw niya yung tools or weapon na naka equip dapat hawak niya parin yung tools pero
  naka puppet lang ulit": NEW js/player/dancehold.js (in index.html right before main.js: the outermost blockyTarget /
  blockySleeves wrapper). While /dance with a tool or weapon held (not punching / placing), the holding arm takes its
  normal standing hold pose (prev called with c._dance off, not walking, on the ground): the back arm for PXS `back`
  weapons (Void / Obsidian Cleaver, Timber Club: held up with holdTurn, drawn again while dancing), the front arm for the
  rest (tools, sticks, guns, the balloon). It moves with the dancing body like a puppet; only the free arm goes round.
  GAME_BUILD '2026-12-09 d'.
- (Dec 9 2026 e) Owner: "yung box na white na kapag hover sa tile dapat lalabas lang yun kapag may block sa hand niya":
  render.js's cursor square (the rounded white / red box on the tile under the mouse) is drawn only while the hand holds
  a block item (ITEMS[hand].kind === 'block'); fist, tools, weapons, seeds etc. show none. The see-through place preview
  stays as it was. GAME_BUILD '2026-12-09 e'.
- (Dec 9 2026 f) Owner (effects.zip: folders 2 / 4 / 5 / 6 = pink / green / blue / red fire, 30 frames of 16 x 16):
  "umiikot sa harap pa likod parang pera pero tag isa lang na fire, yung 5 - 6 magkasama at 3 - 4 (no folder 3: 2 + 4),
  paikot pa cylinder na naka bend ng konti, yung loob ng folder yung animation, kapag suot parang wing nag double jump".
  NEW js/wear/fireorbit.js (index.html right after ringfx.js): Back-slot wearables `blaze_orbit` (Blaze Orbit: blue +
  red) and `spirit_orbit` (Spirit Orbit: pink + green), Legendary, `shop: false`, `airJump: true` (physics.js: one more
  air jump), names by Claude. One fire of each colour circles his middle half a turn apart (FORB: r 24, squash 0.28,
  tilt -0.22 rad mirrored with his facing, 2.6 rad/s), behind him on the far side and in front on the near side (outer
  drawCharacter wrapper, like the Green Cash), each playing its 30 frames (45 ms), mirrored by the way it goes across.
  Art: assets/items/fire_orbit_<colour>.png strips + <id>_icon.png by art-source/wear/fire_orbit_cut.py.
  schema.sql: item_info blaze_orbit / spirit_orbit legendary (no shop_prices row; give them by hand like the Gold Wing).
- Owner (a new 32 x 32 chair picture): "palit mo to sa wooden chair": assets/items/wooden_chair.png replaced (old one
  kept at art-source/wooden_chair-old.png). furniture.js chairPic: CHAIR_SOFTEN false (the new art has no dark
  outline, so no ssSoften). rest.js SEATS.wooden_chair 9 -> 10 (its seat is 2 px lower). GAME_BUILD '2026-12-09 f'.
- (Dec 9 2026 g) Owner: "lakihan ng konti yung mga fire tapos nag glow and off glow and off": fireorbit.js FORB.size
  14 -> 19; each fire has a soft round light in its colour (FORB_GLOW, 'lighter', radius FORB.glowR x its size) that
  fades on and off (sin, half of each FORB.glowMs off; the two fires a little out of step). GAME_BUILD '2026-12-09 g'.
- (Dec 9 2026 h) Owner: bigsword-3.aseprite (layers 'back', 'bandage' 12 frames, 'sword') + bigsword-2.aseprite (the same
  sword held, used as the reference only, no item of its own): "idle mag animate 1-7 stuck sa 7, kapag mag break 8-12,
  tapos position na hawak ang sword, iikot ikot parang void cleaver; effects niya yung sa void cleaver pero ayon sa
  kulay; after 3 sec na di nag break babalik ... back at bandage 1-7". NEW item `bound_blade` (Bound Blade, Legendary,
  Shop 75,000; name / price by Claude) in pxswords.js PXS (back, holdTurn pi/6, at [-14.83, -12.5]) + NEW
  js/items/boundblade.js (index.html after vcbreak.js): per character (key name / id / spot) a state: put away = the
  sword on the back (held_bound_blade_back.png) + bandage (held_bound_blade_band.png, his 12 frames), frames 1-7 then
  stays on 7; a new swing while put away plays 8-12 (500 ms) on the back, then it is drawn: held up like the Void
  Cleaver; 3 s (BOUND.holdMs) after the last swing it is put away again (1-7).
  pxswords.js: `pxsUp(c, id)` (held up now) / `pxsStowed(c, id)` (a `back` sword with `stowed(c)` true) replace the
  plain `PXS[id].back` checks there and in dancehold.js, pxpowers.js, rest.js (seated: also drawn when put away) and
  display.js (mannequin: put away on its back via `stowArt`).
  vcbreak.js: all its effects (claw marks + neon, no smoke, flying slash, smoke bits, the sword's neon rim) are per
  sword in VCB_TOOLS (void_cleaver, bound_blade), pictures assets/items/<pre>_break / _slash / _smoke.png; the Bound
  Blade's made by art-source/items/bound_fx_recolor.py (the Void Cleaver's laid on its colours #323c39 / #608f8f /
  #e2e2e2). actions.js punchSfx: bound_blade = 'void_slash' too. Art: art-source/items/bandsword_cut.py.
  schema.sql: shop_prices bound_blade 75,000 (+ the keep list), item_info legendary. GAME_BUILD '2026-12-09 h'.
- (Dec 9 2026 i) Owner: "yung bigsword 2 wala sa inventory yung mahaba": NEW `shadow_longsword` (Shadow Longsword, Epic,
  Shop 40,000; name / price by Claude) in pxswords.js: bigsword-2's 'sword' (held_shadow_longsword.png by
  bandsword_cut.py), held up at 10 o'clock like the Obsidian Cleaver. schema.sql: shop_prices (+ keep list), item_info.
  Owner: "hindi muna mag break kapag click, tyaka mag break kapag tapos ng 8-12 na animation, tyaka lang lalabas yung
  effects at sword": boundblade.js wraps act / startPunch: while the Bound Blade is put away, act()'s punch (its
  startPunch) is stopped (thrown BOUND_STOP, caught by the act wrapper): the click only starts the bandage coming off
  (8-12); clicks during it do nothing; once drawn, clicks break with the effects. The 3 s count starts when drawn.
  boundKey: you (P / the drawn copies of you, pxIsMe) = 'me'. GAME_BUILD '2026-12-09 i'.
- (Dec 10 2026 a) Owner (paper_bag / _1.._7, pumpkin_head, ninja_set .aseprite): "add mo nga ito sa wearables lahat, kung
  meron duplicate wag mo na sama". paper_bag.aseprite == paper_bag_1.aseprite (same bytes): one item. Copied to
  art-source/wear/pixel/hat/paper-bag(-2..-7).aseprite, hat/pumpkin-head.aseprite, set/ninja.aseprite; cut by
  pixelwear_cut.py (ITEMS; names / prices by Claude). pixelwear.js PXW_LIST: hats (hideHair, PXW_TOP 30) paper_bag,
  smiling_ / sad_ / shocked_ / puzzled_ / blank_ / evil_paper_bag (Shop 1,200-2,500), pumpkin_head (Rare 6,000;
  HAT_OPEN inside + PXW_CAP_HAIR: the hair only in its face opening). Ninja: his file has NO 'shape' layer: its bare body
  is on the layer named 'shoes' (pixelwear_cut.py align: used as the body; the tabi = that layer's non-skin pixels on
  the feet rows). Pieces ninja_mask (hat, a hood with the eye slit), ninja_robe (shirt: robe + its sleeve layers, per
  skin), ninja_pants, ninja_tabi, ninja_scarf (Neck, its tail flying back) - noShop, sold as the Ninja Set
  (costumesets.js set_ninja, SET_GOLD 20,000). schema.sql: shop_prices rows + keep list, item_info. GAME_BUILD
  '2026-12-10 a'.
- (Dec 10 2026 b) Owner: "yung sa ninja kung pano yung pagkakalagay ng layer dapat ganun din sa game": in his file the
  pants layer is under the robe and fills the waist row the robe leaves open; the cut put bare skin there (the "sando
  shows, shirt doesn't" fill), drawn over the pants as a pink band. pixelwear_cut.py: for the ninja robe that fill is
  left out where his pants are (ninja_robe re-cut). Now as his file: mask over all, robe over the pants, the scarf's
  tail behind. GAME_BUILD '2026-12-10 b'.
- (Dec 10 2026 c) Owner: updated ninja_set.aseprite twice ("inupdate ko ulit mali yung sa slippers"): it now has 'shape'
  and 'slippers' layers: pixelwear_cut.py FEET ninjashoes = 'slippers' (the 'shoes'-as-body fallback is kept only for
  his first file); the five ninja pieces re-cut.
  Owner: invisible.aseprite (only mouth / nose / eyes / eyebrows): "add mo rin yung invisible pero nakakapag break parin
  at hawak yung tools pero walang kamay at katawan paa ... same parin ang pag hawak or pati yung pag wearable ng gamit
  like damit, wings, rides". NEW `invisible_body` (Invisible Body, Mask slot, Epic, Shop 30,000; name / price by Claude)
  in pixelwear.js PXW_LIST + NEW js/wear/invisible.js (index.html right before dancehold.js: the outermost outfitBody /
  blockySleeve / blockyImg wrapper). Art: art-source/wear/invisible_cut.py -> assets/wear/invisible_body/face.png (his
  face layers on the body frame: the face mask) + icon.png. Worn: outfitBody's result keeps only what the clothes
  changed (vs the bare frame) and the frame's own face pixels, minus the skin's skin colours (no bare_chest / bare_legs
  patches: pxwBareFor []); the bare sleeves are not drawn (a pixel shirt's sleeve is, without its hand); face pictures
  over the head (angry / emote / jump / talk / swim: blockyImg, angryFace, jokeFace, blockyAirFace, registered in
  INVIS_OVER and swapped in g.drawImage while an invisible character is drawn) keep only the face and non-body colours.
  Tools, wings, hats, rides, effects are drawn as usual. Not tested yet: sitting / rides / the Mannequin.
  schema.sql: shop_prices invisible_body (+ keep list), item_info epic. GAME_BUILD '2026-12-10 c'.
- (Dec 10 2026 d) Owner: "sa invisible gawin mong ring sa inventory, tapos kapag nag jujump same mo dapat na invisible,
  tapos may mga bug sa expression: naiwan yung mouth o ibang mouth (default mouth) kapag nag wow, dance at nice".
  invisible.js: the item is now `invisible_ring` (Invisible Ring, Ring slot, Epic, Shop 80,000, a clear glass ring icon
  by wristIcon; made in invisible.js, no longer in pixelwear.js; worn = equipped.ring). schema.sql renamed
  (shop_prices + keep list + item_info).
  Why jumping / emotes showed the body: the character is drawn on shadow.js's own canvas (g swapped), so the drawImage
  hook is now on CanvasRenderingContext2D.prototype (INVIS_DRAW = the original), active only while an invisible
  character is drawn (INVIS_SKIN). The invisible body's draw WAITS (INVIS_PEND) and a face picture drawn right after it
  at the same place / size (emote, /dance smile, angry, jump face) is merged into it: the body under the face picture is
  cleared, then the face picture without its skin goes on (so the default mouth no longer shows through). The bodies
  cut from it (emotes.js emoArmPose, megagun.js twoHandArm) count too; emoThumb (the /nice thumb, skin fills) is not
  drawn. Face pictures lose: light skin everywhere; outside the face also what equals the bare standing frame there and
  the body's non-skin colours (ear outlines); their own darker lines (big /omg eyes, its "o" mouth) stay.
  GAME_BUILD '2026-12-10 d'.
- (Dec 10 2026 e) Owner: "yung sa green cash gawin mo ngang sa aura siya pabilang, pati yung fire na umiikot na dalawa dun
  mo sila pabilang sa aura": ringfx.js Green Cash -> slot 'aura' (WEAR_BY_ID / ITEMS changed after MORE_RINGS; its
  bills drawn by its own outer drawCharacter wrapper at the end of ringfx.js, `cashOn(c)` = aura green_cash and no
  Coin Ring; the Coin Ring's state key is ring|aura). fireorbit.js Blaze / Spirit Orbit -> slot 'aura' (FORB_SETS read
  from equipped.aura); physics.js: an Aura item's `airJump` gives the extra jump too. Old saves: a 2 s check moves
  green_cash from equipped.ring / an orbit from equipped.back into the Aura slot (if free; else just taken off).
  Owner: "yung sa splash war alisin mo na yung blue at red na paramihan para manalo, gawin mo na lang na sa kills na
  lang, lagay mo kill at death sa tab sa status": rvb.js: no tile is paintable any more (rvbPaintable false: no
  painting by you, others' 'pt' or the AI); rvbTally = each team's total KILLS (RVB_KILLS) -> the HUD score and the
  red / blue sent to spw_report (the server still picks the higher one: no schema change) and the RvB-pack result.
  RVB_DEATHS (each splashed player, counted in rvbKill, cleared with the kills); the kill list (tap the clock) shows K
  and D per player. Texts (help, console, pack, event news) say kills instead of tiles. GAME_BUILD '2026-12-10 e'.
- (Dec 12 2026 a) Owner (street_steel_platform / _combine / Box .aseprite): "add mo nga to sa game, yung sa street platform,
  kapag may katabi mag combine din, kapag meron sa baba lilitaw yung combine" + "kapag nagkaroon pa sa baba same lang din
  sa combine, 3 na platform pababa and so on". NEW js/blocks/streetplat.js (index.html after hangspikes.js; NEXT FREE
  BLOCK 521): Street Platform (block 519, `street_platform`, plat like the Wooden Platform, Uncommon, Steel Beam +
  Sidewalk, 240 s; Wooden Platform + Steel Block is already the Steel Beam) and Wooden Box (block 520, `wooden_box`,
  solid, Common, Wood Block + Cardboard Box, 150 s). Pictures by art-source/tiles/streetplat_cut.py (his files copied
  there): street_platform.png / street_platform_legs.png = 4 x 32 px (lone, joined left, right, both: the plank's end
  columns filled from 10 columns in, the dots repeat every 5); the legs one = his _combine rows 0-7 then his rung + gap
  rows 8-13 every 6 rows down to the tile's bottom (his combine has 29 px between planks, a tile is 32), used when a
  Street Platform is right under it, so any stack (2, 3, ... down) is one scaffold. box.png his crate. farming.json
  trees + splices; schema.sql item_info rows (RE-RUN). GAME_BUILD '2026-12-12 a'.
- (Dec 12 2026 b) Owner: "kapag may kapareho dun sa slots na blocks or seeds hindi yung highlight ang nababawasan, yung
  katabi; dapat kung ano naka highlight yun ang mabawasan kapag nag lapag" + "yung sa punch at wrench, kapag naka
  highlight sa ibang slot tapos click sa punch dapat hindi muna magpapalit sa wrench, kapag click pa ng isa tyaka mag
  wrench". player.js takeItem: the held item comes off the HIGHLIGHTED slot's stack (`hb === hbSel`) first, then any
  hotbar stack, then the bag. ui.js selectHand: tapping a slot holding the same item as your hand but not the
  highlighted one picks that slot (only the highlighted slot itself puts it away). hbToggle (the punch / wrench button
  and key 1): the wrench only when the punch itself is already picked (hand = bare hand, hbSel 0 / -1); from another
  slot the first tap picks the punch. GAME_BUILD '2026-12-12 b'.
- (Dec 12 2026 c) Owner (door-gate.aseprite): "add mo yung function niya parang iron bar ... wooden gate ba or ikaw bahala,
  common or uncommon": streetplat.js Wooden Gate (block 521, `wooden_gate`, SOLID like the Iron Bars, Common, Door +
  Wooden Box, 180 s; his 32 x 32 picture assets/tiles/wooden_gate.png, art-source/tiles/door-gate.aseprite). NEXT FREE
  BLOCK 522. farming.json + schema.sql item_info (RE-RUN).
  Owner: "add ka ng punch icon sa tabi ng jump sa mobile, pag punch 1 tile lang abot kung san naka harap": NEW
  js/ui/punchbtn.js (index.html after ui.js): touch screens get a round button with the fist icon (fistSprite, the
  skin's) left of Jump in .pad.r. Pressed: punches the tile right beside you on the side you face, at your middle's row
  (ptr set there, act() with the hand = bareHand() for that call, then the picked hotbar item is back); held = again
  every punch rate (heldTool(bareHand).rate or 0.24 s), waiting out hitGap after the last punch. GAME_BUILD '2026-12-12 c'.
- (Dec 12 2026 d) Owner: "yung wooden gate walang function, dapat meron gaya nung iron bar: kapag nag wrench may lalabas,
  pag click may option na open to all". streetplat.js: BLOCK wooden_gate `gate: true`, so it is a gates.js gate like the
  Iron Bars / Portcullis: shut (solid) for players without access, slides up by itself for the owner / players with
  access (its own drawNewBlock branch: his picture slid up by gateAmount, clipped at the tile, as drawGate), the wrench
  opens the gate window with "Open to all" (vari GATE_OPEN, saved with the tile). Portcullis sound when it opens. Desc
  updated. GAME_BUILD '2026-12-12 d'.
- (Dec 13 2026 a) Owner: "yung sa pag break yung smoke na lumalabas alisin mo na yung opacity": render.js drawSmoke: the
  break puffs (img puffs, actions.js breakPuffs) drawn at globalAlpha 1 (no fade). "yung sa pag equip ng mga dragon,
  kapag nag break ibang smoke parin": pets.js drawBreaths: a dragon's fireball landing makes breakPuffs (was the old
  round smoke()). "yung sa coins ... yung malaking gold hindi na nagiging gold bar, after ng gold bar gawin mo maliit na
  dark coin, big dark coin, dark bar": coins.js COIN_UP gold_b -> bar -> dark_s -> dark_b -> dark_bar (the last);
  config.js COIN_KINDS + Dark Bar 390,625 / Big Dark Coin 78,125 / Small Dark Coin 15,625; render.js METAL.dark (deep
  purple-black), COIN_LOOK has bar / dark_s / dark_b / dark_bar (`isBarK`: [metal, 0, 'bar'], drawBar(x, metal)), a
  single bar drop lies still (coins spin), coinParts: only the biggest kind is unlimited, every other one max 4.
  actions.js spawnCoins: a Gold Bar's worth and up falls as one pile. GAME_BUILD '2026-12-13 a'.
- (Dec 13 2026 b) Owner: "kapag naglalaro yung music or sound effect parang nasisira, check mo, di ko sure kung sa lag".
  sound.js: ONE master limiter (DynamicsCompressor, threshold -6 dB, knee 0, ratio 20) between everything and the
  speakers: AudioNode.prototype.connect is wrapped once so any `connect(ctx.destination)` of the game's audio (music.js,
  titlescreen.js, drums, machines, ...) goes to it (the voice chat has its own context: untouched). The AudioContext
  is made with latencyHint 'balanced' (a bigger buffer: no gaps when the game lags). Sfx.play: at most SFX_MAX 12
  one-shot sounds at once (counted with onended; the rest skipped). music.js stepMusic: a world Piano's song is put on
  the audio clock up to PIANO_AHEAD 200 ms ahead (playPiano(n, vol, at)), so a slow frame no longer delays its notes;
  worldPlay.n = the last step scheduled. titlescreen.js tmusRoom: the world music's echo 1.8 s -> 0.9 s (lighter for
  the phone's audio). GAME_BUILD '2026-12-13 b'.
- (Dec 13 2026 c) Owner sent a new giant.aseprite "para wala ng butas": the 'katawan' layer now fills the old hole
  where the head goes (the game still draws the normal head on top). Re-ran art-source/character/giant/giant_cut.py:
  only giant_body_0..5.png changed for every skin (the arms and the shoulder points are the same). GAME_BUILD '2026-12-13 c'.
- (Dec 13 2026 d) Owner: "yung giant nakukuha niya yung hindi niya tile na naka floating ... yung tile lang kung san siya
  nakatayo, original size ng character". physics.js stepFx: with the Giant Ring on, EVERY drop (not only coins) needs
  inDropTile(d, P) (the normal 11 x 29 box in the drop's tile), so nothing is pulled from the tile above. Tested: a drop
  in the tile above stays for the giant, is taken without the ring.
- Owner: "lumilitaw parin yung sando at short na blue kapag nagsusuot ng ibang suot, lalo na bagong bukas / login".
  Cause: a WORN pixel shirt / pants whose picture was still loading: outfitBody's "still loading" branch only painted
  the bare body for EMPTY slots, so the baked sando / shorts showed. Now it paints the bare body of each slot whose worn
  piece is still loading, then the worn pieces already in. Tested with the aloha shirt + board shorts blocked: bare body.
- Owner re-sent giant.aseprite (the body filled in all 6 frames); giant_cut.py re-run. GAME_BUILD '2026-12-13 d'.
- (Dec 13 2026 e) Owner: "warrior abs hindi ginagaya yung kulay ng skin, same dapat ng six-pack abs". Its abs were drawn
  in his own skin shades (not the default body's exact colours), so pixelwear_cut.py's is_skin missed them and they
  stayed peach on every skin. pixelwear_cut.py: part 'armor' -> every pose / sleeve mask also takes skin_mask (warm
  r > g > b pixels). Re-cut `pixelwear_cut.py . warrior_abs`: idle_* / sit_* per skin now follow the skin tone.
- Giant: going up both arms rise in FRONT (GIANT.up [2.5, 2.5]; the back arm was -2.5, behind the head).
- Swim Floats (salbabida.js): worn in the PANTS slot now (owner: "gawin mong short na lang na wewear"); the Float slot
  is gone (setWorn moves an old save's float into pants by the item's slot, or back to the bag). ringOf reads
  eq.pants (eq.float for older builds); an outfitBody wrapper draws the body as if the pants slot were empty (bare legs)
  under the ring. Floating on water unchanged. No schema change (item rows have no slot).
- Sent the owner art-source/wear/pixel/set/warrior.aseprite. GAME_BUILD '2026-12-13 e'.
- (Dec 13 2026 f) Owner's new warrior.aseprite (art-source/wear/pixel/set/): re-cut `pixelwear_cut.py . warrior_abs`
  only (the other warrior pieces were not re-cut). Giant jump arms lower: GIANT.up [2.1, 2.1] (owner: "10 oclock lang",
  4 hours past hanging down; mirrored = 2 o'clock facing right). GAME_BUILD '2026-12-13 f'.
- (Dec 13 2026 g) Owner: "dont put the hands at the back, just only in front of the giant". The sign was wrong: in
  giant.js a NEGATIVE angle is forward (GIANT.place -1.3). GIANT.up [-2.1, -2.1]: both arms up in front (10 o'clock
  facing left, 2 o'clock facing right). Checked both ways in a screenshot. GAME_BUILD '2026-12-13 g'.
- (Dec 13 2026 h) Giant jump arms a little lower (owner: "baba mo pa konti"): GIANT.up [-1.8, -1.8]. GAME_BUILD '2026-12-13 h'.
- (Dec 13 2026 i) Owner: "add ka ng iba pang blocks with seeds, i-base mo sa itsura at sa pag combine, 32x32, wag mo
  lagyan ng stroke, i-dark mo lang ng konti, mga 20 blocks" + "wala dapat magkaparehas kung may existing na". NEW
  js/blocks/moreblocks.js (index.html after streetplat.js): MB_LIST, blocks 522-541 (NEXT FREE BLOCK: 542), all solid,
  art 'deco' drawn from ONE sheet assets/tiles/more_blocks.png (20 x 32 px, MB_LIST order) made by
  art-source/tiles/moreblocks_make.py (flat, rim = the block's colour x ~0.84, no outline). Seeds, SEED_COLOR, TREE_TIME
  (Common 150 / Uncommon 300 / Rare 360 s), SEED_CHANCE 0.3, SPLICE (a console error if a recipe is already taken):
  Jade Bricks = Jade Block + Bricks (U); Coral Bricks = Coral Block + Bricks (U); Rose Gold Block = Golden Block + Rose
  Quartz (R); Grape Block = Purple Block + Blueberry (U); Magma Crystal = Magma Block + Crystal Block (R); Kiwi Block =
  Green Block + Brown Block (C); Pumpkin Block = Orange Block + Hay Bale (U); Sakura Tiles = Sakura Leaves + Ceramic Tile
  (U); Denim Block = Blue Block + Wool Block (C); Copper Tiles = Copper Block + Ceramic Tile (R); Honey Bricks =
  Honeycomb + Bricks (U); Obsidian Bricks = Obsidian Block + Stone Wall (R); Amethyst Tiles = Amethyst Block + Ceramic
  Tile (R); Mint Choco Block = Chocolate Block + Leaf Block (U); Strawberry Block = Candy Block + Cherry (U); Marshmallow
  Block = Cloud Block + Candy Block (U); Lemon Block = Yellow Block + Orange (C); Blue Bricks = Blue Block + Bricks (C);
  Desert Tiles = Sandstone + Ceramic Tile (C); Purple Bricks = Purple Block + Bricks (C). A first draft's Lava Bricks,
  Frosted Glass, Bamboo Planks, Clay Block, Moss Block were dropped (too close to Evil Bricks, Frost Block, Bamboo Block,
  Terracotta, Grass). farming.json trees + splices; schema.sql item_info rows (RE-RUN schema.sql). GAME_BUILD '2026-12-13 i'.
- (Dec 13 2026 j) Owner: "yung mga pang malakasan na blocks go". NEW js/blocks/epicblocks.js (index.html after
  moreblocks.js): EB_LIST, blocks 542-553 (NEXT FREE BLOCK: 554), Epic / Legendary, ANIMATED: assets/tiles/epic_blocks.png
  = a 32 px column per block, a row per frame (4), frame = floor(now / EB_MS 160) % 4 (all in step); icons = frame 0.
  art-source/tiles/epicblocks_make.py (numpy; rim darker, no outline). Epic: 720 s, 6 hits; Legendary: 1200 s, 8 hits.
  Diamond Block = Crystal Block + Golden Block (E); Dragon Scale Block = Ruby Block + Magma Block (L); Phoenix Block =
  Rose Gold Block + Magma Crystal (L); Aurora Block = Galaxy Block + Ice (E); Void Block = Obsidian Bricks + Galaxy Block
  (L; a white-cyan rift in black, NOT a purple spiral: the Galaxy Block is one); Crown Jewel Block = Gold Bricks + Ruby
  Block (E); Molten Gold Block = Golden Block + Magma Block (E); Thunder Block = Cloud Block + Circuit Block (E);
  Celestial Marble = Marble Block + Gold Bricks (E); Prism Block = Crystal Cluster + Rainbow Block (L); Moonstone Block
  = Pearl Block + Moon Rock (E); Sunstone Block = Topaz Block + Glow Block (E). The Diamond Block is white (the Rainbow
  Shift Block is a cyan gem). NOTE: a splice must be in data/farming.json too (farming.js rebuilds SPLICE from it: the
  JS SPLICE line alone is lost). farming.json trees + splices; schema.sql item_info (RE-RUN). GAME_BUILD '2026-12-13 j'.
- (Dec 13 2026 k) Owner on the strong blocks: "luh pangit, wag na pala ... ekis muna". REMOVED: js/blocks/epicblocks.js,
  assets/tiles/epic_blocks.png, its index.html tag, farming.json trees / splices and schema.sql rows (they were never
  live). The generator is kept in art-source/tiles/unused/epicblocks_make.py. NEXT FREE BLOCK is 542 again.
  moreblocks.js (the 20) stays. GAME_BUILD '2026-12-13 k'.
- (Dec 13 2026 l) Owner's own stone (he asked for the stone as .aseprite: none existed, stone.png is made by
  ground_shapes.py, so Claude wrote stone.aseprite from it with art-source/ase_write.py, a minimal 1-frame RGBA
  writer; he redrew it): art-source/tiles/stone.aseprite (32 x 32, indexed) -> www/assets/tiles/stone.png = his picture
  x 16 frames (ground.js uses every frame the same). DON'T re-run ground_shapes.py's stone part: it would put the old
  boulder back. GAME_BUILD '2026-12-13 l'.
- (Dec 13 2026 m) Owner: "yung sa dance ganun parin, hindi naikot yung may hawak na weapon or tool na hand" (this was
  the "taas baba lang yung weapon" of build e). dancehold.js no longer keeps the holding arm in its hold pose: its
  blockyTarget wrapper is gone, so both arms go round (blockybody.js dance spin) with the tool turning in the hand;
  the back weapons (cleavers, club) are still drawn in the spinning back hand (its blockySleeves wrapper). Checked
  with the Diamond Pickaxe (front) and the Void Cleaver (back). GAME_BUILD '2026-12-13 m'.
- (Dec 13 2026 n) Owner: "baguhin mo na yung lobby, gawin mo na lang na parang loading page sa landing page: search bar
  para sa world, listing ng worlds na may mga player, world mo, tapos searches at recent world". NEW js/ui/lobbypage.js
  (index.html right before main.js): whenever you are in the LOBBY (after log in, GO HOME ...) a full-screen page in the
  loading screen's look covers the game (#lobbyPage, body.lobbypage hides hotbar / bag / pads / chat; the top-right and
  left buttons and pop-ups stay above it): logo, SEARCH bar (letters / numbers, Enter or GO = goWorld; typing shows
  SEARCH RESULTS: "go to NAME" with New world / its price, then known worlds containing it + the server's saved worlds
  starting with it, Net.searchWorlds), then ACTIVE WORLDS (Net.worldCountsNow = rpc world_counts, most players first,
  green count), MY WORLDS (myLockedWorlds, gold bricks), SEARCHES (localStorage 'lpSearches', last 6 gone to from the bar
  or its results), RECENT (worldgrid.js wgRecent). Refreshes every 10 s. The LOBBY world still exists under it (every
  "send home" still works); the GM gets "Open LOBBY world" (until he leaves it). net.js: N.searchWorlds,
  N.worldCountsNow (no schema change: worlds table select + world_counts already exist).
- Owner (Guide sorted by GOLD screenshot): "yung drop gold pataas ng gold veins, bawasan mo, 17k up to 23k". NEW
  js/gameplay/goldcap.js (before main.js): a block whose coins per 1,000 breaks were above GC_FROM 17k is squeezed into
  17k-23k (17k..45k -> 17k..23k, order kept; Super Bounce 44.2k -> ~22.8k); below 17k unchanged (Gold Vein 14.1k). It
  scales each goldDropAmount / smallCoinAmount of that block (random rounding, exact average); the Guide shows it.
- Owner: "sa punches sa pag break ng mga blocks pinaka mataas na yung 8". wear.js HITS_MAX 8, blockBaseHits(b) =
  min(8, hits + rarityHits) used by hitsNeeded, remotefx rfxNeed, the item info (ui.js) and the Guide; tools / pets
  still take punches off; Infinity unchanged.
- Owner: "yung chest wag mo gawing legendary, ibahin mo yung recipe". Chest (storage_chest) = Wood Block + Grey Block
  (rarity 14, Uncommon; was Wooden Crate + Steel Block = 137, Legendary): config.js SPLICE, blocks64c.js row,
  farming.json. GAME_BUILD '2026-12-13 n'.
- (Dec 13 2026 o) Owner on the landing page: "dapat menu lang makikita ... alisin yung nasa top left at iba pa sa top
  right ... yung mga buttons dun lang makikita sa game pagkapasok ng worlds" + "yung open lobby world alisin" + "delete
  na sa game yung lobby na world, pero pwedeng pasukan parin, gaya ng ibang world, normal na lang, may price base sa
  letter" + (screenshot of the profile card) "pati ito alisin".
  - lobbypage.js: on the page only #burger (Menu) shows: #hudLeft, .pcard, #gHandle display:none; every other .topr
    child visibility:hidden. The GM's "Open LOBBY world" link + lpGmPeek removed.
  - lobby.js: LOBBY_WORLD = 'HOME~' (internal, can't be typed or saved: names are A-Z 0-9), the hub everyone lands in,
    always the player's own private room (the GM's too: ownLobby no isGM; worlds.js saveWorld / enterWorldNow /
    buildMyLobby without the GM branches; buildGmLobby unused; listWorlds pins nothing; the loading box says HOME).
    "LOBBY" is an ordinary world: worldprice.js WNP_FREE and rename.js NO_MOVE without it (5 letters = 50,000).
  - schema.sql: send_chat / drop_world_key / rename (move) / create_beach_world / world_name_price no longer treat
    'LOBBY' specially; NEW public.schema_once (k) + a DO block that deletes the GM's old LOBBY world ONCE (worlds +
    world_bans / world_kicks / world_moves; world_keys cascade), marked 'delete_lobby_world' so re-running never
    deletes a LOBBY made later. RE-RUN schema.sql.
- Owner: "loading parin kapag papasok sa world yung loading ng landing page, progress bar bago yung text, pero sa pag
  pasok ng world walang progress bar, text sa baba sa landing page lang". index.html #boot: the bar (#bootBar) now
  ABOVE #bootTxt (style.css margin 10px 0 0). #wload (entering a world): the boot screen's look (gradient, .bglow
  lights, bobbing logo .wlogo), .wloadbox (spinner / LOADING / name) hidden: no bar, no text.
- Owner (screenshot "0s · 9 files · code"): swreg.js #bootDiag now says "Loading files (N)" / "Loading pictures (N
  left)" / "Connecting to the server".
- Owner: "sa fishing, kapag nag bato ng lubid, dapat i-lubog mo sa tubig, wag sa ibabaw". fish.js fishPosOf: in the
  water the bait sinks FISH_SINK 13 px under the surface (eased in over FISH_SINK_MS 500), a bite pulls it deeper;
  drawn at alpha 0.6 (under water); the rings and the "!" stay at the surface. (fish.js is CRLF.)
- Owner: "yung pinaka dulo or maraming recipes, yun dapat pa-rare to legendary": checked, already so (rarityOf =
  sum of the parents' rarity): splice depth 0-3 Common/Uncommon, 4-7 Rare, 8+ Epic/Legendary, 10+ all Epic/Legendary.
  No change. GAME_BUILD '2026-12-13 o'.
- (Dec 13 2026 p) Owner's menu mock-up: "ipasok mo na yung mismong isang container na menus sa loob ng malaking container
  kung san yung profile, tapos alisin mo lang yung leafs sa bottom left at right". NEW js/ui/menudesign.js (before
  main.js, after goldcap.js): looks only. #menu.win is one wider window (padding-right for the tabs); #menu .tabs is
  a column INSIDE it on the right (absolute, own dark inset panel), each tab with a pixel SVG icon (MD_ICON; Spawn /
  Leave by id, blue like the rest), the open tab lit with a yellow pointer; the title gets the tab's icon (crown for
  Profile) on a dark banner; X a square blue button. Profile: the canvas wrapped in .mdstand (glow + ring stand +
  twinkles), stats dl in a box with icons, Skin / Subscriber labels with icons. The mock-up's corner leaves left out.
  Smaller rules for phones on their side / narrow portrait. GAME_BUILD '2026-12-13 p'.
- (Dec 13 2026 q) Menu: the X at the window's top-right corner (absolute top/right 10px), the tab column moved down under it (top 58px; phones 40px), tab buttons 5 px from the column's sides (padding 8px 5px). GAME_BUILD '2026-12-13 q'.
- (Dec 13 2026 r) Menu: Leave / Spawn hidden on the landing page (body.lobbypage), only in a world. Profile box like the owner's mock-up: .mdstand 150 x 178, bright radial middle, cyan glowing edge; the character canvas bottom-aligned (object-position 50% 100%) with its feet on a round stand (.mdring top with a cyan rim + .mdbase side). GAME_BUILD '2026-12-13 r'.
- (Dec 13 2026 s) Owner (after a list of the blocks with "+" sparkles): "alisin mo yun sa lahat". blocks64.js spark()
  is a no-op now (every blocks64*.js picture that drew 4-point sparkles: Crystal / Ruby / Emerald / Amethyst Block,
  Crystal Cluster, Candy Cane, ABC Toy Block, Gold Bricks, Golden Trophy, Treasure Chest, Baby Rattle, Baby Stroller,
  Snow, Starry Night, Telescope, Galaxy, Gold Coin Pile, Frost); gameblocks.js gbGem: no sparkles (Lucky Color
  Block); asteroids.js: the Glowing crystals no longer throw rising "+" sparkles; wear.js toolSparkles skips while
  `tsHit` (set round the block / background hit calls in actions.js and remotefx.js; scythe flames / leaves come from
  their own wrapper, still there); the coins' join sparkles removed (render.js, coins.js). The fancy pickaxes' idle
  sparkles while held are kept. GAME_BUILD '2026-12-13 s'.
- (Dec 13 2026 t) Owner (screenshot: a held pickaxe and a green crystal still with "+"): "meron pa sa pickaxes, tyaka
  sa ibang crystals". wear.js toolSparkles: the base never throws "+" sparkles now (held pickaxes / swords / guns idle
  too; scythe flames / Autumn leaves are wrappers, kept). moon.js paintCrystal: its two "+" sparkles gone (every Moon
  crystal: item, tile, glowing ones). mooncrystals.js: the Crystal Blocks' two twinkles gone (the light band stays).
  bounce.js Portal: the "+" sparkles round the rim gone. render.js lockSprite: the diamond locks' sparkle gone.
  GAME_BUILD '2026-12-13 t'.
- (Dec 13 2026 u) Owner: "i-fit mo yung tabs / menus sa mobile, masyadong malaki, yung world din at buttons ... yung own
  world wag mo na lagay sa world search, recommended at recent visit lang, limit lang, kada pasok / labas nag-rarandom
  ... fit sa mobile, ayoko may scroll bar" + "liitan mo lang yung character sa profile".
  - menudesign.js: the Profile packed small for phones on their side (stand 92 x 110, small fonts / swatches / badge
    buttons): fits with no scrolling (checked 844 x 390: body scrollHeight = clientHeight). The character in the stand
    is 64% x 66% of the box (left 18%), bottom on the stand, on every screen.
  - lobbypage.js: lists RECOMMENDED WORLDS (LP_PICK 4 worlds with players, a NEW random pick each time the page comes
    up: lpPickRec, re-picked if one empties) and RECENT VISITS (last 4); MY WORLDS / SEARCHES no longer shown; search
    results at most 8. A fixed 4-across grid (2 on screens <= 480 px wide), #lobbyPage never scrolls, smaller logo /
    bar / cards on short screens. GAME_BUILD '2026-12-13 u'.
- (Dec 13 2026 v) Owner's brush.aseprite: "add mo na tools brush, kapag equip may option sa info, may colors na ganto
  (a colour square + rainbow bar), draggable yung circle ... kapag click sa tile nagiging ganun yung kulay niya, may
  animation kapag naglalakad" + "i-gaya mo sa pag hawak ng shadow longsword". NEW Paint Brush (`paint_brush`, Rare,
  Shop 15,000; name / price by Claude):
  - art-source/items/brush_cut.py -> held_paint_brush.png ('brush', 3 frames) + held_paint_brush_paint.png ('paint',
    one grey, recoloured in the game); pxswords.js PXS.paint_brush (back, holdTurn like the Shadow Longsword,
    `walkAnim`: frames only while walking, `paint`: drawn over in brsColorOf(c)); pxsDraw got an optional `c`.
  - NEW js/items/paintbrush.js (after boundblade.js): its prefix is brs / BRS_ (pb* and paintMap were taken: punchbtn.js
    / elsewhere). Tap it in the bag / worn hand cell -> PAINT BRUSH pop-up: saturation-brightness square + hue bar with
    draggable circles (pointer capture), preview, hex, 6 recent colours, "Remove paint"; brsColor / brsRecent in the
    player save. Holding it, act() on a block you may edit (in reach; not locks / doors / unbreakable) paints it:
    tilePaint (tile -> [block number, 0xRRGGBB]); drawn on the block layer (drawTileBlock wrapper: the tile's pixels
    greyed ('saturation' grey) x the colour ('multiply'), cut to its shape). Paint goes if the block there changes.
    Saved with the world (worldData `pt`: [[i, t, c]]; applyWorld / genWorld reset), sent live (net.js
    N.sendPaint -> build event 'paint' {i, t, c, id}; N.onPaint; others' brushes show the colour they last painted).
  - schema.sql: shop_prices ('paint_brush', 15000) + keep list, item_info rare. RE-RUN. GAME_BUILD '2026-12-13 v'.
- (Dec 13 2026 w) Owner: "di nag-aanimate from frame 1 to 3, tapos ibahin mo yung sfx, dapat pang brush". pxsDraw got a
  `walk` flag (blockySleeves passes s.walking: the character copy's own `walking` wasn't set, so it stayed on frame
  1). paintbrush.js brsSwish(): a soft bristle swish made with Web Audio (softened noise through a band-pass sweeping
  down, ~0.2 s, a little different each time; no sound file) instead of 'pickup'. GAME_BUILD '2026-12-13 w'.
- (Dec 13 2026 x) Owner: "gawa ka ng paint container na may color, yun na lang gawin paint pang brush, parang sa rod
  ... pipili ng paint" + "kapag pindot sa tile, yung brush pinapahid niya sa tile" + "lagyan mo ng smoke". paintbrush.js:
  the HSV picker is GONE; BRS_PAINTS = 10 paint cans (red / orange / yellow / green / blue / purple / pink / white /
  black / brown `_paint`, kind 'paint', code-drawn can icons brsCanPic), Shop TOOLS packs of 10 for 300 gold. The
  PAINT BRUSH pop-up = the rod's bait pop-up style: pick a can (count shown, none = greyed) or Remove (free). Each
  painted block takes ONE can (takeItem); no can picked / none left = a toast. brsPaint in the player save; the
  brush's paint shows the picked can's colour (grey with none). Painting: the back arm turns the bristles at the tile
  and wipes (blockyTarget wrapper while c.place: back = direction to the tile - BRS_K 0.15 (measured) + a 9 Hz
  +-0.22 rad wipe) and breakPuffs on the tile (others' paints too). schema.sql: shop_prices rows ('<c>_paint', 10,
  300, false) + keep list, item_info common. RE-RUN. GAME_BUILD '2026-12-13 x'.
- (Dec 13 2026 y) Owner: "may times ang bilis mawala yung pag-brush sa tile" + "kapag naglalakad hindi parin
  nag-aanimate yung brush" + "yung muka niya ... yung pag nag-jump, ganun itsura kapag nag-brush". paintbrush.js: your
  wipe has its own timer (brsWipeAt, BRS_WIPE_MS 520; the place pose stopped as soon as you moved), others' still use
  their place pose; while wiping drawTalk draws the jump face (blockyAirFace(skin, 'up')). The walking frames were
  checked in the game (pxsDraw gets walk = true, the 3 frames of the brush and its paint change while walking):
  no change needed there; told the owner to check his build is 'x'+ (Settings shows it). GAME_BUILD '2026-12-13 y'.
- (Dec 13 2026 z) Owner: "nawawala kapag nag-spam ako, dapat kapag click-click continues lang, titigil kapag hindi na nag-click". paintbrush.js act: every click on a paintable block in reach restarts the wipe timer (brsWipeAt) BEFORE the already-this-colour check (that click turns him to the tile, uses / sends nothing), so clicking keeps the wipe going and it stops BRS_WIPE_MS after the last click. GAME_BUILD '2026-12-13 z'.
- (Dec 13 2026 z2) Owner on PC: the brush's top still doesn't animate (only the code's walk bob). Checked in the test game: pxsDraw's frame cycles 0-1-2 while walking (the bristles / paint rise 2 -> 1 -> 0 px in his frames, handle unchanged). Added a fallback: also animated while you actually move sideways (|P.vx| > 8), for paths that draw you with walking off (rides). Asked him for his build number / whether on a ride. GAME_BUILD '2026-12-13 z2'.
- (Dec 13 2026 z3) Owner: "dagdag ka pa ng ibang kulay ng paint". paintbrush.js BRS_PAINTS + 10: aqua, sky_blue, lime, dark_green, maroon, navy, gray, gold, beige, magenta (_paint; 20 in all), pop-up cans a little smaller (5 across). schema.sql: their shop_prices rows (10 for 300) + keep list + item_info common. RE-RUN. GAME_BUILD '2026-12-13 z3'.
- (Dec 13 2026 z4) Owner: "naka-fit na ba sa android, liitan mo, yung list ng paint lagyan mo ng scroll, 3 column lang". PAINT BRUSH pop-up: the cans 3 across, max-height min(210px, 38vh), scrolls; short screens (<= 520 px high): the brush row hidden, compact one-line cans (can, name, count), max-height min(150px, 42vh). GAME_BUILD '2026-12-13 z4'.
- (Dec 14 2026 a) Owner: "sobrang lag na kapag naglagay ng paint sa block, sa mobile lalo kapag marami". paintbrush.js:
  a painted tile was re-coloured EVERY frame (copied back off the block layer + 3 blends). Now its coloured picture is
  made once into a small canvas (prev drawn with g / BLOCK_LAYERS.g swapped to it, so corners / soft strokes match,
  then brsTint) and kept in BRS_TILE (key: block, vari, size, colour, the 8 neighbours' blocks; max 1500, then
  cleared); each frame only drawImage. An animated block holds still while painted. Measured (headless, 945 painted
  tiles): before 19 fps, after = the same as with no paint at all. GAME_BUILD '2026-12-14 a'.

## Paint cans art + Glue + paint recipes + Paint Set (Dec 14 2026, build '2026-12-14 b')
- Paint can icons = owner's blue-paint.ase recoloured per colour by art-source/items/paint_cans_cut.py → assets/items/paint_cans.png (20 × 32px, BRS_PAINTS order); brsCanPic slices it. Same script draws assets/items/glue.png.
- New item `glue` (Common). Stove recipes (paintbrush.js brsCook, toggleStore wrapper like dyes.js): Water Bucket + Sugar Cane → 2 Glue; Glue + colour block (BRS_PAINT_FROM) → 5 paint cans.
- Shop SET `set_paint` "Paint Set" 22,000 gold: Paint Brush + 20 of every paint (itemSet). schema.sql: shop_prices row + keep list, item_info glue common.
- Same build: brush with no paint picked or Remove Paint on = bare brush (brsCur() null → no paint layer; other players' brush bare until they paint, bare again when they remove). Holding the brush, a click on a door / main door / tree / player / bg with no block / unpaintable block falls through to the normal act() (like the rods), so doors open and bgs break.

## New brush + glue art from the owner (Dec 14 2026, build '2026-12-14 c')
- art-source/items/held/brush.aseprite replaced with the owner's new one (same size 65x15, same `at`); re-cut with brush_cut.py → held_paint_brush.png / _paint.png (the handle now moves between the 3 walk frames).
- art-source/items/glue.aseprite (owner's) → www/assets/items/glue.png; paint_cans_cut.py now flattens that file instead of drawing the glue.

## No more spinning swings (Dec 14 2026, build '2026-12-14 d')
- Owner: "wag mo na paikutin… 3pm → 5pm, 9am → 7pm". Breaking no longer turns the arm a full circle. blockybody.js blockySwing(u): from hanging, lift behind (9 o'clock facing right), hit over the head down in front to 5 o'clock (7 facing left; BLOCKY_SWING.end = 11π/6), then rewind over the head and down behind to hanging. Never goes under.
- blockyChop(u) for arms held up (big back swords / Void Cleaver, pxswords.js pxsCleaverHit): up → 5 o'clock → up.
- pxsSpin is now 0 (no sword turning round the hand). The skateboard (skbSpin while breaking) and the giant (giantSpin) use blockySwing too. Swimming / dance still use blockySpin.

## Silver / Prism Blade swing, smoke, 8-way slash (Dec 14 2026, build '2026-12-14 e')
- silverfx.js blockyTarget wrapper: a punch with them = blade straight up (front arm π, the blade runs along the arm) → chops round the front to straight down (2π) by SVB_SWING.hit 0.45 → back up. Not blockySwing.
- Break smoke is back with them (the breakPuffs no-smoke wrapper removed).
- The slash points from the player to the tile, snapped to 8 ways with vcbreak.js vcbAim (svbAdd(…, c) stores face + ang; drawn scale(face) then rotate(ang)). Remote players: Net.onPunchFx passes r.

## Dance with worn hand items + slower-looking chop (Dec 14 2026, build '2026-12-14 f')
- Bug: Red Fist / Silver / Prism Blade (also Flashlight, Skateboard, Glaive) WORN in the Hand slot didn't /dance. Their drawCharacter wrappers draw with a copy `{...equipped, hand:null}`, so handfx.js isMeDrawn() said "not me" and jump.js read c.dance (undefined). isMeDrawn now also accepts a copy of `equipped` that differs only in hand / pet (isMyEqCopy). Checked: all 38 tools/weapons dance, held and worn. Silver/Prism idle while dancing stays the scabbard-on-back look (swordpose.js, unchanged).
- Owner: the other weapons looked too fast vs the Void Cleaver. The front-arm break is now blockyChop (up → 5 o'clock → up, like the Cleaver) instead of blockySwing, with `fast: true` (blockyAngles eases at BLOCKY_FAST 55/s, so the first punch from a hanging arm doesn't jump). Skateboard + giant use blockyChop too. Silver/Prism keep their own 12→6 chop (fast:false). blockySwing is no longer used.

## DUNGEON world: removed (Dec 14 2026, build '2026-12-14 h')
- Built in build g, owner didn't like it ("pangit, gawa na lang ako") and wants it out of the update: world/dungeon.js, its script tag and the schema.sql DUNGEON entries are gone. The map script stays only as art-source/worlds/dungeon_map.py (unused, not shipped).

## Autumn Scythe hops on backgrounds + brush paints backgrounds (Dec 14 2026, build '2026-12-14 i')
- Owner: "yung scythe sa bg, dapat 4 tile kaso isa lang". autumnbeam.js: a swing that cracks/breaks a background (no block on it) now hops over up to 3 more touching tiles of that same background (lay 'bg' in autumnOk / autumnChain / autumnHops / the queue; others' swings drawn the same). actions.js: the bg punch moved out of act() into hitBgAt(x, y, i) (same behaviour), used by the hops.
- Owner: "yung brush hindi napapaint yung bg, dapat na-paint din". paintbrush.js: clicking a background with no block on it paints it (one can, Remove Paint clears it). bgPaint Map (tile -> [wall, colour]), saved as world `pb`, live via Net.sendPaint with t = -(wall number) (old builds ignore it). Drawn by wrapping bgImage(v, i): a tinted copy cached in BRS_BG (key wall:size:colour). Paint on a background shows only while that same wall is there.
- Sent the owner window.aseprite (32x32, the Window background's picture from texCanvas('window')).

## No backgrounds in bedrock (Dec 14 2026, build '2026-12-14 j')
- Owner: "sa bedrock nakakapaglagay ng bg, nababawasan, dapat hindi nalalagyan". actions.js act(): placing a background on a tile whose block can't be broken (bedrock, hits Infinity) or in the closed bedrock floor (floorClosed) is refused with a toast; the item isn't used.

## Plain colour backgrounds, Cloud Platform colours, orbits lose the air jump (Dec 14 2026, build '2026-12-14 k')
- Owner: "dagdag ka pa ng bg na color palette, yung normal (white, blue, red, pink, violet, aqua…), yung kulay ng color blocks, delete mo yung may kaparehas na color". backgrounds2.js PLAIN_COLORS: backgrounds 95-114 (NEXT FREE BG: 115), flat, `plain_<colour>_bg` "<Colour> Plain Background", Uncommon, 300 s: White, Red, Orange, Yellow, Green, Blue, Violet, Brown, Aqua, Pink, Magenta, Lime, Dark Green, Dark Brown, Dark Red, Dark Yellow, Dark Aqua, Dark Blue, Dark Orange, Dark Violet (colour block colours). Not made (a plain wall that colour exists): Black (Charcoal), Grey (Ash Gray), Dark Grey (Dark Gray). Recipes: colour block + matching colour Wallpaper (dark ones: dark block + wallpaper); Pink = Rose + White Wallpaper (Red Block + White Wallpaper is Pastel Pink); Magenta = Purple Block + Red Wallpaper; Lime = Green Block + Yellow Wallpaper. farming.json trees + splices; schema.sql item_info (RE-RUN).
- Cloud Platform (blocks64h.js PLAT_PAINT.cloud_platform) now in the Cloud Block's palette (#8f9ad6…#ffffff, outline #8f9ad6), seed/fx colours too.
- Blaze Orbit / Spirit Orbit (fireorbit.js, Aura slot): no more airJump (owner: "1 jump lang, kasi sa aura siya"); descs drop the jump line.
- (build '2026-12-14 l') Owner: the Cloud Platform was still bluer than the Cloud Block. Its shades are now the block's lighter ones (#a9b6e8, #c8d2f6, #e8eeff, #f6f8ff, #fff; outline #a9b6e8): measured average colour block (221,226,247) vs platform (218,225,248).
- (build '2026-12-14 m') Owner: "mali, baliktad: yung cloud block yung gagayahin ng platform". Build l copied the OLD B64_PIC.cloud_block (lilac); the Cloud Block is really drawn by joinblocks.js cloudPic (CLOUD_PUFF #d2e2ec…#fff, CLOUD_OL #9fb8c6). The Cloud Platform now uses those (seed/fx too). Measured: block (239,244,248) vs platform (228,237,243).

## Arrow to the bottom middle (Dec 15 2026, build '2026-12-15 a')
- Owner: "lagay ka ng button sa baba ng mic na may lilitaw na arrow sa screen papuntang bottom center ng map, naka-direct dun sa tile". NEW js/ui/centerarrow.js (index.html after voice.js): #caBtn under #vcBtn (margin-top 100px; #emoPanel moved to 146px), toggles caOn (localStorage 'caOn'). Target = (WW >> 1, FLOOR_ROW - 1). While on (render wrapper, screen px): an arrow CA_RING px from your character pointing at it + "N tiles"; when the tile is on screen a pulsing yellow frame + bouncing arrow over it. Hidden on the landing page.

## Owner's new Daisy + Rose (Dec 15 2026, build '2026-12-15 b')
- art-source/tiles/daisy.aseprite, rose.aseprite (his, 32x32, 3 frames) -> art-source/tiles/flowers_cut.py -> FL2_ART (palette + text rows) inside NEW js/blocks/flowers2.js (index.html before seasonnature.js; rewrites the block between the FL2_ART markers). HD_DECO.daisy / .rose paint them.
- Daisy: game frame 0 = open (his 3), 1 = half, 2 = closed (so icons show it open). In the world: a bud until a character (you or a remote player) overlaps its tile, then closed->half->open (FL2_OPEN_MS 110) and stays open until you leave the world (fl2Open, local, not saved, like a Checkpoint). Picked via a decoFrame wrapper + a drawNewBlock wrapper that sets fl2Tile.
- Rose: sways 1-2-3-2 (FL2_ROSE_MS 260), all in step.
- (build '2026-12-15 c') Owner: the Daisy is a checkpoint too ("kapag na-dead, dun siya mag-spawn, parang checkpoint block"). flowers2.js: CHECKPOINT_IDS.add('daisy') (physics.js touchCheckpoint / respawn). Tested: walked past, died, came back on the daisy.

## TEST: crowd of 29 in world 13 (Dec 15 2026, build '2026-12-15 d')
- Owner: "lagyan mo ng 29 (30 ang limit?) … character na naglalakad-lakad tapos nag-uusap, sa world na 13". WORLD_MAX is 30, so NEW js/events/crowd13.js (after spwai.js) adds CROWD_N = WORLD_MAX - 1 = 29 local AI characters in world `13` only (Net.remotes, like spwai.js; nothing sent/saved). They wander (goal 3-14 tiles, jump over blocks, turn at holes > 3 deep, idle, look round, dance sometimes), and every 6-22 s one says a line (bubble + chat log). Random hats/faces/backs/necks. Leaving the world removes them. DELETE the file + script tag when he's done.
- Measured (headless, software rendering): ~33-39 fps alone vs ~18 fps with the 29.
- (build '2026-12-15 e') Owner: clothes, shorts/shoes, wearables and tools; sometimes jump up on a block, stay and talk; flags. crowd13.js: CROWD_SLOTS (shirt .8, pants .75, feet .7, hair .5, hat .35, face .3, back .3, neck .2), crowdTool (half hold a TOOLS item, no rides/rods/guns/bows), crowdFlag (60% PH, else any FLAGS code). 40% of walks go to a block top 1-2 tiles up, 2-7 tiles away (crowdPerch); there they stay 8-22 s and often talk. crowdSay: a bot within 6 tiles answers 1.5-3.5 s later (CROWD_REPLIES) facing the speaker.
- (build '2026-12-15 f') Owner: "wala namang nagja-jump sa taas tapos tumambay"; "pasuotin mo rin ng ring". crowd13.js: crowdPerch looks 1-9 tiles away, 1-3 tiles up, returns {x, y}; 55% of walks; a bot going to a perch jumps when within 1.8 tiles of it (so it works onto platforms too) and ignores the hole check; 'ring' slot 0.3. Tested with wood blocks: 26 of 29 got up on blocks within 30 s.

## Lighter graphics (Dec 15 2026, build '2026-12-15 f')
- Owner: "medyo lag, pano maipalakas … lalo sa low end device". Profiled 29 characters at night (headless): render was drawImage-bound: characters ~40%, the night light ~20%, sky/mountains ~10%, clouds ~5%.
- daynight.js: the night light / darkness / tint maps are made at DN_LIGHT_SCALE of the screen (0.5; 1/3 on LOW / LOWEST) and stretched (dnCanvas(k, s)); looks the same. Measured render per frame (HIGH, 29 chars, night): ~43 ms -> ~35 ms.
- gfx.js: new preset LOWEST (res 0.75, no shadows/blur, 30 fps) + Resolution 0.75x option; a device with deviceMemory <= 3 GB or <= 4 cores that never chose a setting starts on LOW. HIGH vs LOW render: ~37 ms vs ~15 ms (block + character shadows are the big cost).

## Lighter character drawing (Dec 15 2026, build '2026-12-15 g')
- Owner: "tuloy mo" (pagaanin pa yung pag-drawing ng characters). Measured per character per frame: ~10 drawImage, 5 save/restore, and the name tag's text (measureText + strokeText + fillText) every frame.
- render.js drawNameTag: the tag (flag + outlined name) is drawn once into a small canvas (NAMETAG_CACHE, key name|flag|Z, max 300) and copied each frame; the old drawing is nameTagDraw (used to fill the cache, and until the pixel font has loaded). Leaves g's font/align/stroke state as before.
- render.js: remote characters more than RMT_CULL (6) tiles past the screen's edge are not drawn (wrenchHit cleared).
- shadow.js: with more than SHADOW_MAX_OTHERS (8) other players, only you + the 8 nearest get a Character Shadow (shadowNear, once a frame).
- Measured (29 crowd, night, headless): HIGH ~37 -> ~22 ms a frame; LOW ~15 -> ~13.6 ms.

## Crowd moved to FISHING, with fishers (Dec 15 2026, build '2026-12-15 h')
- Owner: "alisin mo na sa 13, lipat mo sa world na FISHING, tapos may nangingisda, naka-sit, naka-rides". js/events/crowd13.js renamed js/events/crowd.js (index.html updated), CROWD_WORLD = 'FISHING'.
- Fishers: crowdFishSpots finds standing spots with a water surface 1-3 tiles to the side, 0-3 rows down (one per area); up to CROWD_FISHERS (10) bots are put there with a random rod (ROD_INFO) and bait; every 3rd sits on the ground (rest: { k: 'sit', id: 'crowd_ground' }, SEATS.crowd_ground = 15), every 3rd on a random Ride, the rest stand. crowdFish loops cast (slow swing, 'out') -> wait (CROWD_WAIT 5-14 s, r.fs kept fresh) -> 'bite' (~1-2 s) -> reel (70% 'catch' with a random FISH_BY fish, sometimes a happy line) -> cast again, drawn by fish.js drawRemoteFishing. The others wander/talk as before.
- (build '2026-12-15 i') Owner: "dapat pinipindot din nila yung pinto, pumapasok, tapos lilipat sa pinto, hindi sa main door". crowd.js: 15% of walks go to a Door within 25 tiles (crowdDoorNear: signs.js isDoorT, not the main door, not Question Doors; list refreshed every 5 s). Standing in it: a press (punch at it), 0.35 s later through it (door sound when within 12 tiles): a door in this world -> out of the door it leads to (doorById(d.at), else the main door) fading in; a door to another world -> gone (out of Net.remotes) 8-25 s, then back out of that same door. Tested: 28 trips in 40 s with 3 doors at 30% (now 15%).

## Winter = snow weather (Dec 15 2026, build '2026-12-15 j')
- Owner: "sa snow season parang hindi nag-snow, di gaya kapag na-click mo yung snow machine". weather.js currentWeather(): when no weather machine is on and it's WINTER (seasonbush.js winterOn, Dec 5 2026 - Mar 1 2027) the weather is 'snow' -> the Snow Machine's snowy sky / hills and falling snow (drawSnow) in every world. Any machine still wins; moon worlds unchanged (their wrappers).
- (He looked at a 32x32 version of the 236 detailed 64x64 blocks, preview only, and chose to keep the 64x64.)

## Floating rides a bit faster, bigger bob (Dec 16 2026, build '2026-12-16 a')
- Owner: "sa rides pati yung cloud ring, medyo mabilis at taas-baba ng konti yung paglipad, wag masyadong mabilis, sakto lang". +0.15 speed: Leaf Gliders x3, Flying Carpet 1.45 -> 1.6, Cloud Ride 1.5 -> 1.65 (rides.js); Hover Skateboard (the Cloud Ring's ride) 1.45 -> 1.6, Blaze Skateboard 1.5 -> 1.65 (skaterides.js). Bob 2.2 world px (was 0.7-1.1), slower: LEAFR / CLOUDR / CARPET bobMs 650, skateRise sin(t / 650).

## Quicker ride bob + three new hairs (Dec 16 2026, build '2026-12-16 b')
- Owner: "medyo bilisan mo pa yung pag-up and down". Floating rides' bob period 650 -> 420 ms (LEAFR / CLOUDR / CARPET bobMs, skaterides.js skateRise sin(t / 420)); size stays 2.2 px.
- Owner's hair1-3.aseprite ("add mo sa game, wag mo lang ilagay sa shop"): saved as art-source/wear/pixel/hair/dec16-hair1..3.aseprite (NOT hair2.aseprite: that is the Scene Shag's source; it was overwritten by mistake and restored from git). pixelwear_cut.py ITEMS -> silver_storm_mane "Silver Storm Mane", golden_swept_cut "Golden Swept Cut", golden_side_sweep "Golden Side Sweep" (names by Claude), cut with `pixelwear_cut.py . <ids>` -> www/assets/wear/<id>/idle.png + icon.png, meta top 90 (15 rows over the normal top) -> PXW_TOP 90. pixelwear.js PXW_LIST: Rare, hair (never in the Shop: PXW_SHOP_OFF), no seeds / recipe. schema.sql item_info 'rare' rows.
- (build '2026-12-16 c') Owner: "pabilisan mo pa yung pag-up-down". Bob period 420 -> 260 ms (one up-and-down ~1.6 s), same 2.2 px.

## Bare hand +1 punch; Factory Cutter breaks blocks again (Dec 16 2026, build '2026-12-16 d')
- Owner: "yung hand +1 mo lang yung pag-break para mas matagal, pero kapag may hawak na weapon, yung normal ngayon". wear.js hitsNeeded: no tool held (heldTool null: bare hand, a block, any non-tool item) = blockBaseHits + HAND_EXTRA (1); tools / weapons unchanged (base, or base - bonus). E.g. dirt 3 -> 4 by hand, Wood Block 5 -> 6.
- Owner: "gawin mo na yung factory cutter na nakaka-break, same kung ilan yung pag-break gamit ang hand" + "kapag sobrang dami ng cutter, nag-a-animate pero hindi nag-cu-cut" (since Nov 20 2026 no cut broke blocks). machines.js cutterStrike: after tree / full ATM, a block cutterMayCut allows takes ONE bare-hand punch (hitBlockAt with hand = 'fist', haptic off; shake kept) per cut; cutterSide prefers tree, full ATM-like, cuttable block, then air. No per-cutter limit: tested 16 cutters at once on Wood Blocks, all 16 broken after 6 cuts each. Item desc updated.

## Factory Core window: icon buttons, play / pause / reset (Dec 16 2026, build '2026-12-16 e')
- Owner: "imbis na text na refill, button na box, radius 5px, fuel yung icon; tapos sa tabi nun 3 button play, pause at reset, puro icon; liitan mo yung font size". vacuumhose.js openCore: .fcb icon buttons (44 px, 5 px corners): Refill (yellow, Fuel Can picture), Play / Pause / Reset (FC_ICON SVGs, disabled when they do nothing; Reset needs a second tap within 3 s, it empties the fuel). Every text in the window a size smaller. Status shows PAUSED.
- machines.js: corePause (tile -> ms kept): a paused Core burns nothing and powers nothing (coreLeft 0); coreFuelOf = held fuel; corePlay / corePauseNow / coreReset; a can while paused goes into the kept fuel; saved `cpause`, synced as a 'cp' show ('cf' clears the pause).

## Tiny Frog Hood + Red Twin Buns; Dark Cave Background (Dec 18 2026, build '2026-12-18 a')
- Owner's frog.aseprite + hair.aseprite ("add mo sa wearable"): saved as art-source/wear/pixel/hat/frog2.aseprite (hat/frog.aseprite is the Frog Hood's) and hair/red-twin-buns.aseprite; pixelwear_cut.py -> tiny_frog_hood "Tiny Frog Hood" (hat, Rare, hideHair, Shop 5000 tracked: shop_prices + keep list) and red_twin_buns "Red Twin Buns" (hair, Rare, not sold); PXW_TOP 42 each; schema item_info rare.
- Owner: a very dark Dark Cave bg; a character in it fades into the dark; a torch makes it look like the Cave bg; a held Flashlight lights it too. There was only the Dark Cave BLOCK, so NEW js/blocks/darkcavebg.js (after backgrounds2.js, before flashlight.js): background 115 `dark_cave_bg` "Dark Cave Background" (NEXT FREE BG: 116), Uncommon, recipe Cave Background + Dark Cave (farming.json splice + tree 300 s; schema item_info). Picture = the Cave Background's (bgImage maps 115 -> 1). drawSmoke wrapper drawDarkCave: per visible tile of it darkness 1, minus light from dnLightOf blocks within radius + DCB_LIGHT_EXTRA, players holding a Flashlight (DCB_FL_R 3 tiles), and Flashlight beams (FL_LENS cone, reach); drawn as a 1-px-a-tile canvas stretched smoothly (max DCB_DARK 0.94 black), over blocks / players / drops; the beam is drawn over it.

## New worlds: Dark Cave bg under the dirt, Hanging Grass, Flower Grass; both Common (Dec 18 2026, build '2026-12-18 b')
- Owner: "in the world generation add Dark Cave bg under the dirt, and Hanging Grass and Flower Grass; make them Common, away from legendary combinations".
- world.js natureExtras (called at the end of natureWorld, own random numbers `name + ':nature2'`, so older layouts stay the same; only worlds nobody has saved yet): NATURE2 settings. Dark Cave Background (DCB_BG) blobs from SURF + dcTop (10) down to the caves' lowest row (most centered on a cave tile), replacing the dirt bg behind dirt and caves; Hanging Grass under cave ceilings (13%, sometimes 2 long) and in place of 35% of trees' Hanging Vines; Flower Grass in place of 22% of the surface grass tufts and 15% of the cave-floor grass.
- Hanging Grass (+ seed) and the Dark Cave Background (+ seed) are now Common (Flower Grass already was); schema item_info updated. None of the three is a seed in any recipe (checked), so they don't make rare items easier.

## Cloud Ring dance, Giant Ring punches only, Wooden Gate static, steam = break smoke (Dec 18 2026, build '2026-12-18 c')
- Cloud Ring: /dance did nothing (the skate rides draw outside jump.js's dance; jump.js also skips riders). cloudring.js now ends with a drawCharacter wrapper: on ANY ride, dancing (P.dance / remote c.dance) and not walking / punching / placing / resting = the seated dance (c._dance set: arms go round, /nice smile; no turn or breathing).
- Giant Ring (giant.js giantLateHooks): `act` runs with a WEAPON in the hand / Hand slot put away for that moment (all TOOLS except GIANT_KEEP_TOOLS: rods, brush, flashlight, umbrella, balloon, skateboard, wrench), so no weapon behaviour or effect (beams, 4-tile scythe sweep, flying slashes, arrows, lasers, water, sparkles) and the punch sound; hitsNeeded sees the real hand, so the weapon's breaking strength is kept. Tested: autumn/hand scythe, void cleaver, bow, laser gun, silver blade, water gun all just punch.
- Wooden Gate (streetplat.js): always drawn as the plain gate in its tile, no slide-up and no portcullis sound; access players walk through, others are stopped (gates.js gatePass, unchanged).
- Steam / machine smoke (machines.js steamPuffs, also vacuumhose.js, hosevalve.js): breakPuffs (the break smoke picture) instead of the old grey smoke().

## Giant + visor silent, flashlight doors, square colour bgs, no hit squares, typing chat head (Dec 18 2026, build '2026-12-18 d')
- giant.js giantLateHooks: punchSfx wrapper: an `eq` with the Giant Ring = 'punch' (no visor laser / scythe / slash / void sounds, own and others').
- flashlight.js: its act wrapper no longer swallows every click: the main door you stand in (lobby / world list), doors with a destination and Question Doors work with the Flashlight in hand; it still never breaks / places.
- backgrounds2.js: the colour-block Plain Backgrounds (95-114, `square: true`) paint BG2_PAINT.square: 1-px darker frame (28% black) + 1-px lighter top/left inner line (30% white), so each tile is its own square. The older flat plains (61-80) stay seamless. Their 32x32 pictures were sent to the owner (PNGs + one .aseprite with a layer each).
- actions.js punchPlayer / remotefx.js: no little yellow squares on a hit player any more.
- liven.js chatTyping also true while the chat bar input (#chatBarIn, hudcard.js) or #gText has the focus, until sent (Enter / send button empties it; typing or refocusing shows it again). voice.js draws its 3-dot chat head for typing players too (own: chatTyping; others: `typing` from `ty`); liven's faint bubble now only for the wrench.

## Autumn Scythe leaves on others, all plain bgs square, others' break sounds (Dec 18 2026, build '2026-12-18 e')
- wear.js stepToolFx: the ambient toolSparkles for each remote now runs with fxWho = that remote (it was null, so fxBody() = you: another player's Autumn Scythe leaves (autumn.js toolSparkles) came off YOUR body).
- backgrounds2.js: every flat Plain Background (61-80 dark pastels + greys, too) paints BG2_PAINT.square (owner: "kahit yung mga dark gawin mo rin").
- net.js punch broadcast: every remote hit plays its punchSfx at 0.55 (punch / break too, before only laser / slash kinds), within 12 tiles.

## Update box: "New update!" with Update now / Cancel (Dec 18 2026, build '2026-12-18 f')
- Owner: when the game updates, installed apps should find it by themselves and show New update with Update now and Cancel.
- core/bootflow.js: bfCheckUpdate (start) no longer updates by itself: bfNewer(manifest) -> bfOfferUpdate shows #BF_UPD (".bfupd", own element + style, works on the loading screen and in the game). Update now = save the world if in one, then bfApplyUpdate (app: capacitor-updater download + set, progress in the box and on the boot bar; browser / live site: one reload). Cancel = play this version; the same version is not asked again for BF_UPD_SNOOZE 15 min (a newer one is asked at once). A browser page from the cache still gets its one quiet fresh load first (sessionStorage balbtopia.otaReload).
- While the game is open: bfUpdWatch every BF_UPD_EVERY 3 min and when the app comes back to the front (visibilitychange; at most every 30 s) fetches ota/manifest.json and offers a newer version. Only after the boot flow ran (bfRunning), online, never in 'dev' builds.
- An APK that is older than this build updates the old way once (it has no box); from this build on every update asks.
- (build '2026-12-18 g', owner: "kahit dun palang sa loading page na landing page") the box is over the loading screen and the log in page too (z-index 100010, above #boot). Outside a world bfUpdWatch looks every BF_UPD_OUTSIDE 60 s (in a world every 3 min; back to the front: 30 s). Tested on the log in page.

## Center arrow: a command now, not a button (Dec 18 2026, build '2026-12-18 h')
- Owner: remove the arrow button by the mic, make it a command, gone once you are at the tile. ui/centerarrow.js: #caBtn, its picture / style and localStorage 'caOn' are gone (the emote panel's margin override too). social.js chatCommand: /center or /arrow -> caCommand() toggles caOn (toast; only in a world; listed in the help line). render: off when you leave that world, and off with "You are there!" once caReached (feet tile = the target, or standing on top of it).

## Background hits by rarity (Dec 18 2026, build '2026-12-18 i')
- Owner: "sa mga bg kahit mga 4 sa rare, sa uncommon at common kahit mga 3". blocks.js bgHits(v): Common / Uncommon 3 punches, Rare / Epic / Legendary (BG_HITS_RARE) 4; a background's own `hits` only when higher (the two Rare Suction Hose / Intake ones were 3, now 4). Same with any tool (no tool bonus on backgrounds). Checked: 39 Common + 28 Uncommon = 3, 37 Rare + 5 Epic = 4.

## Background gold cap 13k, paints farmable (not sold), pastel backgrounds square (Dec 18 2026, build '2026-12-18 j')
- goldcap.js: BACKGROUNDS have their own factor gcBgFactor = GC_BG_TOP (13,000) / the richest background's coins per 1,000 breaks (gcBase over every background), so the top one (Factory Wall) is ~13k in the Guide and the order stays (Suction Intake ~11.8k, Plain Dark Violet ~7.8k ...). Blocks keep the 17k-23k squeeze.
- Paints (paintbrush.js): the 20 cans are no longer sold one by one (SHOP entries gone; schema.sql shop_prices rows + keep-list entries removed: RE-RUN). The Paint Set still has them. Every paint has `<paint>_seed`; recipe = its colour block (BRS_PAINT_FROM) + Sugar Cane (data/farming.json splices + trees; keys checked free); the tree grows cans of it (default fruit count); treeTime wrapper: BRS_TREE_S 600 s for paint trees (rarity would make it 2+ h). The Stove recipe (Glue + block = 5 cans) stays. schema item_info rows for the seeds.
- Pastel <colour> Backgrounds (33-40, art/colors.js hdSquareWall) and the Dark Pastel Backgrounds (45-52, backgrounds2.js: every BG2 without its own painter = BG2_PAINT.square) are one square per tile like the plain colours.

## Painted Vending Machine shows its item, smaller Hologram panel, paint pick closes (Dec 18 2026, build '2026-12-18 k')
- paintbrush.js drawTileBlock: a painted Vending Machine / Display Box is coloured and cached EMPTY (vends / displays entry taken out while drawing the cached picture), then its item is drawn over it uncoloured (drawVendItem / drawFitted like display.js) every time. Before, the item vanished (and a cache of it would have kept an old item).
- hologram.js: the "FLOATING IN <world>" panel is HOLO_PANEL_K 0.6 of its old size (about the vend bubble's size).
- Paint Brush pop-up: tapping a paint (or Remove) picks it and closes the pop-up (closeDialog). "No paint" toast now says to grow it from its seed.

## Hologram panel lower, trade = a curve + trade.mp3, vend buy = vend.mp3 + Gold Locks into the machine (Dec 18 2026, build '2026-12-18 l')
- hologram.js: the panel sits as low as the vend bubble (tipY = tile top - SIGN_LIFT, box 2 U above it; was 30 px higher).
- Owner's sounds: art-source/sfx/vend-original.mp3, trade-original.mp3 -> assets/sfx/vend.mp3, trade.mp3 (leading silence cut, mono 128k); sound.js NAMES + VOL 0.7.
- social.js flyItems(trade): no circling round the giver's head any more: each item arcs to the other player (the plain flyer curve, noLabel, 850 ms, 110 ms apart); Sfx 'trade' when the giver is within 14 tiles of you (both traders and watchers). drawTradeFlyer / TFLY are left unused.
- vend.js buy: Sfx 'vend' and up to 3 Gold Lock pictures hop from your body into the machine (flyers, liftK 0.45, 650 ms) and fade.

## Painted animated blocks keep moving (Dec 18 2026, build '2026-12-18 m')
- paintbrush.js: brsAnimated(t) draws a block type at four moments (game clock `now` moved by 0 / 173 / 419 / 911 ms) and compares the pixels once (BRS_ANIM memo). Animated ones are drawn + coloured every frame on one reused canvas (BRS_FRAME); still ones keep the cached coloured picture (BRS_TILE) as before. Tested: Torch animated, Wood Block still.

## Faster vend / trade flights, no squares, others hear a vend sale by distance (Dec 18 2026, build '2026-12-18 n')
- Flyers get `noSpark` (social.js drawFlyers: no burst of little squares when they land). Trade items: 450 ms, 70 ms apart; vend Gold Locks: 350 ms, 80 ms apart; both noSpark.
- vend.js Net.onVend: another player's sale (same item, stock down, not new stock) plays 'vend' at (1 - d / VEND_HEAR)^2 (VEND_HEAR 16 tiles; silent under 5%). Tested: 3 tiles away 0.64, 30 tiles silent.

## Others see a vend purchase; trade / vend flights faster again (Dec 18 2026, build '2026-12-18 o')
- vend.js vendLockHop(from, vx, vy, n): up to 3 Gold Lock pictures, 240 ms, 55 ms apart, noSpark. Your buy uses it from you; Net.onVend's sale branch (another player's purchase) uses it from the nearest other player within VEND_BUYER_R 3 tiles of the machine (the sale message has no buyer id), n = earnings gained; only when you are within 30 tiles.
- Trade flights: 300 ms, 45 ms apart. Watchers already see a trade: each trader broadcasts its own items (Net.sendFly 'fly' with tr) and Net.onFly replays it with the same curve.

## Wrench chat head: "BRB" being written (Dec 18 2026, build '2026-12-18 p')
- liven.js: a player holding the wrench (c.hand / c.wr) shows the voice chat head (voice.js vcHead, same place and 0.95 alpha) with "BRB" in 3 x 5 pixel letters (BRB_FONT) written letter by letter, held, then gone (BRB_MS 1700 a round), instead of the faint 30% bubble. Typing / voice still show the 3-dot head.

## Trade: no Add item button; the asker's items fly first (Dec 18 2026, build '2026-12-18 q')
- social.js renderTrade: #tAdd hidden (its onclick still opens the picker from an empty slot); note says "Tap a slot to add an item".
- openTrade(id, name, asked): true on the side that asked (trade_yes received), false on the side that accepted (trade_req). applyTrade: the asker's items fly first, the other side's after TRADE_FLY_MS + TRADE_FLY_GAP x (n - 1) + 120 ms (each client broadcasts its own half when it starts, so watchers see the same order); the second half is `quiet` (no second trade sound for the two traders).
- (build '2026-12-18 r', owner: two sounds, each when a side's items land; the items only arrive once their flight landed) flyItems(trade): the last item of a side has `land` -> tradeLandSfx (trade.mp3 within 14 tiles of where it landed), for traders and watchers; drawFlyers now calls f.land even for noSpark flyers. applyTrade: your items leave your bag at once; theirs (giveN / Bag.pull / Wallet.show / savePlayer) only at the moment their flight lands on you (timer: tradeFlyMs, the asker's side first). With the server bag the pull at that moment shows both changes. Tested: sounds at ~340 ms and ~770 ms for 2 + 1 items.

## Dec 20 2026 batch (build '2026-12-20 a')
- Vending Machine (vend.js): onVendTile(x, y): you must stand IN the machine's tile (walk-through) to wrench it, owner or buyer ("Stand on the Vending Machine to use it"). Owner panel: "Take" (no count); Collect = a .tcell square (trade slot look) with the Gold Lock picture and the count at its bottom right (fmtVendQty: 12.3K / 1.2M), class .vcollect. Buy dialog: no "You have N Gold Locks" line.
- Pets removed: Snow Owl, Fox, Parrot, Bunny, Ice Dragon, Green Dragon (pets.js lines gone; core/gone.js GONE_ITEMS pet_*; schema.sql shop_prices / keep list / item_info rows gone + the gone-items purge list: RE-RUN).
- Menu: no Email tab; Friends has FRIENDS / BLOCKED / MUTED / MAIL buttons (blockmute.js bmSub 'mail' -> social.js mailTab; the unread badge on the Friends tab (#emailBadge) and on MAIL); "Email" wording -> "Mail"; openMenu('email') opens Friends -> MAIL; social.js mailShown().
- Settings (style.css .setscroll): as tall as the menu window's inside (calc(min(84vh, --shopH) - 96px)), so its scroll bar reaches the bottom on phones.
- Landing page (body.lobbypage): the menu is Settings alone: openMenu opens 'settings' (menu.js), menudesign.js hides the tab column and narrows the window. In a world: as before.
- ui/offline.js (after menudesign.js): #offline full-screen page (z 100005, under the update box): logo, the loading screen's walking character (walk0.png strip, CSS steps), NO CONNECTION, Try again, "Waiting for connection...". Shows on the 'offline' event / navigator.onLine false / a failed check (fetch no-cors to SUPABASE_URL/auth/v1/health, 6 s timeout; one check 2.5 s after start); checks every 5 s while shown and on 'online'; hides with "Back online!".
- Scythe slash (scythes.js): a slash is its own effect now: scySlashStart once per swing (punch object, WeakSet) from blockybody.js's arm drawing / drawToolSwing, flying from the blade towards the clicked spot but only SCY_SLASH_REACH 26 world px (was all the way to the clicked tile); drawn on its own timer (SCY_SLASH_MS = 1.15 x PUNCH_TIME) in a drawFlyers wrapper over everything, so moving / the ride passes / the shadow canvas no longer cut it off. scyFxLater is gone (rides.js checks typeof).
- (build '2026-12-20 b') scythes.js: the slash flies all the way to the clicked spot again (still its own timed effect, not cut off by moving); the Iron Scythe (hand_scythe) has NO slash, only a breakPuffs puff (power 0.5) where it hits. vend.js owner panel: no Set button: the price saves itself on change (leave the box / Enter / the WL each select); the Put in box is filled with all you have of the item (max VEND_ADD and what still fits), selected; the Gold Lock button as tall as the Take button (--vbh from its offsetHeight). offline.js: no character.
- (build '2026-12-20 c') scythes.js scySlashStart: the Furious Scythe has no slash either (its other effects stay).

## Seven new wearables (Dec 20 2026, build '2026-12-20 d')
- Owner's hair3-6 / hat / hat2 / brain .aseprite -> art-source/wear/pixel/hair/dec20-hair3..6.aseprite, hat/cowboy-hat, hat/explorer-hat, hat/brain (uploads checked against existing names first). pixelwear_cut.py ITEMS + LAYER_OF (new: dec20-hair3 / -hair5 keep the hair on the visible 'hat2' layer) -> www/assets/wear/<id>/.
- pixelwear.js: black_bowl_cut, black_spiky_ponytail, lime_spiky_ponytail, honey_spiky_ponytail (hair, Rare, not sold, top 90); cowboy_hat, explorer_hat (hat, Rare, Shop 5000, top 42); big_brain (hat, Epic, Shop 8000, hideHair, top 42). schema.sql: shop_prices + keep list for the three, item_info rows for all seven: RE-RUN.
- (build '2026-12-20 e', owner: "yung hat kung pano yung itsura sa aseprite dapat ganun din") Cowboy Hat and Explorer Hat hide the hair too (hideHair), so they look like his .aseprite (the hat on the bare head).

## FISHING crowd bots removed (Dec 20 2026, build '2026-12-20 f')
- Owner: "alisin mo na yung mga bot sa fishing". index.html no longer loads js/events/crowd.js (the file stays in the repo, unused; the owner may delete it). Tested: FISHING has no remotes, CROWD undefined, no errors.

## Scythe beam / slash fixes, blade punch extra, Wooden Gate sound (Dec 21 2026, build '2026-12-21 a')
- reaperscythe.js: noctNoteTip(pt, id) only notes a blade tip for the character being drawn when that character really holds scythe `id` (Nocturn 'reaper_scythe' / 'furious_scythe'); drawMannequinAt runs with noctBody = null. Bug: a Mannequin isn't drawn through drawBehind, so noctBody was still you, and a Mannequin's Furious Scythe tip became yours: your Autumn Scythe's laser started at the mannequin. (Other players can't hit this: each is drawn through drawBehind with its own name.)
- reaperscythe.js: the beam scythes (NOCT_BEAMERS: Nocturn, Furious, Autumn) make no slash: scySlashStart wrapper returns for them; the old scySlash wrapper updated to the Dec 20 signature (sl.id). Before, the Autumn Scythe got a crescent too.
- actions.js bladeHitExtra (startPunch; net.js for others at 0.55): Silver Blade / Prism Blade (SFX_PUNCH_TOO) also play the bare-hand 'punch' and a breakPuffs puff (0.45) where the hit lands; their slash sound and sparkles stay. Not with the Giant Ring.
- Owner's gate_sfx.mp3 -> art-source/sfx/gate-original.mp3, assets/sfx/gate.mp3 (leading silence cut, mono); sound.js 'gate' VOL 0.6. streetplat.js step wrapper: walking INTO a Wooden Gate tile plays it (you 1; others within WGATE_HEAR 12 tiles, quieter by distance), once per gate entered, WGATE_SFX_MS 700 apart per player.
- (build '2026-12-21 b') Gate sound replaced by the owner's open-door.mp3 (art-source/sfx/open-door-original.mp3; the old one kept as gate-old-original.mp3): assets/sfx/gate.mp3 = its first 1.2 s (the door opening; the rest of the file is 2 s of silence and a closing sound), faded out.
- Three more gates like the Wooden Gate (owner's gate1-3.ase -> art-source/tiles/golden_gate.ase, shoji_gate.ase, red_gate.ase; assets/tiles/<id>.png): streetplat.js MORE_GATES, blocks 542 Golden Gate (Uncommon, Wooden Gate + Golden Block), 543 Shoji Gate (Common, + White Block), 544 Red Gate (Common, + Red Block). NEXT FREE BLOCK: 545. gate: true (gates.js access / Open to all), plain picture (drawNewBlock wrapper), gate sound (WGATE_TS). farming.json trees + splices; schema item_info rows: RE-RUN.

## Fuel Can from Fuel Jars, Harvester fuel like a Generator, Harvester bonus blocks (Dec 21 2026, build '2026-12-21 c')
- harvfuel.js stoveCook wrapper: 10 Fuel Jars inside a Stove = 1 Fuel Can (STOVE_JARS_PER_CAN; leftovers stay). Tested: 23 jars -> 2 cans + 3 jars.
- Harvester: fuel burns all the time you ride it (not only while moving); empty = feetSpeed 0 (it can't drive; jumping / getting off still works) and no harvesting. Only Fuel Cans fill it now (3 min each, max 15); a Fuel Jar in hand says to cook them into a can. No pause / reset.
- Harvester picks (rideHarvest -> punchTree with harvPicking): HARV_BONUS 30% of ripe trees give 1-2 extra blocks of the tree.
- (build '2026-12-21 d', owner: the Fuel Can must not be placed on a tile, only used) harvfuel.js act wrapper: a Fuel Can in hand on an EMPTY tile (not riding the Harvester) places nothing, only a toast saying where it goes; on a Core / Generator (machines.js) or any block it acts as before; riding the Harvester it fills it. Tested: not placed, can kept; riding: +3:00, one can used.
- (build '2026-12-21 d') harvfuel.js: one Fuel Can at a time: the next only goes in when the fuel is used up ("Use it up first"); a Fuel Can in hand is never placed (click: Harvester fill when riding, Core / Generator via machines.js, else a toast). The FUEL gauge (#harvFuel) is gone.
- (build '2026-12-21 e') signs.js drawSignBubble (signs, door labels, Mannequin bubbles): bold white letters on dark brown (SIGN_BOX swapped into BAG_BOX while drawing); the chat bubble and other bag boxes keep the white look.

## Coloured chat text with <#hex> (Dec 21 2026, build '2026-12-21 f')
- ui/chatcolor.js (after offline.js): in chat (and signs) <#rgb> / <#rrggbb> colours what follows until the next tag or </>. A patch on CanvasRenderingContext2D measureText / fillText handles only strings that contain such a tag (pieces drawn left to right in their colours, measured without the tags), so the chat bubble, the stacked bubble and the sign bubble work unchanged; bubbleLines / wrapText wrappers carry the colour onto wrapped lines (ccCarry). globalchat.js chat list: ccHtml (escaped text + <span style="color">). The tags count towards the chat's letter limit (80 local / 120 shout).

## Vending Machine, Clear World, Door Mover in worlds without a Gold Lock (Dec 21 2026, build '2026-12-21 g')
- vend.js vendMine(i): locked world = isAdmin (as before); no Gold Lock = the player who set it up (v.o, saved with the machine, set on the first save when worldOwner is empty), or anyone while it is empty / has no o; everyone else buys. openVend and the bag pick use it (the "Lock this world first" refusal is gone). Not in someone else's lobby.
- shop.js ownWorldOnly: no Gold Lock (worldOwner empty) = anyone may use Clear World / Door Mover; askClearWorld's confirm checks the same. (The server already lets anyone save a world nobody owns.)

## Dark Cave bg over blocks / backgrounds, 4-tile tools, blades on the back, Arctic Fox gone, torch .aseprite (Dec 21 2026, build '2026-12-21 h')
- actions.js act (background placing): the Dark Cave Background (DCB_BG) also goes over a background already there (that one goes back to the bag) and on tiles with a block, to darken them; never on the main door, bedrock floor or unbreakable blocks.
- wear.js myReach: TOOL_REACH laser_gun / wooden_boomerang / autumn_stick = 4 tiles (in hand, or Hand slot with the fist out); REACH 2 otherwise, the Laser Visor 3.
- pxswords.js pxsOnBack(c): Silver / Prism Blade in the Hand slot while the hand holds an item that is not a tool (block, background, seed...) = the blade drawn on the back (drawBehind wrapper, PXS_BACK_ANG 3.7) and render.js leaves it out of the held tool (the arm places like a bare hand). With the fist: held as before.
- Arctic Fox pet removed (pets.js, gone.js, schema.sql shop row / keep list / item_info row gone, purge list: RE-RUN).
- Sent the owner torch_270.aseprite (the Torch's frame 1, 32x32, turned 270 degrees clockwise = flame pointing left) and torch_270_both_frames.aseprite (both flame frames as layers), from decoCanvas('torch').
- (build '2026-12-21 i', owner: the blade should stay in its idle (sheathed on the back) and only the hand moves to place) the build-h "on the back" drawing (pxswords.js pxsOnBack + render.js) is gone again. swordpose.js swpOf / swpItem: the Silver / Prism Blade worn in the Hand slot while the hand holds an item that is not a tool counts like the bare fist: the sword sheathed on the back (sb_sheath_idle), no sword in the hand, the item stays in the hand and placing moves only the arm (never draws the sword); breaking with the fist: the old swing.

## Hand Torch tool (Dec 21 2026, build '2026-12-21 j')
- Owner's torch_hand.aseprite (32 x 35 like flashlight.aseprite; frame 0 unlit, 1 burning) -> art-source/items/torch_hand.aseprite; handtorch_cut.py -> assets/items/torch_hold.png ('torch' layer, 2 frames side by side).
- items/handtorch.js (after flashlight.js): tool `hand_torch` "Hand Torch", Common, Shop 2500 (schema shop_prices + keep list + item_info: RE-RUN). Held like the Flashlight (picture over the front hand, turning with the arm); press and HOLD = burning (frame 1). thLit(c): you = thMineOn (pointer held, torch shown); others = flashlight's `lt` field ([0, 0] while burning, flNet wrapper). While it burns: daynight.js gives that character a TH.nightR (3.4 tiles) full-strength light circle; darkcavebg.js lights TH.caveR (4) tiles round them; a warm glow at the flame (TH_FLAMES, drawSmoke). No breaking / placing; doors still work.
- (build '2026-12-21 k') Owner: while it burns the arm turns 270 degrees (TH.litTurn = 3*PI/2 round the shoulder) so the torch stands up, fire on top; the sleeve and the flame glow turn with it.

## Knight Sword, Twin Shadow Orbs, Mining Hat (Dec 21 2026, build '2026-12-21 l')
- Owner's sword.aseprite -> art-source/items/held/knight-sword.aseprite; pxsword_cut.py ITEMS ('sword', front) -> assets/items/held_sword.png (cut via a temp root so the other held_*.png were not rewritten). The gone `sword` is BACK (out of gone.js and the schema purge list): pxswords.js PXS.sword "Knight Sword" (Uncommon, not sold, chop like the Silver Blade, at [-24.83, 1.5]); seed + tree from wear.js TOOLS / farming.json (Death Spikes + Rock Background); Knife = Knight Sword + Iron Bars works again.
- Owner's orb.aseprite -> art-source/wear/orb_aura.aseprite; orb_aura_cut.py -> assets/items/orb_aura.png (2 rows x 5 frames of 13 x 13) + orb_aura_icon.png. wear/orbaura.js (after fireorbit.js): aura `twin_shadow_orbs` "Twin Shadow Orbs", Legendary, Shop 200 Balb Coins; each orb loops round its spot beside the head (ORBA.loop / speed: the two at different speeds, opposite ways, never together), his 5-frame glow.
- Owner's mining_hat.aseprite -> art-source/wear/pixel/hat/mining-hat.aseprite; pixelwear_cut.py -> assets/wear/mining_hat/; pixelwear.js `mining_hat` (hat, Rare, Shop 6000, hideHair, top 30). wear/mininghat.js wraps handtorch.js thLightOf (new: the big light round a character, read by daynight.js + darkcavebg.js): wearing it = the torch's light circle (night 3.4, Dark Cave 4 tiles).
- schema.sql: shop_prices + keep list (mining_hat, twin_shadow_orbs), sword/sword_seed out of the gone purge, item_info rows at the end: RE-RUN.

## Lava burn smoke + red, orbs to the Back slot (Dec 21 2026, build '2026-12-21 m')
- physics.js lava burn: the new break smoke (breakPuffs, power 1.2) instead of the old smoke(); P.burnRed = BURN_RED (0.7 s). render.js passes `burn` (P), net.js sends `bn` / reads it as burn 0.85 (others). shadow.js: a burning character always goes through the off-screen picture (no shadow if the shadow would be off) and gets his shape in red over him at 0.45 x burn.
- orbaura.js: Twin Shadow Orbs now slot 'back' + airJump (one more air jump like wings), orbs further out (ORBA.at +-17 his px, was -11.5 / 10.5); saves with it in the Aura slot are moved to Back. Schema unchanged.

## Lava burn steam hiss (Dec 21 2026, build '2026-12-21 n')
- physics.js: a lava burn plays the old sound (SFX_BURN 'ouch') AND the Steam hiss ('steam_hiss' x BURN_HISS_VOL 1.6; owner: "idagdag mo lang na tunog"). P.burnN counts burns; net.js sends it as `bc`, and a remote whose `bc` went up plays the hiss for you, quieter with distance (BURN_HEAR 14 tiles).

## Slower tool swing (Dec 21 2026, build '2026-12-21 o')
- Owner: the tools' break animation too fast. Asked: slow both / animation only / shorter arc -> he chose "Animation lang". config.js PUNCH_TIME 0.22 -> 0.24 (= hitGap / main.js actT 0.24, so a swing fills the whole gap and is never cut off; break speed unchanged).

## Mining Hat art, bow aim in range only, World name in the menu title (Dec 21 2026, build '2026-12-21 p')
- Owner's updated mining_hat.aseprite -> art-source/wear/pixel/hat/mining-hat.aseprite, re-cut (pixelwear_cut.py . mining_hat).
- bow.js blockyTarget: you holding the break down on a tile OUT of the bow's reach (inReach) = no aiming pose, the bow keeps hanging; in reach (or a real shot) = aims as before.
- menudesign.js: the menu title gets `World: "<name>"` (.mdworld, light blue) beside it on every tab while in a world.

## Face pieces + Rainbow Clown Wig (Dec 21 2026, build '2026-12-21 q')
- Owner's mask1 / military / clown_nose / sad / mouth1 / mouth2 / mask2 .aseprite -> art-source/wear/pixel/eye/cross-stitch, camo-paint, clown-nose, frown, bunny-teeth, little-fangs, scarred-eye; clown_hair -> hair/clown-wig. Names by Claude.
- pixelwear_cut.py FACEFLAT: those face items are cut from his whole head as drawn (all visible layers but the sleeves, rows < 27, layer 'faceflat' via LAYER_OF), piece() keeps what differs from the default look, skin pixels included (so a changed mouth / shut eye covers the old one; skinned = per skin tone).
- pixelwear.js: Face slot cross_stitch_face, camo_face_paint, scarred_eye (Uncommon 3000), clown_nose (Common 1500); Mustache slot grumpy_frown, bunny_teeth (Common 1500), little_fangs (Uncommon 2500); hair rainbow_clown_wig (Rare 5000). The skinned six in PXW_SKINNED; PXW_TOP 30. All in the Shop. schema.sql: shop_prices + keep list + item_info: RE-RUN.
