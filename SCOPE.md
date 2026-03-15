# Storm of Ravens — Full System Scope

**Platform:** Foundry VTT v13+ (Custom Game System)
**Author:** Anton
**Rules Basis:** Mythic Battles: Ragnarok — The Roleplaying Game
**UI Inspiration:** Secret of Mana (SNES, 1993) ring menu system
**Status:** Pre-development

---

## What It Is

Storm of Ravens is a complete Foundry VTT game system that implements the Mythic Battles: Ragnarok tabletop RPG through a radial ring menu interface. The character sheet IS a ring menu that opens directly on the token. No windows. No spreadsheets. Double-click your token on the canvas, a ring of icons appears around it, and you navigate through categories — attacks, qualities, gifts, creeds, gear, seidr — selecting actions while the engine handles dice pools, wound tracking, slot deactivation, and all the fiddly mechanical bits.

The GM narrates and makes judgment calls. The players interact through the ring. The engine does the math.

---

## Core Philosophy

> "The menu IS the sheet. The board IS the game. The engine IS the rules lawyer."

- No traditional Application windows for character interaction during play
- Every player action happens through the ring menu on their token
- The engine automates: dice pool resolution, wound cascades, gift slot activation, effect stacking
- The GM focuses on: narrative, complexity assignment, creed bestowing, NPC behavior
- The players focus on: choosing actions, making tactical dice-spend decisions, roleplaying
- Rolls go to chat with styled cards showing full breakdowns
- The GM gets an editor panel (ApplicationV2) for data entry only

---

## Rules Summary — Mythic Battles: Ragnarok

### The Core Mechanic

Everything uses one mechanic: **roll a pool of d6s, try to hit a target number of 7.**

1. **First Roll:** Roll dice equal to your Quality (e.g., Might 6 = roll 6d6). Remove all Blanks (results of 6). Spend any remaining dice to boost others (+1 per die spent). Results >= 7 after boosting are successes.
2. **Second Roll:** Any die sitting at exactly 5 (rolled or boosted to 5) may be rolled again. The new d6 result is added to the original 5 (giving a range of 6–10, or 0 if Blank). Leftover dice from First Roll can still be spent as +1 modifiers here.
3. **Outcome:** Count total successes against the required threshold.

This one mechanic applies to Trials (skill checks), Attacks, and Defense Checks — with only cosmetic name changes (First Roll/First Assault/First Defense).

### Qualities (Attributes)

Four qualities, each a dice pool size (typically 4–8):

- **Might** — strength, endurance, melee combat, physical resistance
- **Poise** — agility, speed, ranged combat, initiative
- **Wisdom** — intellect, lore, problem-solving, navigation
- **Cunning** — social grace, manipulation, leadership, deception

### Vitality (Health)

- Maximum typically 7, tracked on a numbered track (10 down to 1)
- Each wound reduces Vitality by 1
- At specific thresholds, **Gift Slots deactivate** (imposing penalties)
- At 0 Vitality: **Death's Door** — must pass 4 consecutive Shock Trials (one per Quality) or die
- Recovery via: Respite (once/chapter, recover 5), Runes, allied Gifts, end of chapter (full)

### Defense

- A dice pool value (like Qualities) — rolled when an NPC attacks you
- Successes on a Defense Check reduce incoming Wounds
- Players always roll — the GM never touches dice

### Trials (Skill Checks)

- GM picks a relevant Quality + assigns Complexity:
  - **Easy** = 1 success needed
  - **Challenging** = 2 successes
  - **Legendary** = 3 successes
- Player rolls, applies the spend/boost/Second Roll mechanic, counts successes

### Attacks (Champion → NPC)

- Melee = roll Might dice, Ranged = roll Poise dice
- Same First Assault / Second Assault / outcome flow
- Successes = Wounds inflicted on the target
- Unarmed melee caps at 1 Wound unless a Gift says otherwise

### Defense Checks (NPC → Champion)

- NPC profile states Attack type + Wounds it deals
- Targeted Champion rolls Defense dice
- Successes reduce the NPC's Wounds
- Remaining Wounds are applied to Vitality

