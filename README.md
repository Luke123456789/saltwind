# Saltwind: The Forgotten Land

A single-player, open-world 3D fantasy game for computers, phones and tablets.

## Where things are

| File | What is in it |
| --- | --- |
| `index.html` | The page, the menus' look, the on-screen display |
| `js/world.js` | The islands and the sea |
| `js/models.js` | What things look like |
| `js/gear.js` | Weapons, armour and other gear |
| `js/game.js` | How the game plays, and saving |
| `js/look.js` | Making your hero: the choices, the head and hair, and your name |
| `js/pets.js` | The wolf and the dragon: taming, hatching, feeding and riding |
| `js/pirates.js` | Pirate ships, cannons, boarding, Captain Blackfin and the ghost ship |
| `js/houses.js` | Houses to go in, furniture, and the ruined village of Hollowmere |
| `js/treasure.js` | Treasure maps, and old boats to mend |
| `js/work.js` | Chopping, mining, building, farming and chests: tools and animations |
| `js/mouse.js` | The pointer: looking around, and Ctrl to free the pointer and click on things |
| `js/story.js` | The opening, the clues, the sixth land and the last battle |
| `js/grow.js` | Bosses, pirates and ghosts that get stronger as you do, and their new moves |
| `js/physics.js` | Things that fall, roll, float, smash and explode, and how boats ride the waves |
| `js/plunder.js` | Below deck: rooms in the pirate ships, guards, stealing, and how your boats look |
| `js/caves.js` | The three caves: maps, traps, puzzles, torches and their bosses |
| `js/crew.js` | People who join you or work for you: fighting, sailing and working on your island |
| `js/friends.js` | Playing together with a code (uses [PeerJS](https://peerjs.com), MIT licence, in `js/lib`) |
| `js/halls.js` | Big buildings with insides: tent, barn, watchtower, big house, shop and castle |
| `js/realms.js` | The old portal, Shadow Realm, Dragon Realm, sky islands and sky creatures |
| `js/workers.js` | What hired people do on your island: chop, mine, farm and cook for real |
| `js/dragons.js` | Ice, storm and gold dragons, and their nests |
| `js/builders.js` | Fishers, builders and building sites |
| `js/court.js` | Your throne: villagers' choices, and knights on quests |
| `js/fight.js` | Special moves, weak spots, shields, and what monsters hate |
| `js/secrets.js` | Little doors, jumping levels, hats, outfits and prizes |
| `js/smith.js` | How your own weapon is drawn: shapes, patterns and the magic around it |
| `js/myth.js` | The dragon forge and your one-of-a-kind weapon |
| `js/dig.js` | The mine under your island: digging, gems, giant bones and the lift |
| `js/fate.js` | Choices that come back later in the game |
| `js/flagship.js` | Your own giant ship |
| `js/book.js` | The adventure book: goals, clues and what you have found |
| `js/cart.js` | The mine cart ride and the Crystal Queen |
| `js/voyage.js` | Ship paint and flags, treasure trips, friends on your ship |
| `js/town.js` | Big choices that change a whole village |
| `players.html` | The players' page: everybody who said yes, behind a password |
| `netlify/functions/stats.mjs` | Keeps those numbers and checks the password (`STATS_PASSWORD` in Netlify) |
| `js/share.js` | Asks the player, and sends their numbers if they say yes |
| `js/favour.js` | Tells you when a favour is done |
| `js/siege.js` | Scorpion, catapult and trebuchet, and the raiders who come at night |
| `js/phone.js` | Phones: big menu, hold to attack, Big hit, moving the buttons, picture quality |
| `js/update.js` | New version notice that carries your game on, full screen, copy and paste your game |
| `js/chapters.js` | The opening, your quest, chapter titles and the guide at the start |
| `js/bosswep.js` | Boss weapons: looks, powers, Big hits, trophy wall and Book page |
| `js/cutscene.js` | The film set: actors, props, memories, boss intros and the endings |
| `js/voice.js` | Reads the story out loud, and lights up each word |
| `js/weather.js` | Rain, storms, fog, snow and sandstorms, and what they change |
| `js/badges.js` | Badges, prizes, titles and trophies |
| `js/rush.js` | Boss Rush |
| `js/dungeon.js` | The Shifting Deep: dungeons that are different every time |
| `js/twister.js` | Tornadoes, whirlpools and the secret places inside them |
| `js/races.js` | Boat races and dragon races |
| `js/rival.js` | The Raven, the masked rival |
| `js/pad.js` | Xbox, PlayStation and other controllers |
| `js/kraken.js` | The grown-up kraken you can ride in the sea |
| `js/tale.js` | The story trail: goals, gold light, short scenes, what people say |
| `js/onepet.js` | Only one pet follows you at a time |
| `js/critters.js` | Six magic creatures that help you |
| `netlify/functions/weapon.mjs` | The online list of weapon powers that are taken |
| `js/touch.js` | Playing on phones and tablets: the stick, the buttons and tapping |
| `js/ui.js` | Menus, the title screen and starting the game |

## Try it on your computer

Run `npx serve` in this folder, then open the address it shows.

## Put a change live

The live game is on Netlify. Changes are saved on `main` and put live together when the bundle is ready. GitHub Pages would run the game too, but without the online list of weapon powers.

## Saves

The game saves in the browser. **Menu > Save a copy to a file** makes a spare copy.
**Load from a file** on the title screen brings it back, on any computer.
