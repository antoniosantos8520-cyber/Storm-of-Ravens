/**
 * GM Tools Sheet — master control panel for managing players and areas.
 * Auto-detects champion tokens, provides vitality adjustment, resets, and area management.
 */

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export default class GMToolsSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: ["storm-of-ravens", "sr-gmtools-app"],
    position: { width: 480, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: false },
    dragDrop: [{ dragSelector: ".sr-area-letter", dropSelector: null }],
  };

  static PARTS = {
    sheet: {
      template: "systems/storm-of-ravens/templates/gmtools-sheet.hbs",
    },
  };

  /** Cache for generated area letter images */
  static _areaImageCache = new Map();

  _activeTab = "players";

  /** Cache hook entries for cleanup: [{event, id}] */
  _hookEntries = [];

  /* ---------------------------------------- */
  /*  Context                                 */
  /* ---------------------------------------- */

  async _prepareContext(options) {
    const champions = this._getSceneChampions();
    return {
      activeTab: this._activeTab,
      champions,
    };
  }

  /** Find all champion actors with tokens on the current scene */
  _getSceneChampions() {
    const scene = game.scenes?.active;
    if (!scene) return [];

    const seen = new Set();
    const champions = [];

    for (const token of scene.tokens) {
      const actor = token.actor;
      if (!actor || actor.type !== "champion") continue;
      if (seen.has(actor.id)) continue;
      seen.add(actor.id);

      const sys = actor.system;
      const gifts = sys.gifts ?? [];
      const creeds = sys.creeds ?? {};

      champions.push({
        id: actor.id,
        name: actor.name,
        img: actor.img,
        vitality: sys.vitality,
        defense: sys.defense?.value ?? 0,
        armored: sys.armored ?? false,
        qualities: sys.qualities,
        gifts: gifts.map((g, i) => ({
          index: i,
          name: g.name,
          used: g.used,
          disabled: g.disabled ?? false,
          slot: g.slot,
        })),
        creeds: Object.entries(creeds)
          .map(([key, c]) => ({
            key,
            label: key.charAt(0).toUpperCase() + key.slice(1),
            value: c.value,
            evoked: c.evoked,
          })),
        shock: sys.shock ?? {},
        seidr: sys.seidr ?? {},
        hasRune: (sys.runes?.count ?? 0) > 0,
      });
    }

    return champions;
  }

  /* ---------------------------------------- */
  /*  Render & Listeners                      */
  /* ---------------------------------------- */

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;

    // Vitality bar widths
    html.querySelectorAll(".sr-gm-vit-bar-fill").forEach(el => {
      const pct = Math.round((parseInt(el.dataset.vit) / parseInt(el.dataset.max)) * 100);
      el.style.width = `${pct}%`;
    });

    // Tab buttons
    html.querySelectorAll(".sr-gm-tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        this._activeTab = btn.dataset.tab;
        this._activateTab(html, btn.dataset.tab);
      });
    });
    this._activateTab(html, this._activeTab);

    // --- Player tab listeners ---
    this._bindPlayerListeners(html);

    // --- Area tab listeners ---
    this._renderAreaPalette(html);
    this._renderAreaMatrix(html);
    this._renderAreaSettings(html);
    this._bindAreaListeners(html);

    // Register hooks for auto-refresh
    this._clearHooks();
    this._hookEntries.push(
      { event: "updateActor", id: Hooks.on("updateActor", (actor) => { if (actor.type === "champion") this.render(); }) },
      { event: "createToken", id: Hooks.on("createToken", () => this.render()) },
      { event: "deleteToken", id: Hooks.on("deleteToken", () => this.render()) },
    );
  }

  _activateTab(html, tab) {
    html.querySelectorAll(".sr-gm-tab-page").forEach(p => p.hidden = p.dataset.tab !== tab);
    html.querySelectorAll(".sr-gm-tab-btn").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
  }

  /* ---------------------------------------- */
  /*  Player Tab Listeners                    */
  /* ---------------------------------------- */

  _bindPlayerListeners(html) {
    // Vitality adjust buttons
    html.querySelectorAll("[data-action='vit-down'], [data-action='vit-up']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const actorId = btn.closest("[data-actor-id]").dataset.actorId;
        const actor = game.actors.get(actorId);
        if (!actor) return;
        const delta = btn.dataset.action === "vit-up" ? 1 : -1;
        const newVal = Math.clamp(actor.system.vitality.value + delta, 0, actor.system.vitality.max);
        await actor.update({ "system.vitality.value": newVal });
      });
    });

    // Vitality direct input
    html.querySelectorAll(".sr-gm-vit-input").forEach(input => {
      input.addEventListener("change", async () => {
        const actorId = input.closest("[data-actor-id]").dataset.actorId;
        const actor = game.actors.get(actorId);
        if (!actor) return;
        const newVal = Math.clamp(parseInt(input.value) || 0, 0, actor.system.vitality.max);
        await actor.update({ "system.vitality.value": newVal });
      });
    });

    // Reset Turn
    html.querySelectorAll("[data-action='reset-turn']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const actor = game.actors.get(btn.closest("[data-actor-id]").dataset.actorId);
        if (!actor) return;
        const updates = {};
        (actor.system.gifts ?? []).forEach((g, i) => { updates[`system.gifts.${i}.used`] = false; });
        for (const key of Object.keys(actor.system.seidr?.galdrar ?? {})) {
          updates[`system.seidr.galdrar.${key}.used`] = false;
        }
        await actor.update(updates);
        ui.notifications.info(`${actor.name} — Turn reset`);
      });
    });

    // Reset Chapter
    html.querySelectorAll("[data-action='reset-chapter']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const actor = game.actors.get(btn.closest("[data-actor-id]").dataset.actorId);
        if (!actor) return;
        const updates = {
          "system.vitality.value": actor.system.vitality.max,
          "system.shock.atDeathsDoor": false,
          "system.shock.might": false, "system.shock.poise": false,
          "system.shock.wisdom": false, "system.shock.cunning": false,
        };
        (actor.system.gifts ?? []).forEach((g, i) => { updates[`system.gifts.${i}.used`] = false; });
        for (const key of Object.keys(actor.system.creeds ?? {})) {
          updates[`system.creeds.${key}.evoked`] = false;
        }
        for (const key of Object.keys(actor.system.seidr?.galdrar ?? {})) {
          updates[`system.seidr.galdrar.${key}.used`] = false;
        }
        await actor.update(updates);
        ui.notifications.info(`${actor.name} — Chapter reset`);
      });
    });

    // Reset Shock
    html.querySelectorAll("[data-action='reset-shock']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const actor = game.actors.get(btn.closest("[data-actor-id]").dataset.actorId);
        if (!actor) return;
        await actor.update({
          "system.shock.atDeathsDoor": false,
          "system.shock.might": false, "system.shock.poise": false,
          "system.shock.wisdom": false, "system.shock.cunning": false,
        });
        ui.notifications.info(`${actor.name} — Shock cleared`);
      });
    });

    // Toggle Rune
    html.querySelectorAll("[data-action='toggle-rune']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const actor = game.actors.get(btn.closest("[data-actor-id]").dataset.actorId);
        if (!actor) return;
        const has = (actor.system.runes?.count ?? 0) > 0;
        await actor.update({ "system.runes.count": has ? 0 : 1 });
        ui.notifications.info(`${actor.name} — ${has ? "Rune revoked" : "Rune awarded"}`);
      });
    });

    // Creed +/-
    html.querySelectorAll("[data-action='creed-up'], [data-action='creed-down']").forEach(btn => {
      btn.addEventListener("click", async () => {
        const card = btn.closest("[data-actor-id]");
        const actor = game.actors.get(card.dataset.actorId);
        if (!actor) return;
        const creedKey = btn.closest("[data-creed]").dataset.creed;
        const cur = actor.system.creeds?.[creedKey]?.value ?? 0;
        const delta = btn.dataset.action === "creed-up" ? 1 : -1;
        const newVal = Math.max(0, Math.min(5, cur + delta));
        if (newVal !== cur) {
          await actor.update({ [`system.creeds.${creedKey}.value`]: newVal });
        }
      });
    });

    // Reset All Turns
    html.querySelector("[data-action='reset-all-turns']")?.addEventListener("click", async () => {
      for (const ch of this._getSceneChampions()) {
        const actor = game.actors.get(ch.id);
        if (!actor) continue;
        const updates = {};
        (actor.system.gifts ?? []).forEach((g, i) => { updates[`system.gifts.${i}.used`] = false; });
        for (const key of Object.keys(actor.system.seidr?.galdrar ?? {})) {
          updates[`system.seidr.galdrar.${key}.used`] = false;
        }
        await actor.update(updates);
      }
      ui.notifications.info("All players — Turn reset");
    });

    // Reset All Chapters
    html.querySelector("[data-action='reset-all-chapters']")?.addEventListener("click", async () => {
      for (const ch of this._getSceneChampions()) {
        const actor = game.actors.get(ch.id);
        if (!actor) continue;
        const updates = {
          "system.vitality.value": actor.system.vitality.max,
          "system.shock.atDeathsDoor": false,
          "system.shock.might": false, "system.shock.poise": false,
          "system.shock.wisdom": false, "system.shock.cunning": false,
        };
        (actor.system.gifts ?? []).forEach((g, i) => { updates[`system.gifts.${i}.used`] = false; });
        for (const key of Object.keys(actor.system.creeds ?? {})) {
          updates[`system.creeds.${key}.evoked`] = false;
        }
        for (const key of Object.keys(actor.system.seidr?.galdrar ?? {})) {
          updates[`system.seidr.galdrar.${key}.used`] = false;
        }
        await actor.update(updates);
      }
      ui.notifications.info("All players — Chapter reset");
    });
  }

  /* ---------------------------------------- */
  /*  Area Tab — Palette                      */
  /* ---------------------------------------- */

  /** Generate a circular area marker image with a letter */
  _generateAreaLetterImage(letter, size = 60) {
    const cacheKey = `${letter}-${size}`;
    if (GMToolsSheet._areaImageCache.has(cacheKey)) {
      return GMToolsSheet._areaImageCache.get(cacheKey);
    }

    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    // Dark circle
    ctx.fillStyle = "#1a1210";
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // Crimson border
    ctx.strokeStyle = "#8b1a1a";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bone letter
    ctx.fillStyle = "#f5eed6";
    ctx.font = `bold ${Math.floor(size * 0.5)}px Cinzel, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, size / 2, size / 2 + 1);

    const img = new Image();
    img.src = c.toDataURL();
    GMToolsSheet._areaImageCache.set(cacheKey, img);
    return img;
  }

  /** Render A-Z letter palette into .sr-area-palette */
  _renderAreaPalette(html) {
    const container = html.querySelector(".sr-area-palette");
    if (!container) return;

    const areaData = canvas?.scene?.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    const placed = new Set(Object.keys(areaData.areas));
    const losBlockers = new Set(areaData.losBlockers || []);
    const losOpen = new Set(areaData.losOpen || []);

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    let paletteHTML = "";

    for (const letter of letters) {
      const isPlaced = placed.has(letter);
      const isBlocker = losBlockers.has(letter);
      const isOpen = losOpen.has(letter);
      let cls = "sr-area-letter";
      if (isPlaced) cls += " placed";
      if (isBlocker) cls += " los-blocker";
      if (isOpen) cls += " los-open";
      let title = isPlaced ? `${letter} (on scene)` : `Drag ${letter} to scene`;
      if (isBlocker) title += " — blocks LOS";
      if (isOpen) title += " — open LOS";
      paletteHTML += `<div class="${cls}" data-label="${letter}" draggable="true" title="${title}">${letter}</div>`;
    }

    container.innerHTML = paletteHTML;

    // Bind drag start on letters
    container.querySelectorAll(".sr-area-letter:not(.placed)").forEach(el => {
      el.addEventListener("dragstart", (e) => {
        const label = el.dataset.label;
        e.dataTransfer.setData("text/plain", JSON.stringify({
          type: "SRAreaMarker",
          label,
        }));
        const dragImg = this._generateAreaLetterImage(label, 60);
        e.dataTransfer.setDragImage(dragImg, 30, 30);
      });
    });
  }

  /* ---------------------------------------- */
  /*  Area Tab — Connection Matrix            */
  /* ---------------------------------------- */

  /** Render connection matrix into .sr-area-matrix-container */
  _renderAreaMatrix(html) {
    const container = html.querySelector(".sr-area-matrix-container");
    if (!container) return;

    const areaData = canvas?.scene?.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    const labels = Object.keys(areaData.areas).sort();
    const losBlockers = new Set(areaData.losBlockers || []);
    const losOpen = new Set(areaData.losOpen || []);

    if (labels.length < 2) {
      container.innerHTML = '<p class="sr-area-empty">Place at least 2 area markers to define connections.</p>';
      return;
    }

    // Build connection set for fast lookup
    const connSet = new Set();
    for (const [a, b] of areaData.connections) {
      connSet.add(`${a}-${b}`);
      connSet.add(`${b}-${a}`);
    }

    // Build table
    let t = '<table class="sr-area-matrix"><thead><tr><th></th>';
    for (const col of labels) {
      const cls = losBlockers.has(col) ? " los-blocker" : losOpen.has(col) ? " los-open" : "";
      t += `<th class="sr-area-matrix-header${cls}" data-label="${col}">${col}</th>`;
    }
    t += "</tr></thead><tbody>";

    for (const row of labels) {
      const cls = losBlockers.has(row) ? " los-blocker" : losOpen.has(row) ? " los-open" : "";
      t += `<tr><td class="sr-area-matrix-label${cls}" data-label="${row}">${row}</td>`;
      for (const col of labels) {
        if (row === col) {
          t += '<td class="sr-area-matrix-cell self">\u2014</td>';
        } else {
          const connected = connSet.has(`${row}-${col}`);
          t += `<td class="sr-area-matrix-cell clickable${connected ? " connected" : ""}" data-from="${row}" data-to="${col}">${connected ? "\u25CF" : "\u00B7"}</td>`;
        }
      }
      t += "</tr>";
    }
    t += '</tbody></table>';
    t += '<p class="sr-area-hint">Left-click: path · Right-click letter: cycle LOS (blocked / open)</p>';

    container.innerHTML = t;

    // Bind click — toggle connections
    container.querySelectorAll(".sr-area-matrix-cell.clickable").forEach(cell => {
      cell.addEventListener("click", (e) => this._onToggleConnection(e));
    });

    // Bind right-click — cycle LOS
    container.querySelectorAll(".sr-area-matrix-header, .sr-area-matrix-label").forEach(el => {
      el.addEventListener("contextmenu", (e) => this._onToggleAreaLOS(e));
    });
  }

  /** Toggle a connection between two areas */
  async _onToggleConnection(event) {
    event.preventDefault();
    const cell = event.currentTarget;
    const from = cell.dataset.from;
    const to = cell.dataset.to;
    if (!from || !to || from === to) return;

    const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    const pair = [from, to].sort();
    const pairKey = `${pair[0]}-${pair[1]}`;

    const idx = areaData.connections.findIndex(([a, b]) => {
      const s = [a, b].sort();
      return `${s[0]}-${s[1]}` === pairKey;
    });

    if (idx >= 0) {
      areaData.connections.splice(idx, 1);
    } else {
      areaData.connections.push(pair);
    }

    await canvas.scene.setFlag("storm-of-ravens", "areaData", areaData);
    this._renderAreaMatrix(this.element);
  }

  /** Cycle LOS state: Normal → Blocked → Open → Normal */
  async _onToggleAreaLOS(event) {
    event.preventDefault();
    const label = event.currentTarget.dataset.label;
    if (!label || !canvas?.scene) return;

    const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    if (!areaData.losBlockers) areaData.losBlockers = [];
    if (!areaData.losOpen) areaData.losOpen = [];

    const isBlocked = areaData.losBlockers.includes(label);
    const isOpen = areaData.losOpen.includes(label);

    if (!isBlocked && !isOpen) {
      areaData.losBlockers.push(label);
    } else if (isBlocked) {
      areaData.losBlockers.splice(areaData.losBlockers.indexOf(label), 1);
      areaData.losOpen.push(label);
    } else {
      areaData.losOpen.splice(areaData.losOpen.indexOf(label), 1);
    }

    await canvas.scene.setFlag("storm-of-ravens", "areaData", areaData);
    this._renderAreaMatrix(this.element);
    this._renderAreaPalette(this.element);
  }

  /* ---------------------------------------- */
  /*  Area Tab — Settings (Grid Size)         */
  /* ---------------------------------------- */

  /** Render per-area grid size settings */
  _renderAreaSettings(html) {
    const container = html.querySelector(".sr-area-settings-container");
    if (!container) return;

    const areaData = canvas?.scene?.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    const labels = Object.keys(areaData.areas).sort();

    if (labels.length === 0) {
      container.innerHTML = '<p class="sr-area-empty">No area markers placed.</p>';
      return;
    }

    let s = '<div class="sr-area-settings-grid">';
    for (const label of labels) {
      const area = areaData.areas[label];
      const gw = area.gridW || 3;
      const gh = area.gridH || 3;
      s += `<div class="sr-area-settings-row" data-label="${label}">
        <span class="sr-area-settings-label">${label}</span>
        <label>W</label>
        <input type="number" class="sr-area-grid-input" data-dim="gridW" value="${gw}" min="1" max="20">
        <label>H</label>
        <input type="number" class="sr-area-grid-input" data-dim="gridH" value="${gh}" min="1" max="20">
      </div>`;
    }
    s += "</div>";
    container.innerHTML = s;

    // Bind change
    container.querySelectorAll(".sr-area-grid-input").forEach(input => {
      input.addEventListener("change", async () => {
        const row = input.closest(".sr-area-settings-row");
        const label = row.dataset.label;
        const dim = input.dataset.dim;
        const val = Math.clamp(parseInt(input.value) || 3, 1, 20);
        const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData");
        if (!areaData?.areas?.[label]) return;
        areaData.areas[label][dim] = val;
        await canvas.scene.setFlag("storm-of-ravens", "areaData", areaData);
      });
    });
  }

  /* ---------------------------------------- */
  /*  Area Tab — Button Listeners             */
  /* ---------------------------------------- */

  _bindAreaListeners(html) {
    // Connect — draw boxes and lines on canvas
    html.querySelector("[data-action='area-connect']")?.addEventListener("click", async (e) => {
      e.preventDefault();
      await this._drawAreaConnections();
    });

    // Clear Lines
    html.querySelector("[data-action='area-clear-lines']")?.addEventListener("click", async (e) => {
      e.preventDefault();
      await this._clearAreaDrawings();
      ui.notifications.info("Area drawings cleared.");
    });

    // Lock/Unlock
    html.querySelector("[data-action='area-lock']")?.addEventListener("click", async (e) => {
      e.preventDefault();
      await this._toggleAreaLock(html);
    });

    // Reset — delete tokens, drawings, and flag data
    html.querySelector("[data-action='area-reset']")?.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!canvas?.scene) return;

      // Collect area marker token IDs from scene flags
      const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || {};
      const tokenIds = Object.values(areaData.areas || {})
        .map(a => a.tokenId)
        .filter(id => id && canvas.scene.tokens.get(id));

      // Delete area marker tokens
      if (tokenIds.length > 0) {
        await canvas.scene.deleteEmbeddedDocuments("Token", tokenIds);
      }

      // Clear drawn connection lines
      await this._clearAreaDrawings();

      // Clear flag data
      await canvas.scene.unsetFlag("storm-of-ravens", "areaData");
      ui.notifications.info("Area markers, lines, and data reset.");
      this.render();
    });

    // Update lock button state
    this._updateAreaLockButton(html);
  }

  /* ---------------------------------------- */
  /*  Area Tab — Drawing & Lock               */
  /* ---------------------------------------- */

  /** Draw bounding boxes and connection lines on canvas */
  async _drawAreaConnections() {
    if (!canvas?.scene) return;

    const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
    const areas = areaData.areas;
    const connections = areaData.connections;

    if (Object.keys(areas).length === 0) {
      ui.notifications.warn("No area markers on this scene.");
      return;
    }

    await this._clearAreaDrawings();

    const drawings = [];
    const gridSize = canvas.grid.size;

    // Bounding boxes
    for (const [label, info] of Object.entries(areas)) {
      const tok = canvas.tokens.get(info.tokenId);
      if (!tok) continue;
      const cx = tok.x + tok.w / 2;
      const cy = tok.y + tok.h / 2;
      const boxW = (info.gridW || 3) * gridSize;
      const boxH = (info.gridH || 3) * gridSize;
      const x1 = cx - boxW / 2;
      const y1 = cy - boxH / 2;
      const x2 = cx + boxW / 2;
      const y2 = cy + boxH / 2;

      drawings.push({
        type: "p",
        x: 0, y: 0,
        shape: { type: "p", points: [x1, y1, x2, y1, x2, y2, x1, y2, x1, y1] },
        fillType: 1, fillColor: "#cccccc", fillAlpha: 0.15,
        strokeWidth: 3, strokeColor: "#000000", strokeAlpha: 0.8,
        z: 0, overhead: false,
        flags: { "storm-of-ravens": { areaLine: true } },
      });
    }

    // Connection lines
    for (const [a, b] of connections) {
      const tokA = canvas.tokens.get(areas[a]?.tokenId);
      const tokB = canvas.tokens.get(areas[b]?.tokenId);
      if (!tokA || !tokB) continue;

      const ax = tokA.x + tokA.w / 2;
      const ay = tokA.y + tokA.h / 2;
      const bx = tokB.x + tokB.w / 2;
      const by = tokB.y + tokB.h / 2;

      const halfWA = ((areas[a].gridW || 3) * gridSize) / 2;
      const halfHA = ((areas[a].gridH || 3) * gridSize) / 2;
      const startPt = this._clipToBox(ax, ay, bx, by, halfWA, halfHA);

      const halfWB = ((areas[b].gridW || 3) * gridSize) / 2;
      const halfHB = ((areas[b].gridH || 3) * gridSize) / 2;
      const endPt = this._clipToBox(bx, by, ax, ay, halfWB, halfHB);

      drawings.push({
        type: "p",
        x: 0, y: 0,
        shape: { type: "p", points: [startPt.x, startPt.y, endPt.x, endPt.y] },
        strokeWidth: 5, strokeColor: "#ffffff", strokeAlpha: 0.7,
        fillType: 0, z: 1, overhead: false,
        flags: { "storm-of-ravens": { areaLine: true } },
      });
    }

    if (drawings.length > 0) {
      await canvas.scene.createEmbeddedDocuments("Drawing", drawings);
    }
    ui.notifications.info(`Connected: ${Object.keys(areas).length} areas, ${connections.length} links.`);
  }

  /** Clip a line from center toward target to the edge of a bounding box */
  _clipToBox(cx, cy, tx, ty, halfW, halfH) {
    const dx = tx - cx;
    const dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };

    let t = Infinity;
    if (dx !== 0) {
      const tX = (dx > 0 ? halfW : -halfW) / dx;
      if (tX > 0) t = Math.min(t, tX);
    }
    if (dy !== 0) {
      const tY = (dy > 0 ? halfH : -halfH) / dy;
      if (tY > 0) t = Math.min(t, tY);
    }
    return { x: cx + dx * t, y: cy + dy * t };
  }

  /** Remove all area-related drawings from the scene */
  async _clearAreaDrawings() {
    if (!canvas?.scene) return;
    const ids = canvas.scene.drawings
      .filter(d => d.flags?.["storm-of-ravens"]?.areaLine)
      .map(d => d.id);
    if (ids.length > 0) {
      await canvas.scene.deleteEmbeddedDocuments("Drawing", ids);
    }
  }

  /** Toggle lock/unlock on all area marker tokens */
  async _toggleAreaLock(html) {
    if (!canvas?.scene) return;

    const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {} };
    const tokenIds = Object.values(areaData.areas).map(a => a.tokenId).filter(Boolean);
    if (tokenIds.length === 0) {
      ui.notifications.warn("No area markers to lock.");
      return;
    }

    const currentlyLocked = canvas.scene.getFlag("storm-of-ravens", "areasLocked") || false;
    const newLocked = !currentlyLocked;

    const updates = tokenIds
      .filter(id => canvas.scene.tokens.get(id))
      .map(id => ({ _id: id, locked: newLocked }));

    if (updates.length > 0) {
      await canvas.scene.updateEmbeddedDocuments("Token", updates);
    }
    await canvas.scene.setFlag("storm-of-ravens", "areasLocked", newLocked);

    this._updateAreaLockButton(html);
    ui.notifications.info(`Area markers ${newLocked ? "locked" : "unlocked"}.`);
  }

  /** Update lock button appearance */
  _updateAreaLockButton(html) {
    if (!canvas?.scene) return;
    const locked = canvas.scene.getFlag("storm-of-ravens", "areasLocked") || false;
    const btn = html.querySelector("[data-action='area-lock']");
    if (!btn) return;
    const icon = btn.querySelector("i");
    if (locked) {
      icon.className = "fa-solid fa-lock";
      btn.classList.add("active");
    } else {
      icon.className = "fa-solid fa-lock-open";
      btn.classList.remove("active");
    }
  }

  /* ---------------------------------------- */
  /*  Cleanup                                 */
  /* ---------------------------------------- */

  _clearHooks() {
    for (const { event, id } of this._hookEntries) Hooks.off(event, id);
    this._hookEntries = [];
  }

  close(options) {
    this._clearHooks();
    return super.close(options);
  }
}
