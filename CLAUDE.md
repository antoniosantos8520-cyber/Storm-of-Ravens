# Storm of Ravens — Claude Instructions

## Project Overview
This is a Foundry VTT v13+ game system called "Storm of Ravens." It implements the Mythic Battles: Ragnarok RPG rules through a Secret of Mana-style ring menu interface. The engine automates dice pools, wound cascading, gift slot management, and effect stacking so the GM can focus on narrative and the players can just play. Read `SCOPE.md` for the full design and rules reference. Read `STYLE.md` for all visual decisions.

## System ID
`storm-of-ravens` — CSS variable prefix: `--sr-*`, CSS class prefix: `.sr-`

## Install Location
`C:/Users/anton/AppData/Local/FoundryVTT/Data/systems/storm-of-ravens/`

Development happens in this desktop folder, then files are copied/symlinked to the install location.

## Key Rules
- The ring menu is HTML/CSS overlaid on the canvas, NOT a PIXI layer
- No Application windows during play — ring menu only
- Character sheet opens in the sidebar Actors tab, NOT a floating window
- GM Tools sheet is a separate dedicated panel (enemies, effects tracker, area builder)
- NPC "sheets" are card-based flag systems on tokens, not full sheets
- Use Foundry v13 modern patterns: TypeDataModel, ApplicationV2, ActorSheetV2, no template.json
- Use ActiveEffects for all modifier stacking (armor, gifts, wounds, auras)
- Use Foundry's native `Roll` class for underlying d6 rolls; DicePool class wraps it
- Use ES modules (`type: "module"` style imports)
- Keep code in focused files, not one giant monolith
- All visual decisions come from STYLE.md — serif fonts, parchment palette, crimson accents
- CSS variables use `--sr-*` prefix
- Phase order matters — see SCOPE.md build phases
- Get something visual on screen fast, then iterate

## Current Phase
Phase 2 — Polish & GM Tools

## What's Done
- [x] SCOPE.md written (Mythic Battles: Ragnarok rules basis, renamed to Storm of Ravens)
- [x] STYLE.md written (visual style guide matching the book, renamed to Storm of Ravens / --sr-*)
- [x] CLAUDE.md written
- [x] System scaffold (system.json with documentTypes, entry point)
- [x] Champion & NPC DataModels (qualities, vitality, defense, gifts, creeds, weapons, seidr, shock)
- [x] CSS with all custom properties + Google Fonts
- [x] Localization file (en.json)
- [x] World "ragnorok" pointed to storm-of-ravens system
- [x] Ring menu on token right-click (Ring 1 categories + Ring 2 sub-items)
- [x] Dice tray (stacking, gamble/second roll, creed evoke, GM undo, second roll lock)
- [x] All 13 gifts wired (dice tray integrations, chat cards, visual feedback)
- [x] All 6 weapons wired (Skeggox, Dagger, Short Sword, Spear, Shield, Long Bow)
- [x] Weapon effects in dice tray (spendForTwo, blankToOne, longbow, bonusWound, shield)
- [x] Dual-type weapon melee/ranged prompt
- [x] Seidr galdrar (Ur area attack, Oss chat, Kaun healing)
- [x] SmartMouse (wounds + healing types, multi-target)
- [x] Armor modifier in prepareDerivedData (+1 Defense, -1 Poise)
- [x] Gift slot deactivation penalties (favored quality + defense losses)
- [x] Slot 4 last-standing bonus (+2 favored quality)
- [x] Giant-Blooded conditional vitality bonus
- [x] Shock Trials / Death's Door (skull overlays, per-turn quality rolls)
- [x] Shield survive-death (blocks killing blow, then destroyed)
- [x] Unyielding survive-death (cheatDeath gift)
- [x] Floating damage numbers on vitality changes
- [x] Combat hooks (NPC auto-add, auto-initiative, gift reset on start/end)
- [x] NPC attack cards (right-click token, wound payload to SmartMouse)
- [x] Champion sheet (sidebar panel editor)
- [x] Chat card styling (portrait cards, result badges, readability fixes)

## What's Left
- [ ] Wrath creed evocation
- [ ] GM Tools panel (enemy management, effects tracker)
- [ ] ActiveEffects for proper modifier stacking
- [ ] Character sheet refinements

## Quick Start for New Chat
1. Read SCOPE.md (full rules + system design)
2. Read STYLE.md (visual style guide)
3. Check "What's Done" above (update as you go)
4. Continue from the current phase
5. System files live at the install location above
