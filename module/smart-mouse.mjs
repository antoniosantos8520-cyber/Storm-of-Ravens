/**
 * Smart Mouse — carries roll results (wounds, effects, statuses) on the cursor.
 * GM shift+left-clicks a token to apply the loaded payload.
 *
 * RULES:
 * - Loading new ammo always replaces the current payload (auto-clears old).
 * - Single-target payloads clear after one application.
 * - Multi-target payloads (area attacks, etc.) persist until new ammo arrives.
 * - The indicator dynamically reflects the payload type:
 *     wounds  → number displayed
 *     spell   → spell name (future)
 *     effect  → effect name (future)
 *     status  → status name (future)
 * - The smart mouse knows what to do based on payload type — the GM just clicks.
 *
 * Usage:
 *   SmartMouse.load({ type: "wounds", wounds: 3, source: "Broadsword Attack", multiTarget: false });
 *   SmartMouse.load({ type: "wounds", wounds: 2, source: "Ur Galdr", multiTarget: true });
 */

export default class SmartMouse {
  /** @type {object|null} */
  static _payload = null;

  /** @type {HTMLElement|null} */
  static _indicator = null;

  /**
   * Load a payload into the smart mouse.
   * Always replaces whatever was previously loaded.
   *
   * @param {object} payload
   * @param {string} payload.type        — "wounds", "spell", "effect", "status" (expand later)
   * @param {number} [payload.wounds]    — wound count (for type "wounds")
   * @param {string} payload.source      — display label for origin (e.g. "Broadsword Attack")
   * @param {string} [payload.actorName] — who caused it
   * @param {boolean} [payload.multiTarget=false] — if true, stays loaded after each apply
   */
  static load(payload) {
    this._payload = { multiTarget: false, ...payload };
    this._showIndicator();
    console.log("Storm of Ravens | Smart Mouse loaded:", this._payload);
  }

  /** Clear the smart mouse. */
  static clear() {
    this._payload = null;
    this._hideIndicator();
  }

  /** @returns {object|null} Current payload without clearing. */
  static get payload() {
    return this._payload;
  }

  /**
   * Apply the loaded payload to a token's actor.
   * Called when GM shift+left-clicks a token.
   */
  static async apply(token) {
    if (!this._payload) return;
    if (!game.user.isGM) return;

    const actor = token.actor;
    if (!actor) return;

    const p = this._payload;

    // --- Wounds ---
    if (p.type === "wounds" && p.wounds > 0) {
      const currentVit = actor.system.vitality?.value ?? 0;
      const newVit = Math.max(0, currentVit - p.wounds);
      await actor.update({ "system.vitality.value": newVit });

      const portraitSrc = actor.img || actor.prototypeToken?.texture?.src;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ alias: "Storm of Ravens" }),
        content: `<div class="sr-card sr-damage-card">
          ${portraitSrc ? `<div class="sr-card-portrait"><img src="${portraitSrc}" alt="${actor.name}"></div>` : ""}
          <div class="sr-card-name">${actor.name}</div>
          <div class="sr-card-action">${p.source}</div>
          <div class="card-result failure">
            <span class="card-result-number">-${p.wounds}</span>
            <span class="card-result-label">Vitality (${currentVit} → ${newVit})</span>
          </div>
        </div>`,
      });
    }

    // --- Healing ---
    if (p.type === "healing" && p.healing > 0) {
      const currentVit = actor.system.vitality?.value ?? 0;
      const maxVit = actor.system.vitality?.max ?? 7;
      const newVit = Math.min(maxVit, currentVit + p.healing);
      const healed = newVit - currentVit;
      if (healed > 0) {
        await actor.update({ "system.vitality.value": newVit });
      }

      const portraitSrc = actor.img || actor.prototypeToken?.texture?.src;
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ alias: "Storm of Ravens" }),
        content: `<div class="sr-card">
          ${portraitSrc ? `<div class="sr-card-portrait"><img src="${portraitSrc}" alt="${actor.name}"></div>` : ""}
          <div class="sr-card-name">${actor.name}</div>
          <div class="sr-card-action">${p.source}</div>
          <div class="card-result success">
            <span class="card-result-number">+${healed}</span>
            <span class="card-result-label">Vitality (${currentVit} → ${newVit})</span>
          </div>
        </div>`,
      });
    }

    // Future: handle spell, effect, status types here

    // Multi-target stays loaded, single-target clears
    if (!p.multiTarget) {
      this.clear();
    }
  }

  /* ---------------------------------------- */
  /*  Cursor Indicator                        */
  /* ---------------------------------------- */

  static _showIndicator() {
    this._hideIndicator();
    const el = document.createElement("div");
    el.classList.add("sr-smart-mouse");

    const p = this._payload;
    // Dynamic display based on payload type
    if (p.type === "wounds") {
      el.innerHTML = `<span class="sr-sm-value">${p.wounds}</span>`;
    } else if (p.type === "healing") {
      el.classList.add("sr-sm-healing");
      el.innerHTML = `<span class="sr-sm-value">+${p.healing}</span>`;
    } else {
      el.textContent = p.source || "?";
    }

    document.body.appendChild(el);
    this._indicator = el;

    // Follow cursor
    this._onMouseMove = (e) => {
      el.style.left = `${e.clientX + 16}px`;
      el.style.top = `${e.clientY + 16}px`;
    };
    document.addEventListener("mousemove", this._onMouseMove);
  }

  static _hideIndicator() {
    if (this._indicator) {
      this._indicator.remove();
      this._indicator = null;
    }
    if (this._onMouseMove) {
      document.removeEventListener("mousemove", this._onMouseMove);
      this._onMouseMove = null;
    }
  }
}