### Gifts (Special Abilities)

- Each Champion has 4 **Gift Slots** (numbered 1–4)
- Each Gift has: a name, rules text, a Favored Quality, and an activation threshold
- Slots deactivate as Vitality drops:
  - Slot 1: Inactive at 5 Vitality → -1 Favored Quality
  - Slot 2: Inactive at 3 Vitality → -1 Defense & -1 Favored Quality
  - Slot 3: Inactive at 1 Vitality → -1 Defense & -1 Favored Quality
  - Slot 4: Always Active. If the only active slot: +2 Favored Quality
- Gifts have varied effects: rerolls, extra dice, area attacks, healing, etc.
- Each Gift has its own timing and "once per" clause

### Creeds (Moral/XP Currency)

Seven tracks with 5 pips each:

- **Honor** — keeping one's word, accepting challenges (evoke: reroll all dice on Might/Poise Trial)
- **Glory** — victory in battle, heroic acts (evoke: reroll all dice on Attack)
- **Charity** — kindness, mercy, selflessness (evoke: reroll all dice on Defense Check)
- **Sagacity** — wisdom, insight, sound judgment (evoke: reroll all dice on Wisdom Trial, OR ask GM one true fact)
- **Craft** — cunning, deceit, manipulation (evoke: reroll all dice on Cunning Trial)
- **Wrath** — chaos, destruction, ruthlessness (evoke: use a Gift from an Inactive Slot for this Round)
- **Fate** — reserved for full game (track only in Quick Start)

GM bestows or strips Creed points based on roleplay. Each Creed can be evoked once per chapter (session).

### Weapons & Armor

- A Champion carries up to **2 weapons**, each with:
  - Name, Range (Touch/Close/Medium/Long), special rules text
  - Example rule: "During the Second Assault, the wielder may reroll one Blank"
- **Armored** toggle: +1 Defense, -1 Poise (applied as ActiveEffect)
- Ammunition is narrative — not tracked

### Seidr (Magic)

- Requires the **Rune-Wise** Gift
- Grants access to 3 Galdrar (spells), each usable **once per chapter**:
  - **Ur** — Area Attack, Medium Range, 7 dice
  - **Oss** — Walk on water/ice until end of scene
  - **Kaun** — Recover 2 Vitality self, or 1 Vitality to ally within Close Range

### Range Zones (Abstract)

No grid measurement. The GM declares zones relative to each character:

- **Touch** — arm's reach, melee weapons (up to 4 characters in your Touch zone)
- **Close** — across a room, thrown weapons (~1 Move Action away)
- **Medium** — across a large hall, most bows (~2 Move Actions)
- **Long** — far distance, long bows only (~3 Move Actions)

### Combat Structure

- **Rounds & Turns:** Each character gets 1 Turn per Round with **2 Actions**
- **Initiative:** Champions act first (ordered by Poise, or player choice), then NPCs
- **Actions:** Move (1 action), Attack (1 action, once/turn), Defend (free — reactive), Cast Galdr (2 actions), Gift use (varies)
- **Area Attacks:** Target a Group (up to 4 characters in Touch of each other). Wounds apply to all in the Group, including allies

### NPCs & Monsters

Simplified stat blocks:
- **Prowess:** Attack type(s) with Range and Wounds dealt
- **Vitality:** Total health
- **Special Rules:** Unique abilities (e.g., "Legendary Monster: +1 Target Number for attacks/defense against this creature")
- NPCs never roll dice — either their action auto-succeeds or a Champion opposes it with a Trial

### Runes (Divine Stones)

Powerful single-use items:
- **Runic Fury:** Roll 10 dice on an Attack regardless of Quality
- **Make an Offering:** Break into shards for a divinity — GM awards a narrative reward
- **Recover:** Restore all Vitality, but lose 1 point from each Creed

---

## Ring Menu — Interaction Design

### Opening
- **Double-click a token** you own → ring menu appears centered on the token
- Ring floats above the canvas as an HTML overlay (not PIXI — easier to style/animate)
- Click outside or press Escape → menu closes
- Only one ring menu open at a time

