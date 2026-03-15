/**
 * Storm of Ravens — Foundry VTT System Entry Point
 *
 * Implements Mythic Battles: Ragnarok RPG through a
 * Secret of Mana-style ring menu interface.
 */

import ChampionModel from "./module/data/champion-model.mjs";
import NpcModel from "./module/data/npc-model.mjs";
import GMToolsModel from "./module/data/gmtools-model.mjs";
import RingMenu from "./module/ring/ring-menu.mjs";
import ChampionSheet from "./module/sheets/champion-sheet.mjs";
import NpcSheet from "./module/sheets/npc-sheet.mjs";
import GMToolsSheet from "./module/sheets/gmtools-sheet.mjs";
import SmartMouse from "./module/smart-mouse.mjs";
import { BESTIARY } from "./module/data/bestiary.mjs";

/* ---------------------------------------- */
/*  System Initialization                   */
/* ---------------------------------------- */

Hooks.once("init", () => {
  console.log("Storm of Ravens | Initializing system");

  // Register DataModels
  CONFIG.Actor.dataModels.champion = ChampionModel;
  CONFIG.Actor.dataModels.npc = NpcModel;
  CONFIG.Actor.dataModels.gmtools = GMToolsModel;

  // Set system-level defaults
  CONFIG.Actor.trackableAttributes = {
    champion: {
      bar: ["vitality"],
      value: ["defense.value", "qualities.might.value", "qualities.poise.value", "qualities.wisdom.value", "qualities.cunning.value"],
    },
    npc: {
      bar: ["vitality"],
      value: [],
    },
  };

  // Initiative — roll Poise dice, count successes (7+)
  CONFIG.Combat.initiative = {
    formula: "(@qualities.poise.value)d6",
  };

  // Override Token to intercept right-click → ring menu and hold alpha fade
  CONFIG.Token.objectClass = class StormToken extends Token {
    /** @type {boolean} True while the ring menu is displayed on this token */
    ringMenuOpen = false;

    _onClickLeft(event) {
      // Shift+left-click — apply smart mouse payload
      const native = event?.nativeEvent ?? event?.data?.originalEvent ?? event;
      if (native?.shiftKey && SmartMouse.payload && game.user.isGM) {
        event.preventDefault();
        event.stopPropagation();
        SmartMouse.apply(this);
        return;
      }
      super._onClickLeft(event);
    }

    _onClickRight(event) {
      const actor = this.actor;
      if (!actor?.isOwner) return super._onClickRight(event);

      // Champions toggle the ring menu on right-click
      if (actor.type === "champion") {
        event.preventDefault();
        event.stopPropagation();
        if (this.ringMenuOpen) {
          RingMenu.close();
        } else {
          RingMenu.open(this, event);
        }
        return;
      }

      // NPCs — show attack card for GM
      if (actor.type === "npc" && game.user.isGM) {
        event.preventDefault();
        event.stopPropagation();
        this._toggleNpcCard(event);
        return;
      }

      // Other types fall through to default behavior
      super._onClickRight(event);
    }

    _toggleNpcCard(event) {
      // Close existing ring if any
      const existing = document.querySelector(`.sr-npc-ring[data-token-id="${this.id}"]`);
      if (existing) { existing.remove(); return; }
      document.querySelectorAll(".sr-npc-ring").forEach(c => c.remove());

      const actor = this.actor;
      const sys = actor.system;
      const attacks = (sys.attacks ?? []).filter(a => a.name);
      const specials = sys.specials ?? [];
      const attackSpecials = specials.filter(s => s.name && s.type !== "passive" && s.wounds > 0);
      const passiveSpecials = specials.filter(s => s.name && (s.type === "passive" || s.wounds === 0));

      // Position at token center on screen
      const { x: wx, y: wy } = this.center;
      const t = canvas.stage.worldTransform;
      const screenX = (wx * t.a) + t.tx;
      const screenY = (wy * t.d) + t.ty;

      const ring = document.createElement("div");
      ring.classList.add("sr-npc-ring");
      ring.dataset.tokenId = this.id;
      ring.style.left = `${screenX}px`;
      ring.style.top = `${screenY}px`;

      // Backdrop — radial gradient + backdrop image + portrait
      const backdrop = document.createElement("div");
      backdrop.classList.add("sr-npc-ring-backdrop");
      const backdropSrc = sys.backdrop;
      if (backdropSrc) {
        backdrop.innerHTML += `<img class="sr-npc-ring-bg" src="${backdropSrc}" alt="">`;
      }
      const portraitSrc = actor.img;
      if (portraitSrc && !portraitSrc.includes("mystery-man")) {
        backdrop.innerHTML += `<img class="sr-npc-ring-portrait" src="${portraitSrc}" alt="">`;
      }
      ring.appendChild(backdrop);

      // Center — vitality + name + initiative
      const center = document.createElement("div");
      center.classList.add("sr-npc-ring-center");
      center.innerHTML = `
        <div class="sr-npc-ring-name">${actor.name}</div>
        <div class="sr-npc-ring-vit">${sys.vitality.value}/${sys.vitality.max}</div>
        <div class="sr-npc-ring-init"><i class="fa-solid fa-bolt"></i> ${sys.initiative}</div>
      `;
      ring.appendChild(center);

      // Build items: attacks + attack specials
      const items = [];
      attacks.forEach((atk, i) => {
        const icon = atk.type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-claw-marks";
        items.push({ label: atk.name, icon, wounds: atk.wounds, type: "attack", data: atk });
      });
      attackSpecials.forEach((sp) => {
        const origIdx = specials.indexOf(sp);
        const icon = sp.type === "area" ? "fa-solid fa-burst" : sp.type === "ranged" ? "fa-solid fa-bow-arrow" : "fa-solid fa-skull";
        items.push({ label: sp.name, icon, wounds: sp.wounds, type: "special", data: sp, origIdx, used: sp.used });
      });

      // Place items around the center
      const radius = 70;
      const count = items.length;
      items.forEach((item, i) => {
        const angle = ((i / Math.max(count, 1)) * 360 - 90) * (Math.PI / 180);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const node = document.createElement("div");
        node.classList.add("sr-npc-ring-item");
        if (item.used) node.classList.add("used");
        node.style.setProperty("--x", `${x}px`);
        node.style.setProperty("--y", `${y}px`);

        const iconEl = document.createElement("div");
        iconEl.classList.add("sr-npc-ring-icon");
        if (item.type === "special") iconEl.classList.add("sr-npc-ring-special");
        iconEl.innerHTML = `<i class="${item.icon}"></i>`;

        const badge = document.createElement("span");
        badge.classList.add("sr-npc-ring-badge");
        badge.textContent = item.wounds;
        iconEl.appendChild(badge);

        node.appendChild(iconEl);

        // Tooltip on hover
        node.title = `${item.label} — ${item.wounds} ${item.wounds === 1 ? "Wound" : "Wounds"}`;

        node.addEventListener("click", async (e) => {
          e.stopPropagation();
          if (item.used) return;

          const multiTarget = item.data.type === "area";

          RingMenu._pendingWounds = {
            npcName: actor.name,
            attackName: item.label,
            attackType: item.data.type === "area" ? "melee" : item.data.type,
            wounds: item.wounds,
            npcImg: actor.img || actor.prototypeToken?.texture?.src,
          };

          ChatMessage.create({
            content: `<div class="sr-card sr-npc-attack-card">
              <div class="sr-card-name">${actor.name}</div>
              <div class="sr-card-action">${item.label}</div>
              <div class="card-result failure">
                <span class="card-result-number">${item.wounds}</span>
                <span class="card-result-label">${item.wounds === 1 ? "Wound" : "Wounds"} Incoming${multiTarget ? " (Area)" : ""}</span>
              </div>
              ${item.data.rules ? `<div class="sr-center-info-line">${item.data.rules}</div>` : ""}
            </div>`,
            speaker: ChatMessage.getSpeaker({ actor }),
          });

          // Mark specials as used
          if (item.type === "special") {
            const updated = foundry.utils.deepClone(actor.system.specials);
            updated[item.origIdx].used = true;
            await actor.update({ "system.specials": updated });
          }

          if (multiTarget) {
            SmartMouse.load({ type: "wounds", wounds: item.wounds, source: item.label, actorName: actor.name, multiTarget: true });
          }

          ring.remove();
        });

        ring.appendChild(node);
      });

      // Passive indicators below center
      if (passiveSpecials.length > 0) {
        const passiveRow = document.createElement("div");
        passiveRow.classList.add("sr-npc-ring-passives");
        passiveSpecials.forEach(sp => {
          const tag = document.createElement("span");
          tag.classList.add("sr-npc-ring-passive-tag");
          tag.textContent = sp.name;
          tag.title = sp.rules || sp.name;
          passiveRow.appendChild(tag);
        });
        ring.appendChild(passiveRow);
      }

      document.body.appendChild(ring);
      ring.offsetHeight;
      ring.classList.add("open");

      // Close on outside click
      setTimeout(() => {
        const closer = (e) => {
          if (!ring.contains(e.target)) {
            ring.remove();
            document.removeEventListener("pointerdown", closer);
          }
        };
        document.addEventListener("pointerdown", closer);
      }, 50);
    }

    // Re-apply fade after Foundry's rendering pipeline refreshes the token
    _refreshVisibility() {
      super._refreshVisibility();
      if (this.ringMenuOpen && this.mesh) this.mesh.alpha = 0.15;
    }
  };

  // Register Actor sheets
  Actors.registerSheet("storm-of-ravens", ChampionSheet, {
    types: ["champion"],
    makeDefault: true,
    label: "Storm of Ravens: Champion",
  });

  Actors.registerSheet("storm-of-ravens", NpcSheet, {
    types: ["npc"],
    makeDefault: true,
    label: "Storm of Ravens: NPC",
  });

  Actors.registerSheet("storm-of-ravens", GMToolsSheet, {
    types: ["gmtools"],
    makeDefault: true,
    label: "Storm of Ravens: GM Tools",
  });

  console.log("Storm of Ravens | DataModels registered");
});

