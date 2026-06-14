/**
 * ============================================================
 *  BOT MINECRAFT - STEVENANJAY
 *  Versi: Tanpa AI (Keyword / Perintah Langsung)
 *  Framework: Mineflayer
 * ============================================================
 */

import mineflayer from 'mineflayer';
import Vec3 from 'vec3';

// Load Plugins
import { pathfinder as pathfinderPlugin, Movements, goals } from 'mineflayer-pathfinder';
import { plugin as pvpPlugin } from 'mineflayer-pvp';
import { plugin as autoEatPlugin } from 'mineflayer-auto-eat';
import { plugin as toolPlugin } from 'mineflayer-tool';
import { plugin as collectBlockPlugin } from 'mineflayer-collectblock';

import fs from 'fs';

const configFile = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

// ─── KONFIGURASI UTAMA ────────────────────────────────────────
const CONFIG = {
  host: configFile.server.host,
  port: configFile.server.port,
  username: configFile.bot.username,
  version: configFile.server.version,
  auth: configFile.bot.auth,
  FOLLOW_RANGE: 2,
  MINING_RADIUS: 30,
  RECONNECT_DELAY: configFile.bot.reconnectDelay || 5000,
  AUTO_EAT_THRESHOLD: 14,
};

// ─── STATE ───────────────────────────────────────────────────
let bot;
let isBusy = false;
let isEating = false;

// ─── FUNGSI BUAT BOT ─────────────────────────────────────────
function createBot() {
  bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username: CONFIG.username,
    version: CONFIG.version,
    auth: CONFIG.auth,
  });

  // Load plugin ke bot
  bot.loadPlugin(pathfinderPlugin);
  bot.loadPlugin(pvpPlugin);
  bot.loadPlugin(autoEatPlugin);
  bot.loadPlugin(toolPlugin);
  bot.loadPlugin(collectBlockPlugin);

  // ─── SPAWN ─────────────────────────────────────────────
  bot.once('spawn', () => {
    console.log(`[Bot] ${CONFIG.username} berhasil masuk server!`);

    // Pathfinder setup
    if (bot.pathfinder) {
      bot.pathfinder.setMovements(new Movements(bot));
    }

    if (bot.autoEat) {
      if (typeof bot.autoEat.setOpts === 'function') {
        bot.autoEat.setOpts({ priority: 'foodPoints', bannedFood: [] });
      }
      if (typeof bot.autoEat.on === 'function') {
        bot.autoEat.on('eatStart',  () => { isEating = true;  console.log('[AutoEat] Mulai makan...'); });
        bot.autoEat.on('eatFinish', () => { isEating = false; console.log('[AutoEat] Selesai makan'); });
        bot.autoEat.on('eatFail',   () => { isEating = false; });
      }
      console.log('[AutoEat] Siap');
    }

    bot.chat('Haloo! Stevenanjay siap tempur! Ketik namaku dan perintah (lompat, datang, mining, rumah, stop)');
  });

  // ─── PESAN MASUK ────────────────────────────────────────
  bot.on('message', async (jsonMsg) => {
    const rawText = jsonMsg.toString();
    if (!rawText || rawText.trim() === '') return;

    // Hanya proses jika ada nama bot di pesan
    if (!rawText.toLowerCase().includes(CONFIG.username.toLowerCase())) return;

    // Ekstrak pengirim & konten
    let senderName = 'Player';
    let userMessage = rawText;

    const matchAngle = rawText.match(/^<([^>]+)>\s*(.*)/s);
    const matchColon = rawText.match(/^([A-Za-z0-9_]{1,16}):\s*(.*)/s);

    if (matchAngle) {
      senderName  = matchAngle[1];
      userMessage = matchAngle[2];
    } else if (matchColon) {
      senderName  = matchColon[1];
      userMessage = matchColon[2];
    }

    // Jangan balas diri sendiri atau pesan sistem join/leave
    if (senderName.toLowerCase() === CONFIG.username.toLowerCase()) return;
    if (/joined the game|left the game/i.test(rawText)) return;

    console.log(`[Chat] Pesan dari ${senderName}: "${userMessage}"`);

    // Gantikan AI dengan deteksi Keyword (Perintah Langsung)
    const msgLower = userMessage.toLowerCase();

    if (msgLower.includes('lompat')) {
      bot.chat('Sip bos, Stevenanjay langsung lompat!');
      await executeAction('lompat', senderName);
    } else if (msgLower.includes('datang') || msgLower.includes('sini')) {
      bot.chat('Meluncur ke TKP bos!');
      await executeAction('datang', senderName);
    } else if (msgLower.includes('mining') || msgLower.includes('kayu')) {
      bot.chat('Siap, cari kayu dulu!');
      await executeAction('mining', senderName);
    } else if (msgLower.includes('rumah') || msgLower.includes('shelter')) {
      bot.chat('Aman, langsung bangun tempat neduh!');
      await executeAction('rumah', senderName);
    } else if (msgLower.includes('stop')) {
      executeAction('stop', senderName);
    } else {
      bot.chat('Waduh, aku kurang paham bro. Kasih command aja: lompat, datang, mining, rumah, atau stop!');
    }
  });

  // ─── SELF-DEFENSE: Hanya lawan MOB ────────────────────
  bot.on('entityHurt', (entity) => {
    if (entity !== bot.entity) return;

    const attacker = findNearestMob();
    if (!attacker) return;

    console.log(`[PvP] Diserang ${attacker.name || attacker.mobType}! Balik serang!`);
    if (bot.pvp) bot.pvp.attack(attacker);
  });

  // ─── AUTO EAT via HEALTH EVENT (fallback manual) ──────
  bot.on('health', async () => {
    if (bot.food > CONFIG.AUTO_EAT_THRESHOLD) return;
    if (isEating) return;
    if (!bot.autoEat) return;

    if (typeof bot.autoEat.eat === 'function') {
      isEating = true;
      try {
        await bot.autoEat.eat();
      } catch (_) {
        // Tidak ada makanan = normal
      } finally {
        isEating = false;
      }
      return;
    }

    if (typeof bot.autoEat.enable === 'function') {
      bot.autoEat.enable();
    }
  });

  // ─── ERROR & DISCONNECT ────────────────────────────────
  bot.on('error', (err) => console.error('[Bot] Error:', err.message));

  bot.on('end', (reason) => {
    console.log(`[Bot] Terputus: ${reason}. Reconnect ${CONFIG.RECONNECT_DELAY / 1000}s...`);
    isBusy   = false;
    isEating = false;
    setTimeout(createBot, CONFIG.RECONNECT_DELAY);
  });

  bot.on('kicked', (reason) => console.log(`[Bot] Di-kick: ${reason}`));
}

