/**
 * Champion Sheet — tabbed actor editor.
 * Uses Foundry v13 HandlebarsApplicationMixin + ActorSheetV2.
 */

import RingMenu from "../ring/ring-menu.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/** Armory — 10 Norse-themed weapons */
const ARMORY = [
  { name: "Skeggox (Hatchet)", type: "both",   range: "Touch / Close", rules: "First Assault: spend 1 die to add 2 to another. Ranged (Close) at -1 Poise.", effect: "spendForTwo" },
  { name: "Dagger",            type: "both",   range: "Touch / Close", rules: "First Assault (pair): change 1 Blank to a 1. Ranged (Close) at -2 Poise.",     effect: "blankToOne" },
  { name: "Long Bow",          type: "ranged", range: "Long",          rules: "No Touch Range. +2 to lowest die (max 5). No Move same turn.",                 effect: "longbow" },
  { name: "Spear",             type: "both",   range: "Touch / Medium",rules: "2+ Wounds = +1 bonus Wound. Ranged (Medium) at -2 Poise.",                     effect: "bonusWound" },
  { name: "Short Sword",       type: "melee",  range: "Touch",         rules: "First Assault: change 1 Blank to a 1.",                                        effect: "blankToOne" },
  { name: "Shield",            type: "melee",  range: "Touch",         rules: "Attacks at -1 Might. When reduced to 0 Vitality, stay at 1 — Shield destroyed.", effect: "shield" },
];

/** Gift catalog — from Quick Start premade characters */
const GIFT_CATALOG = [
  // Slot 1 gift
  { name: "Battle Hardened",      slot: 1, favoredQuality: "might",   timing: "Passive",          rules: "Reroll 1 Blank on the first Defense Check each battle.", effect: "rerollBlank" },
  // Ulf (Thor)
  { name: "Eager to Battle",      slot: 2, favoredQuality: "might",   timing: "Once per battle",  rules: "After performing Move twice in the same Turn, perform a free Melee Attack Action.", effect: "freeAttackAfterMove" },
  { name: "Call Down the Sky",    slot: 3, favoredQuality: "might",   timing: "Once per chapter", rules: "Use 2 Actions to perform an Area Attack, Medium Range, 8 dice.", effect: "areaAttack" },
  { name: "Unyielding",           slot: 4, favoredQuality: "might",   timing: "Once per chapter", rules: "When reduced to 0 Vitality, remain at 1 instead. Must be Slot 4.", effect: "cheatDeath" },
  // Revna (Loki)
  { name: "Dirty Blow",           slot: 2, favoredQuality: "cunning", timing: "Once per battle",  rules: "Add half your opposite trait (Cunning for Might, Might for Cunning) as bonus dice to a melee attack. Round up. Once per battle.", effect: "dirtyBlow" },
  { name: "Impaling Mittelsein",  slot: 3, favoredQuality: "poise",   timing: "Once per battle",  rules: "Increase Ranged Attack range by one zone. Use 1 Action for two Ranged Attacks against different targets.", effect: "doubleRanged" },
  { name: "Swift Strider",        slot: 4, favoredQuality: "poise",   timing: "Passive",          rules: "May Move during the same Turn after performing an Attack, ignoring usual restrictions.", effect: "moveAfterAttack" },
  // Gerik (Skadi)
  { name: "Blood-Starved Arrow",  slot: 2, favoredQuality: "poise",   timing: "Once per chapter", rules: "Use 1 Action for a Ranged Attack with Poise increased by 2.", effect: "bloodStarvedArrow" },
  { name: "Archer",               slot: 3, favoredQuality: "poise",   timing: "Passive",          rules: "During First Assault of Ranged Attacks at Medium or Long Range, reroll up to 2 Blanks.", effect: "rerollBlankRanged" },
  { name: "Giant-Blooded",        slot: 4, favoredQuality: "might",   timing: "Passive",          rules: "Increase Vitality by 1, but may not be Armored. Must be Slot 4.", effect: "bonusVitality" },
  // Ragnbjorg (Hel)
  { name: "Wrath and Ruin",       slot: 2, favoredQuality: "wisdom",  timing: "Once per chapter", rules: "At start of Turn, lose 1 Vitality to gain 2 extra Actions. May perform two Attack Actions this Turn.", effect: "extraActions" },
  { name: "Life Finds a Way",     slot: 3, favoredQuality: "wisdom",  timing: "Any time",         rules: "Lose 1 Vitality to reroll a single die during any Trial, Attack, or Defense Check. Can reroll already-rerolled dice.", effect: "rerollAny" },
  { name: "Rune-Wise",            slot: 4, favoredQuality: "wisdom",  timing: "Passive",          rules: "May perform Cast a Galdr Action. Access to Ur, Oss, and Kaun Galdrar.", effect: "unlockSeidr" },
  // Bodil (Sif)
  { name: "Ember Touch",          slot: 2, favoredQuality: "wisdom",  timing: "Passive",          rules: "Create warming light from hands, enough to illuminate a small room or thaw frozen fingers.", effect: "narrative" },
  { name: "Bark of the World Tree", slot: 3, favoredQuality: "might", timing: "Once per battle",  rules: "Ignore a Defense Check result and re-take the roll. If it was a Melee Attack, the attacker loses 1 Vitality.", effect: "retakeDefense" },
  { name: "Guard",                slot: 4, favoredQuality: "might",   timing: "Passive",          rules: "May become the target of an Attack declared against an Allied Character within Touch Range.", effect: "interceptAttack" },
];