/* ---------------------------------------- */
/*  System Ready                            */
/* ---------------------------------------- */

Hooks.once("ready", async () => {
  console.log("Storm of Ravens | System ready");

  // Seed GM Tools actor if it doesn't exist
  if (game.user.isGM && !game.actors.find(a => a.type === "gmtools")) {
    await Actor.create({
      name: "GM Tools",
      type: "gmtools",
      img: "icons/svg/combat.svg",
    });
    ui.notifications.info("Storm of Ravens | Created GM Tools actor");
  }

  // Seed bestiary NPCs into tier folders (GM only)
  if (game.user.isGM) {
    const tierLabels = { fodder: "Fodder", soldiers: "Soldiers", elites: "Elites", legendary: "Legendary" };
    const tiers = Object.entries(BESTIARY);
    let totalCreated = 0;

    for (const [tier, enemies] of tiers) {
      const folderName = tierLabels[tier] ?? tier;

      // Find or create the folder for this tier
      let folder = game.folders.find(f => f.name === folderName && f.type === "Actor");
      if (!folder) {
        folder = await Folder.create({ name: folderName, type: "Actor", sorting: "a" });
      }

      // Move any existing bestiary NPCs that aren't in the right folder
      for (const data of enemies) {
        const existing = game.actors.find(a => a.name === data.name && a.type === "npc");
        if (existing) {
          if (existing.folder?.id !== folder.id) {
            await existing.update({ folder: folder.id });
          }
          continue;
        }

        // Create the NPC in the correct folder
        await Actor.create({
          name: data.name,
          type: "npc",
          img: "icons/svg/mystery-man.svg",
          folder: folder.id,
          system: data.system,
          prototypeToken: {
            actorLink: false,
            disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE,
          },
        });
        totalCreated++;
      }
    }

    if (totalCreated > 0) {
      ui.notifications.info(`Storm of Ravens | Seeded ${totalCreated} new enemies!`);
    }
  }
});