### Navigation
- **Ring 1 (Main Ring):** 6 category icons arranged in a circle around the token
  - **Attack** (axe icon) — weapon attacks
  - **Qualities** (fist icon) — Might/Poise/Wisdom/Cunning for Trials
  - **Gifts** (rune icon) — 4 slotted divine/mortal powers
  - **Creeds** (scales icon) — 7 moral tracks, evoke for bonuses
  - **Gear** (shield icon) — weapons, armor toggle, runes, items
  - **Seidr** (flame icon) — galdrar/spells (if Champion has Rune-Wise)
- **Ring 2 (Sub Ring):** Click a category → ring morphs to show items in that category
  - Each item is an icon + label on the ring
  - Disabled/inactive items shown dimmed (e.g., inactive Gift Slots, used Galdrar)
  - "Back" arrow to return to Ring 1
  - If more items than fit the ring, left/right arrows to page
- **Ring 3 (Action/Dice):** Click an item → begins the action
  - For Trials/Attacks: opens the **Dice Resolution UI** (see below)
  - For Gifts: applies the Gift effect, posts to chat
  - For Gear: toggles equip state or uses consumable
  - For Creeds: evokes the Creed bonus, deducts a pip
  - Hold click or right-click for item details/description

### Dice Resolution UI

When a roll is triggered (Trial, Attack, or Defense Check), a **dice panel** appears near the ring:

1. **Pool display:** Shows the rolled dice visually (d6 faces). Blanks are dimmed/crossed out.
2. **Auto-resolve button:** Engine calculates optimal spend/boost and shows the result immediately. Default for fast play.
3. **Manual mode (toggle):** Player can tap dice to spend them, drag to boost targets, and choose which 5s to Second Roll. This preserves the tactical puzzle of the tabletop game.
4. **Second Roll:** Animated roll of selected 5s. New values appear, added to originals.
5. **Result:** Final success count displayed. Chat card posted with full breakdown.

The auto-resolve vs. manual toggle is a per-player setting. The GM can also set a table-wide default.

### Animation (Secret of Mana Style)
- Ring items spin/fly in from center when opening
- Selected item scales up slightly with a glow
- Switching categories: old items spin out, new items spin in
- Smooth CSS transitions (transform, opacity, scale)
- Dice roll in the Dice Resolution UI with tumbling animation
- Optional: subtle sound effects on navigate/select (configurable)

### Visual Style
- Semi-transparent dark circular backdrop behind ring items
- Icons: Font Awesome or custom SVG (start with FA, replace later)
- Selected item: golden glow border, slightly larger
- Color coding by category (red=attack, blue=seidr, green=gifts, etc.)
- Inactive/used items: desaturated, slightly transparent
- Vitality bar visible at ring center (around the token)
- Norse/mythic aesthetic — Google Fonts: "MedievalSharp" for labels

---

## Data Model — Foundry v13 Modern Approach

**No template.json.** All data defined via TypeDataModel classes registered in `system.json` `documentTypes` and `CONFIG.Actor.dataModels` / `CONFIG.Item.dataModels`.

### Actor Type: "champion"

