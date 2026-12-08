// One login at a time (owner, Dec 8 2026: "kapag ba nag login ng sabay yung isang account, dapat mag log out yung
// isang naunang nag log in"). Every page load has its own random session id (SESS_ID). When the account is signed in
// (signInOnline: a log in, or a page opened with a remembered login) the server is told "this is the account's
// session now" (schema.sql claim_session). Every SESS_EVERY ms, and when the game comes back to the front, the game
// asks session_ok: if a newer login took the account, this one is logged out WITHOUT saving (the newer login already
// loaded the account; a save from here would write older progress over it), with a message, and goes back to the
// log in screen. Only this device is signed out (Net.signOutLocal), so the newer login keeps working.
// No server function yet (old schema.sql): nothing happens. Loaded right after auth.js.
// ===== onesession =====
const SESS_EVERY = 12000,
  SESS_ID = (() => {
    try {
      const a = new Uint8Array(12);
      crypto.getRandomValues(a);
      return [...a].map((v) => v.toString(16).padStart(2, '0')).join('');
    } catch (e) {
      return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }
  })();
let sessOn = false, // claimed on the server: checks run
  sessKicked = false,
  sessBusy = false,
  sessTimer = null;
const sessMissing = (e) => /PGRST202|42883|Could not find the function/i.test(((e && (e.code || '')) || '') + ' ' + ((e && e.message) || ''));
async function sessClaim() {
  if (!Net.online || !Net.me) return;
  try {
    const { error } = await Net.rpc('claim_session', { p_sess: SESS_ID });
    if (error) {
      if (!sessMissing(error)) console.warn('claim_session', error);
      return;
    }
    sessOn = true;
    if (!sessTimer) sessTimer = setInterval(sessCheck, SESS_EVERY);
  } catch (e) {}
}
async function sessCheck() {
  if (!sessOn || sessKicked || sessBusy || !Net.me) return;
  sessBusy = true;
  try {
    const { data, error } = await Net.rpc('session_ok', { p_sess: SESS_ID });
    if (!error && data === false) await sessKick();
  } catch (e) {
  } finally {
    sessBusy = false;
  }
}
async function sessKick() {
  sessKicked = true;
  clearInterval(sessTimer);
  // nothing from here may be saved any more
  try {
    saveWorld = () => {};
    savePlayer = () => {};
    Net.saveWorld = Net.savePlayer = () => Promise.resolve(null);
  } catch (e) {}
  try {
    if (typeof setSession === 'function') setSession(null);
  } catch (e) {}
  alert('Your account was logged in on another device, so you were logged out here.');
  await Net.signOutLocal();
  location.reload();
}
signInOnline = ((prev) =>
  async function (...a) {
    const err = await prev.apply(this, a);
    if (!err) await sessClaim();
    return err;
  })(signInOnline);
// back to the front (phone app reopened, tab shown): check at once
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') sessCheck();
});