/* ---------------------------------------- */
/*  NPC — Seed default attack on creation   */
/* ---------------------------------------- */

// Set prototype token defaults BEFORE the actor is created
Hooks.on("preCreateActor", (actor) => {
  // Champions get linked tokens — token and sidebar stay in sync
  if (actor.type === "champion") {
    actor.updateSource({ "prototypeToken.actorLink": true });
  }
});

Hooks.on("createActor", (actor) => {
  // NPCs get 3 empty attack slots on creation
  if (actor.type === "npc" && actor.system.attacks.length === 0) {
    actor.update({
      "system.attacks": [
        { name: "", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-claw-marks" },
        { name: "", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-claw-marks" },
        { name: "", type: "melee", range: "touch", wounds: 2, rules: "", icon: "fa-solid fa-claw-marks" },
      ],
    });
  }
});

/* ---------------------------------------- */
/*  Floating Damage Numbers                  */
/* ---------------------------------------- */

// preUpdate fires BEFORE data is applied — actor still has old value
Hooks.on("preUpdateActor", (actor, changes) => {
  const newVit = changes?.system?.vitality?.value;
  if (newVit == null) return;

  // Unyielding (cheatDeath) — if vitality would hit 0, stay at 1
  if (newVit <= 0 && actor.type === "champion") {
    const gifts = actor.system.gifts ?? [];
    const unyieldingIdx = gifts.findIndex(g => g.effect === "cheatDeath" && !g.used && g.name);
    if (unyieldingIdx >= 0) {
      // Override vitality to 1
      changes.system.vitality.value = 1;

      // Mark gift as used — can't modify actor directly in preUpdate,
      // so schedule the gift update for after this hook completes
      setTimeout(async () => {
        const updatedGifts = foundry.utils.deepClone(actor.system.gifts);
        updatedGifts[unyieldingIdx].used = true;
        await actor.update({ "system.gifts": updatedGifts });

        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: `<div class="sr-card"><div class="sr-card-name">${actor.name}</div><div class="sr-card-action">Unyielding!</div><div class="sr-center-info-line">Refused to fall — stays at 1 Vitality</div></div>`,
        });
      }, 100);
    }

    // Shield — if still at 0 (Unyielding didn't fire), shield saves then is destroyed
    if (changes.system.vitality.value <= 0) {
      const weapons = actor.system.weapons ?? [];
      const shieldIdx = weapons.findIndex(w => w.effect === "shield" && w.name);
      if (shieldIdx >= 0) {
        changes.system.vitality.value = 1;

        setTimeout(async () => {
          const updatedWeapons = foundry.utils.deepClone(actor.system.weapons);
          updatedWeapons.splice(shieldIdx, 1);
          await actor.update({ "system.weapons": updatedWeapons });

          ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor }),
            content: `<div class="sr-card"><div class="sr-card-name">${actor.name}</div><div class="sr-card-action">Shield Shattered!</div><div class="sr-center-info-line">Blocked a killing blow — stays at 1 Vitality<br>Shield is destroyed</div></div>`,
          });
        }, 100);
      }
    }

    // Death's Door — if still at 0 after all saves, enter shock trials
    if (changes.system.vitality.value <= 0 && !actor.system.shock?.atDeathsDoor) {
      changes.system.vitality.value = 0;
      setTimeout(async () => {
        await actor.update({
          "system.shock.atDeathsDoor": true,
          "system.shock.might": false,
          "system.shock.poise": false,
          "system.shock.wisdom": false,
          "system.shock.cunning": false,
        });

        ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor }),
          content: `<div class="sr-card"><div class="sr-card-name">${actor.name}</div><div class="sr-card-action">Death's Door!</div><div class="sr-center-info-line">Must pass all 4 Shock Trials to survive</div></div>`,
        });
      }, 100);
    }
  }

  const oldVit = actor.system.vitality.value;
  const diff = oldVit - (changes.system.vitality.value ?? newVit);
  if (diff === 0) return;

  // Find the token on canvas
  const token = canvas.tokens?.placeables.find(t => t.actor?.id === actor.id);
  if (!token) return;

  const text = diff > 0 ? `-${diff}` : `+${Math.abs(diff)}`;
  const color = diff > 0 ? 0xFF2222 : 0x44DD66;

  canvas.interface.createScrollingText(token.center, text, {
    anchor: CONST.TEXT_ANCHOR_POINTS.TOP,
    fontSize: 48,
    fill: color,
    stroke: 0x000000,
    strokeThickness: 4,
    duration: 2000,
  });
});