```
system {
  // Qualities (dice pool sizes)
  qualities {
    might:   { value: 5 }
    poise:   { value: 5 }
    wisdom:  { value: 5 }
    cunning: { value: 5 }
  }

  // Vitality
  vitality: { value: 7, max: 7 }

  // Defense (dice pool)
  defense: { value: 5 }

  // Armor toggle
  armored: false          // +1 Defense, -1 Poise via ActiveEffect

  // Alignment
  alignment: {
    divinity: ""          // e.g., "Thor", "Loki", "Skadi"
    tenets: []            // array of strings — roleplaying guidance
  }

  // Gift Slots (4 slots)
  gifts: [
    {
      id, name,
      slot: 1,                    // 1-4
      rules: "",                  // text description of the Gift's effect
      favoredQuality: "might",    // which Quality is penalized when slot deactivates
      timing: "",                 // "once per chapter", "once per battle", etc.
      used: false,                // has it been used this chapter/battle
      icon: "fa-bolt"
    }
  ]

  // Creeds (7 tracks, 0-5 pips each)
  creeds: {
    honor:    { value: 0, evoked: false }
    glory:    { value: 0, evoked: false }
    charity:  { value: 0, evoked: false }
    sagacity: { value: 0, evoked: false }
    craft:    { value: 0, evoked: false }
    wrath:    { value: 0, evoked: false }
    fate:     { value: 0, evoked: false }
  }

  // Weapons (max 2)
  weapons: [
    {
      id, name,
      type: "melee",              // melee | ranged
      range: "touch",             // touch | close | medium | long
      rules: "",                  // special weapon rules text
      icon: "fa-axe-battle"
    }
  ]

  // Seidr (magic)
  seidr: {
    runeWise: false,              // does this Champion have the Rune-Wise Gift?
    galdrar: {
      ur:   { used: false },      // Area Attack, Medium, 7 dice
      oss:  { used: false },      // Walk on water
      kaun: { used: false }       // Heal 2 self or 1 ally
    }
  }

  // Runes (divine stones) in possession
  runes: { count: 0 }

  // Shock Trial tracking (during Death's Door)
  shock: {
    atDeathsDoor: false,
    might:   false,               // has this Quality been used for a Shock Trial
    poise:   false,
    wisdom:  false,
    cunning: false
  }

  // Biography / notes
  biography: ""
}
```

### Actor Type: "npc"

```
system {
  // NPC type
  characterType: "monster"    // monster | hero | divinity

  // Vitality
  vitality: { value: 8, max: 8 }

  // Attacks (NPC attacks state flat Wounds, not dice)
  attacks: [
    {
      id, name,
      type: "melee",            // melee | ranged | area
      range: "touch",
      wounds: 3,                // flat Wounds inflicted
      rules: "",                // special rules
      icon: "fa-claw-marks"
    }
  ]

  // Special Rules (free-form, applied as ActiveEffects where possible)
  specialRules: [
    {
      id, name,
      rules: "",                // text description
      icon: "fa-skull"
    }
  ]

  // Initiative behavior
  takeInitiative: false         // acts before Champions if true

  // Biography
  biography: ""
}
```

---

## ActiveEffects Strategy

Foundry's built-in ActiveEffect system handles all modifier stacking. Effects are applied during `prepareData()` without touching source data. Toggle on/off = instant recalculation.

### PrepareData Pipeline

```
prepareBaseData()                ← raw source values from DataModel
  ↓
prepareEmbeddedDocuments()       ← Items processed
  ↓
applyActiveEffects()             ← ALL ActiveEffects applied automatically
  ↓
prepareDerivedData()             ← computed values (effective Qualities, slot states)
```

### Standard Effects (ADD/OVERRIDE modes)

| Game Mechanic | Effect Key | Mode | Value |
|---|---|---|---|
| Armored | `system.defense.value` | ADD | +1 |
| Armored | `system.qualities.poise.value` | ADD | -1 |
| Legendary Monster (on NPC) | `system.targetNumber` | ADD | +1 |
| Venomous Terror (aura) | `system.qualities.might.value` | ADD | -1 |
| Venomous Terror (aura) | `system.qualities.poise.value` | ADD | -1 |

### Custom Effects (CUSTOM mode → `_applyCustomEffect()`)

These require game logic beyond simple math:

- **Gift Slot Deactivation** — when Vitality crosses a threshold, deactivate the slot and cascade penalties to Defense and Favored Quality. Handled in `prepareDerivedData()` by checking current Vitality against slot thresholds, then toggling ActiveEffects.
- **Weapon Special Rules** — flags on the actor that the dice engine checks (e.g., `canRerollOneBlankOnSecondAssault: true`). Applied as CUSTOM effects when weapon is equipped.
- **Rune-Wise** — enables seidr access. Applied as CUSTOM effect from the Gift that grants it.

### Effect Sources

