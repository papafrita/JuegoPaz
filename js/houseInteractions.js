// Bespoke, stateful, original interaction engine for EVERY object in La casa de perritos de Doozie!
// Covers all 21 interactive floor props, 15 wall objects, 10 exterior house decorations,
// 4 garden mushrooms, and 3 giant flowers — plus tappable spawned micro-surprises
// (floating paper lanterns, golden wish orbs, star-popcorns, glowing sea pearls, flying rocket, etc.).

import {
  playBeeBuzz,
  playBongoRhythm,
  playBubbleStream,
  playCameraFlash,
  playCrayonScribble,
  playCrunchPop,
  playDinoHonk,
  playDJGroove,
  playDoorbellBark,
  playDrumBeat,
  playFridgeWhoosh,
  playGumballPop,
  playHamsterSqueak,
  playLullabyBell,
  playMagicWand,
  playMusicalNote,
  playPopcornPop,
  playPowerUp,
  playRainbowGlissando,
  playRainPitter,
  playRetroArcade,
  playRocketLaunch,
  playSizzleWaffle,
  playSkatingRoll,
  playSound,
  playSparkleChime,
  playSpringBoing,
  playTrophyFanfare,
  playWaterPour,
  playWindBlow,
} from './audio.js?v=20261221-sfx3';
import { GIANT_FLOWER_TARGETS } from './dollhouseWorld.js';
import { triggerNpcExpression } from './npcBehavior.js';
import {
  impulseSpring,
  spawnDandelionSeeds,
  spawnFlowerPetals,
  spawnMushroomSpores,
  spawnPoppingPopcorn,
  spawnSoundWaves,
  spawnWarmSteam,
  triggerGumballDispenser,
} from './worldPhysics.js';

// ===== CATALOGS FOR STATEFUL CYCLING INTERACTIONS =====
const DOOZIE_IDEAS = [
  { icon: 'casa', color: '#ff85b3', text: '¡Doozie dibujó una fiesta secreta con globos en la casita!' },
  { icon: 'cohete', color: '#6ecbff', text: '¡Doozie planeó un viaje en cohete hasta la luna de queso!' },
  { icon: 'mariposa', color: '#8ae889', text: '¡Doozie ideó un picnic mágico con mariposas en el jardín!' },
  { icon: 'helado', color: '#ffc266', text: '¡Doozie soñó una torre gigante de helados con Cremita!' },
  { icon: 'arcoiris', color: '#c48eff', text: '¡Doozie dibujó un tobogán de arcoíris gigante!' },
];

const WARDROBE_OUTFITS = [
  { icon: 'mono', name: 'un moño rosa súper elegante', color: '#ff7fb3' },
  { icon: 'flor', name: 'una corona de flores del jardín', color: '#86e37a' },
  { icon: 'estrella-brillante', name: 'una diadema de estrella pop', color: '#ffe05d' },
  { icon: 'concha', name: 'un broche perlado del mar', color: '#7ee6ff' },
  { icon: 'corazon', name: 'lentes mágicos de corazón', color: '#ff6d9c' },
  { icon: 'vestido', name: 'un traje de gala súper brillante', color: '#c592ff' },
];

