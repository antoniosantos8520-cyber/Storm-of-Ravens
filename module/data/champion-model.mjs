/**
 * Data model for Champion actor type.
 * Defines the schema for all champion data — qualities, vitality, defense,
 * gifts, creeds, weapons, seidr, and combat state.
 */
export default class ChampionModel extends foundry.abstract.TypeDataModel {

  static defineSchema() {
    const fields = foundry.data.fields;

    return {
      // --- Qualities (dice pool sizes) ---
      qualities: new fields.SchemaField({
        might:   new fields.SchemaField({ value: new fields.NumberField({ initial: 5, integer: true, min: 1, max: 10 }) }),
        poise:   new fields.SchemaField({ value: new fields.NumberField({ initial: 5, integer: true, min: 1, max: 10 }) }),
        wisdom:  new fields.SchemaField({ value: new fields.NumberField({ initial: 5, integer: true, min: 1, max: 10 }) }),
        cunning: new fields.SchemaField({ value: new fields.NumberField({ initial: 5, integer: true, min: 1, max: 10 }) }),
      }),

      // --- Vitality ---
      vitality: new fields.SchemaField({
        value: new fields.NumberField({ initial: 7, integer: true, min: 0, max: 10 }),
        max:   new fields.NumberField({ initial: 7, integer: true, min: 1, max: 10 }),
      }),

      // --- Defense (dice pool) ---
      defense: new fields.SchemaField({
        value: new fields.NumberField({ initial: 5, integer: true, min: 0, max: 10 }),
      }),

      // --- Armor ---
      armored: new fields.BooleanField({ initial: false }),

      // --- Alignment ---
      alignment: new fields.SchemaField({
        divinity: new fields.StringField({ initial: "" }),
        tenets:   new fields.ArrayField(new fields.StringField()),
      }),

      // --- Gift Slots (array of 4) ---
      gifts: new fields.ArrayField(new fields.SchemaField({
        name:            new fields.StringField({ initial: "" }),
        slot:            new fields.NumberField({ integer: true, min: 1, max: 4 }),
        rules:           new fields.StringField({ initial: "" }),
        favoredQuality:  new fields.StringField({ initial: "might" }),
        timing:          new fields.StringField({ initial: "" }),
        used:            new fields.BooleanField({ initial: false }),
        icon:            new fields.StringField({ initial: "fa-solid fa-bolt" }),
        effect:          new fields.StringField({ initial: "" }),
      })),

      // --- Creeds ---
      creeds: new fields.SchemaField({
        honor:    new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        glory:    new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        charity:  new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        sagacity: new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        craft:    new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        wrath:    new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
        fate:     new fields.SchemaField({ value: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 5 }), evoked: new fields.BooleanField({ initial: false }) }),
      }),

      // --- Weapons (max 2) ---
      weapons: new fields.ArrayField(new fields.SchemaField({
        name:   new fields.StringField({ initial: "" }),
        type:   new fields.StringField({ initial: "melee" }),
        range:  new fields.StringField({ initial: "touch" }),
        rules:  new fields.StringField({ initial: "" }),
        icon:   new fields.StringField({ initial: "fa-solid fa-sword" }),
        effect: new fields.StringField({ initial: "" }),
      })),

      // --- Seidr ---
      seidr: new fields.SchemaField({
        runeWise: new fields.BooleanField({ initial: false }),
        galdrar: new fields.SchemaField({
          ur:   new fields.SchemaField({ used: new fields.BooleanField({ initial: false }) }),
          oss:  new fields.SchemaField({ used: new fields.BooleanField({ initial: false }) }),
          kaun: new fields.SchemaField({ used: new fields.BooleanField({ initial: false }) }),
        }),
      }),

      // --- Runes ---
      runes: new fields.SchemaField({
        count: new fields.NumberField({ initial: 0, integer: true, min: 0, max: 1 }),
      }),

      // --- Shock Trial state ---
      shock: new fields.SchemaField({
        atDeathsDoor: new fields.BooleanField({ initial: false }),
        might:        new fields.BooleanField({ initial: false }),
        poise:        new fields.BooleanField({ initial: false }),
        wisdom:       new fields.BooleanField({ initial: false }),
        cunning:      new fields.BooleanField({ initial: false }),
      }),

      // --- Ring Menu Art toggle ---
      ringArt: new fields.BooleanField({ initial: true }),

      // --- Biography ---
      biography: new fields.HTMLField({ initial: "" }),
    };
  }

  /**
   * Derived data — computed after ActiveEffects are applied.
   * Handles gift slot deactivation based on current vitality.
   */
  prepareDerivedData() {
    const v = this.vitality.value;

    // Determine which gift slots are active based on vitality thresholds
    // Slot 1: Inactive at 5 Vitality
    // Slot 2: Inactive at 3 Vitality
    // Slot 3: Inactive at 1 Vitality
    // Slot 4: Always active
    this._slotActive = {
      1: v > 5,
      2: v > 3,
      3: v > 1,
      4: true,
    };

    // Armored — +1 Defense, -1 Poise
    if (this.armored) {
      this.defense.value += 1;
      this.qualities.poise.value = Math.max(1, this.qualities.poise.value - 1);
    }

    // Slot deactivation penalties — losing vitality costs stats
    // Slot 1 inactive (≤5 vit): -1 Favored Quality
    // Slot 2 inactive (≤3 vit): -1 Defense & -1 Favored Quality
    // Slot 3 inactive (≤1 vit): -1 Defense & -1 Favored Quality
    // Slot 4 always active; if only active slot: +2 Favoured Quality
    const gifts = this.gifts ?? [];
    for (const g of gifts) {
      if (!g.name) continue;
      const slot = g.slot;
      const fq = g.favoredQuality;
      if (!this._slotActive[slot] && fq && this.qualities[fq]) {
        // All inactive slots lose -1 favored quality
        this.qualities[fq].value = Math.max(1, this.qualities[fq].value - 1);
        // Slots 2 and 3 also lose -1 defense
        if (slot === 2 || slot === 3) {
          this.defense.value = Math.max(0, this.defense.value - 1);
        }
      }
    }

    // Slot 4 bonus — if it's the only active slot, +2 favored quality
    const slot4Gift = gifts.find(g => g.name && g.slot === 4);
    if (slot4Gift && !this._slotActive[1] && !this._slotActive[2] && !this._slotActive[3]) {
      const fq = slot4Gift.favoredQuality;
      if (fq && this.qualities[fq]) {
        this.qualities[fq].value = Math.min(10, this.qualities[fq].value + 2);
      }
    }

    // Giant-Blooded — +1 max vitality only if unarmored
    const hasGiantBlooded = (this.gifts ?? []).some(g => g.effect === "bonusVitality" && g.name);
    if (hasGiantBlooded && !this.armored) {
      this.vitality.max += 1;
    }

    // Rune-Wise — unlock Seidr if gift is equipped
    this.seidr.runeWise = (this.gifts ?? []).some(g => g.effect === "unlockSeidr" && g.name);

    // Check Death's Door
    if (v <= 0 && !this.shock.atDeathsDoor) {
      // Engine should flag this — handled by the effect manager
    }
  }
}