- **Gifts** → ActiveEffects stored on the Gift (as an embedded Item, or directly on the Actor)
- **Weapons** → ActiveEffects applied when weapon is in a weapon slot
- **Armor toggle** → Pre-built ActiveEffect toggled by the `armored` boolean
- **NPC auras** → GM manually applies effects, or engine auto-applies when Range conditions are met (stretch goal)
- **Conditions** → Death's Door, wound penalties — managed by the engine based on Vitality

---

## Dice Engine

### Architecture

The dice engine wraps Foundry's `Roll` class but adds the Mythic Battles spend/boost/Second Roll logic on top.

```
DicePool {
  quality: number           // pool size (e.g., Might 6)
  targetNumber: number      // default 7, can be modified by effects
  maxDice: 10               // hard cap per rules
  firstRoll: number[]       // raw d6 results
  blanks: number[]          // removed 6s
  available: number[]       // non-blank dice available for spending/boosting
  boosted: Map<index, spent[]>  // tracking which dice were boosted by which
  secondRollEligible: number[]  // dice sitting at exactly 5
  secondRoll: number[]      // results of second roll
  finalValues: number[]     // computed final values after all spending/boosting
  successes: number         // count of finalValues >= targetNumber
}
```

### Auto-Resolve Algorithm

When the player clicks "Auto-Resolve" (or has it set as default):

1. Roll pool, remove Blanks
2. Identify dice that can be boosted to >= targetNumber with available spends
3. Prioritize: boost dice closest to targetNumber first (minimize dice spent per success)
4. For dice at exactly 5: evaluate whether Second Rolling is likely to yield more successes than spending them as boosters
5. Execute Second Rolls, apply remaining spenders
6. Return final success count