/* ---------------------------------------- */
/*  Gift Reset Helper                       */
/* ---------------------------------------- */

async function _resetBattleGifts() {
  if (!game.user.isGM) return;
  console.log("Storm of Ravens | Resetting battle gifts");
  for (const actor of game.actors.filter(a => a.type === "champion")) {
    const gifts = foundry.utils.deepClone(actor.system.gifts ?? []);
    let changed = false;
    gifts.forEach(g => {
      if (g.used && g.timing !== "Once per chapter") {
        g.used = false;
        changed = true;
      }
    });
    if (changed) {
      console.log(`Storm of Ravens | Reset gifts for ${actor.name}`);
      await actor.update({ "system.gifts": gifts });
    }
  }
}

/* ---------------------------------------- */
/*  Combat — FIGHT! prompt                  */
/* ---------------------------------------- */

// When combat starts, flag ring menu + auto-add all NPC tokens and roll their initiative
Hooks.on("combatStart", async (combat) => {
  RingMenu._combatActive = true;
  if (RingMenu._instance) {
    RingMenu._instance._handleActorUpdate(RingMenu._instance.actor);
  }

  // Reset battle gifts on all champions
  await _resetBattleGifts();

  if (!game.user.isGM) return;

  // Find all NPC tokens on the canvas not already in combat
  const npcTokens = canvas.tokens.placeables.filter(t =>
    t.actor?.type === "npc" && !combat.combatants.find(c => c.tokenId === t.id)
  );

  if (npcTokens.length > 0) {
    // Add all NPCs as combatants
    const newCombatants = await combat.createEmbeddedDocuments("Combatant", npcTokens.map(t => ({
      actorId: t.actor.id,
      tokenId: t.id,
      sceneId: canvas.scene.id,
    })));

    // Roll initiative for each new NPC combatant (initiative stat + 1d6)
    for (const c of newCombatants) {
      const init = c.actor?.system?.initiative ?? 1;
      await combat.rollInitiative(c.id, { formula: `${init}d6` });
    }
  }
});

