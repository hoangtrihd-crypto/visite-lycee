// điểm vào của link ca nhạc riêng : cùng thứ tự với moKhu('truong') của v37/index.html ở chế độ chỉ xem
const N = ['garcon2', 'fille'], M = ['fille3', 'fille4', 'ban2', 'ban3', 'ban5'];
window.__taiTruoc?.([...N.flatMap(f => [`v9/perso/${f}.glb`, `v9/perso/${f}.labels.json`]), ...M.flatMap(f => [`v37/perso/${f}.glb`, `v37/perso/${f}.labels.json`]), 'v37/khan_gia/nguoi.bin', 'v29/cua/cua_lop.json', 'v31/ho/ho.json', 'v29/cua/phong.glb', 'v29/cua/cua.glb', 'v37/khan_dai/nguoi.bin']);
const nap = async ds => { for (const f of ds) await f().catch(e => console.warn(e)); };
addEventListener('khu-truong', () => nap([() => import('../../v37/lieu.js'), () => import('../../v37/cua_lop.js')]), { once: true });
import('../../v37/game.js').catch(e => { console.error(e); window.__moLoi?.(e); });
import('../../v37/nhac.js').catch(e => console.warn(e));
