# Storm of Ravens — Visual Style Guide

This document is the single source of truth for all visual decisions. Every ring menu, chat card, editor panel, and dice UI element must follow these rules. If it's not in here, it doesn't ship.

**Reference:** The visual language is drawn directly from the Mythic Battles: Ragnarok Quick Start PDF. When in doubt, look at the book.

---

## Design Identity

**Theme:** Aged parchment, weathered leather, carved iron, ember-glow. The book uses a warm, textured world — not a clean digital UI, not a cold dark-mode app. Think "character sheet pinned to a tavern wall, lit by firelight."

**Mood:** Warm and worn. Parchment backgrounds with visible texture. Dark leather borders. Deep crimson accents. Gold for emphasis. The feel of a physical artifact, not a software panel.

**Key visual elements from the book:**
- Parchment/aged paper backgrounds — warm tan, never pure white
- Dark leather frame borders on character sheets and callout boxes
- Deep crimson red (`#8b1a1a` → `#a52a2a`) as the primary accent — used for headings, dividers, table headers, bullet diamonds, sidebar borders, page number boxes
- Custom angular Norse display font for all headings (we approximate this)
- Body text is warm dark brown on parchment, not black on white
- Red diamond (`◆`) bullet points throughout
- Sidebar/callout boxes: parchment fill with dark red top border
- Chapter headers use a decorative dot-banner: `· CHAPTER TWO ·`
- Character sheets: dark leather-textured outer frame, cream inner panels, diamond pips (◆) for vitality and creed tracking, clean compartmentalized grid layout
- Dice shown as golden/amber 3D-rendered d6s in the book's examples
- Page numbers sit in small crimson-bordered boxes at the footer

**Adaptation for screen:** We keep the parchment-and-crimson palette but adapt it for a Foundry VTT overlay. The ring menu floats on the canvas, so it needs semi-transparency and readability over varied map art. Chat cards and the editor sheet can go fuller into the book aesthetic because they have solid backgrounds.

---

## Color Palette

### Core Colors (from the book)

| Name | Hex | Book Reference | Usage |
|---|---|---|---|
| **Parchment** | `#f0e6d0` | Main page background color | Card backgrounds, editor backgrounds, ring label backgrounds |
| **Parchment Dark** | `#ddd0b5` | Aged/shadowed parchment areas | Alternate rows, sidebar fills, secondary panels |
| **Leather** | `#3d2b1f` | Character sheet outer border frame | Outer borders, heavy dividers, ring backdrop tint |
| **Leather Light** | `#5c4033` | Inner frame edges, section dividers | Borders, separator lines |
| **Crimson** | `#8b1a1a` | Heading text, table headers, accent lines | Primary accent — headings, active states, important callouts |
| **Crimson Bright** | `#a52a2a` | Hover states, glows | Brighter accent for interactive elements |
| **Blood** | `#c0392b` | Alert/damage emphasis | Critical results, wound notifications |
| **Ink** | `#2c1810` | Body text in the book (dark warm brown) | Primary text on parchment backgrounds |
| **Ink Light** | `#5a4a3a` | Secondary text, captions | Muted labels, timestamps, metadata |
| **Gold** | `#c8a84e` | Dice faces, success highlights, selected states | Selected ring icons, boosted dice, success indicators |
| **Gold Bright** | `#dab94f` | Glow on gold elements | Hover glow, active selections |
| **Iron** | `#4a4a52` | Character sheet inner borders, table lines | Clean structural lines, grid borders |
| **Bone** | `#f5eed6` | Brightest text (on dark backgrounds only) | Text on the ring backdrop, text on dark overlays |

### Category Colors (Ring Menu)

Derived from the book's tone — crimson-dominant with supporting earth/elemental tones:

| Category | Primary | Glow | Icon |
|---|---|---|---|
| **Attack** | `#8b1a1a` | `#a52a2a` | `fa-axe-battle` or `fa-sword` |
| **Qualities** | `#c8a84e` | `#dab94f` | `fa-fist-raised` |
| **Gifts** | `#6b3a6b` | `#8b4a8b` | `fa-hand-sparkles` |
| **Creeds** | `#2e6b3a` | `#3a8b4a` | `fa-balance-scale` |
| **Gear** | `#5c4033` | `#7a5a4a` | `fa-shield-alt` |
| **Seidr** | `#1a5276` | `#2980b9` | `fa-fire-alt` |

