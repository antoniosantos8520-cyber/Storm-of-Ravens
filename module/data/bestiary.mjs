/**
 * Storm of Ravens — Complete Bestiary
 * All NPC enemy definitions organized by tier.
 * Seeded automatically on first load.
 */

/* ============================================ */
/*  FODDER — Vitality 3–6, Initiative 1–2      */
/* ============================================ */

const FODDER = [
  {
    name: "Draugr Thrall",
    system: {
      characterType: "monster", vitality: { value: 5, max: 5 }, initiative: 1,
      attacks: [
        { name: "Rusted Blade", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-sword" },
      ],
      specials: [
        { name: "Unfeeling", type: "passive", range: "touch", wounds: 0, rules: "Immune to fear effects", used: false, icon: "fa-solid fa-shield-halved" },
      ],
      biography: "<p>Reanimated corpses of fallen warriors, bound by dark seidr to serve beyond death. They feel no pain and know no mercy — only the hollow echo of orders from their necromantic master.</p>",
    },
  },
  {
    name: "Tunnel Spider",
    system: {
      characterType: "monster", vitality: { value: 4, max: 4 }, initiative: 2,
      attacks: [
        { name: "Venomous Bite", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-spider" },
      ],
      specials: [
        { name: "Web Snare", type: "ranged", range: "close", wounds: 0, rules: "Target cannot Move next turn", used: false, icon: "fa-solid fa-link" },
      ],
      biography: "<p>Giant arachnids that nest in the roots beneath Yggdrasil. Their webs are strong enough to trap even the mightiest warriors, and their venom numbs the limbs before the kill.</p>",
    },
  },
  {
    name: "Hel-Raven",
    system: {
      characterType: "monster", vitality: { value: 3, max: 3 }, initiative: 2,
      attacks: [
        { name: "Talons", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-crow" },
      ],
      specials: [
        { name: "Carrion Flock", type: "passive", range: "touch", wounds: 0, rules: "+1W to attacks when 3+ Hel-Ravens in same zone", used: false, icon: "fa-solid fa-feather" },
      ],
      biography: "<p>Ink-black birds the size of wolves, their eyes glow with the cold light of Niflheim. In a flock they are a screaming, tearing storm of beaks and claws.</p>",
    },
  },
  {
    name: "Skeletal Archer",
    system: {
      characterType: "monster", vitality: { value: 4, max: 4 }, initiative: 1,
      attacks: [
        { name: "Bone Bow", type: "ranged", range: "medium", wounds: 1, rules: "", icon: "fa-solid fa-bow-arrow" },
      ],
      specials: [
        { name: "Brittle", type: "passive", range: "touch", wounds: 0, rules: "Takes +1W from area attacks", used: false, icon: "fa-solid fa-bone" },
      ],
      biography: "<p>The remains of fallen archers, reassembled by necromancy. Their aim is uncanny — guided not by sight but by the seidr that binds their bones together.</p>",
    },
  },
  {
    name: "Mist Wraith",
    system: {
      characterType: "monster", vitality: { value: 4, max: 4 }, initiative: 2,
      attacks: [
        { name: "Chilling Touch", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-ghost" },
      ],
      specials: [
        { name: "Incorporeal", type: "passive", range: "touch", wounds: 0, rules: "First wound each round is ignored", used: false, icon: "fa-solid fa-cloud" },
      ],
      biography: "<p>Spirits of those who died lost in the fog between worlds. Their freezing touch drains warmth and will from the living.</p>",
    },
  },
  {
    name: "Plague Rat Swarm",
    system: {
      characterType: "monster", vitality: { value: 6, max: 6 }, initiative: 1,
      attacks: [
        { name: "Gnawing Teeth", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-disease" },
      ],
      specials: [
        { name: "Pestilence", type: "area", range: "touch", wounds: 0, rules: "All Champions in touch range lose 1 Vitality at end of round", used: false, icon: "fa-solid fa-biohazard" },
      ],
      biography: "<p>A churning, squealing mass of diseased vermin. Their bites are nothing — it's the plague they carry that kills.</p>",
    },
  },
];

/* ============================================ */
/*  SOLDIERS — Vitality 6–8, Initiative 2–3    */
/* ============================================ */

const SOLDIERS = [
  {
    name: "Draugr Warrior",
    system: {
      characterType: "monster", vitality: { value: 7, max: 7 }, initiative: 2,
      attacks: [
        { name: "War Axe", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-axe-battle" },
      ],
      specials: [
        { name: "Shield Wall", type: "passive", range: "touch", wounds: 0, rules: "-1W from ranged attacks", used: false, icon: "fa-solid fa-shield" },
      ],
      biography: "<p>Unlike their thrall cousins, Draugr Warriors retain echoes of battlefield discipline. They form shield walls, cover each other's flanks, and fight with grim purpose.</p>",
    },
  },
  {
    name: "Frost Jotunn Scout",
    system: {
      characterType: "monster", vitality: { value: 8, max: 8 }, initiative: 2,
      attacks: [
        { name: "Ice Club", type: "melee", range: "close", wounds: 2, rules: "", icon: "fa-solid fa-icicles" },
      ],
      specials: [
        { name: "Frost Aura", type: "area", range: "touch", wounds: 0, rules: "Champions in touch range roll -1 die on Poise", used: false, icon: "fa-solid fa-snowflake" },
      ],
      biography: "<p>The smaller kin of the great Jotnar, these scouts range ahead of the frost giant war bands. Their very presence chills the air, slowing reflexes and numbing fingers on bowstrings.</p>",
    },
  },
  {
    name: "Svartalfr Assassin",
    system: {
      characterType: "monster", vitality: { value: 6, max: 6 }, initiative: 3,
      attacks: [
        { name: "Poisoned Dagger", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-dagger" },
      ],
      specials: [
        { name: "Shadow Step", type: "passive", range: "touch", wounds: 0, rules: "Can Move after attacking", used: false, icon: "fa-solid fa-moon" },
        { name: "Venom", type: "passive", range: "touch", wounds: 0, rules: "Wounds cannot be healed until end of chapter", used: false, icon: "fa-solid fa-skull-crossbones" },
      ],
      biography: "<p>Dark elves from Svartalfheim, masters of poison and shadow. They strike from nowhere, leave wounds that fester, and vanish before retaliation comes.</p>",
    },
  },
  {
    name: "Einherjar Revenant",
    system: {
      characterType: "monster", vitality: { value: 8, max: 8 }, initiative: 2,
      attacks: [
        { name: "Spectral Spear", type: "melee", range: "close", wounds: 2, rules: "", icon: "fa-solid fa-khanda" },
        { name: "Thrown Spear", type: "ranged", range: "medium", wounds: 1, rules: "", icon: "fa-solid fa-location-arrow" },
      ],
      specials: [
        { name: "Undying Valor", type: "passive", range: "touch", wounds: 0, rules: "First time reduced to 0 Vitality, returns to 1", used: false, icon: "fa-solid fa-heart-pulse" },
      ],
      biography: "<p>Fallen heroes of Valhalla, corrupted and turned against the living. They fight with the skill they had in life, and refuse to stay down — death was only the beginning for them.</p>",
    },
  },
  {
    name: "Fenris Warg",
    system: {
      characterType: "monster", vitality: { value: 7, max: 7 }, initiative: 3,
      attacks: [
        { name: "Savage Jaws", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-teeth" },
      ],
      specials: [
        { name: "Lunge", type: "melee", range: "close", wounds: 3, rules: "Usable once per combat", used: false, icon: "fa-solid fa-burst" },
        { name: "Pack Hunter", type: "passive", range: "touch", wounds: 0, rules: "+1W when adjacent to another Warg", used: false, icon: "fa-solid fa-paw" },
      ],
      biography: "<p>Monstrous wolves descended from Fenrir's bloodline. They hunt in coordinated packs, one driving prey toward the jaws of another. Their lunge can close distance in a heartbeat.</p>",
    },
  },
  {
    name: "Venomous Wyrm",
    system: {
      characterType: "monster", vitality: { value: 8, max: 8 }, initiative: 2,
      attacks: [
        { name: "Constrict", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-circle-notch" },
        { name: "Venom Spit", type: "ranged", range: "close", wounds: 1, rules: "", icon: "fa-solid fa-droplet" },
      ],
      specials: [
        { name: "Coils", type: "passive", range: "touch", wounds: 0, rules: "Target hit by Constrict cannot Move next turn", used: false, icon: "fa-solid fa-ring" },
      ],
      biography: "<p>Serpentine beasts that coil through the roots of the World Tree. Their crushing grip holds victims in place while venom does its slow, agonizing work.</p>",
    },
  },
];

/* ============================================ */
/*  ELITES — Vitality 10–14, Initiative 3–4    */
/* ============================================ */

const ELITES = [
  {
    name: "Draugr Jarl",
    system: {
      characterType: "hero", vitality: { value: 12, max: 12 }, initiative: 3,
      attacks: [
        { name: "Cursed Greatsword", type: "melee", range: "touch", wounds: 3, rules: "", icon: "fa-solid fa-sword" },
      ],
      specials: [
        { name: "War Cry", type: "area", range: "close", wounds: 0, rules: "All allied NPCs in close range gain +1W on next attack", used: false, icon: "fa-solid fa-bullhorn" },
        { name: "Armored", type: "passive", range: "touch", wounds: 0, rules: "-1W from all melee attacks", used: false, icon: "fa-solid fa-shield-halved" },
      ],
      biography: "<p>The undead lords of the draugr host, still wearing the corroded crowns they were buried with. Their war cries echo with seidr, driving lesser undead into a killing frenzy.</p>",
    },
  },
  {
    name: "Troll",
    system: {
      characterType: "monster", vitality: { value: 14, max: 14 }, initiative: 2,
      attacks: [
        { name: "Stone Fist", type: "melee", range: "touch", wounds: 3, rules: "", icon: "fa-solid fa-fist-raised" },
        { name: "Boulder Throw", type: "ranged", range: "medium", wounds: 2, rules: "", icon: "fa-solid fa-circle" },
      ],
      specials: [
        { name: "Regeneration", type: "passive", range: "touch", wounds: 0, rules: "Recovers 2 Vitality at start of its turn", used: false, icon: "fa-solid fa-heart-pulse" },
        { name: "Weakness to Fire", type: "passive", range: "touch", wounds: 0, rules: "Takes +2W from fire-based attacks", used: false, icon: "fa-solid fa-fire" },
      ],
      biography: "<p>Towering brutes of moss-covered stone and gnarled muscle. They shrug off wounds that would kill lesser creatures, flesh knitting closed before your eyes — unless you bring fire.</p>",
    },
  },
  {
    name: "Nidhogg Spawn",
    system: {
      characterType: "monster", vitality: { value: 10, max: 10 }, initiative: 3,
      attacks: [
        { name: "Acid Fangs", type: "melee", range: "touch", wounds: 3, rules: "", icon: "fa-solid fa-teeth-open" },
      ],
      specials: [
        { name: "Corrosive Blood", type: "area", range: "touch", wounds: 1, rules: "When wounded, all Champions in touch take 1W", used: false, icon: "fa-solid fa-droplet" },
        { name: "Burrow", type: "passive", range: "touch", wounds: 0, rules: "Can Move through solid ground", used: false, icon: "fa-solid fa-arrow-down" },
      ],
      biography: "<p>Lesser children of the great dragon Nidhogg, these serpents burrow through earth and stone. Their blood is acid — cutting them only makes the fight more dangerous.</p>",
    },
  },
  {
    name: "Hel-Priestess",
    system: {
      characterType: "hero", vitality: { value: 10, max: 10 }, initiative: 4,
      attacks: [
        { name: "Death Bolt", type: "ranged", range: "long", wounds: 2, rules: "", icon: "fa-solid fa-bolt" },
      ],
      specials: [
        { name: "Raise Dead", type: "area", range: "close", wounds: 0, rules: "Summons 2 Draugr Thralls. Usable once per combat", used: false, icon: "fa-solid fa-hands-holding" },
        { name: "Dark Ward", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for attacks against her", used: false, icon: "fa-solid fa-eye" },
      ],
      biography: "<p>Servants of the death goddess herself, these priestesses wield the cold power of Niflheim. They raise the fallen to fight again and shroud themselves in wards that turn aside mortal blows.</p>",
    },
  },
  {
    name: "Iron Dwarf Forgemaster",
    system: {
      characterType: "hero", vitality: { value: 12, max: 12 }, initiative: 3,
      attacks: [
        { name: "Forge Hammer", type: "melee", range: "touch", wounds: 3, rules: "", icon: "fa-solid fa-hammer" },
      ],
      specials: [
        { name: "Molten Spray", type: "area", range: "close", wounds: 2, rules: "Hits all in touch range", used: false, icon: "fa-solid fa-fire-flame-curved" },
        { name: "Runic Armor", type: "passive", range: "touch", wounds: 0, rules: "Ignores first 1W from each attack", used: false, icon: "fa-solid fa-gem" },
      ],
      biography: "<p>Master smiths of Nidavellir, clad in armor of their own making etched with protective runes. Their forge hammers crack stone and bone alike, and molten metal sprays from their portable crucibles.</p>",
    },
  },
  {
    name: "Lindworm",
    system: {
      characterType: "monster", vitality: { value: 14, max: 14 }, initiative: 3,
      attacks: [
        { name: "Crushing Bite", type: "melee", range: "close", wounds: 3, rules: "", icon: "fa-solid fa-dragon" },
        { name: "Tail Sweep", type: "area", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-tornado" },
      ],
      specials: [
        { name: "Armored Scales", type: "passive", range: "touch", wounds: 0, rules: "-1W from ranged attacks", used: false, icon: "fa-solid fa-shield" },
        { name: "Swallow", type: "melee", range: "touch", wounds: 4, rules: "Usable once per combat. Target must pass Legendary Might trial or be swallowed", used: false, icon: "fa-solid fa-skull" },
      ],
      biography: "<p>Wingless dragons that slither through the deep places of the Nine Realms. Their scales turn arrows, their tails shatter shield walls, and their jaws can swallow a warrior whole.</p>",
    },
  },
];

/* ============================================ */
/*  LEGENDARY — Vitality 16–24, Initiative 4–6 */
/*  +1 target number on all attacks/defense     */
/* ============================================ */

const LEGENDARY = [
  {
    name: "Grendel",
    system: {
      characterType: "monster", vitality: { value: 20, max: 20 }, initiative: 4,
      attacks: [
        { name: "Rending Claws", type: "melee", range: "touch", wounds: 4, rules: "", icon: "fa-solid fa-hand-back-fist" },
        { name: "Hurled Corpse", type: "ranged", range: "medium", wounds: 2, rules: "", icon: "fa-solid fa-skull" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Bloodrage", type: "passive", range: "touch", wounds: 0, rules: "+1W to all attacks when below half Vitality", used: false, icon: "fa-solid fa-droplet" },
        { name: "Thick Hide", type: "passive", range: "touch", wounds: 0, rules: "-1W from all attacks", used: false, icon: "fa-solid fa-shield-halved" },
      ],
      biography: "<p>The man-eater of the marshes, a creature of pure malice and hunger. Grendel tears through mead halls and war bands alike, hurling the dead at the living. Wounds only make it angrier.</p>",
    },
  },
  {
    name: "Jormungandr Scion",
    system: {
      characterType: "divinity", vitality: { value: 24, max: 24 }, initiative: 5,
      attacks: [
        { name: "World-Coils", type: "melee", range: "close", wounds: 4, rules: "", icon: "fa-solid fa-circle-notch" },
        { name: "Poison Torrent", type: "area", range: "medium", wounds: 3, rules: "", icon: "fa-solid fa-spray-can" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Tsunami", type: "area", range: "long", wounds: 2, rules: "Usable once. Hits all Champions", used: false, icon: "fa-solid fa-water" },
        { name: "Serpent's Resilience", type: "passive", range: "touch", wounds: 0, rules: "Immune to effects that prevent movement", used: false, icon: "fa-solid fa-lock-open" },
      ],
      biography: "<p>A fragment of the World Serpent itself, split off and given terrible life. It coils through the battlefield like a living earthquake, its poison dissolving armor and flesh alike.</p>",
    },
  },
  {
    name: "Surtr's Herald",
    system: {
      characterType: "divinity", vitality: { value: 18, max: 18 }, initiative: 4,
      attacks: [
        { name: "Flame Blade", type: "melee", range: "close", wounds: 4, rules: "", icon: "fa-solid fa-fire" },
        { name: "Inferno Breath", type: "area", range: "medium", wounds: 3, rules: "", icon: "fa-solid fa-fire-flame-curved" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Burning Aura", type: "area", range: "touch", wounds: 1, rules: "Automatic 1W each round to all in touch range", used: false, icon: "fa-solid fa-sun" },
        { name: "Immolation", type: "passive", range: "touch", wounds: 0, rules: "When killed, deals 3W to all in close range", used: false, icon: "fa-solid fa-explosion" },
      ],
      biography: "<p>The vanguard of the fire giant king, wreathed in flames that never die. Everything it touches burns. Even killing it is dangerous — the resulting explosion can consume those who struck the final blow.</p>",
    },
  },
  {
    name: "Hel, Queen of Niflheim",
    system: {
      characterType: "divinity", vitality: { value: 22, max: 22 }, initiative: 6,
      attacks: [
        { name: "Soul Rend", type: "ranged", range: "long", wounds: 3, rules: "", icon: "fa-solid fa-ghost" },
        { name: "Deathly Grasp", type: "melee", range: "touch", wounds: 4, rules: "", icon: "fa-solid fa-hand" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Life Drain", type: "passive", range: "touch", wounds: 0, rules: "Heals Vitality equal to wounds dealt by Deathly Grasp", used: false, icon: "fa-solid fa-heart-pulse" },
        { name: "Army of the Dead", type: "area", range: "long", wounds: 0, rules: "Summons 4 Draugr Thralls. Usable once", used: false, icon: "fa-solid fa-people-group" },
        { name: "Half-Dead", type: "passive", range: "touch", wounds: 0, rules: "First time reduced to 0, returns to half Vitality", used: false, icon: "fa-solid fa-yin-yang" },
      ],
      biography: "<p>The goddess of the dead, half living beauty and half rotting corpse. She rules Niflheim with cold authority, draining life from the living to sustain her endless kingdom of the dead.</p>",
    },
  },
  {
    name: "Nidhogg, Root-Gnawer",
    system: {
      characterType: "divinity", vitality: { value: 24, max: 24 }, initiative: 5,
      attacks: [
        { name: "World-Tree Fangs", type: "melee", range: "close", wounds: 5, rules: "", icon: "fa-solid fa-dragon" },
        { name: "Decay Breath", type: "area", range: "medium", wounds: 3, rules: "", icon: "fa-solid fa-smog" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Regeneration", type: "passive", range: "touch", wounds: 0, rules: "Recovers 3 Vitality per turn", used: false, icon: "fa-solid fa-heart-pulse" },
        { name: "Apocalyptic", type: "passive", range: "touch", wounds: 0, rules: "All healing for Champions in the encounter is halved", used: false, icon: "fa-solid fa-skull-crossbones" },
        { name: "Death Throes", type: "area", range: "long", wounds: 4, rules: "On death, final explosion hits all Champions", used: false, icon: "fa-solid fa-explosion" },
      ],
      biography: "<p>The dragon that gnaws the roots of Yggdrasil, hastening the end of all things. Its very presence sickens the world — healing falters, hope dims, and the ground rots beneath its coils.</p>",
    },
  },
  {
    name: "Fenrir Unbound",
    system: {
      characterType: "divinity", vitality: { value: 22, max: 22 }, initiative: 6,
      attacks: [
        { name: "Godslayer Jaws", type: "melee", range: "close", wounds: 5, rules: "", icon: "fa-solid fa-teeth-open" },
      ],
      specials: [
        { name: "Legendary Monster", type: "passive", range: "touch", wounds: 0, rules: "+1 target number for all attacks and defense", used: false, icon: "fa-solid fa-crown" },
        { name: "Unstoppable", type: "passive", range: "touch", wounds: 0, rules: "Immune to all movement-restricting effects", used: false, icon: "fa-solid fa-lock-open" },
        { name: "Devour", type: "melee", range: "touch", wounds: 6, rules: "Usable once. Auto-kills target at 3 or fewer Vitality", used: false, icon: "fa-solid fa-skull" },
        { name: "Ragnarok Howl", type: "area", range: "long", wounds: 0, rules: "All Champions roll -2 dice on all qualities for one round", used: false, icon: "fa-solid fa-wind" },
      ],
      biography: "<p>The great wolf unchained, devourer of Odin, bringer of the end. Its jaws stretch from earth to sky. Nothing can hold it. Nothing can stop it. It is Ragnarok made flesh.</p>",
    },
  },
];

export const BESTIARY = {
  fodder: FODDER,
  soldiers: SOLDIERS,
  elites: ELITES,
  legendary: LEGENDARY,
};
