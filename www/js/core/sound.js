// Sound effects: punch, breaking a block, jumping, picking something up, going through a door,
// ouch (you died), fire (a lava burn) and portcullis (a gate starting to open). Loops: rain, and the fireplace crackle near a Fireplace.
// The sounds are short mp3s in assets/sfx (cut from the owner's files; the silence before and after was removed,
// originals in art-source/sfx). Played with Web Audio so several can overlap with no delay; the audio starts on
// the first tap or key (browsers and phones only allow sound after the player does something).
// Menu -> Settings -> Sound turns them off (settings.sound).
// ===== sound =====
// (owner, Nov 22 2026 build t: "when he gets burned, above all by lava, use the death sound; the sound it had for a burn
// goes to breaking") SFX_BURN = the death sound ('ouch'), SFX_BREAK = the old burn sound ('fire'), for a block /
// background / tree / asteroid that breaks; a tool's hit before the break still plays 'break' (actions.js startPunch)
// (owner, build zf: "put the old break sound back") SFX_BREAK is the old 'break' sound again; the burn keeps 'ouch'
// (owner, Dec 28 2026: "add mo ito kapag sa mga glass") a block or background of glass (its id says glass / pane /
// window) breaks with glass_break
// (owner, Dec 28 2026: "gawin mo rin yung sound effect ng glass sa small fish tank at fish tank kapag na-break")
const sfxGlassy = (id) => typeof id === 'string' && /glass|pane|window|fish_tank|aquarium/.test(id);
const SFX_BURN = 'ouch',
  SFX_BREAK = 'break';
