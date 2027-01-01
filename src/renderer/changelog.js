// Every version of Onyx and what came with it, newest first (Settings → Changelog).
// Made by scripts/changelog.js from the release notes: rebuild it there rather than editing it here.
window.OnyxChangelog = [
 {
  "version": "1.166.0",
  "date": "2026-12-31",
  "title": "Whiteboards: a chat's changes and yours both kept, and Claude Code in one click",
  "items": [
   "When a chat adds or changes cards on a board you have open, and you change it too, both changes are kept. Before, your save could wipe out what the chat had just added. Cards merge one by one: if you both changed the same thing on a card, yours wins. A card deleted on either side stays deleted, and your drawing is kept.",
   "The chat's changes show on the open board straight away, without losing the card you picked, where you are on the board or what you are typing.",
   "A chat can put a card at the very edge of the board: a position of 0 is kept now.",
   "Settings → MCP server has a Claude Code card: one button copies the PowerShell command that connects Claude Code to Onyx. A connected chat can use every Onyx tool, your calendar and tasks included. Chats already open need a restart."
  ]
 },
 {
  "version": "1.165.0",
  "date": "2026-12-25",
  "title": "Whiteboard zoom: gradual, with a slider",
  "items": [
   "Ctrl and the mouse wheel now zoom 10% a notch, where one notch used to jump almost three times bigger. A fast spin no longer leaps, and pinching on a trackpad feels the same as before.",
   "A zoom slider at the bottom left of the board: drag it or click along it, and it shows how far in you are. Click the percent for full size. The −, + and See all of it buttons are with it now, in place of the ones in the top bar.",
   "The slider works with the arrow keys too, and stays clear of the game and the + button on the phone."
  ]
 },
 {
  "version": "1.164.0",
  "date": "2026-12-24",
  "title": "A tough-love coach that notices when you slip",
  "items": [
   "New, and off until you turn it on: a coach in Settings → Coach on the PC. It speaks up when a planned block ends undone, when you open a blocked site or app during focus, when you snooze the same thing for the third and fifth time, and when you go idle for 10 minutes inside a block.",
   "Each nudge is a small card with something to do about it: start 10 minutes, take the first step, move it, break it down or drop it. During focus it makes you wait 5 seconds first.",
   "Ignore a missed block's card and it sends a push after 3 minutes, if you have an ntfy topic. If you marked the block or task Critical, it can ring your phone 5 minutes later, once a day at most.",
   "It writes its lines with Claude when a key is set, and has its own lines when not. Pick a clean or a rough tone and give it any name. It goes after the excuse, never you.",
   "It gives credit too: for a finished focus session, your first planned block of the day and a beaten boss. It can say credit aloud if you like.",
   "It knows when to stop: at most 3 nudges an hour and 10 a day, half as often after 3 ignored in a row, silent in quiet hours. Quiet for an hour, quiet today and Rough day (credit only) are one click, and once a week it asks if it is too much.",
   "\"Is it working\" shows how often a nudge got you started, this week against the week before. The log stays in Onyx."
  ]
 },
 {
  "version": "1.163.0",
  "date": "2026-12-15",
  "title": "Alarms and calls ring in the web app",
  "items": [
   "It works from the synced data, so it rings with the PC off and with no phone signal, as long as the tab is open and online (Wi-Fi is enough).",
   "A reminder rings once across tabs and reloads. One more than 10 minutes late is skipped, not rung.",
   "A small banner says what the tab needs: one tap for sound, permission for notifications, and that it only rings while the tab stays open (a phone's browser may pause it in the background)."
  ]
 },
 {
  "version": "1.162.2",
  "date": "2026-12-14",
  "title": "Whiteboard videos: seeking works",
  "items": [
   "Whiteboard videos: seeking works"
  ]
 },
 {
  "version": "1.162.1",
  "date": "2026-12-14",
  "title": "Whiteboard pictures and videos on the phone, fixed",
  "items": [
   "Whiteboard pictures and videos now show on the phone. In 1.162.0 the app's security settings blocked the picture or video the phone fetched from the PC, so the card showed \"On your PC\" even when the PC had sent it.",
   "Adds blob: to img-src and media-src in the page's CSP (found by the Mobile session)."
  ]
 },
 {
  "version": "1.162.0",
  "date": "2026-12-14",
  "title": "Whiteboard pictures and videos on the phone",
  "items": [
   "Only pictures and videos you picked or dropped on a board on the PC are sent to the phone. Ones a chat added stay on the PC: the phone shows the card with the file name and \"On your PC\".",
   "When the PC is out of reach, or a file is too big for the phone (over 15 MB for a picture or 40 MB for a video), the card shows the file name and why instead of \"Can't find this file\"."
  ]
 },
 {
  "version": "1.161.0",
  "date": "2026-12-14",
  "title": "Pictures, videos and web links on whiteboards, cards you can resize, and a short API for chats",
  "items": [
   "Boards: three new cards. A Web link card shows the page's name and address and opens it in your browser (Open ↗). A Picture card shows an image from this PC. A Video card plays a video from this PC, with its own player. Add them from the Add menu (pick a file, or paste an address), or drag files from Explorer onto the board.",
   "Every card can be resized: drag its bottom-right corner. Onyx keeps the size. Pictures and videos keep their own shape as they grow.",
   "Files are shown through Onyx's own onyx-media: link, which only reads pictures and videos, so a board can't open any other file on the PC.",
   "For chats: six small MCP tools and the same as board:* commands on POST /app/rpc. board_ledger puts a whole list on a board in one call, laid out in rows, which is the easy way for a chat to show you things as a ledger. Answers are short, and a chat needs only docs/whiteboard-api.md, not the app's code.",
   "A board that is open shows what a chat adds straight away."
  ]
 },
 {
  "version": "1.160.0",
  "date": "2026-12-07",
  "title": "- The game is now a real city to walk around. The camera follows your hero through the streets like an RPG overworld, so the people and buildings are bigger and more detailed. It's a rainy 1970s neo-noir town: neon signs, lit windows, steam from the manholes, cars, people on the sidewalks and staff at the doors. - You choose where your hero works. Click a place in the city (the Warehouses, the Sewers, the Mob Lairs, the Docks, the Subway Tunnels, Penthouse Row) to see who's there, whether your hero can win, and to send them. \"Let them choose\" sends them to the hardest place they can win. - Finishing tasks now pays: every prize brings energy (rarer prizes bring more), and each job costs one. Jobs pay cash. - Shops you can walk into: Mo's Pawn & Loan and Ace Guns & Ammo (switchblades, bats, pipes, revolvers, shotguns, a tommy gun), Kenji's Dojo (katanas, a nodachi), the Corner Gym and Sal's Tailor for training, the Starlite Diner for coffee (+2 energy), and The Low Tide bar for tips. Click a shop and your hero walks in and stands at the counter while you buy. - Strategy: every enemy has a weakness. Punks and thugs fold to blunt weapons, rats, dogs and hitmen to blades, and enforcers and bosses to guns. The right weapon hits a third harder. Each place says what it's weak to and whether you're carrying the right thing. - Fights happen inside: a warehouse, the sewer, the club, the pier and more, with gun flashes, shells and blade slashes. - Make the city bigger with the screen button at its bottom right. Your cash and energy sit at its top. - Your hero's sheet now lists the places, your weapons and how it all works.",
  "items": [
   "You choose where your hero works. Click a place in the city (the Warehouses, the Sewers, the Mob Lairs, the Docks, the Subway Tunnels, Penthouse Row) to see who's there, whether your hero can win, and to send them. \"Let them choose\" sends them to the hardest place they can win.",
   "Finishing tasks now pays: every prize brings energy (rarer prizes bring more), and each job costs one. Jobs pay cash.",
   "Shops you can walk into: Mo's Pawn & Loan and Ace Guns & Ammo (switchblades, bats, pipes, revolvers, shotguns, a tommy gun), Kenji's Dojo (katanas, a nodachi), the Corner Gym and Sal's Tailor for training, the Starlite Diner for coffee (+2 energy), and The Low Tide bar for tips. Click a shop and your hero walks in and stands at the counter while you buy.",
   "Strategy: every enemy has a weakness. Punks and thugs fold to blunt weapons, rats, dogs and hitmen to blades, and enforcers and bosses to guns. The right weapon hits a third harder. Each place says what it's weak to and whether you're carrying the right thing.",
   "Fights happen inside: a warehouse, the sewer, the club, the pier and more, with gun flashes, shells and blade slashes.",
   "Make the city bigger with the screen button at its bottom right. Your cash and energy sit at its top.",
   "Your hero's sheet now lists the places, your weapons and how it all works."
  ]
 },
 {
  "version": "1.159.0",
  "date": "2026-12-07",
  "title": "- The game is now a city in a panel at the bottom left. Your hero walks the streets between jobs and fights bad guys in the Warehouses, the Sewers, the Mob Lairs, the Docks, the Subway Tunnels and Penthouse Row. Every 10th job is a boss. The places get harder, and loot (Weapon, Jacket, Mask, Sneakers, Gadget) upgrades the hero bit by bit. The sky follows the real time of day. Hide the panel with its arrow. - Finishing a task in your calendar shows in the city: coins, supply drops, police lights, a beam, fireworks, gold rain. The better the prize, the bigger the show. - A new prize reveal like Tamkeen's: the prize tile climbs through the tiers, then flips. Epic and better take over the screen with rays, a flash and a shake. - A new, softer tick-off sound (\"Ding\"). Change it or turn it off under Tick-off sound. - Turn a task into a time block, or a block into a task: drag it to the far right of a day (to make a block) or the far left (to make a task), or use \"Make it a block\" / \"Make it a task\" in its menu. Undo works. - On the phone, the undo bar and toasts sit above the city panel.",
  "items": [
   "Finishing a task in your calendar shows in the city: coins, supply drops, police lights, a beam, fireworks, gold rain. The better the prize, the bigger the show.",
   "A new prize reveal like Tamkeen's: the prize tile climbs through the tiers, then flips. Epic and better take over the screen with rays, a flash and a shake.",
   "A new, softer tick-off sound (\"Ding\"). Change it or turn it off under Tick-off sound.",
   "Turn a task into a time block, or a block into a task: drag it to the far right of a day (to make a block) or the far left (to make a task), or use \"Make it a block\" / \"Make it a task\" in its menu. Undo works.",
   "On the phone, the undo bar and toasts sit above the city panel."
  ]
 },
 {
  "version": "1.158.1",
  "date": "2026-12-07",
  "title": "Phone fixes: - The Next pill names the day: \"9:00 AM Mon, Dec 14\", not \"tomorrow\" for anything after today. - Days away read as days: \"6d 14h\", not \"158h 11m\". - The quote at the top no longer shows half of a third line under its two. - Tapping the chimes bell twice shows one toast (the latest), not \"on\" and \"off\" together.",
  "items": [
   "The Next pill names the day: \"9:00 AM Mon, Dec 14\", not \"tomorrow\" for anything after today.",
   "Days away read as days: \"6d 14h\", not \"158h 11m\".",
   "The quote at the top no longer shows half of a third line under its two.",
   "Tapping the chimes bell twice shows one toast (the latest), not \"on\" and \"off\" together."
  ]
 },
 {
  "version": "1.158.0",
  "date": "2026-12-07",
  "title": "The warrior's quest: a prize for everything you get done, and a world it feeds",
  "items": [
   "New: a prize for every real win, not just in Hyperfocus. Ticking off a task, finishing a block, seeing a sprint through, the evening review, beating a craving and an Unstick timer each roll once on ten tiers, from Common to Eternal. The tile climbs tier by tier with a rising note each step; Epic and up take over the screen.",
   "New: Sprint, at the bottom right. Pick 15 or 20 minutes, see it through and it rolls a prize. Sprints back to back raise the luck: x2 from the third in a row, x3 from the fifth. A sprint stopped early wins nothing.",
   "New: beat the clock. A block, or a task planned into the day, finished before its time runs out rolls with double luck.",
   "New: boss tasks. A task put off to a later day three times turns gold in your list. Finishing it pays Legendary or better.",
   "New: the warrior's world, a strip at the bottom of the screen. Your warrior walks down through a dungeon by itself, floor by floor, fighting what it meets. Every tenth floor has a boss, and every ten floors a new realm. Prizes bring XP (levels), gear (weapon, armour, helm, boots, charm, coloured by tier) and gold; the dungeon's chests go to the forge. At a floor it can't beat yet, it rests by a fire and the strip says how much stronger it needs to get. Click it to see your warrior's gear, numbers, odds and last prizes. The arrow makes it smaller.",
   "Also: a golden hour now and then (luck x3 for 10 minutes), an Epic at least every 50 prizes and a Legendary every 300.",
   "Fair play: a task ticked within two minutes of being made wins nothing, luck drops after 25 prizes in a day and rests after 50. Your prizes and your warrior are the same on your PC and your phone."
  ]
 },
 {
  "version": "1.157.0",
  "date": "2026-12-07",
  "title": "The phone says when it still needs your PC, until it doesn't",
  "items": [
   "New: until your phone works without the PC, a blue bar on its calendar says so and what is left to do. Usually it's \"Open Onyx on your PC with the phone in reach, and choose Allow there once.\" After that one OK, the phone syncs through Google Drive and works with the PC off. Before, nothing said the phone still depended on the PC, so with the PC off it quietly showed only what it had saved.",
   "The bar follows the setup: \"Almost there: choose Allow on your PC\" while the PC waits for you, \"Ask again\" if the PC said no, and the step to take if the PC doesn't sync through Google Drive yet.",
   "Once the phone works on its own, the bar goes, and comes back only if syncing through Google Drive stops (a sign-in that ran out, say), with How to fix."
  ]
 },
 {
  "version": "1.156.1",
  "date": "2026-12-07",
  "title": "The phone keeps the coming six weeks (1.156.0, built again)",
  "items": [
   "1.156.0 didn't build: a library Onyx uses to read calendar links (node-ical 0.20.1) was taken off npm. Onyx now uses its newer version (0.21.0). Nothing else changes from 1.156.0.",
   "From 1.156.0: with the PC off or out of reach, the phone showed only the days you had already opened while it could reach the PC; a day you hadn't opened yet came up empty. Now each time the phone reaches the PC it saves everything from a week back to six weeks ahead, and an entry deleted on the PC goes from the phone's copy too."
  ]
 },
 {
  "version": "1.156.0",
  "date": "2026-12-06",
  "title": "The phone keeps the coming six weeks, not only the days you opened",
  "items": [
   "Fixed: with the PC off or out of reach, the phone showed only the days you had already opened while it could reach the PC. A day you hadn't opened yet (a new week, tomorrow) came up empty, even with entries on your calendar. Now, each time the phone reaches the PC, it quietly saves everything from a week back to six weeks ahead, so those days show your entries with the PC off.",
   "An entry deleted on the PC now goes from the phone's saved copy too, instead of lingering there."
  ]
 },
 {
  "version": "1.155.0",
  "date": "2026-12-03",
  "title": "Warriors with grit",
  "items": [
   "Warrior of the day now shows warriors in the thick of it: charges, last stands, clashes and survivors after battle, in place of the calm portraits and ceremonies. There's no gore.",
   "89 pictures, 55 of them new: Lady Butler's The Roll Call, the Charge of the Light Brigade, Gérôme's Pollice Verso, Meissonier's 1814, Arbo's Stiklestad and Stamford Bridge, Matejko's Grunwald, Kuniyoshi and Yoshitoshi samurai battles, Cannae, Zama, Thermopylae, Culloden, Sobieski at Vienna, Zulu and Mongol charges, haka and more. All are public domain or CC0, from Wikimedia Commons.",
   "Grittier quotes too: Marcus Aurelius on life being \"more like wrestling than dancing\", Seneca's \"Fire tests gold\", Roosevelt's man in the arena \"marred by dust and sweat and blood\", a Spartan king on not asking how many the enemy are, and the Hagakure."
  ]
 },
 {
  "version": "1.154.0",
  "date": "2026-12-03",
  "title": "Warrior of the day on your lock screen",
  "items": [
   "New on the phone's lock screen: Warrior of the day. A card with a picture of a warrior and a quote, both new each day. It sits under Now and next. Move it or switch it off in Settings → Home & lock screen.",
   "93 pictures, so three months go by before one comes back: 1860s samurai photographs and Japanese warrior prints, Spartans and Greek hoplites, Romans, knights, Vikings, Joan of Arc, Mongols, Māori, Zulu, Highlanders, winged hussars and more. Each is public domain or CC0, from Wikimedia Commons, and is named under the quote with its painter or photographer.",
   "The quote matches the picture where it can: Musashi with a samurai, the Hávamál with a Viking, a Spartan saying with a hoplite. Other days bring Marcus Aurelius, Seneca, Epictetus, Sun Tzu and more, each with where it comes from.",
   "Everything ships inside the app, so it shows with no internet and your PC off."
  ]
 },
 {
  "version": "1.153.0",
  "date": "2026-12-03",
  "title": "The craving breaker, one tap from the lock screen",
  "items": [
   "New: Craving? Ride it out. When a craving hits, for anything, one tap opens it with no questions first. It starts a 10-minute timer with a slow breath (in for 4, out for 6), because a craving rises, peaks and fades like a wave. Need longer? +5 minutes.",
   "See it for what it is: a short reframe, different each time, built on Allen Carr's ideas. The craving is the last dose wearing off, not a need, and you aren't giving anything up. Tap Another for the next one.",
   "Do one now: things shown to cut cravings, each with why it works. Move for 5 minutes, leave the room, picture a place you love in detail, play a puzzle game, cold water, a glass of water, text someone, or do the next small thing on your plan.",
   "Play it forward: where giving in leads, and where riding it out leads.",
   "Then It passed or I gave in. Pick what set it off if you like (hungry, angry, lonely, tired, bored, stressed...), and write a one-line if-then plan for next time. It shows at the top the next time a craving hits.",
   "It counts how many cravings you've beaten, how many this week, and how many days since the last slip. A slip is logged without shame. Your log syncs between your PCs, phone and the web.",
   "On the phone's lock screen: a \"Craving? Ride it out\" button (Settings → Home & lock screen to move or hide it). On the PC and on the web: the wave button in the top bar."
  ]
 },
 {
  "version": "1.152.0",
  "date": "2026-12-03",
  "title": "Onyx on the web shows your calendar even when its Google sign-in has run out",
  "items": [
   "Fixed: Onyx on the web showed an empty calendar once its Google sign-in ran out. It couldn't read your calendar, and it couldn't fetch the PC's renewed sign-in from Google Drive either, because that needs a sign-in too. It also had no saved copy to show.",
   "The saved copy of your calendars and task lists now syncs through Google Drive between your PCs, phones and browsers. Any of them can show what the last device read, marked as a saved copy, while its own sign-in is out of date.",
   "Renewing keeps everything. When the sign-in runs out, the bar at the top says so, and Settings shows how to renew it. On your PC, open Settings → Desktops and copy the setup link under Onyx on the web. Open it in the browser, or paste it there, and type the sync code. Nothing kept in the browser is lost. A browser set up with its own Google sign-in can also just sign in with Google again."
  ]
 },
 {
  "version": "1.151.0",
  "date": "2026-12-01",
  "title": "Tasks added on the phone are never lost on the way to the PC",
  "items": [
   "Fixed: tasks added on the phone while the PC was out of reach could vanish once the phone reached it. If the PC said the task's list didn't exist, the phone took that as \"already deleted\" and quietly dropped the task. Now the task goes to your default task list instead. Blocks work the same way, going to your default calendar.",
   "Anything you add on the phone that the PC turns down now stays on the phone, marked \"Not saved\" in red. A Try again button sends it again, and Onyx reminds you when you open it. Before, it was dropped after a short message.",
   "When the PC's Google sign-in has expired, changes from the phone now wait on the phone instead of being turned down. The phone tells you once to sign in again on the PC, and they sync after that."
  ]
 },
 {
  "version": "1.150.0",
  "date": "2026-11-29",
  "title": "Your wake-up and bedtime as lines across the calendar",
  "items": [
   "Wake-up and bedtime now show on the calendar: a red line at your wake-up time and a purple one at bedtime, straight across every day, like the line for now. They're dashed while that alarm is off.",
   "Drag a line to change its time, in 15-minute steps (on the phone, drag it by its chip in the hours). Undo puts it back.",
   "Click a line for its card: the time, the alarm on your phone, the morning note (wake-up), the plan from your review (today's, or tomorrow's at bedtime), and a button that opens the review.",
   "Settings > General, under Wake-up and bedtime: \"Show them on the calendar\" turns the lines off or on, and the times can be set with the alarms off.",
   "Your wake-up and bedtime times now sync between your PCs and the phone through Google Drive."
  ]
 },
 {
  "version": "1.149.0",
  "date": "2026-11-28",
  "title": "A note on the wake-up screen, and the phone's lock screen and widgets with the PC off",
  "items": [
   "A note for the morning (Settings > General, under Wake up): it shows on the wake-up alarm's screen, above today's plan, every morning until you change it.",
   "With Work without the PC on (Google Drive), the phone's lock screen, Onyx Home, the alarm screen and the home-screen widgets now show your blocks and reminders while the PC is off or out of reach, on any Wi-Fi or mobile data. The phone makes them from its own synced copy whenever Onyx syncs, after a change on the phone, and as the app goes to the background.",
   "The widgets say \"Synced through Google Drive\" instead of \"Can't reach the PC\" when that is where their data came from.",
   "Fixed: changing the wake-up and bedtime alarms on the phone didn't save."
  ]
 },
 {
  "version": "1.148.0",
  "date": "2026-11-28",
  "title": "Wake-up and bedtime alarms that open your review",
  "items": [
   "Wake-up and bedtime alarms (Settings > General): every day at the times you set (6:00 and 23:00 to start). Your phone rings full screen over the lock screen until you press a button, even with Onyx closed.",
   "The morning alarm shows today's plan from last night's review; turning it off unlocks and opens that review. The bedtime alarm asks the three questions and opens tonight's review.",
   "On the PC, Onyx comes forward with the same review open at the same times.",
   "Alarms always show over the lock screen now: entries set to Alarm, Hyperfocus's stop, wake-up and bedtime. \"Full-screen pop-ups\" only decides the alarms for everything as it starts.",
   "Onyx's lock screen shows your next alarm under the date.",
   "If Android hasn't let Onyx fill the lock screen, Settings shows an Allow button."
  ]
 },
 {
  "version": "1.147.0",
  "date": "2026-11-28",
  "title": "The quote gets its own line on a narrower window",
  "items": [
   "On a window too narrow for the quote to fit in the top bar (under about 300 px of room there), it goes on a thin line of its own just under the top bar, as on the phone. Before, it was squeezed down to a few words.",
   "It moves back into the top bar when the window is wide enough again."
  ]
 },
 {
  "version": "1.146.0",
  "date": "2026-11-27",
  "title": "Proof of starts, and a quote in the top bar",
  "items": [
   "Proof of starts: the after-action review now opens with \"Your proof\", the record of what you actually did. It shows how many of the last 7 days you showed up, how many blocks and tasks you got done, and your time in Hyperfocus. Fourteen dots show the last two weeks, filled on each day you showed up (hover for that day), plus the comebacks after a day off. It never counts misses: a day off just isn't filled.",
   "On the lock screen, the plan card shows the same record under today's plan. With no plan, it shows \"Your proof\" on its own.",
   "Tasks you tick off in Onyx now go on the record too, along with blocks and Hyperfocus sessions, and the record syncs between your devices.",
   "Quotes in the top bar: a line on action and effort from leaders, builders, athletes, soldiers and philosophers, over 150 of them. A new one fades in from the left each time you look: when Onyx opens, comes back to the front, or moves to another view or week.",
   "The quotes are in a serif face with the name in small caps. Each fits the space there is, two lines at most, and none repeats until all have shown. Click for another, and hover to read where it comes from. On the phone it sits in a thin line under the top bar.",
   "Every quote is checked for who really said it. Famous lines that are misattributed online were left out, and where a well-known line is really someone else's wording, it says so.",
   "Settings → General → Quotes in the top bar turns them off."
  ]
 },
 {
  "version": "1.145.0",
  "date": "2026-11-26",
  "title": "Today's plan and Unstick on the lock screen",
  "items": [
   "Today's plan on the lock screen: the plan from last night's after-action review shows on Onyx's lock screen. Tap it to unlock and open the whole review. From 7 pm, if today's review isn't written yet, the card asks for it instead, and a tap opens it ready to write. With no plan, the card doesn't show.",
   "Unstick on the lock screen: two buttons. \"⚡ Unstick\" opens the kit; \"Don't make me choose\" goes straight to its three steps. Each unlocks first, then opens Onyx there.",
   "Both are parts of the lock screen editor (Settings → Home & lock screen), to move or switch off like the rest. On a layout you saved before, they go in where they belong: today's plan under Now and next, Unstick under Today. Before, a new part went to the bottom.",
   "The phone reads the reviews from your PC along with the rest of the lock screen."
  ]
 },
 {
  "version": "1.144.0",
  "date": "2026-11-26",
  "title": "Unstick, for when you can't make yourself start, and a new whiteboard icon",
  "items": [
   "Unstick: the orange bolt in the top bar (on the phone, in the top strip) opens your Unstick Field Kit inside Onyx. For when you know what to do and your brain won't hand over the keys.",
   "\"Don't make me choose\": three steps, no decisions. A minute of long-exhale breathing, the tiniest first movement, then five minutes on it.",
   "\"What's in the way right now?\": pick from Can't start, Too much, Dreading it, No energy, Can't make myself care, Keep drifting, Losing time, Can't stop or switch, and Beating myself up. Each gives technique cards in order: do the first, and try the next only if it doesn't move you. Every card says how strong its evidence is, why it works, and its sources.",
   "Tools built in:",
   "A timer (2, 5, 10 or 25 minutes). It keeps going if you close Unstick, then chimes: stop or keep going, both count.",
   "A breathing guide.",
   "A step shrinker. It shows the step to do now, puts a smaller step in front when you press \"Still too big\", and can save the task with its first steps to your tasks.",
   "The whiteboard has a new icon: a board on its stand with a line drawn on it."
  ]
 },
 {
  "version": "1.143.0",
  "date": "2026-11-26",
  "title": "A daily after-action review, and today's progress under the pills",
  "items": [
   "After-action review: at the end of a day, three short answers: What did I do? What could go better? Plan for tomorrow. \"What did I do?\" starts filled in with what you ticked off, and the review lists what was planned but not done.",
   "The next day, the top bar shows a \"Today's plan\" chip with the first line of last night's plan. Hover to read it all, and click to open the review with the plan highlighted. Today's review shows that plan at the top, so you can compare.",
   "From 7 pm the chip turns amber and asks for today's review. You can step back and forward through earlier days, and Ctrl+Enter saves. Reviews sync between your PC and phone; on the phone, the flag in the top strip opens it.",
   "Today's progress: a thin green bar under the Now/Next pills fills as you tick off today's blocks and tasks. Hover it for \"3 of 7 done today\". All-day calendar entries, like holidays, don't count."
  ]
 },
 {
  "version": "1.142.0",
  "date": "2026-11-26",
  "title": "The Onyx lock screen every time the phone wakes",
  "items": [
   "The Onyx panel now comes up every time the screen turns on while the phone is locked. Before, it showed only about half the time, and the phone's own lock screen showed instead.",
   "The cause: the panel closed itself every time the screen went off. When you woke the phone soon after, the request to show it again reached the copy that was still closing, and it went away with it.",
   "The panel now stays while the phone is locked, so it is already there when the screen comes back on, and it still refreshes each time. It goes as soon as the phone is unlocked, or if the lock-screen panel is switched off.",
   "As a safety net, a moment after the screen turns on Onyx checks that the panel came up and asks for it again if it didn't. It never comes back over the PIN pad once you've swiped it away."
  ]
 },
 {
  "version": "1.141.0",
  "date": "2026-11-26",
  "title": "The calendar never goes blank",
  "items": [
   "When a calendar can't be read (a sign-in that expired, no network), Onyx now shows its saved copy instead of nothing. Each calendar's entries are kept as last read, from a few days back to about two months ahead, and the coming six weeks are read in the background every half hour so the copy is always far ahead.",
   "Repeats carry on: past the last day that was read, each repeating entry goes on by its own rule, so something that happens every day is there every day.",
   "Task lists do the same: a list that can't be read shows as it was last read.",
   "A bar under the top bar stays while this is happening. It says which account is showing a saved copy and from when, or that an account isn't showing at all, and why. It has a button to sign in again (on the phone, how to fix it). Entries from a saved copy are drawn slightly faded and striped, and can't be edited until the calendar can be read again.",
   "The saved copy stays on each device and is not synced."
  ]
 },
 {
  "version": "1.140.0",
  "date": "2026-11-23",
  "title": "Sticky notes on your desktop",
  "items": [
   "Sticky notes: small notes of their own, set anywhere on the desktop, for thoughts, ideas and quick lists. Make one with the new note button in the top bar, Ctrl+Alt+N from anywhere, or the tray menu.",
   "Six bright colours, picked from the dot on the note's bar. Each new note takes the next colour along, so notes side by side are easy to tell apart.",
   "Notes save as you type, and come back where you left them when Onyx starts. A note on a screen that is gone comes back on the main one.",
   "Lists: start a line with - (or 1., or [ ]) and Enter carries the list on. Enter on an empty item ends it.",
   "Notes are not tasks, but can become them: Make task (Ctrl+Enter) turns the lines you select into one task each, or with nothing selected the whole note into one task, named by its first line with the rest as its notes.",
   "The pin keeps a note on top of other windows. Show sticky notes (in the tray, or right-click the top bar button) brings them all to the front. The X deletes a note, after asking if it has anything in it.",
   "Notes are kept on this PC only."
  ]
 },
 {
  "version": "1.139.0",
  "date": "2026-11-22",
  "title": "Eye breaks, the 20-20-20 rule on a timer",
  "items": [
   "Eye breaks: every 20 minutes at the screen, a small card in the corner tells you to look at something 20 feet (6 m) away and blink, and counts down 20 seconds. It shows without taking the keyboard, and closes by itself.",
   "Each hour, a card suggests a 5-minute break away from screens, with a 5-minute countdown when you start it.",
   "Only time at the screen counts. Being away from the mouse and keyboard for 20 seconds counts as the look-away, and 5 minutes away (or the PC locked or asleep) counts as the longer break.",
   "Settings → General → Eye breaks: turn it on or off, choose 15 to 45 minutes and how often the longer break comes, and press Try it to see the card. Snooze brings it back in 5 minutes (the longer break in 10).",
   "Based on the 20-20-20 rule eye doctors give (American Optometric Association), a 2023 trial where reminders cut eye strain symptoms, and NIOSH studies of short hourly breaks in screen work."
  ]
 },
 {
  "version": "1.138.0",
  "date": "2026-11-22",
  "title": "Sign in again from the top of Settings, and the bridge screen covers every screen",
  "items": [
   "An expired Google or Outlook sign-in now shows a \"Sign in again\" card at the very top of Settings, on the PC and the phone. On the PC it has the button that signs you in; the phone says where to do it on the PC.",
   "The \"sign-in expired\" error now has a Sign in button that opens it.",
   "On the phone, Sync & accounts is the first group in Settings.",
   "The Hemingway bridge screen now covers every screen of your PC, not just the one Onyx is on. \"I'm back\" on any of them ends it everywhere."
  ]
 },
 {
  "version": "1.137.0",
  "date": "2026-11-21",
  "title": "The bridge screen, where you left off over the whole screen",
  "items": [
   "A new bridge button in the top bar (on the phone, in the strip of buttons) opens \"Leave a bridge\". Write what is half done and exactly what to do next, pick the task it is about if you like, and press Cover my screen. With a task picked and your Claude key set, Think of one writes it for you.",
   "The message then fills the whole screen in large type, with the task and when you left. On the PC, Onyx comes to the front and goes full screen.",
   "It stays up until you press I'm back, even if Onyx or the PC restarts in between. Hyperfocus on it takes you straight into a session on that task, and Edit changes the message.",
   "A task's Bridge row has a Cover screen button too, which puts that bridge over the screen at once.",
   "With a task picked, the message is also kept as that task's bridge, so it shows under the task in your list."
  ]
 },
 {
  "version": "1.136.0",
  "date": "2026-11-17",
  "title": "Hemingway bridges on your tasks",
  "items": [
   "A task's window has a new Bridge row: the next small step to pick up with, so starting again is easy. Type your own, or tap Think of one and Claude writes one from the task, its notes and its checklist (Another gives a different one).",
   "A task with a bridge shows it under its name in your task list.",
   "Hyperfocus on that task starts from its bridge as the first step.",
   "When a Hyperfocus session on a task ends, the Next step you write becomes that task's bridge.",
   "Bridges are kept in Onyx and follow your linked desktops and your phone. A bridge goes away when its task is deleted, and you can clear one by emptying the box."
  ]
 },
 {
  "version": "1.135.0",
  "date": "2026-11-17",
  "title": "The board's bar folds away on the phone, so you can read your board",
  "items": [
   "Phone: the bar over a board folds into one slim row, with the board's name, the hand, pencil and eraser, and a button to unfold it. Folded, the To do today and Next strips are hidden too, so the board fills the screen.",
   "Tap the arrow at the right of the row to get Add, Plan it, the route summary, Route and zoom back. Onyx remembers whether you left it folded. It starts folded.",
   "On the PC the board's bar is as it was."
  ]
 },
 {
  "version": "1.134.1",
  "date": "2026-11-17",
  "title": "Hey Claude never makes small talk a task, and speaks in English",
  "items": [
   "Fixed: with Onyx on the PC older than 1.134, the phone took \"Hey Claude, what's up\" as a task. Now only a plain request (\"remind me to…\", \"add…\") becomes a task there, and anything else gets \"update Onyx on your PC to talk with me\".",
   "Fixed: Hey Claude's answers could be read in another language's voice. They're now spoken in English, in the best English voice on the phone that works offline."
  ]
 },
 {
  "version": "1.134.0",
  "date": "2026-11-17",
  "title": "Hey Claude talks with you, and adds a task only when you ask",
  "items": [
   "Hey Claude is now a voice assistant. Talk with it as you would with Siri: ask a question, ask what's on your day, ask for the news or the weather. It answers out loud, and doesn't turn everything you say into a task.",
   "It adds a task only when you ask: \"Hey Claude, remind me to call the dentist tomorrow at three\". It tells you what it added, and Undo is on the notification. If it isn't sure you wanted a task, it asks.",
   "After it answers, just reply. It listens a few more seconds, with no need to say \"Hey Claude\" again, and remembers what you said until the conversation has been quiet for a few minutes. It doesn't hear itself while it speaks, and music dips under its voice.",
   "It can look at your calendar (\"what have I got on Friday?\") and search the web for things that change.",
   "New switch, in Settings → Hey Claude: Speak answers. Turn it off to get the answers only as a notification.",
   "Talking needs your Claude key (Keys & accounts on your PC), and \"Talk with Claude\" turned on. Without the key it still adds tasks, as before. With your PC out of reach, a plain task waits on the phone as before, and other questions get \"I can't reach your PC\"."
  ]
 },
 {
  "version": "1.133.0",
  "date": "2026-11-16",
  "title": "The lock screen's calendar in four parts you move apart, and a Calendar button on the phone - Lock screen: Now and next, Goals, Add a task and Today are now separate parts. Drag each one, or move it up or down, in Settings → Home & lock screen, and switch each on or off on its own. Your layout keeps its place: the four start where the calendar was, and stay hidden if it was hidden. - Phone: a Calendar button in the top bar takes you back to the calendar from the globe, a board or a drawer, and is lit while the calendar shows.",
  "items": [
   "Lock screen: Now and next, Goals, Add a task and Today are now separate parts. Drag each one, or move it up or down, in Settings → Home & lock screen, and switch each on or off on its own. Your layout keeps its place: the four start where the calendar was, and stay hidden if it was hidden.",
   "Phone: a Calendar button in the top bar takes you back to the calendar from the globe, a board or a drawer, and is lit while the calendar shows."
  ]
 },
 {
  "version": "1.132.0",
  "date": "2026-11-15",
  "title": "My YouTube in the News panel: your playlists, and YouTube itself to browse",
  "items": [
   "The News panel has two views now: News, and My YouTube. My YouTube shows your YouTube playlists (and your liked videos). Pick one and it plays in the panel, one video after another, with its videos listed under the player.",
   "To see them, press Connect YouTube once on the PC. You sign in in your browser and allow YouTube (read only). It is added to a Google account you already have in Onyx, and your calendar stays connected as it is. The phone shows the same playlists, read through the PC.",
   "Browse YouTube opens YouTube itself in a window of Onyx's own: search, your subscriptions, everything. Sign in there once and it stays signed in. On the phone it opens the YouTube app."
  ]
 },
 {
  "version": "1.131.0",
  "date": "2026-11-15",
  "title": "The music on the lock screen: drag through the song, and jump back or forward",
  "items": [
   "The music card on Onyx's lock screen has a bar to drag through the song, with the time played and how long it is. It moves along as the song plays.",
   "Its buttons: back 15 seconds, previous song, play or pause, next song, and forward 15 seconds. Previous and next are always there now (before, some apps did not get them).",
   "A tap on the picture or the song's name still unlocks and opens the app; the bar and the buttons work without unlocking."
  ]
 },
 {
  "version": "1.130.1",
  "date": "2026-11-14",
  "title": "Boards: an optional step made from a pasted list no longer overlaps the card below it",
  "items": [
   "On a board made from a list, an optional step's Run / Skip / Drop buttons wrapped onto a second line, and the card ran over the next one. The question now sits on its own line with the three buttons under it, and the list leaves room for them."
  ]
 },
 {
  "version": "1.130.0",
  "date": "2026-11-14",
  "title": "Boards: optional steps, and room for long details on every card",
  "items": [
   "New card: Optional. It is a step you might do, with a dashed edge so it stands out. On the card (and in its panel) pick Run, Skip or Drop: Run puts it on the plan like any step, Skip leaves it out this time, and Drop leaves it out for good. Either way the route goes on past it. Until you pick, it glows like a decision still to make, the bar counts it, and Plan it says it is left out.",
   "Pasting a list: a line that starts with \"Optional\" (like \"Optional: hook test\") becomes an optional step.",
   "A card's details now hold up to 100,000 characters (it was 4,000). Past 80,000, the editor shows how much is written. If a card ever has more than a card keeps, the board is not saved and you are told which card, instead of the end being cut off.",
   "A long sticky note shows its first lines on the board; all of it is in its panel."
  ]
 },
 {
  "version": "1.129.1",
  "date": "2026-11-12",
  "title": "Boards: picking a way at a decision no longer moves the view",
  "items": [
   "With a card picked and its panel open, picking a way at a decision (on the card or in the panel) or ticking a box used to pull the view back to the picked card, away from where you had moved it. The view now stays where you left it. Picking a card still brings it into view when part of it is out of sight."
  ]
 },
 {
  "version": "1.129.0",
  "date": "2026-11-09",
  "title": "Magic add is now Adaptive Add, and it works fully without AI or an API key",
  "items": [
   "Magic add is called Adaptive Add everywhere: the sidebar button, Adaptive Add tasks and Adaptive Add goal, the Plan buttons, the board's Find time, tooltips, undo and the tool other apps use. Its sparkles are gone; it has an icon of its own, a day with blocks fitted in.",
   "Without a Claude key it plans just as well from what you type. A length written in the line (\"45 min\", \"an hour and a half\") stands. Otherwise it is how long the same kind of thing took before (your blocks of the last four weeks and tasks with a length, so \"Gym\" takes as long as your \"Gym session\" blocks), or else a guess from the words. Then everything is fitted into your free time.",
   "The \"add a Claude key for better estimates\" lines are gone.",
   "A webpage or Notion page read into it no longer needs a key: its own list of steps (or its headings) become the tasks, in order, each linked back to the page.",
   "Adaptive Add goal works without a key too: list the steps (an outline or a pasted list) and Onyx spreads them out until the target date, each at a free time, with lengths from their words. The Breakdown hammers only show when Claude writes the steps.",
   "Reading a picture is the one thing that needs Claude. Without a key, Picture says so plainly and offers to type or paste what it says instead."
  ]
 },
 {
  "version": "1.128.0",
  "date": "2026-11-09",
  "title": "A clearer + sheet: choose a block, Find time or a time chunk, and it fits the phone at any text size",
  "items": [
   "The + button opens with three big choices at the top: Block (you pick the time), Find time (Onyx fits it into your free time) and Time chunk (time set aside for one category). A line under them says what the one you picked does.",
   "Time chunks can be added from the + button now, with their category, colour, name, day and hours, and Repeat, the same as the chunk window on the calendar.",
   "A block shows only what it needs first: what it is, when, and which calendar. Colour, repeat, tasks, links, notes, tags, Breakdown, Pomodoro, travel, reminders and \"Just to keep in mind\" are under More options.",
   "Each part has its name above it (What, When, Calendar…), and one button at the bottom adds it.",
   "On the phone the day has a line of its own and the start and end times share the next one, so nothing wraps oddly or runs off the screen, even with large system text. Text boxes use 16px text, and the keyboard no longer pops up the moment the sheet opens."
  ]
 },
 {
  "version": "1.127.0",
  "date": "2026-11-08",
  "title": "Boards: hold Ctrl to snap a card to the grid, and Shift to pick several cards at once",
  "items": [
   "Hold Ctrl while you drag a card on a board (Cmd on a Mac), and it snaps to a grid. The grid shows faintly while you hold it, so cards line up neatly. Let go of Ctrl to place it freely again.",
   "Hold Shift and drag on an empty part of the board to draw a box. Every card it touches is picked. Shift-click a card to add it to the ones picked, or take it out.",
   "Drag any of the picked cards and they all move together, the same way. Ctrl snaps them to the grid too. One Undo puts them all back where they were.",
   "While cards are picked, a bar over the board says how many, with Tick them off (or Untick them), Delete and ×. Delete (or the Delete key) takes them all off the board with their arrows, and Undo brings them back.",
   "Escape, a click on an empty part of the board, or a plain click on one card lets go of the others."
  ]
 },
 {
  "version": "1.126.0",
  "date": "2026-11-08",
  "title": "The blocker is part of the doomscroll saver now, and daily limits take your own websites and apps",
  "items": [
   "Settings → Doomscroll saver is now one place for staying off distractions: the card in the corner, Daily limits, and the Blocker's lists below them. It sits in the Focus group, on the phone, the PC and Onyx on the web.",
   "On the PC and the web, the page has the Blocker and a note that the card and the daily limits are set in the phone app. Searching Settings for \"Blocker\", or any of its settings, still takes you there.",
   "Daily limits has a new \"Add your own\" box. Type a website, or pick any app on your phone. Each one gets its own limit, 30 minutes to start, which you can change.",
   "What you add shows today's time like the rest. Once its time is used up, the phone covers it until midnight. The × beside it takes it off.",
   "If you type a site Onyx already knows, like m.youtube.com, it sets the limit on YouTube instead of adding a second entry.",
   "The blocker on the phone uses the same Accessibility switch as the saver, so the page asks for it once, at the top."
  ]
 },
 {
  "version": "1.125.0",
  "date": "2026-11-08",
  "title": "Draw on boards with a pencil and an eraser, and a tick box on every card",
  "items": [
   "Draw on a board: the bar above it has Move, Pencil and Eraser. With the pencil, drag anywhere on the board to draw. Your drawing sits behind the cards and arrows, and moves and zooms with them. On the phone, draw with a finger; two fingers still zoom.",
   "Tap the round colour button to choose the pencil's colour. Go round the wheel for the colour and in towards the middle for a paler one. Use the slider to make it darker, or tap one of the ready-made colours, or type a colour code. You can pick a size there too: Fine, Pen, Thick or Marker. Onyx keeps the colour and size on that device.",
   "The eraser rubs out just what it passes over, so a line can be cut in two. The undo button beside the tools takes back the last line or rub-out. \"Clear the drawing\", in the colour window, takes it all off, and Undo brings it back.",
   "Escape (or the phone's back button) puts the pencil down and goes back to moving cards about.",
   "Every card now has a tick box at its top right: steps, goals, decisions and notes. Tap it to tick the card off, or untick it. A ticked card is crossed out and dimmed. It doesn't open the card or pick it up. Done is also in each card's panel.",
   "The drawing is kept with the board and synced to your other PCs, your phone and Onyx on the web."
  ]
 },
 {
  "version": "1.124.1",
  "date": "2026-11-08",
  "title": "The column of hours no longer gets stuck too wide on the phone",
  "items": [
   "Sometimes on the phone, the column of hours at the left of the calendar became very wide and squeezed the days into half the screen until Onyx was restarted. It now keeps the width its hours need. If anything ever makes it wider for a moment, it goes back on its own."
  ]
 },
 {
  "version": "1.124.0",
  "date": "2026-11-08",
  "title": "Time chunks pick out like blocks, with bars to drag, and a colour of their own",
  "items": [
   "Tapping a time chunk (its band, or the left half of its time) now picks it out the way a block is: a white outline, with a bar above it and below it. It no longer opens its window on the first tap.",
   "Drag the bars to change when it starts or ends, a quarter hour at a time. Drag its band to move it. A chunk on one day can move to another day shown; one that repeats keeps its days and changes its hours on every day of it. One Undo puts it back.",
   "Tap it again (or double-click it on the PC) to open its window. A press anywhere else, or Esc, lets it go. Picking a block lets a picked chunk go, and the other way round.",
   "A chunk's window has a colour row like a block's: its category's colour, or one of its own from the same palette."
  ]
 },
 {
  "version": "1.123.0",
  "date": "2026-11-08",
  "title": "A board card's panel — click a step to read all of it beside the board, and change it there",
  "items": [
   "Click a card on a board and all of it shows in a panel beside the board: its full name, how long it takes, whether it is done or in your calendar, and every detail. Details from a spreadsheet, like Who, What to do, Output and Choices, each get their own heading, so long steps are easy to read. On the phone the panel is a sheet along the bottom.",
   "The card's options are along the foot of the panel: Add to calendar, Edit, Next, Done, Copy and Delete. The small toolbar that sat over the card, and could cover the cards above it, is gone.",
   "Double-click a card (tap it again on the phone), or press Edit, and you change it in the same panel. The details box fills the panel, so there is room to write, and nothing is cut off at the edge of the window any more. Changes are kept as you type. Save goes back to reading it.",
   "Drag the panel's left edge to make it wider or narrower, and Onyx keeps that width. The board slides so the card you picked stays in view beside the panel.",
   "Escape (or the phone's back button) goes back a step: out of changing the card, then the panel closes, then off the board.",
   "Fixed: picking a card at the edge of the board could leave the cards out of step with where you were looking.",
   "A board taller than the window now starts at its top when it is fitted to the view, where its columns begin."
  ]
 },
 {
  "version": "1.122.0",
  "date": "2026-11-08",
  "title": "Boards from a list go in columns, each goal at the top of its own column",
  "items": [
   "A list pasted onto a board, or sent with an onyx://board link, now goes down in columns. Each heading row (\"PHASE 1: BRAND FOUNDATION\", \"Launch:\", \"# Week 2\") starts a new column with its goal at the top and its steps under it. Before, each heading started a row.",
   "The arrows still join every card to the next in order. From the end of one column to the goal at the top of the next, the arrow runs up the gap between the columns, so it never goes over a card. A column longer than ten cards carries on at the top of the next one.",
   "Step numbers like 0.1, 2.3b or D1 in a spreadsheet's first column now stay with their step's name (\"0.1 Market gap search\"), with the other columns in the details. Plain numbers work as before (\"6b. Brand foundation\").",
   "Cards are spaced by how long their names are, so long names don't run into the card below."
  ]
 },
 {
  "version": "1.121.0",
  "date": "2026-11-08",
  "title": "Blocks just to keep in mind — on the calendar, with no tick, never shown as next",
  "items": [
   "New in a block's window: \"Just to keep in mind\". Use it for things to be aware of rather than to do, like meal hours, a time frame or something that repeats. The block stays on your calendar, drawn lighter with a dashed edge.",
   "A block like this has no tick circle and no Complete button.",
   "It is never shown as next: not in the Next bar at the top, not in the \"starting soon\" reminders or popups, and it doesn't ring the phone's alarm as it starts. Hyperfocus doesn't count it as the next thing either.",
   "On the phone it stays out of Now and Next on the lock screen and Onyx Home, out of their list of what's left today and tomorrow, and out of the small widget's \"next\". The day list widget and the calendar still show it.",
   "For a block that repeats, ticking it once covers every day of it. It's kept in Onyx and synced to your other PCs, your phone and Onyx on the web. It works on read-only calendars too."
  ]
 },
 {
  "version": "1.120.0",
  "date": "2026-11-08",
  "title": "Time chunks — part of a day set aside for a category, behind the blocks and tasks that fit inside it",
  "items": [
   "New: time chunks. Set aside part of a day for one category, like Study on weekday mornings or Admin on Friday afternoons. A chunk sits behind that day's blocks and tasks, tinted in its category's colour, with its name on a band down its left side.",
   "To make one, drag down the left half of a day in the Day, 3-day or Week view, or click there to make a one-hour chunk. The right half still makes a block, as before. On the PC, the half-hour under the pointer shows which one a click there makes. On the phone, press and hold on the left half.",
   "A chunk's category is one of your tags, or a new one you type. You can give it a name and set it to repeat: every day, on certain weekdays, monthly or yearly, with a last day if you want one. Dragging across several days gives the same hours on each of them.",
   "Blocks and tasks fit inside a chunk. A block you make inside one starts with its category's tag.",
   "Click a chunk's band to see how much of that day is planned and what's in it. \"Fill with tasks\" puts that category's open tasks that have no time yet into the free time, soonest due first. Each task takes its own length, or half an hour if it has none. One Undo takes them all out again.",
   "You can change a chunk, skip one day of it or delete it from the same window. Chunks are kept in Onyx and synced to your other PCs, your phone and Onyx on the web. They are never sent to Google or Outlook. If you make one on the phone while the PC is out of reach, it goes through once the PC is back."
  ]
 },
 {
  "version": "1.119.0",
  "date": "2026-11-08",
  "title": "Your own pictures as shortcut icons on the lock screen and Onyx Home",
  "items": [
   "A shortcut on the lock screen or Onyx Home can now have a picture of your own as its icon, not just an emoji. In Settings → Home & lock screen, add or edit a shortcut and tap Upload image.",
   "Pick any picture on your phone: JPEG, PNG, WebP, GIF (its first frame), BMP, HEIC (Android 9 and later) or SVG. Onyx cuts it to a square around its middle and keeps a small copy on the phone, so it still shows if you delete the original.",
   "The picture shows wherever the emoji did: the big, wide and small tiles, the pills, and the editor's picture and list of shortcuts.",
   "To go back, tap Use an emoji (the emoji you had comes back) or Remove (no icon of its own; an app shortcut shows the app's icon).",
   "If the picture is ever missing from the phone, the shortcut shows its emoji instead."
  ]
 },
 {
  "version": "1.118.0",
  "date": "2026-11-08",
  "title": "The blocker — lists of sites, PC apps and phone apps, on by schedule, by hand or during Hyperfocus",
  "items": [
   "New in Settings: Blocker. Make lists of websites, apps on your PC and apps on your phone to keep closed. The same lists are on your PC, your phone and Onyx on the web.",
   "Each list can come on by itself at the times you set: pick the days, a start and an end, and add as many times as you like. A time that ends before it starts runs past midnight.",
   "Or switch a list on yourself: until you switch it off, or for 30 minutes, 1, 2 or 4 hours. Switching it off in the middle of a scheduled time keeps it off until that time is over. A list can also come on while a Hyperfocus session runs.",
   "Quick add puts in a site's addresses and its apps in one tap. Blocking a site covers every part of it, so youtube.com also blocks m.youtube.com and music.youtube.com. Web apps you installed from your browser are blocked by their site.",
   "On the PC, a blocked app is closed as it opens. One that is already open when its list comes on gets 30 seconds so you can save first. Blocked sites are turned away in Chrome, Edge and Firefox. To do that, Onyx sets Windows' own proxy setting for your account, only while a list with sites is on, and takes it away after. You can turn this off under \"Websites on this PC\". If you already use a proxy of your own, Onyx leaves it alone.",
   "On the phone, a blocked app or site is covered as soon as it opens, with a way back to Onyx and a way out. This works with the PC on or off. It needs Onyx's Accessibility switch, the same one the doomscroll saver uses. Settings → Blocker shows you how to turn it on."
  ]
 },
 {
  "version": "1.117.0",
  "date": "2026-11-07",
  "title": "Lock screen shortcuts as bento tiles; an editor picture drawn to scale from the lock screen's own cards",
  "items": [
   "Shortcuts on the lock screen are tiles now, fitted together like a bento box. The first is a big square showing what it opens (the app, the site, or audio). The rest fill in beside it: wide tiles when there are only a few, small squares when there are more. Every row is filled, with no gaps.",
   "To choose which one is big, drag it to the front in the lock screen editor. Each tile takes the size of the spot it lands in, as it will on the phone.",
   "Settings → Home & lock screen → Look has a new \"Shortcuts as\" setting: Tiles or Pills. The lock screen starts with Tiles. Onyx Home keeps its pills unless you change it.",
   "The editor's picture is drawn from what your lock screen shows right now: Now and Next with their times, your goals, the Add a task box with the notes still waiting, and the rest of today and tomorrow. It uses your phone's own screen size and text sizes, so things sit where they will on the phone.",
   "The picture scrolls like the lock screen does, and says which parts start below the first screen. Music and notifications, which only show at times, are drawn as outlines."
  ]
 },
 {
  "version": "1.116.0",
  "date": "2026-11-07",
  "title": "Boards from a pasted list or spreadsheet rows; onyx://board links on the PC",
  "items": [
   "Paste a list onto a board, and each line becomes a step, joined to the next in order.",
   "Rows copied from a spreadsheet work too. A step number in the first cell goes in front of the name, and the other cells become the step's details, under their column names.",
   "A line on its own in capitals, or ending with \":\", starts a new row of cards with a goal at its left. Each phase of a plan gets its own row.",
   "Find it under \"From a list\" in the boards menu or on an empty Boards page, or press Ctrl+V on a board. One Undo takes it all back off.",
   "On the PC, another app can hand Onyx a whole board with an onyx://board link."
  ]
 },
 {
  "version": "1.115.0",
  "date": "2026-11-07",
  "title": "A swipe that takes a thumb's arc; a phone start that never stays black",
  "items": [
   "Swiping left or right on the calendar now takes a thumb's natural arc. Before, a swipe only counted when it began almost perfectly sideways, so many swipes did nothing at all. A swipe that starts as a scroll and then sweeps sideways turns the days too, and scrolling up and down still just scrolls.",
   "A copy of a block left behind by an interrupted drag could stop every swipe until the app was restarted. It no longer does.",
   "Opening the app with your PC out of reach no longer leaves a black screen. A start that takes more than a moment says what it's waiting for, like \"Looking for your PC…\". When your PC is slow to answer, the calendar opens with what was saved after a few seconds, then catches up once the PC answers. A start that runs long offers \"Open with what's saved\" and Reload.",
   "Neither the phone's own saved data nor an answer from Android that never comes can hold the start up for good anymore.",
   "A start that was slow or never finished is sent to your PC the next time it's in reach, with how long each step took, so the cause can be found."
  ]
 },
 {
  "version": "1.114.0",
  "date": "2026-11-06",
  "title": "Hey Claude, a wake phrase on the phone that adds what you say as a task",
  "items": [
   "New on the phone: Hey Claude. Say \"Hey Claude, call the dentist tomorrow at three\" and the task goes into your Onyx inbox, from Hey Claude, without touching the phone. Turn it on in Settings → Hey Claude (under This phone).",
   "Say it in one go, or say \"Hey Claude\", wait for the chime, then say the task. A second chime means it's added, and a notification shows what was added, with Undo. Say \"cancel\" after the chime to stop.",
   "The day, the time and how long are read out of what you say: \"tomorrow\", \"Friday\", \"in three days\", \"on the twelfth\", \"at half past four\", \"for two hours\". The time becomes the time Magic add aims for when it plans the task. With your Claude key, Claude reads it, so a misheard word or an odd way of saying the day is still understood. Without a key, Onyx reads it itself.",
   "The phone listens offline, with a speech model it downloads once (41 MB, Wi-Fi is best). No sound is sent, kept or recorded. Only the words you say after \"Hey Claude\" go to your PC (and to Claude, if that's on). While it listens, Android shows the microphone dot and Onyx's notification, with Turn off. It uses some battery.",
   "You can change the wake phrase (to \"Hey Onyx\", say) and turn the chimes off. It catches \"Hey Claude\" even when the phone hears \"Hey Cloud\", but only at the start of what you say, so a conversation about Claude won't add tasks.",
   "With your PC out of reach, what you said waits on the phone and goes to the PC when it's back. A PC still on an older Onyx gets it as a plain task, from Hey Claude.",
   "After the phone restarts, listening starts again the next time you open Onyx or its lock screen. Android only lets the microphone start while Onyx is in front."
  ]
 },
 {
  "version": "1.113.0",
  "date": "2026-11-06",
  "title": "Add to calendar for one step on a board; quieter toasts; an older PC told once",
  "items": [
   "Boards: tap a step and its first option is now Add to calendar. It puts just that one step in your calendar: pick the day and time (the next whole hour to start with), or tap Find time and Magic add fits it into your free time.",
   "A step added this way shows its day and time on its card, like the steps from Plan it, and Undo takes the block out again. Its button then says In calendar. Tapping it says when it's booked, with Show to go to it.",
   "The step you picked now has a soft glow around it, so it's clear which one the options are for. The card's own Add to calendar (in its editor) does the same as the button.",
   "The pop-ups along the bottom are smaller and quieter: a frosted note that fits its words, a coloured dot for a warning or an error instead of a coloured frame, and a tap puts one away.",
   "On the phone, when Onyx on your PC is older than the app, a change you made waited and the phone showed a red error about it every 15 seconds. Now it says once that the change will sync after your PC is updated (once per PC version, even after a restart). After that only the top bar says so, in grey: \"1 change waits for a PC update\".",
   "Plan it's two buttons no longer push past the edge of a narrow phone."
  ]
 },
 {
  "version": "1.112.0",
  "date": "2026-11-06",
  "title": "Rules of your own for a live Excel sheet, with a preview of every row",
  "items": [
   "A live Excel sheet can now follow rules you set, so it works with the sheet as you already keep it. In Settings → Calendars → Excel sheet (live), press Rules (or Set rules) beside a sheet. The rules open on their own when you add one.",
   "Which rows become blocks: add conditions on any column, like Status contains “Insert”, Onyx? is ticked, Day is a date from today on, or Hours is a number over 2. Rows can meet all of them or any of them. With no conditions, every row with a date is a block.",
   "Where things are: choose the column for the title, date, start time, end time, length, notes and place. A title can be words of your own mixed with columns, like {Job} for {Client}, or the same word on every block. A cell can hold both times, like 9–10:30am, and the length can be minutes or hours.",
   "When a cell is empty: a row with no time can be an all-day block or start at a time you set. A row with no end or length gets the minutes you choose. A row with no date can be left out, take the date of the row above (for sheets that write each day once), or go on today. Dates like 11/6 can be read month first or day first.",
   "A preview beside the rules shows every row and what it becomes: the block with its day and time, or why it was left out or couldn't be placed. It updates as you change things. You can also pick the tab and the row the headings are in, and a Row ID column that keeps a block the same when its title or time change.",
   "Dates and times that Excel formats as dates are now read as they show in Excel, including your own formats, lengths like [h]:mm, and Mac workbooks. \"Site\" counts as a heading for the place.",
   "A sheet whose dates Onyx can't find on its own is still added. Its rules open so you can show Onyx where the dates are."
  ]
 },
 {
  "version": "1.111.0",
  "date": "2026-11-06",
  "title": "The + sheet carries the whole block editor and Magic add; the Inbox joins the task list",
  "items": [
   "The + sheet on the phone now has both ways as tabs under what you type, and neither loses anything. Choose a time is the whole block editor, right in the sheet: the day and times, the calendar, all day, colour, repeat, tasks, links, notes, tags, breakdown, pomodoro, travel and reminders, with Hyperfocus and Add block. Find time is all of Magic add: pictures and links to read, the tasks waiting to be planned, the day, the hours, and the plan before anything is added.",
   "What you type carries over between the tabs, as does the day you picked. Choose a time names the block from your first line; with several lines it points you to Find time to plan them all. The sheet remembers which tab you used last.",
   "The Inbox is now part of your task list: notes from your lock screen and tasks your other apps sent wait in an Inbox section at the top. Each is a task like the others (tick it off, give it a day, open it, drag it onto the calendar), with Plan (Magic add) and Clear, plus Plan all for the lot. They no longer show up a second time under No date.",
   "How many are waiting now shows on the Tasks button, and the separate inbox button is gone, which leaves more room in the top bar. A new note's \"Open\" takes you to the Inbox in the list."
  ]
 },
 {
  "version": "1.110.0",
  "date": "2026-11-06",
  "title": "One Turn off for every alarm and alert; quick options on boards",
  "items": [
   "Fixed: the button on your lock screen did not stop an alarm that was going off. It only told your PC, so the phone kept ringing, and when the PC could not be reached it did nothing at all. Now the lock screen and Onyx Home show a big Turn off on whatever is going off (the alarm ringing, the Pi calling or reminding). It works at once, on the phone, whether or not your PC can be reached.",
   "Opening the app while anything is going off shows a bar across the top with one Turn off (Turn off all when there is more than one). It stops the phone's alarm, closes the PC's pop-ups and the due screen, and marks each one seen, so no more calls come about it.",
   "The alarm's own full-screen button is now Turn off, and it turns everything off with it. Onyx's lock screen panel no longer opens on top of the alarm's screen and hides its button.",
   "Leaving now and Done on the lock screen now work without the PC too. Your PC is told as soon as it can be reached, or by the app when you next open it.",
   "Boards: tap a card to pick it, and quick options come up over it: Edit, Next (Add a way on a decision), Done, Calendar, Copy and Delete, or Colour on a sticky note.",
   "Boards: press and hold a card to lift it and move it, or press and hold empty space to add a card right there. On the PC, right-click does the same. On a phone, a finger sliding across a card you haven't picked now moves the board, so a full board is easy to move around."
  ]
 },
 {
  "version": "1.109.0",
  "date": "2026-11-06",
  "title": "Boards, whiteboards for long workflows, planned into the calendar",
  "items": [
   "New: Boards. Tap the board button in the top bar (or press B on the PC) for a whiteboard where you lay out something big: steps (with how long each takes), decisions, goals and sticky notes, joined by arrows.",
   "Drag the background to move around, pinch (or Ctrl and the mouse wheel) to zoom, and drag a card to move it. Drag a card's + onto another card to join them, or onto empty space for a new step. Tap the + for the next step.",
   "A decision has the ways it can go (Yes and No, Rent and Buy, or names of your own). Tap the one you are taking, right on the card, and the route through the board lights up. Whatever is off the route is dimmed. One decision leads to the next, so you can lay out a whole tree of choices and see the way through it.",
   "Plan it puts the steps on the route in your calendar, each as a block of its own: one after another from a day and time (with an optional break between them, and undo), or handed to Magic add to fit into your free time. Each step then shows when it is booked.",
   "Boards sync between your PC and phone like the rest of Onyx. Start from the example board to see how it works."
  ]
 },
 {
  "version": "1.108.0",
  "date": "2026-11-06",
  "title": "A noise machine (on the phone, the lock screen and Onyx Home) and a draggable lock screen preview",
  "items": [
   "New: a noise machine. Tap the waves button in the top bar to play Hyperfocus's sounds on their own: brown, pink and white noise, rainforest rain, light rain and beach waves. Pick how loud, and a timer (15 minutes to 8 hours) if you want it to stop by itself.",
   "On the phone the app plays the sounds itself, from the files inside it (nothing is streamed). It keeps going with the screen off or Onyx closed, and its notification has Next sound and Stop.",
   "The noise machine can go on your lock screen and Onyx Home: in Settings → Home & lock screen, switch on Noise machine under \"What shows\". It plays, stops and changes sound right there, without unlocking.",
   "The lock screen preview in Settings → Home & lock screen can be put in order by hand: press and hold a part (the clock, Now and next, the noise machine…) or one of your shortcuts, then drag it. It saves as soon as you let go, and your lock screen shows it the next time it turns on."
  ]
 },
 {
  "version": "1.107.0",
  "date": "2026-11-06",
  "title": "One + button, a top bar that fits the date, no blank grid after a pinch",
  "items": [
   "On the phone, the + button now opens one sheet for adding anything. Type what you need to do, then tap Choose a time to set the time yourself, or Find time to let Onyx fit it into your free time. Tasks waiting from your other apps can be ticked in the same sheet, and their count is on the + button. The separate Magic add button is gone.",
   "The phone's top bar always shows the whole date. The buttons after it (inbox, globe, tasks, settings and the rest) scroll sideways when they don't all fit, and fade at the edge where there is more. The first few times Onyx opens, they slide over and back once to show it.",
   "A hidden \"Offline\" label was taking up room in the top bar even when you were online. That's fixed, which also gives the date more room.",
   "Spreading two fingers on the day view (or pinching in on the month) no longer leaves the calendar blank. The calendar holds still when there is no closer (or wider) view to go to, and is drawn afresh after every pinch, and whenever you come back to Onyx."
  ]
 },
 {
  "version": "1.106.0",
  "date": "2026-11-06",
  "title": "Daily limits for the doomscroll saver (1.106.0)",
  "items": [
   "Settings → Doomscroll saver → Daily limits: give any app it watches a most it may be open in a day, from 5 minutes to 4 hours. Each shows its time today so far",
   "A limit counts the app and its site in your browser together",
   "Two minutes before the limit, the corner card comes up and says how much is left",
   "Once the time is used up, Onyx covers the app until midnight, with Back to Onyx and a way out (Close the app, or Leave the site in a browser). Android's own home and back still work",
   "Limits work even with the corner card turned off",
   "Time on the lock screen, or in Onyx itself, no longer counts as time on the last app you had open"
  ]
 },
 {
  "version": "1.105.0",
  "date": "2026-11-04",
  "title": "Move several blocks at once (1.105.0)",
  "items": [
   "On the PC, hold Shift and drag across the calendar: every block the box touches is picked out, with a white ring. Each Shift-drag adds more, and Shift and a click adds or takes away one",
   "Drag any one of the picked blocks and they all move with it: as many days, and the same change of time. The others ride along while you carry it",
   "One Undo (Ctrl+Z) puts them all back. A repeat moves once, however many of its days you picked",
   "Esc, the x on the bar along the bottom, or a click on an empty spot lets them go. Read-only blocks say why they cannot be picked"
  ]
 },
 {
  "version": "1.104.0",
  "date": "2026-11-04",
  "title": "Lock screen notifications show in full (1.104.0)",
  "items": [
   "The notifications under the Onyx panel on your lock screen show what they say again, in place of \"Contents hidden\" on every one",
   "As on Android's own lock screen, content is hidden only if your phone is set to hide sensitive content, or for an app you set to hide its content"
  ]
 },
 {
  "version": "1.103.0",
  "date": "2026-11-03",
  "title": "Home and lock screen, each with its own editor (1.103.0)",
  "items": [
   "Settings: Home & lock screen and the lock screen editor are one page now, with a Lock screen and a Home screen tab at the top",
   "Each screen has its own switch in place of \"Where should Onyx show?\", and its own setup steps",
   "Each screen has its own editor: what shows and in what order, clock size, side, the date, the background and its own shortcuts",
   "Onyx Home follows its editor too, and can show shortcuts of its own. It starts as it looks today, and your lock screen keeps its layout"
  ]
 },
 {
  "version": "1.102.0",
  "date": "2026-11-03",
  "title": "Sync through Google Drive is on by default (1.102.0)",
  "items": [
   "Drive sync turns itself on with your Google account, on new installs and on this update. Turn it off any time in Settings → Desktops, and it stays off",
   "A paired phone sets itself up to sync through Google too, with no code to type: the next time it reaches your PC, Onyx on the PC asks you once to allow it",
   "After that the phone syncs blocks and tasks whenever it has internet, with a VPN on, on another network, or with the PC off",
   "A Google sign-in from before Drive sync asks once for Google's OK"
  ]
 },
 {
  "version": "1.101.0",
  "date": "2026-11-03",
  "title": "The + button adds a node on the globe (1.101.0)",
  "items": [
   "On the globe, the + button (and the N key) adds a new node instead of a calendar block: a task, a note, a goal, a Notion page, a Drive file, a link or a file",
   "New: add a task right from the globe, with its tags and an optional due date",
   "With a cluster opened (tapped), what you add goes into it: its tag is filled in, and a day's cluster (like Today) fills in a task's due date",
   "The globe's New menu has Task and Goal too"
  ]
 },
 {
  "version": "1.100.0",
  "date": "2026-11-03",
  "title": "Onyx with no PC: Google sign-in on the web and the phone (1.100.0)",
  "items": [
   "Onyx with no PC: Google sign-in on the web and the phone (1.100.0)"
  ]
 },
 {
  "version": "1.99.0",
  "date": "2026-11-02",
  "title": "Onyx on the web (1.99.0)",
  "items": [
   "Onyx on the web (1.99.0)"
  ]
 },
 {
  "version": "1.98.0",
  "date": "2026-11-02",
  "title": "An inbox for your lock screen notes (1.98.0)",
  "items": [
   "An inbox for your lock screen notes (1.98.0)"
  ]
 },
 {
  "version": "1.97.1",
  "date": "2026-11-02",
  "title": "Changes for the PC wait for it (1.97.1)",
  "items": [
   "Changes for the PC wait for it (1.97.1)"
  ]
 },
 {
  "version": "1.97.0",
  "date": "2026-11-02",
  "title": "Side-by-side blocks, and the phone without the PC (1.97.0)",
  "items": [
   "Side-by-side blocks, and the phone without the PC (1.97.0)"
  ]
 },
 {
  "version": "1.96.0",
  "date": "2026-11-02",
  "title": "A live Excel sheet as a calendar (1.96.0)",
  "items": [
   "A live Excel sheet as a calendar (1.96.0)"
  ]
 },
 {
  "version": "1.95.0",
  "date": "2026-11-01",
  "title": "Choose the apps the doomscroll saver watches (1.95.0)",
  "items": [
   "Choose the apps the doomscroll saver watches (1.95.0)"
  ]
 },
 {
  "version": "1.94.0",
  "date": "2026-11-01",
  "title": "New Settings, and file shortcuts that work (1.94.0)",
  "items": [
   "Settings on the phone open on one list: a search box, then every section in groups (This phone, Alerts, Sync & accounts, App), each with how it is set now. Tap one for its page; the back arrow (or Android's back) returns to the list.",
   "Search finds single settings by name and by everyday words (clock, wallpaper, ntfy, port…), opens their page and lights them up. On the PC the same groups and search sit in the sidebar.",
   "File shortcuts on the lock screen work: the file picked (on the phone or in Google Drive) is no longer lost when Settings refreshes as you come back from the picker.",
   "Drive files open from the lock screen with the right to read them, and a file no app claims offers \"Open with\".",
   "An audio file shortcut plays right on the lock screen, without unlocking: a small player under your shortcuts with play/pause, a bar to move through it, and × to stop. It keeps playing with the screen off.",
   "The stray \"null\" under the lock screen editor's shortcuts (and the changelog) is gone."
  ]
 },
 {
  "version": "1.93.0",
  "date": "2026-10-31",
  "title": "Lock screen editor and shortcuts",
  "items": [
   "New on the phone: Settings → Lock screen editor, with a live picture of your lock screen. Put its parts (clock and date, now and next, shortcuts, now playing, notifications) in any order, and show or hide each. Choose the clock's size (S to XL), centre or left, the date on or off, and how dark the screen behind is. Changes save as you make them and show the next time the screen turns on.",
   "Shortcuts on the lock screen: your own buttons, each with an icon (an emoji, or the app's own) and a name. Each opens a link (a web page, or an app's own link like spotify:, tel:, mailto: or a maps link), an app, or a file you pick on the phone. A tap unlocks and opens it. Add, edit, try, remove and reorder them in the editor, up to 12.",
   "The Pi's calls still come first, and Hyperfocus still takes the clock's place while it runs.",
   "Settings → Home & lock screen has a button to the editor."
  ]
 },
 {
  "version": "1.92.1",
  "date": "2026-10-31",
  "title": "Stretching a block shows the time it saves",
  "items": [
   "Fixed: stretching a block on the phone by its bar showed the block longer (or shorter) than the time it would save, and a small stretch snapped back when you let go. The bars sit just outside the block, and the moving outline followed the finger rather than how far it moved. Now the outline's edge moves exactly as far as your finger does, so it, the time label and the saved time agree."
  ]
 },
 {
  "version": "1.92.0",
  "date": "2026-10-31",
  "title": "Music on the lock screen, and no full-screen pop-ups",
  "items": [
   "The Onyx panel over the lock screen now shows what's playing under your Onyx data and above your notifications: the art, the song and artist, with previous, play/pause and next. Tap the card to unlock and open the app. It uses the Notification access the notification list already has.",
   "New phone setting, Full-screen pop-ups (Settings → Home & lock screen → Alarms), off by default. Off, nothing covers your screen when something is due: the bars at the top show it, the due screen and the full-screen reminder cards stay away, and an entry set to Alarm rings as a notification with Stop, Snooze and Done instead of filling the screen. Hyperfocus keeps its own screens either way."
  ]
 },
 {
  "version": "1.91.2",
  "date": "2026-10-31",
  "title": "Clearer lock screen setup",
  "items": [
   "Settings → Home & lock screen on the phone is laid out as steps now. First pick where Onyx shows (Lock screen, Home screen, Both or Neither), then that screen's numbered steps follow, each marked Done once allowed, with how many are left and a line saying when it's all set.",
   "The lock screen steps come right under the choice instead of below Onyx Home and the alarm switch. The \"switch is greyed out\" help sits inside the step it belongs to.",
   "With Lock screen picked while Onyx Home is still the phone's home app, it says so, with a button to change the home app back.",
   "The alarm settings have a card of their own at the bottom, since they ring wherever Onyx shows."
  ]
 },
 {
  "version": "1.91.1",
  "date": "2026-10-31",
  "title": "Phone reaches the PC again",
  "items": [
   "Fixed: the phone app couldn't reach the PC at all, even with Tailscale on and the PC answering. Android's built-in browser engine now quietly drops an app page's requests to private addresses (home Wi-Fi and Tailscale ones alike), so nothing ever left the phone. The phone now talks to the PC through Android's own networking, which isn't affected."
  ]
 },
 {
  "version": "1.91.0",
  "date": "2026-10-30",
  "title": "Other apps hand Magic add a day's tasks",
  "items": [
   "Other apps can now hand Magic add a whole day of tasks through the MCP server's new magic_add tool: each task with its length and, if it has one, the time it was planned for. Magic add fits them around what's already in your day instead of each landing as a fixed block.",
   "A new setting, Tasks from other apps (behind the hours button in Magic add), picks what happens: they wait in Magic add's From apps tab for you to review and add (the default), or they're placed right away, with one Undo that takes them all back out.",
   "A task sent with its own time goes as close to that time as the day allows, even before or after your planning hours (a late dinner, a bedtime routine). Everything else still keeps to your hours.",
   "Meals and bedtime steps are recognised from their names when there's no Claude key, and a lunch is no longer pushed away from lunchtime.",
   "Sending the same task again (same id) updates the waiting one, or leaves the placed block where it is, instead of adding a second copy."
  ]
 },
 {
  "version": "1.90.0",
  "date": "2026-10-30",
  "title": "Breakdown with a timeline",
  "items": [
   "Breakdown (the hammer in a block's or task's window) now gives each step a length and lays the steps out in the time it already has: across the block, or in the free time of the task's day.",
   "When that time is clearly too little, a second option, More realistic, uses realistic lengths and carries on in your free time after it (the next days too), in order and around what's already on your calendar.",
   "Pick an option and change anything in it: a step's name, day, time, length or notes. Changing a step's time or length moves the steps right after it along with it.",
   "Put on calendar adds the steps in place of the block or task. Each step from a block becomes a block with the same calendar, colour and tags; each step from a task becomes a task at its time. The first step keeps the original notes. Undo brings the original back.",
   "Breakdown now reads everything in the block or task: its notes, its checklist (leaving out what's ticked), its links, where it is, and on a read-only calendar both the calendar's notes and yours.",
   "Clicking a block or task now shows its notes in the small card next to it, up to about 8 lines. Open shows the rest."
  ]
 },
 {
  "version": "1.89.1",
  "date": "2026-10-30",
  "title": "Paste screenshots into Magic add",
  "items": [
   "Magic add and Magic goal: press Ctrl+V to add a screenshot from your clipboard (for example one taken with Win+Shift+S). It's read wherever the cursor is in the window, not only in the typing box.",
   "While a Magic window is open, Ctrl+V no longer pastes a copied calendar entry behind it.",
   "The typing boxes and the \"Read from\" row now mention that you can paste a screenshot."
  ]
 },
 {
  "version": "1.89.0",
  "date": "2026-10-30",
  "title": "Plan from a picture, a webpage or a Notion page",
  "items": [
   "Magic add and Magic goal can now read things for you. Under the typing box, \"Read from\" has Picture and Link: add a screenshot or photo of instructions, a webpage, or a Notion page. You can also paste a picture or a link straight into the box, or drop a picture on the window.",
   "Each one is read as soon as it's added and shows how much was found, or why it couldn't be read (a page behind a sign-in, say) and what to do instead.",
   "Magic add turns what was read into tasks and fits them into your day. Steps from instructions stay in order, and each block keeps that step's instructions and a link back in its notes. Steps that don't fit today can go to the next day, still in order.",
   "Magic goal uses what was read like your outline, following its modules or chapters in order, and keeps the links in the goal's notes.",
   "Webpages are read on your PC. Notion pages come through your Notion connection: share the page with your integration in Notion first. Pictures are read by Claude with your key."
  ]
 },
 {
  "version": "1.88.0",
  "date": "2026-10-30",
  "title": "Magic add on one screen",
  "items": [
   "Magic add is redesigned to fit on one screen. You type tasks at the top and tick tasks from your lists below. The day and the Plan button stay in a footer that doesn't scroll away.",
   "The hours to plan in and the calendar are one short line above the Plan button. Change opens a small panel to edit them.",
   "Magic add no longer adds travel time to blocks or keeps lunchtime free. The Getting around, Starting from and Keep lunch free settings are gone: put travel and lunch in your calendar yourself, and Magic add plans around them.",
   "The planned day replaces the task list, scrolled to your first new block, with Add to my calendar in the footer. Edit goes back to your tasks with everything kept."
  ]
 },
 {
  "version": "1.87.0",
  "date": "2026-10-30",
  "title": "Magic add starts with nothing ticked",
  "items": [
   "Magic add's \"From your lists\" no longer ticks tasks for you. Tick the ones you want planned into the day.",
   "Plan on a \"new task from another app\" pop-up still ticks just those new tasks, and a task another app hands over is still planned straight away.",
   "Your keys and sign-ins are safer: if Onyx ever can't unlock them on start (for example after a Windows account change), it keeps a copy instead of writing over them."
  ]
 },
 {
  "version": "1.86.2",
  "date": "2026-10-30",
  "title": "The phone says why it couldn't connect",
  "items": [
   "When pairing the phone fails, the Connect screen now says why, for example which PC addresses it couldn't reach. Before, the message was hidden behind the screen, so scanning the QR code seemed to do nothing.",
   "Scanning the same QR code again after a failed try now really tries again. Before, the phone ignored a code it had already used.",
   "A failed try no longer leaves the phone thinking the PC is out of reach, so the next try reaches it at once."
  ]
 },
 {
  "version": "1.86.1",
  "date": "2026-10-29",
  "title": "Backspace only deletes from the calendar",
  "items": [
   "Backspace and Delete now delete the highlighted block only while you're on the calendar. With a button, chip or field in focus somewhere else (a window, the Tasks panel, News), the key belongs to that, and the block stays.",
   "The same goes for Enter, which opens the highlighted block. Neither key does anything while a window, the right-click menu, the globe or Hyperfocus is open."
  ]
 },
 {
  "version": "1.86.0",
  "date": "2026-10-29",
  "title": "Backspace deletes the highlighted block",
  "items": [
   "Click a block or a task on the calendar to highlight it, then press Backspace or Delete to delete it. Undo (Ctrl+Z) brings it back.",
   "A repeating block isn't deleted by one key press: Onyx asks, with a \"Skip this day\" button right there.",
   "Right-click a block for Delete at the foot of the menu. On a repeating block the menu has \"Skip this day\" and \"Delete every repeat\".",
   "Blocks on a read-only calendar say so instead, and have no Delete in the menu."
  ]
 },
 {
  "version": "1.85.0",
  "date": "2026-10-29",
  "title": "Magic add from the Tasks panel",
  "items": [
   "New Magic add tasks button in the Tasks panel, just under where you add a task, in the same style as Magic add goal. It opens Magic add: tick tasks from your lists (No date, Backburner, From apps) or type new ones, and have them fitted into the day.",
   "Like the Magic add button in the left sidebar, it shows how many tasks from your other apps are waiting to be planned.",
   "It shows on the Open tab and steps aside on Archived.",
   "This version also brings 1.84.1's fixes for an internet connection that drops for a moment."
  ]
 },
 {
  "version": "1.84.1",
  "date": "2026-10-28",
  "title": "Sturdier when the internet drops for a moment",
  "items": [
   "When your PC's connection drops for a moment (the wifi reconnecting, a VPN switching over), Onyx now tries again once by itself instead of failing straight away. Reads always get a second try; a change gets one only if it never left the PC, so nothing is made twice.",
   "What still fails says so in plain words, like \"Couldn't reach Google from this PC (its internet connection dropped)\", in place of \"fetch failed\".",
   "A change from your phone that reaches the PC while the PC can't reach Google now waits on the phone and goes later. Before, it was set aside as if the PC had turned it down. The phone says once that it's waiting, not on every try.",
   "The same goes for tasks typed on the lock screen or Onyx Home."
  ]
 },
 {
  "version": "1.84.0",
  "date": "2026-10-27",
  "title": "Magic add goal fills in your blocks",
  "items": [
   "Magic add goal can now add details to a step's block where they help: a short checklist to tick off during the session, a link or two (pages from your outline, or a tool's official site), and a tip on how to start. Simple steps stay plain.",
   "In the plan, a step with details shows \"On its block: …\". Unfold it to see them, and take off anything you don't want before saving.",
   "A timed task now has a checklist and links like any other block: edit them in the task's window, and tick them off there. The calendar block shows how many are ticked (like 1/3).",
   "A repeating step brings its checklist and links to each next day, unticked."
  ]
 },
 {
  "version": "1.83.0",
  "date": "2026-10-27",
  "title": "Sync your PCs through Google Drive",
  "items": [
   "New in Settings → Desktops: \"Sync through Google Drive\". Your PCs stay the same from any network, with no Tailscale, and they don't need to be on at the same time. Tags, notes, goals, repeats, memos, pins, settings and sign-ins all sync.",
   "Onyx keeps one locked file in a hidden folder of your Google Drive that only Onyx can open. It's locked with a sync code made on your first PC; type that code once on each other PC to join.",
   "Turning it on asks Google once for permission to keep that file (your browser opens). Use the same Google account and the same Google credentials file on every PC.",
   "The list of your desktops shows PCs syncing through Drive too, and which are online. Linking over your own network (same wifi or Tailscale) still works, under \"Or link over your network\"."
  ]
 },
 {
  "version": "1.82.0",
  "date": "2026-10-26",
  "title": "A time line while you move a block",
  "items": [
   "While you drag a block to move it, a grey line runs from where it would land across to the times on the left, with the start time it would get in the middle of the line.",
   "It follows the block as it snaps to its neighbours, and goes away when you let go."
  ]
 },
 {
  "version": "1.81.0",
  "date": "2026-10-26",
  "title": "Links on blocks, short names",
  "items": [
   "Link a website, a Google Drive file or a Notion page to a block: in the block's window, Links, then + Website, + Drive or + Notion (search your Drive or Notion and tap one).",
   "Tap a block with links and a second bubble opens on the opposite side of the block from its name bubble, with an Open button for each link. It finds room on another side when the opposite one is off the screen.",
   "Task and block names are 30 characters at most where you type them, with a count as you near the end. Names you already have stay as they are.",
   "The bubble by a block now always shows its whole name, however long.",
   "Names that Claude writes for goal steps and breakdowns are kept short too; the full wording goes into the step's Done when line.",
   "The task box on the lock screen takes 30 characters too."
  ]
 },
 {
  "version": "1.80.0",
  "date": "2026-10-25",
  "title": "Magic add goal",
  "items": [
   "New Magic add goal button under Goals in the sidebar. Name the goal, set its dates and paste everything about it: an outline of what it involves, notes, and the steps you already have (mark finished ones with [x] or done).",
   "Claude turns it into phases, each with its dates and a measurable milestone, and actionable, measurable tasks: every task says how much or how many, so done is obvious.",
   "A Breakdown meter with 1 to 5 hammers, like in a task, sets how fine the plan is: Milestones, Weekly plan, Clear steps, Detailed, or Every day (120 to 250 small steps).",
   "Anything practised or done regularly becomes a repeating task (daily, weekdays, weekly, every 2 weeks or monthly) that runs for its phase and stops after its last day.",
   "Every session gets a time that is free in your calendar, for a repeating task on most of its days, and the plan never clashes with itself. A one-off task on a full day moves a day or so later.",
   "Steps you already finished are added as done, so the goal's progress starts where you are.",
   "You see the whole plan first: hours a week, tasks per phase, and every task with its time and length. Rename any task or leave it out, then Set goal makes them all as tasks.",
   "A goal's own window has a Breakdown row too: pick the hammers and Break it down to add more steps to it. Steps are listed under their phase.",
   "Big plans no longer time out on the phone."
  ]
 },
 {
  "version": "1.79.0",
  "date": "2026-10-24",
  "title": "Hold to make a block",
  "items": [
   "On the phone, press and hold an empty spot on the calendar to make a new block there. It shows up at once, half an hour long, with a small buzz.",
   "Without lifting your finger, drag down to make it end later or up to make it start earlier, a quarter hour at a time. The block shows its times and length as it grows, and the time of the edge you are moving shows by the hours on the left.",
   "The calendar scrolls when you drag near the top or bottom, and the block stays on its day even if your finger drifts sideways.",
   "Lift your finger to save it: it opens right away so you can name it. If the phone takes the touch away (a call, the notification shade), nothing is made.",
   "A long press on an existing block still picks it up to move it, and a quick swipe still scrolls."
  ]
 },
 {
  "version": "1.78.0",
  "date": "2026-10-23",
  "title": "Tap a block, see a bubble; a softer tick",
  "items": [
   "Tapping a block on the phone highlights it and opens a small bubble beside it with the block's whole name, its time and its calendar. Tap Open in the bubble to open the block. No more double tap on the phone, which could get stuck.",
   "The bubble always stays on screen: beside the block when there is room, otherwise above or below it (clear of the drag bars), so blocks at the far left or far right of the screen work the same.",
   "A tap on the bubble only ever opens that block. Blocks behind it are never tapped by mistake.",
   "The bubble goes away when you tap somewhere else, scroll the calendar, drag a block or change days.",
   "On the PC a click shows the same bubble, and a double click or Enter still opens the block.",
   "A new, much quieter sound when you tick off a task or a block: a short soft pop instead of the bright four-note chime.",
   "Settings, General, Tick-off sound: pick Soft, Click (a tiny tap) or Off. Each plays as you pick it. On the phone the choice is kept for that phone."
  ]
 },
 {
  "version": "1.77.0",
  "date": "2026-10-22",
  "title": "A changelog of every version, in Settings",
  "items": [
   "A changelog of every version so far, in Settings > Changelog: newest first, searchable, with the version you have marked. It grows with each update."
  ]
 },
 {
  "version": "1.76.1",
  "date": "2026-10-22",
  "title": "The phone app builds again (1.76.0 had no APK)",
  "items": [
   "The phone app for 1.76: the doomscroll saver card shows a running timer for this stretch and your total time on that app today."
  ]
 },
 {
  "version": "1.76.0",
  "date": "2026-10-22",
  "title": "The doomscroll card shows a running timer and today's total",
  "items": [
   "The doomscroll saver card now shows a running timer for this stretch and your total time on that app today, in the same small card."
  ]
 },
 {
  "version": "1.75.0",
  "date": "2026-10-22",
  "title": "Magic add, redesigned to read well on a phone",
  "items": [
   "Magic add has a cleaner, easier-to-read layout, especially on the phone."
  ]
 },
 {
  "version": "1.74.0",
  "date": "2026-10-22",
  "title": "Send a block by email, or onto a Notion page",
  "items": [
   "Send a block from its editor: by email from any of your connected accounts (with an invite to add it to their calendar), or onto a Notion page.",
   "To send from an account connected before this version, connect it again once in Settings > Calendars."
  ]
 },
 {
  "version": "1.73.0",
  "date": "2026-10-22",
  "title": "Blocks snap to their neighbours when moved or stretched",
  "items": [
   "Blocks snap to the block above or below when you move them close to it, and the stretch bars snap to their neighbours too. Farther away, moves stay free."
  ]
 },
 {
  "version": "1.72.0",
  "date": "2026-10-22",
  "title": "Time dragged out on the calendar is kept at once, as a blank block",
  "items": [
   "Dragging out time on the calendar now saves the block right away, blank, with its editor open to name it. Leave it and it stays, to fill in later."
  ]
 },
 {
  "version": "1.71.0",
  "date": "2026-10-22",
  "title": "Drag tasks between the list, the calendar and the backburner",
  "items": [
   "Drag tasks from the task list onto the calendar to schedule them, and in and out of the Backburner.",
   "Drag a task or block from the calendar onto the task list to do it another time: it waits with no date."
  ]
 },
 {
  "version": "1.70.0",
  "date": "2026-10-22",
  "title": "A quick add box on the lock screen",
  "items": [
   "A quick add box on the lock screen: type a task, press Add, and it lands in your tasks with no date. Offline, it waits on the phone and is added once your PC is in reach."
  ]
 },
 {
  "version": "1.69.0",
  "date": "2026-10-22",
  "title": "Magic add shows the plan as a day, its new blocks draggable",
  "items": [
   "Magic add now shows your plan on a preview of the day, with what is already in it. Drag a new block to move it, or its bottom edge to change its length, before adding it to your calendar."
  ]
 },
 {
  "version": "1.68.0",
  "date": "2026-10-22",
  "title": "Magic add picks from the backburner, other apps and tasks with no date",
  "items": [
   "Magic add: pick tasks to plan in from three tabs (Backburner, From apps, No date). Ticks stay ticked when you switch tabs."
  ]
 },
 {
  "version": "1.67.2",
  "date": "2026-10-22",
  "title": "The phone app heals a start that never came up",
  "items": [
   "If the phone app ever opens to a black screen (seen once, right after an update), it now reloads itself instead of waiting for a force stop."
  ]
 },
 {
  "version": "1.67.1",
  "date": "2026-10-22",
  "title": "No transition bands on the calendar",
  "items": [
   "The striped \"Transition\" bands between meetings are gone from the calendar."
  ]
 },
 {
  "version": "1.67.0",
  "date": "2026-10-21",
  "title": "The study cat builds through a Hyperfocus session",
  "items": [
   "A new study cat in Hyperfocus that builds as the session goes: calm for the first third, caffeine kicks in for the second, a total physics breakdown for the last. It sits right on the screen's own background, on the PC, in the phone app, and on the phone's Home and lock screen."
  ]
 },
 {
  "version": "1.66.1",
  "date": "2026-10-21",
  "title": "No warning boxes offline; outside bars always; a bug log",
  "items": [
   "No more \"Can't reach Onyx on your PC\" boxes while the phone is offline. The title bar already says Offline; something that really needs the PC gets one short line.",
   "Settings changed offline are kept and sync later.",
   "The stretch bars always sit outside a picked-up block, and the tick circle works on a highlighted block.",
   "If something breaks inside Onyx, it says so in plain words and keeps the details so it can be fixed."
  ]
 },
 {
  "version": "1.66.0",
  "date": "2026-10-21",
  "title": "Tap to highlight, double tap to open; stretch bars clear of the block",
  "items": [
   "Tap a block to highlight it; double tap it to open it. On the PC, Enter also opens the highlighted block.",
   "A highlighted block's stretch bars now sit just outside it, above and below, so dragging the block moves it instead of changing its time by accident."
  ]
 },
 {
  "version": "1.65.1",
  "date": "2026-10-21",
  "title": "The phone answers at once when the PC is out of reach",
  "items": [
   "The phone responds instantly when your PC is out of reach: moving, adding and deleting blocks show right away, and sync when the PC is back."
  ]
 },
 {
  "version": "1.65.0",
  "date": "2026-10-21",
  "title": "The phone works offline; its changes sync when a PC is back",
  "items": [
   "The phone works when your PC is out of reach: add, change, delete and tick off as usual. Your changes show at once and sync to your PC (or any linked PC) as soon as it is back, in order, each made once."
  ]
 },
 {
  "version": "1.64.0",
  "date": "2026-10-20",
  "title": "Escalation, one or more at once; critical calls three times until answered",
  "items": [
   "Escalation: pick one or more (push, call, critical, alarm) for an entry.",
   "Critical calls every 10 minutes, up to 3 times, and stops once you answer (with Twilio; or tap Leaving now).",
   "The phone icon now sits on the Escalation heading."
  ]
 },
 {
  "version": "1.63.0",
  "date": "2026-10-20",
  "title": "A colour of its own for any block",
  "items": [
   "Give any block its own colour: pick one in its window, or right-click it."
  ]
 },
 {
  "version": "1.62.0",
  "date": "2026-10-20",
  "title": "Pasting is instant, a carried block shrinks, no time bubble on the PC",
  "items": [
   "Copying and pasting blocks is instant: the pasted block shows right away while it is saved.",
   "A block you pick up shrinks a little, so you can see where it will land.",
   "No extra time bubble while dragging on the PC: the time is on the block."
  ]
 },
 {
  "version": "1.61.0",
  "date": "2026-10-20",
  "title": "A task list in a block, today's column a touch brighter, no delete prompts",
  "items": [
   "A task list in a block: tick Tasks in a block window to list what to get done in it. Add, drag to reorder, remove, tick off. The block shows its progress, and Hyperfocus uses the list as its steps.",
   "Today's column is a little brighter.",
   "Deleting a task or a repeating block no longer asks first: Undo brings it back."
  ]
 },
 {
  "version": "1.60.0",
  "date": "2026-10-20",
  "title": "The doomscroll saver (the Android app)",
  "items": [
   "Doomscroll saver (Android): after a while on social media (5 minutes, or your choice), a card in the corner shows how long it has been and your next task, with a bar. Tap it to get back to Onyx. Turn it on in Settings, Doomscroll saver. Nothing is saved or sent."
  ]
 },
 {
  "version": "1.59.0",
  "date": "2026-10-20",
  "title": "Hyperfocus presence, a flame streak with epic and jackpot drops",
  "items": [
   "Hyperfocus Presence: stay with each working period for a flame streak. Your camera (PC) or your phone staying in place checks you are there; fidgeting never counts, only leaving, and breaks are free.",
   "Drops: common flames, epics and jackpots, each with its own sound and celebration.",
   "Private by design: the camera is checked on your PC only, in a sealed part of Onyx that cannot reach the internet. Nothing is recorded or sent."
  ]
 },
 {
  "version": "1.58.1",
  "date": "2026-10-20",
  "title": "A long name in the phone's Next card stops at the separator",
  "items": [
   "Phone: a long name in the Next card ends with an ellipsis before the countdown instead of running under it."
  ]
 },
 {
  "version": "1.58.0",
  "date": "2026-10-20",
  "title": "Hyperfocus pomodoro with a warm-up, silent switches and a goal for each round",
  "items": [
   "Hyperfocus pomodoro: an optional shorter warm-up round to start, silent switches between work and break, and a goal for each round, shown while that round runs."
  ]
 },
 {
  "version": "1.57.0",
  "date": "2026-10-19",
  "title": "Real recordings for the Hyperfocus sounds, and Light rain",
  "items": [
   "Hyperfocus sounds are now real recordings (CC0, from Freesound), looped without a seam: brown, pink and white noise, Rainforest rain and Beach waves.",
   "New sound: Light rain."
  ]
 },
 {
  "version": "1.56.0",
  "date": "2026-10-19",
  "title": "Tamkeen's player inside the News panel",
  "items": [
   "With the Tamkeen switch on, news videos play right in the News panel as Tamkeen's player: the video with its clickable Arabic captions and word popups, without opening Tamkeen. Onyx starts Tamkeen in the background when needed. Needs the next Tamkeen release; with an older Tamkeen, videos open in Tamkeen as before."
  ]
 },
 {
  "version": "1.55.1",
  "date": "2026-10-19",
  "title": "The globe zooms in no further than the screen",
  "items": [
   "The globe zooms in only until it fills the space between the toolbar and the bottom of the screen, never past it."
  ]
 },
 {
  "version": "1.55.0",
  "date": "2026-10-19",
  "title": "Live time while carrying, snap to the entry above, pomodoro in Hyperfocus",
  "items": [
   "While you drag an entry, it shows the time it would land on, live, with a label above it.",
   "Dropped just under another entry, it starts exactly where that one ends instead of at the next 15 minutes, so entries fit together.",
   "Hyperfocus: pick a pomodoro in the setup (25 / 5, 50 / 10, or the block's own). Work and break rounds run until the hard stop, with a soft chime at each switch."
  ]
 },
 {
  "version": "1.54.1",
  "date": "2026-10-19",
  "title": "A click off an entry only deselects it",
  "items": [
   "Clicking off a block onto the calendar's background now just closes its window and deselects it, instead of opening a new block's window where you clicked. Click empty time again to make a new block."
  ]
 },
 {
  "version": "1.54.0",
  "date": "2026-10-19",
  "title": "Backburner in a window, the month in the corner, a fixed drag on the phone",
  "items": [
   "Moving entries on the phone is fixed: a drag that got stuck no longer leaves a frozen copy of the block on screen that follows your finger while the calendar scrolls. While you carry or stretch an entry, the calendar holds still under your finger.",
   "Backburner in every task's and block's window. A task loses its date and waits in the Backburner at the foot of your tasks; a block comes off the calendar and becomes a backburner task with its name, notes, tags and length. Undo puts it back.",
   "The month shows in the empty corner above the times (two when the days run into the next month); tap it for the Month view.",
   "A highlighted entry always shows its drag bars, top and bottom, for a quick change of time, and on the phone they work straight away.",
   "The globe on the phone is tidied: Clusters and Inbox side by side along the bottom with the + button, one panel at a time, nothing overlapping.",
   "On the phone, the buttons at the foot of a window fill the width, and nothing shows through beside them."
  ]
 },
 {
  "version": "1.53.0",
  "date": "2026-10-19",
  "title": "A Hyperfocus layout for Onyx Home and the lock screen",
  "items": [
   "A Hyperfocus layout for Onyx Home and the lock screen. While a session runs, both change to one calm scene in place of the big clock, on a deep background that quiets the wallpaper: the time left on a draining ring, the study companion (the same looping cat as in the app) working under it, your goal in large type, the pomodoro when the block has one, and the hard stop. Below it, quieter under \"Rest of today\": what comes next, your goals and the day, and on the lock screen your notifications. A call from the Pi stays on top of it all. It goes back to the usual screen when the session ends."
  ]
 },
 {
  "version": "1.52.0",
  "date": "2026-10-19",
  "title": "Pinch between views, the phone's header redone, Hyperfocus fixes",
  "items": [
   "Pinch to change the view. Spread two fingers to zoom in (Month, then the week, then the Day; zooming in goes to the day under your fingers), pinch them together to zoom out. On the phone the middle step is the 3-day view; on the PC a trackpad pinch does the same.",
   "The phone's header is redone: the top bar sits right under the status bar with no empty band, then what is on now, then one line under it for what comes next (with the chimes bell at its end). One divider, even margins, and a steady height.",
   "Hyperfocus on the phone: the keyboard no longer pops up when a session starts, and the time always fits inside the ring on one line."
  ]
 },
 {
  "version": "1.51.1",
  "date": "2026-10-19",
  "title": "The Hyperfocus ring stays one solid colour",
  "items": [
   "Hyperfocus: the timer ring is one solid colour again. The pomodoro's rounds and breaks show in the bar under your goal only."
  ]
 },
 {
  "version": "1.51.0",
  "date": "2026-10-19",
  "title": "A sound menu in Hyperfocus, and fixes from a review of 1.47-1.50",
  "items": [
   "Hyperfocus: a small grey sound menu in the bottom left corner, shown as the mouse comes near. Switch between the noises, rain, waves, Silence and your Spotify playlist, and set the volume; your pick is kept for the next session. On the phone the bell opens it.",
   "On the PC, Stop now and the X were hidden under Windows' own minimise / maximise / close buttons. They now sit clear of them.",
   "Leaving with the X now keeps the session in your focus log, and tells you what was held back while you focused. With the \"Stopping here\" card up, the X closes it too (its bell no longer keeps ringing).",
   "A Hyperfocus session started on the phone now shows on Onyx Home and the lock screen straight away.",
   "A notification opened from the lock panel is cleared, as from Android's own list.",
   "Phone: the Notion / Drive picker keeps its Done button.",
   "The screen is kept on during Hyperfocus on the phone only, not on the PC."
  ]
 },
 {
  "version": "1.50.0",
  "date": "2026-10-19",
  "title": "Hyperfocus on Onyx Home and the lock screen",
  "items": [
   "Hyperfocus on your home and lock screen. While a session runs, on the phone or on the PC, Onyx Home and the Onyx panel on the lock screen show it on top: the goal, the time left to the hard stop in large type and a bar draining to it. Tap it to open Onyx."
  ]
 },
 {
  "version": "1.49.0",
  "date": "2026-10-19",
  "title": "An X to leave Hyperfocus, the phone's top bar at the top",
  "items": [
   "Hyperfocus: a small grey X in the top right corner leaves the session at once. On the PC it shows as the mouse comes near the corner; on the phone it is always there. Stop now still takes you through the wrap-up card.",
   "Phone: the top bar sits at the top again. The app now measures how much of the page the status and navigation bars really cover, so there is no empty band under the top bar."
  ]
 },
 {
  "version": "1.48.0",
  "date": "2026-10-19",
  "title": "The pomodoro on the Hyperfocus screen",
  "items": [
   "The pomodoro on the Hyperfocus screen. A pomodoro block now shows its rounds during a session: a bar under the step with Work or Break, the round, the time to the next switch and every round as a segment (on a break, one of your break ideas), and the breaks still ahead marked on the timer ring in a deeper shade of the block's colour."
  ]
 },
 {
  "version": "1.47.2",
  "date": "2026-10-19",
  "title": "Hyperfocus in a new block's window",
  "items": [
   "Hyperfocus in a new block's window: it adds the block, then sets up the session on it (the stop at the end of the block)."
  ]
 },
 {
  "version": "1.47.1",
  "date": "2026-10-19",
  "title": "The name box in a long window is no longer squeezed away",
  "items": [
   "Fixed: in a long window (a block with Escalation, a pomodoro or a repeat), the name box was squeezed to a sliver, so the name could not be edited. The window now scrolls and every row keeps its size."
  ]
 },
 {
  "version": "1.47.0",
  "date": "2026-10-18",
  "title": "Hyperfocus on the phone, your notifications under the lock panel",
  "items": [
   "Hyperfocus on the phone. Hyperfocus is now at the top of an entry's window on Android. The setup and the session screen fit the phone, the screen stays on while it runs, and the hard stop rings the full-screen alarm even with the screen off. Stop now takes the alarm back.",
   "Your notifications on the lock screen. The Onyx panel over the lock screen now lists your other apps' notifications under it: tap one to unlock and open it, hold one to clear it. Private ones show \"Contents hidden\", and your lock screen notification settings are kept. Turn it on in Settings → Home & lock screen → My notifications under the panel (it needs Notification access).",
   "Phone polish: no grey highlight stuck on top-bar buttons after a tap, and the Tasks button no longer looks switched on."
  ]
 },
 {
  "version": "1.46.0",
  "date": "2026-10-18",
  "title": "Break ideas for pomodoros and Hyperfocus, Silence option",
  "items": [
   "Break ideas for pomodoros: under Work and Rest in a block's, task's or goal step's pomodoro, write what you want to do on a break (stretch, drink water, walk to the window). Each break shows the next one: on the Now pill, in the break notice, and on the phone's due screen. A new pomodoro starts from the last list you wrote.",
   "Break ideas in Hyperfocus: a \"Break ideas\" line in the setup. The quiet body check shows your ideas in turn instead of the usual nudges (water, shoulders, eyes).",
   "Silence is a clear choice for a Hyperfocus session: the sound row ends with \"Silence\" (no sound, just the timer)."
  ]
 },
 {
  "version": "1.45.2",
  "date": "2026-10-18",
  "title": "Pomodoro breaks as a lighter shade of the block, test fix",
  "items": [
   "Pomodoro blocks are simpler: the block keeps its own colour and each break is just a lighter shade of it, where it falls (the break you are in is a touch lighter still). No extra colours or rail.",
   "Still one timer: the big Now pill at the top shows the pomodoro, with a small cross to stop it, next to the pill for what comes next.",
   "Fixed a test that still expected a ticked-off task could not be moved (it can since 1.45.1); the 1.45.1 release was published with that one test failing, which this release corrects."
  ]
 },
 {
  "version": "1.45.1",
  "date": "2026-10-18",
  "title": "Calmer pomodoro blocks, one timer, ticked tasks can move",
  "items": [
   "Pomodoro blocks look calmer. The block keeps its own colour; each break is a soft mint hatch inside it (like the Transition hatching), and a slim rail down its right edge shows the rounds: coral for work, mint for breaks, the one you are in brightest.",
   "One timer, not two: the Now pill at the top shows the pomodoro (work or break, the round and the countdown), with a small cross in it to stop the timer. The duplicate chip in the top bar is gone.",
   "A ticked-off task can be moved on the calendar (it kept its tick but would not budge). A block that cannot be moved says why when you try to drag it: the Pi's copy of an entry, or an event in a read-only calendar."
  ]
 },
 {
  "version": "1.45.0",
  "date": "2026-10-18",
  "title": "Hyperfocus mode, with a body-doubling study companion",
  "items": [
   "Hyperfocus: a calm, set-up-first session on one thing. From any task, event or block's window (or its right-click menu) set the goal, a tiny first step, an if-then plan, a hard stop (before the next entry, at the end of the block, or after a set length), a sound (brown, pink or white noise, rain, waves, or a Spotify playlist), a hook (race the clock, or a next-event countdown), a soft check-in, a body check and a pre-flight. The session fills the window with a Time Timer disc draining to the hard stop. Onyx's own popups and chimes are held until it is over. At the stop it asks where you are and the next step (saved in the entry's notes) and how deep you got, then a short wind-down with suggestions for what to do next.",
   "Body doubling: under the timer a study companion, a cat in headphones at a laptop, works quietly on a loop for the whole session, with its background removed so it blends into the screen. It pauses when the window is hidden and stays still if Windows is set to reduce animations.",
   "Reach my phone at the stop: the hard stop goes out the way your reminders go (a full-screen alarm on the phone, a push, a call or the Pi).",
   "Your best focus hours: after five rated sessions Onyx shows the three hours where your sessions go deepest, and Magic add plans focus work into them.",
   "For assistants using the MCP server: focus_status, focus_history and start_focus.",
   "\"Not now\" in a session parks a stray thought in the Magic add inbox."
  ]
 },
 {
  "version": "1.44.3",
  "date": "2026-10-18",
  "title": "Phone layout tidy-up",
  "items": [
   "The date in the top bar is never cut off now (it was shortened to \"Oct 1…\" when the pomodoro timer showed, and disappeared on small phones). The timer there is just its icon and stop button; the Now pill shows the time.",
   "The month view is readable: each entry is a small coloured bar, and a tap on a day opens that day.",
   "The round + and Magic buttons no longer show through an open drawer, the due screen or an undo bar, and messages sit above both of them instead of on top.",
   "Small things you tap (the circle that ticks a task, the calendar checkboxes, colour dots, date chips, the timer's stop) have a larger touch area, with the same look.",
   "The News handle is slimmer so it covers less of the day.",
   "Magic add keeps its title in view instead of scrolling it away on a small screen.",
   "The due screen says the trip properly (\"15 min trip, there by 6:29 PM\"; it said \"leave by\" the start time) and its buttons share a row. The Next pill and its tooltip say it the same way.",
   "The Settings tabs fade at the right edge to show they scroll."
  ]
 },
 {
  "version": "1.44.2",
  "date": "2026-10-18",
  "title": "A hidden Tasks panel leaves a tab beside News",
  "items": [
   "Fixed: with the Tasks panel switched off (the tasks button in the top bar), only the News tab was left on the right edge, with nothing to bring Tasks back. A hidden Tasks panel now leaves a slim \"Tasks\" tab beside \"News\", the same as one that was snapped shut. A click on the tab opens it again at its width, and the top-bar button opens it too."
  ]
 },
 {
  "version": "1.44.1",
  "date": "2026-10-18",
  "title": "Pomodoro blocks show their work and break bands again",
  "items": [
   "Fixed: pomodoro blocks on the calendar showed one solid colour instead of their work and break bands. A style rule was hiding them. They are back, and a bit stronger: red for the work parts, green for the breaks, each at its real place and length (a long block shows every round), with the one you are in brighter."
  ]
 },
 {
  "version": "1.44.0",
  "date": "2026-10-18",
  "title": "Panels always fit the window, buttons pinned",
  "items": [
   "Fixed: the block window could run off the bottom of the screen, hiding Save. Every window like it (a block, a task, a goal, a new block) now stays inside the app window: when it is taller than the window it scrolls, and its buttons (Save, Cancel, Complete, Delete) stay pinned along its bottom. If it grows while you use it (turning on a repeat or a pomodoro, picking an escalation) it moves up to fit again."
  ]
 },
 {
  "version": "1.43.0",
  "date": "2026-10-18",
  "title": "Onyx://task hand-off from other apps",
  "items": [
   "Other apps can hand Onyx a task with a link: onyx://task?title=...&minutes=...&due=YYYY-MM-DD&notes=...&id=...&from=... Opening it makes the task and brings Onyx forward with Magic add open, the task planned for that day around what is already there, at the length the app gave. The same id sent again updates the task instead of adding another. Built for Tamkeen's review sessions (\"Send to Onyx\").",
   "On Windows an installed Onyx registers onyx:// links itself (a second launch passes the link to the running Onyx). On Android the app now takes onyx://task links too.",
   "Links are checked and clamped (title, minutes 1-600, a real date, safe id), and a flood of them is held back.",
   "Tasks that arrive this way show where they came from (\"Tamkeen\") in Magic add."
  ]
 },
 {
  "version": "1.42.0",
  "date": "2026-10-18",
  "title": "Tasks from other apps come to Magic add, stretch entries by their edges",
  "items": [
   "Stretch any entry by its top or bottom edge. Drag either edge of a block (or a timed task) to change its time: a copy follows the pointer smoothly while a dashed outline shows where it will snap, in 15-minute steps, with the new times on a label. Let go and it settles there. Timed tasks can now be resized too (their length is kept in Onyx), and one undo takes a resize back.",
   "Tasks that arrive from other apps now come to Magic add. When a task shows up from outside (added in Google Tasks or Outlook, or by another app through the MCP server), the Magic add button shows a count and a toast says so. Open Magic add and they are listed above the text box, ticked, to be planned into the day with whatever else you type, around what is already there.",
   "A planned task is the task itself: it gets its time, its length and its travel band, with no duplicate block. \"Not now\" leaves one out of the inbox; undo of the plan puts the task back as it was and back in the inbox.",
   "Onyx only treats tasks as arrivals from the moment each list is first read, so an old backlog never floods the inbox."
  ]
 },
 {
  "version": "1.41.0",
  "date": "2026-10-18",
  "title": "Magic add, fit a described to-do list into the day",
  "items": [
   "Magic add: a sparkles button (sidebar on the PC, above the + on the phone, or press P). Describe what you need to get done, one task per line, and it fits them into the day's free time. Each task gets a length, a place and a best time of day, and the travel between places is counted inside the blocks (shown as the travel band from 1.40). Errands in the same place are grouped, focus work lands in the morning, calls in office hours, a limit like \"by 4pm\" is kept, a long job is split into sittings if it fits nowhere whole, and lunch is kept free. What cannot fit is listed, with \"plan these for the next day\" or \"add as tasks\".",
   "Review before adding: shorten, lengthen or drop a task and it is laid out again at once. Adding is one undo (the bar from 1.40).",
   "Claude (your own API key, Settings > Notion, Drive & AI) estimates the lengths, places and travel times, given your home area, how you get around and the titles and places already in that day. Without a key it guesses from the words (\"an hour and a half\", \"30 min\", \"by 5pm\", groceries, pharmacy and so on). If Claude cannot be reached it falls back to that and says so.",
   "The travel picker now shows a travel length set some other way instead of \"No travel time\"."
  ]
 },
 {
  "version": "1.40.0",
  "date": "2026-10-18",
  "title": "Undo/redo bar, travel time inside the block, stuck drag fix",
  "items": [
   "Undo and redo: after each change a bar pops up along the bottom saying what happened, with ↶ undo and ↷ redo arrows (Ctrl+Z, Ctrl+Y or Ctrl+Shift+Z on the PC). Covers ticking things off, dragging entries and tasks, new blocks, edits, deleting a one-off entry or a task, pasting and adding tasks.",
   "Travel time is now inside the block: its first minutes are the trip. The block shows it as its own striped band labelled \"Travel time\" with its times, the picker says \"in the block\" and shows when to leave and when you are there. Calls and alarms to set off come as the block starts.",
   "Fixed: a dragged entry's outline could stay stuck on the grid after lifting the finger. Reloads wait until a drag is over, and a drag still hanging once the finger is off the screen is finished where the finger was."
  ]
 },
 {
  "version": "1.39.1",
  "date": "2026-10-18",
  "title": "The phone popover never overflows sideways",
  "items": [
   "On the phone, an entry's window no longer needs scrolling left or right: every row wraps, every field shrinks to fit the screen, and the extra AM/PM picker is left out (Android's own time picker has AM/PM)."
  ]
 },
 {
  "version": "1.39.0",
  "date": "2026-10-18",
  "title": "Two-row Now/Next bar on the phone; no sideways panning",
  "items": [
   "On the phone, the Now / Next bar is two rows, so nothing is cut off:",
   "On top, small: what is on now (or \"Free time\") and, beside it, what comes next with its countdown.",
   "Below, full width: the main pill. A small line (\"Next · 7:00 AM · leave by 6:40\", \"Now · until 9:30\", or \"Break · round 2/5\") sits over the whole name, with a countdown on the right (\"5h 09m\", or \"4:32\" in the last hour).",
   "The phone's view no longer slides sideways, which carried the + button and the News tab with it. The screen is fixed like an app's, and sideways swipes go to changing the days."
  ]
 },
 {
  "version": "1.38.2",
  "date": "2026-10-18",
  "title": "The right-click menu stays off touch screens and drags",
  "items": [
   "On the phone, a long press (which picks an entry up to drag it) also opened the Open / Copy / Duplicate / Paste menu over the drag. That menu is for a mouse: it now opens only on a right-click on the PC, and never during a drag."
  ]
 },
 {
  "version": "1.38.1",
  "date": "2026-10-18",
  "title": "Short time-grid blocks keep the name; the time gives way",
  "items": [
   "On a short block (half an hour or less) in the phone's narrow columns, the time squeezed the name out and the circle and icons sat on top of the time. The name now keeps room, and the time shortens (with …) first."
  ]
 },
 {
  "version": "1.38.0",
  "date": "2026-10-18",
  "title": "Starred Gmail and flagged Outlook emails on the globe",
  "items": [
   "The globe's Show bar has Emails: your starred Gmail messages and flagged Outlook messages from the days on the globe.",
   "Each is a node in its own Emails cluster, or under its tags once you tag it. A click opens it in Gmail or Outlook.",
   "Onyx reads only the subject, sender, date and preview line, read-only.",
   "Accounts connected before this version: connect them again once (Settings → Calendars) to allow reading emails. Onyx says which ones need it.",
   "With your own Google Cloud project, also enable the Gmail API there (APIs & Services → Library → Gmail API)."
  ]
 },
 {
  "version": "1.37.0",
  "date": "2026-10-18",
  "title": "Scrub picks the part under the pointer; time row wraps",
  "items": [
   "Drag on the minutes and the minutes move (it picked the hours before): the part under the pointer is found from the text itself, so hours, minutes, AM/PM and a date's month, day and year each move on their own.",
   "The AM/PM picker no longer runs off the edge of the window: the date and time row wraps when there is no room."
  ]
 },
 {
  "version": "1.36.0",
  "date": "2026-10-18",
  "title": "Escalation fixes (Pi kept for earlier users), clearer ladder",
  "items": [
   "Fixed: since 1.34, Voice call and Critical didn't reach a Raspberry Pi whose reminder list was left on the default. Onyx took the setup for \"Alarm on my phone\" and kept the reminders off Google Tasks, so only the phone's alarm rang. Anyone who had Pi reminders keeps the Pi, and reminders saved in the meantime get their Pi task back by themselves.",
   "\"Alarm for everything as it starts\" (Android) is now off unless you turn it on. It rang the phone alarm at every start, whatever the escalation said. Now:",
   "Push only: a notification.",
   "Voice call: one call.",
   "Critical: a call, and another 10 minutes later unless you tap Leaving now.",
   "Alarm: your phone rings full screen until you press a button.",
   "The escalation choices are a clear list, one row each, with an icon, a colour and what each one really does (naming the way it goes out: the Pi, Twilio, ntfy or your phone)."
  ]
 },
 {
  "version": "1.35.0",
  "date": "2026-10-17",
  "title": "Times on every item and in the task window; clicks don't make blocks",
  "items": [
   "Every item on the calendar shows its time: short blocks beside their name (they hid it before), all-day items \"All day\".",
   "A task's window shows its time next to its date, and you can set or change it there (it is written into the name, which is how Google Tasks keeps a time). Empty means all day.",
   "A click that wobbles a little no longer turns into a new block: blocking out time needs a real drag, and a plain click on an empty slot still opens a new block."
  ]
 },
 {
  "version": "1.34.0",
  "date": "2026-10-17",
  "title": "Calls & alerts for anyone, the phone due screen, Pomodoro everywhere",
  "items": [
   "Alarm on my phone: the Onyx Android app rings a full-screen alarm. Nothing to set up.",
   "Push notification (free): install the ntfy app, subscribe to a topic of your own, and type it here. This PC sends a loud push at the time.",
   "Phone call (Twilio): fill in your Twilio account SID, auth token, your Twilio number and your own number. This PC phones you and reads out the reminder. Test buttons try it right away.",
   "Raspberry Pi (advanced): the existing Pi setup, unchanged. Anyone who already had the Pi set up stays on it.",
   "Reminders from this PC land on the exact minute. Quiet hours are kept.",
   "As something comes up (within 10 minutes) or has just started, the Onyx app on the phone shows it full screen. It has a countdown ring and the leave-by time, and goes green → amber → red and pulsing as it nears.",
   "Buttons: Done (a task) or Leaving now, Snooze 5 min, Dismiss, Open.",
   "A Pomodoro block shows Work or Break there too, with the chunk's time left.",
   "On the calendar, a Pomodoro block is colour-coded: work in red, breaks in green, the chunk you're in brighter.",
   "While one is on, the big Now pill is the timer: WORK (red) or BREAK (green), the chunk's countdown, its round, and a draining gauge. On the phone too.",
   "The Android launcher, lock-screen panel and live notification show the phase (WORK / BREAK), its countdown and round, with the bar in the phase's colour."
  ]
 },
 {
  "version": "1.33.0",
  "date": "2026-10-17",
  "title": "Next bar fixes, copy/paste, draggable dates and times, edge arrows, and more",
  "items": [
   "The Now / Next bar finds what is coming:",
   "A task you just made reaches it right away. Before, a change made while it was reading could be dropped.",
   "It looks a week ahead, so late in the evening it still finds tomorrow's first thing.",
   "Tasks due today with no time show as \"To do today\" (+N more) when nothing timed is left today, instead of \"Nothing else timed\".",
   "Copy and paste on the calendar:",
   "A click highlights an entry. Ctrl+C copies it, and Ctrl+V pastes a copy wherever the pointer is: that day and, on the time grid, that time.",
   "Right-click an entry for Open, Copy, Duplicate and Paste here, or an empty spot to paste there.",
   "Dates and times can be dragged: press on the hour, minute, day, month or year in a window and drag right to move it up, left to move it down.",
   "A 12-hour time has an AM/PM picker beside it, and the boxes are wide enough that nothing is cut off.",
   "Arrows at the calendar's sides: as the pointer nears the left or right edge, an arrow appears; click it for the previous or next days.",
   "The globe zooms in only until it touches the top and bottom of the screen.",
   "A goal's steps on the calendar show the goal's progress bar, which moves along as steps are ticked off.",
   "Android: when \"Display over other apps\" can't be switched on, the Home & lock screen tab explains how to allow restricted settings, with a button to App info."
  ]
 },
 {
  "version": "1.32.0",
  "date": "2026-10-17",
  "title": "The alarm is named after what is due as it rings",
  "items": [
   "The phone's alarm is named after the task or event that is due as it rings. Its name, start time and type are looked up at that moment, so a task renamed or moved since the alarm was set shows as it is now, on the full-screen alarm and on its notification."
  ]
 },
 {
  "version": "1.31.0",
  "date": "2026-10-17",
  "title": "Snap-shut panels, smooth phone dragging, no goal bars",
  "items": [
   "Drag the sidebar or the Tasks panel 30% narrower than it can go, and it fades to show it will snap shut. Let go, and it becomes a slim tab at its edge with its name; a click on the tab opens it again at its width. News snaps to its own tab the same way.",
   "Dragging a block on the phone is smooth. The carried copy moves once per screen frame instead of several times, the page is measured once per drag, and the copy is flat and light, so it no longer stutters or leaves artifacts.",
   "Goals no longer sit across the top of the calendar. Their steps still show as normal items, with the goal's flag, and in the Now / Next bar when one is current or next. The goals stay in the sidebar and on the globe."
  ]
 },
 {
  "version": "1.30.0",
  "date": "2026-10-17",
  "title": "The phone alarm rings and shakes until a button is pressed",
  "items": [
   "Android's alarm clock goes off at the exact minute, with the phone asleep, and wakes it.",
   "It rings your alarm sound at alarm volume (raised to at least two thirds if it was lower), on a loop, and vibrates hard without stopping.",
   "It never stops by itself. Only Stop, Snooze 5 min or Leaving now (Done, for a task) end it, on the full-screen alarm or on its notification.",
   "It works whatever your home screen and lock screen settings are. The Onyx app hands the coming times to Android whenever it loads the calendar, and Android keeps them after the app is closed and after a restart.",
   "It rings as each timed event or task starts (\"Alarm as things start\", on by default), and at the call time of anything whose escalation is Alarm. Turn the first off in Settings → Home & lock screen.",
   "To wake the phone into the full-screen alarm, allow \"Full-screen alarms\" in that tab. Without it, it still rings and shakes, as a notification with the buttons."
  ]
 },
 {
  "version": "1.29.0",
  "date": "2026-10-17",
  "title": "Alarm on the escalation ladder",
  "items": [
   "The escalation ladder has a fifth choice, Alarm: Off / Push only / Voice call / Critical / Alarm.",
   "With Alarm, your phone rings a full-screen alarm at the call time (the event's start, unless you pick another time). It wakes the phone, rings and vibrates until you press Stop, Snooze 5 min or Leaving now. The Pi doesn't call or push.",
   "On the PC, the usual popup comes at that time.",
   "An Alarm escalation rings whether Onyx is on your home screen or your lock screen. \"Alarm as things start\", in Settings → Home & lock screen, still rings for everything else.",
   "The Pi's script is updated on the Pi: it leaves Alarm entries to the phone. A call time at or after the start now rings too."
  ]
 },
 {
  "version": "1.28.0",
  "date": "2026-10-17",
  "title": "Any call time (default the start), alarms as things start",
  "items": [
   "The Pi's call time is a time picker now: set any time you like. It starts at the event's own start time, rather than an hour before. A call set for the start (or after it) rings, and the Pi says \"is starting now\" or \"started 10 minutes ago\". This needs the updated Pi script.",
   "Android: with Onyx on the lock screen, an alarm rings as each timed event or task starts. It uses Android's alarm clock, so it comes on time even when the phone is asleep. It wakes the phone and fills the screen, over the lock screen, ringing your alarm sound and vibrating until you press Stop, Snooze 5 min, or Leaving now (Done, for a task). Leaving now also tells the Pi not to call about it. Turn it off in Settings → Home & lock screen → Alarm as things start.",
   "A window's buttons wrap on a narrow phone screen, instead of Save running off the edge."
  ]
 },
 {
  "version": "1.27.0",
  "date": "2026-10-17",
  "title": "Now pill first, one window for every entry, Stop all",
  "items": [
   "While something is on, it is the big pill at the top. It counts down what is left of it, and its gauge drains as it runs; it turns amber in the last 5 minutes.",
   "What comes next sits to its right as a clearly smaller pill, with its own countdown, leave-by time and colour: green, amber, or red when it's close.",
   "With nothing on, the next thing is the big pill, as before.",
   "On the phone, the bar shows the big pill only, for room.",
   "Clicking any of them opens the same window. The sections come in the same order: when, where, repeat, notes, tags, Breakdown, Pomodoro and the Pi.",
   "The hammer (Breakdown) works on calendar entries and blocks too. Its steps go into the notes (your own notes, on a read-only calendar), or become tasks on that day.",
   "Calendar entries and blocks have the done circle and a Complete button too, with the same sweep, chime and Undo. A ticked-off one drops out of Now and Next.",
   "Tasks can be deleted from their window.",
   "Every window keeps its permanent tag saying where it came from: Google Calendar, Google Tasks, Outlook, an Onyx block, and so on. It now also says when the entry repeats.",
   "A repeating task's window, and its \"Edit all\" window, have Stop all.",
   "Google Tasks doesn't let other apps end its repeats, and it goes on adding a copy for each day. So Stop all deletes every open copy, and for the next two months deletes the copies Google still adds.",
   "A task of the same name that you add through Onyx is left alone."
  ]
 },
 {
  "version": "1.26.0",
  "date": "2026-10-17",
  "title": "Repeating blocks and the Backburner",
  "items": [
   "A block's window has a Repeat checkbox under the calendar picker. Tick it and pick how often:",
   "Daily.",
   "Weekly, on the days you pick.",
   "Monthly, on the dates you pick.",
   "Yearly, on the months and dates you pick. It describes the rule in words as you choose, for example \"Every Monday and Wednesday\" or \"Monthly on the 1st and 15th\".",
   "Each repeat wears a ↻ tag on the calendar. Hovering shows its rule.",
   "A change to one repeat goes to all of them: the name, notes, tags, time and length.",
   "Drag one to another day, and every one moves by as much. Monday and Wednesday dragged a day later become Tuesday and Thursday.",
   "Turn the repeat off on one, and that day becomes its last. Earlier ones stay.",
   "\"Delete all\" removes every repeat, after asking. \"Skip this day\" takes just that one off.",
   "Google Calendar and Onyx's own calendars repeat on any days and dates. Outlook repeats on only one date a month or a year, and says so if you pick more.",
   "Repeats made in Google Calendar or Outlook show and move the same way. A rule Onyx can't show exactly, like every 2 weeks, is left as it was.",
   "The add-task bar has a Backburner switch: a stove icon with a little purple slider. With it on, the new task gets no date, even with a time in its name. It goes to the Backburner bar at the foot of the task list.",
   "The Backburner bar folds up, and opens to show those tasks. Pick a day on one to schedule it, and it leaves the Backburner.",
   "Backburner tasks are kept in Onyx and shared with your linked desktops."
  ]
 },
 {
  "version": "1.25.0",
  "date": "2026-10-17",
  "title": "Onyx Home (a launcher) and Onyx on the lock screen",
  "items": [
   "What is on now, with a progress bar of how far through it you are and the time left.",
   "What is next, with a live countdown, and \"Leave by\" when one is set.",
   "The Pi's calls: a coming call is mentioned an hour ahead. While it rings, a call card has \"Leaving now\" (or \"Done\" for a task), and tapping it stops further calls.",
   "Your goals' progress bars.",
   "The rest of today, and the start of tomorrow. Tap any of it to open Onyx on that day.",
   "Swipe up, or tap the handle above the dock, for every app, with search. Enter opens the first match.",
   "Swipe down for notifications.",
   "Hold an app for its shortcuts, to add it to the home screen or the dock, to move it, for App info, or to uninstall it.",
   "Hold an empty spot to add or remove widgets, change the wallpaper, choose where Onyx shows, or switch home apps.",
   "Work-profile apps are included. Tap the clock for your alarms, or the date to open Onyx.",
   "To use it, choose \"Make it my home app\" in Settings → Home & lock screen, or Android's Settings → Apps → Default apps → Home app.",
   "A live notification shows what is on now with its progress bar, or what is next with a countdown, and the Pi's next call. On Android 16 it is a Live Update, at the top of the lock screen and as a chip in the status bar.",
   "When the Pi calls, an alert comes with \"Leaving now\" and \"Open Onyx\". It fills the locked screen if you allow full-screen alerts.",
   "With \"Display over other apps\" allowed, the full Onyx panel comes up over the lock screen each time the screen turns on. Swipe up, or tap Unlock, to unlock as usual."
  ]
 },
 {
  "version": "1.24.2",
  "date": "2026-10-17",
  "title": "Phone update check without the API limit; settings fit the phone",
  "items": [
   "The phone's \"Check now\" for updates no longer says it \"could not reach GitHub\" when it can. GitHub allows only 60 update checks an hour from one home connection, and they had run out. The phone now reads the same release file the PC's updater uses, which has no such limit. It only offers a new version once its APK is up.",
   "Settings on the phone: the calendar picker under \"New blocks go to\" sits under its label, instead of squeezing the words into a narrow column. The tabs stop before the close button instead of sliding under it.",
   "Tapping a button twice no longer stacks the same message several times."
  ]
 },
 {
  "version": "1.24.1",
  "date": "2026-10-16",
  "title": "Call times follow the Pi's check interval everywhere",
  "items": [
   "When you set how often the Pi checks (Settings → Pi calls → \"The Pi looks every\"), Onyx now uses that interval everywhere it works out when a call will come. That includes the time shown for tasks the Pi phones about, and the call-time choices in the event window. Before, some places still assumed 30 minutes. Spotted by the personal edition's session."
  ]
 },
 {
  "version": "1.24.0",
  "date": "2026-10-16",
  "title": "Leave-by and the escalation ladder, action cards, rollover tray, Breakdown",
  "items": [
   "The status pill has a state dot: green when you have more than 30 minutes, amber from 30 to 10, red under 10. It reads like \"NEXT: Dentist · Leave by 2:15 PM · 00h 47m\".",
   "What's on now has a Time Timer disc in the corner of its block, draining smoothly as the time runs out.",
   "Transition buffers: after a meeting that another one follows, a striped 15-minute \"Transition\" band shows the time to get from one to the next. It turns amber when the gap is tighter than that. These are the only stripes on the calendar now. Turn them off in Settings → General.",
   "Each event has a Leave time: how long before it starts you need to set off.",
   "Escalation: choose Off, Push only (an ntfy alert, no call), Voice call (at the leave-by time), or Critical (a call, then another 10 minutes later unless you tap Leaving now).",
   "At that moment a full-screen action card comes up on the PC (and in the phone app while it's open):",
   "🚀 Leaving now stops any further calls about it.",
   "⏱️ Snooze 5m brings the card back in five minutes.",
   "🔀 Need a 2-min breakdown lists tiny steps out of the door, taken from the event's notes or a short routine, with a two-minute timer.",
   "A leave-by time with no Pi reminder still brings up the card.",
   "The Pi side: the call times, push-only and \"Leaving now\" need the updated task_caller.py on the Pi. Settings → Pi calls → \"The Pi looks every\" should match how often it checks; every 5 minutes lands calls right at the leave-by time.",
   "Unfinished tasks from earlier days are now Carried over: slate grey, never red, and no longer on the calendar's timeline.",
   "They wait, folded up, in the Rollover tray at the top of the Tasks panel. Each one has Schedule today, Move to later, and Let it go (the date comes off and it rests in Someday). Undo works on all three.",
   "Anything left in the tray for two weeks moves to Someday, on the outer orbit of the globe.",
   "In a task's window, pick 1 to 5 hammers and tap Break it down. One hammer gives a few broad steps; five give tiny micro-steps.",
   "Keep the steps as a checklist in the notes (the 2-minute breakdown uses them too), or turn them into tasks.",
   "It uses Claude with your own API key, entered in Settings → Notion, Drive & AI, and sends only the task's name and notes."
  ]
 },
 {
  "version": "1.23.0",
  "date": "2026-10-16",
  "title": "The News panel reads Videos pages; news in Tamkeen's language",
  "items": [
   "YouTube stopped answering the per-channel news feeds that the News panel read, so the panel had no stories and the channel buttons had nothing to filter. Onyx now reads each channel's Videos page instead. Stories load again, and tapping a channel shows only that channel's stories.",
   "Also in this release: hover cards stay hidden while you drag an entry.",
   "With Tamkeen on your PC, the Tamkeen switch in the News panel now brings news in the language Tamkeen is set to teach (its \"I am learning\"), and the videos open in Tamkeen's player.",
   "Arabic: Al Jazeera Arabic, BBC News Arabic, Sky News Arabia, Al Arabiya, Asharq News, DW Arabic.",
   "Also Spanish, French, Japanese, Chinese, Russian, Italian and Tagalog, each with its main news channels.",
   "Titles are in the original language, and Arabic titles read right to left.",
   "Change the language in Tamkeen and the News panel follows within a minute. Turn the switch off for your usual channels."
  ]
 },
 {
  "version": "1.22.0",
  "date": "2026-10-16",
  "title": "",
  "items": [
   "Now / Next: the countdown to your next task is now the focal point of the bar. It's a centred pill with the task's name and a live h/m/s countdown in steady digits, a pulsing dot, a soft glow, and a thin bar that runs down.",
   "Two-row header: the top row is for getting around; the row under it holds what's happening now and actions for it (Now / Next, the pomodoro timer, undo, refresh).",
   "Calmer task blocks: no more stripes. A task whose time has passed gets a calm solid fill, with its colour kept in the left edge. Done tasks stay dim with a white check, and anything still ahead is full colour.",
   "Easier to read: secondary grey text has more contrast.",
   "Tasks panel: each group (From earlier, Today, Upcoming, No date) folds open and shut, and tasks show as cards.",
   "Hover previews: pointing at a calendar block shows a card with everything a short block cuts off. Short blocks now have a minimum height.",
   "Globe: an Inbox drawer for anything not yet sorted into a cluster (drag items from it onto a cluster), a toolbar in zones with one New menu, clusters sized by how much they hold, clearer depth, and names placed so they don't overlap.",
   "New icon: the PC app now uses the Orbit mark, the same as the Android app."
  ]
 },
 {
  "version": "1.21.0",
  "date": "2026-10-16",
  "title": "Carry entries freely, drag to the edge to turn the week",
  "items": [
   "When you pick up an entry, it now follows the mouse (or your finger) freely, lifted with a shadow. A dashed outline shows where it will land, and it snaps to the grid when you drop it.",
   "Drag to the edge to change weeks: hold an entry at the calendar's right edge and it turns to the next week. Keep holding to go further, then drop it on the day you want. The left edge, over the times, goes back a week. The edges light up while you drag, and fill up just before the page turns."
  ]
 },
 {
  "version": "1.20.1",
  "date": "2026-10-16",
  "title": "The globe pauses while the window is hidden",
  "items": [
   "The globe now stops drawing while Onyx is hidden in the tray or minimised, and carries on when you open it again. Since 1.17.0 it had kept spinning in the background, using power for nothing. That change made the chimes keep time while hidden, which they still do."
  ]
 },
 {
  "version": "1.20.0",
  "date": "2026-10-16",
  "title": "Popups that ring, full-colour bars, a sweep when done",
  "items": [
   "When the Pi phones you about an event, block or timed task, a popup appears in the corner of the screen at the same moment. It shows what's coming and how long until it starts, and it rings like a phone.",
   "When something starts, another popup comes up with a chime.",
   "Each popup has three buttons: Open shows the entry in Onyx, Snooze 5 min brings the popup back later, and Got it closes it. Esc and Enter work too.",
   "The popups appear over every window, even while Onyx is hidden in the tray, without taking the keyboard from what you're typing in.",
   "On the phone they show inside the app while it's open.",
   "The bell on the Now / Next bar mutes the ringing. Settings → General turns the popups off.",
   "Tapping a task's circle on the calendar sends a bright sweep across the whole bar, fills the circle white with a check, and plays a rising chime.",
   "Entries still to do are now full-colour bars. Done tasks and past entries go dim, keeping their colour only in the edge."
  ]
 },
 {
  "version": "1.19.0",
  "date": "2026-10-16",
  "title": "A satisfying tick, done tasks stay on the calendar",
  "items": [
   "Tap the circle at the left of a task on the calendar to mark it done. It works the same whether the task is past due or current.",
   "The circle pops and fills white, a check mark draws itself in, a small burst of sparks goes off, and the name is struck through. You hear a soft click, and the phone gives a short buzz.",
   "Done tasks now stay on the calendar with a white circle, so you can see what you finished. Tap the white circle to bring a task back.",
   "Ticking a task off in the Tasks panel gives the same click and burst.",
   "If you've asked your computer or phone to reduce motion, the circle just fills, without the animation."
  ]
 },
 {
  "version": "1.18.0",
  "date": "2026-10-16",
  "title": "Shame-free handling of tasks from earlier days",
  "items": [
   "Unfinished tasks from earlier days are no longer called \"Overdue\" or shown in red. They sit under From earlier, in a calm amber.",
   "Each one has one-tap Today and Tomorrow buttons, and its date chip opens a picker for any other day. Its time of day stays the same.",
   "→ Today and → Tomorrow at the top of the section move all of them at once. Copies of a task that repeats in Google Tasks are left alone, since the next copy comes by itself. \"Clear missed\" in that task's window lets the old copies go.",
   "On the calendar, stripes now follow the now line. Only an open task whose time has passed is striped. Everything ahead of the now line is fully coloured, including a task you just moved there."
  ]
 },
 {
  "version": "1.17.0",
  "date": "2026-10-16",
  "title": "The Now / Next bar",
  "items": [
   "A bar under the top bar shows Now (what you're in, with the time it has left, or \"Free time\") and Next (your next timed event or task, and when it starts).",
   "In large type it shows how much time is left before the next thing: minutes, then minutes and seconds in the last ten.",
   "The bar empties over the last hour. It turns amber at 15 minutes, orange at 5 minutes, and pulses red in the last minute.",
   "You can hear it too: a soft tone and an alert come 5 minutes before, and a chime and \"Starting now\" when it starts. The bell on the bar mutes the sounds.",
   "Click Now or Next to open that entry.",
   "It's on the PC and the phone. Turn it off in Settings → General (each device remembers its own choice).",
   "On the PC, the chimes come on time even while Onyx is hidden in the tray."
  ]
 },
 {
  "version": "1.16.0",
  "date": "2026-10-16",
  "title": "Open news videos in Tamkeen",
  "items": [
   "When Tamkeen, the Arabic study app, is installed on the PC or the phone, the News panel shows a Tamkeen switch next to the channel button.",
   "While the switch is on (green), tapping a news video opens it in Tamkeen's player, with its clickable captions and word lookups, instead of playing it in Onyx. If Tamkeen is already open, the video goes to that window.",
   "The bar under the player also has a Tamkeen button, to send just the video you're watching.",
   "Live streams still play in Onyx, because Tamkeen needs a video's captions.",
   "This needs a Tamkeen version that takes links from other apps. On the phone, an older Tamkeen gets an \"update Tamkeen\" message. On the PC, an older Tamkeen opens but doesn't load the video."
  ]
 },
 {
  "version": "1.15.0",
  "date": "2026-10-16",
  "title": "Pick the Pi call time, timed goal steps, tick tasks on the calendar",
  "items": [
   "Turn on \"Phone reminder\" for a block or event, and a time picker appears under the switch. Choose any half-hour from the day before up to the start, or leave it at the usual time.",
   "The call moves with the event if you move it.",
   "The Pi reads the chosen time from the reminder task's notes (\"Call at: …\"). It also says how long is left, for example \"due in 3 hours\". This needs the updated task_caller.py on the Pi. An older script keeps calling at the usual time.",
   "Each step in the goal builder has a time of day. A step with a time goes on your calendar at that time, including repeating daily, weekday and weekly steps.",
   "The step keeps its plain name in the goal. Its task is named with the date and time, the way Onyx and the Pi read times.",
   "Each step now takes two lines: its name on the first, and how often, its date and its time on the second.",
   "Click a task's circle on the calendar to mark it done. The circle fills in and the task moves to Archived, with Undo.",
   "Click the rest of the task to open it. Its window now has a \"Complete\" button (it used to say \"Archive\")."
  ]
 },
 {
  "version": "1.14.2",
  "date": "2026-10-16",
  "title": "Resizable sidebar, Tasks and News panels",
  "items": [
   "Drag the inner edge of the left sidebar, the Tasks panel or the open News panel to make it wider or narrower. The edge lights up when you point at it.",
   "Double-click an edge to put that panel back to its usual width.",
   "Each PC remembers its own widths.",
   "The calendar always keeps at least 380 pixels. When room runs short, for example when you open News, the Tasks panel gives way first, then the sidebar."
  ]
 },
 {
  "version": "1.14.1",
  "date": "2026-10-16",
  "title": "A date bubble on each task",
  "items": [
   "Each task in the Tasks panel has a small date chip at the end of its line, after its tags: \"Today\", \"Tomorrow\", \"Oct 22\", or \"Date\" when it has none. Overdue dates show in red.",
   "Tap it to open a date picker. The day you pick moves the task, in Google Tasks too, the same way dragging it in the calendar does. A time the task has stays the same, and a date written in its name is updated so the Pi calls on the right day.",
   "\"Clear\" in the picker removes the date."
  ]
 },
 {
  "version": "1.14.0",
  "date": "2026-10-16",
  "title": "Linked desktops",
  "items": [
   "Settings → Desktops. On the PC that is set up, choose \"Show a link code\". On the other PC, enter that PC's address and the code under \"Join a linked desktop\". The code works once, for 10 minutes.",
   "Linked desktops share the Google credentials file and the Google and Outlook sign-ins, so a new PC needs no setting up. Load a credentials file on one PC and every linked PC has it within seconds.",
   "They also share Notion, calendar links, tags, notes, goals, repeats, pomodoro splits, memos, the globe's Notion, Drive and web pins, the local time-block calendars, hidden calendars, the Pi settings and the News channels.",
   "Each PC keeps its own files and folders pinned from its disk, its window layout and its server settings.",
   "Changes reach the other desktops within seconds while they are on, and as soon as they come back otherwise. When the same thing is changed on two PCs, the later change wins.",
   "The phone uses whichever desktop is on. It learns the other desktops' addresses by itself. A phone paired only with the PC that joins needs pairing again, from any of the PCs.",
   "Everything sent between desktops is encrypted with a key only linked desktops hold. The link code lets two PCs agree on that key without the key ever crossing the network.",
   "Jobs that must happen only once, such as adding the next copy of a repeating task ticked off in Google Tasks, are done by one desktop at a time.",
   "Desktops reach each other the same way the phone does (same wifi, or anywhere with Tailscale), so \"Reachable from your network\" must be on."
  ]
 },
 {
  "version": "1.13.2",
  "date": "2026-10-15",
  "title": "Quieter globe, clusters open on tap",
  "items": [
   "Only cluster (tag) names show on the globe. Tap a cluster to open it: its items spread out and their names appear. Tap it again, or tap empty space, to close it.",
   "Items can no longer be dragged between clusters by touch, so a finger drag always spins the globe. To move an item to another cluster, tap it and change its tag. On the PC, dragging with the mouse still works.",
   "On the PC, hovering an item shows its name and notes as a tooltip."
  ]
 },
 {
  "version": "1.13.1",
  "date": "2026-10-15",
  "title": "Widget loads, globe centred, tag suggestions",
  "items": [
   "Widget: the 4x4 month layout used a plain View as a divider, which widgets may not contain, so it showed 'An error occurred when loading widget'. Now a FrameLayout; test/widgets.test.js checks every widget layout uses only views widgets allow. Month and weekday names use the plain (not stand-alone) forms.",
   "Globe: centred between the toolbar and the footer, easing along when the toolbar folds or opens (it sat at 54% of the height).",
   "Tags: the browser's own suggestion list (a datalist) drew over the form in the Android app; existing tags are now chips to tap under the field, filtered by what is typed."
  ]
 },
 {
  "version": "1.13.0",
  "date": "2026-10-15",
  "title": "Orbit icon, 4×4 month widget, swipe between dates",
  "items": [
   "Android: new 'Orbit' app icon (adaptive, themed on Android 13+) and splash; the widget is added at 4×4 and shows the month with the picked day's agenda; the globe widget is gone.",
   "Phone: swipe the calendar left or right to change dates; a roomier goal editor; a short date range in the top bar that fits, with Undo only when there is something to undo."
  ]
 },
 {
  "version": "1.12.0",
  "date": "2026-10-15",
  "title": "Release workflow can tag and release from the Actions tab",
  "items": [
   "The phone works from any network through Tailscale: it learns the PC's current addresses from the PC itself, so no new scan is needed once Tailscale is on both. Settings on both sides show whether \"Away from home\" is on, with setup steps when it isn't.",
   "The globe's toolbar folds down to Day / Week / Month / Range behind an arrow; the phone starts folded.",
   "A phone talking to an older Onyx on the PC says once that the PC needs updating, instead of \"Unknown command\" errors.",
   "Releases: GitHub Actions now builds the Windows installer next to the APK, and the release notes are the tag's message."
  ]
 },
 {
  "version": "1.11.0",
  "date": "2026-10-14",
  "title": "Android home-screen widgets",
  "items": [
   "Two widgets in the picker, Onyx Calendar and Onyx Globe, each switching between the two. Both resize freely (110x40dp to full screen), and the layout follows the size: a one-row strip (what is next, or a small globe), a day's agenda or the globe, and the whole week when tall.",
   "Interactive: step through days, tap the date for today, turn the globe, switch views, refresh, open the app; tap a row to open that day, tap the check mark to tick a task off (through a small invisible activity, since Android blocks opening the app from a broadcast).",
   "The globe is drawn natively: a sphere with a cluster per tag, entries around it, back to front, sized to the widget.",
   "The widgets read from the PC themselves (GET /api/agenda, /api/tasks, /api/tags, POST /app/rpc), with the address and token the app hands over, every 30 minutes, after changes in the app, and on refresh; offline they keep the last copy and say so.",
   "onyx://open?view=calendar|globe&date=... opens the app there.",
   "/api/agenda now includes each entry's colour."
  ]
 },
 {
  "version": "1.10.0",
  "date": "2026-10-14",
  "title": "Pomodoro timer, files and folders on the globe",
  "items": [
   "Any event, time block or task can be split into work and rest chunks. A task also gets a start time (written into its name, which the Pi reads) and a length, so its block on the calendar is as long as the session. Goal steps open their task's settings from a clock button.",
   "The day and week views draw the rest chunks inside the block where they fall.",
   "A timer in the top bar starts by itself when a pomodoro block's time comes: \"Task name - working\" / \"Task name - rest\", a countdown, the round, a progress line, and a chime plus a notification at each switch. Stop hides it for that block. While it runs, the date range gives way so the label stays readable.",
   "A repeating task's split carries on to its next copy; a block moved to another calendar keeps its split.",
   "The window may chime without a click first.",
   "\"+ File\" pins files or folders from this PC (the PC's own picker), or drag them from File Explorer or the desktop onto the globe; onto a tag's cluster to tag them.",
   "Open and Show in folder work only on pinned items, from the PC; the phone lists them. Moved or deleted files are marked. IPC names: files:pick, files:add, files:open (PC only)."
  ]
 },
 {
  "version": "1.9.0",
  "date": "2026-10-14",
  "title": "Daily goal steps, Google repeats as one node, links",
  "items": [
   "A step can be Once or a habit (Daily, Weekdays, Weekly): its task repeats, every time it is done is logged, and it counts toward the goal in part (12 of 90 days). Ticking a step in the goal window is saved at once (goal:step) and moves the progress bar; progress shows as a percentage.",
   "Google's API has no repeat field: each copy is its own task. Copies with the same name in the same list are one series; how often they repeat is worked out from their dates. The globe shows one node, \"Name (repeated)\", in a Repeating cluster. \"Edit all\" changes the name, time and notes of every open copy; \"Clear overdue\" ticks off missed days. How often can only be changed in Google Tasks (repeats Onyx keeps stay fully editable).",
   "Every window shows its source (Google Calendar, Google Tasks, Outlook, To Do, calendar link, Onyx), the calendar or list and account, and how it got there (added from Onyx, a goal's step, a Pi reminder, a repeat). Entries added from Onyx are remembered.",
   "Links in any notes get an \"Open link\" button (http or https only).",
   "\"+ Link\" pins any web address to the globe (library: source 'web').",
   "Clusters tab: tick boxes per tag (and \"Without a tag\"); unticking hides a cluster at once, without a reload or Save. Remembered on this screen.",
   "Tasks can be dragged from the Tasks panel onto a cluster (tag or day).",
   "Notion and Drive items ask which tags to add before they are pinned.",
   "Undoing a repeating task moves its goal step back before deleting the next copy, so the step keeps its task."
  ]
 },
 {
  "version": "1.8.0",
  "date": "2026-10-14",
  "title": "Goals and repeating tasks",
  "items": [
   "A long-term goal has a name, a time frame, notes, tags, a colour and steps. It is set from \"+ New goal\" in the sidebar; \"Spread dates\" spaces the steps out up to the target date.",
   "Each step is a real task in Google Tasks / To Do, so it shows in the Tasks panel (with a goal badge), on the calendar and in Google; the Pi phones about it as usual. Steps follow their tasks: done or moved in Onyx or Google.",
   "The time frame is one bar across the calendar, filled with the progress, and it can be hidden from the sidebar like a calendar.",
   "On the globe a goal is one node with a progress ring. Its step tasks and its bar are not drawn on their own, so a goal never shows up many times.",
   "MCP: list_goals.",
   "A task can repeat every day, weekday, week, 2 weeks, month or year (Repeat in the task popover). Google Tasks has no API for repeats, so Onyx keeps the rule: when the task is done, in Onyx or in Google, the next one is added with the next date (never in the past) and the rule moves to it. Undo takes it back.",
   "Providers gain getTask, so a task gone from the open list can be told apart: done (next one added) or deleted (the repeat ends)."
  ]
 },
 {
  "version": "1.7.0",
  "date": "2026-10-14",
  "title": "A News tab with YouTube news",
  "items": [
   "A collapsible tab on the right edge (a pull tab on the phone) opens a News panel: the latest videos from YouTube news channels, newest first, with a player.",
   "Stories come from each channel's public feed, read by the PC (no API key); Shorts are left out, and the list refreshes every 10 minutes while open.",
   "Channels: BBC, Reuters, AP, NBC, CBS and Al Jazeera to start, more to switch on, and any channel can be added by link or @handle. Shared with the phone.",
   "24/7 live streams (NBC News NOW, CBS News, Al Jazeera, DW, France 24, Bloomberg).",
   "Next plays the following story, and so does the end of a video.",
   "The window is a file:// page, so YouTube's player got no Referer and refused to play (Error 153); main.js adds one to YouTube requests."
  ]
 },
 {
  "version": "1.6.2",
  "date": "2026-10-14",
  "title": "Notes on every task and item",
  "items": [
   "Tasks get an editable notes box, saved to Google Tasks / To Do, with a preview line in the Tasks panel and the Archived tab.",
   "Event and block notes grow as you type; on read-only calendars your notes are kept in Onyx (memos), next to the calendar's own.",
   "Pinned Notion pages and Drive files take notes too (kept in Onyx).",
   "Entries with notes show a note icon; hovering one in the calendar or on the globe shows them. MCP returns pin notes and my_notes on events."
  ]
 },
 {
  "version": "1.6.1",
  "date": "2026-10-14",
  "title": "Due dates when adding, Undo, Archived tasks",
  "items": [
   "The add bar in the Tasks panel takes a due date (or Today / Tomorrow); a picked date wins over one typed in the name, so Google Tasks and the Pi agree.",
   "The task popover has a date field, for tasks without a date to drag.",
   "Marking a task done archives it: an Undo toast, an Undo button at the top and Ctrl+Z mark it not done again.",
   "An Archived tab lists tasks completed on a picked day (read back from Google Tasks / To Do), with Restore and Delete forever. Delete is gone from the popover."
  ]
 },
 {
  "version": "1.6.0",
  "date": "2026-10-14",
  "title": "Enter keys on either device",
  "items": [
   "Enter keys on either device"
  ]
 },
 {
  "version": "1.5.1",
  "date": "2026-10-14",
  "title": "Android updates inside the app",
  "items": [
   "Android updates inside the app"
  ]
 },
 {
  "version": "1.5.0",
  "date": "2026-10-14",
  "title": "Tasks group by due date on the globe; drag items between clusters",
  "items": [
   "Tasks group by due date on the globe; drag items between clusters"
  ]
 },
 {
  "version": "1.4.1",
  "date": "2026-10-13",
  "title": "",
  "items": [
   "Small fixes"
  ]
 },
 {
  "version": "1.4.0",
  "date": "2026-10-13",
  "title": "Update button and new-version popups",
  "items": [
   "Windows: an update button in the title bar checks GitHub releases; the app also checks shortly after starting and every six hours. A popup shows the new version and its notes; \"Update now\" downloads it with a progress bar, installs it silently and restarts (electron-updater).",
   "Android: the app checks the latest release for a newer APK, shows the same popup, and hands the download to the browser to install.",
   "Settings > General: \"Check now\".",
   "Releases now carry latest.yml and the installer blockmap for the updater."
  ]
 },
 {
  "version": "1.3.0",
  "date": "2026-10-13",
  "title": "Globe button, notes, Notion and Drive on the globe",
  "items": [
   "A globe button in the title bar flips between the calendar and the globe (G on the keyboard); it replaces the Graph view button",
   "Notes: written in Onyx, tagged into clusters, shown as diamonds",
   "Notion pages and Google Drive files can be searched and pinned to the globe (squares), tagged, and opened from it. Notion uses an internal integration secret (Settings > Notion & Drive); Drive uses the Google sign-in with the new drive.metadata.readonly scope",
   "Untagged notes and documents gather in Notes / Notion / Drive clusters; \"Cluster by Sources\" groups everything by where it comes from",
   "MCP: list_notes and create_note",
   "The phone app gets all of it through the PC"
  ]
 },
 {
  "version": "1.2.0",
  "date": "2026-10-13",
  "title": "README: scanning in the app, the globe graph; new graph screenshot",
  "items": [
   "Graph view is now a globe: cluster hubs sit on the surface of a sphere, entries gather around them in 3D, and entries with several tags pass through the inside. A wireframe and atmosphere show the curvature, the far side fades, and a flick keeps it spinning.",
   "Android: \"Scan QR code\" in the app uses the phone's own scanner, so pairing no longer depends on the camera app opening onyx:// links (which it hands to Google instead). Also in Settings > Connection.",
   "Android minimum raised to 8.0 (needed by the scanner)."
  ]
 },
 {
  "version": "1.1.0",
  "date": "2026-10-13",
  "title": "Tags, graph view, Android app",
  "items": [
   "Tags on any block, event or task, kept only in Onyx. Sidebar list to filter, recolour, rename and delete; MCP tools list_tags and set_tags, and a tag filter on get_agenda, list_tasks and the JSON API",
   "Graph view: a 3D orbit of a day, week, month or custom range, clustered by tag, calendar or day; click a cluster to fly in, click an entry to edit it",
   "Android companion app (Capacitor): same window code, talking to the PC app over /app/rpc; paired by scanning a QR code in Settings > Phone; keeps the last sync for offline viewing",
   "GitHub Actions workflow that builds and signs the APK and attaches it to the release",
   "Phone layout: three-day view, drawers, bottom-sheet editor"
  ]
 },
 {
  "version": "1.0.0",
  "date": "2026-10-13",
  "title": "The first release",
  "items": [
   "Google, Outlook, .ics links and local time blocks merged into one master calendar, with a sidebar to switch each calendar on and off",
   "Drag on the grid to block out time",
   "Google Tasks and Microsoft To Do in a side panel",
   "Phone reminders through the Raspberry Pi task_caller, by keeping a matching Google Task in step with each event",
   "MCP server and JSON API for Hermes and other agents",
   "NSIS installer"
  ]
 }
];