const SKATE_PALETTES = [
  { name: 'arcoíris clásico', cols: ['#ff6b9c', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff'] },
  { name: 'algodón pastel', cols: ['#ffb3d9', '#ffd9a8', '#fff4b3', '#b8f2e6', '#d9c2ff'] },
  { name: 'neón galáctico', cols: ['#ff4fd8', '#6beeff', '#ffe84d', '#9eff6b', '#b07cff'] },
  { name: 'selva tropical', cols: ['#ff7a59', '#ffd15c', '#5ce082', '#38d2d9', '#ff94c2'] },
];

const SHIRT_DESIGNS = [
  { icon: 'ovillo', label: 'pompones de colores', bg: '#fff3d6', accent: '#ff719c', pattern: 'pompoms' },
  { icon: 'arcoiris', label: 'arcoíris brillante', bg: '#eefaff', accent: '#6bcaf5', pattern: 'rainbow' },
  { icon: 'notas', label: 'notas musicales rockeras', bg: '#f6eeff', accent: '#b584f5', pattern: 'notes' },
  { icon: 'corazon', label: 'corazón súper brillante', bg: '#fff0f6', accent: '#ff6e9f', pattern: 'hearts' },
  { icon: 'estrella-brillante', label: 'estrella galáctica', bg: '#fffbe6', accent: '#f5b832', pattern: 'stars' },
];

const DJ_GENRES = [
  { name: 'Disco Brillante', cols: ['#ff70c2', '#6beeff', '#ffe05d'] },
  { name: 'Pop Perruno', cols: ['#ff88b8', '#b88cff', '#7ee8ff'] },
  { name: 'Funky Arcoíris', cols: ['#ff9c59', '#ffe259', '#7ee389'] },
  { name: 'Fiesta Tropical', cols: ['#5ce0e6', '#ff6f9c', '#ffe266'] },
];

const WOOFLE_TOPPINGS = [
  { icon: 'fresa', name: 'crema batida y fresa fresca', drizzle: '#ff749c', text: '¡Mmm, calentito! ¡Salió un gofre perruno con crema y fresa!' },
  { icon: 'arandanos', name: 'arándanos azules y miel', drizzle: '#738eff', text: '¡Yum! ¡Un gofre perruno esponjoso con arándanos y miel!' },
  { icon: 'estrella-brillante', name: 'chispas arcoíris crujientes', drizzle: '#ffd84d', text: '¡Qué fiesta! ¡Un gofre perruno cubierto de chispas de colores!' },
  { icon: 'helado', name: 'helado de vainilla derretido', drizzle: '#ffb8e2', text: '¡Delicioso! ¡Un gofre perruno con bola de helado gigante!' },
];

const FRIDGE_TREATS = [
  { icon: 'helado', name: 'helado de fresa', role: 'food' },
  { icon: 'fresa', name: 'fresa dulce', role: 'food' },
  { icon: 'paleta', name: 'paleta helada', role: 'food' },
  { icon: 'sandia', name: 'sandía fresquita', role: 'food' },
  { icon: 'arandanos', name: 'arándanos mágicos', role: 'food' },
  { icon: 'hueso', name: 'galleta de huesito', role: 'food' },
];

const CONTROLLER_POWERUPS = [
  { id: 'turbo', name: '¡Modo Turbo Arcoíris!', color: '#ff70c2', icon: 'arcoiris', msg: '¡Modo Turbo Arcoíris! ¡Doozie y Puggie dejan chispas al correr!' },
  { id: 'spring', name: '¡Súper Salto Resorte!', color: '#7ee86b', icon: 'estrella-brillante', msg: '¡Súper Salto Resorte! ¡Boing, boing hasta las nubes!' },
  { id: 'shield', name: '¡Escudo de Estrellas!', color: '#6beeff', icon: 'estrella', msg: '¡Escudo de Estrellas! ¡Estrellitas doradas giran alrededor de ustedes!' },
  { id: 'pixel', name: '¡Lluvia Pixelada!', color: '#ffe05d', icon: 'corazon', msg: '¡Lluvia Pixelada! ¡Corazones y estrellas saltan por todos lados!' },
];

const DINO_VEHICLES = [
  { kind: 'car', color: '#9c6ae8', accent: '#ffe05d', name: 'Auto Dino Morado', msg: '¡Run, run! ¡El Auto Dino Morado acelera por la pista holográfica!' },
  { kind: 'digger', color: '#ffd24d', accent: '#ff8a4c', name: 'Excavadora Brontosaurio', msg: '¡Pip, pip! ¡La Excavadora Brontosaurio avanza moviendo su pala!' },
  { kind: 'boat', color: '#4cc3f5', accent: '#9effe8', name: 'Barquito Dino Azul', msg: '¡Splash! ¡El Barquito Dino Azul navega sobre olas brillantes!' },
];

const GARDEN_FLOWER_SPOTS = [
  { x: 965, y: 2996, col: '#ff78b4', center: '#ffe45e', scale: 1.05 },
  { x: 1030, y: 3032, col: '#b88aff', center: '#fff08a', scale: 0.96 },
  { x: 1218, y: 3022, col: '#ffae52', center: '#fff6a6', scale: 1.08 },
  { x: 1285, y: 2992, col: '#6ce2f5', center: '#ffe066', scale: 0.94 },
  { x: 912, y: 3042, col: '#ff6f8e', center: '#ffe878', scale: 0.92 },
  { x: 1175, y: 2972, col: '#ffe259', center: '#ff82b2', scale: 0.98 },
  { x: 735, y: 3015, col: '#a8f078', center: '#ff96c2', scale: 1.02 },
];

// ===== INITIAL INTERACTIONS STATE =====
export function createInteractionsState() {
  return {
    // Persistent & cycling prop states
    sofaCombo: 0,
    sofaLastTap: 0,
    ideaUntil: 0,
    wardrobeOutfitIdx: -1,
    wardrobeTapCount: 0,
    wardrobePopUntil: 0,
    puggiePizza: null, // { x, y, vx, vy, rot, life }
    moonLampMode: 0, // 0: off/gentle, 1: soft moonbeam, 2: starry planetarium, 3: pastel aurora
    skatePaletteIdx: 0,
    skateRide: null, // { prog, paletteIdx, dir }
    paintTrails: [], // persistent rainbow streaks on Craft floor (max 3)
    shirtDesignIdx: 0,
    shirtSparkleUntil: 0,
    dryerBeamUntil: 0,
    runwayShowUntil: 0,
    runwayFlashes: [], // { x, y, life, maxLife, r }
    mirrorGlamUntil: 0,
    wateringUntil: 0,
    wateredFlowers: [], // { x, y, col, center, scale, grow, bounce }
    messageBottleUntil: 0,
    djGenreIdx: 0,
    djDiscoUntil: 0,
    drumGrooveIdx: 0,
    drumGlowUntil: 0,
    pawRipples: [], // { x, y, r, maxR, alpha, color }
    fridgeFrostUntil: 0,
    fridgeTreatIdx: 0,
    gingerbreadLightsOn: false,
    wooflePopUntil: 0,
    woofleToppingIdx: 0,
    glowPopsVortexUntil: 0,
    powerUp: null, // { id, color, icon, until, trailTimer }
    dinoRace: null, // { kind, color, accent, x, startX, endX, y, prog, dir }
    trophyLevel: 0,
    trophyCelebrateUntil: 0,
    fireworks: [], // { x, y, color, prog, sparks }

    // Wall prop persistent/cycling states
    popsicleMode: 0, // 0: off, 1: rainbow cones, 2: party blink, 3: cozy pastel
    portholeVisitor: null, // { kind: 'octopus'|'seahorse'|'jelly', prog, y }
    portholeVisitorIdx: 0,
    kitchenWindowScene: 0, // 0: sunny+bird, 1: rainbow, 2: heart balloon, 3: starry night
    neonPaletteIdx: 0,
    fairyLightMode: 0, // 0: off, 1: rainbow chase, 2: star twinkle, 3: neon pulse
    hangingDrumHit: { left: 0, right: 0 },
    shootingStars: [], // { x, y, vx, vy, life, maxLife, color }
    floatingDoodles: [], // { x, y, vx, vy, kind, color, rot, life, maxLife }
    satinRibbons: [], // { x, y, color, hi, phase, life, maxLife, len }
    sprinkleRain: [], // { x, y, vx, vy, floorY, color, rot, vrot, life, maxLife }
    arcadePopups: [], // { x, y, vy, kind, color, life, maxLife }

    // Exterior persistent/cycling states
    gumballTapCount: 0,
    houseFaceExpr: 0, // 0: wink, 1: heart eyes, 2: giggle ^ ^
    cloudModes: { 'ext-cloud-left': 0, 'ext-cloud-right': 0 },
    cloudRaindrops: [], // { x, y, vy, color, life }
    skyRocket: null, // { x, y, vx, vy, angle, life, maxLife, trail }
    earSwirlUntil: { left: 0, right: 0 },
    mushroomRings: [], // { x, y, r, maxR, color, alpha }

    // Tappable interactive micro-entities spawned by props!
    // Kinds: 'lantern' | 'wish-orb' | 'star-popcorn' | 'pearl' | 'glow-pop' | 'idea-bubble'
    tappables: [],
  };
}

// ===== HELPER: SPAWN TAPPABLE MICRO-SURPRISE =====
function pushTappable(ix, item) {
  ix.tappables.push(item);
  if (ix.tappables.length > 26) ix.tappables.shift();
}

function launchFirework(ix, x, y, color) {
  const sparks = [];
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.2;
    const spd = 85 + Math.random() * 110;
    sparks.push({ angle: a, spd, size: 7 + Math.random() * 5 });
  }
  ix.fireworks.push({ x, y, color, prog: 0, sparks });
  if (ix.fireworks.length > 8) ix.fireworks.shift();
}

// ===== TAP HIT-TEST FOR SPAWNED INTERACTIVE MICRO-ENTITIES =====
export function hitTestInteractiveEffects(x, y, state, particles, setMessage) {
  const ix = state.ix;
  if (!ix) return false;

  // 1. Check tappable floating surprises (lanterns, wish orbs, star-popcorns, sea pearls, glow-pops, idea bubble)
  for (let i = ix.tappables.length - 1; i >= 0; i--) {
    const t = ix.tappables[i];
    if (Math.hypot(x - t.x, y - t.y) <= t.r + 30) {
      ix.tappables.splice(i, 1);
      particles.addRipple(t.x, t.y, t.color || '#ffe46b');

      if (t.kind === 'lantern') {
        launchFirework(ix, t.x, t.y, t.color);
        playSparkleChime();
        playSound('pop');
        particles.spawnSparkles(t.x, t.y, 18, [t.color, '#ffe46b', '#ffffff']);
        setMessage('¡Pum de chispitas! ¡El farolito brilló como un fuego artificial!', { speak: false });
      } else if (t.kind === 'wish-orb') {
        playMagicWand();
        particles.spawnSparkles(t.x, t.y, 20, ['#fff6b0', '#ff9ec2', '#7ee6ff', '#ffffff']);
        particles.spawnEmojiBurst('estrella-brillante', t.x, t.y, 4, 170);
        setMessage('¡Deseo pedido! ¡Qué mágica estrellita del diente de león!', { speak: false });
      } else if (t.kind === 'star-popcorn') {
        playCrunchPop();
        particles.spawnSparkles(t.x, t.y, 14, ['#fff7b8', '#ffd85c', '#ffffff']);
        setMessage('¡Cranch! ¡Atrapaste una palomita estelar súper crujiente!', { speak: false });
      } else if (t.kind === 'pearl') {
        playBubbleStream();
        particles.spawnSparkles(t.x, t.y, 16, ['#ffffff', '#ffc6e8', '#9ff2ff', '#d8bcff']);
        particles.spawnInteractiveBubbles(t.x, t.y, 3);
        setMessage('¡Plip! ¡La perla marina soltó brillo de sirena!', { speak: false });
      } else if (t.kind === 'glow-pop') {
        playGumballPop();
        particles.spawnSparkles(t.x, t.y, 16, [t.color, '#ffffff', '#ffe46b']);
        setMessage('¡Mmm, dulce! ¡Atrapaste una paleta brillante de algodón!', { speak: false });
      } else if (t.kind === 'idea-bubble') {
        playSparkleChime();
        playSound('celebracion');
        particles.spawnEmojiBurst(t.icon || 'estrella-brillante', t.x, t.y, 6, 180);
        setMessage('¡Bing! ¡Una gran idea brillante de Doozie!', { speak: false });
      }
      return true;
    }
  }

  // 2. Tap flying toy rocket in the sky for extra boost & star burst!
  if (ix.skyRocket && Math.hypot(x - ix.skyRocket.x, y - ix.skyRocket.y) < 110) {
    playRocketLaunch();
    launchFirework(ix, ix.skyRocket.x, ix.skyRocket.y, '#7ce8ff');
    particles.spawnSparkles(ix.skyRocket.x, ix.skyRocket.y, 22, ['#7ce8ff', '#ffe266', '#ff82c4', '#ffffff']);
    setMessage('¡Fiuuu! ¡Le diste turbo al cohete de Pixelín en el cielo!');
    return true;
  }

  return false;
}

// ===== 1. BESPOKE FLOOR PROP INTERACTIONS (ALL 21 NON-MINIGAME FLOOR PROPS!) =====
export function triggerPropInteraction(prop, state, { particles, setMessage, spawnWorldToy, noteIndexRef }) {
  const ix = state.ix;
  const now = performance.now();
  const hostNpc = state.npcs[prop.roomId];
  const bounceDuration = prop.id === 'bed' ? 1600 : 1850;
  state.propAnimations.set(prop.id, now + bounceDuration);
  state.celebrateUntil = Math.max(state.celebrateUntil, now + 1800);

  if (hostNpc) {
    hostNpc.happyUntil = Math.max(hostNpc.happyUntil, now + 2600);
    triggerNpcExpression(hostNpc, prop.icon || 'estrella-brillante', 'play', 2600);
  }

  let baseSound = 'pop';

  switch (prop.id) {
    // ---------- HABITACIÓN DE DOOZIE ----------
    case 'bed': {
      // Trampolín musical arcoíris con combos de salto!
      if (now - ix.sofaLastTap < 4200) ix.sofaCombo = Math.min(ix.sofaCombo + 1, 3);
      else ix.sofaCombo = 1;
      ix.sofaLastTap = now;
      impulseSpring(state.physics, 'sofa-bounce', 1.6 + ix.sofaCombo * 0.55);
      state.bigJumpUntil = now + (ix.sofaCombo >= 3 ? 1100 : 780);
      playSpringBoing();
      playMusicalNote(ix.sofaCombo + 1);
      particles.spawnSparkles(prop.x, prop.y - 105, 14 + ix.sofaCombo * 6, ['#ff74a4', '#ffb86c', '#ffe26a', '#8ae6ff', '#c99eff']);
      particles.spawnEmojiBurst('corazon', prop.x, prop.y - 115, 4 + ix.sofaCombo * 2, 210);
      if (ix.sofaCombo >= 3) {
        baseSound = 'celebracion';
        particles.spawnConfetti(prop.x, prop.y - 140, 28);
        playRainbowGlissando();
        setMessage('¡SÚPER BOING ARCOÍRIS! ¡Doozie y Puggie saltaron altísimo en el sofá!');
        ix.sofaCombo = 0;
      } else if (ix.sofaCombo === 2) {
        setMessage('¡Boing, boing, más alto! ¡El sofá arcoíris rebota como un trampolín!');
      } else {
        setMessage('¡Boing! ¡Qué suavecito y elástico es el sofá arcoíris de Doozie!');
      }
      break;
    }

    case 'orange-table': {
      // Proyector holográfico de ideas de Doozie + burbuja atrapable!
      state.ideaIndex = (state.ideaIndex + 1) % DOOZIE_IDEAS.length;
      const idea = DOOZIE_IDEAS[state.ideaIndex];
      ix.ideaUntil = now + 7500;
      playMagicWand();
      particles.spawnSparkles(prop.x, prop.y - 140, 18, [idea.color, '#ffe46b', '#ffffff']);
      // Spawn a tappable floating idea bubble!
      ix.tappables = ix.tappables.filter((t) => t.kind !== 'idea-bubble');
      pushTappable(ix, {
        kind: 'idea-bubble',
        icon: idea.icon,
        color: idea.color,
        x: prop.x,
        y: prop.y - 210,
        vx: 0,
        vy: -10,
        r: 48,
        wobble: Math.random() * Math.PI * 2,
        life: 7.5,
        maxLife: 7.5,
      });
      setMessage(idea.text);
      break;
    }

    case 'wardrobe': {
      // Armario mágico: cambia el disfraz real de Doozie y Puggie + ¡Pizza sorpresa del bolsito!
      ix.wardrobeOutfitIdx = (ix.wardrobeOutfitIdx + 1) % WARDROBE_OUTFITS.length;
      ix.wardrobeTapCount += 1;
      ix.wardrobePopUntil = now + 2600;
      impulseSpring(state.physics, 'wardrobe-doors', 1.8);
      const outfit = WARDROBE_OUTFITS[ix.wardrobeOutfitIdx];
      state.player.wornIcon = outfit.icon;
      state.buddy.wornIcon = WARDROBE_OUTFITS[(ix.wardrobeOutfitIdx + 1) % WARDROBE_OUTFITS.length].icon;
      baseSound = 'ropa';
      playMagicWand();
      particles.spawnConfetti(prop.x, prop.y - 140, 26);
      particles.spawnSparkles(state.player.x, state.player.y - 200, 18, [outfit.color, '#ffe46b', '#ffffff']);
      if (ix.wardrobeTapCount % 2 === 0) {
        // Puggie's pink pouch pops out a bouncy pizza slice!
        ix.puggiePizza = {
          x: prop.x - 16,
          y: prop.y - 125,
          vx: -115,
          vy: -360,
          floorY: prop.y + 10,
          rot: 0,
          life: 4.2,
        };
        playSpringBoing();
        setMessage(`¡Guau! ¡Se pusieron ${outfit.name} y saltó pizza sorpresa del bolsito de Puggie!`);
      } else {
        setMessage(`¡Qué estilo! ¡Doozie y Puggie se pusieron ${outfit.name}!`);
      }
      break;
    }

    // ---------- ZONA DE LOS DULCES SUEÑOS ----------
    case 'moon-lamp': {
      // Proyector de 3 ambientes nocturnos: Luna suave -> Planetario constelaciones -> Aurora pastel!
      ix.moonLampMode = (ix.moonLampMode + 1) % 4;
      playSound('interruptor');
      playLullabyBell();
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 150, 22, ['#fff3a6', '#d8bcff', '#8ae6ff', '#ffffff']);
      if (ix.moonLampMode === 1) {
        particles.spawnEmojiBurst('luna', prop.x, prop.y - 155, 5, 160);
        setMessage('¡Luz de luna suavecita! ¡La lámpara de Ensueño brilla para soñar bonito!');
      } else if (ix.moonLampMode === 2) {
        state.restingUntil = now + 3200;
        particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 160, 6, 190);
        setMessage('¡Mira el cielo estrellado! ¡La lámpara proyectó constelaciones mágicas en el cuarto!');
      } else if (ix.moonLampMode === 3) {
        playRainbowGlissando();
        setMessage('¡Qué hermoso! ¡Una aurora boreal de colores pastel baila en el techo!');
      } else {
        setMessage('¡Clic! ¡Volvió la luz de día en el cuarto de Ensueño!');
      }
      break;
    }

    case 'popcorn-bowl': {
      // Volcán de palomitas + 5 palomitas estelares flotantes atrapables!
      playPopcornPop();
      spawnPoppingPopcorn(state.physics, prop.x, prop.y - 55, 16);
      particles.spawnSparkles(prop.x, prop.y - 95, 16, ['#fff6b0', '#ffd85c', '#ff9ec2']);
      for (let i = 0; i < 5; i++) {
        pushTappable(ix, {
          kind: 'star-popcorn',
          color: '#ffe46b',
          x: prop.x + (i - 2) * 58 + (Math.random() - 0.5) * 26,
          y: prop.y - 115 - Math.random() * 55,
          vx: (Math.random() - 0.5) * 48,
          vy: -36 - Math.random() * 32,
          r: 30,
          wobble: Math.random() * Math.PI * 2,
          life: 6.5 + Math.random() * 1.5,
          maxLife: 8.0,
        });
      }
      if (hostNpc) triggerNpcExpression(hostNpc, 'estrella-brillante', 'happy', 2800);
      setMessage('¡Plop, plop, plop! ¡Saltan palomitas estelares! ¡Tócalas en el aire para atraparlas!');
      break;
    }

    // ---------- ZONA DE MANUALIDADES ----------
    case 'skateboard': {
      // Patineta recorre la habitación haciendo truco y pintando una pista arcoíris persistente!
      ix.skatePaletteIdx = (ix.skatePaletteIdx + 1) % SKATE_PALETTES.length;
      const pal = SKATE_PALETTES[ix.skatePaletteIdx];
      state.skateAnimUntil = now + 2600;
      ix.skateRide = { prog: 0, paletteIdx: ix.skatePaletteIdx, dir: ix.skatePaletteIdx % 2 === 0 ? 1 : -1 };
      ix.paintTrails.push({
        y: prop.y + 4 + (ix.paintTrails.length % 3) * 14,
        cols: pal.cols,
        seed: Math.random() * 10,
        alpha: 1,
        life: 16,
      });
      if (ix.paintTrails.length > 3) ix.paintTrails.shift();
      baseSound = 'celebracion';
      playSkatingRoll();
      playRainbowGlissando();
      particles.spawnConfetti(prop.x, prop.y - 80, 24);
      setMessage(`¡Yuju! ¡La patineta de Perricaja hizo un truco pintando rayas ${pal.name}!`);
      break;
    }

    case 'lantern-stool': {
      // Botón gigante que lanza 4 farolitos flotantes (tocarlos los vuelve fuegos artificiales!)
      playSound('interruptor');
      playSpringBoing();
      playMagicWand();
      particles.spawnSparkles(prop.x, prop.y - 120, 18, ['#ffd85c', '#ff85b3', '#7ee6ff', '#c99eff']);
      const lanternCols = ['#ff88b8', '#ffd85c', '#7ee8ff', '#c59bff'];
      for (let i = 0; i < 4; i++) {
        pushTappable(ix, {
          kind: 'lantern',
          color: lanternCols[i % lanternCols.length],
          x: prop.x + (i - 1.5) * 62,
          y: prop.y - 125 - i * 18,
          vx: (Math.random() - 0.5) * 34,
          vy: -42 - Math.random() * 24,
          r: 34,
          wobble: i * 1.4,
          life: 8.5 + Math.random() * 1.5,
          maxLife: 10.0,
        });
      }
      setMessage('¡Clic-boing! ¡Suben farolitos brillantes! ¡Tócalos para ver chispitas mágicas!');
      break;
    }

    case 'pompom-stand': {
      // Maniquí de camisetas con 5 diseños visibles con insignia y pompones!
      ix.shirtDesignIdx = (ix.shirtDesignIdx + 1) % SHIRT_DESIGNS.length;
      state.shirtDesign = ix.shirtDesignIdx;
      ix.shirtSparkleUntil = now + 2800;
      const design = SHIRT_DESIGNS[ix.shirtDesignIdx];
      if (hostNpc) hostNpc.heldIcon = design.icon;
      baseSound = 'ropa';
      playSound('cintas', { volumeScale: 0.75 });
      playSparkleChime();
      particles.spawnConfetti(prop.x, prop.y - 125, 24);
      particles.spawnEmojiBurst(design.icon, prop.x, prop.y - 135, 5, 175);
      setMessage(`¡Qué creativa! ¡Diseñaste una camiseta de ${design.label} con Perricaja!`);
      break;
    }

    // ---------- ZONA DE BURBUJAS ----------
    case 'jellyfish-dryer': {
      // Secador medusa luminoso + corona/peinado brillante en Doozie, Puggie y Brillo de mar!
      ix.dryerBeamUntil = now + 4500;
      const styles = ['estrella-brillante', 'concha', 'mono', 'flor'];
      const chosen = styles[Math.floor(Math.random() * styles.length)];
      state.player.wornIcon = chosen;
      state.buddy.wornIcon = chosen;
      if (hostNpc) hostNpc.wornIcon = chosen;
      playSound('secador');
      playMagicWand();
      particles.spawnInteractiveBubbles(prop.x, prop.y - 140, 7);
      particles.spawnSparkles(prop.x, prop.y - 110, 22, ['#b8f7ff', '#ffb8df', '#ffe680', '#ffffff']);
      setMessage('¡Fiuuu! ¡El secador medusa y la varita de perla hicieron peinados súper brillantes!');
      break;
    }

    case 'fashion-runway': {
      // Desfile completo con reflectores cruzados, alfombra luminosa y flashes de cámara!
      ix.runwayShowUntil = now + 5200;
      state.celebrateUntil = now + 4500;
      state.bigJumpUntil = now + 900;
      for (let i = 0; i < 6; i++) {
        ix.runwayFlashes.push({
          x: prop.x + (Math.random() - 0.5) * 440,
          y: prop.y - 80 - Math.random() * 210,
          delay: i * 0.42,
          life: 0.42,
          maxLife: 0.42,
          r: 72 + Math.random() * 44,
        });
      }
      baseSound = 'cintas';
      playCameraFlash();
      playRainbowGlissando();
      particles.spawnConfetti(prop.x, prop.y - 130, 32);
      setMessage('¡Flash, flash! ¡Desfile de estrellas en la pasarela mágica de Brillo de mar!');
      break;
    }

    case 'shell-mirror': {
      // Espejo mágico perlado + 5 perlas marinas flotantes atrapables!
      ix.mirrorGlamUntil = now + 4000;
      const seaIcons = ['concha', 'mono', 'estrella-brillante', 'corazon'];
      const pick = seaIcons[Math.floor(Math.random() * seaIcons.length)];
      state.player.wornIcon = pick;
      baseSound = 'logro';
      playMagicWand();
      playBubbleStream();
      particles.spawnSparkles(prop.x, prop.y - 135, 22, ['#fff5c8', '#ffc6e8', '#9ff2ff', '#ffffff']);
      for (let i = 0; i < 5; i++) {
        pushTappable(ix, {
          kind: 'pearl',
          color: ['#ffd6ee', '#ccf7ff', '#fff4c2', '#e4d1ff'][i % 4],
          x: prop.x + (i - 2) * 52,
          y: prop.y - 120 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 32,
          vy: -28 - Math.random() * 24,
          r: 26,
          wobble: i * 1.1,
          life: 7.2,
          maxLife: 7.2,
        });
      }
      setMessage('¡Qué brillo de sirena! ¡Toca las perlas mágicas que flotan del espejo!');
      break;
    }

    // ---------- JARDÍN DE LOS CACHORROS ----------
    case 'wish-lantern': {
      // Diente de león mágico: soplido + semillas + 4 orbes de deseo atrapables + Crucero Brillante!
      state.glowCruiseUntil = now + 7500;
      baseSound = 'logro';
      playWindBlow();
      playMagicWand();
      spawnDandelionSeeds(state.physics, prop.x, prop.y - 125, 18);
      if (state.critters?.puppyBee) state.critters.puppyBee.happyUntil = now + 4500;
      if (state.critters?.butterflies) {
        state.critters.butterflies.forEach((b) => { b.happyUntil = now + 4500; });
      }
      for (let i = 0; i < 4; i++) {
        pushTappable(ix, {
          kind: 'wish-orb',
          color: '#fff3a6',
          x: prop.x + 35 + i * 74,
          y: prop.y - 130 - Math.random() * 70,
          vx: 26 + Math.random() * 34,
          vy: -26 - Math.random() * 22,
          r: 34,
          wobble: i * 1.5,
          life: 8.5,
          maxLife: 8.5,
        });
      }
      setMessage('¡Fiuuu! ¡Volaron deseos brillantes y se iluminaron las luciérnagas del jardín!');
      break;
    }

    case 'watering-can': {
      // Regadera mágica: vierte chorro real de agua y brotan flores animadas persistentes en el pasto!
      ix.wateringUntil = now + 2400;
      ix.messageBottleUntil = now + 3400;
      state.gardenBlooms = Math.min(state.gardenBlooms + 1, GARDEN_FLOWER_SPOTS.length);
      if (ix.wateredFlowers.length < GARDEN_FLOWER_SPOTS.length) {
        const spot = GARDEN_FLOWER_SPOTS[ix.wateredFlowers.length];
        ix.wateredFlowers.push({ ...spot, grow: 0.05, bounce: 1.0 });
      } else {
        // Already full garden: make every sprouted flower bounce joyfully!
        ix.wateredFlowers.forEach((f) => { f.bounce = 1.0; });
      }
      playWaterPour();
      particles.spawnWaterDrops(prop.x - 40, prop.y - 82, 22);
      particles.spawnEmojiBurst('flor', prop.x - 65, prop.y - 45, 5, 175);
      setMessage(
        ix.wateredFlowers.length < GARDEN_FLOWER_SPOTS.length
          ? '¡Plish, plash! ¡Con el agüita mágica brotó una florecita nueva en el jardín!'
          : '¡Qué jardín tan lleno de flores! ¡Todas bailan felices con el agüita mágica!',
      );
      break;
    }

    // ---------- ZONA DE BAILE ----------
    case 'radio': {
      // Cabina DJ interactiva: 4 géneros musicales reales + bola disco + ecualizador!
      ix.djGenreIdx = (ix.djGenreIdx + 1) % DJ_GENRES.length;
      ix.djDiscoUntil = now + 6500;
      state.danceUntil = now + 6500;
      const genre = DJ_GENRES[ix.djGenreIdx];
      baseSound = 'celebracion';
      playDJGroove(ix.djGenreIdx);
      spawnSoundWaves(state.physics, prop.x, prop.y - 95, genre.cols[0], 4);
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 125, 8, 210);
      particles.spawnConfetti(2060, 2480, 20);
      setMessage(`¡DJ Musican en acción! ¡Ritmo de ${genre.name} y bajó la bola disco!`);
      break;
    }

    case 'drum-sofa': {
      // Batería bongo luminosa con 3 ritmos + ondas de huellita en el piso!
      ix.drumGrooveIdx = (ix.drumGrooveIdx + 1) % 3;
      ix.drumGlowUntil = now + 3200;
      state.danceUntil = Math.max(state.danceUntil, now + 3200);
      playBongoRhythm(ix.drumGrooveIdx);
      const cols = ['#ffe05d', '#ff74b8', '#6beeff'];
      const col = cols[ix.drumGrooveIdx];
      spawnSoundWaves(state.physics, prop.x, prop.y - 70, col, 3);
      ix.pawRipples.push({ x: prop.x, y: prop.y + 4, r: 30, maxR: 230, alpha: 0.95, color: col });
      particles.spawnEmojiBurst('notas', prop.x, prop.y - 95, 5, 175);
      const msgs = [
        '¡Bum, taca-tum! ¡Ritmo de bongo brillante en la mesita tambor!',
        '¡Pom, pom, patitas! ¡Las huellitas luminosas bailan en el piso!',
        '¡Taca-taca-bum! ¡Qué buen solo de tambor con Musican!',
      ];
      setMessage(msgs[ix.drumGrooveIdx]);
      break;
    }

    // ---------- ZONA DELICIOSA ----------
    case 'puppy-fridge': {
      // Nevera perrito: vapor helado + saca un bocadillo 3D arrastrable real + lucecitas de jengibre!
      ix.fridgeFrostUntil = now + 2600;
      ix.gingerbreadLightsOn = !ix.gingerbreadLightsOn;
      impulseSpring(state.physics, 'fridge-door', 1.7);
      const treat = FRIDGE_TREATS[ix.fridgeTreatIdx % FRIDGE_TREATS.length];
      ix.fridgeTreatIdx += 1;
      if (spawnWorldToy) {
        spawnWorldToy(treat, prop.x - 10 + (Math.random() - 0.5) * 90, prop.y + 38, prop.floor);
      }
      baseSound = 'puerta';
      playFridgeWhoosh();
      particles.spawnSparkles(prop.x - 20, prop.y - 100, 18, ['#b8f5ff', '#ff9cc0', '#ffffff']);
      setMessage(`¡Se abrió la nevera de Cremita! ¡Salió ${treat.name} para darles de comer a tus amigos!`);
      break;
    }

    case 'woofle-bar': {
      // Estación de gofres perrunos: chisporroteo real + gofre dorado con huellita que salta con toppings!
      ix.woofleToppingIdx = (ix.woofleToppingIdx + 1) % WOOFLE_TOPPINGS.length;
      state.woofleStyle = ix.woofleToppingIdx;
      ix.wooflePopUntil = now + 5200;
      const top = WOOFLE_TOPPINGS[ix.woofleToppingIdx];
      spawnWarmSteam(state.physics, prop.x, prop.y - 34, 12);
      state.buddy.heldIcon = top.icon;
      baseSound = 'celebracion';
      playSizzleWaffle();
      particles.spawnSparkles(prop.x, prop.y - 125, 18, ['#ffe066', top.drizzle, '#ffffff']);
      setMessage(top.text);
      break;
    }

    case 'glow-pops': {
      // Torbellino de algodón luminoso + 4 paletas neón flotantes atrapables + paleta en la mano!
      ix.glowPopsVortexUntil = now + 4200;
      state.player.heldIcon = 'paleta';
      playMagicWand();
      playGumballPop();
      particles.spawnSparkles(prop.x, prop.y - 120, 22, ['#ffa8e4', '#ffe46b', '#9ff2ff', '#c592ff']);
      const popCols = ['#ff85c8', '#7ceeff', '#ffe46b', '#c99eff'];
      for (let i = 0; i < 4; i++) {
        pushTappable(ix, {
          kind: 'glow-pop',
          color: popCols[i % popCols.length],
          x: prop.x + (i - 1.5) * 52,
          y: prop.y - 115 - i * 16,
          vx: (Math.random() - 0.5) * 32,
          vy: -34 - Math.random() * 24,
          r: 28,
          wobble: i * 1.3,
          life: 7.5,
          maxLife: 7.5,
        });
      }
      setMessage('¡Torbellino dulce! ¡Paletas brillantes de algodón flotan en la cocina de Cremita!');
      break;
    }

    // ---------- ZONA DE JUEGOS ----------
    case 'controller': {
      // Mando de hueso dorado: activa 4 SÚPER PODERES reales en Doozie y Puggie!
      const nextIdx = ix.powerUp ? (CONTROLLER_POWERUPS.findIndex((p) => p.id === ix.powerUp.id) + 1) % CONTROLLER_POWERUPS.length : 0;
      const pwr = CONTROLLER_POWERUPS[nextIdx];
      ix.powerUp = { ...pwr, until: now + 9000, trailTimer: 0 };
      state.bigJumpUntil = now + (pwr.id === 'spring' ? 1100 : 700);
      baseSound = 'celebracion';
      playPowerUp(nextIdx);
      spawnSoundWaves(state.physics, prop.x, prop.y - 52, pwr.color, 3);
      particles.spawnSparkles(state.player.x, state.player.y - 120, 22, [pwr.color, '#ffe46b', '#ffffff']);
      setMessage(pwr.msg);
      break;
    }

    case 'dino-garage': {
      // Pista holográfica DinoPerrito: el vehículo sale conduciendo a lo ancho de la habitación!
      state.dinoVehicle = (state.dinoVehicle + 1) % DINO_VEHICLES.length;
      const veh = DINO_VEHICLES[state.dinoVehicle];
      state.physics.dinoDriveUntil = now + 3800;
      ix.dinoRace = {
        ...veh,
        startX: 4420,
        endX: 5025,
        x: prop.x,
        y: prop.y + 12,
        prog: 0,
        dir: state.dinoVehicle % 2 === 0 ? -1 : 1,
      };
      baseSound = 'celebracion';
      if (veh.kind === 'boat') playSound('agua-splash');
      else playDinoHonk();
      particles.spawnSparkles(prop.x, prop.y - 70, 18, [veh.color, veh.accent, '#ffffff']);
      setMessage(veh.msg);
      break;
    }

    case 'game-screen': {
      // Trofeo arcoíris de huellita: sube de nivel (1★ a 4★+) + foco dorado + fuegos artificiales!
      ix.trophyLevel = (ix.trophyLevel % 4) + 1;
      ix.trophyCelebrateUntil = now + 5200;
      state.celebrateUntil = now + 3200;
      baseSound = 'logro';
      playTrophyFanfare(ix.trophyLevel);
      particles.spawnConfetti(prop.x, prop.y - 120, 30);
      particles.spawnEmojiBurst('estrella-brillante', prop.x, prop.y - 115, 7, 210);
      launchFirework(ix, prop.x - 135, prop.y - 260, '#ff74b8');
      launchFirework(ix, prop.x + 15, prop.y - 310, '#ffe259');
      launchFirework(ix, prop.x - 245, prop.y - 230, '#6beeff');
      const labels = [
        '¡Nivel 1! ¡Ganaste tu primera estrella en el trofeo de Pixelín!',
        '¡Nivel 2! ¡Dos estrellas brillantes y fuegos artificiales!',
        '¡Nivel 3! ¡Tres estrellas de súper campeona!',
        '¡SÚPER CORONA ARCOÍRIS! ¡Eres la gran campeona de la casita de Doozie!',
      ];
      setMessage(labels[ix.trophyLevel - 1]);
      break;
    }

    default:
      playSparkleChime();
      particles.spawnSparkles(prop.x, prop.y - 95, 16);
      setMessage(`¡Es muy divertido explorar ${prop.label}!`);
      break;
  }

  if (noteIndexRef) noteIndexRef.current += 1;
  playSound(baseSound);
}