// NPCs added to combat mid-fight auto-roll initiative
Hooks.on("createCombatant", async (combatant) => {
  if (!game.user.isGM) return;
  const actor = combatant.actor;
  if (actor?.type === "npc" && combatant.initiative == null) {
    const init = actor.system?.initiative ?? 1;
    await combatant.combat.rollInitiative(combatant.id, { formula: `${init}d6` });
  }
});

// When combat ends, clear the flag and reset battle gifts
Hooks.on("deleteCombat", async () => {
  RingMenu._combatActive = false;
  if (RingMenu._instance) {
    RingMenu._instance._handleActorUpdate(RingMenu._instance.actor);
  }
  await _resetBattleGifts();
});

/* ---------------------------------------- */
/*  Ring Menu — Canvas Lifecycle            */
/* ---------------------------------------- */

// Close ring menu when canvas re-renders
Hooks.on("canvasReady", () => {
  RingMenu.close();
});

// GM Undo button in chat
Hooks.on("renderChatMessageHTML", (message, html) => {
  const undoBtn = html.querySelector?.(".sr-undo-trigger");
  if (!undoBtn) return;

  undoBtn.addEventListener("click", async () => {
    const undoId = undoBtn.dataset.undoId;
    const data = RingMenu._undoData?.[undoId];
    if (!data) return;

    // Delete the roll message and the undo message
    const rollMsg = game.messages.get(data.rollMsgId);
    if (rollMsg) await rollMsg.delete();
    await message.delete();
    delete RingMenu._undoData[undoId];

    // Reopen dice tray with original results
    let menu = RingMenu._instance;
    if (!menu) {
      menu = new RingMenu(data.token);
      RingMenu._instance = menu;
      menu._screenX = data.screenX;
      menu._screenY = data.screenY;
      menu._render();
    }

    const result = await menu._openDiceTray(data.results, data.label);
    if (result.action === "cancel") return;

    const successes = result.successes;
    const resultClass = successes > 0 ? "success" : "failure";
    const resultBig = successes > 0 ? successes : "✗";
    const resultLabel = successes > 0
      ? (successes === 1 ? "Success" : "Successes")
      : "Failed";

    const portraitSrc = data.actor.img || data.actor.prototypeToken?.texture?.src;
    const newMsg = await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: data.actor }),
      content: `<div class="sr-card">
        <div class="sr-card-portrait">
          <img src="${portraitSrc}" alt="${data.actor.name}">
        </div>
        <div class="sr-card-name">${data.actor.name}</div>
        <div class="sr-card-action">${data.label} Trial</div>
        <div class="card-result ${resultClass}">
          <span class="card-result-number">${resultBig}</span>
          <span class="card-result-label">${resultLabel}</span>
        </div>
      </div>`,
    });

    // New undo for the new roll
    const newUndoId = `undo-${Date.now()}`;
    RingMenu._undoData[newUndoId] = { ...data, rollMsgId: newMsg.id };
    const gmUsers = game.users.filter(u => u.isGM).map(u => u.id);
    ChatMessage.create({
      whisper: gmUsers,
      content: `<div class="sr-undo-card">
        <span class="sr-undo-label">GM UNDO</span>
        <button type="button" class="sr-undo-trigger" data-undo-id="${newUndoId}">
          <i class="fa-solid fa-rotate-left"></i> Undo
        </button>
      </div>`,
      speaker: ChatMessage.getSpeaker({ alias: "Storm of Ravens" }),
    });
  });
});

