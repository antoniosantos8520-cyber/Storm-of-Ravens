/**
 * Ring Menu — Secret of Mana-style radial menu on token double-click.
 *
 * Opens as an HTML overlay on the canvas, positioned at the token's
 * screen coordinates. Handles open/close, category navigation,
 * and sub-ring display.
 */

import SmartMouse from "../smart-mouse.mjs";

/** Seal images per creed — falls back to default */
const SEAL_PATH = "systems/storm-of-ravens/assets/seals";
const CREED_SEALS = {
  honor: `${SEAL_PATH}/honor.png`,
  glory: `${SEAL_PATH}/glory.png`,
  charity: `${SEAL_PATH}/charity.png`,
  sagacity: `${SEAL_PATH}/sagacity.png`,
  craft: `${SEAL_PATH}/craft.png`,
  wrath: `${SEAL_PATH}/wrath.png`,
  fate: `${SEAL_PATH}/fate.png`,
};
const DEFAULT_SEAL = `${SEAL_PATH}/default.png`;

/** Category definitions for Ring 1 */
const CATEGORIES = [
  { id: "attack",    label: "Attack",    icon: "fa-solid fa-axe-battle",    color: "var(--sr-attack)",    glow: "var(--sr-attack-glow)",    info: { title: "Attack", lines: ["Melee & Ranged weapons"] } },
  { id: "qualities", label: "Qualities", icon: "fa-solid fa-fist-raised",   color: "var(--sr-qualities)", glow: "var(--sr-qualities-glow)", info: { title: "Qualities", lines: ["Might · Poise · Wisdom · Cunning"] } },
  { id: "gifts",     label: "Gifts",     icon: "fa-solid fa-hand-sparkles", color: "var(--sr-gifts)",     glow: "var(--sr-gifts-glow)",     info: { title: "Gifts", lines: ["Divine abilities"] } },
  { id: "creeds",    label: "Creeds",    icon: "fa-solid fa-balance-scale", color: "var(--sr-creeds)",    glow: "var(--sr-creeds-glow)",    info: { title: "Creeds", lines: ["Evoke for reroll bonuses"] } },
  { id: "runes",     label: "Items",     icon: "fa-solid fa-gem",           color: "var(--sr-gear)",      glow: "var(--sr-gear-glow)",      info: { title: "Items", lines: ["Armor & Runes"] } },
  { id: "seidr",     label: "Seidr",     icon: "fa-solid fa-fire-alt",      color: "var(--sr-seidr)",     glow: "var(--sr-seidr-glow)",     info: { title: "Seidr", lines: ["Rune magic"] } },
];

/** Sub-ring items for each category (pulled from actor data) */
function getSubItems(actor, categoryId) {
  const sys = actor.system;
  switch (categoryId) {
    case "attack":
      return (sys.weapons ?? []).filter(w => w.name).map((w, i) => {
        const wType = w.type || "melee";
        const quality = wType === "ranged" ? "poise" : "might";
        const dicePool = wType === "both"
          ? `${sys.qualities?.might?.value ?? 5}/${sys.qualities?.poise?.value ?? 5}`
          : `${sys.qualities?.[quality]?.value ?? 5}`;
        return {
          id: `weapon-${i}`,
          label: w.name || "Unarmed",
          icon: wType === "ranged" ? "fa-solid fa-bow-arrow" : wType === "both" ? "fa-solid fa-axe-battle" : "fa-solid fa-sword",
          weaponType: wType,
          range: w.range || "Touch",
          rules: w.rules || "",
          weaponEffect: w.effect || "",
          info: { title: w.name, lines: [`${dicePool}d6 · ${wType === "both" ? "melee/ranged" : wType} · ${w.range}`, w.rules].filter(Boolean) },
        };
      });
    case "qualities": {
      const atDeathsDoor = sys.shock?.atDeathsDoor ?? false;
      const quals = ["might", "poise", "wisdom", "cunning"].map(q => ({
        id: q, label: q.charAt(0).toUpperCase() + q.slice(1),
        icon: q === "might" ? "fa-solid fa-dumbbell" : q === "poise" ? "fa-solid fa-running" : q === "wisdom" ? "fa-solid fa-book" : "fa-solid fa-mask",
        value: sys.qualities?.[q]?.value ?? 5,
        info: { title: q.charAt(0).toUpperCase() + q.slice(1), lines: [`${sys.qualities?.[q]?.value ?? 5}d6 Trial`] },
        shockTrial: atDeathsDoor && !sys.shock[q],
        shockPassed: atDeathsDoor && sys.shock[q],
      }));
      const defVal = sys.defense?.value ?? 0;
      quals.push({
        id: "defense", label: "Defense",
        icon: "fa-solid fa-shield",
        value: defVal,
        info: { title: "Defense", lines: [`${defVal}d6 · ${sys.armored ? "Armored (+2)" : "Unarmored"}`] },
      });
      return quals;
    }
    case "gifts":
      return (sys.gifts ?? []).filter(g => g.name).map((g, i) => ({
        id: `gift-${i}`, label: g.name,
        icon: "fa-solid fa-hand-sparkles",
        slot: g.slot ?? i + 1,
        disabled: actor._slotActive ? !actor._slotActive[g.slot] : false,
        used: g.used,
        info: { title: g.name, lines: [`Slot ${g.slot} · ${g.timing}`, g.rules].filter(Boolean) },
      }));
    case "creeds": {
      const creedIcons = {
        honor: "systems/storm-of-ravens/assets/creeds/honor_icon.png",
        glory: "systems/storm-of-ravens/assets/creeds/glory_icon.png",
        charity: "systems/storm-of-ravens/assets/creeds/charity_icon.png",
        sagacity: "systems/storm-of-ravens/assets/creeds/sagacity_icon.png",
        craft: "systems/storm-of-ravens/assets/creeds/craft_icon.png",
        wrath: "systems/storm-of-ravens/assets/creeds/wrath_icon.png",
        fate: "systems/storm-of-ravens/assets/creeds/fate_icon.png",
      };
      return Object.entries(sys.creeds ?? {}).map(([key, creed]) => {
        const name = key.charAt(0).toUpperCase() + key.slice(1);
        const title = creed.evoked ? `<span style="text-decoration: line-through;">${name}</span>` : name;
        return {
          id: key, label: name,
          icon: creedIcons[key] ? null : "fa-solid fa-diamond",
          img: creedIcons[key] || null,
          value: creed.value, evoked: creed.evoked,
          info: { title, lines: [] },
        };
      });
    }
    case "runes": {
      const runeCount = sys.runes?.count ?? 0;
      const items = [];
      items.push({
        id: "armor", label: sys.armored ? "Armored" : "Unarmored",
        icon: sys.armored ? "fa-solid fa-shield" : "fa-solid fa-shield-halved",
        toggle: true, active: sys.armored,
        info: { title: sys.armored ? "Armored" : "Unarmored", lines: [sys.armored ? "+2 Defense dice" : "No armor bonus"] },
      });
      items.push({
        id: "runic-fury", label: "Runic Fury",
        icon: "fa-solid fa-burst",
        disabled: runeCount < 1,
        info: { title: "Runic Fury", lines: ["Roll 10 dice on an Attack", `${runeCount} rune${runeCount !== 1 ? "s" : ""} left`] },
      });
      items.push({
        id: "recover", label: "Recover",
        icon: "fa-solid fa-heart-pulse",
        disabled: runeCount < 1,
        info: { title: "Recover", lines: ["Restore all Vitality", `${runeCount} rune${runeCount !== 1 ? "s" : ""} left`] },
      });
      items.push({
        id: "offering", label: "Offering",
        icon: "fa-solid fa-hand-holding-heart",
        disabled: runeCount < 1,
        info: { title: "Make an Offering", lines: ["Break rune for a divinity", "GM awards narrative reward", `${runeCount} rune${runeCount !== 1 ? "s" : ""} left`] },
      });
      return items;
    }
    case "seidr":
      if (!sys.seidr?.runeWise) return [{ id: "none", label: "Not Rune-Wise", icon: "fa-solid fa-lock", disabled: true, info: { title: "Seidr Locked", lines: ["Requires Rune-Wise gift"] } }];
      return ["ur", "oss", "kaun"].map(g => ({
        id: g, label: g.charAt(0).toUpperCase() + g.slice(1),
        icon: g === "ur" ? "fa-solid fa-burst" : g === "oss" ? "fa-solid fa-water" : "fa-solid fa-heart-pulse",
        used: sys.seidr.galdrar?.[g]?.used,
        info: { title: g.charAt(0).toUpperCase() + g.slice(1), lines: [sys.seidr.galdrar?.[g]?.used ? "Used this chapter" : "Ready to cast"] },
      }));
    default:
      return [];
  }
}

export default class RingMenu {
  /** @type {RingMenu|null} Singleton — only one ring open at a time */
  static _instance = null;

  /**
   * @param {Token} token — the Foundry Token placeable
   */
  constructor(token) {
    this.token = token;
    this.actor = token.actor;
    this.element = null;
    this.state = "main"; // "main" | "sub"
    this.activeCategory = null;

    // Bound handlers for cleanup
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onClickOutside = this._handleClickOutside.bind(this);
    this._onCanvasPan = this._updatePosition.bind(this);
    this._onActorUpdate = this._handleActorUpdate.bind(this);
  }

  /* ---------------------------------------- */
  /*  Static API                              */
  /* ---------------------------------------- */

  /**
   * Open a ring menu on a token. Closes any existing one first.
   */
  static open(token, event) {
    if (this._instance) this._instance.close();
    const menu = new RingMenu(token);
    this._instance = menu;
    // Use the click position as the menu center.
    // PIXI FederatedEvent wraps the native DOM event.
    const native = event?.nativeEvent ?? event?.data?.originalEvent ?? event;
    menu._screenX = native?.clientX ?? event?.client?.x;
    menu._screenY = native?.clientY ?? event?.client?.y;
    menu._render();
    return menu;
  }

  /**
   * Close the current ring menu if any.
   */
  static close() {
    if (this._instance) {
      this._instance.close();
      this._instance = null;
    }
  }

  /* ---------------------------------------- */
  /*  Rendering                               */
  /* ---------------------------------------- */

  _render() {
    // Create container
    this.element = document.createElement("div");
    this.element.classList.add("sr-ring-menu");
    this.element.dataset.tokenId = this.token.id;

    // Build Ring 1 (main categories)
    this._renderMain();

    // Add directly to body — position:fixed requires no ancestor with
    // a CSS transform, which Foundry's UI containers may have.
    document.body.appendChild(this.element);

    // Position on token
    this._updatePosition();

    // Fade the token — uses the ringMenuOpen flag so Foundry's
    // _refreshVisibility can't undo it on hover/move
    this.token.ringMenuOpen = true;
    if (this.token.mesh) this.token.mesh.alpha = 0.15;

    // Force the browser to compute initial scale(0) layout,
    // then add "open" so the CSS transition actually fires.
    this.element.offsetHeight; // reflow
    this.element.classList.add("open");

    // Event listeners — delay pointerdown so the opening right-click
    // doesn't immediately trigger the outside-click close handler.
    document.addEventListener("keydown", this._onKeyDown);
    setTimeout(() => document.addEventListener("pointerdown", this._onClickOutside), 50);
    canvas.stage?.on("moved", this._onCanvasPan);

    // Also reposition on canvas pan/zoom
    Hooks.on("canvasPan", this._onCanvasPan);

    // Re-render when actor data changes (sheet edits update ring badges)
    Hooks.on("updateActor", this._onActorUpdate);
  }

