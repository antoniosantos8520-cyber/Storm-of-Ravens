/**
 * NPC Sheet — simple sidebar editor for NPC stat blocks.
 * Name, vitality, initiative, attacks, and special abilities.
 */

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export default class NpcSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: ["storm-of-ravens", "sr-npc-sheet-app"],
    position: { width: 420, height: 520 },
    window: { resizable: true },
    form: {
      submitOnChange: true,
    },
  };

  static PARTS = {
    sheet: {
      template: "systems/storm-of-ravens/templates/npc-sheet.hbs",
    },
  };

  /** Track active tab across re-renders */
  _activeTab = "stats";

  async _prepareContext(options) {
    const sys = this.actor.system;

    return {
      actor: this.actor,
      characterType: sys.characterType,
      vitality: sys.vitality,
      initiative: sys.initiative,
      attacks: sys.attacks ?? [],
      specials: sys.specials ?? [],
      biography: sys.biography,
      tokenSrc: this.actor.prototypeToken?.texture?.src || "icons/svg/mystery-man.svg",
      backdropSrc: sys.backdrop || "icons/svg/mystery-man.svg",
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;

    // Restore active tab
    this._activateTab(html, this._activeTab);

    // Tab click handlers
    html.querySelectorAll(".sr-npc-tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const tab = btn.dataset.tab;
        this._activeTab = tab;
        this._activateTab(html, tab);
      });
    });

    // Add special ability
    html.querySelector('[data-action="addSpecial"]')?.addEventListener("click", async () => {
      const specials = foundry.utils.deepClone(this.actor.system.specials ?? []);
      specials.push({ name: "", type: "melee", range: "touch", wounds: 0, rules: "", used: false, icon: "fa-solid fa-skull" });
      await this.actor.update({ "system.specials": specials });
    });

    // Delete special ability
    html.querySelectorAll('[data-action="deleteSpecial"]').forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = parseInt(btn.dataset.index);
        const specials = foundry.utils.deepClone(this.actor.system.specials ?? []);
        specials.splice(idx, 1);
        await this.actor.update({ "system.specials": specials });
      });
    });

    // Art picker buttons
    html.querySelectorAll(".sr-art-pick").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = btn.dataset.target;
        const current = target === "img" ? this.actor.img
          : target === "system.backdrop" ? this.actor.system.backdrop
          : this.actor.prototypeToken?.texture?.src;
        new FilePicker({
          type: "image",
          current,
          callback: (path) => this.actor.update({ [target]: path }),
        }).browse();
      });
    });
  }

  _activateTab(html, tab) {
    html.querySelectorAll(".sr-tab-page").forEach(p => p.hidden = p.dataset.tab !== tab);
    html.querySelectorAll(".sr-npc-tab-btn").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
  }
}