/* ---------------------------------------- */
/*  Area Marker — Drop on Canvas            */
/* ---------------------------------------- */

Hooks.on("dropCanvasData", async (canvas, data) => {
  if (data.type !== "SRAreaMarker") return;
  if (!game.user.isGM) return;

  const label = data.label;

  // Prevent duplicate
  const existingData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
  if (existingData.areas[label]) {
    ui.notifications.warn(`Area ${label} is already on this scene.`);
    return false;
  }

  // Find or create shared "Area Markers" actor (hidden from Image Hover)
  let markerActor = game.actors.find(a => a.name === "Area Markers" && a.type === "npc");
  if (!markerActor) {
    let folder = game.folders.find(f => f.name === "Map Areas" && f.type === "Actor");
    if (!folder) folder = await Folder.create({ name: "Map Areas", type: "Actor" });
    markerActor = await Actor.create({
      name: "Area Markers",
      type: "npc",
      img: "icons/svg/circle.svg",
      folder: folder.id,
      system: { characterType: "monster", vitality: { value: 1, max: 1 }, initiative: 1 },
      flags: { "image-hover": { disable: true } },
    });
  }

  // Generate letter icon as PNG and upload to system folder
  const iconSize = 200;
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = iconSize;
  iconCanvas.height = iconSize;
  const ctx = iconCanvas.getContext("2d");
  ctx.fillStyle = "#1a1210";
  ctx.beginPath();
  ctx.arc(iconSize / 2, iconSize / 2, iconSize / 2 - 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8b1a1a";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#f5eed6";
  ctx.font = `bold ${Math.floor(iconSize * 0.5)}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, iconSize / 2, iconSize / 2 + 2);

  // Upload the generated image
  const blob = await new Promise(r => iconCanvas.toBlob(r, "image/png"));
  const file = new File([blob], `area_${label.toLowerCase()}.png`, { type: "image/png" });
  const uploadPath = "systems/storm-of-ravens/areas";
  await FilePicker.createDirectory("data", uploadPath).catch(() => {});
  const uploadResult = await FilePicker.upload("data", uploadPath, file);
  const tokenImg = uploadResult.path;

  // Create token on scene — letter is baked into the image, no name overlay
  const dropPos = canvas.grid.getSnappedPosition(data.x, data.y);
  const tokenDocs = await canvas.scene.createEmbeddedDocuments("Token", [{
    actorId: markerActor.id,
    name: label,
    x: dropPos.x,
    y: dropPos.y,
    actorLink: false,
    texture: { src: tokenImg, scaleX: 0.8, scaleY: 0.8 },
    width: 1,
    height: 1,
    displayName: CONST.TOKEN_DISPLAY_MODES.NEVER,
    disposition: CONST.TOKEN_DISPOSITIONS.NEUTRAL,
    lockRotation: true,
    locked: true,
    sort: -9999,
    flags: { "image-hover": { disable: true } },
  }]);

  const createdToken = tokenDocs[0];

  // Register in scene flags
  const areaData = canvas.scene.getFlag("storm-of-ravens", "areaData") || { areas: {}, connections: [] };
  areaData.areas[label] = {
    tokenId: createdToken.id,
    label,
    gridW: 3,
    gridH: 3,
  };
  await canvas.scene.setFlag("storm-of-ravens", "areaData", areaData);

  // Re-render GM Tools if open
  for (const app of Object.values(ui.windows)) {
    if (app.constructor.name === "GMToolsSheet" && app.rendered) {
      app.render();
    }
  }

  return false;
});
