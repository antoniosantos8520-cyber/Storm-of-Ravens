/**
 * Data model for the GM Tools actor type.
 * Minimal — the GM Tools sheet reads scene tokens, not its own data.
 */
export default class GMToolsModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {};
  }
}