### Dice Colors

Dice in the book are rendered as golden/amber 3D d6s. We echo that:

| State | Face Color | Border/BG | Usage |
|---|---|---|---|
| **Natural roll** | `#2c1810` (Ink) | `#c8a84e` (Gold) border, `#f0e6d0` (Parchment) bg | Default die — looks like a carved golden die |
| **Blank (6)** | `#8a7a6a` strikethrough | `#ddd0b5` dimmed bg | Crossed out, faded |
| **Spent** | `#8a7a6a` strikethrough | `#ddd0b5` dimmed, scale(0.85) | Used to boost another |
| **Boosted** | `#2c1810` (Ink) | `#dab94f` bright gold border + glow | Received +1 boosts |
| **At 5 (Second Roll eligible)** | `#2c1810` | `#c8a84e` border, pulse animation | Ready for Second Roll |
| **Success (≥ Target)** | `#2e6b3a` | `rgba(46, 107, 58, 0.15)` bg tint | Final value meets target — green checkmark |
| **Failure (< Target)** | `#8a7a6a` | Dimmed, opacity 0.5 | Under target |

### Status Colors

| State | Color | Notes |
|---|---|---|
| **Vitality full** | `#2e6b3a` | Muted forest green (not neon) |
| **Vitality mid** | `#c8a84e` | Gold/amber warning |
| **Vitality low (≤2)** | `#a52a2a` | Crimson |
| **Death's Door (0)** | `#c0392b` pulsing | Bright blood red |
| **Gift Slot active** | `#6b3a6b` | Gift purple |
| **Gift Slot inactive** | `#8a7a6a` with lock icon | Muted, desaturated |
| **Creed pip filled** | `#2c1810` | Dark filled diamond ◆ (matching the book's pip style) |
| **Creed pip empty** | `transparent` with `#5c4033` border | Hollow diamond ◇ |
| **Creed evoked** | `#8a7a6a` | Dimmed, used this chapter |
| **Galdr available** | `#1a5276` | Seidr blue |
| **Galdr used** | `#8a7a6a` crossed | Dimmed |

---

## Typography

### Font Stack

- **Headings / Chapter Titles / Ring Labels:** `"Cinzel Decorative", "Cinzel", serif` — angular, engraved, vaguely runic. Closest available match to the book's custom Norse display font (all-caps, wide letterforms, angular serifs). Loaded from Google Fonts.
- **Section Headings / Quality Names:** `"Cinzel", serif` — the non-decorative version, slightly more readable at medium sizes. Used for "QUALITIES", "VITALITY", "CREEDS" section labels matching the book's style.
- **Body / Rules / Chat:** `"EB Garamond", "Garamond", serif` — the book uses a classic serif body font. Warm, highly readable, feels period-appropriate. Loaded from Google Fonts.
- **Dice Values / Numbers:** `"Cinzel", serif` — numbers in the book (Quality values, Vitality track) use the same display font at large sizes.
- **Fallback:** `Georgia, "Times New Roman", serif`

**Why not sans-serif?** The entire book is serif. Sans-serif would break the visual match. Every heading, every body paragraph, every table — all serif. We follow the book.

### Size Scale

All sizes in `rem`. Use these named sizes only.

| Name | Size | Usage |
|---|---|---|
| **xs** | `0.625rem` (10px) | Fine print, timestamps, "once per chapter" tags, page footers |
| **sm** | `0.75rem` (12px) | Secondary labels, sub-ring item names, chat card metadata, weapon range labels |
| **base** | `0.875rem` (14px) | Primary body text, rules text, editor inputs, gift descriptions |
| **md** | `1rem` (16px) | Ring category labels, chat card action names, section sub-headers |
| **lg** | `1.25rem` (20px) | Chat card champion name, dice result totals, Quality numbers on editor |
| **xl** | `1.5rem` (24px) | Ring center Vitality number, big result callouts, section headers |
| **2xl** | `2rem` (32px) | Success/failure banners, champion name on editor header |
| **3xl** | `2.5rem` (40px) | Chapter-style headings (rarely used — editor title, major popups) |

### Weight

- **Normal (400):** Body text, descriptions, rules text
- **Semi-bold (600):** Section labels, ring labels, chat card field names
- **Bold (700):** Champion names, heading text, result numbers, Quality values

### Text Colors

- **On parchment backgrounds:** `#2c1810` (Ink) — warm dark brown, NOT pure black
- **Secondary on parchment:** `#5a4a3a` (Ink Light)
- **Headings on parchment:** `#8b1a1a` (Crimson) — matching the book exactly
- **On dark backgrounds (ring overlay):** `#f5eed6` (Bone)
- **Secondary on dark:** `#8a7a6a`
- **Disabled on any bg:** `#8a7a6a` at 50% opacity
- **Links / interactive:** Crimson `#8b1a1a` on parchment, Gold `#c8a84e` on dark

### Text Decoration Patterns (from the book)

- **Section headers:** ALL CAPS, Cinzel font, Crimson color, with a thin crimson horizontal rule below
- **Chapter banners:** `· CHAPTER TWO ·` style with centered dots — Cinzel Decorative, larger
- **Important callouts:** Red-bordered sidebar box with `IMPORTANT:` prefix in bold
- **Example blocks:** Italic body text, indented, sometimes in a lighter parchment box
- **Bullet points:** Red diamond `◆` instead of standard bullets (use `list-style: none` + `::before` with `◆`)
- **Creed/Vitality pips:** Diamond shapes ◆ (filled) and ◇ (empty) — matching the character sheet

---

## Ring Menu

### Dimensions

| Property | Value | Notes |
|---|---|---|
| **Ring radius (Main Ring)** | `120px` from token center | Category icons orbit here |
| **Ring radius (Sub Ring)** | `140px` from token center | Slightly larger for sub-items |
| **Icon size (Main Ring)** | `44px × 44px` | Category icons |
| **Icon size (Sub Ring)** | `38px × 38px` | Item icons |
| **Icon size (selected)** | Scale to `1.2×` | Grows on hover/select |
| **Backdrop** | Radial gradient from `rgba(61,43,31,0.88)` to `rgba(61,43,31,0)` | Leather-tinted dark, fades at edges |
| **Backdrop radius** | `180px` | Covers ring plus breathing room |
| **Label offset** | `16px` below icon | Labels sit below their icons |

### Icon Styling

Ring icons echo the character sheet's boxed sections — parchment fill, leather border:

```css
.ring-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(240, 230, 208, 0.9);        /* Parchment */
  border: 2px solid var(--sr-leather-light);    /* Leather border */
  color: var(--sr-ink);                         /* Dark brown icon */
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.ring-icon:hover {
  transform: scale(1.1);
  border-color: var(--sr-crimson);
  box-shadow: 0 0 8px rgba(139, 26, 26, 0.3);
}

.ring-icon.selected {
  transform: scale(1.2);
  border-color: var(--sr-gold);
  box-shadow: 0 0 12px rgba(200, 168, 78, 0.5);
}

.ring-icon.disabled {
  opacity: 0.35;
  pointer-events: none;
  filter: saturate(0.3);
}
```

### Ring Category Selected States

When a category is selected, its border shifts to that category's color:

```css
.ring-icon[data-category="attack"].selected {
  border-color: var(--sr-attack);
  box-shadow: 0 0 12px rgba(139, 26, 26, 0.5);
}
.ring-icon[data-category="qualities"].selected {
  border-color: var(--sr-gold);
  box-shadow: 0 0 12px rgba(200, 168, 78, 0.5);
}
/* ...same pattern for gifts, creeds, gear, seidr */
```

### Ring Labels

Labels below icons match the book's section header style:

```css
.ring-label {
  font-family: var(--sr-font-heading);
  font-size: var(--sr-size-sm);
  color: var(--sr-bone);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);  /* Readability over canvas */
  margin-top: var(--sr-gap-xs);
  text-align: center;
  pointer-events: none;
}
```

### Center Display

When the ring is open, the token center area shows:
- **Vitality:** Large number (xl size, Cinzel font) with a circular progress arc around the token
- The arc uses the Vitality status colors (green → gold → crimson → pulsing blood)
- Number text: Bone on the dark backdrop, with a subtle text shadow
- At Death's Door: number pulses between Crimson and Blood red

### Back Button

- Positioned at the 6 o'clock position on sub-rings
- Icon: `fa-chevron-left`
- Same icon styling as other ring icons but with Leather Light border (not category-colored)
- Label: "Back"

---

## Dice Resolution UI

### Position
- Appears to the right of the ring (or left if near screen edge)
- Floats at the same z-index as the ring
- Panel has a parchment background with a leather border — matching the book's sidebar boxes

### Panel Frame

```css
.dice-panel {
  background: var(--sr-parchment);
  border: 2px solid var(--sr-leather);
  border-top: 3px solid var(--sr-crimson);       /* Red top accent — like the book's sidebars */
  border-radius: var(--sr-radius-md);
  padding: var(--sr-gap-md);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  color: var(--sr-ink);
  font-family: var(--sr-font-body);
  min-width: 220px;
}
```

### Dice Display

Each die is a **40px × 40px** rounded square — styled to echo the book's golden dice illustrations:

```css
.die {
  width: var(--sr-die-size);
  height: var(--sr-die-size);
  border-radius: var(--sr-radius-sm);
  background: linear-gradient(135deg, #dab94f 0%, #c8a84e 50%, #b8983e 100%);  /* Golden gradient */
  border: 2px solid #a08030;
  color: var(--sr-ink);
  font-family: var(--sr-font-heading);
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 1px 2px 4px rgba(0, 0, 0, 0.3);   /* Subtle 3D lift */
  transition: all 0.2s ease;
}

.die.blank {
  background: var(--sr-parchment-dark);
  border-color: var(--sr-iron);
  color: var(--sr-ink-light);
  text-decoration: line-through;
  opacity: 0.5;
  box-shadow: none;
}

.die.spent {
  background: var(--sr-parchment-dark);
  border-color: var(--sr-iron);
  color: var(--sr-ink-light);
  text-decoration: line-through;
  opacity: 0.4;
  transform: scale(0.85);
  box-shadow: none;
}

.die.boosted {
  border-color: var(--sr-gold-bright);
  box-shadow: 0 0 8px rgba(218, 185, 79, 0.5);
}

.die.second-roll-eligible {
  border-color: var(--sr-crimson-bright);
  animation: pulse-crimson 1.5s ease-in-out infinite;
}

.die.success {
  background: linear-gradient(135deg, #4a8b4a 0%, #3a7a3a 100%);
  border-color: #2e6b3a;
  color: var(--sr-bone);
}

.die.failure {
  opacity: 0.4;
}
```

### Dice Layout

- Dice arranged in a row, wrapping at 6 per row (max 10 dice total)
- Gap between dice: `var(--sr-gap-xs)`
- Below dice: **Target Number** badge in a small crimson-bordered pill: `TN: 7`
- Below that: **Successes** counter — large gold Cinzel number
- Section label ("First Roll:", "Second Roll:") in small caps Cinzel, Crimson color — like the book's section headers

### Buttons

```css
.dice-btn {
  padding: 6px 16px;
  border-radius: var(--sr-radius-sm);
  font-family: var(--sr-font-heading);
  font-size: var(--sr-size-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.dice-btn-primary {                              /* "Roll" / "Auto-Resolve" */
  background: var(--sr-crimson);
  border-color: var(--sr-crimson);
  color: var(--sr-bone);
}
.dice-btn-primary:hover {
  background: var(--sr-crimson-bright);
}

.dice-btn-secondary {                            /* "Manual Mode" / "Cancel" */
  background: transparent;
  border-color: var(--sr-leather-light);
  color: var(--sr-ink-light);
}
.dice-btn-secondary:hover {
  border-color: var(--sr-crimson);
  color: var(--sr-crimson);
}
```

---

## Chat Cards

### General Structure

Chat cards match the book's sidebar/callout box design — parchment fill, leather border, crimson accents:

```
┌──────────────────────────────────┐  ← Crimson top border (3px)
│ [Token Img]  CHAMPION NAME       │  ← Header: slightly darker parchment
│              Action Type · Name  │     Cinzel font, crimson name
├──────────────────────────────────┤  ← Thin leather-color line
│                                  │
│  Roll Details                    │  ← Body: parchment background
│  [Die] [Die] [Die] [×] [Die]    │     EB Garamond body text
│  Spent/boost annotations         │     Golden dice components
│                                  │
├──────────────────────────────────┤  ← Thin leather-color line
│  ◆ Result: 2 Successes — PASSED  │  ← Footer: tinted background
└──────────────────────────────────┘
```

### Card Styling

```css
.sr-card {
  background: var(--sr-parchment);
  border: 1px solid var(--sr-leather-light);
  border-top: 3px solid var(--sr-crimson);        /* Red top accent — book's sidebar style */
  border-radius: var(--sr-radius-md);
  padding: 0;
  font-family: var(--sr-font-body);
  color: var(--sr-ink);
  overflow: hidden;
  max-width: 100%;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.sr-card .card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--sr-parchment-dark);
  border-bottom: 1px solid var(--sr-leather-light);
}

.sr-card .card-header img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid var(--sr-leather);
}

.sr-card .card-header .champion-name {
  font-family: var(--sr-font-heading);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--sr-crimson);                       /* Crimson — like the book's headings */
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.sr-card .card-header .action-name {
  font-family: var(--sr-font-section);
  font-size: var(--sr-size-sm);
  color: var(--sr-ink-light);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.sr-card .card-body {
  padding: 10px 12px;
  font-size: var(--sr-size-base);
  line-height: 1.5;
}

.sr-card .card-footer {
  padding: 8px 12px;
  border-top: 1px solid var(--sr-leather-light);
  font-weight: 700;
  font-family: var(--sr-font-section);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: var(--sr-size-sm);
}

.sr-card .card-footer.success {
  background: rgba(46, 107, 58, 0.1);
  color: #2e6b3a;
}

.sr-card .card-footer.failure {
  background: rgba(139, 26, 26, 0.08);
  color: var(--sr-crimson);
}

.sr-card .card-footer.wounds {
  background: rgba(192, 57, 43, 0.08);
  color: var(--sr-blood);
}
```

### Card Top Border Colors (by card type)

The 3px top border shifts color based on the action category:

| Card Type | Top Border Color |
|---|---|
| Trial (Quality check) | `var(--sr-gold)` — `#c8a84e` |
| Attack (Champion → NPC) | `var(--sr-crimson)` — `#8b1a1a` |
| Defense Check (NPC → Champion) | `var(--sr-leather-light)` — `#5c4033` |
| Gift Activation | `var(--sr-gifts)` — `#6b3a6b` |
| Creed Evocation | `var(--sr-creeds)` — `#2e6b3a` |
| Seidr / Galdr | `var(--sr-seidr)` — `#1a5276` |

### Dice in Chat Cards

Smaller inline dice, same golden style:

```css
.card-die {
  display: inline-flex;
  width: var(--sr-die-size-inline);
  height: var(--sr-die-size-inline);
  border-radius: 3px;
  font-size: var(--sr-size-base);
  /* Same gradient/border/state colors as .die, just smaller */
}
```

### Roll Breakdown Format

```
◆ First Roll:  [3] [4] [5] [5] [×]
  ↳ Spent [3] → boosted [4 → 5]
◆ Second Roll: [5+2 = 7✓] [5+1 = 6]
  ↳ Spent leftover → boosted [6 → 7✓]

Result: 2 Successes · Challenging Trial PASSED
```

- Phase labels ("First Roll:", "Second Roll:") use Cinzel, Crimson, small caps — matching the book's section header style
- Annotations (spent/boost) use EB Garamond italic at xs size in Ink Light
- The `◆` diamond bullet matches the book throughout
- The `✓` checkmark on successes

---

## Editor Sheets (GM)

The editor mirrors the character sheet layout from the book as closely as possible.

### Overall Frame

```css
.champion-editor {
  background: var(--sr-parchment);
  border: 3px solid var(--sr-leather);
  border-radius: var(--sr-radius-md);
  max-width: 560px;
  font-family: var(--sr-font-body);
  color: var(--sr-ink);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}
```

### Header (Name + Alignment)

Matches the book's character sheet header:

```css
.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 2px solid var(--sr-crimson);    /* Red underline like the book */
  background: var(--sr-parchment-dark);
}

.editor-header .champion-name {
  font-family: var(--sr-font-heading);
  font-size: var(--sr-size-2xl);
  color: var(--sr-ink);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
```

### Section Headers

Matching the book's `· QUALITIES ·` / `· VITALITY ·` / `· CREEDS ·` banners:

```css
.editor-section-header {
  font-family: var(--sr-font-section);
  font-size: var(--sr-size-sm);
  color: var(--sr-crimson);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  text-align: center;
  padding: 4px 0;
  margin: var(--sr-gap-lg) 0 var(--sr-gap-sm);
  border-top: 1px solid var(--sr-crimson);
  border-bottom: 1px solid var(--sr-crimson);
}
```

### Input Fields

```css
.storm-of-ravensinput,
.storm-of-ravensselect,
.storm-of-ravenstextarea {
  background: var(--sr-parchment);
  border: 1px solid var(--sr-iron);
  border-radius: var(--sr-radius-sm);
  color: var(--sr-ink);
  padding: 4px 8px;
  font-family: var(--sr-font-body);
  font-size: var(--sr-size-base);
}

.storm-of-ravensinput:focus,
.storm-of-ravensselect:focus,
.storm-of-ravenstextarea:focus {
  border-color: var(--sr-crimson);
  outline: none;
  box-shadow: 0 0 4px rgba(139, 26, 26, 0.2);
}
```

### Quality Number Inputs

Large boxed numbers matching the book's character sheet (e.g., Might [7]):

```css
.quality-value {
  width: 48px;
  height: 48px;
  font-family: var(--sr-font-heading);
  font-size: var(--sr-size-lg);
  font-weight: 700;
  text-align: center;
  background: var(--sr-parchment);
  border: 2px solid var(--sr-ink);
  border-radius: var(--sr-radius-sm);
  color: var(--sr-ink);
}
```

### Vitality Track

Matching the book's heart-based vitality track:

```css
.vitality-pip {
  width: 20px;
  height: 20px;
  border: 1.5px solid var(--sr-crimson);
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin: 0 1px;
}

.vitality-pip.filled::before {
  content: "♥";
  color: var(--sr-crimson);
  font-size: 14px;
}

.vitality-pip.max-marker {
  border-right: 3px solid var(--sr-ink);          /* Thick right border marks max Vitality */
}
```

### Creed Pips

Diamond pips matching the book's `◆◆◇◇◇` style:

```css
.creed-pip {
  display: inline-block;
  font-size: 14px;
  color: var(--sr-leather-light);
  cursor: pointer;
  margin: 0 1px;
}

.creed-pip.filled {
  color: var(--sr-ink);
}

.creed-pip::before {
  content: "◇";
}

.creed-pip.filled::before {
  content: "◆";
}
```

### Section Spacing

- Between major sections: `var(--sr-gap-lg)` (16px)
- Between rows within a section: `var(--sr-gap-sm)` (8px)
- Section padding: `var(--sr-gap-md)` (12px)

---

## Vitality Display

Consistent across ring center, editor sheet, and token bar.

### Colors

- Full health (≥ 70% max): `#2e6b3a` muted green
- Mid health (30–69%): `#c8a84e` gold/amber
- Low health (1–29%): `#a52a2a` crimson
- Death's Door (0): `#c0392b` pulsing blood red

### Ring Center

A circular arc SVG or CSS conic-gradient around the token, filled proportionally. Number in center: Cinzel, xl size, Bone color with text-shadow.

### Editor Track

10 heart-shaped pips (matching the book). Filled pips use the status color for current health level. A thick border marks the max Vitality position.

---

## Important / Callout Boxes

Matching the book's `IMPORTANT:` sidebar styling:

```css
.callout-box {
  background: var(--sr-parchment-dark);
  border: 1px solid var(--sr-leather-light);
  border-left: 3px solid var(--sr-crimson);
  padding: var(--sr-gap-sm) var(--sr-gap-md);
  margin: var(--sr-gap-sm) 0;
  font-size: var(--sr-size-sm);
}

.callout-box .callout-label {
  font-family: var(--sr-font-section);
  font-weight: 700;
  color: var(--sr-crimson);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
```

---

## Tables

Matching the book's table style (crimson header, clean lines):

```css
.sr-table {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--sr-font-body);
  font-size: var(--sr-size-sm);
}

.sr-table thead {
  background: var(--sr-crimson);
  color: var(--sr-bone);
  font-family: var(--sr-font-section);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: var(--sr-size-xs);
}

.sr-table th {
  padding: 4px 8px;
  text-align: left;
  font-weight: 600;
}

.sr-table td {
  padding: 4px 8px;
  border-bottom: 1px solid var(--sr-iron);
  color: var(--sr-ink);
}

.sr-table tbody tr:nth-child(even) {
  background: var(--sr-parchment-dark);
}
```

---

## Animation Specifications

### Ring Open
- Duration: `300ms`
- Easing: `cubic-bezier(0.34, 1.56, 0.64, 1)` (slight overshoot)
- Icons fly in from center (scale 0 → 1, opacity 0 → 1)
- Stagger: `30ms` per icon

### Ring Close
- Duration: `200ms`
- Easing: `ease-in`
- Icons fly back to center
- No stagger

### Category Transition (Ring 1 → Ring 2)
- Old icons: scale down + fade out (`200ms`)
- New icons: scale up + fade in (`250ms`, starts after `100ms` delay)
- Back button appears last

### Dice Roll
- Duration: `400ms` per roll phase
- Each die: brief random-face shuffle (`150ms`), then lands
- Stagger: `50ms` per die
- Blanks: fade to dim after landing
- Second Roll eligible (5s): crimson pulse starts after first roll settles

### Selected Item Glow
- `box-shadow` transition: `0.15s ease`
- Scale transition: `0.15s ease`
- No delay — instant feedback

---

## Spacing & Layout Constants

| Token | Value | Usage |
|---|---|---|
| `--sr-gap-xs` | `4px` | Between dice, between pips |
| `--sr-gap-sm` | `8px` | Within-section spacing |
| `--sr-gap-md` | `12px` | Section padding |
| `--sr-gap-lg` | `16px` | Between sections |
| `--sr-gap-xl` | `24px` | Major layout gaps |
| `--sr-radius-sm` | `4px` | Buttons, inputs, dice |
| `--sr-radius-md` | `6px` | Chat cards, panels |
| `--sr-radius-lg` | `12px` | Large containers |
| `--sr-radius-round` | `50%` | Icons, avatars |

---

## Z-Index Layers

| Layer | Z-Index | Element |
|---|---|---|
| Canvas | (default) | Foundry canvas |
| Ring Backdrop | `100` | Dark overlay behind ring |
| Ring Icons | `101` | Category and item icons |
| Ring Labels | `102` | Text labels |
| Dice UI | `103` | Dice Resolution panel |
| Tooltips | `110` | Item detail tooltips |

---

## Accessibility Notes

- All interactive elements must have `:focus-visible` styles (crimson border, matching hover)
- Minimum contrast ratio: 4.5:1 (Ink on Parchment = ~12:1, easily passes)
- Dice states don't rely solely on color: Blanks get strikethrough, Successes get `✓`, failures dim
- Ring icons use both color AND distinct FA icons per category
- `prefers-reduced-motion`: instant transitions, no pulse animations

---

## CSS Custom Properties (Variables)

```css
:root {
  /* Core palette — from the book */
  --sr-parchment: #f0e6d0;
  --sr-parchment-dark: #ddd0b5;
  --sr-leather: #3d2b1f;
  --sr-leather-light: #5c4033;
  --sr-crimson: #8b1a1a;
  --sr-crimson-bright: #a52a2a;
  --sr-blood: #c0392b;
  --sr-ink: #2c1810;
  --sr-ink-light: #5a4a3a;
  --sr-gold: #c8a84e;
  --sr-gold-bright: #dab94f;
  --sr-iron: #4a4a52;
  --sr-bone: #f5eed6;

  /* Category colors */
  --sr-attack: #8b1a1a;
  --sr-attack-glow: #a52a2a;
  --sr-qualities: #c8a84e;
  --sr-qualities-glow: #dab94f;
  --sr-gifts: #6b3a6b;
  --sr-gifts-glow: #8b4a8b;
  --sr-creeds: #2e6b3a;
  --sr-creeds-glow: #3a8b4a;
  --sr-gear: #5c4033;
  --sr-gear-glow: #7a5a4a;
  --sr-seidr: #1a5276;
  --sr-seidr-glow: #2980b9;

  /* Status */
  --sr-success: #2e6b3a;
  --sr-failure: #8b1a1a;
  --sr-warning: #c8a84e;

  /* Typography */
  --sr-font-heading: "Cinzel Decorative", "Cinzel", serif;
  --sr-font-section: "Cinzel", serif;
  --sr-font-body: "EB Garamond", "Garamond", serif;
  --sr-font-mono: "Cinzel", serif;     /* Numbers also use Cinzel in the book */

  /* Sizes */
  --sr-size-xs: 0.625rem;
  --sr-size-sm: 0.75rem;
  --sr-size-base: 0.875rem;
  --sr-size-md: 1rem;
  --sr-size-lg: 1.25rem;
  --sr-size-xl: 1.5rem;
  --sr-size-2xl: 2rem;
  --sr-size-3xl: 2.5rem;

  /* Spacing */
  --sr-gap-xs: 4px;
  --sr-gap-sm: 8px;
  --sr-gap-md: 12px;
  --sr-gap-lg: 16px;
  --sr-gap-xl: 24px;

  /* Radii */
  --sr-radius-sm: 4px;
  --sr-radius-md: 6px;
  --sr-radius-lg: 12px;
  --sr-radius-round: 50%;

  /* Ring dimensions */
  --sr-ring-radius-main: 120px;
  --sr-ring-radius-sub: 140px;
  --sr-ring-icon-main: 44px;
  --sr-ring-icon-sub: 38px;
  --sr-ring-backdrop-radius: 180px;

  /* Dice */
  --sr-die-size: 40px;
  --sr-die-size-inline: 28px;

  /* Transitions */
  --sr-transition-fast: 0.15s ease;
  --sr-transition-normal: 0.25s ease;
  --sr-transition-ring-open: 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## Rules for Contributors (Claude)

1. **Match the book.** When unsure about a visual choice, reference the Mythic Battles: Ragnarok PDF. Parchment backgrounds, crimson accents, serif fonts, leather borders.
2. **Never use Foundry's default chat styling.** Every chat message uses `.sr-card`. No bare `<h3>` or `<p>` tags in chat output.
3. **Never hardcode colors.** Use `var(--sr-*)` custom properties everywhere.
4. **Never use arbitrary font sizes.** Use the named size scale (xs through 3xl).
5. **Serif everywhere.** No sans-serif fonts. The book is entirely serif. We match it.
6. **Every interactive element needs hover + selected + disabled states.** No exceptions.
7. **Dice always use the die component.** Same golden gradient style in Dice UI and chat cards (different sizes).
8. **Category colors are consistent.** Attack is always crimson, Gifts always purple, etc.
9. **Use `◆` diamond bullets** instead of standard bullets or circles — matching the book.
10. **Parchment backgrounds for panels/cards, leather-dark backdrop for the ring.** Two visual contexts, consistent within each.
11. **Crimson is the accent color.** Not blue, not green, not generic gray. Crimson headings, crimson borders, crimson top-accents on cards and panels.
12. **No `!important`.** Fix the cascade.
13. **Prefer `opacity` and `filter: saturate()` for disabled states** — keep category identity visible even when dimmed.

---

*Created: 2026-03-13*
*Visual reference: Mythic Battles: Ragnarok Quick Start PDF (2025, Monolith Board Games)*