This is a best-effort heuristic, not guaranteed optimal (the tabletop game's decision-making is part of the fun — auto-resolve is for speed).

### Roll Chat Cards

Every roll produces a styled chat card showing:

- Champion name + token image
- Action type + name (e.g., "Might Trial — Climb the Wall" or "Battleaxe Attack")
- Complexity (for Trials) or target name (for Attacks)
- First Roll results (visual dice faces, Blanks crossed out)
- Spend/boost decisions (arrows showing which dice boosted which)
- Second Roll results (highlighted)
- Final successes count
- Outcome: "2 successes — Challenging Trial PASSED" or "3 Wounds inflicted"
- Weapon/Gift rules that applied (e.g., "Battleaxe: rerolled 1 Blank on Second Assault")

---

## GM Champion Editor

Accessed via **right-click token → "Edit Champion"** or the Actor directory. This is the only traditional window in the system. Built with `HandlebarsApplicationMixin(ActorSheetV2)`.

### Editor Sections

- **Header:** Name, alignment (divinity), portrait
- **Qualities:** 4 number inputs (Might, Poise, Wisdom, Cunning)
- **Defense:** Number input
- **Vitality:** Current / max with +/- buttons
- **Armor:** Toggle checkbox (Armored / Unarmored)
- **Weapons:** 2 weapon slots — name, type, range, rules text
- **Gifts:** 4 slots — name, rules text, favored quality, timing, icon
- **Creeds:** 7 tracks with pip checkboxes (0–5), evoked toggle
- **Seidr:** Rune-Wise toggle, galdr used/available status
- **Runes:** Count
- **Shock Trials:** Status display (only visible when at Death's Door)
- **Biography:** Free text area

### NPC Editor

Same pattern but simplified:
- **Header:** Name, type (monster/hero/divinity), portrait
- **Vitality:** Current / max
- **Attacks:** Add/remove rows — name, type, range, wounds, rules
- **Special Rules:** Add/remove rows — name, rules text
- **Take Initiative:** Toggle

---

## Combat Integration

### Initiative

- Champions always act before NPCs (Mythic Battles rule)
- Champion order: by Poise (highest first), or players choose among themselves
- NPCs with "Take the Initiative" rule act before Champions
- Uses Foundry's Combat Tracker with custom initiative formula

### Combat Round Flow

1. Round begins — characters act in Initiative order
2. Champion's turn → ring menu auto-opens (optional setting)
3. Player has 2 Actions — chooses from ring: Attack, Move, Cast Galdr, use Gift, etc.
4. Engine tracks Actions spent (shown on ring)
5. When NPC attacks a Champion → Defense Check auto-triggers via ring on the targeted Champion
6. Player clicks "End Turn" on ring → advances to next combatant
7. Engine auto-tracks: Vitality changes → slot deactivation → effect updates

### Actions Display on Ring

During combat, the ring shows an **Action counter** (2 pips). As Actions are spent, pips dim. Some actions (like Cast Galdr) cost 2 Actions and dim both pips. The ring prevents illegal actions (e.g., can't Attack twice in one Turn, can't cast with only 1 Action remaining).

### Smart Mouse (GM Application Tool)

The Smart Mouse is the universal GM tool for applying damage, effects, and statuses to tokens. It carries a **payload** on the cursor that the GM delivers via **shift+left-click** on any token.

**Core Rules:**
- **New ammo replaces old ammo** — loading a new payload always clears the previous one
- **Single-target payloads** clear after one application (e.g. a normal melee attack)
- **Multi-target payloads** persist until new ammo arrives (e.g. area attacks, multi-target spells) — GM can shift-click multiple tokens in a row
- **Dynamic indicator** — a small badge follows the cursor showing what's loaded; display adapts to payload type
- **The mouse knows what to do** — it's a smart digital tool. Based on payload type it automatically applies the right action (deduct Vitality, apply effect, set status, etc.)

**Payload Types:**
| Type | Loaded When | On Apply |
|------|------------|----------|
| `wounds` | Player attack roll → successes = wounds | Deduct from target Vitality, post damage card |
| `spell` | (future) Galdr cast | Apply spell effect to target |
| `effect` | (future) Gift/item activation | Apply ActiveEffect to target |
| `status` | (future) Condition assignment | Apply status condition to target |

**Flow Example:**
1. Player rolls Broadsword Attack → 3 Wounds → Smart Mouse loads `{ type: "wounds", wounds: 3 }`
2. Crimson badge with "3" appears on GM's cursor
3. GM shift-clicks the NPC token → NPC loses 3 Vitality, damage card posted to chat, mouse clears
4. For area attacks: same flow but mouse stays loaded, GM clicks each target in the area

---

## File Structure

```
storm-of-ravens/
├── system.json                    # Foundry system manifest (documentTypes, esmodules, styles)
├── storm-of-ravens.mjs                  # Main entry point — hooks, registration
├── module/
│   ├── data/
│   │   ├── champion-model.mjs     # TypeDataModel for "champion" actor type
│   │   └── npc-model.mjs          # TypeDataModel for "npc" actor type
│   ├── sheets/
│   │   ├── champion-editor.mjs    # ActorSheetV2 for GM champion editing
│   │   └── npc-editor.mjs         # ActorSheetV2 for GM NPC editing
│   ├── ring/
│   │   ├── ring-menu.mjs          # Core ring menu class (open/close/navigate)
│   │   ├── ring-renderer.mjs      # HTML generation & animation
│   │   ├── ring-actions.mjs       # Action handlers (roll, equip, gift, creed)
│   │   ├── ring-categories.mjs    # Category definitions & data mapping
│   │   └── ring-dice-ui.mjs       # Dice Resolution UI (pool display, spend/boost)
│   ├── dice/
│   │   ├── dice-pool.mjs          # Core dice pool logic (roll, spend, boost, Second Roll)
│   │   └── auto-resolve.mjs       # Auto-resolve heuristic for dice spending
│   ├── effects/
│   │   └── effect-manager.mjs     # ActiveEffect creation, wound cascade, slot management
│   ├── combat/
│   │   └── combat.mjs             # Combat tracker overrides, initiative, action tracking
│   └── chat/
│       └── roll-cards.mjs         # Styled chat message templates
├── templates/
│   ├── champion-editor.hbs        # GM champion editor template
│   ├── npc-editor.hbs             # GM NPC editor template
│   └── chat/
│       ├── trial-card.hbs         # Trial roll chat card
│       ├── attack-card.hbs        # Attack roll chat card
│       ├── defense-card.hbs       # Defense check chat card
│       ├── gift-card.hbs          # Gift activation chat card
│       └── creed-card.hbs         # Creed evocation chat card
├── css/
│   └── storm-of-ravens.css              # All styles — ring menu, dice UI, editor, chat cards
├── lang/
│   └── en.json                    # Localization strings
└── assets/
    └── icons/                     # Custom icons (if any)
```

---

## Build Phases

### Phase 1 — Skeleton & Ring Menu
- [ ] Foundry system scaffold: `system.json` with `documentTypes` (champion, npc), `esmodules`, styles
- [ ] Champion TypeDataModel with full schema (qualities, vitality, defense, gifts, creeds, weapons, seidr)
- [ ] NPC TypeDataModel with schema (vitality, attacks, special rules)
- [ ] Register DataModels via `CONFIG.Actor.dataModels` in init hook
- [ ] Token double-click hook → ring menu opens (HTML overlay)
- [ ] Ring 1: 6 category icons in a circle, clickable
- [ ] Ring 2: Stub sub-rings that show category contents (placeholder data)
- [ ] Close on Escape / click-outside
- [ ] Basic CSS: dark circle backdrop, icons, selected state
- [ ] Install to Foundry systems directory and verify it loads

### Phase 2 — Data & Editor
- [ ] Champion editor sheet (HandlebarsApplicationMixin + ActorSheetV2)
- [ ] NPC editor sheet
- [ ] Create/edit: qualities, vitality, defense, weapons, gifts, creeds
- [ ] Armored toggle with ActiveEffect (auto +1 Def / -1 Poise)
- [ ] Vitality → Gift Slot deactivation cascade (in prepareDerivedData)
- [ ] Seidr / Rune-Wise configuration

### Phase 3 — Dice Engine & Rolling
- [ ] DicePool class with full First Roll / spend / boost / Second Roll logic
- [ ] Auto-resolve algorithm
- [ ] Dice Resolution UI on the ring (visual dice, manual spend/boost mode)
- [ ] Trial flow: Quality → Complexity → roll → chat card
- [ ] Attack flow: pick weapon → roll Might/Poise → successes = Wounds → chat card
- [ ] Defense Check flow: NPC attacks → Champion rolls Defense → Wounds reduced → chat card
- [ ] Vitality auto-update after Wounds (with slot cascade)

### Phase 4 — Gifts, Creeds & Seidr
- [ ] Gift sub-ring: show 4 slots, active/inactive states, click to use
- [ ] Gift effects applied via ActiveEffects (rerolls, extra dice, etc.)
- [ ] Creed sub-ring: show 7 tracks with pip counts, click to evoke
- [ ] Creed evocation bonuses (reroll all dice on relevant roll type)
- [ ] Seidr sub-ring: 3 galdrar, click to cast (costs 2 Actions, once/chapter)
- [ ] Ur galdr: area attack resolution
- [ ] Kaun galdr: healing flow

### Phase 5 — Gear, Weapons & Equipment
- [ ] Gear sub-ring: show equipped weapons, armor toggle, runes
- [ ] Weapon special rules applied as ActiveEffects
- [ ] Rune usage: Runic Fury (10 dice attack), Recover (full Vitality, strip Creeds), Make Offering
- [ ] Armor equip/unequip through ring

### Phase 6 — Combat Polish
- [ ] Initiative: Poise-based ordering, Champions before NPCs
- [ ] Action counter on ring (2 pips, dim as spent)
- [ ] Action legality enforcement (can't Attack twice, Galdr costs 2, etc.)
- [ ] Auto-open ring on turn start (optional setting)
- [ ] End Turn button on ring
- [ ] Death's Door / Shock Trial flow
- [ ] NPC "Take the Initiative" rule support

### Phase 7 — Animation & Feel
- [ ] Secret of Mana spin-in/spin-out animations
- [ ] Selected item glow and scale
- [ ] Category transition animations
- [ ] Dice tumble animation in Dice Resolution UI
- [ ] Inactive Gift Slots visually dimmed/locked
- [ ] Sound effects (optional, toggle in settings)
- [ ] Visual polish: gradients, shadows, Norse aesthetic

---

## Decisions Still Open

1. **Ring capacity** — How many items fit on one ring before paging? (suggest 8)
2. **Token HUD** — Replace Foundry's default token HUD entirely, or keep it?
3. **Item documents** — Use Foundry Item documents for Gifts/Weapons (enables compendium drag-drop) or keep as plain objects in actor.system? Item documents are more powerful but add complexity. Starting with plain objects embedded in the actor, can migrate later.
4. **Range tracking** — Should the engine track range zones between tokens automatically (based on canvas distance), or is it purely GM declaration? Start with GM declaration.
5. **NPC dice** — NPCs never roll in the tabletop game, but should the engine allow GMs to roll for NPCs if they want? (Stretch goal)
6. **Auto-resolve depth** — How smart should the auto-resolve be? Start with a greedy heuristic, improve if needed.
7. **Chapter tracking** — "Once per chapter" effects need a chapter reset button. Where does it live?
8. **Compendium content** — Pre-built Champions (Ulf, Revna, Gerik, Ragnbjorg, Bodil) + NPCs (Spiders, Venomous Wyrm, Grendel) from Quick Start as compendium packs?

---

## Claude Instructions — How to Pick This Up

When starting a new chat in this project directory:

1. **Read this file first** (`SCOPE.md`) to understand the full vision and the Mythic Battles rules.
2. **Read `CLAUDE.md`** for project-level instructions and current status.
3. **Check the build phases** — work through them in order. Each phase should be fully functional before moving to the next.
4. **The ring menu is the centerpiece.** Get it rendering on screen as fast as possible, even with placeholder data. The feel of opening a ring on a token is the core experience.
5. **Ring menu is HTML, not PIXI.** Render as a fixed-position HTML overlay, positioned to match token screen coordinates. Update position on canvas pan/zoom.
6. **Use Foundry v13 modern patterns:**
   - `TypeDataModel` subclasses with `defineSchema()` — no template.json
   - `documentTypes` in system.json
   - `CONFIG.Actor.dataModels` registration in init hook
   - `HandlebarsApplicationMixin(ActorSheetV2)` for editor sheets
   - `static DEFAULT_OPTIONS` instead of `static get defaultOptions()`
   - `async _prepareContext()` instead of `getData()`
   - ActiveEffects for all modifier stacking
7. **Use Foundry's Roll class** for the underlying d6 rolls. The DicePool class wraps Roll to add spend/boost/Second Roll logic.
8. **ActiveEffects are the modifier engine.** Don't build bespoke modifier stacking. Use ADD/MULTIPLY/OVERRIDE/CUSTOM modes. Handle wound cascades in `prepareDerivedData()` by checking Vitality thresholds and toggling effects.
9. **The system installs to:** `C:/Users/anton/AppData/Local/FoundryVTT/Data/systems/storm-of-ravens/`
10. **Test by:** launching Foundry VTT, creating a new world with "Storm of Ravens" system, creating a champion actor, placing a token, double-clicking it.

### Key Foundry VTT v13 API Notes
- System manifest: `system.json` with `documentTypes`, `esmodules`, `styles`
- Entry point: `"esmodules": ["storm-of-ravens.mjs"]`
- DataModel registration: `CONFIG.Actor.dataModels.champion = ChampionModel`
- Sheet registration: `DocumentSheetConfig.registerSheet(Actor, "storm-of-ravens", ChampionEditor, { ... })`
- Token double-click: `Hooks.on('clickToken2', (token, event) => { ... })`
- Ring position: `canvas.clientCoordinatesFromCanvas(token.center)`
- Chat cards: `ChatMessage.create({ content: html, speaker: ChatMessage.getSpeaker({actor}) })`
- ActiveEffect modes: `CONST.ACTIVE_EFFECT_MODES.ADD`, `.MULTIPLY`, `.OVERRIDE`, `.CUSTOM`
- Custom effect handling: override `Actor._applyCustomEffect()`

---

*Created: 2026-03-13*
*Rules basis: Mythic Battles: Ragnarok Quick Start (2025, Monolith Board Games)*