// ─── CARI MOB TERDEKAT (bukan player) ───────────────────────
function findNearestMob() {
  let closest = null;
  let closestDist = 5;

  for (const entity of Object.values(bot.entities)) {
    if (entity === bot.entity) continue;
    if (entity.type === 'player') continue;
    const dist = bot.entity.position.distanceTo(entity.position);
    if (dist < closestDist) { closestDist = dist; closest = entity; }
  }
  return closest;
}

// ─── EKSEKUSI AKSI ───────────────────────────────────────────
async function executeAction(action, senderName) {
  if (isBusy && action !== 'stop') return;

  if      (action === 'lompat')  await aksiLompat();
  else if (action === 'datang')  await aksiDatang(senderName);
  else if (action === 'mining')  await aksiMining();
  else if (action === 'rumah')   await aksiRumah();
  else if (action === 'stop')    aksiStop();
}

// ─── AKSI: LOMPAT ────────────────────────────────────────────
async function aksiLompat() {
  console.log('[Aksi] LOMPAT');
  isBusy = true;
  try {
    for (let i = 0; i < 4; i++) {
      bot.setControlState('jump', true);
      await sleep(300);
      bot.setControlState('jump', false);
      await sleep(400);
    }
  } finally { isBusy = false; }
}

// ─── AKSI: DATANG ────────────────────────────────────────────
async function aksiDatang(targetName) {
  if (!bot.pathfinder || !goals) return;

  const target = bot.players[targetName]?.entity;
  if (!target) {
    bot.chat(`${targetName}, kamu di mana bro? Gak keliatan nih!`);
    return;
  }

  console.log(`[Aksi] DATANG ke ${targetName}`);
  isBusy = true;
  try {
    bot.pathfinder.setGoal(new goals.GoalFollow(target, CONFIG.FOLLOW_RANGE), true);
    await sleep(30000); // Ikuti selama 30 detik
    bot.pathfinder.stop();
  } finally { isBusy = false; }
}

