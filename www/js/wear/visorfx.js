// The Laser Visor works ONLY BARE-HANDED (owner, Dec 8 2026: "kapag naka wear hindi gagana yung laser niya kapag may
// hawak na weapon, pero kapag wala yan yung gagana"). wear.js laserBare(h, eq) / laserWeapon(h, eq) decide: with a
// weapon / tool in the hand or the Hand slot, the weapon works as usual and the visor does nothing. Here: a gun's held
// aim punch (asteroids.js GUN_AIM_HOLD) is dropped while the visor is the one firing, and drawLaser draws no beam for an
// aim punch or while a weapon is held. Loaded LAST (just before main.js).
// ===== visorfx =====
step = ((prev) =>
  function (dt) {
    const r = prev(dt);
    if (laserBare(hand, equipped) && P.punch && P.punch.aim) {
      P.punch = null;
      P.gunAimT = 0;
    }
    return r;
  })(step);
// the beam only for a real hit (never a held aim)
drawLaser = ((prev) =>
  function (c, ...a) {
    if (c && c.punch && c.punch.aim) return;
    if (c && (laserWeapon(c.hand, c.equipped) || c._asFist)) return; // a weapon held (the Red Fist / Warrior Glaive draw as a fist: _asFist): no visor beam
    return prev(c, ...a);
  })(drawLaser);