// ===== 2. BESPOKE WALL PROP INTERACTIONS (ALL 15 WALL OBJECTS!) =====
export function triggerWallInteraction(wp, tapX, tapY, state, { particles, setMessage, noteIndexRef }) {
  const ix = state.ix;
  const now = performance.now();
  state.wallAnimations.set(wp.id, now + 4200);
  state.celebrateUntil = Math.max(state.celebrateUntil, now + 1500);

  const roomNpc = state.npcs[wp.roomId];
  if (roomNpc) {
    roomNpc.happyUntil = Math.max(roomNpc.happyUntil, now + 2400);
    triggerNpcExpression(roomNpc, wp.icon, 'play', 2400);
  }

  switch (wp.id) {
    case 'wall-popsicle-lamps': {
      ix.popsicleMode = (ix.popsicleMode + 1) % 4;
      state.wallToggles.set(wp.id, ix.popsicleMode > 0);
      playSound('interruptor');
      playSparkleChime();
      particles.spawnSparkles(tapX, tapY + 25, 22, ['#7ae0ff', '#ff86b2', '#ffda5c', '#94f0b4']);
      const msgs = [
        '¡Clic! ¡Se apagaron las lámparas de paleta para descansar!',
        '¡Qué bonito! ¡Las lámparas de paleta iluminan el cuarto con colores arcoíris!',
        '¡Modo fiesta! ¡Las lámparas de paleta parpadean con ritmo divertido!',
        '¡Luz pastel suavecita! ¡Las paletas se mecen brillando despacito!',
      ];
      setMessage(msgs[ix.popsicleMode]);
      break;
    }

    case 'wall-rainbow-mural': {
      playRainbowGlissando();
      particles.spawnSparkles(tapX, tapY, 24, ['#ff7498', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff', '#c592ff']);
      particles.spawnEmojiBurst('arcoiris', tapX, tapY, 5, 200);
      particles.spawnEmojiBurst('notas', tapX, tapY + 20, 5, 190);
      setMessage('¡Guau! ¡El mural arcoíris cantó una melodía de colores mágicos!');
      break;
    }

    case 'wall-glowing-moon': {
      const next = !state.wallToggles.get(wp.id);
      state.wallToggles.set(wp.id, next);
      playSound('interruptor');
      playLullabyBell();
      particles.spawnSparkles(tapX, tapY, 22, ['#fff3a6', '#d8bcff', '#ffffff']);
      if (next) particles.spawnEmojiBurst('luna', tapX, tapY, 4, 150);
      setMessage(next
        ? '¡Modo noche estrellada! ¡La luna de Ensueño llenó el cuarto de paz y brillitos!'
        : '¡Buenos días! ¡La lunita se durmió para dejar entrar el sol!');
      break;
    }

    case 'wall-dream-stars': {
      playLullabyBell();
      playMagicWand();
      const cols = ['#fff3a6', '#ffd0ec', '#bfeaff'];
      for (let i = 0; i < 3; i++) {
        ix.shootingStars.push({
          x: 3250 + i * 95,
          y: 975 + i * 48,
          vx: 290 + i * 50,
          vy: 75 + i * 24,
          color: cols[i],
          life: 1.5,
          maxLife: 1.5,
        });
      }
      particles.spawnSparkles(tapX, tapY, 24, ['#fff3a6', '#ffd0ec', '#bfeaff', '#ffffff']);
      setMessage('¡Mira, estrellas fugaces! ¡Se dibujó una constelación de perrito en la pared!');
      break;
    }

    case 'wall-giant-crayons': {
      playCrayonScribble();
      playRainbowGlissando();
      const kinds = ['star', 'heart', 'spiral', 'flower', 'crown'];
      const cols = ['#ff7498', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff'];
      for (let i = 0; i < 5; i++) {
        ix.floatingDoodles.push({
          x: 1625 + i * 56,
          y: 1920,
          vx: (i - 2) * 42 + (Math.random() - 0.5) * 30,
          vy: -65 - Math.random() * 45,
          kind: kinds[i],
          color: cols[i],
          rot: (Math.random() - 0.5) * 0.4,
          life: 3.4,
          maxLife: 3.4,
        });
      }
      particles.spawnConfetti(tapX, tapY - 30, 18);
      setMessage('¡Garabatos mágicos! ¡Los crayones gigantes dibujaron estrellas y corazones en el aire!');
      break;
    }

    case 'wall-ribbon-spools': {
      playSound('cintas');
      playMagicWand();
      const spools = [
        { x: 2334, y: 1854, color: '#ff7fb3', hi: '#ffd6e8' },
        { x: 2442, y: 1854, color: '#ffd24d', hi: '#fff4b8' },
        { x: 2334, y: 1978, color: '#5cc8ee', hi: '#ccf4ff' },
        { x: 2442, y: 1978, color: '#b680f5', hi: '#ead6ff' },
      ];
      spools.forEach((sp, i) => {
        ix.satinRibbons.push({
          x: sp.x,
          y: sp.y,
          color: sp.color,
          hi: sp.hi,
          phase: i * 1.4,
          len: 175 + (i % 2) * 35,
          life: 4.0,
          maxLife: 4.0,
        });
      });
      particles.spawnEmojiBurst('mono', tapX, tapY + 20, 6, 175);
      setMessage('¡Giran los carretes! ¡Cintas sedosas de colores caen y forman moñitos!');
      break;
    }

    case 'wall-porthole': {
      const visitors = [
        { kind: 'octopus', name: 'un pulpito rosa sonriente' },
        { kind: 'seahorse', name: 'un caballito de mar dorado' },
        { kind: 'jelly', name: 'una medusa arcoíris luminosa' },
      ];
      const v = visitors[ix.portholeVisitorIdx % visitors.length];
      ix.portholeVisitorIdx += 1;
      ix.portholeVisitor = { kind: v.kind, prog: 0, y: 1938 };
      playBubbleStream();
      playMusicalNote(noteIndexRef ? noteIndexRef.current++ : 2);
      particles.spawnInteractiveBubbles(tapX, tapY + 25, 9);
      particles.spawnSparkles(tapX, tapY, 18, ['#9ff2ff', '#ffe26a', '#ff9cd1', '#ffffff']);
      setMessage(`¡Glup, glup! ¡Se asomó ${v.name} por la ventana marina y mandó burbujas!`);
      break;
    }

    case 'wall-shell-left':
    case 'wall-shell-right': {
      const next = !state.wallToggles.get(wp.id);
      state.wallToggles.set(wp.id, next);
      playSound('interruptor');
      playMagicWand();
      particles.spawnSparkles(tapX, tapY, 20, ['#fff5c8', '#ffc6e8', '#9ff2ff', '#ffffff']);
      if (next) {
        for (let i = 0; i < 3; i++) {
          pushTappable(ix, {
            kind: 'pearl',
            color: i % 2 === 0 ? '#ffd6ee' : '#ccf7ff',
            x: tapX + (i - 1) * 44,
            y: tapY + 12,
            vx: (Math.random() - 0.5) * 28,
            vy: -24 - Math.random() * 20,
            r: 25,
            wobble: i * 1.3,
            life: 6.5,
            maxLife: 6.5,
          });
        }
      }
      const bothLit = state.wallToggles.get('wall-shell-left') && state.wallToggles.get('wall-shell-right');
      setMessage(bothLit
        ? '¡Brillo doble de sirena! ¡Las dos lámparas de concha unen sus perlas mágicas!'
        : next
          ? '¡Qué brillo perlado! ¡Salieron perlas luminosas de la lámpara de concha!'
          : '¡Clic! ¡La lámpara de concha cerró su brillito!');
      break;
    }

    case 'wall-neon-notes': {
      ix.neonPaletteIdx = (ix.neonPaletteIdx + 1) % 3;
      state.danceUntil = now + 4500;
      playDJGroove(ix.neonPaletteIdx + 1);
      particles.spawnEmojiBurst('notas', tapX, tapY, 8, 210);
      particles.spawnSparkles(tapX, tapY, 22, ['#6beeff', '#ff70c2', '#ffe05d', '#ffffff']);
      setMessage('¡Do, re, mi, guau! ¡Las notas neón encendieron el ecualizador musical!');
      break;
    }

    case 'wall-hanging-drums': {
      const isRight = wp.altX != null && Math.abs(tapX - wp.altX) < Math.abs(tapX - wp.x);
      if (isRight) ix.hangingDrumHit.right = now + 1800;
      else ix.hangingDrumHit.left = now + 1800;
      state.danceUntil = Math.max(state.danceUntil, now + 2800);
      playBongoRhythm(isRight ? 1 : 0);
      spawnSoundWaves(state.physics, tapX, tapY + 14, isRight ? '#c492ff' : '#ffa86c', 3);
      particles.spawnSparkles(tapX, tapY + 20, 18, ['#ffa86c', '#ba82ff', '#86f29e']);
      setMessage(isRight
        ? '¡Tum, tum, bongo morado! ¡La maceta tambor derecha baila con ritmo!'
        : '¡Pom, pom, conga naranja! ¡La maceta tambor izquierda suelta hojitas bailarinas!');
      break;
    }

    case 'wall-kitchen-window': {
      ix.kitchenWindowScene = (ix.kitchenWindowScene + 1) % 4;
      state.kitchenWindowMode = ix.kitchenWindowScene;
      const msgs = [
        '¡Mañana soleada! ¡Un pajarito canta frente al sol en la ventana de Cremita!',
        '¡Arcoíris mágico! ¡Un arcoíris gigante brilla afuera de la cocina!',
        '¡Mira un globo de corazón volando entre las nubes!',
        '¡Noche estrellada! ¡La luna sonriente cuida la cocina de Cremita!',
      ];
      if (ix.kitchenWindowScene === 3) playLullabyBell();
      else playRainbowGlissando();
      particles.spawnSparkles(tapX, tapY, 18, ['#ffe259', '#9ff2ff', '#ff98be', '#ffffff']);
      setMessage(msgs[ix.kitchenWindowScene]);
      break;
    }

    case 'wall-sprinkle-jars': {
      playGumballPop();
      playRainPitter();
      const cols = ['#ff74a4', '#ffe05d', '#6ee09c', '#6bc6ff', '#c592ff', '#ff9e59'];
      for (let i = 0; i < 28; i++) {
        const srcX = i < 14 ? wp.x : (wp.altX ?? wp.x);
        ix.sprinkleRain.push({
          x: srcX + (Math.random() - 0.5) * 110,
          y: wp.y + 16 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 95,
          vy: 40 + Math.random() * 140,
          floorY: 2945 + Math.random() * 35,
          color: cols[i % cols.length],
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 9,
          life: 2.6 + Math.random() * 0.8,
          maxLife: 3.4,
        });
      }
      particles.spawnSparkles(tapX, tapY + 25, 18, cols);
      setMessage('¡Cascada de chispitas dulces! ¡Llueven colores de los frascos de Cremita!');
      break;
    }

    case 'wall-game-neon': {
      playPowerUp(Math.floor(Math.random() * 4));
      const popKinds = ['heart', 'star', 'paw', 'plus'];
      const cols = ['#ff6ec7', '#6beeff', '#ffe05d', '#86f29e'];
      for (let i = 0; i < 7; i++) {
        ix.arcadePopups.push({
          x: 4445 + i * 86,
          y: 2640 + (i % 2) * 36,
          vy: -55 - Math.random() * 40,
          kind: popKinds[i % popKinds.length],
          color: cols[i % cols.length],
          life: 2.6,
          maxLife: 2.6,
        });
      }
      particles.spawnSparkles(tapX, tapY, 22, cols);
      setMessage('¡Bip, bup, súper combo arcade! ¡Brillan corazones y huellitas neón!');
      break;
    }

    case 'wall-fairy-lights': {
      ix.fairyLightMode = (ix.fairyLightMode + 1) % 4;
      state.wallToggles.set(wp.id, ix.fairyLightMode > 0);
      playSound('interruptor');
      playRetroArcade();
      particles.spawnSparkles(tapX, tapY + 10, 22, ['#ff74a8', '#ffe259', '#67ecdf', '#b88eff']);
      const msgs = [
        '¡Clic! ¡Se apagaron las lucecitas del techo de Pixelín!',
        '¡Cascada arcoíris! ¡Las lucecitas corren cambiando de color!',
        '¡Chispas estelares! ¡Las lucecitas parpadean como estrellas!',
        '¡Latido neón! ¡Toda la guirnalda brilla al compás!',
      ];
      setMessage(msgs[ix.fairyLightMode]);
      break;
    }

    default:
      playSparkleChime();
      setMessage(`¡Qué bonito! ¡Tocaste ${wp.label}!`);
      break;
  }
}

// ===== 3. BESPOKE EXTERIOR INTERACTIONS (ALL 10 EXTERIOR PROPS!) =====
export function triggerExteriorInteraction(ep, tapX, tapY, state, { particles, setMessage }) {
  const ix = state.ix;
  const now = performance.now();
  state.exteriorAnimations.set(ep.id, now + 4200);
  particles.addRipple(tapX, tapY, '#ffe46b');

  switch (ep.kind) {
    case 'ext-gumball-machine': {
      ix.gumballTapCount += 1;
      triggerGumballDispenser(state.physics);
      playGumballPop();
      playSparkleChime();
      if (ix.gumballTapCount % 3 === 0) {
        // Extra giant golden/rainbow mega-gumball surprise!
        state.physics.gumballs.push({
          x: 2880,
          y: 444,
          vx: (Math.random() < 0.5 ? -1 : 1) * 265,
          vy: -220,
          r: 38,
          rot: 0,
          col: { base: '#ff70c2', hi: '#fff8b8', rim: '#7b4dff' },
          life: 7.5,
          maxLife: 7.5,
        });
        particles.spawnConfetti(2880, 410, 24);
        setMessage('¡SÚPER BOLITA GIGANTE! ¡Toca las bolitas dulces mientras ruedan por el techo!');
      } else {
        setMessage('¡Clinc, clonc! ¡Gira la manivela y salen bolitas dulces rodando por el techo!');
      }
      break;
    }

    case 'ext-house-face': {
      ix.houseFaceExpr = (ix.houseFaceExpr + 1) % 3;
      playDoorbellBark();
      particles.spawnEmojiBurst(ix.houseFaceExpr === 1 ? 'corazon' : 'estrella-brillante', ep.x, ep.y - 24, 7, 200);
      const msgs = [
        '¡Guau, guau! ¡La casita te guiñó un ojito con estrellitas!',
        '¡Awww! ¡La casita se sonrojó y te mandó muchos corazones!',
        '¡Ji, ji, guau! ¡La casita se rió feliz con sus ojitos cerrados!',
      ];
      setMessage(msgs[ix.houseFaceExpr]);
      break;
    }

    case 'ext-collar-bone': {
      playDoorbellBark();
      playMagicWand();
      spawnSoundWaves(state.physics, ep.x, ep.y, '#ffe46b', 4);
      particles.spawnSparkles(ep.x, ep.y, 24, ['#fff4a8', '#ff9ec2', '#ffffff']);
      particles.spawnEmojiBurst('hueso', ep.x, ep.y, 4, 175);
      setMessage('¡Ding, dong, guau! ¡Sonó la campana mágica del hueso gigante!');
      break;
    }

    case 'ext-left-ear': {
      ix.earSwirlUntil.left = now + 3800;
      playSpringBoing();
      playSparkleChime();
      spawnSoundWaves(state.physics, ep.x, ep.y, '#ff85b8', 3);
      particles.spawnEmojiBurst('corazon', ep.x, ep.y - 65, 7, 210);
      particles.spawnConfetti(ep.x, ep.y - 45, 22);
      setMessage('¡Boing! ¡La orejita rosa del techo se movió y lanzó corazones musicales!');
      break;
    }

    case 'ext-right-ear': {
      ix.earSwirlUntil.right = now + 4200;
      playMagicWand();
      particles.spawnSparkles(ep.x, ep.y, 24, ['#fff6b0', '#ffd85c', '#ffffff']);
      particles.spawnEmojiBurst('sol', ep.x, ep.y - 45, 4, 180);
      setMessage('¡Qué luz dorada! ¡Se abrió el tragaluz de la orejita con un rayo de sol!');
      break;
    }

    case 'ext-sky-rainbow': {
      playRainbowGlissando();
      setTimeout(() => playMagicWand(), 180);
      particles.spawnSparkles(tapX, tapY, 28, ['#ff7da6', '#ffb45c', '#ffe266', '#6ee09c', '#8ae6ff', '#c99eff']);
      particles.spawnConfetti(2880, 960, 26);
      setMessage('¡Espectacular! ¡Todo el arcoíris gigante del cielo cantó y soltó lluvia de estrellas!');
      break;
    }

    case 'ext-cloud': {
      const nextMode = ((ix.cloudModes[ep.id] || 0) + 1) % 3;
      ix.cloudModes[ep.id] = nextMode;
      if (nextMode === 0) {
        // Gentle rainbow musical raindrops!
        playRainPitter();
        const cols = ['#ff7da6', '#ffb45c', '#ffe266', '#72e3f5', '#c592ff'];
        for (let i = 0; i < 18; i++) {
          ix.cloudRaindrops.push({
            x: ep.x + (Math.random() - 0.5) * 260,
            y: ep.y + 40 + Math.random() * 40,
            vy: 260 + Math.random() * 140,
            color: cols[i % cols.length],
            life: 2.2 + Math.random() * 0.6,
          });
        }
        setMessage('¡Plip, plop! ¡La nube feliz regó gotitas musicales de arcoíris!');
      } else if (nextMode === 1) {
        playBubbleStream();
        particles.spawnInteractiveBubbles(ep.x, ep.y + 70, 7);
        particles.spawnEmojiBurst('corazon', ep.x, ep.y + 20, 5, 190);
        setMessage('¡Qué nube tan juguetona! ¡Sopló burbujas y corazones por el cielo!');
      } else {
        playRainbowGlissando();
        particles.spawnSparkles(ep.x, ep.y - 45, 22, ['#ffe259', '#fff7b0', '#ffffff']);
        setMessage('¡Cucú! ¡Un solecito dorado sonriente se asomó detrás de la nube!');
      }
      break;
    }

    case 'ext-giant-flowers': {
      GIANT_FLOWER_TARGETS.forEach((fl, i) => {
        impulseSpring(state.physics, fl.id, 1.55);
        fl.leaves.forEach((lid) => impulseSpring(state.physics, lid, 1.45));
        spawnFlowerPetals(state.physics, fl.x, fl.y, fl.colors, 9);
        setTimeout(() => playMusicalNote(i * 2), i * 110);
      });
      if (state.critters?.puppyBee) state.critters.puppyBee.happyUntil = now + 3600;
      setMessage('¡Todas las flores gigantes del jardín bailan juntas en armonía!');
      break;
    }

    case 'ext-tail-tower': {
      playRocketLaunch();
      playRetroArcade();
      ix.skyRocket = {
        x: 4925,
        y: 1350,
        vx: -380,
        vy: -310,
        angle: -2.25,
        life: 3.4,
        maxLife: 3.4,
        trail: [],
      };
      particles.spawnSparkles(4925, 1365, 24, ['#80f5ff', '#ffe266', '#ff82c4', '#ffffff']);
      setMessage('¡3, 2, 1, despegue! ¡Se encendió el faro y salió un cohete de la torre de Pixelín!');
      break;
    }

    default:
      playSparkleChime();
      setMessage(`¡Qué mágica es ${ep.label}!`);
      break;
  }
}

// ===== 4. BESPOKE GARDEN MUSHROOM INTERACTIONS (4 UNIQUE MUSHROOMS!) =====
export function triggerMushroomInteraction(mush, state, { particles, setMessage }) {
  const ix = state.ix;
  const now = performance.now();
  impulseSpring(state.physics, mush.id, 2.05);
  spawnMushroomSpores(state.physics, mush.x, mush.hitY - 25, mush.sporeColor, 18);
  particles.addRipple(mush.x, mush.y, mush.sporeColor);

  if (mush.id === 'mush-orange') {
    state.physics.mushPeekId = mush.id;
    state.physics.mushPeekUntil = now + 2900;
    playSpringBoing();
    playHamsterSqueak();
    particles.spawnSparkles(mush.x + 20, mush.hitY - 55, 16, ['#ffbe6b', '#ffe878', '#ffffff']);
    setMessage('¡Boing, boing! ¡Un Perrito Hámster curioso se asomó detrás del hongo naranja gigante!');
  } else if (mush.id === 'mush-purple') {
    playSpringBoing();
    playMagicWand();
    ix.mushroomRings.push({ x: mush.x, y: mush.hitY, r: 30, maxR: 220, color: '#cfa6ff', alpha: 0.95 });
    particles.spawnEmojiBurst('notas', mush.x, mush.hitY - 30, 5, 170);
    setMessage('¡Ploing musical! ¡El hongo morado soltó anillos mágicos y notas del bosque!');
  } else if (mush.id === 'mush-pink') {
    playSpringBoing();
    playMusicalNote(4);
    particles.spawnEmojiBurst('corazon', mush.x, mush.hitY - 35, 5, 175);
    if (state.critters?.butterflies) {
      state.critters.butterflies.forEach((b) => { b.happyUntil = now + 3200; });
    }
    setMessage('¡Boing! ¡El hongo rosado lanzó corazoncitos y despertó a las mariposas!');
  } else {
    // mush-tiny: hilarious triple rapid boing!
    playSpringBoing();
    setTimeout(() => { impulseSpring(state.physics, mush.id, 1.5); playMusicalNote(5); }, 180);
    setTimeout(() => { impulseSpring(state.physics, mush.id, 1.2); playSparkleChime(); }, 360);
    particles.spawnSparkles(mush.x, mush.hitY - 20, 20, ['#ffe878', '#ffffff', '#ff9ec8']);
    setMessage('¡Pim, pom, pim! ¡El honguito chiquito dio tres saltitos súper chistosos!');
  }
}

// ===== 5. BESPOKE GIANT FLOWER INTERACTIONS (3 UNIQUE FLOWERS!) =====
export function triggerGiantFlowerInteraction(fl, state, { particles, setMessage }) {
  const now = performance.now();
  impulseSpring(state.physics, fl.id, 1.7);
  fl.leaves.forEach((lid) => impulseSpring(state.physics, lid, 1.55));
  spawnFlowerPetals(state.physics, fl.x, fl.y, fl.colors, 16);
  particles.addRipple(fl.x, fl.y, fl.colors[0]);

  if (fl.id === 'flower-purple') {
    playMagicWand();
    particles.spawnEmojiBurst('mariposa', fl.x, fl.y - 25, 4, 200);
    if (state.critters?.butterflies) {
      state.critters.butterflies.forEach((b) => { b.happyUntil = now + 3500; });
    }
    setMessage('¡La flor morada gigante se mece y llama a las mariposas mágicas!');
  } else if (fl.id === 'flower-orange') {
    playRainbowGlissando();
    playBeeBuzz();
    if (state.critters?.puppyBee) state.critters.puppyBee.happyUntil = now + 3800;
    particles.spawnSparkles(fl.x, fl.y, 22, ['#ffad70', '#ffe09c', '#ffffff']);
    setMessage('¡La flor naranja gigante suelta polen dorado y la Abeja Perrito baila feliz!');
  } else {
    playSkatingRoll();
    playRainbowGlissando();
    particles.spawnConfetti(fl.x, fl.y - 10, 24);
    setMessage('¡Gira como un rehilete la flor rayada y llena el jardín de pétalos arcoíris!');
  }
}

// ===== PER-FRAME SIMULATION UPDATE =====
export function updateHouseInteractions(delta, time, state, particles) {
  const ix = state.ix;
  if (!ix) return;
  const now = performance.now();

  // 1. Puggie's bouncing surprise pizza slice
  if (ix.puggiePizza) {
    const pz = ix.puggiePizza;
    pz.life -= delta;
    pz.vy += 980 * delta;
    pz.x += pz.vx * delta;
    pz.y += pz.vy * delta;
    pz.rot += 5.2 * delta;
    if (pz.y > pz.floorY) {
      pz.y = pz.floorY;
      pz.vy = -Math.abs(pz.vy) * 0.52;
      pz.vx *= 0.78;
    }
    if (pz.life <= 0) ix.puggiePizza = null;
  }

  // 2. Skateboard trick ride across Perricaja's room
  if (ix.skateRide) {
    ix.skateRide.prog += delta * 0.52;
    if (ix.skateRide.prog >= 1) ix.skateRide = null;
  }
  for (let i = ix.paintTrails.length - 1; i >= 0; i--) {
    const tr = ix.paintTrails[i];
    tr.life -= delta;
    if (tr.life <= 0) ix.paintTrails.splice(i, 1);
  }

  // 3. Watered blooming garden flowers growth & bounce
  for (const fl of ix.wateredFlowers) {
    if (fl.grow < 1) fl.grow = Math.min(1, fl.grow + delta * 1.9);
    if (fl.bounce > 0) fl.bounce = Math.max(0, fl.bounce - delta * 1.6);
  }

  // 4. Runway camera flashes
  for (let i = ix.runwayFlashes.length - 1; i >= 0; i--) {
    const fl = ix.runwayFlashes[i];
    if (fl.delay > 0) {
      fl.delay -= delta;
      if (fl.delay <= 0) playCameraFlash();
      continue;
    }
    fl.life -= delta;
    if (fl.life <= 0) ix.runwayFlashes.splice(i, 1);
  }

  // 5. Drum paw ripples & mushroom fairy rings
  for (let i = ix.pawRipples.length - 1; i >= 0; i--) {
    const rp = ix.pawRipples[i];
    rp.r += 260 * delta;
    rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
    if (rp.r >= rp.maxR) ix.pawRipples.splice(i, 1);
  }
  for (let i = ix.mushroomRings.length - 1; i >= 0; i--) {
    const mr = ix.mushroomRings[i];
    mr.r += 210 * delta;
    mr.alpha = Math.max(0, 1 - mr.r / mr.maxR);
    if (mr.r >= mr.maxR) ix.mushroomRings.splice(i, 1);
  }

  // 6. DinoPerrito race vehicle across Pixelín's room
  if (ix.dinoRace) {
    ix.dinoRace.prog += delta * 0.34;
    const p = ix.dinoRace.prog;
    const swing = Math.sin(p * Math.PI * 2);
    ix.dinoRace.x = 4725 + swing * 255 * ix.dinoRace.dir;
    if (p >= 1) ix.dinoRace = null;
  }

  // 7. Indoor fireworks
  for (let i = ix.fireworks.length - 1; i >= 0; i--) {
    const fw = ix.fireworks[i];
    fw.prog += delta * 0.85;
    if (fw.prog >= 1) ix.fireworks.splice(i, 1);
  }

  // 8. Porthole underwater visitor swimming across window
  if (ix.portholeVisitor) {
    ix.portholeVisitor.prog += delta * 0.28;
    if (ix.portholeVisitor.prog >= 1) ix.portholeVisitor = null;
  }

  // 9. Shooting stars in Ensueño's room
  for (let i = ix.shootingStars.length - 1; i >= 0; i--) {
    const ss = ix.shootingStars[i];
    ss.life -= delta;
    ss.x += ss.vx * delta;
    ss.y += ss.vy * delta;
    if (ss.life <= 0) ix.shootingStars.splice(i, 1);
  }

  // 10. Crayon flying doodles
  for (let i = ix.floatingDoodles.length - 1; i >= 0; i--) {
    const dd = ix.floatingDoodles[i];
    dd.life -= delta;
    dd.x += dd.vx * delta;
    dd.y += dd.vy * delta;
    dd.vy *= Math.pow(0.65, delta);
    dd.rot += delta * 0.9;
    if (dd.life <= 0) ix.floatingDoodles.splice(i, 1);
  }

  // 11. Unspooling satin ribbons
  for (let i = ix.satinRibbons.length - 1; i >= 0; i--) {
    const rb = ix.satinRibbons[i];
    rb.life -= delta;
    if (rb.life <= 0) ix.satinRibbons.splice(i, 1);
  }

  // 12. Kitchen sprinkle waterfall
  for (let i = ix.sprinkleRain.length - 1; i >= 0; i--) {
    const sp = ix.sprinkleRain[i];
    sp.life -= delta;
    sp.vy += 680 * delta;
    sp.x += sp.vx * delta;
    sp.y += sp.vy * delta;
    sp.rot += sp.vrot * delta;
    if (sp.y > sp.floorY) {
      sp.y = sp.floorY;
      sp.vy = -Math.abs(sp.vy) * 0.35;
      sp.vx *= 0.65;
    }
    if (sp.life <= 0) ix.sprinkleRain.splice(i, 1);
  }

  // 13. Arcade wall popups
  for (let i = ix.arcadePopups.length - 1; i >= 0; i--) {
    const ap = ix.arcadePopups[i];
    ap.life -= delta;
    ap.y += ap.vy * delta;
    if (ap.life <= 0) ix.arcadePopups.splice(i, 1);
  }

  // 14. Cloud rainbow raindrops
  for (let i = ix.cloudRaindrops.length - 1; i >= 0; i--) {
    const rd = ix.cloudRaindrops[i];
    rd.life -= delta;
    rd.y += rd.vy * delta;
    if (rd.life <= 0) ix.cloudRaindrops.splice(i, 1);
  }

  // 15. Sky toy rocket from Tail Tower
  if (ix.skyRocket) {
    const rk = ix.skyRocket;
    rk.life -= delta;
    rk.vy += 120 * delta;
    rk.x += rk.vx * delta;
    rk.y += rk.vy * delta;
    rk.angle = Math.atan2(rk.vy, rk.vx);
    rk.trail.push({ x: rk.x, y: rk.y, life: 0.65 });
    if (rk.trail.length > 24) rk.trail.shift();
    for (let i = rk.trail.length - 1; i >= 0; i--) {
      rk.trail[i].life -= delta;
      if (rk.trail[i].life <= 0) rk.trail.splice(i, 1);
    }
    if (rk.life <= 0) ix.skyRocket = null;
  }

  // 16. Active Pixelín controller power-up trail on player!
  if (ix.powerUp) {
    if (now > ix.powerUp.until) {
      ix.powerUp = null;
    } else {
      ix.powerUp.trailTimer -= delta;
      if (ix.powerUp.trailTimer <= 0 && (state.isWalking || ix.powerUp.id === 'pixel')) {
        ix.powerUp.trailTimer = ix.powerUp.id === 'turbo' ? 0.08 : 0.24;
        if (ix.powerUp.id === 'turbo') {
          particles.spawnSparkles(state.player.x, state.player.y - 60, 4, ['#ff70c2', '#ffe05d', '#6beeff', '#7ee86b']);
        } else if (ix.powerUp.id === 'pixel') {
          particles.spawnEmojiBurst(Math.random() < 0.5 ? 'corazon' : 'estrella-brillante', state.player.x, state.player.y - 120, 1, 130);
        }
      }
    }
  }

  // 17. Tappable floating micro-surprises
  for (let i = ix.tappables.length - 1; i >= 0; i--) {
    const t = ix.tappables[i];
    t.life -= delta;
    if (t.life <= 0) {
      ix.tappables.splice(i, 1);
      continue;
    }
    t.wobble += delta * 2.5;
    if (t.kind === 'idea-bubble') {
      t.y += Math.sin(t.wobble) * 14 * delta;
    } else {
      t.x += (t.vx + Math.sin(t.wobble) * 24) * delta;
      t.y += t.vy * delta;
      t.vy *= Math.pow(0.88, delta);
    }
  }
}

// ===== RENDER LAYER A: ROOM-WIDE ATMOSPHERES & LIGHTING MOODS =====
export function drawRoomAtmosphereOverlays(ctx, time, state) {
  const ix = state.ix;
  if (!ix) return;
  const now = performance.now();

  // 1. Ensueño's Room Nightlight / Starry Planetarium / Pastel Aurora!
  const moonWallLit = state.wallToggles?.get('wall-glowing-moon');
  const lampMode = ix.moonLampMode || 0;
  if (moonWallLit || lampMode > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(3852, 1482);
    ctx.quadraticCurveTo(3906, 1055, 3654, 924);
    ctx.lineTo(3310, 924);
    ctx.quadraticCurveTo(3270, 1008, 3204, 1018);
    ctx.lineTo(3204, 1482);
    ctx.closePath();
    ctx.clip();

    if (lampMode === 2 || moonWallLit) {
      // Cozy deep lavender starry twilight
      ctx.fillStyle = lampMode === 2 ? 'rgba(34, 24, 78, 0.38)' : 'rgba(56, 38, 108, 0.24)';
      ctx.fillRect(3180, 920, 740, 580);
      // Rotating glowing constellations projected on the ceiling & wall!
      const stars = [
        [3310, 1020], [3395, 1080], [3490, 1010], [3575, 1095], [3680, 1030], [3760, 1110],
        [3360, 1175], [3520, 1185], [3695, 1185],
      ];
      ctx.strokeStyle = 'rgba(255, 244, 178, 0.34)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      stars.slice(0, 6).forEach(([sx, sy], i) => {
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      stars.forEach(([sx, sy], i) => {
        const tw = 0.5 + 0.5 * Math.sin(time / 240 + i * 1.3);
        ctx.fillStyle = `rgba(255, 250, 195, ${0.55 + tw * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 5 + tw * 5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (lampMode === 3) {
      // Dreamy wavy Pastel Aurora across the ceiling!
      const aurCols = ['rgba(148, 242, 224, 0.30)', 'rgba(202, 152, 255, 0.28)', 'rgba(255, 162, 214, 0.26)'];
      aurCols.forEach((col, band) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(3200, 924);
        for (let ax = 3200; ax <= 3900; ax += 45) {
          const ay = 1080 + band * 52 + Math.sin(ax * 0.012 + time / 650 + band * 1.4) * 32;
          ctx.lineTo(ax, ay);
        }
        ctx.lineTo(3900, 924);
        ctx.closePath();
        ctx.fill();
      });
    } else if (lampMode === 1) {
      // Soft golden moonbeam cone
      const beam = ctx.createRadialGradient(3452, 1260, 18, 3452, 1260, 260);
      beam.addColorStop(0, 'rgba(255, 248, 175, 0.44)');
      beam.addColorStop(1, 'rgba(255, 248, 175, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.arc(3452, 1260, 260, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Bubble Zone Twin-Shell Mermaid Shimmer & Water Caustics!
  const leftShell = state.wallToggles?.get('wall-shell-left');
  const rightShell = state.wallToggles?.get('wall-shell-right');
  if ((leftShell && rightShell) || ix.portholeVisitor) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(3202, 1708, 1000, 582);
    ctx.clip();
    // Rippling aqua sunlight caustics across the Bubble Zone
    for (let i = 0; i < 6; i++) {
      const cx = 3300 + i * 165 + Math.sin(time / 540 + i) * 32;
      const cy = 1960 + Math.cos(time / 480 + i * 1.3) * 45;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 92);
      g.addColorStop(0, 'rgba(170, 250, 255, 0.28)');
      g.addColorStop(1, 'rgba(170, 250, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fill();
    }
    if (leftShell && rightShell) {
      // Iridescent mermaid pearl arch connecting both lit shell sconces!
      const archGrad = ctx.createLinearGradient(3392, 1852, 4012, 1852);
      archGrad.addColorStop(0, 'rgba(255, 200, 232, 0.65)');
      archGrad.addColorStop(0.5, 'rgba(170, 250, 255, 0.75)');
      archGrad.addColorStop(1, 'rgba(255, 242, 180, 0.65)');
      ctx.strokeStyle = archGrad;
      ctx.lineWidth = 8;
      ctx.setLineDash([12, 14]);
      ctx.lineDashOffset = -time / 25;
      ctx.beginPath();
      ctx.moveTo(3392, 1852);
      ctx.quadraticCurveTo(3702, 1720, 4012, 1852);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 3. Boogie Zone Drop-Down Mirror Disco Ball when DJ Booth is rocking!
  if (now < ix.djDiscoUntil) {
    const rem = Math.min(1, (ix.djDiscoUntil - now) / 600);
    const drop = Math.min(1, (6500 - (ix.djDiscoUntil - now)) / 450) * rem;
    const bx = 2058;
    const by = 2374 + drop * 118;
    const genre = DJ_GENRES[ix.djGenreIdx % DJ_GENRES.length];

    ctx.save();
    ctx.beginPath();
    ctx.rect(1554, 2374, 1006, 634);
    ctx.clip();

    // Sweeping disco beam cones in genre palette
    genre.cols.forEach((col, i) => {
      const ang = Math.sin(time / 240 + i * 2.1) * 0.55;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.fillStyle = `${col}3a`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-110, 620);
      ctx.lineTo(110, 620);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Hanging silver cord + gleaming 3D mirror disco ball!
    ctx.strokeStyle = '#e8ecf5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, 2374);
    ctx.lineTo(bx, by - 46);
    ctx.stroke();

    const ballGrad = ctx.createRadialGradient(bx - 16, by - 16, 6, bx, by, 50);
    ballGrad.addColorStop(0, '#ffffff');
    ballGrad.addColorStop(0.55, '#d5e4f5');
    ballGrad.addColorStop(1, '#7c8db0');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(bx, by, 48, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling mirror facets spinning across the ball
    for (let i = 0; i < 12; i++) {
      const fx = bx + Math.sin(time / 220 + i * 0.85) * 34;
      const fy = by - 28 + (i % 4) * 18;
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : genre.cols[i % genre.cols.length];
      ctx.fillRect(fx - 5, fy - 4, 10, 8);
    }
    ctx.restore();
  }

  // 4. Fashion Show Runway Twin Sweeping Spotlights in Bubble Zone!
  if (now < ix.runwayShowUntil) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(3202, 1708, 1000, 582);
    ctx.clip();
    const spots = [
      { ox: 3420, col: 'rgba(255, 224, 130, 0.28)', phase: 0 },
      { ox: 4050, col: 'rgba(255, 148, 212, 0.28)', phase: 1.8 },
    ];
    spots.forEach((sp) => {
      const sweepX = 3835 + Math.sin(time / 320 + sp.phase) * 160;
      ctx.fillStyle = sp.col;
      ctx.beginPath();
      ctx.moveTo(sp.ox, 1708);
      ctx.lineTo(sweepX - 110, 2290);
      ctx.lineTo(sweepX + 110, 2290);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  // 5. Pixelín's Trophy Golden Victory Spotlight!
  if (now < ix.trophyCelebrateUntil) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(4346, 2344, 720, 654);
    ctx.clip();
    const beam = ctx.createLinearGradient(4982, 2344, 4982, 2940);
    beam.addColorStop(0, 'rgba(255, 242, 140, 0.48)');
    beam.addColorStop(1, 'rgba(255, 242, 140, 0.04)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(4930, 2344);
    ctx.lineTo(5034, 2344);
    ctx.lineTo(5110, 2940);
    ctx.lineTo(4855, 2940);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// ===== RENDER LAYER B: FLOOR-LEVEL PERSISTENT/ANIMATED MIDGROUND ART =====
export function drawWorldInteractionsMidground(ctx, time, state) {
  const ix = state.ix;
  if (!ix) return;
  const now = performance.now();

  // 1. Perricaja's persistent colorful rainbow skateboard paint trails on the Craft floor!
  for (const tr of ix.paintTrails) {
    const fade = Math.min(1, tr.life / 2.2);
    ctx.save();
    ctx.globalAlpha = 0.82 * fade;
    ctx.lineCap = 'round';
    tr.cols.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let x = 1690; x <= 2380; x += 28) {
        const y = tr.y - 16 + i * 7 + Math.sin(x * 0.025 + tr.seed + i * 0.3) * 9;
        if (x === 1690) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  // 2. Watering-can sprouted animated blooming flowers in Puppy Patch!
  for (const fl of ix.wateredFlowers) {
    const sway = Math.sin(time / 580 + fl.x * 0.02) * 0.08;
    const pop = fl.grow * fl.scale * (1 + Math.sin(fl.bounce * Math.PI) * 0.22);
    ctx.save();
    ctx.translate(fl.x, fl.y);
    ctx.scale(pop, pop);
    ctx.rotate(sway);
    // Lush green stem & twin leaves
    ctx.strokeStyle = '#3ca64c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -24, 0, -48);
    ctx.stroke();
    ctx.fillStyle = '#55c962';
    ctx.beginPath();
    ctx.ellipse(-13, -18, 12, 6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(13, -22, 12, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // 5 glossy petals + sunny smiling face!
    ctx.fillStyle = fl.col;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 15, -52 + Math.sin(a) * 15, 11.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = fl.center;
    ctx.beginPath();
    ctx.arc(0, -52, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2b3d';
    ctx.beginPath();
    ctx.arc(-3.5, -54, 1.8, 0, Math.PI * 2);
    ctx.arc(3.5, -54, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Glowing Fashion Runway star-studded carpet when active!
  if (now < ix.runwayShowUntil) {
    ctx.save();
    const grad = ctx.createLinearGradient(3650, 2182, 4020, 2182);
    grad.addColorStop(0, 'rgba(255, 110, 184, 0)');
    grad.addColorStop(0.2, 'rgba(255, 110, 184, 0.58)');
    grad.addColorStop(0.8, 'rgba(255, 110, 184, 0.58)');
    grad.addColorStop(1, 'rgba(255, 110, 184, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(3640, 2174, 390, 38, 18);
    ctx.fill();
    ctx.restore();
  }

  // 4. Expanding neon paw-print shockwaves from Musican's Drum Sofa!
  for (const rp of ix.pawRipples) {
    ctx.save();
    ctx.globalAlpha = rp.alpha * 0.85;
    ctx.strokeStyle = rp.color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Mushroom fairy rings!
  for (const mr of ix.mushroomRings) {
    ctx.save();
    ctx.globalAlpha = mr.alpha * 0.82;
    ctx.strokeStyle = mr.color;
    ctx.lineWidth = 6;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(mr.x, mr.y, mr.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 6. DinoPerrito holographic race track & zooming rescue vehicle in Pixelín's room!
  if (ix.dinoRace) {
    const dr = ix.dinoRace;
    ctx.save();
    // Glowing holographic track strip
    const trackGrad = ctx.createLinearGradient(4400, dr.y, 5030, dr.y);
    trackGrad.addColorStop(0, 'rgba(120, 236, 255, 0)');
    trackGrad.addColorStop(0.15, `${dr.color}66`);
    trackGrad.addColorStop(0.85, `${dr.accent}66`);
    trackGrad.addColorStop(1, 'rgba(120, 236, 255, 0)');
    ctx.fillStyle = trackGrad;
    ctx.beginPath();
    ctx.roundRect(4400, dr.y - 16, 630, 32, 16);
    ctx.fill();

    // Animated sculpted vehicle zooming across the track!
    const facing = Math.cos(dr.prog * Math.PI * 2) * dr.dir >= 0 ? 1 : -1;
    const bounce = Math.abs(Math.sin(time / 75)) * 6;
    ctx.translate(dr.x, dr.y - bounce);
    ctx.scale(facing, 1);

    // Contact shadow
    ctx.fillStyle = 'rgba(42, 32, 68, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + bounce, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (dr.kind === 'car') {
      // Purple Dino Race Car with yellow tail spikes & glowing headlight!
      ctx.fillStyle = dr.color;
      ctx.beginPath();
      ctx.roundRect(-56, -42, 112, 34, 16);
      ctx.fill();
      ctx.fillStyle = '#c89eff';
      ctx.beginPath();
      ctx.roundRect(-28, -68, 56, 30, 14);
      ctx.fill();
      // Dino spikes along back
      ctx.fillStyle = dr.accent;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-48 + i * 16, -42);
        ctx.lineTo(-40 + i * 16, -58);
        ctx.lineTo(-32 + i * 16, -42);
        ctx.fill();
      }
      // Headlight beam
      ctx.fillStyle = 'rgba(255, 245, 140, 0.55)';
      ctx.beginPath();
      ctx.moveTo(56, -28);
      ctx.lineTo(135, -48);
      ctx.lineTo(135, -6);
      ctx.closePath();
      ctx.fill();
      // Spinning wheels
      [-32, 32].forEach((wx) => {
        ctx.fillStyle = '#2d2642';
        ctx.beginPath();
        ctx.arc(wx, -6, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dr.accent;
        ctx.beginPath();
        ctx.arc(wx, -6, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (dr.kind === 'digger') {
      // Yellow Brontosaurus Digger with bobbing scoop!
      ctx.fillStyle = dr.color;
      ctx.beginPath();
      ctx.roundRect(-52, -48, 96, 40, 14);
      ctx.fill();
      ctx.fillStyle = '#9cf2ff';
      ctx.beginPath();
      ctx.roundRect(-20, -72, 42, 26, 10);
      ctx.fill();
      // Articulated scoop arm
      const armA = Math.sin(time / 120) * 0.25;
      ctx.save();
      ctx.translate(38, -36);
      ctx.rotate(armA);
      ctx.strokeStyle = dr.accent;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(28, -22);
      ctx.lineTo(44, 6);
      ctx.stroke();
      ctx.fillStyle = dr.accent;
      ctx.beginPath();
      ctx.arc(48, 12, 16, 0.2, Math.PI * 1.1);
      ctx.fill();
      ctx.restore();
      [-30, 26].forEach((wx) => {
        ctx.fillStyle = '#3b3348';
        ctx.beginPath();
        ctx.arc(wx, -6, 16, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Blue Dino Rescue Boat gliding over glowing cyan wave!
      ctx.fillStyle = 'rgba(130, 245, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-28, -2, 64, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dr.color;
      ctx.beginPath();
      ctx.moveTo(-58, -38);
      ctx.lineTo(62, -38);
      ctx.lineTo(42, -6);
      ctx.lineTo(-46, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-24, -66, 44, 28, 12);
      ctx.fill();
      ctx.fillStyle = dr.accent;
      ctx.beginPath();
      ctx.arc(10, -52, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ===== RENDER LAYER C: FLOOR-PROP ATTACHED BESPOKE VISUALS (CALLED FROM propRenderer.js!) =====
export function drawFloorPropCustomFX(ctx, prop, time, state, drawObj, { drawH, drawW, offsetX, offsetY }) {
  const ix = state.ix;
  if (!ix) return;
  const now = performance.now();
  const px = prop.x + offsetX;
  const py = prop.y + offsetY;

  switch (prop.kind) {
    case 'doozie-sofa': {
      // Shimmering rainbow trampoline arc when bouncing!
      if (now - ix.sofaLastTap < 1600) {
        const p = 1 - (now - ix.sofaLastTap) / 1600;
        ctx.save();
        ctx.globalAlpha = p * 0.85;
        const cols = ['#ff74a4', '#ffb86c', '#ffe26a', '#8ae6ff'];
        cols.forEach((c, i) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(px, py - drawH * 0.5, 86 + i * 13 + (1 - p) * 24, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case 'idea-table': {
      // Glowing holographic idea cloud right above Doozie's Idea Notebook!
      if (now < ix.ideaUntil) {
        const idea = DOOZIE_IDEAS[(state.ideaIndex || 0) % DOOZIE_IDEAS.length];
        const bob = Math.sin(time / 340) * 8;
        ctx.save();
        // Little connecting thought dots
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(px, py - drawH - 12, 7, 0, Math.PI * 2);
        ctx.arc(px + 6, py - drawH - 30, 11, 0, Math.PI * 2);
        ctx.fill();
        // Soft glowing aura behind the tappable idea bubble
        const g = ctx.createRadialGradient(px, py - 210 + bob, 12, px, py - 210 + bob, 72);
        g.addColorStop(0, `${idea.color}77`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py - 210 + bob, 72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'wardrobe': {
      // Golden dress-up sparkle curtain when opened!
      if (now < ix.wardrobePopUntil) {
        const p = (ix.wardrobePopUntil - now) / 2600;
        ctx.save();
        const g = ctx.createRadialGradient(px, py - drawH * 0.52, 16, px, py - drawH * 0.52, 130);
        g.addColorStop(0, `rgba(255, 245, 168, ${0.72 * p})`);
        g.addColorStop(1, 'rgba(255, 168, 214, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py - drawH * 0.52, 130, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'pompom-stand': {
      // Visible custom stitched T-shirt design emblem right on Perricaja's mannequin!
      const design = SHIRT_DESIGNS[ix.shirtDesignIdx % SHIRT_DESIGNS.length];
      const badgeY = py - drawH * 0.44;
      const pulse = now < ix.shirtSparkleUntil ? 1 + Math.sin(time / 120) * 0.1 : 1;
      ctx.save();
      ctx.translate(px, badgeY);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = design.bg;
      ctx.strokeStyle = design.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-30, -24, 60, 48, 14);
      ctx.fill();
      ctx.stroke();
      if (design.pattern === 'pompoms') {
        const pCols = ['#ff719c', '#ffd44d', '#6cd87e', '#6bcaf5', '#b584f5'];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = pCols[i % pCols.length];
          ctx.beginPath();
          ctx.arc(-16 + (i % 3) * 16, -9 + Math.floor(i / 3) * 18, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        drawObj(ctx, design.icon, 0, 0, 38);
      }
      ctx.restore();
      break;
    }

    case 'jellyfish-dryer': {
      // Holographic glowing jellyfish salon cone humming downward!
      if (now < ix.dryerBeamUntil) {
        const p = Math.min(1, (ix.dryerBeamUntil - now) / 600);
        ctx.save();
        ctx.globalAlpha = p;
        const cone = ctx.createLinearGradient(px, py - drawH * 0.68, px, py + 12);
        cone.addColorStop(0, 'rgba(165, 248, 255, 0.72)');
        cone.addColorStop(0.55, 'rgba(255, 192, 238, 0.38)');
        cone.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(px - 34, py - drawH * 0.68);
        ctx.lineTo(px + 34, py - drawH * 0.68);
        ctx.lineTo(px + 86, py + 12);
        ctx.lineTo(px - 86, py + 12);
        ctx.closePath();
        ctx.fill();
        // Swirl sparkles inside beam
        for (let i = 0; i < 4; i++) {
          const sy = py - drawH * 0.6 + ((time / 8 + i * 32) % 115);
          const sx = px + Math.sin(time / 140 + i * 1.6) * 38;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case 'shell-mirror': {
      // Iridescent shimmer wave gliding across the shell vanity mirror!
      if (now < ix.mirrorGlamUntil) {
        const sweep = ((time / 650) % 1);
        ctx.save();
        const g = ctx.createRadialGradient(px, py - drawH * 0.56, 8, px, py - drawH * 0.56, 98);
        g.addColorStop(0, 'rgba(255, 245, 215, 0.65)');
        g.addColorStop(0.5, 'rgba(255, 182, 232, 0.35)');
        g.addColorStop(1, 'rgba(155, 242, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py - drawH * 0.56, 98, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(px - 36, py - drawH * 0.3 - sweep * 80);
        ctx.lineTo(px + 36, py - drawH * 0.45 - sweep * 80);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'watering-can': {
      // Real sparkling curved stream pouring out of the spout + glowing message bottle heart!
      if (now < ix.wateringUntil) {
        ctx.save();
        ctx.strokeStyle = 'rgba(110, 224, 255, 0.85)';
        ctx.lineWidth = 7;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -time / 16;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(px - 44, py - drawH * 0.65 + i * 5);
          ctx.quadraticCurveTo(px - 108 - i * 10, py - drawH * 0.55, px - 128 - i * 16, py + 8);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (now < ix.messageBottleUntil) {
        const prog = 1 - (ix.messageBottleUntil - now) / 3400;
        const hy = py - drawH - 12 - prog * 95;
        ctx.save();
        ctx.globalAlpha = Math.sin(prog * Math.PI);
        drawObj(ctx, 'corazon', px + 26 + Math.sin(time / 200) * 14, hy, 44);
        ctx.restore();
      }
      break;
    }

    case 'dj-booth': {
      // Live dancing neon equalizer bars + spinning glow disc above the DJ booth!
      if (now < ix.djDiscoUntil || now < state.danceUntil) {
        const genre = DJ_GENRES[ix.djGenreIdx % DJ_GENRES.length];
        ctx.save();
        for (let i = 0; i < 7; i++) {
          const barH = 18 + Math.abs(Math.sin(time / 110 + i * 0.9)) * 56;
          const bx = px - 54 + i * 18;
          ctx.fillStyle = genre.cols[i % genre.cols.length];
          ctx.beginPath();
          ctx.roundRect(bx - 5, py - drawH - 12 - barH, 10, barH, 5);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case 'drum-sofa': {
      // Luminous pulsing rainbow ribbon along the drum sofa!
      if (now < ix.drumGlowUntil) {
        const cols = ['#ffe05d', '#ff74b8', '#6beeff'];
        const col = cols[ix.drumGrooveIdx % cols.length];
        ctx.save();
        const g = ctx.createRadialGradient(px, py - drawH * 0.45, 10, px, py - drawH * 0.45, 110);
        g.addColorStop(0, `${col}77`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py - drawH * 0.45, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'puppy-fridge': {
      // Cool frosty mist puffing out + twinkling candy fairy-lights on the gingerbread house!
      if (now < ix.fridgeFrostUntil) {
        const p = (ix.fridgeFrostUntil - now) / 2600;
        ctx.save();
        ctx.globalAlpha = p * 0.72;
        for (let i = 0; i < 5; i++) {
          const mx = px - 38 + Math.sin(time / 180 + i) * 32;
          const my = py - 50 - i * 24 - (1 - p) * 28;
          ctx.fillStyle = '#e8fbff';
          ctx.beginPath();
          ctx.arc(mx, my, 20 + i * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (ix.gingerbreadLightsOn) {
        const bulbCols = ['#ff6b9c', '#ffe05d', '#6ee09c', '#6bc6ff'];
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const lx = px + 14 + i * 16;
          const ly = py - 74 - Math.sin((i / 3) * Math.PI) * 22;
          const c = bulbCols[(i + Math.floor(time / 240)) % bulbCols.length];
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(lx, ly, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.arc(lx - 1.5, ly - 1.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case 'woofle-bar': {
      // Freshly popped golden paw-shaped waffle floating above the maker with chosen topping!
      if (now < ix.wooflePopUntil) {
        const top = WOOFLE_TOPPINGS[ix.woofleToppingIdx % WOOFLE_TOPPINGS.length];
        const bob = Math.sin(time / 280) * 7;
        const wy = py - drawH - 22 + bob;
        ctx.save();
        // Sparkling cream plate halo
        ctx.fillStyle = 'rgba(255, 248, 200, 0.65)';
        ctx.beginPath();
        ctx.arc(px, wy, 44, 0, Math.PI * 2);
        ctx.fill();
        // Golden paw-shaped waffle!
        ctx.fillStyle = '#f2b857';
        ctx.strokeStyle = '#c9862c';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(px, wy + 7, 25, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        [[-18, -14], [0, -21], [18, -14]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(px + dx, wy + dy, 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        // Topping drizzle + icon!
        ctx.fillStyle = top.drizzle;
        ctx.beginPath();
        ctx.ellipse(px, wy + 4, 15, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        drawObj(ctx, top.icon, px, wy - 8, 34);
        ctx.restore();
      }
      break;
    }

    case 'glow-pops': {
      // Swirling pastel cotton-candy neon vortex above the bowl!
      if (now < ix.glowPopsVortexUntil) {
        ctx.save();
        ctx.translate(px, py - drawH * 0.72);
        ctx.rotate(time / 220);
        const cols = ['#ff85c8', '#7ceeff', '#ffe46b', '#c99eff'];
        cols.forEach((c, i) => {
          const a = (i * Math.PI) / 2;
          ctx.fillStyle = `${c}aa`;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 28, Math.sin(a) * 18, 16, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
      break;
    }

    case 'bone-controller': {
      // Holographic glowing 4-gem arcade buttons & active power-up badge!
      if (ix.powerUp && now < ix.powerUp.until) {
        const pwr = ix.powerUp;
        const bob = Math.sin(time / 260) * 6;
        ctx.save();
        const cols = ['#ff70c2', '#7ee86b', '#6beeff', '#ffe05d'];
        cols.forEach((c, i) => {
          const bx = px - 36 + i * 24;
          const by = py - drawH * 0.56 + (i % 2) * 10;
          const pulse = 8 + Math.abs(Math.sin(time / 120 + i)) * 6;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(bx, by, pulse, 0, Math.PI * 2);
          ctx.fill();
        });
        drawObj(ctx, pwr.icon, px, py - drawH - 28 + bob, 44);
        ctx.restore();
      }
      break;
    }

    case 'paw-trophy': {
      // Visible glowing Star Level Crown (1★..4★) floating proudly above Pixelín's trophy!
      if (ix.trophyLevel > 0) {
        const stars = ix.trophyLevel;
        const crownY = py - drawH - 22 + Math.sin(time / 380) * 5;
        ctx.save();
        for (let i = 0; i < stars; i++) {
          const sx = px + (i - (stars - 1) / 2) * 34;
          const sy = crownY - Math.cos(((i - (stars - 1) / 2) / 2) * 1.1) * 10;
          drawObj(ctx, 'estrella-brillante', sx, sy, stars >= 4 ? 38 : 32);
        }
        ctx.restore();
      }
      break;
    }

    default:
      break;
  }
}

// ===== RENDER LAYER D: RICH BESPOKE WALL PROP VISUALS (ALL 15 WALL PROPS!) =====
export function drawWallPropCustomFX(ctx, wp, time, state, drawObj) {
  const ix = state.ix;
  if (!ix) return false;
  const now = performance.now();
  const until = state.wallAnimations?.get(wp.id) || 0;
  const activeProg = Math.max(0, (until - now) / 4200);
  const active = activeProg > 0;

  ctx.save();
  if (wp.kind === 'wall-popsicle-lamps') {
    const mode = ix.popsicleMode || 0;
    if (mode > 0 || active) {
      const cols = ['#7ae0ff', '#ff86b2', '#ffda5c', '#94f0b4'];
      const xs = [1960, 2124, 2288, 2450];
      xs.forEach((lx, i) => {
        const swing = mode === 3 ? Math.sin(time / 650 + i) * 14 : 0;
        const blink = mode === 2 ? (Math.floor(time / 240 + i) % 2 === 0 ? 1 : 0.22) : 0.78 + 0.22 * Math.sin(time / 260 + i);
        const col = cols[mode === 2 ? (i + Math.floor(time / 260)) % 4 : i];
        ctx.globalAlpha = blink * (mode === 3 ? 0.34 : 0.42);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(lx - 14, 1068);
        ctx.lineTo(lx - 92 + swing, 1410);
        ctx.lineTo(lx + 92 + swing, 1410);
        ctx.lineTo(lx + 14, 1068);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(lx, 1030, 46, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-rainbow-mural' && active) {
    // Full 7-band luminous rainbow arc sweeping smoothly across the wall!
    const bands = ['#ff6f9c', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff', '#c592ff'];
    const sweepEnd = Math.PI + (1 - activeProg) * Math.PI * 1.15;
    ctx.globalAlpha = Math.sin(activeProg * Math.PI) * 0.82;
    ctx.lineCap = 'round';
    bands.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(2205, 1345, 255 - i * 16, Math.PI, Math.min(Math.PI * 2, sweepEnd));
      ctx.stroke();
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-glowing-moon') {
    const lit = active || state.wallToggles?.get(wp.id);
    if (lit) {
      const pulse = 95 + Math.sin(time / 340) * 16;
      const grad = ctx.createRadialGradient(wp.x, wp.y, 10, wp.x, wp.y, pulse);
      grad.addColorStop(0, 'rgba(255, 248, 175, 0.78)');
      grad.addColorStop(0.55, 'rgba(210, 186, 255, 0.36)');
      grad.addColorStop(1, 'rgba(255, 232, 140, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-dream-stars' && active) {
    // Glowing puppy-head constellation connecting the wall stars!
    const pts = [[3315, 1055], [3410, 1130], [3470, 1045], [3560, 1110], [3725, 1155], [3805, 1068]];
    ctx.strokeStyle = `rgba(255, 248, 190, ${0.72 * activeProg})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    pts.forEach(([sx, sy], i) => {
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    pts.forEach(([sx, sy], i) => {
      const pulse = 0.55 + 0.45 * Math.sin(time / 140 + i * 1.2);
      const r = 24 + pulse * 18;
      ctx.fillStyle = `rgba(255, 255, 235, ${0.92 * pulse})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 0.78, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(sx, sy, 3.2, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-giant-crayons' && active) {
    const cols = ['#ff7498', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff'];
    cols.forEach((c, i) => {
      const cx = 1618 + i * 54;
      const g = ctx.createRadialGradient(cx, 1890, 4, cx, 1890, 42);
      g.addColorStop(0, c);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.72 * activeProg;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, 1890, 42, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-ribbon-spools' && active) {
    const spools = [
      { x: 2334, y: 1848, mid: '#ff82b2' },
      { x: 2442, y: 1848, mid: '#ffd24d' },
      { x: 2334, y: 1974, mid: '#5cc8ee' },
      { x: 2442, y: 1974, mid: '#b680f5' },
    ];
    spools.forEach((sp, i) => {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(time / 95 * (i % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = `${sp.mid}cc`;
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-porthole') {
    if (active) {
      const grad = ctx.createRadialGradient(wp.x, wp.y, 18, wp.x, wp.y, 138);
      grad.addColorStop(0, 'rgba(160, 252, 255, 0.56)');
      grad.addColorStop(1, 'rgba(110, 224, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 138, 0, Math.PI * 2);
      ctx.fill();
    }
    // Animated friendly sea creature swimming RIGHT INSIDE the underwater porthole!
    if (ix.portholeVisitor) {
      const v = ix.portholeVisitor;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 94, 0, Math.PI * 2);
      ctx.clip();
      const vx = wp.x - 110 + v.prog * 220;
      const vy = wp.y + Math.sin(v.prog * Math.PI * 4) * 24;
      ctx.translate(vx, vy);
      if (v.kind === 'octopus') {
        // Cute pink smiling mini-octopus!
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath();
        ctx.arc(0, -8, 28, 0, Math.PI * 2);
        ctx.fill();
        for (let t = -2; t <= 2; t++) {
          ctx.strokeStyle = '#ff7eb6';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(t * 9, 12);
          ctx.quadraticCurveTo(t * 14 + Math.sin(time / 150 + t) * 8, 28, t * 11, 40);
          ctx.stroke();
        }
        ctx.fillStyle = '#3a2038';
        ctx.beginPath();
        ctx.arc(-9, -10, 4, 0, Math.PI * 2);
        ctx.arc(9, -10, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (v.kind === 'seahorse') {
        // Golden glowing seahorse!
        ctx.fillStyle = '#ffd85c';
        ctx.beginPath();
        ctx.arc(0, -18, 16, 0, Math.PI * 2);
        ctx.ellipse(-2, 8, 14, 22, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9852';
        ctx.beginPath();
        ctx.ellipse(16, -16, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3a2038';
        ctx.beginPath();
        ctx.arc(4, -20, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Glowing rainbow jellyfish!
        const jg = ctx.createRadialGradient(0, -14, 4, 0, -10, 32);
        jg.addColorStop(0, '#fff2ff');
        jg.addColorStop(0.6, '#b88aff');
        jg.addColorStop(1, '#72e6ff');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.arc(0, -8, 28, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        for (let t = -2; t <= 2; t++) {
          ctx.strokeStyle = ['#ff85c8', '#ffe46b', '#7ceeff'][Math.abs(t) % 3];
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(t * 9, -6);
          ctx.quadraticCurveTo(t * 10 + Math.sin(time / 130 + t) * 10, 16, t * 8, 36);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-shell-sconce') {
    const lit = active || state.wallToggles?.get(wp.id);
    if (lit) {
      const r = 74 + Math.sin(time / 300) * 12;
      const grad = ctx.createRadialGradient(wp.x, wp.y, 8, wp.x, wp.y, r);
      grad.addColorStop(0, 'rgba(255, 248, 210, 0.82)');
      grad.addColorStop(0.55, 'rgba(255, 198, 232, 0.42)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-neon-notes' && (active || now < state.danceUntil)) {
    const palettes = [
      ['#6beeff', '#ff70c2', '#ffe05d'],
      ['#ff7498', '#ffa64d', '#6ee09c'],
      ['#ffe259', '#c592ff', '#6beeff'],
    ];
    const cols = palettes[ix.neonPaletteIdx % palettes.length];
    // Reactive neon spectrum bars + glowing notes!
    for (let i = 0; i < 9; i++) {
      const bx = 1715 + i * 86;
      const bh = 28 + Math.abs(Math.sin(time / 115 + i * 0.8)) * 78;
      const col = cols[i % cols.length];
      ctx.fillStyle = `${col}99`;
      ctx.beginPath();
      ctx.roundRect(bx - 12, 2655 - bh, 24, bh, 12);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-hanging-drums') {
    const hits = [
      { x: wp.x, until: ix.hangingDrumHit.left, col: '#ffa86c' },
      { x: wp.altX, until: ix.hangingDrumHit.right, col: '#c492ff' },
    ];
    hits.forEach((h) => {
      if (now < h.until || active) {
        const r = 56 + Math.abs(Math.sin(time / 85)) * 32;
        const g = ctx.createRadialGradient(h.x, wp.y + 12, 8, h.x, wp.y + 12, r);
        g.addColorStop(0, `${h.col}aa`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(h.x, wp.y + 12, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-kitchen-window') {
    const scene = ix.kitchenWindowScene || 0;
    ctx.beginPath();
    ctx.arc(wp.x, wp.y, 90, 0, Math.PI * 2);
    ctx.clip();
    if (scene === 0 && active) {
      // Sunny morning + spinning rays + chirping little bird!
      drawObj(ctx, 'sol', wp.x - 24, wp.y - 22 + Math.sin(time / 440) * 6, 74);
      const bx = wp.x - 85 + ((time / 14) % 180);
      const by = wp.y + 18 + Math.sin(time / 150) * 10;
      ctx.fillStyle = '#5cc8ee';
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.beginPath();
      ctx.moveTo(bx + 10, by - 3);
      ctx.lineTo(bx + 19, by);
      ctx.lineTo(bx + 10, by + 3);
      ctx.fill();
    } else if (scene === 1) {
      drawObj(ctx, 'arcoiris', wp.x, wp.y + 6, 126);
    } else if (scene === 2) {
      // Floating pastel heart hot-air balloon!
      const hy = wp.y + Math.sin(time / 480) * 14;
      drawObj(ctx, 'nube', wp.x - 42, wp.y + 34, 62);
      drawObj(ctx, 'corazon', wp.x + 12, hy - 14, 66);
      ctx.fillStyle = '#d48248';
      ctx.fillRect(wp.x + 2, hy + 22, 20, 14);
    } else if (scene === 3) {
      // Cozy starry night sky inside Cremita's round window!
      ctx.fillStyle = 'rgba(42, 34, 96, 0.72)';
      ctx.fillRect(wp.x - 95, wp.y - 95, 190, 190);
      drawObj(ctx, 'luna', wp.x - 16, wp.y - 12 + Math.sin(time / 550) * 5, 68);
      drawObj(ctx, 'estrella-brillante', wp.x + 36, wp.y - 26, 32);
      drawObj(ctx, 'estrella-brillante', wp.x + 22, wp.y + 28, 26);
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-sprinkle-jars' && active) {
    // Jars shimmering warmly as sprinkles cascade out!
    [wp.x, wp.altX].forEach((jx) => {
      if (jx == null) return;
      const g = ctx.createRadialGradient(jx, wp.y, 10, jx, wp.y, 76);
      g.addColorStop(0, 'rgba(255, 232, 160, 0.65)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(jx, wp.y, 76, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-game-neon' && active) {
    const cols = ['#ff6ec7', '#6beeff', '#ffe05d', '#86f29e'];
    for (let i = 0; i < 6; i++) {
      const gx = 4465 + i * 96;
      const gy = 2595 + (i % 2) * 48;
      const r = 64 + Math.abs(Math.sin(time / 100 + i)) * 22;
      const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, r);
      g.addColorStop(0, `${cols[i % cols.length]}bb`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (wp.kind === 'wall-fairy-lights') {
    const mode = ix.fairyLightMode || 0;
    if (mode > 0 || active) {
      const cols = ['#ff74a8', '#ffe259', '#67ecdf', '#b88eff', '#7ee389'];
      // Soft draped fairy wire
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const lx = 4412 + i * 65;
        const ly = 2442 + Math.sin(i * 0.72) * 16;
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();

      for (let i = 0; i < 10; i++) {
        const lx = 4412 + i * 65;
        const ly = 2445 + Math.sin(i * 0.72) * 16;
        let col = cols[i % cols.length];
        let r = 28;
        if (mode === 1) {
          col = cols[(i + Math.floor(time / 180)) % cols.length];
          r = 28 + Math.sin(time / 150 + i) * 7;
        } else if (mode === 2) {
          const tw = Math.abs(Math.sin(time / 140 + i * 1.9));
          r = 16 + tw * 22;
        } else {
          const beat = Math.abs(Math.sin(time / 220));
          r = 22 + beat * 16;
        }
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.42, `${col}dd`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

// ===== RENDER LAYER E: RICH BESPOKE EXTERIOR DECORATION VISUALS (ALL 10 EXTERIOR PROPS!) =====
export function drawExteriorCustomFX(ctx, ep, time, state, drawObj) {
  const ix = state.ix;
  if (!ix) return false;
  const now = performance.now();
  const until = state.exteriorAnimations?.get(ep.id) || 0;
  const activeProg = Math.max(0, (until - now) / 4200);
  const active = activeProg > 0;

  ctx.save();
  if (ep.kind === 'ext-gumball-machine' && active) {
    // Glowing candy chute sparkle + spinning golden crank aura!
    const g = ctx.createRadialGradient(2880, 444, 6, 2880, 444, 78);
    g.addColorStop(0, 'rgba(255, 248, 175, 0.90)');
    g.addColorStop(1, 'rgba(255, 160, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(2880, 444, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(2880, 444);
    ctx.rotate(time / 90);
    ctx.strokeStyle = '#ffe46b';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-house-face' && active) {
    const expr = ix.houseFaceExpr || 0;
    const pulse = 0.65 + 0.35 * Math.sin(time / 140);
    const aura = ctx.createRadialGradient(2880, 845, 45, 2880, 845, 340);
    aura.addColorStop(0, `rgba(255, 244, 172, ${0.44 * activeProg * pulse})`);
    aura.addColorStop(0.55, `rgba(255, 178, 212, ${0.26 * activeProg})`);
    aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(2880, 845, 340, 0, Math.PI * 2);
    ctx.fill();

    // Rosy glowing cheeks
    for (const cx of [2702, 3058]) {
      const blush = ctx.createRadialGradient(cx, 875, 6, cx, 875, 70);
      blush.addColorStop(0, `rgba(255, 118, 162, ${0.58 * activeProg})`);
      blush.addColorStop(1, 'rgba(255, 118, 162, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.arc(cx, 875, 70, 0, Math.PI * 2);
      ctx.fill();
    }

    if (expr === 0) {
      // Joyful winking star-glint eye!
      drawObj(ctx, 'estrella-brillante', 2736, 766, 56 * activeProg + 22);
      ctx.strokeStyle = `rgba(92, 46, 76, ${0.9 * activeProg})`;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(3024, 772, 28, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (expr === 1) {
      // Glowing love-heart eyes!
      drawObj(ctx, 'corazon', 2736, 766, 66);
      drawObj(ctx, 'corazon', 3024, 766, 66);
    } else {
      // Twin happy ^ ^ giggling eyes!
      ctx.strokeStyle = `rgba(92, 46, 76, ${0.92 * activeProg})`;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      [2736, 3024].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, 776, 30, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      });
    }
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-collar-bone' && active) {
    // Golden bell aura + diagonal diamond glint sweep across the giant collar bone!
    const r = 148 + Math.sin(time / 110) * 22;
    const grad = ctx.createRadialGradient(ep.x, ep.y, 18, ep.x, ep.y, r);
    grad.addColorStop(0, 'rgba(255, 245, 145, 0.85)');
    grad.addColorStop(1, 'rgba(255, 224, 96, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, r, 0, Math.PI * 2);
    ctx.fill();
    const glintX = ep.x - 130 + (1 - activeProg) * 260;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.92 * Math.sin(activeProg * Math.PI)})`;
    ctx.beginPath();
    ctx.ellipse(glintX, ep.y, 28, 7, -0.4, 0, Math.PI * 2);
    ctx.ellipse(glintX, ep.y, 7, 28, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-left-ear' && active) {
    const grad = ctx.createRadialGradient(ep.x, ep.y, 24, ep.x, ep.y, 230);
    grad.addColorStop(0, 'rgba(255, 150, 200, 0.62)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, 230, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-right-ear' && active) {
    // Warm golden skylight sunbeam streaming down + smiling mini-sun!
    const beam = ctx.createLinearGradient(ep.x, ep.y - 60, ep.x - 140, ep.y + 340);
    beam.addColorStop(0, `rgba(255, 248, 165, ${0.72 * activeProg})`);
    beam.addColorStop(1, 'rgba(255, 248, 165, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(ep.x - 46, ep.y - 40);
    ctx.lineTo(ep.x + 46, ep.y - 40);
    ctx.lineTo(ep.x + 80, ep.y + 340);
    ctx.lineTo(ep.x - 240, ep.y + 340);
    ctx.closePath();
    ctx.fill();
    drawObj(ctx, 'sol', ep.x, ep.y - 40 + Math.sin(time / 220) * 10, 96);
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-sky-rainbow' && active) {
    // Full 7-band luminous rainbow prism glow sweeping along the giant sky arch!
    const cols = ['#ff7da6', '#ffb45c', '#ffe266', '#72e389', '#7ee6ff', '#c99eff'];
    ctx.globalAlpha = Math.sin(activeProg * Math.PI) * 0.62;
    ctx.lineCap = 'round';
    cols.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(2880, 2655, 2090 - i * 32, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });
    const sweep = Math.PI * (0.1 + (1 - activeProg) * 0.8);
    const sx = 2880 - Math.cos(sweep) * 2050;
    const sy = 2640 - Math.sin(sweep) * 1710;
    const grad = ctx.createRadialGradient(sx, sy, 20, sx, sy, 290);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
    grad.addColorStop(0.5, 'rgba(255, 232, 130, 0.48)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, 290, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-cloud' && active) {
    const mode = ix.cloudModes[ep.id] || 0;
    // Peek-a-boo golden sun behind cloud in mode 2!
    if (mode === 2) {
      drawObj(ctx, 'sol', ep.x + 84, ep.y - 68 + Math.sin(time / 240) * 10, 128);
    }
    // Adorable smiling kawaii cloud face!
    ctx.fillStyle = '#5c3d68';
    ctx.beginPath();
    ctx.arc(ep.x - 42, ep.y - 8, 10, 0, Math.PI * 2);
    ctx.arc(ep.x + 42, ep.y - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 148, 190, 0.72)';
    ctx.beginPath();
    ctx.arc(ep.x - 64, ep.y + 8, 18, 0, Math.PI * 2);
    ctx.arc(ep.x + 64, ep.y + 8, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3d68';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ep.x, ep.y + 6, 20, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (ep.kind === 'ext-tail-tower' && active) {
    // Rotating cyan holographic lighthouse beam + ascending rings on Pixelín's tail tower!
    const bx = 4925;
    const by = 1365;
    const sweep = Math.sin(time / 340) * 0.65;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -560, -240);
    beam.addColorStop(0, `rgba(130, 252, 255, ${0.72 * activeProg})`);
    beam.addColorStop(1, 'rgba(130, 210, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -260);
    ctx.lineTo(-560, -80);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const r = 185 + Math.sin(time / 100) * 26;
    const grad = ctx.createRadialGradient(bx, by, 16, bx, by, r);
    grad.addColorStop(0, 'rgba(130, 252, 255, 0.88)');
    grad.addColorStop(0.55, 'rgba(130, 210, 255, 0.35)');
    grad.addColorStop(1, 'rgba(130, 210, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}

// ===== RENDER LAYER F: FOREGROUND INTERACTIVE MICRO-SURPRISES & FX =====
export function drawWorldInteractionsForeground(ctx, time, state, drawObj) {
  const ix = state.ix;
  if (!ix) return;
  const now = performance.now();

  // 1. Player active Pixelín Controller Power-Up Aura!
  if (ix.powerUp && now < ix.powerUp.until) {
    const pwr = ix.powerUp;
    const px = state.player.x;
    const py = state.player.y - 110;
    ctx.save();
    if (pwr.id === 'shield') {
      // Orbiting golden pixel stars!
      for (let i = 0; i < 4; i++) {
        const a = time / 320 + (i * Math.PI) / 2;
        const sx = px + Math.cos(a) * 112;
        const sy = py + Math.sin(a) * 48;
        drawObj(ctx, 'estrella-brillante', sx, sy, 38);
      }
    } else if (pwr.id === 'spring') {
      ctx.strokeStyle = '#7ee86b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(state.player.x, state.player.y + 4, 72 + Math.sin(time / 90) * 14, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const aura = ctx.createRadialGradient(px, py, 20, px, py, 130);
      aura.addColorStop(0, `${pwr.color}44`);
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, 130, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Puggie's bouncing surprise pizza slice!
  if (ix.puggiePizza) {
    const pz = ix.puggiePizza;
    ctx.save();
    ctx.globalAlpha = Math.min(1, pz.life / 0.6);
    ctx.translate(pz.x, pz.y);
    ctx.rotate(pz.rot);
    // Cute triangular 3D plush pizza slice
    ctx.fillStyle = '#e89b48';
    ctx.beginPath();
    ctx.roundRect(-24, -26, 48, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd452';
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.lineTo(22, -16);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e84f48';
    [[-6, -6], [7, -4], [0, 8]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 3. Shooting stars streaking across Ensueño's room!
  for (const ss of ix.shootingStars) {
    const a = Math.min(1, ss.life / 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.25, ss.y - ss.vy * 0.25);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, ss.color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ss.x, ss.y);
    ctx.lineTo(ss.x - ss.vx * 0.25, ss.y - ss.vy * 0.25);
    ctx.stroke();
    drawObj(ctx, 'estrella-brillante', ss.x, ss.y, 34);
    ctx.restore();
  }

  // 4. Flying hand-drawn crayon doodles in Perricaja's room!
  for (const dd of ix.floatingDoodles) {
    const a = Math.min(1, dd.life / 0.7);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(dd.x, dd.y);
    ctx.rotate(dd.rot);
    ctx.strokeStyle = dd.color;
    ctx.fillStyle = dd.color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    if (dd.kind === 'spiral') {
      ctx.beginPath();
      for (let t = 0; t < 18; t++) {
        const ang = t * 0.65;
        const rad = t * 1.4;
        const sx = Math.cos(ang) * rad;
        const sy = Math.sin(ang) * rad;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else if (dd.kind === 'heart') {
      drawObj(ctx, 'corazon', 0, 0, 44);
    } else if (dd.kind === 'flower') {
      drawObj(ctx, 'flor', 0, 0, 44);
    } else {
      drawObj(ctx, 'estrella-brillante', 0, 0, 44);
    }
    ctx.restore();
  }

  // 5. Flowing unspooled curly satin ribbons in Perricaja's room!
  for (const rb of ix.satinRibbons) {
    const a = Math.min(1, rb.life / 0.9);
    const drop = Math.min(1, (rb.maxLife - rb.life) / 0.65);
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = rb.color;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 12; s++) {
      const f = (s / 12) * drop;
      const rx = rb.x + Math.sin(f * Math.PI * 3.5 + time / 240 + rb.phase) * 26;
      const ry = rb.y + f * rb.len;
      if (s === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
    ctx.strokeStyle = rb.hi;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // 6. Kitchen rainbow sprinkle waterfall!
  for (const sp of ix.sprinkleRain) {
    const a = Math.min(1, sp.life / 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.rot);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  // 7. Retro arcade wall popups in Pixelín's room!
  for (const ap of ix.arcadePopups) {
    const a = Math.min(1, ap.life / 0.7);
    ctx.save();
    ctx.globalAlpha = a;
    if (ap.kind === 'heart') drawObj(ctx, 'corazon', ap.x, ap.y, 40);
    else if (ap.kind === 'paw') drawObj(ctx, 'huellita', ap.x, ap.y, 42);
    else drawObj(ctx, 'estrella-brillante', ap.x, ap.y, 40);
    ctx.restore();
  }

  // 8. Cloud rainbow raindrops!
  for (const rd of ix.cloudRaindrops) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, rd.life / 0.5);
    ctx.fillStyle = rd.color;
    ctx.beginPath();
    ctx.ellipse(rd.x, rd.y, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 9. Fashion show camera flashbulbs!
  for (const fl of ix.runwayFlashes) {
    if (fl.delay > 0) continue;
    const a = fl.life / fl.maxLife;
    ctx.save();
    const g = ctx.createRadialGradient(fl.x, fl.y, 4, fl.x, fl.y, fl.r);
    g.addColorStop(0, `rgba(255, 255, 255, ${0.95 * a})`);
    g.addColorStop(0.5, `rgba(255, 232, 168, ${0.48 * a})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 10. Indoor & celebration mini-fireworks!
  for (const fw of ix.fireworks) {
    const a = Math.max(0, 1 - fw.prog);
    const radius = fw.prog * 150;
    ctx.save();
    ctx.globalAlpha = a;
    for (const sp of fw.sparks) {
      const sx = fw.x + Math.cos(sp.angle) * radius * (sp.spd / 160);
      const sy = fw.y + Math.sin(sp.angle) * radius * (sp.spd / 160) + fw.prog * fw.prog * 48;
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(sx, sy, sp.size * a + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, sp.size * a * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 11. Animated Toy Rocket soaring across the sky from Tail Tower!
  if (ix.skyRocket) {
    const rk = ix.skyRocket;
    ctx.save();
    for (const tr of rk.trail) {
      const a = Math.max(0, tr.life / 0.65);
      ctx.fillStyle = `rgba(255, 240, 150, ${a * 0.78})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 10 + (1 - a) * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(rk.x, rk.y);
    ctx.rotate(rk.angle + Math.PI / 4);
    drawObj(ctx, 'cohete', 0, 0, 108);
    ctx.restore();
  }

  // 12. Tappable floating micro-surprises (Lanterns, Wish Orbs, Star-Popcorns, Sea Pearls, Glow-Pops, Idea Bubble)!
  for (const t of ix.tappables) {
    const a = Math.min(1, t.life / 0.75);
    const pulse = 1 + Math.sin(time / 220 + t.wobble) * 0.08;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(t.x, t.y);
    ctx.scale(pulse, pulse);

    if (t.kind === 'lantern') {
      // Glowing paper sky lantern with warm golden inner light!
      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, t.r * 1.65);
      halo.addColorStop(0, `${t.color}99`);
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, t.r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, t.r * 0.72, t.r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9c4';
      ctx.beginPath();
      ctx.ellipse(0, 4, t.r * 0.42, t.r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d98a4a';
      ctx.fillRect(-10, -t.r * 0.92, 20, 6);
      ctx.fillRect(-10, t.r * 0.82, 20, 6);
    } else if (t.kind === 'wish-orb') {
      // Radiant golden dandelion wish orb!
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, t.r * 1.7);
      halo.addColorStop(0, '#ffffff');
      halo.addColorStop(0.42, 'rgba(255, 240, 148, 0.88)');
      halo.addColorStop(1, 'rgba(255, 240, 148, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, t.r * 1.7, 0, Math.PI * 2);
      ctx.fill();
      drawObj(ctx, 'estrella-brillante', 0, 0, t.r * 1.25);
    } else if (t.kind === 'star-popcorn') {
      // Fluffy golden buttered star-popcorn!
      ctx.fillStyle = '#f5d26e';
      ctx.beginPath();
      ctx.arc(0, 4, t.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbe3';
      for (const [dx, dy, rr] of [[-0.4, -0.3, 0.55], [0.42, -0.22, 0.52], [0, -0.52, 0.5], [0.18, 0.3, 0.48]]) {
        ctx.beginPath();
        ctx.arc(dx * t.r, dy * t.r, rr * t.r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawObj(ctx, 'estrella-brillante', 0, -4, t.r * 0.78);
    } else if (t.kind === 'pearl') {
      // Glossy iridescent mermaid pearl!
      const pg = ctx.createRadialGradient(-t.r * 0.3, -t.r * 0.3, 3, 0, 0, t.r);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.55, t.color);
      pg.addColorStop(1, '#b594e8');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (t.kind === 'glow-pop') {
      // Glowing neon cotton-candy popsicle!
      const halo = ctx.createRadialGradient(0, -6, 4, 0, -6, t.r * 1.5);
      halo.addColorStop(0, `${t.color}99`);
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -6, t.r * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7d6a8';
      ctx.fillRect(-4, 10, 8, 22);
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.roundRect(-16, -24, 32, 36, 16);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.ellipse(-6, -12, 4, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.kind === 'idea-bubble') {
      // Glossy comic thought cloud displaying Doozie's sketched adventure!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawObj(ctx, t.icon, 0, 0, t.r * 1.35);
    }
    ctx.restore();
  }
}
