# Storm of Ravens

**A Foundry VTT v13+ Game System for Mythic Battles: Ragnarok**

Storm of Ravens is a complete Foundry Virtual Tabletop game system that implements the Mythic Battles: Ragnarok tabletop RPG through a Dynamic radial ring menu interface. There are no spreadsheet character sheets. No floating windows during play. Double-click your token, a ring of icons appears around it, and every action in the game — attacking, rolling qualities, using gifts, evoking creeds, casting spells, using runes — happens right there on the canvas.

The GM narrates. The players interact through the ring. The engine does the math.

---

## Table of Contents

- [Philosophy](#philosophy)
- [The Ring Menu](#the-ring-menu)
- [Core Mechanics](#core-mechanics)
- [Champions](#champions)
- [The Dice Tray](#the-dice-tray)
- [Attack Flow](#attack-flow)
- [Defense Flow](#defense-flow)
- [Qualities and Trials](#qualities-and-trials)
- [Gifts](#gifts)
- [Creeds](#creeds)
- [Items — Armor and Runes](#items--armor-and-runes)
- [Seidr — Norse Magic](#seidr--norse-magic)
- [Death's Door and Shock Trials](#deaths-door-and-shock-trials)
- [Combat and Initiative](#combat-and-initiative)
- [NPCs and the Bestiary](#npcs-and-the-bestiary)
- [The Smart Mouse](#the-smart-mouse)
- [GM Tools](#gm-tools)
- [The Champion Editor](#the-champion-editor)
- [The NPC Editor](#the-npc-editor)
- [Visual Style](#visual-style)
- [Installation](#installation)
- [Credits](#credits)

---

## Philosophy

> "The menu IS the sheet. The board IS the game. The engine IS the rules lawyer."

Storm of Ravens is built on three principles:

1. **No windows during play.** Every player action happens through the ring menu overlaid directly on the canvas. The character sheet exists only as a sidebar editor for the GM to set up characters before the session. During play, the ring is the only interface you need.

2. **The engine handles the rules.** Dice pool resolution, wound cascading, gift slot deactivation, weapon effects, creed evocations, death saves — the system automates all of it. Players make tactical decisions (which die to spend, which to boost, whether to gamble). The engine enforces the math.

3. **The GM focuses on story.** The GM narrates, assigns difficulty, bestows creed points, and chooses NPC attacks. A dedicated GM Tools panel manages all player vitality, resets, runes, and area markers from a single screen. The GM never touches dice — that is a core rule of Mythic Battles: Ragnarok.

---

## The Ring Menu

The centerpiece of Storm of Ravens. Inspired by the ring menu from Secret of Mana (SNES, 1993), it replaces the traditional character sheet with a radial interface that opens directly on the token.

### Opening the Ring

- **Right-click any token you own** — the ring menu appears centered on that token
- The ring floats as an HTML overlay above the canvas, not a PIXI layer
- It repositions automatically on canvas pan and zoom
- Press **Escape** or click outside the ring to close it
- Only one ring menu can be open at a time

### Ring 1 — The Main Ring

Six category icons arranged in a circle around the token:

| Category | Icon | What It Contains |
|----------|------|-----------------|
| **Attack** | Crossed axes | Your equipped weapons (up to 2) |
| **Qualities** | Raised fist | Might, Poise, Wisdom, Cunning, Defense |
| **Gifts** | Sparkles | 4 slotted divine/mortal powers |
| **Creeds** | Scales | 7 moral tracks with evocation bonuses |
| **Items** | Gem | Armor toggle, Runic Fury, Recover, Offering |
| **Seidr** | Flame | 3 galdrar / Norse spells (requires Rune-Wise) |

Click a category to open its sub-ring.

### Ring 2 — Sub-Rings

Each category expands into its own layout on a shared 5-column by 6-row grid. Items are positioned consistently — weapons always appear in the same spots, qualities always in the same spots. A back arrow at the bottom returns to the main ring.

Hovering over any item replaces the center vitality display with an info panel showing the item's name, description, and relevant stats.

### The Center

When no item is hovered, the ring center shows:
- A **vitality arc** — a circular SVG gauge showing current health as a percentage, color-coded green/gold/crimson/pulsing red
- The **current vitality number** in large serif text
- During combat before rolling initiative: a **FIGHT!** button replaces the vitality display

---

## Core Mechanics

Storm of Ravens implements the Mythic Battles: Ragnarok dice system. Everything uses one unified mechanic:

### Roll a Pool of d6s, Try to Hit 7

1. **Roll** — Roll dice equal to your relevant Quality (e.g., Might 6 = roll 6d6)
2. **Remove Blanks** — Any die showing 6 is a Blank and is removed from play
3. **Spend and Boost** — Click a non-blank die to select it as a "spender," then click another die to boost it by +1. The spender is consumed. Any die boosted to 7 or higher counts as a success.
4. **Gamble (Second Roll)** — Any die sitting at exactly 5 can be gambled. A bonus d6 is rolled and added to the 5 (giving a range of 6-11, minus blanks). This is the risk/reward moment.
5. **Count Successes** — Final values of 7 or higher are successes. That's the result.

This one mechanic applies to quality trials (skill checks), weapon attacks, and defense checks. The context changes, the math stays the same.

---

## Champions

Champions are the player characters — mortal heroes touched by the divine, walking the path to Ragnarok.

### Qualities

Four attributes, each representing a dice pool size (typically 4-8):

- **Might** — strength, endurance, melee combat, physical resistance
- **Poise** — agility, speed, ranged combat, initiative
- **Wisdom** — intellect, lore, problem-solving, navigation
- **Cunning** — social grace, manipulation, leadership, deception

### Vitality

Health points, typically 7 maximum. Each wound reduces vitality by 1. As vitality drops, gift slots deactivate and impose penalties:

- **Slot 1 inactive** at vitality 5 or below: -1 to that gift's favored quality
- **Slot 2 inactive** at vitality 3 or below: -1 defense, -1 favored quality
- **Slot 3 inactive** at vitality 1 or below: -1 defense, -1 favored quality
- **Slot 4** is always active. If it's the only active slot: +2 to its favored quality

This cascade is fully automated. The system recalculates all derived values whenever vitality changes.

### Defense

A dice pool (like qualities) rolled when an NPC attacks you. Successes on a defense check reduce incoming wounds. The player always rolls.

### Alignment

Each champion is aligned with a Norse divinity (Thor, Loki, Skadi, Hel, Sif, etc.) which informs their roleplaying tenets and the narrative meaning of their rune offerings.

---

## The Dice Tray

The dice tray is the tactical heart of the system. It opens after every roll and gives the player full control over their dice.

### Spending and Boosting

1. Click any non-blank die to select it as a **spender** (highlighted)
2. Click another non-blank die to **boost** it — the spender is consumed, the target gains +1
3. Click a spent die to **undo** the spend (both dice restored to prior state)
4. Repeat until satisfied, then click **Send**

### Gamble (Second Roll)

If any unspent dice sit at exactly 5, the **Gamble** button activates. Clicking it:
- Rolls a bonus d6 for each unspent 5
- Adds the bonus result to the original 5 (5 + bonus = final value)
- A blank bonus (6) adds nothing
- Pre-gamble spends are locked and cannot be undone after gambling
- Post-gamble spending remains available

### Weapon Effects in the Dice Tray

Weapon effects automatically modify the dice tray based on the equipped weapon:

| Weapon | Effect |
|--------|--------|
| **Skeggox (Hatchet)** | First spend adds +2 instead of +1 to the target |
| **Dagger / Short Sword** | After dice land, the first blank is auto-converted to a 1 |
| **Long Bow** | After dice land, the lowest non-blank die is auto-boosted by +2 (max 5) |
| **Spear** | After the tray resolves, if 2+ wounds scored, adds +1 bonus wound |
| **Shield** | Reduces users attack dice pool by 1. Saves from death once (shield destroyed) |

### Gift Buttons in the Dice Tray

Certain gifts add interactive buttons to the dice tray during specific roll types:

- **Dirty Blow** (melee attacks) — Rolls bonus dice equal to half the opposite quality
- **Blood-Starved Arrow** (ranged attacks) — Rolls 2 bonus Poise dice
- **Life Finds a Way** (any roll) — Click any die to reroll it, costs 1 vitality per use
- **Bark of the World Tree** (defense) — Retakes the entire defense roll. If the incoming attack was melee, deals 1 wound back to the attacker
- **Battle Hardened** (defense) — 1 blank reroll on defense
- **Archer** (ranged attacks) — 2 blank rerolls on ranged attacks

### Creed Evocation in the Dice Tray

If an applicable creed has pips and hasn't been evoked this chapter, an **Evoke** button appears in the dice tray. Clicking it rerolls ALL dice — a complete second chance. Each creed triggers on a specific roll type (see [Creeds](#creeds)).

### Send and Cancel

- **Send** — Resolves the roll, posts the result to chat, triggers follow-up actions (wound delivery, vitality updates, etc.)
- **Cancel** — Discards the roll entirely

---

## Attack Flow

The complete sequence when a champion attacks an NPC:

1. Open the ring menu on your champion token
2. Navigate to **Attack** — your equipped weapons appear
3. Click a weapon
4. If the weapon is dual-type (melee and ranged), a prompt asks which mode
5. The system determines the dice pool: **Might** for melee, **Poise** for ranged
6. A "Rolling..." chat card appears
7. The **dice tray** opens with the rolled results
8. The player spends, boosts, gambles, and uses any applicable gift/creed abilities
9. Click **Send** — the rolling card is replaced with the final result card showing portrait, weapon name, and wound count
10. Wounds are loaded into the **Smart Mouse** for the GM to deliver to the target NPC
11. A **GM Undo** whisper is posted — clicking it reopens the dice tray with the original results for a do-over

### Runic Fury

If the champion has activated Runic Fury (from the Items ring), the next attack overrides the dice pool to **10 dice** regardless of quality value, and ignores the shield penalty. The chat card labels the attack as "Runic Fury" and the flag clears after one use.

---

## Defense Flow

The complete sequence when an NPC attacks a champion:

1. The GM right-clicks an NPC token to open the **NPC card ring**
2. The GM clicks an NPC attack — it posts a chat card showing wound count and loads wounds into `_pendingWounds`the GM shift left clicks the target player. 
3. The targeted champion's player opens their ring menu
4. Navigate to **Qualities > Defense**
5. The system reads the pending wounds and rolls the defense dice pool
6. The **dice tray** opens with defense-specific options (blank rerolls from Battle Hardened, Charity creed evoke, Bark of the World Tree retake)
7. The player resolves the tray and clicks **Send**
8. Successes block incoming wounds: `wounds taken = incoming - blocked`
9. Remaining wounds are deducted from vitality automatically
10. A result card posts showing "X blocked of Y incoming" and "Z Wounds Taken" (or "Fully Blocked")
11. Pending wounds clear
12. GM Undo whisper posted

---

## Qualities and Trials

When the GM calls for a skill check, the player uses the Qualities sub-ring.

1. Open the ring, navigate to **Qualities**
2. Five options appear on the grid: Might, Poise, Wisdom, Cunning, and Defense
3. Click the relevant quality — the system rolls that quality's dice pool
4. The dice tray opens with the applicable creed evoke button (Honor for Might/Poise, Sagacity for Wisdom, Craft for Cunning)
5. Resolve and send — successes are counted against the GM's complexity threshold (1 = Easy, 2 = Challenging, 3 = Legendary)
6. Result card posted to chat

---

## Gifts

Champions have 4 gift slots, each containing a divine or mortal power. The system includes a catalog of 16 gifts drawn from the Quick Start premade characters.

### Gift Slots and Vitality

Gift slots deactivate as vitality drops, creating a death spiral where losing health means losing abilities. This cascade is fully automated in the data model's `prepareDerivedData()` method.

### The Gift Catalog

| Gift | Slot | Quality | Timing | Effect |
|------|------|---------|--------|--------|
| Battle Hardened | 1 | Might | Passive | Reroll 1 blank on defense |
| Eager to Battle | 2 | Might | Once/battle | Free melee attack after double move |
| Call Down the Sky | 3 | Might | Once/chapter | Area attack: 8 dice, multi-target |
| Unyielding | 4 | Might | Once/chapter | Survive at 1 vitality instead of death |
| Dirty Blow | 2 | Cunning | Once/battle | Bonus melee dice from opposite quality |
| Impaling Mittelsein | 3 | Poise | Once/battle | Extended range, two ranged attacks |
| Swift Strider | 4 | Poise | Passive | Move after attacking |
| Blood-Starved Arrow | 2 | Poise | Once/chapter | +2 bonus Poise dice on ranged attack |
| Archer | 3 | Poise | Passive | Reroll up to 2 blanks on ranged attacks |
| Giant-Blooded | 4 | Might | Passive | +1 max vitality if unarmored |
| Wrath and Ruin | 2 | Wisdom | Once/chapter | Lose 2 vitality for 2 extra attack actions |
| Life Finds a Way | 3 | Wisdom | Any time | Reroll any die, costs 1 vitality |
| Rune-Wise | 4 | Wisdom | Passive | Unlocks Seidr (Norse magic) |
| Ember Touch | 2 | Wisdom | Passive | Create warming light (narrative) |
| Bark of the World Tree | 3 | Might | Once/battle | Retake defense roll, reflect 1 wound on melee attacker |
| Guard | 4 | Might | Passive | Intercept attacks targeting nearby allies |

Gifts are equipped through the **Gift Picker** overlay accessible from the Gifts sub-ring or the champion editor sidebar. The system enforces slot assignments, 1 gift per slot, maximum 4 equipped.

---

## Creeds

Seven moral tracks representing a champion's values and deeds. The GM awards or strips creed pips based on roleplaying. Each creed has 5 pips and can be evoked once per chapter for a powerful reroll.

### The Seven Creeds

| Creed | Represents | Evocation Trigger |
|-------|-----------|-------------------|
| **Honor** | Keeping one's word, accepting challenges | Reroll all dice on Might or Poise trial |
| **Glory** | Victory in battle, heroic acts | Reroll all dice on attack |
| **Charity** | Kindness, mercy, selflessness | Reroll all dice on defense check |
| **Sagacity** | Wisdom, insight, sound judgment | Reroll all dice on Wisdom trial |
| **Craft** | Cunning, deceit, manipulation | Reroll all dice on Cunning trial |
| **Wrath** | Chaos, destruction, ruthlessness | Temporarily unlock inactive gift slots |
| **Fate** | Destiny, the unknown | Reserved — tracked but no mechanical trigger |

### Evocation

Evoking a creed costs 1 pip and marks it as evoked for the chapter. The evoke button appears automatically in the dice tray during the relevant roll type. Clicking it rerolls every die in the tray — a complete fresh roll with full re-animation.

### The Creed Pip Ring

Clicking a creed in the sub-ring opens a **Creed Pip Ring** — 5 diamond pips arranged in a circle showing the current value. Click pips to adjust, or hit the center **EVOKE** button to trigger the evocation. A back arrow returns to the creeds sub-ring.

---

## Items — Armor and Runes

The Items category (formerly Gear) covers armor and divine rune stones.

### Armor Toggle

A single button toggles the champion between armored and unarmored. Armored grants +1 Defense but costs -1 Poise, applied automatically in `prepareDerivedData()`.

### Runes

Runes are powerful single-use divine stones. Each champion can hold at most 1 rune. The GM awards runes through the GM Tools panel — there is no way for players to acquire them on their own.

Three uses, each consuming the rune:

| Use | Effect |
|-----|--------|
| **Runic Fury** | Next attack rolls 10 dice regardless of quality. Ignores shield penalty. |
| **Recover** | Restore all vitality to maximum immediately. |
| **Make an Offering** | Break the rune for your aligned divinity. GM awards a narrative reward. |

All three are disabled in the ring when the champion has no rune. The GM can award or revoke runes with a single click on the rune pip in the GM Tools player card.

---

## Seidr — Norse Magic

Seidr is the magic system, accessible only to champions with the **Rune-Wise** gift equipped. Without it, the Seidr category shows a single locked icon.

### Three Galdrar

Each galdr (spell) can be used once per chapter:

| Galdr | Icon | Effect |
|-------|------|--------|
| **Ur** | Burst | Area attack — rolls 7d6, wounds delivered via Smart Mouse with multi-target mode |
| **Oss** | Water | Walk on water and thin ice until end of encounter. Narrative only. |
| **Kaun** | Heart | Heal — restores 2 vitality to target, healing delivered via Smart Mouse |

Used galdrar appear dimmed and cannot be clicked again until the GM resets the chapter.

---

## Death's Door and Shock Trials

When a champion's vitality reaches 0, a cascade of saves fires:

### Save Chain

1. **Unyielding** — If the champion has this gift equipped and unused, vitality overrides to 1. Gift marked as used. Chat card posted.
2. **Shield** — If the champion has a shield equipped (and Unyielding didn't trigger), vitality overrides to 1. The shield is destroyed and removed from the weapon array. Chat card posted.
3. **Death's Door** — If neither save triggered, the champion enters Death's Door. The `atDeathsDoor` flag is set, all four shock trial flags reset, and a "Death's Door!" chat card posts.

### Shock Trials

While at Death's Door, the Qualities sub-ring transforms. Each quality shows a skull overlay for trials not yet passed.

- Click a skull-marked quality to roll that quality's dice
- **1+ success** = trial passed, checkmark replaces skull
- **0 successes** = the champion has **Fallen** — death chat card posted
- When all 4 trials are passed: Death's Door clears, vitality set to 1, "Survived Death's Door!" posted to chat

The GM can also clear Death's Door and shock flags manually from the GM Tools panel.

---

## Combat and Initiative

### Starting Combat

When combat begins in Foundry's combat tracker:

- All champion ring menus show **FIGHT!** in the center instead of the vitality arc
- Clicking FIGHT! adds the champion as a combatant and rolls initiative using their Poise quality as the dice pool
- All NPC tokens on the canvas are automatically added to combat and auto-roll initiative
- NPCs added mid-combat also auto-roll

### Battle Resets

On combat start, all non-"once per chapter" gifts are reset to unused. On combat end, the same reset runs. This ensures per-battle gifts refresh between encounters automatically.

### Turn Structure

The system does not enforce action counts or end-turn buttons. Players and the GM are expected to know the rules — 2 actions per turn, attack once, galdr costs 2 actions. The ring menu is about fast access to abilities, not policing turn structure.

---

## NPCs and the Bestiary

### NPC Card Ring

NPCs don't use the player ring menu. Instead, the GM **right-clicks an NPC token** to open a radial NPC card showing:

- The NPC's backdrop art and portrait
- Name, current/max vitality, initiative in the center
- Attack items and active specials arranged in a circle
- Passive specials listed as tags below

Clicking an NPC attack:
- Posts a chat card with the attack name, wound count, and rules text
- Loads wounds into `_pendingWounds` for the targeted champion's defense roll
- For area attacks: also loads wounds into the Smart Mouse with multi-target mode
- One-use specials are marked as used

### The Bestiary

The system auto-seeds 24 enemies across 4 tiers on every reload (GM only). Enemies that already exist are skipped — the system never duplicates or overwrites. Each tier gets its own folder in the actor directory.

**Fodder (6):** Draugr Thrall, Tunnel Spider, Hel-Raven, Skeletal Archer, Mist Wraith, Plague Rat Swarm

**Soldiers (6):** Draugr Warrior, Frost Jotunn Scout, Svartalfr Assassin, Einherjar Revenant, Fenris Warg, Venomous Wyrm

**Elites (6):** Draugr Jarl, Troll, Nidhogg Spawn, Hel-Priestess, Iron Dwarf Forgemaster, Lindworm

**Legendary (6):** Grendel, Jormungandr Scion, Surtr's Herald, Hel Queen of Niflheim, Nidhogg Root-Gnawer, Fenrir Unbound

Each enemy has a complete NPC stat block: character type, vitality, initiative, attacks with flat wound values, special abilities with rules text, and a biography.

---

## The Smart Mouse

The Smart Mouse is the GM's universal tool for applying damage and healing to tokens. It carries a payload on the cursor that the GM delivers via **shift+left-click** on any token.

### How It Works

1. A player rolls an attack — wounds load onto the GM's cursor automatically
2. A small floating indicator follows the mouse showing the payload (e.g., red "3" for 3 wounds)
3. The GM shift-clicks the target NPC token
4. Wounds are deducted from the target's vitality, a damage chat card posts, floating damage text appears on the canvas

### Payload Types

| Type | Loaded By | On Apply |
|------|-----------|----------|
| **Wounds** | Attack rolls, area attacks, Ur galdr | Deducts from target vitality, posts damage card |
| **Healing** | Kaun galdr | Adds to target vitality (capped at max), posts healing card |

### Multi-Target Mode

For area attacks and multi-target abilities, the Smart Mouse stays loaded after each application — the GM can shift-click multiple tokens in sequence. Single-target payloads clear after one application.

### Floating Damage Numbers

Whenever vitality changes on any actor, floating text appears on the canvas above the token:
- **Damage:** Red text (e.g., "-3"), floats upward
- **Healing:** Green text (e.g., "+2"), floats upward

---

## GM Tools

The GM Tools panel is a dedicated actor sheet that provides centralized management of all players and the area system. It auto-creates on first load.

### Players Tab

Auto-detects all champion actors with tokens on the active scene. Updates in real-time via hooks when actors change, tokens are added, or tokens are removed.

For each champion, the panel shows:

- **Portrait and name** with a Death's Door skull badge if applicable
- **Vitality bar** — adjustable with +/- buttons, direct numeric input, and a visual fill bar
- **Quality values** — Might, Poise, Wisdom, Cunning, Defense as icon badges
- **Equipped gifts** — names with used/disabled state indicators
- **Active creeds** — names with current values and evoked state
- **Per-champion controls:**
  - **Reset Turn** — clears all gift and galdr used flags
  - **Reset Chapter** — full heal, clear Death's Door and shock, reset all gifts, reset all creed evocations, reset all galdrar
  - **Reset Shock** — clears Death's Door and all shock quality flags
  - **Rune pip** — toggle button to award or revoke a rune (glows purple when active)

**Bulk actions** at the top:
- **Reset All Turns** — resets turn for every champion on the scene
- **Reset All Chapters** — resets chapter for every champion on the scene

### Areas Tab

A complete area management system ported from the author's Conan Foundry VTT system. Used for tracking battlefield zones, connections between areas, and line-of-sight states.

**Area Markers Palette:**
- A-Z letter grid. Drag a letter onto the canvas to create an area marker token
- Tokens are generated programmatically — dark circles with crimson borders and bone-colored letters, uploaded as PNGs
- Placed letters show a visual indicator in the palette
- Right-click a letter to cycle LOS state: Normal, Blocked, Open

**Connection Matrix:**
- NxN grid showing all placed areas
- Left-click toggles connections between area pairs (symmetric)
- Right-click on headers cycles LOS state

**Area Settings:**
- Per-area grid dimensions (width and height, default 3x3, adjustable 1-20)

**Action Buttons:**
- **Draw Connections** — creates Foundry Drawing documents on the canvas: bounding boxes around each area and white connection lines between connected areas, clipped to box edges
- **Clear Lines** — removes all area-related drawings
- **Lock/Unlock** — toggles locked state on all area marker tokens
- **Reset** — deletes all area marker tokens, clears all drawn lines, and wipes all area flag data from the scene

---

## The Champion Editor

The champion editor opens in the Foundry sidebar (Actors tab) as a 5-tab sheet. It is the only traditional window in the system — used for setup, not during play. Double-clicking the sheet closes it and opens the ring menu on the token.

### Tab 1 — Qualities

Edit Might, Poise, Wisdom, Cunning (number inputs 1-10), Defense value, Armored checkbox, per-quality Shock checkboxes, and a vitality pip track (left-click sets current, right-click sets max).

### Tab 2 — Creeds

Seven creed rows, each with 5 clickable diamond pips to set the value, plus an Evoked checkbox.

### Tab 3 — Gifts

Shows 4 equipped gift slots with name, metadata, and Used toggle. A **GIFTS** button opens a gift picker overlay showing all 16 gifts from the catalog. The picker enforces slot assignments (1 per slot, max 4 total) and shows each gift's slot, timing, favored quality, and rules text.

### Tab 4 — Gear and Seidr

Shows 2 equipped weapon slots. An **ARMS** button opens the armory picker overlay showing all 6 Norse weapons with their effects and rules. Max 2 weapons. Below that: Rune-Wise checkbox, runes count input, and galdr usage checkboxes (Ur, Oss, Kaun).

### Tab 5 — Bio

Portrait and token art pickers (using Foundry's FilePicker), Ring Menu Art toggle (enables a backdrop image on the ring), Divinity text input, and a rich text biography editor.

---

## The NPC Editor

The NPC editor is a 2-tab sidebar sheet for creating and modifying enemies.

### Tab 1 — Stats

Character type dropdown (monster, hero, divinity), initiative dice count, vitality current/max, 3 attack rows (name, type, range, wounds), and a special abilities section (add/remove rows, each with name, type, range, wounds, rules text).

### Tab 2 — Art and Bio

Portrait picker, token art picker, backdrop image picker (the full art shown in the NPC ring card on the canvas), and a rich text biography editor.

---

## Visual Style

Storm of Ravens follows the visual language of the Mythic Battles: Ragnarok Quick Start rulebook:

- **Parchment and leather** — warm tan backgrounds, dark leather borders, aged texture
- **Crimson accents** — `#8b1a1a` as the primary accent color for headings, borders, active states
- **Serif typography** — Cinzel for headings and numbers, EB Garamond for body text, never sans-serif
- **Golden dice** — gradient gold d6s matching the book's illustrations
- **Norse aesthetic** — diamond bullet points, chapter-style section banners, warm dark browns
- **Dark chat cards** — `#1a1210` background with bright text, crimson/green result highlights

All colors use CSS custom properties with the `--sr-*` prefix. All classes use the `.sr-` prefix.

---

## Installation

1. Locate your Foundry VTT data directory:
   - **Windows:** `%localappdata%/FoundryVTT/Data/systems/`
   - **macOS:** `~/Library/Application Support/FoundryVTT/Data/systems/`
   - **Linux:** `~/.local/share/FoundryVTT/Data/systems/`

2. Copy or symlink the `storm-of-ravens` folder into the `systems` directory

3. Launch Foundry VTT and create a new world selecting **Storm of Ravens** as the game system

4. Create champion actors, place tokens on a scene, and double-click to open the ring menu

**Requirements:**
- Foundry VTT v13 or later
- A modern browser (Chrome, Firefox, Edge)

**Recommended Modules:**
- **Image Hover** — area marker tokens are flagged to not trigger Image Hover's preview

---

## GM Undo System

Every champion roll (quality trials, attacks, defense checks) posts a GM-only whisper with an **Undo** button. Clicking it:

1. Deletes the original roll message
2. Deletes the undo message
3. Reopens the dice tray with the original roll results
4. The player can re-spend, re-gamble, and send again
5. A new undo message is created for the re-roll

This allows the GM to grant do-overs without any mechanical awkwardness.

---

## Credits

**System Author:** Antonio

**Rules Basis:** Mythic Battles: Ragnarok — The Roleplaying Game (2025, Monolith Board Games)

**UI Inspiration:** Secret of Mana (Square, 1993) ring menu system

**Platform:** Foundry Virtual Tabletop v13+

**System ID:** `storm-of-ravens`

---

*Storm of Ravens is a fan-made implementation of the Mythic Battles: Ragnarok RPG rules for Foundry VTT. It is not affiliated with or endorsed by Monolith Board Games. All game rules and mechanics are based on the publicly available Quick Start document.*