// ─── AKSI: MINING ────────────────────────────────────────────
async function aksiMining() {
  if (!bot.collectBlock) return;

  console.log('[Aksi] MINING kayu...');
  isBusy = true;

  const woodTypes = [
    'oak_log','spruce_log','birch_log','jungle_log',
    'acacia_log','dark_oak_log','mangrove_log','cherry_log','pale_oak_log',
  ];

  try {
    let targetBlock = null;
    for (const wood of woodTypes) {
      const blockId = bot.registry.blocksByName[wood]?.id;
      if (!blockId) continue;
      targetBlock = bot.findBlock({ matching: blockId, maxDistance: CONFIG.MINING_RADIUS });
      if (targetBlock) break;
    }

    if (!targetBlock) {
      bot.chat('Gak ada pohon di radius 30 blok bro!');
      return;
    }

    bot.chat('Ketemu kayu! Gas tebang sekarang!');
    await bot.collectBlock.collect(targetBlock);
    bot.chat('Kayu berhasil ditebang! GG!');
  } catch (err) {
    console.error('[Mining] Error:', err.message);
    bot.chat('Gagal nebang, mungkin ada obstacle nih');
  } finally { isBusy = false; }
}

// ─── AKSI: RUMAH ─────────────────────────────────────────────
async function aksiRumah() {
  console.log('[Aksi] Buat shelter...');
  isBusy = true;

  const buildMaterials = [
    'dirt','cobblestone','stone','oak_planks','spruce_planks',
    'birch_planks','jungle_planks','acacia_planks','dark_oak_planks',
    'oak_log','spruce_log','birch_log','sand','gravel',
  ];

  try {
    let material = null;
    for (const matName of buildMaterials) {
      const itemId = bot.registry.itemsByName[matName]?.id;
      if (!itemId) continue;
      const item = bot.inventory.findInventoryItem(itemId);
      if (item) { material = item; break; }
    }

    if (!material) {
      bot.chat('Inventory kosong, gak ada bahan buat shelter bro!');
      return;
    }

    bot.chat(`Bikin shelter darurat pake ${material.name}!`);
    await bot.equip(material, 'hand');

    const pos = bot.entity.position.floored();
    const wallOffsets = [];
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        if (Math.abs(x) === 1 || Math.abs(z) === 1) wallOffsets.push({ x, z });
      }
    }

    for (const offset of wallOffsets) {
      for (let y = 0; y <= 1; y++) {
        try {
          const targetPos  = pos.offset(offset.x, y, offset.z);
          const existing   = bot.blockAt(targetPos);
          const below      = bot.blockAt(targetPos.offset(0, -1, 0));
          if (existing?.name === 'air' && below && below.name !== 'air') {
            await bot.placeBlock(below, new Vec3(0, 1, 0));
            await sleep(250);
          }
        } catch (_) { /* skip posisi yang gagal */ }
      }
    }

    bot.chat('Shelter selesai! Aman di dalam!');
  } catch (err) {
    console.error('[Rumah] Error:', err.message);
    bot.chat('Gagal bikin shelter nih bro');
  } finally { isBusy = false; }
}

// ─── AKSI: STOP ──────────────────────────────────────────────
function aksiStop() {
  console.log('[Aksi] STOP');
  isBusy = false;
  if (bot.pathfinder) bot.pathfinder.stop();
  if (bot.pvp)        bot.pvp.stop();
  bot.clearControlStates();
  bot.chat('Oke bro, Stevenanjay stop semua aktivitas. Santai dulu!');
}

// ─── HELPER ──────────────────────────────────────────────────
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── START ───────────────────────────────────────────────────
console.log('==============================================');
console.log('  BOT MINECRAFT - STEVENANJAY (Tanpa AI)');
console.log('  Framework: Mineflayer');
console.log('==============================================');
createBot();
