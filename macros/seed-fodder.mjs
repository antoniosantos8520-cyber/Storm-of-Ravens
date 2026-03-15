/**
 * Seed Fodder Enemies — run this as a Script macro in Foundry.
 * Creates 6 fodder-tier NPC actors with full stat blocks.
 */

const fodder = [
  {
    name: "Draugr Thrall",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 5, max: 5 },
      initiative: 1,
      attacks: [
        { name: "Rusted Blade", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-sword" },
      ],
      specials: [
        { name: "Unfeeling", type: "passive", range: "touch", wounds: 0, rules: "Immune to fear effects", used: false, icon: "fa-solid fa-shield-halved" },
      ],
      biography: "<p>Reanimated corpses of fallen warriors, bound by dark seidr to serve beyond death. They feel no pain and know no mercy — only the hollow echo of orders from their necromantic master. Individually weak, they overwhelm through sheer numbers.</p>",
    },
  },
  {
    name: "Tunnel Spider",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 4, max: 4 },
      initiative: 2,
      attacks: [
        { name: "Venomous Bite", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-spider" },
      ],
      specials: [
        { name: "Web Snare", type: "ranged", range: "close", wounds: 0, rules: "Target cannot Move next turn", used: false, icon: "fa-solid fa-link" },
      ],
      biography: "<p>Giant arachnids that nest in the roots beneath Yggdrasil. Their webs are strong enough to trap even the mightiest warriors, and their venom numbs the limbs before the kill. They hunt in packs, dragging prey into lightless tunnels.</p>",
    },
  },
  {
    name: "Hel-Raven",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 3, max: 3 },
      initiative: 2,
      attacks: [
        { name: "Talons", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-crow" },
      ],
      specials: [
        { name: "Carrion Flock", type: "passive", range: "touch", wounds: 0, rules: "+1W to attacks when 3+ Hel-Ravens in same zone", used: false, icon: "fa-solid fa-feather" },
      ],
      biography: "<p>Ink-black birds the size of wolves, their eyes glow with the cold light of Niflheim. Alone they are a nuisance — in a flock they are a screaming, tearing storm of beaks and claws. They feast on the dying and carry souls to Hel's domain.</p>",
    },
  },
  {
    name: "Skeletal Archer",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 4, max: 4 },
      initiative: 1,
      attacks: [
        { name: "Bone Bow", type: "ranged", range: "medium", wounds: 1, rules: "", icon: "fa-solid fa-bow-arrow" },
      ],
      specials: [
        { name: "Brittle", type: "passive", range: "touch", wounds: 0, rules: "Takes +1W from area attacks", used: false, icon: "fa-solid fa-bone" },
      ],
      biography: "<p>The remains of fallen archers, reassembled by necromancy and given a single purpose: loose arrows until they crumble. Their aim is uncanny — guided not by sight but by the seidr that binds their bones together.</p>",
    },
  },
  {
    name: "Mist Wraith",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 4, max: 4 },
      initiative: 2,
      attacks: [
        { name: "Chilling Touch", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-ghost" },
      ],
      specials: [
        { name: "Incorporeal", type: "passive", range: "touch", wounds: 0, rules: "First wound each round is ignored", used: false, icon: "fa-solid fa-cloud" },
      ],
      biography: "<p>Spirits of those who died lost in the fog between worlds. They drift through walls and weapons alike, their freezing touch draining warmth and will from the living. Only the most determined blows can harm their spectral forms.</p>",
    },
  },
  {
    name: "Plague Rat Swarm",
    img: "icons/svg/mystery-man.svg",
    system: {
      characterType: "monster",
      vitality: { value: 6, max: 6 },
      initiative: 1,
      attacks: [
        { name: "Gnawing Teeth", type: "melee", range: "touch", wounds: 1, rules: "", icon: "fa-solid fa-disease" },
      ],
      specials: [
        { name: "Pestilence", type: "area", range: "touch", wounds: 0, rules: "All Champions in touch range lose 1 Vitality at end of round", used: false, icon: "fa-solid fa-biohazard" },
      ],
      biography: "<p>A churning, squealing mass of diseased vermin. Individually insignificant, together they are a tide of filth and infection. Their bites are nothing — it's the plague they carry that kills.</p>",
    },
  },
];

// Create all actors
let created = 0;
for (const data of fodder) {
  await Actor.create({
    name: data.name,
    type: "npc",
    img: data.img,
    system: data.system,
    prototypeToken: {
      actorLink: false,
      disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE,
    },
  });
  created++;
}

ui.notifications.info(`Created ${created} fodder enemies!`);
