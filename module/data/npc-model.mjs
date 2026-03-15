/**
 * Data model for NPC actor type.
 * Simplified stat block — NPCs never roll dice in Mythic Battles.
 */
export default class NpcModel extends foundry.abstract.TypeDataModel {

  static defineSchema() {
    const fields = foundry.data.fields;

    return {
      // NPC category
      characterType: new fields.StringField({ initial: "monster", choices: ["monster", "hero", "divinity"] }),

      // Vitality
      vitality: new fields.SchemaField({
        value: new fields.NumberField({ initial: 8, integer: true, min: 0 }),
        max:   new fields.NumberField({ initial: 8, integer: true, min: 1 }),
      }),

      // Attacks — flat wounds, no dice
      attacks: new fields.ArrayField(new fields.SchemaField({
        name:   new fields.StringField({ initial: "" }),
        type:   new fields.StringField({ initial: "melee" }),
        range:  new fields.StringField({ initial: "touch" }),
        wounds: new fields.NumberField({ initial: 2, integer: true, min: 0 }),
        rules:  new fields.StringField({ initial: "" }),
        icon:   new fields.StringField({ initial: "fa-solid fa-claw-marks" }),
      })),

      // Special abilities — attacks or passive effects
      specials: new fields.ArrayField(new fields.SchemaField({
        name:   new fields.StringField({ initial: "" }),
        type:   new fields.StringField({ initial: "melee" }),   // melee, ranged, area, passive
        range:  new fields.StringField({ initial: "touch" }),
        wounds: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
        rules:  new fields.StringField({ initial: "" }),
        used:   new fields.BooleanField({ initial: false }),
        icon:   new fields.StringField({ initial: "fa-solid fa-skull" }),
      })),

      // Initiative — number of d6 to roll
      initiative: new fields.NumberField({ initial: 2, integer: true, min: 1, max: 6 }),

      // Backdrop image for radial menu
      backdrop: new fields.StringField({ initial: "" }),

      // Biography
      biography: new fields.HTMLField({ initial: "" }),
    };
  }

  prepareDerivedData() {
    // NPCs are "Broken" at 3 or fewer Vitality — reduce Target Number by 1 for everything against them
    this._isBroken = this.vitality.value <= 3 && this.vitality.value > 0;
  }
}