const Sfx = (() => {
  // (Nov 11 2026, owner's factory sounds, played by machines.js machSound, quieter with distance): steam_hiss = Steam
  // Pipes / Suction Intakes, lift_gate = a Lift Gate slamming shut, factory_gate = a Factory Gate opening (only the
  // first sound of the owner's 34 s file). Originals in art-source/sfx/*-original.mp3.
  const NAMES = ['punch', 'break', 'jump', 'pickup', 'door', 'rain', 'ouch', 'fire', 'fireplace', 'portcullis', 'water', 'laser', 'swim', 'steam_hiss', 'lift_gate', 'factory_gate', 'checkpoint', 'bubble_pop', 'gong', 'slash', 'void_slash', 'douse', 'scythe_laser', 'vend', 'trade', 'gate', 'metal_hit', 'glass_break', 'gift_throw', 'gift_pop', 'santa_ride', 'santa_laugh'],
    // ouch / fire files are normalised so that with these volumes they are as loud as break / jump / door
    // (owner, Dec 28 2026, his breaking_glass.mp3 / throw.mp3 / after_throw.mp3; names by Claude) glass_break = a glass
    // block / background breaking (actions.js); gift_throw / gift_pop = the Gift Sack / Gift Aura's gift flying off / landing
    // (owner, Dec 28 2026, his riding.mp3 / laugh.mp3) santa_ride = the sleigh bells while Santa flies over (a loop,
    // made seamless + louder: art-source/sfx/santa_ride-original.mp3), santa_laugh = his ho ho ho (santaevent.js)
    VOL = { santa_ride: 0.6, santa_laugh: 0.8, glass_break: 0.7, gift_throw: 0.55, gift_pop: 0.6, metal_hit: 0.6, gate: 0.6, vend: 0.7, trade: 0.7, punch: 0.55, break: 0.7, jump: 0.45, pickup: 0.6, door: 0.75, ouch: 0.5, fire: 0.6, portcullis: 0.7, water: 0.7, laser: 0.6, swim: 1, steam_hiss: 0.45, lift_gate: 0.8, factory_gate: 0.85, checkpoint: 0.55, bubble_pop: 0.7, gong: 0.6, slash: 0.55, void_slash: 0.65, douse: 0.7, scythe_laser: 0.6 }, // (Dec 8 2026, owner's laser.mp3 / scythe.mp3) laser = Laser Eyes / Visor and the Laser Gun (his new sound, art-source/sfx/laser-original.mp3; the old one: laser-old-original.mp3); scythe_laser = the beam scythes (scythe_laser-original.mp3) // douse: a Torch / Campfire put out (made in code: art-source/sfx/douse_make.py, Dec 8 2026) // void_slash: the Void Cleaver's flying slash (owner's alien-underworld sound, Dec 8 2026: one whoosh cut out, art-source/sfx/void_slash-original.mp3 2.60-3.35 s; its loud end lands as the slash reaches the tile) // slash: a blade swing made in code (art-source/sfx/slash_make.py, Dec 2 2026) // gong: the announcement banners (announce.js; the owner's gong, Nov 26 2026: art-source/sfx/gong-original.mp3, made louder) // bubble_pop: the owner's pop (Bubble Gum, bubblegum.js; original in art-source/sfx/bubble_pop-original.mp3) // checkpoint: a made chime (art-source/sfx/checkpoint_make.py, owner Nov 21 2026)
    GAP = 45, // ms: the same sound never starts twice closer than this (picking up a pile, holding the punch)
    SFX_MAX = 12; // (Dec 13 2026) one-shot sounds playing at once, at most
  let playingN = 0;
  let ctx = null;
  const bufs = {},
    last = {};
  const url = (n) => 'assets/sfx/' + n + '.mp3';
  function load() {
    for (const n of NAMES)
      fetch(url(n))
        .then((r) => r.arrayBuffer())
        .then((a) => new Promise((ok, bad) => ctx.decodeAudioData(a, ok, bad)))
        .then((b) => (bufs[n] = b))
        .catch(() => (bufs[n] = 'tag')); // e.g. opened as a file: fall back to <audio>
  }
  // (owner, Dec 13 2026: "kapag naglalaro yung music or sound effect parang nasisira") two causes fixed here:
  // - many sounds at once (breaking fast, a Piano song, the world music, machines) added up past full loudness and
  //   CLIPPED (the crackle): everything now goes through one MASTER limiter (a compressor with a hard knee just under
  //   full) before the speakers. Every other file's `x.connect(ctx.destination)` is sent to it too (AudioNode connect
  //   is wrapped once, below), so nothing can skip it.
  // - a phone busy with the game (lag) can't fill a small audio buffer in time (gaps = crackle): latencyHint
  //   'balanced' gives it a bigger one (a few ms later, no gaps).
  // And at most SFX_MAX one-shot sounds play at once (the rest are skipped: you can't hear the 13th punch anyway).
  let master = null;
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        ctx = new AC({ latencyHint: 'balanced' });
      } catch (e) {
        ctx = new AC();
      }
      const dest = ctx.destination,
        conn = AudioNode.prototype.connect;
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -6;
      master.knee.value = 0;
      master.ratio.value = 20;
      master.attack.value = 0.002;
      master.release.value = 0.12;
      conn.call(master, dest);
      AudioNode.prototype.connect = function (to, ...a) {
        return conn.call(this, to === dest && this !== master ? master : to, ...a);
      };
      load();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, unlock, { capture: true, passive: true }));
  // play one sound; vol is extra loudness (1 = normal)
  function play(n, vol = 1) {
    if (typeof settings !== 'undefined' && settings.sound === false) return;
    if (!ctx || !bufs[n]) return;
    const t = performance.now();
    if (t - (last[n] || 0) < GAP) return;
    last[n] = t;
    const v = Math.min(1, VOL[n] * vol);
    if (bufs[n] === 'tag') {
      const a = new Audio(url(n));
      a.volume = v;
      a.play().catch(() => {});
      return;
    }
    if (playingN >= SFX_MAX) return;
    const s = ctx.createBufferSource(),
      gn = ctx.createGain();
    s.buffer = bufs[n];
    s.playbackRate.value = 0.94 + Math.random() * 0.12; // a little different every time
    gn.gain.value = v;
    s.connect(gn).connect(ctx.destination);
    playingN++;
    s.onended = () => {
      playingN--;
      s.disconnect();
      gn.disconnect();
    };
    s.start();
  }
  // ---------- loops: rain plays over and over while the rain weather is on, the fireplace near a Fireplace ----------
  // rain.mp3 is the owner's 90 s rain, made seamless (its last 2 s cross-fade into its start); fireplace.mp3 is the
  // owner's 36 s bonfire made seamless the same way (33.9 s; original in art-source/sfx/bonfire-original.mp3).
  // loop(name, on, vol) is called every frame; it fades in when it starts and fades out when it stops. vol (0..1)
  // scales it while it plays (the fireplace: louder the closer you are), changing smoothly.
  const LOOP_VOL = { rain: 0.5, fireplace: 0.9, santa_ride: 0.6 },
    FADE = 0.6; // seconds
  const loops = {};
  function loop(n, on, vol = 1) {
    if (typeof settings !== 'undefined' && settings.sound === false) on = false;
    if (vol <= 0.001) on = false;
    const L = loops[n];
    if (on && L) {
      // already playing: follow the new loudness (a short glide, so walking doesn't click)
      if (Math.abs(L.vol - vol) > 0.01) {
        L.vol = vol;
        L.gn.gain.setTargetAtTime(LOOP_VOL[n] * vol, ctx.currentTime, 0.12);
      }
      return;
    }
    if (on && !L) {
      if (!ctx || !bufs[n] || bufs[n] === 'tag' || ctx.state !== 'running') return;
      const s = ctx.createBufferSource(),
        gn = ctx.createGain(),
        t = ctx.currentTime;
      s.buffer = bufs[n];
      s.loop = true;
      gn.gain.setValueAtTime(0, t);
      gn.gain.linearRampToValueAtTime(LOOP_VOL[n] * vol, t + FADE);
      s.connect(gn).connect(ctx.destination);
      s.start();
      loops[n] = { s, gn, vol };
    } else if (!on && L) {
      const t = ctx.currentTime;
      L.gn.gain.cancelScheduledValues(t);
      L.gn.gain.setValueAtTime(L.gn.gain.value, t);
      L.gn.gain.linearRampToValueAtTime(0, t + FADE);
      L.s.stop(t + FADE + 0.05);
      delete loops[n];
    }
  }
  // the app in the background (or the tab hidden): no sound until it comes back
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
  return { play, unlock, loop, playing: (n) => !!loops[n], ctx: () => ctx };
})();

// Tabs and the buttons that open the Shop, the bag, the menu and the Global Chat click with the door sound
// (owner, Oct 26 2026). Capture phase, so tabs that stop the click (the GM bag tabs) are heard too.
const TAB_SFX_SEL =
  '#shopTabs button, #gmTabs button, #menu .tabs button, .tswitch button, #shopBtn, #bag, #burger, #gTick, #gMin, #newsBtn';
document.addEventListener(
  'click',
  (e) => {
    const b = e.target && e.target.closest && e.target.closest(TAB_SFX_SEL);
    if (b && !b.disabled) Sfx.play('door');
  },
  true,
);