export default class ChampionSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: ["storm-of-ravens", "sr-champion-sheet"],
    position: { width: 420, height: 560 },
    window: { resizable: true },
    form: {
      submitOnChange: true,
    },
  };

  static PARTS = {
    sheet: {
      template: "systems/storm-of-ravens/templates/champion-sheet.hbs",
    },
  };

  /** Track which tab is active across re-renders */
  _activeTab = "qualities";

  async _prepareContext(options) {
    const sys = this.actor.system;

    // Gifts — ensure 4 slots
    const gifts = [];
    for (let i = 0; i < 4; i++) {
      gifts.push(sys.gifts[i] ?? {
        name: "", slot: i + 1, rules: "", favoredQuality: "might",
        timing: "", used: false, icon: "fa-solid fa-bolt", effect: "",
      });
    }

    // Weapons — ensure 2 slots
    const weapons = [];
    for (let i = 0; i < 2; i++) {
      weapons.push(sys.weapons[i] ?? {
        name: "", type: "melee", range: "touch", rules: "", icon: "fa-solid fa-sword",
      });
    }

    // Vitality pips (1–10)
    const vitalityPips = [];
    for (let i = 1; i <= 10; i++) {
      vitalityPips.push({
        index: i,
        filled: i <= sys.vitality.value,
        isMax: i === sys.vitality.max,
      });
    }

    // Creed pips — array of booleans per creed
    const creedPips = {};
    for (const [key, creed] of Object.entries(sys.creeds)) {
      creedPips[key] = [];
      for (let i = 0; i < 5; i++) {
        creedPips[key].push(i < creed.value);
      }
    }

    // Slot active states
    const slotActive = sys._slotActive ?? { 1: true, 2: true, 3: true, 4: true };

    return {
      actor: this.actor,
      qualities: sys.qualities,
      vitality: sys.vitality,
      defense: sys.defense,
      armored: sys.armored,
      alignment: sys.alignment,
      gifts,
      creeds: sys.creeds,
      creedPips,
      weapons,
      seidr: sys.seidr,
      runes: sys.runes,
      shock: sys.shock,
      biography: sys.biography,
      vitalityPips,
      slotActive,
      tokenSrc: this.actor.prototypeToken?.texture?.src || "icons/svg/mystery-man.svg",
      ringArt: sys.ringArt ?? true,
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;

    // Double-click anywhere on sheet → close sheet, open ring menu on token
    html.addEventListener("dblclick", (e) => {
      // Don't hijack double-clicks on inputs/textareas/editors
      if (e.target.closest("input, textarea, select, .editor, .sr-armory-overlay, .sr-gift-overlay")) return;
      e.preventDefault();
      const token = canvas.tokens?.placeables.find(t => t.actor?.id === this.actor.id);
      if (!token) return;
      this.close();
      RingMenu.open(token, e);
    });

    // Restore active tab
    this._activateTab(html, this._activeTab);

    // Tab click handlers
    html.querySelectorAll(".sr-tab").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const tab = btn.dataset.tab;
        this._activeTab = tab;
        this._activateTab(html, tab);
      });
    });

    // Vitality pip: left-click = set current, right-click = set max
    html.querySelectorAll(".sr-vitality-pip").forEach(pip => {
      pip.addEventListener("click", (e) => {
        e.preventDefault();
        const val = Number(pip.dataset.pip);
        const current = this.actor.system.vitality.value;
        const newVal = (val === current) ? val - 1 : val;
        this.actor.update({ "system.vitality.value": Math.max(0, newVal) });
      });
      pip.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        const val = Number(pip.dataset.pip);
        const currentMax = this.actor.system.vitality.max;
        const newMax = (val === currentMax) ? val - 1 : val;
        const updates = { "system.vitality.max": Math.max(1, newMax) };
        // Clamp current value to new max
        if (this.actor.system.vitality.value > newMax) {
          updates["system.vitality.value"] = newMax;
        }
        this.actor.update(updates);
      });
    });

    // Art picker buttons
    html.querySelectorAll(".sr-art-pick").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = btn.dataset.target;
        const current = target === "img" ? this.actor.img : this.actor.prototypeToken?.texture?.src;
        new FilePicker({
          type: "image",
          current,
          callback: (path) => this.actor.update({ [target]: path }),
        }).browse();
      });
    });

    // ARMS button — open armory picker
    html.querySelector(".sr-arms-btn")?.addEventListener("click", (e) => {
      e.preventDefault();
      this._openArmory(html);
    });

    // GIFTS button — open gift picker
    html.querySelector(".sr-gifts-btn")?.addEventListener("click", (e) => {
      e.preventDefault();
      this._openGiftPicker(html);
    });

    // Gift "Used" toggle — bypass form submission to avoid validation errors
    html.querySelectorAll(".sr-gift-used-toggle").forEach(cb => {
      cb.addEventListener("change", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(cb.dataset.giftIndex);
        const gifts = foundry.utils.deepClone(this.actor.system.gifts);
        if (gifts[idx]) {
          gifts[idx].used = cb.checked;
          this.actor.update({ "system.gifts": gifts });
        }
      });
    });

    // Creed pip click — toggle pip value
    html.querySelectorAll(".sr-creed-pips").forEach(container => {
      container.querySelectorAll(".sr-creed-pip").forEach((pip, idx) => {
        pip.addEventListener("click", (e) => {
          e.preventDefault();
          const creed = container.dataset.creed;
          const current = this.actor.system.creeds[creed].value;
          const newVal = (idx + 1 === current) ? idx : idx + 1;
          this.actor.update({ [`system.creeds.${creed}.value`]: newVal });
        });
      });
    });
  }

  _openArmory(html) {
    // Remove existing overlay if any
    html.querySelector(".sr-armory-overlay")?.remove();

    const selected = new Set();
    const currentWeapons = this.actor.system.weapons ?? [];

    // Pre-select currently equipped weapons
    currentWeapons.forEach(w => {
      if (w.name) {
        const idx = ARMORY.findIndex(a => a.name === w.name);
        if (idx >= 0) selected.add(idx);
      }
    });

    const overlay = document.createElement("div");
    overlay.classList.add("sr-armory-overlay");

    const title = document.createElement("div");
    title.classList.add("sr-armory-title");
    title.textContent = "· Armory ·";
    overlay.appendChild(title);

    const list = document.createElement("div");
    list.classList.add("sr-armory-list");

    ARMORY.forEach((weapon, i) => {
      const row = document.createElement("div");
      row.classList.add("sr-armory-row");
      if (selected.has(i)) row.classList.add("selected");
      row.dataset.index = i;

      const icon = weapon.type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-sword";
      row.innerHTML = `
        <i class="${icon} sr-armory-icon"></i>
        <div class="sr-armory-info">
          <span class="sr-armory-name">${weapon.name}</span>
          <span class="sr-armory-meta">${weapon.type} · ${weapon.range}</span>
          ${weapon.rules ? `<span class="sr-armory-rules">${weapon.rules}</span>` : ""}
        </div>
        <div class="sr-armory-check">${selected.has(i) ? "✓" : ""}</div>
      `;

      row.addEventListener("click", () => {
        if (selected.has(i)) {
          selected.delete(i);
          row.classList.remove("selected");
          row.querySelector(".sr-armory-check").textContent = "";
        } else if (selected.size < 2) {
          selected.add(i);
          row.classList.add("selected");
          row.querySelector(".sr-armory-check").textContent = "✓";
        }
        armBtn.disabled = selected.size === 0;
        countLabel.textContent = `${selected.size} / 2`;
      });

      list.appendChild(row);
    });
    overlay.appendChild(list);

    const footer = document.createElement("div");
    footer.classList.add("sr-armory-footer");

    const countLabel = document.createElement("span");
    countLabel.classList.add("sr-armory-count");
    countLabel.textContent = `${selected.size} / 2`;
    footer.appendChild(countLabel);

    const armBtn = document.createElement("button");
    armBtn.type = "button";
    armBtn.classList.add("sr-armory-confirm");
    armBtn.textContent = "ARM";
    armBtn.disabled = selected.size === 0;
    armBtn.addEventListener("click", () => {
      const picks = [...selected].map(i => ({
        name: ARMORY[i].name,
        type: ARMORY[i].type,
        range: ARMORY[i].range,
        rules: ARMORY[i].rules,
        icon: ARMORY[i].type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-sword",
        effect: ARMORY[i].effect || "",
      }));
      // Pad to 2 slots
      while (picks.length < 2) {
        picks.push({ name: "", type: "melee", range: "touch", rules: "", icon: "fa-solid fa-sword", effect: "" });
      }
      this.actor.update({ "system.weapons": picks });
      overlay.remove();
    });
    footer.appendChild(armBtn);

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.classList.add("sr-armory-cancel");
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => overlay.remove());
    footer.appendChild(cancelBtn);

    overlay.appendChild(footer);

    // Insert overlay into the gear tab page
    const gearTab = html.querySelector('[data-tab="gear"]');
    gearTab.appendChild(overlay);
  }

  _openGiftPicker(html) {
    html.querySelector(".sr-gift-overlay")?.remove();

    const selected = new Set();
    const currentGifts = this.actor.system.gifts ?? [];

    // Pre-select currently equipped gifts
    currentGifts.forEach(g => {
      if (g.name) {
        const idx = GIFT_CATALOG.findIndex(c => c.name === g.name);
        if (idx >= 0) selected.add(idx);
      }
    });

    const overlay = document.createElement("div");
    overlay.classList.add("sr-gift-overlay");

    const title = document.createElement("div");
    title.classList.add("sr-armory-title");
    title.textContent = "· Gift Catalog ·";
    overlay.appendChild(title);

    const list = document.createElement("div");
    list.classList.add("sr-armory-list");

    GIFT_CATALOG.forEach((gift, i) => {
      const row = document.createElement("div");
      row.classList.add("sr-armory-row");
      if (selected.has(i)) row.classList.add("selected");
      row.dataset.index = i;

      row.innerHTML = `
        <div class="sr-gift-pick-slot">S${gift.slot}</div>
        <div class="sr-armory-info">
          <span class="sr-armory-name">${gift.name}</span>
          <span class="sr-armory-meta">${gift.favoredQuality} · ${gift.timing}</span>
          <span class="sr-armory-rules">${gift.rules}</span>
        </div>
        <div class="sr-armory-check">${selected.has(i) ? "✓" : ""}</div>
      `;

      row.addEventListener("click", () => {
        if (selected.has(i)) {
          selected.delete(i);
          row.classList.remove("selected");
          row.querySelector(".sr-armory-check").textContent = "";
        } else if (selected.size < 4) {
          selected.add(i);
          row.classList.add("selected");
          row.querySelector(".sr-armory-check").textContent = "✓";
        }
        equipBtn.disabled = selected.size === 0;
        countLabel.textContent = `${selected.size} / 4`;
      });

      list.appendChild(row);
    });
    overlay.appendChild(list);

    const footer = document.createElement("div");
    footer.classList.add("sr-armory-footer");

    const countLabel = document.createElement("span");
    countLabel.classList.add("sr-armory-count");
    countLabel.textContent = `${selected.size} / 4`;
    footer.appendChild(countLabel);

    const equipBtn = document.createElement("button");
    equipBtn.type = "button";
    equipBtn.classList.add("sr-armory-confirm");
    equipBtn.textContent = "EQUIP";
    equipBtn.disabled = selected.size === 0;
    equipBtn.addEventListener("click", () => {
      const picks = [...selected].map(i => {
        const g = GIFT_CATALOG[i];
        return {
          name: g.name,
          slot: g.slot,
          rules: g.rules,
          favoredQuality: g.favoredQuality,
          timing: g.timing,
          used: false,
          icon: "fa-solid fa-hand-sparkles",
          effect: g.effect ?? "",
        };
      });
      // Sort by slot number
      picks.sort((a, b) => a.slot - b.slot);
      // Build 4 slots — slot 1 empty, then fill from picks
      const gifts = [];
      for (let s = 1; s <= 4; s++) {
        const match = picks.find(p => p.slot === s);
        gifts.push(match ?? {
          name: "", slot: s, rules: "", favoredQuality: "might",
          timing: "", used: false, icon: "fa-solid fa-bolt", effect: "",
        });
      }
      this.actor.update({ "system.gifts": gifts });
      overlay.remove();
    });
    footer.appendChild(equipBtn);

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.classList.add("sr-armory-cancel");
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => overlay.remove());
    footer.appendChild(cancelBtn);

    overlay.appendChild(footer);

    const giftsTab = html.querySelector('[data-tab="gifts"]');
    giftsTab.appendChild(overlay);
  }

  _activateTab(html, tabName) {
    html.querySelectorAll(".sr-tab-page").forEach(p => p.hidden = p.dataset.tab !== tabName);
    html.querySelectorAll(".sr-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  }
}
