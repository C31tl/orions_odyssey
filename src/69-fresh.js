/* =====================================================================
   69  ALWAYS THE NEWEST  -  while the game is open it looks for a new
   version every ten seconds (a file of a few bytes), and changes over by itself as soon as
   nothing would be lost: on the title, the map and the menus, never in a
   level. The desktop app does its own looking and only asks "may I?".
   ===================================================================== */
const BUILD = '@@BUILD@@';                                // stamped by build.js, and written to version.json beside the page
const HOME_PAGE = 'https://orionsodyssey.vercel.app/';
const OrionFresh = window.OrionFresh = {
  build: BUILD, news: null, at: 0, driven: false,         // driven: the desktop app is doing the looking
  calm() { return this.menu() && !(G.fade > 0) && !map.moving; },
  menu() { return G.screen === 'logo' ? !G.logoStarted : ['title', 'map', 'gallery', 'settings', 'howto', 'credits', 'deeds', 'daily', 'wardrobe', 'shop', 'checklist', 'saves', 'download', 'stats'].includes(G.screen); },
  /* told of a new version. Returns nothing: the change itself waits for canSwap */
  ready(version) { if (!this.news) { this.news = version; this.at = G.time; } },
  canSwap() { return !!this.news && this.calm() && G.time - this.at > 1.6 && G.screenTime > .8; },
  leave() { try { writeSave(); localStorage.setItem('orion-resume', JSON.stringify({ at: Date.now(), screen: G.screen === 'title' || G.screen === 'logo' ? G.screen : 'map' })); } catch (e) { /* it will simply open at the front door */ } }
};
const IN_APP = /Electron/.test(navigator.userAgent || ''), ON_SITE = /^https?:$/.test(location.protocol);
let looking = false;
async function lookForNews() {
  if (looking || OrionFresh.driven || OrionFresh.news || document.hidden || !(ON_SITE || IN_APP)) return;
  looking = true;
  try {
    const res = await fetch((ON_SITE ? '' : HOME_PAGE) + 'version.json?t=' + Date.now(), { cache: 'no-store' }); if (!res.ok) return; const v = await res.json(); if (!v || !v.build || v.build === BUILD) return;
    let tried = null; try { tried = sessionStorage.getItem('orion-tried'); } catch (e) { /* no matter */ } if (tried === v.build) return;       // it has reloaded for this one already
    OrionFresh.want = v.build; OrionFresh.ready(String(v.version || ''));
  } catch (e) { /* offline: ask again later */ } finally { looking = false; }
}
/*@site*/ setTimeout(lookForNews, 3000); setInterval(lookForNews, 10000); document.addEventListener('visibilitychange', () => { if (!document.hidden) lookForNews(); }); /*@end*/

function frameDraw__fresh(previous, dt) {
  const done = previous(dt); if (!OrionFresh.news) return done; const F = OrionFresh, self = ON_SITE || F.driven, age = G.time - F.at;
  const inLevel = G.screen === 'play', say = self ? !inLevel ? 'Updating to version ' + F.news + '...' : 'Version ' + F.news + ' is ready. It loads when you finish the level.' : 'Version ' + F.news + ' is out! Close the app and open it again to get it.';
  if (!G.cine && (self ? F.menu() || inLevel && age < 6 : G.screen === 'title' || age < 6) && !arenaShot()) { const w = Math.ceil(wide(say, 8)) + 18, y = G.screen === 'play' ? 50 : 4; ctx.save(); ctx.globalAlpha = clamp(age * 3, 0, 1); panel(W / 2 - w / 2, y, w, 17, 'rgba(24,60,44,.95)', '#9dff8a'); text(say, W / 2, y + 4, 8, '#eaffdf', 'center'); ctx.restore(); }
  if (ON_SITE && F.canSwap()) { F.leave(); try { sessionStorage.setItem('orion-tried', F.want); } catch (e) { /* no matter */ } F.news = null; location.reload(); }
  return done;
}
/* after the change, back to where you were */
(() => { try { const r = JSON.parse(localStorage.getItem('orion-resume') || 'null'); localStorage.removeItem('orion-resume'); if (r && Date.now() - r.at < 30000 && ['title', 'map'].includes(r.screen)) setTimeout(() => { if (G.screen !== 'logo') return; G.logoStarted = true; jumpTo(r.screen, r.screen === 'map' ? ['title'] : []); }, 0); } catch (e) { /* the front door, then */ } })();