  _renderMain() {
    this._hideCenterInfo();
    this.state = "main";
    this.activeCategory = null;
    this.element.innerHTML = "";

    // Backdrop with seal + portrait layers
    this._renderBackdrop();

    // Vitality center display
    this._renderCenter();

    // Category icons
    const count = CATEGORIES.length;
    CATEGORIES.forEach((cat, i) => {
      const angle = (i / count) * 360 - 90; // Start from top (-90°)
      const item = this._createRingItem(cat, angle, "main");
      item.dataset.category = cat.id;
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this._diceTray || this._rolling) return;
        this._openSubRing(cat.id);
      });
      this.element.appendChild(item);
    });
  }

  _renderSubRing(categoryId) {
    this._hideCenterInfo();
    this.state = "sub";
    this.activeCategory = categoryId;
    this.element.innerHTML = "";

    // Backdrop with seal + portrait layers
    this._renderBackdrop();

    // Vitality center
    this._renderCenter();

    // Get sub-items from actor data
    const items = getSubItems(this.actor, categoryId);
    const cat = CATEGORIES.find(c => c.id === categoryId);

    // Back button — fixed position, 6th row bottom center (consistent across all sub-menus)
    const back = this._createRingItemAt(
      { id: "back", label: "Back", icon: "fa-solid fa-chevron-left", color: "var(--sr-leather-light)" },
      0, 130, "sub"
    );
    back.addEventListener("click", (e) => {
      e.stopPropagation();
      this._renderMain();
      this.element.offsetHeight;
      this.element.classList.add("open");
    });
    this.element.appendChild(back);

    if (items.length === 0) return;

    // Grid-based positions for known layouts
    const gridPositions = this._getGridPositions(categoryId, items.length);

    items.forEach((item, i) => {
      let ringItem;
      if (gridPositions) {
        // Use fixed grid position
        ringItem = this._createRingItemAt(
          { ...item, color: cat.color, glow: cat.glow },
          gridPositions[i].x, gridPositions[i].y, "sub"
        );
      } else {
        // Fallback to arc layout
        const arcStart = -90;
        const arcSpan = 300;
        const angle = arcStart + (i / Math.max(items.length - 1, 1)) * arcSpan;
        ringItem = this._createRingItem(
          { ...item, color: cat.color, glow: cat.glow },
          items.length === 1 ? -90 : angle, "sub"
        );
      }
      ringItem.dataset.category = categoryId;
      ringItem.dataset.itemId = item.id;

      if (item.disabled && !RingMenu._wrathActive) ringItem.classList.add("disabled");
      if (item.disabled && RingMenu._wrathActive) ringItem.classList.add("sr-wrath-glow");
      if (item.used) ringItem.classList.add("used");

      // Shock Trial skull overlay — full-size skull over the icon
      if (item.shockTrial) {
        ringItem.classList.add("sr-shock-trial");
        const skull = document.createElement("span");
        skull.classList.add("sr-shock-skull");
        skull.innerHTML = `<i class="fa-solid fa-skull"></i>`;
        ringItem.querySelector(".sr-ring-icon").appendChild(skull);
      }
      if (item.shockPassed) {
        ringItem.classList.add("sr-shock-passed");
      }

      // Value badge (for qualities — not creeds)
      if (item.value !== undefined && categoryId !== "creeds") {
        const badge = document.createElement("span");
        badge.classList.add("sr-ring-badge");
        badge.textContent = item.value;
        ringItem.querySelector(".sr-ring-icon").appendChild(badge);
      }

      // Creed hover pips — 5 small diamonds in a circle, shown on hover
      if (categoryId === "creeds" && item.value !== undefined) {
        const pipContainer = document.createElement("div");
        pipContainer.classList.add("sr-creed-hover-pips");
        for (let p = 1; p <= 5; p++) {
          const angle = ((p - 1) / 5) * 360 - 90;
          const rad = (angle * Math.PI) / 180;
          const r = 30;
          const px = Math.cos(rad) * r;
          const py = Math.sin(rad) * r;
          const pip = document.createElement("span");
          pip.classList.add("sr-creed-hover-pip");
          if (p <= item.value) pip.classList.add("filled");
          pip.style.left = `calc(50% + ${px}px)`;
          pip.style.top = `calc(50% + ${py}px)`;
          pipContainer.appendChild(pip);
        }
        ringItem.querySelector(".sr-ring-icon").appendChild(pipContainer);
      }

      ringItem.addEventListener("click", (e) => {
        if (this._diceTray || this._rolling) return;
        e.stopPropagation();
        this._handleItemClick(categoryId, item);
      });

      this.element.appendChild(ringItem);
    });

    // Attack sub-ring: crossed swords to open armory
    if (categoryId === "attack") {
      const G = RingMenu.GRID;
      const armoryBtn = this._createRingItemAt(
        { id: "armory", label: "Change Weapons", icon: "fa-solid fa-swords", color: cat.color, glow: cat.glow,
          info: { title: "Armory", lines: ["Change equipped weapons"] } },
        G(3, 5).x, G(3, 5).y, "sub"
      );
      armoryBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._openRingArmory();
      });
      this.element.appendChild(armoryBtn);
    }

    // Gifts sub-ring: sparkles icon to open gift picker
    if (categoryId === "gifts") {
      const G = RingMenu.GRID;
      const giftBtn = this._createRingItemAt(
        { id: "gift-picker", label: "Change Gifts", icon: "fa-solid fa-sparkles", color: cat.color, glow: cat.glow,
          info: { title: "Gift Catalog", lines: ["Change equipped gifts"] } },
        G(3, 5).x, G(3, 5).y, "sub"
      );
      giftBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._openRingGiftPicker();
      });
      this.element.appendChild(giftBtn);
    }
  }

  _renderCenter() {
    const center = document.createElement("div");
    center.classList.add("sr-ring-center");

    // Check if combat is active and this champion hasn't rolled initiative
    const combat = game.combat;
    const needsInitiative = RingMenu._combatActive && combat
      && this.actor.type === "champion"
      && !combat.combatants.find(c => c.actorId === this.actor.id && c.initiative != null);

    if (needsInitiative) {
      center.classList.add("sr-fight-mode");
      center.innerHTML = `<span class="sr-fight-text">FIGHT!</span>`;
      center.style.cursor = "pointer";
      center.style.pointerEvents = "auto";
      center.addEventListener("click", async (e) => {
        e.stopPropagation();
        await this._rollInitiative();
      });
    } else {
      const v = this.actor.system.vitality;
      const pct = v.max > 0 ? v.value / v.max : 0;
      let colorClass = "full";
      if (pct <= 0) colorClass = "dead";
      else if (pct <= 0.25) colorClass = "low";
      else if (pct < 1) colorClass = "mid";

      center.innerHTML = `
        <svg class="sr-vitality-arc" viewBox="0 0 100 100">
          <circle class="sr-vitality-arc-bg" cx="50" cy="50" r="42" />
          <circle class="sr-vitality-arc-fill ${colorClass}" cx="50" cy="50" r="42"
            stroke-dasharray="${pct * 264} 264"
            transform="rotate(-90 50 50)" />
        </svg>
        <span class="sr-vitality-number ${colorClass}">${v.value}</span>
      `;
    }

    this.element.appendChild(center);
  }

  /**
   * Roll initiative for this champion using Poise and add to combat tracker.
   */
  async _rollInitiative() {
    const combat = game.combat;
    if (!combat) return;

    // Add combatant if not already in the tracker
    let combatant = combat.combatants.find(c => c.actorId === this.actor.id);
    if (!combatant) {
      const token = this.token;
      await combat.createEmbeddedDocuments("Combatant", [{
        actorId: this.actor.id,
        tokenId: token.id,
        sceneId: canvas.scene.id,
      }]);
      combatant = combat.combatants.find(c => c.actorId === this.actor.id);
    }

    // Roll initiative
    if (combatant && combatant.initiative == null) {
      await combat.rollInitiative(combatant.id);
    }

    // Re-render center to swap back to vitality
    if (this.state === "sub" && this.activeCategory) {
      this._renderSubRing(this.activeCategory);
    } else {
      this._renderMain();
    }
    this.element.offsetHeight;
    this.element.classList.add("open");
  }

  /**
   * Build the backdrop with seal (bottom) + portrait (top) layers.
   */
  _renderBackdrop() {
    const backdrop = document.createElement("div");
    backdrop.classList.add("sr-ring-backdrop");

    const showArt = this.actor.system.ringArt ?? true;

    if (showArt) {
      // Bottom layer — creed seal
      const creeds = this.actor.system.creeds ?? {};
      const highestCreed = Object.entries(creeds)
        .filter(([, c]) => c.value > 0)
        .sort((a, b) => b[1].value - a[1].value)[0];
      const sealSrc = highestCreed ? (CREED_SEALS[highestCreed[0]] ?? DEFAULT_SEAL) : DEFAULT_SEAL;
      backdrop.innerHTML += `<img class="sr-ring-seal" src="${sealSrc}" alt="" onerror="this.src='${DEFAULT_SEAL}'">`;

      // Top layer — actor portrait
      const portraitSrc = this.actor.img;
      if (portraitSrc && !portraitSrc.includes("mystery-man")) {
        backdrop.innerHTML += `<img class="sr-ring-portrait" src="${portraitSrc}" alt="">`;
      }
    }

    this.element.appendChild(backdrop);
  }

  /**
   * Create a single ring item (icon + label) at a given angle.
   */
  _createRingItem(data, angleDeg, ring) {
    const radius = ring === "main" ? 90 : 110;
    const rad = (angleDeg * Math.PI) / 180;
    const x = Math.cos(rad) * radius;
    const y = Math.sin(rad) * radius;

    const wrapper = document.createElement("div");
    wrapper.classList.add("sr-ring-item");
    wrapper.style.setProperty("--x", `${x}px`);
    wrapper.style.setProperty("--y", `${y}px`);

    const icon = document.createElement("div");
    icon.classList.add("sr-ring-icon");
    if (ring === "sub") icon.classList.add("sub");
    if (data.img) {
      icon.innerHTML = `<img class="sr-ring-icon-img" src="${data.img}" alt="${data.label}">`;
    } else {
      icon.innerHTML = `<i class="${data.icon}"></i>`;
    }
    wrapper.appendChild(icon);

    // Hover → show info in center panel
    icon.addEventListener("mouseenter", () => {
      if (data.info) this._showCenterInfo(data.info);
    });
    icon.addEventListener("mouseleave", () => {
      this._hideCenterInfo();
    });

    return wrapper;
  }

  /**
   * Create a ring item at a fixed x/y offset (grid-based layout).
   */
  _createRingItemAt(data, x, y, ring) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("sr-ring-item");
    wrapper.style.setProperty("--x", `${x}px`);
    wrapper.style.setProperty("--y", `${y}px`);

    const icon = document.createElement("div");
    icon.classList.add("sr-ring-icon");
    if (ring === "sub") icon.classList.add("sub");
    if (data.img) {
      icon.innerHTML = `<img class="sr-ring-icon-img" src="${data.img}" alt="${data.label}">`;
    } else {
      icon.innerHTML = `<i class="${data.icon}"></i>`;
    }
    wrapper.appendChild(icon);

    // Hover → show info in center panel
    icon.addEventListener("mouseenter", () => {
      if (data.info) this._showCenterInfo(data.info);
    });
    icon.addEventListener("mouseleave", () => {
      this._hideCenterInfo();
    });

    return wrapper;
  }

  /**
   * 5-column × 6-row grid shared by all sub-ring layouts.
   * Row 6 is reserved for the back button (handled separately).
   * Returns {x, y} offset for a given col (1–5) and row (1–5).
   */
  static GRID = (() => {
    const colX = { 1: -90, 2: -45, 3: 0, 4: 45, 5: 90 };
    const rowY = { 1: -100, 2: -55, 3: -10, 4: 35, 5: 80 };
    return (col, row) => ({ x: colX[col], y: rowY[row] });
  })();

  /**
   * Fixed grid positions for specific sub-ring layouts.
   * Returns array of {x, y} offsets or null to use default arc.
   */
  _getGridPositions(categoryId, count) {
    const G = RingMenu.GRID;
    if (categoryId === "qualities") {
      return [
        G(1, 2),  // Might — row 2 col 1
        G(2, 1),  // Poise — row 1 col 2
        G(4, 1),  // Wisdom — row 1 col 4
        G(5, 2),  // Cunning — row 2 col 5
        { x: 0, y: 57 },  // Defense — row 4.5 col 3
      ];
    }
    if (categoryId === "attack") {
      return [
        G(2, 2),  // Weapon 1 — row 2 col 2
        G(4, 2),  // Weapon 2 — row 2 col 4
      ].slice(0, count);
    }
    if (categoryId === "gifts") {
      const layouts = {
        1: [G(3, 1)],
        2: [G(2, 1), G(4, 1)],
        3: [G(1, 2), G(3, 1), G(5, 2)],
        4: [G(1, 2), G(2, 1), G(4, 1), G(5, 2)],
      };
      return (layouts[count] || layouts[4]).slice(0, count);
    }
    if (categoryId === "seidr") {
      if (count === 1) return [G(3, 1)]; // Locked
      return [
        G(1, 2),  // Ur
        G(3, 1),  // Oss
        G(5, 2),  // Kaun
      ].slice(0, count);
    }
    if (categoryId === "runes") {
      return [
        { x: 0, y: 57 },  // Armor — bottom center (between row 4–5)
        G(1, 2),  // Runic Fury — left
        G(5, 2),  // Recover — right
        G(3, 1),  // Offering — top center
      ].slice(0, count);
    }
    return null;
  }

  /* ---------------------------------------- */
  /*  Positioning                             */
  /* ---------------------------------------- */

  _updatePosition() {
    if (!this.element) return;
    if (this._screenX == null || this._screenY == null) return;

    this.element.style.left = `${this._screenX}px`;
    this.element.style.top = `${this._screenY}px`;
  }

  /* ---------------------------------------- */
  /*  Tooltips                                */
  /* ---------------------------------------- */

  /**
   * Show item info in the ring center panel (replaces vitality arc on hover).
   */
  _showCenterInfo(info) {
    const center = this.element?.querySelector(".sr-ring-center");
    if (!center) return;
    // Store original content for restore
    if (!this._centerBackup) {
      this._centerBackup = center.innerHTML;
      this._centerClasses = center.className;
    }
    center.className = "sr-ring-center sr-center-info";
    center.innerHTML = `
      <div class="sr-center-info-title">${info.title}</div>
      ${info.lines.map(l => `<div class="sr-center-info-line">${l}</div>`).join("")}
    `;
  }

  /**
   * Restore the default center content (vitality arc / FIGHT!).
   */
  _hideCenterInfo() {
    const center = this.element?.querySelector(".sr-ring-center");
    if (!center || !this._centerBackup) return;
    center.innerHTML = this._centerBackup;
    center.className = this._centerClasses;
    this._centerBackup = null;
    this._centerClasses = null;
  }

  /* ---------------------------------------- */
  /*  Navigation                              */
  /* ---------------------------------------- */

  _openSubRing(categoryId) {
    this.element.classList.remove("open");
    // Brief delay for transition out, then render sub-ring
    setTimeout(() => {
      this._renderSubRing(categoryId);
      this.element.offsetHeight;
      this.element.classList.add("open");
    }, 150);
  }

  /**
   * Show the dice tray, animate the roll, then allow spend/boost interaction.
   * Click a die to select it as spender, click another to boost it +1.
   * Returns a Promise that resolves with { action, successes } when done.
   * @param {object} [opts] - Optional settings
   * @param {object[]} [opts.rerolls] - Available blank-reroll gifts [{giftIndex, name}]
   */
  _openDiceTray(results, label, opts = {}) {
    return new Promise((resolve) => {
      this._closeDiceTray();

      // Dice state: each die tracks current value, spent status
      const dice = results.map((val, i) => ({
        index: i,
        base: val,
        value: val,
        blank: val === 6,
        spent: false,
        spentOn: null,       // index of die this was spent to boost
        boosts: 0,
        boostedBy: [],       // indices of dice that boosted this one
      }));

      let selectedSpender = null;
      let gambled = false;

      // Weapon effect — Skeggox: first spend adds +2 instead of +1
      const weaponEffect = opts.weaponEffect ?? "";
      let skeggoxUsed = false;

      // Gift-based blank rerolls
      const rerolls = (opts.rerolls ?? []).slice(); // mutable copy

      const tray = document.createElement("div");
      tray.classList.add("sr-dice-tray");
      tray.style.left = `${this._screenX}px`;
      tray.style.top = `${this._screenY}px`;
      this._diceTray = tray;

      // Label
      const title = document.createElement("div");
      title.classList.add("sr-dice-tray-label");
      title.textContent = `${label} Trial`;
      tray.appendChild(title);

      // Success counter
      const successDisplay = document.createElement("div");
      successDisplay.classList.add("sr-dice-tray-successes");
      tray.appendChild(successDisplay);

      // Dice row
      const row = document.createElement("div");
      row.classList.add("sr-dice-row");
      const dieEls = [];

      for (let i = 0; i < results.length; i++) {
        const die = document.createElement("span");
        die.classList.add("sr-die", "sr-die-rolling");
        die.textContent = Math.ceil(Math.random() * 6);
        die.style.animationDelay = `${i * 50}ms`;
        die.dataset.index = i;
        row.appendChild(die);
        dieEls.push(die);
      }
      tray.appendChild(row);

      // Hint text
      const hint = document.createElement("div");
      hint.classList.add("sr-dice-tray-hint");
      hint.textContent = "";
      tray.appendChild(hint);

      // Button row (hidden until dice land)
      const btnRow = document.createElement("div");
      btnRow.classList.add("sr-dice-tray-buttons");
      btnRow.hidden = true;

      const sendBtn = document.createElement("button");
      sendBtn.classList.add("sr-dice-btn", "sr-dice-btn-primary");
      sendBtn.textContent = "Send";
      sendBtn.type = "button";
      btnRow.appendChild(sendBtn);

      const gambleBtn = document.createElement("button");
      gambleBtn.classList.add("sr-dice-btn", "sr-dice-btn-gamble");
      gambleBtn.textContent = "Gamble";
      gambleBtn.type = "button";
      gambleBtn.disabled = true;
      btnRow.appendChild(gambleBtn);

      // Creed evoke button — reroll ALL dice, once per chapter
      const creedEvoke = opts.creedEvoke ?? null;
      let evokeBtn = null;
      if (creedEvoke) {
        evokeBtn = document.createElement("button");
        evokeBtn.classList.add("sr-dice-btn", "sr-dice-btn-evoke");
        evokeBtn.textContent = `Evoke ${creedEvoke.label}`;
        evokeBtn.type = "button";
        btnRow.appendChild(evokeBtn);
      }

      const cancelBtn = document.createElement("button");
      cancelBtn.classList.add("sr-dice-btn", "sr-dice-btn-secondary");
      cancelBtn.textContent = "Cancel";
      cancelBtn.type = "button";
      btnRow.appendChild(cancelBtn);

      // Dirty Blow icon — top right corner of dice tray
      const dirtyBlow = opts.dirtyBlow ?? null;
      let dirtyBlowBtn = null;
      if (dirtyBlow) {
        dirtyBlowBtn = document.createElement("button");
        dirtyBlowBtn.type = "button";
        dirtyBlowBtn.classList.add("sr-dirty-blow-btn");
        dirtyBlowBtn.title = `Dirty Blow (+${dirtyBlow.bonusDice} dice from ${dirtyBlow.oppositeName})`;
        dirtyBlowBtn.innerHTML = `<i class="fa-solid fa-hand-fist"></i>`;
        tray.appendChild(dirtyBlowBtn);
      }

      // Life Finds a Way icon — top left corner of dice tray (auto-detect from gifts)
      const actorGifts = this.actor.system.gifts ?? [];
      const lifeIdx = actorGifts.findIndex(g => g.effect === "rerollAny" && g.name);
      const lifeFinds = lifeIdx >= 0 ? { giftIndex: lifeIdx } : null;
      let lifeFindBtn = null;
      let lifeRerollMode = false;
      if (lifeFinds) {
        lifeFindBtn = document.createElement("button");
        lifeFindBtn.type = "button";
        lifeFindBtn.classList.add("sr-life-finds-btn");
        lifeFindBtn.title = `Life Finds a Way — lose 1 Vitality to reroll any die`;
        lifeFindBtn.innerHTML = `<i class="fa-solid fa-heart-pulse"></i>`;
        tray.appendChild(lifeFindBtn);
      }

      // Bark of the World Tree icon — top left, below Life Finds a Way
      const bark = opts.barkOfWorldTree ?? null;
      let barkBtn = null;
      if (bark) {
        barkBtn = document.createElement("button");
        barkBtn.type = "button";
        barkBtn.classList.add("sr-bark-btn");
        barkBtn.title = `Bark of the World Tree — retake this defense roll`;
        barkBtn.innerHTML = `<i class="fa-solid fa-tree"></i>`;
        tray.appendChild(barkBtn);
      }

      // Blood-Starved Arrow icon — top right corner (below Dirty Blow if both)
      const bloodArrow = opts.bloodStarvedArrow ?? null;
      let bloodArrowBtn = null;
      if (bloodArrow) {
        bloodArrowBtn = document.createElement("button");
        bloodArrowBtn.type = "button";
        bloodArrowBtn.classList.add("sr-blood-arrow-btn");
        bloodArrowBtn.title = `Blood-Starved Arrow (+${bloodArrow.bonusDice} bonus Poise dice)`;
        bloodArrowBtn.innerHTML = `<i class="fa-solid fa-bow-arrow"></i>`;
        tray.appendChild(bloodArrowBtn);
      }

      tray.appendChild(btnRow);
      document.body.appendChild(tray);
      tray.offsetHeight;
      tray.classList.add("open");

      // --- Rendering helpers ---

      const updateDisplay = () => {
        const successes = dice.filter(d => !d.blank && !d.spent && d.value >= 7).length;
        const available = dice.filter(d => !d.blank && !d.spent).length;
        if (successes > 0) {
          successDisplay.textContent = `${successes} ${successes === 1 ? "Success" : "Successes"}`;
          successDisplay.className = "sr-dice-tray-successes success";
        } else {
          successDisplay.textContent = "No Successes";
          successDisplay.className = "sr-dice-tray-successes";
        }

        dieEls.forEach((el, i) => {
          const d = dice[i];
          el.className = "sr-die";
          if (d.blank) {
            el.classList.add("blank");
            if (rerolls.length > 0) el.classList.add("sr-die-rerollable");
            el.textContent = "×";
          } else if (d.spent) {
            el.classList.add("spent");
            if (!d._lockedBeforeGamble) el.classList.add("sr-die-undoable");
            if (d._boostAmt === 2) el.classList.add("sr-die-skeggox");
            el.textContent = d.base;
          } else {
            el.textContent = d.value;
            if (d.value >= 7) el.classList.add("sr-die-success");
            if (d.boosts > 0) el.classList.add("boosted");
            if (selectedSpender === i) {
              el.classList.add("sr-die-selected");
              if (weaponEffect === "spendForTwo" && !skeggoxUsed) el.classList.add("sr-die-skeggox-selected");
            }
            if (d.value === 5) el.classList.add("sr-die-five");
          }
        });

        // Enable gamble button only if there are unspent 5s and haven't gambled yet
        if (gambled) {
          gambleBtn.disabled = true;
        } else {
          const fives = dice.filter(d => !d.blank && !d.spent && d.value === 5).length;
          gambleBtn.disabled = fives === 0;
        }
      };

      const handleDieClick = (i) => {
        const d = dice[i];

        // Life Finds a Way — reroll any die (costs 1 vitality)
        if (lifeRerollMode) {
          if (d.spent) return;
          const newVal = Math.ceil(Math.random() * 6);
          d.value = newVal;
          d.base = newVal;
          d.blank = newVal === 6;

          // Deduct 1 vitality
          const currentVit = this.actor.system.vitality.value;
          this.actor.update({ "system.vitality.value": Math.max(0, currentVit - 1) });

          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Life Finds a Way!</div><div class="sr-center-info-line">Lost 1 Vitality to reroll a die</div></div>`,
          });

          // Exit reroll mode
          lifeRerollMode = false;
          lifeFindBtn.classList.remove("active");
          dieEls.forEach(el => el.classList.remove("sr-die-rerollable"));
          hint.textContent = "";
          updateDisplay();
          return;
        }

        // After gamble — spending and undo
        if (gambled) {
          if (d.blank) return;

          // Undo a spent die (only post-gamble stacks, not pre-gamble locked ones)
          if (d.spent && d.spentOn !== null && !d._lockedBeforeGamble) {
            const target = dice[d.spentOn];
            const undoAmt = d._boostAmt || 1;
            target.value -= undoAmt;
            target.boosts -= undoAmt;
            target.boostedBy = target.boostedBy.filter(idx => idx !== i);
            if (undoAmt === 2) skeggoxUsed = false;
            d.spent = false;
            d.spentOn = null;
            d._boostAmt = undefined;
            selectedSpender = null;
            hint.textContent = "Undo applied — spend remaining dice or Send";
            updateDisplay();
            return;
          }

          if (selectedSpender === null) {
            selectedSpender = i;
            const boostAmt = (weaponEffect === "spendForTwo" && !skeggoxUsed) ? 2 : 1;
            hint.textContent = `Spending [${d.value}] — click another die to boost it +${boostAmt}`;
            updateDisplay();
          } else if (selectedSpender === i) {
            selectedSpender = null;
            hint.textContent = "Spend remaining dice or Send to Chat";
            updateDisplay();
          } else {
            const spender = dice[selectedSpender];
            const boostAmt = (weaponEffect === "spendForTwo" && !skeggoxUsed) ? 2 : 1;
            if (boostAmt === 2) skeggoxUsed = true;
            spender.spent = true;
            spender.spentOn = i;
            spender._boostAmt = boostAmt;
            d.value += boostAmt;
            d.boosts += boostAmt;
            d.boostedBy.push(selectedSpender);
            selectedSpender = null;
            hint.textContent = "Spend remaining dice or Send to Chat";
            updateDisplay();
          }
          return;
        }

        // Pre-gamble: allow spending AND undo

        // Clicking a spent die — undo it (put it back)
        if (d.spent && d.spentOn !== null) {
          const target = dice[d.spentOn];
          const undoAmt = d._boostAmt || 1;
          target.value -= undoAmt;
          target.boosts -= undoAmt;
          target.boostedBy = target.boostedBy.filter(idx => idx !== i);
          if (undoAmt === 2) skeggoxUsed = false; // give back the skeggox bonus
          d.spent = false;
          d.spentOn = null;
          d._boostAmt = undefined;
          selectedSpender = null;
          hint.textContent = "Undo applied — click a die to spend or undo another";
          updateDisplay();
          return;
        }

        if (d.blank) {
          // Gift reroll — click a blank to reroll it using a gift charge
          if (rerolls.length > 0) {
            const gift = rerolls.shift();
            const newVal = Math.ceil(Math.random() * 6);
            if (newVal === 6) {
              // Still blank
              d.value = newVal;
            } else {
              d.blank = false;
              d.value = newVal;
              d.base = newVal;
            }
            // Mark gift as used on the actor (skip if already marked by a prior reroll charge)
            const gifts = foundry.utils.deepClone(this.actor.system.gifts);
            if (gifts[gift.giftIndex] && !gifts[gift.giftIndex].used) {
              gifts[gift.giftIndex].used = true;
              this.actor.update({ "system.gifts": gifts });
              // Announce gift usage in chat
              ChatMessage.create({
                speaker: ChatMessage.getSpeaker({ actor: this.actor }),
                content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Used ${gift.name}</div></div>`,
              });
            }
            hint.textContent = `${gift.name} — rerolled! ${rerolls.length > 0 ? "Click another blank to reroll" : ""}`;
            updateDisplay();
          }
          return;
        }

        if (selectedSpender === null) {
          selectedSpender = i;
          const boostAmt = (weaponEffect === "spendForTwo" && !skeggoxUsed) ? 2 : 1;
          hint.textContent = `Spending [${d.value}] — click another die to boost it +${boostAmt}`;
          updateDisplay();
        } else if (selectedSpender === i) {
          selectedSpender = null;
          hint.textContent = "Click a die to spend it, then click another to boost";
          updateDisplay();
        } else {
          // Boost target with selected spender
          const spender = dice[selectedSpender];
          const boostAmt = (weaponEffect === "spendForTwo" && !skeggoxUsed) ? 2 : 1;
          if (boostAmt === 2) skeggoxUsed = true;
          spender.spent = true;
          spender.spentOn = i;
          spender._boostAmt = boostAmt;
          d.value += boostAmt;
          d.boosts += boostAmt;
          d.boostedBy.push(selectedSpender);
          selectedSpender = null;
          hint.textContent = "Click a die to spend, or click a spent die to undo";
          updateDisplay();
        }
      };

      // --- Animation ---

      const shuffleInterval = setInterval(() => {
        dieEls.forEach(d => {
          if (d.classList.contains("sr-die-rolling")) {
            d.textContent = Math.ceil(Math.random() * 6);
          }
        });
      }, 60);

      results.forEach((val, i) => {
        setTimeout(() => {
          dieEls[i].classList.remove("sr-die-rolling");
          dieEls[i].classList.add("sr-die-landed");
          if (val === 6) {
            dieEls[i].classList.add("blank");
            dieEls[i].textContent = "×";
          } else {
            dieEls[i].textContent = val;
          }
        }, 400 + i * 80);
      });

      // After all dice land, enable interaction
      const landTime = 400 + results.length * 80 + 200;
      setTimeout(async () => {
        clearInterval(shuffleInterval);
        updateDisplay();

        // Weapon effect: blankToOne — animate first blank converting to a 1
        if (weaponEffect === "blankToOne") {
          const blankIdx = dice.findIndex(d => d.blank);
          if (blankIdx >= 0) {
            hint.textContent = "Weapon effect — converting a blank...";
            const el = dieEls[blankIdx];
            el.classList.add("sr-die-rolling");
            // Brief shuffle animation
            const flipShuffle = setInterval(() => { el.textContent = Math.ceil(Math.random() * 6); }, 60);
            await new Promise(r => setTimeout(r, 600));
            clearInterval(flipShuffle);
            // Set to 1
            dice[blankIdx].value = 1;
            dice[blankIdx].base = 1;
            dice[blankIdx].blank = false;
            el.classList.remove("sr-die-rolling", "blank");
            el.classList.add("sr-die-landed");
            el.textContent = "1";
            updateDisplay();
          }
        }

        // Weapon effect: longbow — +2 to lowest non-blank die (capped at 5)
        if (weaponEffect === "longbow") {
          const eligible = dice.filter(d => !d.blank);
          if (eligible.length > 0) {
            const lowest = eligible.reduce((a, b) => a.value <= b.value ? a : b);
            const idx = lowest.index;
            const oldVal = dice[idx].value;
            const newVal = Math.min(5, oldVal + 2);
            if (newVal > oldVal) {
              hint.textContent = "Long Bow — boosting lowest die...";
              const el = dieEls[idx];
              el.classList.add("sr-die-rolling");
              const flipShuffle = setInterval(() => { el.textContent = Math.ceil(Math.random() * 6); }, 60);
              await new Promise(r => setTimeout(r, 600));
              clearInterval(flipShuffle);
              dice[idx].value = newVal;
              dice[idx].base = newVal;
              el.classList.remove("sr-die-rolling");
              el.classList.add("sr-die-landed");
              el.textContent = newVal;
              updateDisplay();
            }
          }
        }

        const hasBlanks = dice.some(d => d.blank);
        if (rerolls.length > 0 && hasBlanks) {
          hint.textContent = `${rerolls[0].name} — click a blank to reroll it`;
        } else {
          hint.textContent = "Click a die to spend it, then click another to boost";
        }
        btnRow.hidden = false;

        // Attach click handlers
        dieEls.forEach((el, i) => {
          el.style.cursor = "pointer";
          el.addEventListener("click", () => handleDieClick(i));
        });
      }, landTime);

      // --- Buttons ---

      sendBtn.addEventListener("click", () => {
        const successes = dice.filter(d => !d.blank && !d.spent && d.value >= 7).length;
        // Save state for GM undo
        RingMenu._lastRoll = {
          results: results.slice(),
          label,
          token: this.token,
          actor: this.actor,
          screenX: this._screenX,
          screenY: this._screenY,
        };
        this._closeDiceTray();
        resolve({ action: "send", successes, results: results.slice(), label });
      });

      gambleBtn.addEventListener("click", () => {
        // Lock all pre-gamble spends — these cannot be undone after the second roll
        dice.forEach(d => {
          if (d.spent) d._lockedBeforeGamble = true;
        });
        gambled = true;
        gambleBtn.disabled = true;
        hint.textContent = "Second Roll — gambling the 5s...";

        // Find all unspent dice at exactly 5
        const fiveIndices = dice.filter(d => !d.blank && !d.spent && d.value === 5)
                                .map(d => d.index);

        // Create a bonus dice row above the main row
        const bonusRow = document.createElement("div");
        bonusRow.classList.add("sr-dice-row", "sr-bonus-row");
        // Insert before the main dice row
        row.parentNode.insertBefore(bonusRow, row);

        const bonusLabel = document.createElement("div");
        bonusLabel.classList.add("sr-dice-tray-hint");
        bonusLabel.textContent = "Second Roll";
        bonusLabel.style.marginBottom = "2px";
        row.parentNode.insertBefore(bonusLabel, bonusRow);

        // Create bonus die elements (one per 5)
        const bonusDieEls = [];
        fiveIndices.forEach(() => {
          const bd = document.createElement("span");
          bd.classList.add("sr-die", "sr-die-bonus", "sr-die-rolling");
          bd.textContent = Math.ceil(Math.random() * 6);
          bonusRow.appendChild(bd);
          bonusDieEls.push(bd);
        });

        // Shuffle bonus dice
        const bonusShuffle = setInterval(() => {
          bonusDieEls.forEach(bd => {
            if (bd.classList.contains("sr-die-rolling")) {
              bd.textContent = Math.ceil(Math.random() * 6);
            }
          });
        }, 60);

        // Land each bonus die with stagger
        fiveIndices.forEach((idx, seq) => {
          const d = dice[idx];
          const bonusEl = bonusDieEls[seq];

          setTimeout(() => {
            const bonus = Math.ceil(Math.random() * 6);
            const bonusValue = bonus === 6 ? 0 : bonus;
            d.value = 5 + bonusValue;
            d.boosts += bonusValue;

            // Show bonus die result
            bonusEl.classList.remove("sr-die-rolling");
            bonusEl.classList.add("sr-die-landed");
            if (bonus === 6) {
              bonusEl.classList.add("blank");
              bonusEl.textContent = "×";
            } else {
              bonusEl.textContent = `+${bonus}`;
              if (d.value >= 7) bonusEl.classList.add("sr-die-success");
            }

            // Update the main die to show final value
            updateDisplay();

            // After all bonus dice land, re-enable send
            if (seq === fiveIndices.length - 1) {
              clearInterval(bonusShuffle);
              hint.textContent = "Second Roll complete — review and send";
            }
          }, 400 + seq * 200);
        });
      });

      cancelBtn.addEventListener("click", () => {
        this._closeDiceTray();
        resolve({ action: "cancel", successes: 0 });
      });

      // Creed evoke handler — reroll ALL dice
      if (evokeBtn && creedEvoke) {
        evokeBtn.addEventListener("click", async () => {
          // Reroll every die
          for (let i = 0; i < dice.length; i++) {
            const newVal = Math.ceil(Math.random() * 6);
            dice[i].value = newVal;
            dice[i].base = newVal;
            dice[i].blank = newVal === 6;
            dice[i].spent = false;
            dice[i].spentOn = null;
            dice[i].boosts = 0;
            dice[i].boostedBy = [];
          }
          selectedSpender = null;

          // Animate the reroll
          dieEls.forEach(el => {
            el.classList.add("sr-die-rolling");
          });
          const rerollShuffle = setInterval(() => {
            dieEls.forEach(el => {
              if (el.classList.contains("sr-die-rolling")) {
                el.textContent = Math.ceil(Math.random() * 6);
              }
            });
          }, 60);

          await new Promise(r => setTimeout(r, 500));
          clearInterval(rerollShuffle);

          // Show new results
          dice.forEach((d, i) => {
            dieEls[i].classList.remove("sr-die-rolling");
            dieEls[i].classList.add("sr-die-landed");
            if (d.blank) {
              dieEls[i].textContent = "×";
            } else {
              dieEls[i].textContent = d.value;
            }
          });

          updateDisplay();
          hint.textContent = `${creedEvoke.label} evoked — all dice rerolled!`;

          // Mark creed as evoked and deduct 1 pip
          const creedKey = creedEvoke.creedId;
          const currentVal = this.actor.system.creeds[creedKey].value;
          await this.actor.update({
            [`system.creeds.${creedKey}.value`]: Math.max(0, currentVal - 1),
            [`system.creeds.${creedKey}.evoked`]: true,
          });

          // Post to chat with creed icon
          const creedIconPath = `systems/storm-of-ravens/assets/creeds/${creedKey}_icon.png`;
          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card">
              <div class="sr-card-creed-icon"><img src="${creedIconPath}" alt="${creedEvoke.label}"></div>
              <div class="sr-card-name">${this.actor.name}</div>
              <div class="sr-card-action">Evoked ${creedEvoke.label}</div>
            </div>`,
          });

          // Remove evoke button — can only use once
          evokeBtn.remove();
        });
      }

      // Dirty Blow handler — roll bonus dice into the tray
      if (dirtyBlowBtn && dirtyBlow) {
        dirtyBlowBtn.addEventListener("click", async () => {
          const bonusCount = dirtyBlow.bonusDice;

          // Roll bonus dice
          const bonusRoll = await new Roll(`${bonusCount}d6`).evaluate();
          const bonusResults = bonusRoll.terms[0].results.map(r => r.result);

          // Add bonus dice to state
          bonusResults.forEach((val) => {
            const newIdx = dice.length;
            dice.push({
              index: newIdx,
              base: val,
              value: val,
              blank: val === 6,
              spent: false,
              spentOn: null,
              boosts: 0,
              boostedBy: [],
            });

            // Create die element
            const die = document.createElement("span");
            die.classList.add("sr-die", "sr-die-rolling", "sr-die-bonus");
            die.textContent = Math.ceil(Math.random() * 6);
            die.dataset.index = newIdx;
            row.appendChild(die);
            dieEls.push(die);
          });

          // Animate bonus dice landing
          const bonusShuffle = setInterval(() => {
            dieEls.forEach(el => {
              if (el.classList.contains("sr-die-rolling")) {
                el.textContent = Math.ceil(Math.random() * 6);
              }
            });
          }, 60);

          await new Promise(r => setTimeout(r, 500));
          clearInterval(bonusShuffle);

          // Land bonus dice
          bonusResults.forEach((val, seq) => {
            const elIdx = dice.length - bonusCount + seq;
            const el = dieEls[elIdx];
            el.classList.remove("sr-die-rolling");
            el.classList.add("sr-die-landed");
            if (val === 6) {
              el.classList.add("blank");
              el.textContent = "×";
            } else {
              el.textContent = val;
            }
            el.style.cursor = "pointer";
            el.addEventListener("click", () => handleDieClick(elIdx));
          });

          updateDisplay();
          hint.textContent = `Dirty Blow! +${bonusCount} dice from ${dirtyBlow.oppositeName}`;

          // Mark gift as used
          const gifts = foundry.utils.deepClone(this.actor.system.gifts);
          gifts[dirtyBlow.giftIndex].used = true;
          await this.actor.update({ "system.gifts": gifts });

          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Dirty Blow!</div><div class="sr-center-info-line">+${bonusCount} bonus dice from ${dirtyBlow.oppositeName}</div></div>`,
          });

          // Remove the button
          dirtyBlowBtn.remove();
        });
      }

      // Blood-Starved Arrow handler — roll bonus dice into the tray
      if (bloodArrowBtn && bloodArrow) {
        bloodArrowBtn.addEventListener("click", async () => {
          const bonusCount = bloodArrow.bonusDice;

          // Roll bonus dice
          const bonusRoll = await new Roll(`${bonusCount}d6`).evaluate();
          const bonusResults = bonusRoll.terms[0].results.map(r => r.result);

          // Add bonus dice to state
          bonusResults.forEach((val) => {
            const newIdx = dice.length;
            dice.push({
              index: newIdx,
              base: val,
              value: val,
              blank: val === 6,
              spent: false,
              spentOn: null,
              boosts: 0,
              boostedBy: [],
            });

            // Create die element
            const die = document.createElement("span");
            die.classList.add("sr-die", "sr-die-rolling", "sr-die-bonus");
            die.textContent = Math.ceil(Math.random() * 6);
            die.dataset.index = newIdx;
            row.appendChild(die);
            dieEls.push(die);
          });

          // Animate bonus dice landing
          const bonusShuffle = setInterval(() => {
            dieEls.forEach(el => {
              if (el.classList.contains("sr-die-rolling")) {
                el.textContent = Math.ceil(Math.random() * 6);
              }
            });
          }, 60);

          await new Promise(r => setTimeout(r, 500));
          clearInterval(bonusShuffle);

          // Land bonus dice
          bonusResults.forEach((val, seq) => {
            const elIdx = dice.length - bonusCount + seq;
            const el = dieEls[elIdx];
            el.classList.remove("sr-die-rolling");
            el.classList.add("sr-die-landed");
            if (val === 6) {
              el.classList.add("blank");
              el.textContent = "×";
            } else {
              el.textContent = val;
            }
            el.style.cursor = "pointer";
            el.addEventListener("click", () => handleDieClick(elIdx));
          });

          updateDisplay();
          hint.textContent = `Blood-Starved Arrow! +${bonusCount} bonus Poise dice`;

          // Mark gift as used
          const gifts = foundry.utils.deepClone(this.actor.system.gifts);
          gifts[bloodArrow.giftIndex].used = true;
          await this.actor.update({ "system.gifts": gifts });

          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Blood-Starved Arrow!</div><div class="sr-center-info-line">+${bonusCount} bonus Poise dice</div></div>`,
          });

          // Remove the button
          bloodArrowBtn.remove();
        });
      }

      // Bark of the World Tree handler — retake entire defense roll
      if (barkBtn && bark) {
        barkBtn.addEventListener("click", async () => {
          // Mark gift as used
          const gifts = foundry.utils.deepClone(this.actor.system.gifts);
          gifts[bark.giftIndex].used = true;
          await this.actor.update({ "system.gifts": gifts });

          // Reroll all dice
          const newRoll = await new Roll(`${bark.poolSize}d6`).evaluate();
          const newResults = newRoll.terms[0].results.map(r => r.result);

          // Reset dice state and DOM
          dice.length = 0;
          newResults.forEach((val, idx) => {
            dice.push({
              index: idx, base: val, value: val, blank: val === 6,
              spent: false, spentOn: null, boosts: 0, boostedBy: [],
            });
          });

          // Clear and rebuild dice row
          row.innerHTML = "";
          dieEls.length = 0;
          newResults.forEach((val, idx) => {
            const die = document.createElement("span");
            die.classList.add("sr-die", "sr-die-rolling");
            die.textContent = Math.ceil(Math.random() * 6);
            die.dataset.index = idx;
            row.appendChild(die);
            dieEls.push(die);
          });

          // Animate
          const shuffle = setInterval(() => {
            dieEls.forEach(el => {
              if (el.classList.contains("sr-die-rolling")) {
                el.textContent = Math.ceil(Math.random() * 6);
              }
            });
          }, 60);

          await new Promise(r => setTimeout(r, 600));
          clearInterval(shuffle);

          // Land dice
          newResults.forEach((val, idx) => {
            const el = dieEls[idx];
            el.classList.remove("sr-die-rolling");
            el.classList.add("sr-die-landed");
            if (val === 6) {
              el.classList.add("blank");
              el.textContent = "×";
            } else {
              el.textContent = val;
            }
            el.style.cursor = "pointer";
            el.addEventListener("click", () => handleDieClick(idx));
          });

          selectedSpender = null;
          gambled = false;
          updateDisplay();

          // Chat message
          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Bark of the World Tree!</div><div class="sr-center-info-line">Retook the defense roll</div></div>`,
          });

          // If melee attack, attacker loses 1 vitality — load into smart mouse
          if (bark.attackType === "melee" && bark.npcName) {
            SmartMouse.load({
              type: "wounds",
              wounds: 1,
              source: "Bark of the World Tree",
              actorName: this.actor.name,
            });
            hint.textContent = `Retook defense! Shift-click ${bark.npcName} to deal 1 wound back`;
          } else {
            hint.textContent = "Retook defense!";
          }

          barkBtn.remove();
        });
      }

      // Life Finds a Way handler — activate reroll-any mode
      if (lifeFindBtn && lifeFinds) {
        lifeFindBtn.addEventListener("click", async () => {
          if (lifeRerollMode) return; // already active
          lifeRerollMode = true;
          lifeFindBtn.classList.add("active");
          hint.textContent = "Life Finds a Way — click any die to reroll it";

          // Highlight all non-spent dice as rerollable
          dieEls.forEach((el, i) => {
            if (!dice[i].spent) el.classList.add("sr-die-rerollable");
          });
        });
      }
    });
  }

  /**
   * Send a GM-only whisper with an undo button after a roll.
   */
  _sendGmUndo(rollMsgId, results, label) {
    const gmUsers = game.users.filter(u => u.isGM).map(u => u.id);
    if (gmUsers.length === 0) return;

    // Store undo data globally so the hook can find it
    const undoId = `undo-${Date.now()}`;
    RingMenu._undoData = RingMenu._undoData ?? {};
    RingMenu._undoData[undoId] = {
      rollMsgId,
      results,
      label,
      actor: this.actor,
      token: this.token,
      screenX: this._screenX,
      screenY: this._screenY,
    };

    ChatMessage.create({
      whisper: gmUsers,
      content: `<div class="sr-undo-card">
        <span class="sr-undo-label">GM UNDO</span>
        <button type="button" class="sr-undo-trigger" data-undo-id="${undoId}">
          <i class="fa-solid fa-rotate-left"></i> Undo
        </button>
      </div>`,
      speaker: ChatMessage.getSpeaker({ alias: "Storm of Ravens" }),
    });
  }

  _closeDiceTray() {
    if (this._diceTray) {
      this._diceTray.remove();
      this._diceTray = null;
    }
  }

  /**
   * Prompt the player to choose melee or ranged for a dual-type weapon.
   * Returns "melee", "ranged", or null if cancelled.
   */
  _promptMeleeOrRanged(weaponName) {
    return new Promise((resolve) => {
      // Remove existing prompt if any
      document.querySelector(".sr-attack-type-prompt")?.remove();

      const prompt = document.createElement("div");
      prompt.classList.add("sr-attack-type-prompt");
      prompt.style.left = `${this._screenX}px`;
      prompt.style.top = `${this._screenY}px`;

      const title = document.createElement("div");
      title.classList.add("sr-attack-type-title");
      title.textContent = weaponName;
      prompt.appendChild(title);

      const meleeBtn = document.createElement("button");
      meleeBtn.type = "button";
      meleeBtn.classList.add("sr-dice-btn", "sr-dice-btn-primary");
      meleeBtn.innerHTML = `<i class="fa-solid fa-sword"></i> Melee`;
      meleeBtn.addEventListener("click", () => { prompt.remove(); resolve("melee"); });
      prompt.appendChild(meleeBtn);

      const rangedBtn = document.createElement("button");
      rangedBtn.type = "button";
      rangedBtn.classList.add("sr-dice-btn", "sr-dice-btn-primary");
      rangedBtn.innerHTML = `<i class="fa-solid fa-bow-arrow"></i> Ranged`;
      rangedBtn.addEventListener("click", () => { prompt.remove(); resolve("ranged"); });
      prompt.appendChild(rangedBtn);

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.classList.add("sr-dice-btn", "sr-dice-btn-secondary");
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => { prompt.remove(); resolve(null); });
      prompt.appendChild(cancelBtn);

      document.body.appendChild(prompt);
    });
  }

  /**
   * Open the armory weapon picker as an overlay on the ring menu.
   */
  _openRingArmory() {
    const ARMORY = [
      { name: "Skeggox (Hatchet)", type: "both",   range: "Touch / Close", rules: "First Assault: spend 1 die to add 2 to another. Ranged (Close) at -1 Poise.", effect: "spendForTwo" },
      { name: "Dagger",            type: "both",   range: "Touch / Close", rules: "First Assault (pair): change 1 Blank to a 1. Ranged (Close) at -2 Poise.", effect: "blankToOne" },
      { name: "Long Bow",          type: "ranged", range: "Long",          rules: "No Touch Range. +2 to lowest die (max 5). No Move same turn.", effect: "longbow" },
      { name: "Spear",             type: "both",   range: "Touch / Medium",rules: "2+ Wounds = +1 bonus Wound. Ranged (Medium) at -2 Poise.", effect: "bonusWound" },
      { name: "Short Sword",       type: "melee",  range: "Touch",         rules: "First Assault: change 1 Blank to a 1.", effect: "blankToOne" },
      { name: "Shield",            type: "melee",  range: "Touch",         rules: "Attacks at -1 Might. When reduced to 0 Vitality, stay at 1 — Shield destroyed.", effect: "shield" },
    ];

    // Remove existing overlay if any
    document.querySelector(".sr-ring-armory")?.remove();

    const overlay = document.createElement("div");
    overlay.classList.add("sr-ring-armory");
    overlay.style.left = `${this._screenX}px`;
    overlay.style.top = `${this._screenY}px`;

    const title = document.createElement("div");
    title.classList.add("sr-ring-armory-title");
    title.textContent = "ARMORY";
    overlay.appendChild(title);

    const hint = document.createElement("div");
    hint.classList.add("sr-ring-armory-hint");
    hint.textContent = "Pick 2 weapons";
    overlay.appendChild(hint);

    const list = document.createElement("div");
    list.classList.add("sr-ring-armory-list");

    const selected = new Set();
    const currentWeapons = (this.actor.system.weapons ?? []).map(w => w.name);

    ARMORY.forEach((weapon, i) => {
      const row = document.createElement("div");
      row.classList.add("sr-ring-armory-row");
      if (currentWeapons.includes(weapon.name)) {
        row.classList.add("equipped");
        selected.add(i);
      }

      const icon = weapon.type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-sword";
      row.innerHTML = `<i class="${icon}"></i> <span class="sr-ring-armory-name">${weapon.name}</span> <span class="sr-ring-armory-meta">${weapon.range}</span>`;

      row.addEventListener("click", () => {
        if (selected.has(i)) {
          selected.delete(i);
          row.classList.remove("equipped");
        } else if (selected.size < 2) {
          selected.add(i);
          row.classList.add("equipped");
        }
        equipBtn.disabled = selected.size === 0;
        hint.textContent = `${selected.size}/2 selected`;
      });

      // Hover shows weapon info in center
      row.addEventListener("mouseenter", () => {
        this._showCenterInfo({ title: weapon.name, lines: [`${weapon.type} · ${weapon.range}`, weapon.rules].filter(Boolean) });
      });
      row.addEventListener("mouseleave", () => {
        this._hideCenterInfo();
      });

      list.appendChild(row);
    });
    overlay.appendChild(list);

    const btnRow = document.createElement("div");
    btnRow.classList.add("sr-ring-armory-buttons");

    const equipBtn = document.createElement("button");
    equipBtn.type = "button";
    equipBtn.classList.add("sr-dice-btn", "sr-dice-btn-primary");
    equipBtn.textContent = "EQUIP";
    equipBtn.addEventListener("click", () => {
      const picks = [...selected].map(i => {
        const w = ARMORY[i];
        return { name: w.name, type: w.type, range: w.range, rules: w.rules, icon: w.type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-sword", effect: w.effect || "" };
      });
      this.actor.update({ "system.weapons": picks });
      overlay.remove();
      // Re-render the attack sub-ring with new weapons
      this._renderSubRing("attack");
      this.element.offsetHeight;
      this.element.classList.add("open");
    });
    btnRow.appendChild(equipBtn);

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.classList.add("sr-dice-btn", "sr-dice-btn-secondary");
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => overlay.remove());
    btnRow.appendChild(cancelBtn);

    overlay.appendChild(btnRow);
    document.body.appendChild(overlay);
  }

  /**
   * Open the gift picker as an overlay from the ring menu.
   */
  _openRingGiftPicker() {
    const GIFT_CATALOG = [
      { name: "Battle Hardened",      slot: 1, favoredQuality: "might",   timing: "Passive",          rules: "Reroll 1 Blank on the first Defense Check each battle.", effect: "rerollBlank" },
      { name: "Eager to Battle",      slot: 2, favoredQuality: "might",   timing: "Once per battle",  rules: "After performing Move twice in the same Turn, perform a free Melee Attack Action.", effect: "freeAttackAfterMove" },
      { name: "Call Down the Sky",    slot: 3, favoredQuality: "might",   timing: "Once per chapter", rules: "Use 2 Actions to perform an Area Attack, Medium Range, 8 dice.", effect: "areaAttack" },
      { name: "Unyielding",           slot: 4, favoredQuality: "might",   timing: "Once per chapter", rules: "When reduced to 0 Vitality, remain at 1 instead. Must be Slot 4.", effect: "cheatDeath" },
      { name: "Dirty Blow",           slot: 2, favoredQuality: "cunning", timing: "Once per battle",  rules: "Add half your opposite trait (Cunning for Might, Might for Cunning) as bonus dice to a melee attack. Round up. Once per battle.", effect: "dirtyBlow" },
      { name: "Impaling Mittelsein",  slot: 3, favoredQuality: "poise",   timing: "Once per battle",  rules: "Increase Ranged Attack range by one zone. Use 1 Action for two Ranged Attacks against different targets.", effect: "doubleRanged" },
      { name: "Swift Strider",        slot: 4, favoredQuality: "poise",   timing: "Passive",          rules: "May Move during the same Turn after performing an Attack, ignoring usual restrictions.", effect: "moveAfterAttack" },
      { name: "Blood-Starved Arrow",  slot: 2, favoredQuality: "poise",   timing: "Once per chapter", rules: "Use 1 Action for a Ranged Attack with Poise increased by 2.", effect: "bloodStarvedArrow" },
      { name: "Archer",               slot: 3, favoredQuality: "poise",   timing: "Passive",          rules: "During First Assault of Ranged Attacks at Medium or Long Range, reroll up to 2 Blanks.", effect: "rerollBlankRanged" },
      { name: "Giant-Blooded",        slot: 4, favoredQuality: "might",   timing: "Passive",          rules: "Increase Vitality by 1, but may not be Armored. Must be Slot 4.", effect: "bonusVitality" },
      { name: "Wrath and Ruin",       slot: 2, favoredQuality: "wisdom",  timing: "Once per chapter", rules: "At start of Turn, lose 1 Vitality to gain 2 extra Actions. May perform two Attack Actions this Turn.", effect: "extraActions" },
      { name: "Life Finds a Way",     slot: 3, favoredQuality: "wisdom",  timing: "Any time",         rules: "Lose 1 Vitality to reroll a single die during any Trial, Attack, or Defense Check. Can reroll already-rerolled dice.", effect: "rerollAny" },
      { name: "Rune-Wise",            slot: 4, favoredQuality: "wisdom",  timing: "Passive",          rules: "May perform Cast a Galdr Action. Access to Ur, Oss, and Kaun Galdrar.", effect: "unlockSeidr" },
      { name: "Ember Touch",          slot: 2, favoredQuality: "wisdom",  timing: "Passive",          rules: "Create warming light from hands, enough to illuminate a small room or thaw frozen fingers.", effect: "narrative" },
      { name: "Bark of the World Tree", slot: 3, favoredQuality: "might", timing: "Once per battle",  rules: "Ignore a Defense Check result and re-take the roll. If it was a Melee Attack, the attacker loses 1 Vitality.", effect: "retakeDefense" },
      { name: "Guard",                slot: 4, favoredQuality: "might",   timing: "Passive",          rules: "May become the target of an Attack declared against an Allied Character within Touch Range.", effect: "interceptAttack" },
    ];

    document.querySelector(".sr-ring-armory")?.remove();

    const overlay = document.createElement("div");
    overlay.classList.add("sr-ring-armory");
    overlay.style.left = `${this._screenX}px`;
    overlay.style.top = `${this._screenY}px`;

    const title = document.createElement("div");
    title.classList.add("sr-ring-armory-title");
    title.textContent = "GIFTS";
    overlay.appendChild(title);

    const hint = document.createElement("div");
    hint.classList.add("sr-ring-armory-hint");
    hint.textContent = "Pick up to 4 gifts (1 per slot)";
    overlay.appendChild(hint);

    const list = document.createElement("div");
    list.classList.add("sr-ring-armory-list");

    const selected = new Set();
    const currentGifts = (this.actor.system.gifts ?? []).map(g => g.name);

    GIFT_CATALOG.forEach((gift, i) => {
      const row = document.createElement("div");
      row.classList.add("sr-ring-armory-row");
      if (currentGifts.includes(gift.name)) {
        row.classList.add("equipped");
        selected.add(i);
      }

      row.innerHTML = `<i class="fa-solid fa-hand-sparkles"></i> <span class="sr-ring-armory-name">${gift.name}</span> <span class="sr-ring-armory-meta">S${gift.slot}</span>`;

      row.addEventListener("click", () => {
        if (selected.has(i)) {
          selected.delete(i);
          row.classList.remove("equipped");
        } else {
          // Check slot conflict — only 1 gift per slot
          const slotsUsed = [...selected].map(idx => GIFT_CATALOG[idx].slot);
          if (slotsUsed.includes(gift.slot)) {
            // Deselect existing gift in that slot
            for (const idx of selected) {
              if (GIFT_CATALOG[idx].slot === gift.slot) {
                selected.delete(idx);
                list.children[idx].classList.remove("equipped");
                break;
              }
            }
          }
          if (selected.size < 4) {
            selected.add(i);
            row.classList.add("equipped");
          }
        }
        equipBtn.disabled = selected.size === 0;
        hint.textContent = `${selected.size}/4 selected`;
      });

      row.addEventListener("mouseenter", () => {
        this._showCenterInfo({ title: gift.name, lines: [`Slot ${gift.slot} · ${gift.timing}`, gift.rules].filter(Boolean) });
      });
      row.addEventListener("mouseleave", () => {
        this._hideCenterInfo();
      });

      list.appendChild(row);
    });
    overlay.appendChild(list);

    const btnRow = document.createElement("div");
    btnRow.classList.add("sr-ring-armory-buttons");

    const equipBtn = document.createElement("button");
    equipBtn.type = "button";
    equipBtn.classList.add("sr-dice-btn", "sr-dice-btn-primary");
    equipBtn.textContent = "EQUIP";
    equipBtn.addEventListener("click", () => {
      const picks = [...selected].map(i => {
        const g = GIFT_CATALOG[i];
        return {
          name: g.name, slot: g.slot, rules: g.rules, favoredQuality: g.favoredQuality,
          timing: g.timing, used: false, icon: "fa-solid fa-hand-sparkles", effect: g.effect ?? "",
        };
      });
      picks.sort((a, b) => a.slot - b.slot);
      // Build 4 slots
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
      this._renderSubRing("gifts");
      this.element.offsetHeight;
      this.element.classList.add("open");
    });
    btnRow.appendChild(equipBtn);

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.classList.add("sr-dice-btn", "sr-dice-btn-secondary");
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => overlay.remove());
    btnRow.appendChild(cancelBtn);

    overlay.appendChild(btnRow);
    document.body.appendChild(overlay);
  }

  async _handleItemClick(categoryId, item) {
    console.log(`Storm of Ravens | Ring action: ${categoryId} → ${item.id}`, item);

    // Defense — roll defense dice, consume pending wounds, apply damage
    if (categoryId === "qualities" && item.id === "defense") {
      if (this._rolling) return;
      this._rolling = true;

      const pending = RingMenu._pendingWounds;
      const incomingWounds = pending?.wounds ?? 0;
      const poolSize = item.value;
      const roll = await new Roll(`${poolSize}d6`).evaluate();
      const results = roll.terms[0].results.map(r => r.result);
      const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;

      const actionLabel = pending
        ? `Defense vs ${pending.npcName}`
        : "Defense Check";

      const rollingMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card sr-rolling-card">
          <div class="sr-card-portrait">
            <img src="${portraitSrc}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${actionLabel}</div>
          <div class="sr-rolling-status">Rolling...</div>
        </div>`,
      });

      // Check for gift-based blank rerolls (effect: "rerollBlank")
      const rerolls = [];
      const gifts = this.actor.system.gifts ?? [];
      gifts.forEach((g, idx) => {
        if (g.name && !g.used && g.effect === "rerollBlank") {
          rerolls.push({ giftIndex: idx, name: g.name });
        }
      });

      // Charity creed evoke for Defense
      const defenseOpts = { rerolls };
      const charity = this.actor.system.creeds?.charity;
      if (charity && charity.value > 0 && !charity.evoked) {
        defenseOpts.creedEvoke = { creedId: "charity", label: "Charity" };
      }

      // Bark of the World Tree — retake defense roll
      const barkIdx = gifts.findIndex(g => g.effect === "retakeDefense" && !g.used && g.name);
      if (barkIdx >= 0) {
        defenseOpts.barkOfWorldTree = {
          giftIndex: barkIdx,
          attackType: pending?.attackType || "melee",
          npcName: pending?.npcName || null,
          poolSize,
        };
      }

      const result = await this._openDiceTray(results, "Defense", defenseOpts);

      await rollingMsg.delete();
      this._rolling = false;
      if (result.action === "cancel") return;

      const blocked = result.successes;
      const woundsTaken = Math.max(0, incomingWounds - blocked);

      // Apply damage to Vitality
      if (woundsTaken > 0) {
        const currentVit = this.actor.system.vitality.value;
        await this.actor.update({
          "system.vitality.value": Math.max(0, currentVit - woundsTaken),
        });
      }

      // Clear pending wounds
      RingMenu._pendingWounds = null;

      // Build result display
      let resultClass, resultBig, resultLabel;
      if (incomingWounds === 0) {
        // No pending attack — just show successes like a normal trial
        resultClass = blocked > 0 ? "success" : "failure";
        resultBig = blocked > 0 ? blocked : "✗";
        resultLabel = blocked > 0 ? (blocked === 1 ? "Success" : "Successes") : "Failed";
      } else if (woundsTaken === 0) {
        resultClass = "success";
        resultBig = "0";
        resultLabel = "Wounds Taken — Fully Blocked";
      } else {
        resultClass = "failure";
        resultBig = woundsTaken;
        resultLabel = woundsTaken === 1 ? "Wound Taken" : "Wounds Taken";
      }

      // Extra line showing blocked
      const blockedLine = incomingWounds > 0
        ? `<div class="sr-card-detail">${blocked} blocked of ${incomingWounds} incoming</div>`
        : "";

      const rollMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card">
          <div class="sr-card-portrait">
            <img src="${portraitSrc}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${actionLabel}</div>
          ${blockedLine}
          <div class="card-result ${resultClass}">
            <span class="card-result-number">${resultBig}</span>
            <span class="card-result-label">${resultLabel}</span>
          </div>
        </div>`,
      });

      this._sendGmUndo(rollMsg.id, result.results, "Defense");
      return;
    }

    // Shock Trial — at Death's Door, roll a quality to survive
    if (categoryId === "qualities" && item.shockTrial) {
      if (this._rolling) return;
      this._rolling = true;

      const poolSize = item.value;
      const roll = await new Roll(`${poolSize}d6`).evaluate();
      const results = roll.terms[0].results.map(r => r.result);
      const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;

      const rollingMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card sr-rolling-card">
          <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">Shock Trial — ${item.label}</div>
          <div class="sr-rolling-status">Rolling...</div>
        </div>`,
      });

      const result = await this._openDiceTray(results, `Shock: ${item.label}`);

      await rollingMsg.delete();
      this._rolling = false;
      if (result.action === "cancel") return;

      const successes = result.successes;
      const passed = successes > 0;

      if (passed) {
        // Mark this quality's shock trial as passed
        await this.actor.update({ [`system.shock.${item.id}`]: true });

        // Check if all 4 are now passed
        const shock = foundry.utils.deepClone(this.actor.system.shock);
        shock[item.id] = true;
        const allPassed = shock.might && shock.poise && shock.wisdom && shock.cunning;

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Shock Trial — ${item.label}</div>
            <div class="card-result success">
              <span class="card-result-number">${successes}</span>
              <span class="card-result-label">${allPassed ? "Survived Death's Door!" : "Endured"}</span>
            </div>
          </div>`,
        });

        if (allPassed) {
          // Clear Death's Door — champion survives
          await this.actor.update({
            "system.shock.atDeathsDoor": false,
            "system.shock.might": false,
            "system.shock.poise": false,
            "system.shock.wisdom": false,
            "system.shock.cunning": false,
            "system.vitality.value": 1,
          });
        }
      } else {
        // Failed — champion dies
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Shock Trial — ${item.label}</div>
            <div class="card-result failure">
              <span class="card-result-number">✗</span>
              <span class="card-result-label">Fallen</span>
            </div>
          </div>`,
        });
      }

      // Re-render to update skull icons
      this._renderSubRing("qualities");
      return;
    }

    // Qualities — roll d6s equal to the quality value
    if (categoryId === "qualities" && item.value) {
      if (this._rolling) return;
      this._rolling = true;

      const poolSize = item.value;
      const roll = await new Roll(`${poolSize}d6`).evaluate();
      const results = roll.terms[0].results.map(r => r.result);

      // Post "rolling..." to chat
      const rollingMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card sr-rolling-card">
          <div class="sr-card-portrait">
            <img src="${this.actor.img || this.actor.prototypeToken?.texture?.src}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${item.label} Trial</div>
          <div class="sr-rolling-status">Rolling...</div>
        </div>`,
      });

      // Creed evoke for quality trials
      const trayOpts = {};
      const creeds = this.actor.system.creeds ?? {};
      if ((item.id === "might" || item.id === "poise") && creeds.honor?.value > 0 && !creeds.honor?.evoked) {
        trayOpts.creedEvoke = { creedId: "honor", label: "Honor" };
      } else if (item.id === "wisdom" && creeds.sagacity?.value > 0 && !creeds.sagacity?.evoked) {
        trayOpts.creedEvoke = { creedId: "sagacity", label: "Sagacity" };
      } else if (item.id === "cunning" && creeds.craft?.value > 0 && !creeds.craft?.evoked) {
        trayOpts.creedEvoke = { creedId: "craft", label: "Craft" };
      }

      // Open dice tray — freezes after roll, player spends/boosts, then sends
      const result = await this._openDiceTray(results, item.label, trayOpts);

      // Delete "rolling..." message
      await rollingMsg.delete();

      this._rolling = false;
      if (result.action === "cancel") return;

      const successes = result.successes;

      // Result
      const resultClass = successes > 0 ? "success" : "failure";
      const resultBig = successes > 0 ? successes : "✗";
      const resultLabel = successes > 0
        ? (successes === 1 ? "Success" : "Successes")
        : "Failed";

      const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;
      const rollMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card">
          <div class="sr-card-portrait">
            <img src="${portraitSrc}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${item.label} Trial</div>
          <div class="card-result ${resultClass}">
            <span class="card-result-number">${resultBig}</span>
            <span class="card-result-label">${resultLabel}</span>
          </div>
        </div>`,
      });

      // GM Undo whisper — appears after the roll in chat
      this._sendGmUndo(rollMsg.id, result.results, item.label);
      return;
    }

    // Attacks — roll Might (melee) or Poise (ranged)
    if (categoryId === "attack" && item.weaponType) {
      if (this._rolling) return;

      // Dual-type weapons (both) — prompt for melee or ranged
      let resolvedType = item.weaponType;
      if (item.weaponType === "both") {
        resolvedType = await this._promptMeleeOrRanged(item.label);
        if (!resolvedType) return; // cancelled
      }

      this._rolling = true;

      const quality = resolvedType === "ranged" ? "poise" : "might";
      let poolSize = this.actor.system.qualities?.[quality]?.value ?? 5;
      const isRunicFury = RingMenu._runicFuryActive;

      // Runic Fury — override pool to 10 dice
      if (isRunicFury) {
        poolSize = 10;
        RingMenu._runicFuryActive = false;
      }

      // Shield penalty — -1 die on attacks if a shield is equipped (not during Runic Fury)
      if (!isRunicFury) {
        const hasShield = (this.actor.system.weapons ?? []).some(w => w.effect === "shield" && w.name);
        if (hasShield) poolSize = Math.max(1, poolSize - 1);
      }

      const roll = await new Roll(`${poolSize}d6`).evaluate();
      const results = roll.terms[0].results.map(r => r.result);

      const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;
      const actionLabel = isRunicFury ? `${item.label} ⚡ Runic Fury` : `${item.label} Attack`;

      // Post "rolling..." to chat
      const rollingMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card sr-rolling-card">
          <div class="sr-card-portrait">
            <img src="${portraitSrc}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${actionLabel}</div>
          <div class="sr-rolling-status">Rolling...</div>
        </div>`,
      });

      // Glory creed evoke for attacks
      const attackOpts = {};
      const glory = this.actor.system.creeds?.glory;
      if (glory && glory.value > 0 && !glory.evoked) {
        attackOpts.creedEvoke = { creedId: "glory", label: "Glory" };
      }

      // Dirty Blow — available on melee attacks if gift is unused
      if (resolvedType === "melee") {
        const gifts = this.actor.system.gifts ?? [];
        const dirtyIdx = gifts.findIndex(g => g.effect === "dirtyBlow" && !g.used && g.name);
        if (dirtyIdx >= 0) {
          const opposite = quality === "might"
            ? this.actor.system.qualities?.cunning?.value ?? 5
            : this.actor.system.qualities?.might?.value ?? 5;
          attackOpts.dirtyBlow = {
            giftIndex: dirtyIdx,
            bonusDice: Math.ceil(opposite / 2),
            oppositeName: quality === "might" ? "Cunning" : "Might",
          };
        }
      }

      // Blood-Starved Arrow — available on ranged attacks if gift is unused
      if (resolvedType === "ranged") {
        const gifts = this.actor.system.gifts ?? [];
        const bsaIdx = gifts.findIndex(g => (g.effect === "bloodStarvedArrow" || g.effect === "bonusDice") && !g.used && g.name);
        if (bsaIdx >= 0) {
          attackOpts.bloodStarvedArrow = {
            giftIndex: bsaIdx,
            bonusDice: 2,
          };
        }

        // Archer — reroll up to 2 blanks on ranged attacks
        const archerIdx = gifts.findIndex(g => g.effect === "rerollBlankRanged" && !g.used && g.name);
        if (archerIdx >= 0) {
          attackOpts.rerolls = attackOpts.rerolls ?? [];
          // Push 2 reroll charges — each shift() in the dice tray consumes one
          attackOpts.rerolls.push({ giftIndex: archerIdx, name: "Archer" });
          attackOpts.rerolls.push({ giftIndex: archerIdx, name: "Archer" });
        }
      }

      // Pass weapon effect for dice tray modifiers
      if (item.weaponEffect) attackOpts.weaponEffect = item.weaponEffect;

      const result = await this._openDiceTray(results, item.label, attackOpts);

      await rollingMsg.delete();
      this._rolling = false;
      if (result.action === "cancel") return;

      let wounds = result.successes;

      // Spear bonusWound — +1 wound if 2+ scored
      const spearBonus = item.weaponEffect === "bonusWound" && wounds >= 2;
      if (spearBonus) wounds += 1;

      const resultClass = wounds > 0 ? "success" : "failure";
      const resultBig = wounds > 0 ? wounds : "✗";
      const resultLabel = wounds > 0
        ? (wounds === 1 ? "Wound" : "Wounds")
        : "Missed";
      const spearNote = spearBonus ? `<div class="sr-center-info-line">Spear — +1 bonus wound</div>` : "";

      const rollMsg = await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card">
          <div class="sr-card-portrait">
            <img src="${portraitSrc}" alt="${this.actor.name}">
          </div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">${actionLabel}</div>
          <div class="card-result ${resultClass}">
            <span class="card-result-number">${resultBig}</span>
            <span class="card-result-label">${resultLabel}</span>
          </div>
          ${spearNote}
        </div>`,
      });

      this._sendGmUndo(rollMsg.id, result.results, item.label);

      // Load wounds into smart mouse for GM to apply
      if (wounds > 0) {
        SmartMouse.load({
          type: "wounds",
          wounds,
          source: actionLabel,
          actorName: this.actor.name,
          multiTarget: false,
        });
      }
      return;
    }

    // Gifts — special handlers by effect, then generic toggle
    if (categoryId === "gifts" && item.id.startsWith("gift-")) {
      const idx = parseInt(item.id.split("-")[1]);
      const gifts = foundry.utils.deepClone(this.actor.system.gifts);
      const gift = gifts[idx];
      if (!gift || !gift.name) return;

      // Block inactive gifts (slot deactivated due to vitality loss)
      // Wrath evocation temporarily bypasses this — one use, then it ends
      if (item.disabled && !RingMenu._wrathActive) return;
      if (item.disabled && RingMenu._wrathActive) {
        RingMenu._wrathActive = false;
      }

      // Area Attack (Call Down the Sky) — roll 8d6, multi-target smart mouse
      if (gift.effect === "areaAttack" && !gift.used) {
        if (this._rolling) return;
        this._rolling = true;

        const roll = await new Roll("8d6").evaluate();
        const results = roll.terms[0].results.map(r => r.result);
        const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;

        const rollingMsg = await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card sr-rolling-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">${gift.name}</div>
            <div class="sr-rolling-status">Rolling...</div>
          </div>`,
        });

        const result = await this._openDiceTray(results, gift.name);

        await rollingMsg.delete();
        this._rolling = false;
        if (result.action === "cancel") return;

        const wounds = result.successes;

        // Mark gift as used
        gift.used = true;
        await this.actor.update({ "system.gifts": gifts });

        // Post result to chat
        const resultClass = wounds > 0 ? "success" : "failure";
        const resultBig = wounds > 0 ? wounds : "✗";
        const resultLabel = wounds > 0 ? "Wounds to All Targets" : "Missed";

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">${gift.name} — Area Attack</div>
            <div class="card-result ${resultClass}">
              <span class="card-result-number">${resultBig}</span>
              <span class="card-result-label">${resultLabel}</span>
            </div>
          </div>`,
        });

        // Load wounds into smart mouse — multi-target so GM can click each enemy
        if (wounds > 0) {
          SmartMouse.load({
            type: "wounds",
            wounds,
            source: gift.name,
            actorName: this.actor.name,
            multiTarget: true,
          });
        }

        // Re-render gifts sub-ring
        this._renderSubRing("gifts");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Impaling Mittelsein (doubleRanged) — activate for +1 range zone + 2 ranged attacks
      if (gift.effect === "doubleRanged" && !gift.used) {
        gift.used = true;
        await this.actor.update({ "system.gifts": gifts });

        const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Impaling Mittelsein!</div>
            <div class="sr-center-info-line">Range increased by 1 zone</div>
            <div class="sr-center-info-line">Make 2 Ranged Attacks against different targets</div>
          </div>`,
        });

        this._renderSubRing("gifts");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Wrath and Ruin (extraActions) — lose 2 vitality, get 2 extra attacks
      if (gift.effect === "extraActions" && !gift.used) {
        gift.used = true;
        const currentVit = this.actor.system.vitality.value;
        await this.actor.update({
          "system.gifts": gifts,
          "system.vitality.value": Math.max(0, currentVit - 2),
        });

        const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Wrath and Ruin!</div>
            <div class="sr-center-info-line">Lost 2 Vitality — now at ${Math.max(0, currentVit - 2)}</div>
            <div class="sr-center-info-line">Make 2 Attack Actions this turn</div>
          </div>`,
        });

        this._renderSubRing("gifts");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Generic toggle — click to use, click again to undo (misclick reset)
      gift.used = !gift.used;
      await this.actor.update({ "system.gifts": gifts });

      if (gift.used) {
        // Post usage to chat
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card"><div class="sr-card-name">${this.actor.name}</div><div class="sr-card-action">Used ${gift.name}</div><div class="sr-center-info-line">${gift.rules}</div></div>`,
        });
      }

      // Re-render gifts sub-ring to update visual state
      this._renderSubRing("gifts");
      this.element.offsetHeight;
      this.element.classList.add("open");
      return;
    }

    // Seidr — Galdrar spells
    if (categoryId === "seidr" && ["ur", "oss", "kaun"].includes(item.id)) {
      const galdrUsed = this.actor.system.seidr.galdrar?.[item.id]?.used;
      if (galdrUsed) return;

      // Ur — area attack, 7 dice
      if (item.id === "ur") {
        if (this._rolling) return;
        this._rolling = true;

        const roll = await new Roll("7d6").evaluate();
        const results = roll.terms[0].results.map(r => r.result);
        const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;

        const rollingMsg = await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card sr-rolling-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Galdr: Ur</div>
            <div class="sr-rolling-status">Casting...</div>
          </div>`,
        });

        const result = await this._openDiceTray(results, "Galdr: Ur");

        await rollingMsg.delete();
        this._rolling = false;
        if (result.action === "cancel") return;

        const wounds = result.successes;

        // Mark galdr as used
        await this.actor.update({ [`system.seidr.galdrar.${item.id}.used`]: true });

        const resultClass = wounds > 0 ? "success" : "failure";
        const resultBig = wounds > 0 ? wounds : "✗";
        const resultLabel = wounds > 0 ? "Wounds to All Targets" : "Missed";

        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Galdr: Ur — Area Attack</div>
            <div class="card-result ${resultClass}">
              <span class="card-result-number">${resultBig}</span>
              <span class="card-result-label">${resultLabel}</span>
            </div>
          </div>`,
        });

        if (wounds > 0) {
          SmartMouse.load({
            type: "wounds",
            wounds,
            source: "Galdr: Ur",
            actorName: this.actor.name,
            multiTarget: true,
          });
        }

        this._renderSubRing("seidr");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Kaun — heal 2 wounds, load into smart mouse
      if (item.id === "kaun") {
        await this.actor.update({ [`system.seidr.galdrar.kaun.used`]: true });

        const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Galdr: Kaun — Healing</div>
            <div class="card-result success">
              <span class="card-result-number">+2</span>
              <span class="card-result-label">Vitality to target</span>
            </div>
          </div>`,
        });

        SmartMouse.load({
          type: "healing",
          healing: 2,
          source: "Galdr: Kaun",
          actorName: this.actor.name,
        });

        this._renderSubRing("seidr");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Oss — walk on water/thin ice for remainder of encounter
      await this.actor.update({ [`system.seidr.galdrar.oss.used`]: true });
      const portraitSrcOss = this.actor.img || this.actor.prototypeToken?.texture?.src;
      ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: `<div class="sr-card">
          <div class="sr-card-portrait"><img src="${portraitSrcOss}" alt="${this.actor.name}"></div>
          <div class="sr-card-name">${this.actor.name}</div>
          <div class="sr-card-action">Galdr: Oss</div>
          <div class="sr-center-info-line">Can move on water and thin ice</div>
          <div class="sr-center-info-line">Lasts until end of encounter</div>
        </div>`,
      });
      this._renderSubRing("seidr");
      this.element.offsetHeight;
      this.element.classList.add("open");
      return;
    }

    // Runes category — armor toggle + rune uses
    if (categoryId === "runes") {
      // Armor toggle
      if (item.id === "armor") {
        await this.actor.update({ "system.armored": !this.actor.system.armored });
        this._renderSubRing("runes");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // All rune uses require at least 1 rune
      const runeCount = this.actor.system.runes?.count ?? 0;
      if (runeCount < 1) return;
      const portraitSrc = this.actor.img || this.actor.prototypeToken?.texture?.src;

      // Runic Fury — roll 10 dice on next attack
      if (item.id === "runic-fury") {
        await this.actor.update({ "system.runes.count": runeCount - 1 });
        RingMenu._runicFuryActive = true;
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Runic Fury!</div>
            <div class="sr-center-info-line">Next attack rolls 10 dice</div>
          </div>`,
        });
        this._renderSubRing("runes");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Recover — full vitality
      if (item.id === "recover") {
        await this.actor.update({ "system.runes.count": runeCount - 1, "system.vitality.value": this.actor.system.vitality.max });
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Rune: Recover</div>
            <div class="sr-center-info-line">Vitality fully restored</div>
          </div>`,
        });
        this._renderSubRing("runes");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }

      // Make an Offering — spend rune, narrative reward from GM
      if (item.id === "offering") {
        await this.actor.update({ "system.runes.count": runeCount - 1 });
        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          content: `<div class="sr-card">
            <div class="sr-card-portrait"><img src="${portraitSrc}" alt="${this.actor.name}"></div>
            <div class="sr-card-name">${this.actor.name}</div>
            <div class="sr-card-action">Make an Offering</div>
            <div class="sr-center-info-line">Rune shattered for ${this.actor.system.alignment?.divinity || "the gods"}</div>
            <div class="sr-center-info-line">GM awards a narrative reward</div>
          </div>`,
        });
        this._renderSubRing("runes");
        this.element.offsetHeight;
        this.element.classList.add("open");
        return;
      }
    }
  }

  /**
   * Open a creed pip ring — 5 pips in a circle around the creed icon.
   * Click a pip to set value. Center shows creed name + evoke button.
   */
  _openCreedRing(creedId) {
    this.element.innerHTML = "";
    this.state = "sub";
    this.activeCategory = "creeds";

    // Backdrop
    this._renderBackdrop();

    const creed = this.actor.system.creeds?.[creedId];
    if (!creed) return;

    const label = creedId.charAt(0).toUpperCase() + creedId.slice(1);
    const currentValue = creed.value;
    const evoked = creed.evoked;

    // Center — creed name, value, and evoke button
    const center = document.createElement("div");
    center.classList.add("sr-ring-center", "sr-center-info");
    center.innerHTML = `
      <div class="sr-center-info-title">${label}</div>
      <div class="sr-center-info-line">${currentValue}/5</div>
      ${!evoked && currentValue > 0
        ? `<button type="button" class="sr-creed-evoke-btn">EVOKE</button>`
        : evoked
          ? `<div class="sr-center-info-line" style="color: #e84040;">Evoked</div>`
          : ""}
    `;

    // Evoke button handler
    const evokeBtn = center.querySelector(".sr-creed-evoke-btn");
    if (evokeBtn) {
      evokeBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        // Deduct 1 pip and mark evoked
        const newVal = Math.max(0, currentValue - 1);
        await this.actor.update({
          [`system.creeds.${creedId}.value`]: newVal,
          [`system.creeds.${creedId}.evoked`]: true,
        });

        // Wrath — enable inactive gifts for this round
        if (creedId === "wrath") {
          RingMenu._wrathActive = true;
          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card">
              <div class="sr-card-name">${this.actor.name}</div>
              <div class="sr-card-action">Evoked Wrath</div>
              <div class="sr-center-info-line">Inactive Gifts unlocked for this round</div>
            </div>`,
          });
        } else {
          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            content: `<div class="sr-card">
              <div class="sr-card-name">${this.actor.name}</div>
              <div class="sr-card-action">Evoked ${label}</div>
              <div class="sr-center-info-line">Reroll bonus active</div>
            </div>`,
          });
        }
        // Re-open with updated data
        this._openCreedRing(creedId);
        this.element.offsetHeight;
        this.element.classList.add("open");
      });
    }
    this.element.appendChild(center);

    // 5 pips in a circle
    for (let i = 1; i <= 5; i++) {
      const angle = ((i - 1) / 5) * 360 - 90;
      const rad = (angle * Math.PI) / 180;
      const radius = 80;
      const x = Math.cos(rad) * radius;
      const y = Math.sin(rad) * radius;

      const pip = document.createElement("div");
      pip.classList.add("sr-ring-item");
      pip.style.setProperty("--x", `${x}px`);
      pip.style.setProperty("--y", `${y}px`);

      const icon = document.createElement("div");
      icon.classList.add("sr-ring-icon", "sub", "sr-creed-pip-icon");
      if (i <= currentValue) {
        icon.classList.add("sr-creed-pip-filled");
      } else {
        icon.classList.add("sr-creed-pip-empty");
      }
      icon.innerHTML = `<i class="fa-solid fa-diamond"></i>`;
      pip.appendChild(icon);

      pip.addEventListener("click", async (e) => {
        e.stopPropagation();
        // Toggle: clicking current value clears to one below, otherwise sets to this pip
        const newVal = (i === currentValue) ? i - 1 : i;
        await this.actor.update({ [`system.creeds.${creedId}.value`]: newVal });
        this._openCreedRing(creedId);
        this.element.offsetHeight;
        this.element.classList.add("open");
      });

      this.element.appendChild(pip);
    }

    // Back button
    const back = this._createRingItemAt(
      { id: "back", label: "Back", icon: "fa-solid fa-chevron-left", color: "var(--sr-leather-light)" },
      0, 130, "sub"
    );
    back.addEventListener("click", (e) => {
      e.stopPropagation();
      this._renderSubRing("creeds");
      this.element.offsetHeight;
      this.element.classList.add("open");
    });
    this.element.appendChild(back);

    this.element.offsetHeight;
    this.element.classList.add("open");
  }

  /* ---------------------------------------- */
  /*  Event Handlers                          */
  /* ---------------------------------------- */

  _handleKeyDown(e) {
    if (this._diceTray) return;
    if (e.key === "Escape") {
      if (this.state === "sub") {
        this._renderMain();
        this.element.offsetHeight;
      this.element.classList.add("open");
      } else {
        this.close();
      }
    }
  }

  _handleClickOutside(e) {
    // While dice tray is open, block all outside closes
    if (this._diceTray) return;
    // Don't close if clicking on Foundry app windows (sheets, sidebars, etc.)
    if (e.target.closest(".app, .application, #sidebar, #ui-top, #ui-bottom")) return;
    if (this.element && !this.element.contains(e.target)) {
      this.close();
    }
  }

  _handleActorUpdate(actor) {
    if (actor.id !== this.actor.id) return;
    if (!this.element) return;
    // Re-render current view with fresh data
    if (this.state === "sub" && this.activeCategory) {
      this._renderSubRing(this.activeCategory);
    } else {
      this._renderMain();
    }
    this.element.offsetHeight;
    this.element.classList.add("open");
  }

  /* ---------------------------------------- */
  /*  Close / Cleanup                         */
  /* ---------------------------------------- */

  close() {
    this._hideCenterInfo();
    this._closeDiceTray();
    if (!this.element) return;

    // Restore token visibility — clear flag so _refreshVisibility stops fading
    this.token.ringMenuOpen = false;
    if (this.token.mesh) this.token.mesh.alpha = 1;

    this.element.classList.remove("open");
    this.element.classList.add("closing");

    // Remove after animation
    setTimeout(() => {
      this.element?.remove();
      this.element = null;
    }, 200);

    // Cleanup listeners
    document.removeEventListener("keydown", this._onKeyDown);
    document.removeEventListener("pointerdown", this._onClickOutside);
    canvas.stage?.off("moved", this._onCanvasPan);
    Hooks.off("canvasPan", this._onCanvasPan);
    Hooks.off("updateActor", this._onActorUpdate);

    if (RingMenu._instance === this) RingMenu._instance = null;
  }
}
