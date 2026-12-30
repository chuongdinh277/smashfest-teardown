// Dựng web tĩnh từ tài liệu bóc tách. Chạy: node build.js <thư mục Docs/Local> <thư mục ra>
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const SRC = process.argv[2];
const OUT = process.argv[3];
if (!SRC || !OUT) { console.error('usage: node build.js <Docs/Local> <out>'); process.exit(1); }

const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const PAGES = [
  ['index.html', 'Tổng quan'],
  ['gameplay.html', 'Cách chơi'],
  ['vat-ly.html', 'Vật lý và bắn'],
  ['vat-lieu.html', 'Vật liệu'],
  ['mau-sac.html', 'Màu và đồ họa'],
  ['phan-tich.html', 'Phân tích thiết kế'],
  ['tool.html', 'Tool xếp level'],
];

const CSS = `
:root{color-scheme:light dark;
--bg:light-dark(#fffaf0,#0c1c2b);--ink:light-dark(#1b2633,#eef3f8);--mute:light-dark(#5d6b7a,#9db0c3);
--sea:light-dark(#1683d8,#5cb8ff);--sand:light-dark(#f6e6bf,#1b3247);--card:light-dark(#ffffff,#13283b);--line:light-dark(#ecdcb8,#22405a);
--code:light-dark(#f3ead2,#0f2335);--gold:#f3b51c}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 Nunito,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,h4{font-family:"Baloo 2",Nunito,sans-serif;line-height:1.1;margin:1.4em 0 .4em}
h1{font-size:clamp(32px,5vw,52px);font-weight:800;margin-top:0}
h2{font-size:clamp(25px,3.2vw,34px);font-weight:800;border-top:1px solid var(--line);padding-top:.7em}
h3{font-size:21px;font-weight:600}
h4{font-size:17px;font-weight:600}
p,li{max-width:78ch}
a{color:var(--sea)}
nav.top{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:6px;align-items:center;overflow-x:auto;padding:8px max(4vw,14px)}
nav.top .brand{font:800 18px "Baloo 2",sans-serif;margin-right:10px;flex:none;color:var(--ink);text-decoration:none}
nav.top a.l{flex:none;text-decoration:none;color:var(--ink);padding:7px 12px;border-radius:999px;font-weight:700;font-size:14px}
nav.top a.l:hover,nav.top a.l:focus-visible{background:var(--sand)}
nav.top a.l[aria-current=page]{background:var(--sea);color:#fff}
.wrap{max-width:1180px;margin:0 auto;padding:28px max(4vw,14px) 60px;display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
@media(min-width:1000px){.wrap.toc{grid-template-columns:230px minmax(0,1fr)}}
aside.toc{position:sticky;top:64px;align-self:start;font-size:14px;max-height:calc(100vh - 80px);overflow:auto}
aside.toc a{display:block;text-decoration:none;color:var(--mute);padding:4px 0}
aside.toc a:hover{color:var(--sea)}
aside.toc b{display:block;margin-bottom:6px}
@media(max-width:999px){aside.toc{display:none}}
table{border-collapse:collapse;width:100%;margin:12px 0 18px;font-size:14.5px;display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:6px 10px;text-align:left;vertical-align:top}
th{background:var(--sand);font-weight:800}
tr:nth-child(even) td{background:color-mix(in srgb,var(--sand) 35%,transparent)}
code{background:var(--code);padding:1px 6px;border-radius:6px;font-size:.92em}
pre{background:var(--code);padding:12px 14px;border-radius:10px;overflow-x:auto}
pre code{background:none;padding:0}
blockquote{margin:12px 0;padding:4px 16px;border-left:4px solid var(--gold);background:var(--sand);border-radius:0 10px 10px 0}
hr{border:0;border-top:1px solid var(--line);margin:28px 0}
.tag{font:800 11px/1 Nunito,sans-serif;padding:3px 7px;border-radius:999px;vertical-align:2px;color:#fff;white-space:nowrap}
.tag.r{background:#1f8a4c}.tag.s{background:#c2790a}
.hero{background:linear-gradient(135deg,#1683d8,#5cc2f5);color:#fff;border-radius:18px;padding:34px clamp(18px,4vw,44px);margin-bottom:6px}
:root[data-x] .hero{}
@media(prefers-color-scheme:dark){.hero{background:linear-gradient(135deg,#0f3a5e,#145c93)}}
.hero p{font-size:18px;max-width:64ch;margin:.5em 0 0}
.kf{display:flex;flex-wrap:wrap;gap:14px 38px;margin:20px 0 0}
.kf div{font-size:14px;opacity:.95}
.kf b{display:block;font:800 34px/1 "Baloo 2",sans-serif}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;margin:18px 0}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;text-decoration:none;color:var(--ink);display:block}
a.card:hover{border-color:var(--sea)}
.card h3{margin:0 0 .3em;font-size:20px}
.card p{margin:0;color:var(--mute);font-size:15px}
.sw{display:inline-block;width:22px;height:22px;border-radius:6px;border:1px solid rgba(128,128,128,.5);vertical-align:middle;margin-right:2px}
.swc{white-space:nowrap}
.on{color:#1f8a4c;font-weight:800}.off{color:var(--mute)}
details{margin:10px 0}
summary{cursor:pointer;font-weight:800}
.note{font-size:14px;color:var(--mute)}
footer{border-top:1px solid var(--line);padding:22px max(4vw,14px);font-size:13.5px;color:var(--mute);text-align:center}
footer p{margin:.3em auto;max-width:90ch}
`;

function layout({ file, title, desc, body, toc }) {
  const nav = PAGES.map(([f, t]) => `<a class="l" href="${f}"${f === file ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const tocHtml = toc && toc.length
    ? `<aside class="toc"><b>Mục lục</b>${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</aside>`
    : '';
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Smash Fest! bóc tách</title>
<meta name="description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
</head>
<body>
<nav class="top"><a class="brand" href="index.html">Smash Fest! bóc tách</a>${nav}</nav>
<div class="wrap${tocHtml ? ' toc' : ''}">
${tocHtml}
<main>
${body}
</main>
</div>
<footer>
<p>Trang nghiên cứu cá nhân, không liên kết với nhà phát triển Smash Fest!. Tên game và nhãn hiệu thuộc về chủ sở hữu.</p>
<p>Trang này chỉ có chữ, con số và hình vẽ lại. Không chứa texture, mô hình, âm thanh hay màn chơi gốc.</p>
</footer>
</body>
</html>`;
}

// Chuyển markdown → html, thêm id cho h2/h3 và trả về mục lục
function mdPage(md) {
  const toc = [];
  const used = new Set();
  const renderer = new marked.Renderer();
  renderer.heading = function (text, level, raw) {
    let id = slug(raw) || 'm';
    while (used.has(id)) id += '-x';
    used.add(id);
    if (level === 2) toc.push([id, raw.replace(/[`*]/g, '')]);
    return `<h${level} id="${id}">${text}</h${level}>\n`;
  };
  let html = marked.parse(md, { renderer, gfm: true });
  html = html
    .replace(/\[đọc\]/g, '<span class="tag r">đọc</span>')
    .replace(/\[suy\]/g, '<span class="tag s">suy</span>');
  return { html, toc };
}

function cut(md, startMarker, endMarker) {
  const a = md.indexOf(startMarker);
  if (a < 0) return md;
  const b = endMarker ? md.indexOf(endMarker, a) : -1;
  return md.slice(0, a) + (b >= 0 ? md.slice(b) : '');
}

fs.mkdirSync(OUT, { recursive: true });
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);

// ---------- Cách chơi ----------
let gameplay = read('SmashFest_Gameplay.md');
gameplay = gameplay
  .replace(/^Chỉ tham khảo trên máy\..*$/m, '')
  .replace(/`SmashFest_GiuKhoi\.md`/g, 'trang Vật lý và bắn')
  .replace(/Xem `SmashFest_GiuKhoi.md`\./g, 'Xem trang Vật lý và bắn.');
{
  const { html, toc } = mdPage(gameplay);
  write('gameplay.html', layout({
    file: 'gameplay.html', title: 'Cách chơi',
    desc: 'Luồng chơi, viên bi, khối, bàn, luật thắng thua của Smash Fest! đọc từ code gốc.', body: html, toc,
  }));
}

// ---------- Vật lý và bắn ----------
let ketcau = read('SmashFest_KetCau_Ban.md');
ketcau = cut(ketcau, '## Đối chiếu collider bản mình', null);
ketcau = ketcau.replace(/\(Bản `SmashStage`[^\n]*\n/, '');
ketcau = ketcau.replace(/^Các file liên quan:.*\n?/m, '');
ketcau = ketcau.replace('bảng trong `SmashFest_GiuKhoi.md`', 'bảng ở cuối trang');
ketcau = ketcau.replace('## Áp vào project mình (Unity)', '## Áp vào một game Unity khác');
ketcau = ketcau.replace(/\n---\n\n## Áp vào/, '\n---\n\n## Áp vào');
let giukhoi = read('SmashFest_GiuKhoi.md');
giukhoi = cut(giukhoi, 'Bản của mình:', null);
giukhoi = giukhoi.replace(' (mình đang TGS vì 30 màn cũ)', '');
giukhoi = giukhoi.replace(/^# .*\n/, '').replace(/\n+$/, '\n');
{
  const full = ketcau + '\n\n---\n\n## Giữ khối đứng yên lúc vào màn (tóm tắt)\n\n' + giukhoi.replace(/^- /gm, '- ');
  const { html, toc } = mdPage(full);
  write('vat-ly.html', layout({
    file: 'vat-ly.html', title: 'Vật lý và bắn',
    desc: 'Vì sao tháp khối đứng vững, warm-up solver, bàn xoay và bàn trượt, quy luật bắn của Smash Fest!.', body: html, toc,
  }));
}

// ---------- Màu và đồ họa ----------
{
  let mau = read('SmashFest_MauSac.md');
  mau = mau.replace(/^# .*\n/, '# Màu và đồ họa: mọi thứ quyết định màu\n');
  mau = mau.replace(/\| Mục \| Game gốc \| Dự án mình \(sau 29\/12\) \|\n\|---\|---\|---\|\n/, '| Mục | Game gốc |\n|---|---|\n');
  // bỏ cột thứ ba của từng dòng bảng
  mau = mau.split('\n').map((l) => {
    if (/^\|/.test(l) && l.split('|').length === 5) {
      const p = l.split('|');
      return '|' + p[1] + '|' + p[2] + '|';
    }
    return l;
  }).join('\n');
  mau = mau.replace(/Nguồn: `level2`/, 'Đọc từ APK bản 547 ngày 29/12/2026. Nguồn: `level2`');
  mau = mau.replace(/\n\*\*đã đổi\*\*[^\n]*/g, '');
  const { html, toc } = mdPage(mau);
  write('mau-sac.html', layout({
    file: 'mau-sac.html', title: 'Màu và đồ họa',
    desc: 'Color space, URP, ánh sáng, camera và hậu kỳ của Smash Fest!.', body: html, toc,
  }));
}

// ---------- Vật liệu (sinh từ JSON) ----------
{
  const raw = fs.readFileSync(path.join(SRC, 'SmashFest_Materials', 'materials_all.json'), 'utf8')
    .replace(/-?Infinity/g, '0').replace(/NaN/g, '0');
  const all = JSON.parse(raw);
  const mats = Array.isArray(all) ? all : Object.values(all);
  const isFrag = (m) => /Transparent3D/.test(m.shader);
  const hybrid = mats.filter((m) => /Hybrid/.test(m.shader));
  const frag = mats.filter(isFrag);
  const other = mats.filter((m) => !isFrag(m) && !/Hybrid/.test(m.shader));

  const GROUPS = {
    '01_Da_Khoi': ['Đá khối (Stone)', 'Khối nặng nhất game: khối lượng 4 đến 12 (2v+2). Không vỡ, chỉ bị đẩy.'],
    '02_Da_Tru': ['Đá trụ (Stone circle)', 'Cùng khối lượng với đá khối. Có matcap xanh riêng.'],
    '03_Bang_Khoi': ['Băng khối (Ice)', 'Ma sát chỉ 0,05 nên trượt khỏi bàn rất dễ. Khối lượng 3 đến 13,5.'],
    '04_Bang_Tru': ['Băng trụ (Ice circle)', 'Ramp mềm nhất trong các khối rắn (smoothing 0,754). Khối lượng 3 đến 9.'],
    '05_Lon_Tron': ['Lon trụ (Can)', 'Khối nhẹ nhất: khối lượng bằng thể tích (1 đến 5). Matcap kim loại.'],
    '06_Lon_Con': ['Lon nón (Can conical)', 'Một cỡ duy nhất, khối lượng 0,75.'],
    '07_Lon_Vuong': ['Lon vuông (Square can)', 'Loại nhiều nhất trong 1000 màn. Khối lượng bằng thể tích.'],
    '08_Go_Thung': ['Hộp gỗ (Box)', 'Ít hiệu ứng nhất, bật chế độ mobile của shader. Khối lượng 1,25×(v+1).'],
    '09_Go_Tru': ['Hộp trụ (Box cylinder)', 'Khối lượng 1,5×(v+1).'],
    '10_Lo_Mut': ['Hũ mứt (Jar, 6 màu)', 'Loại duy nhất vỡ được (tốc độ va tương đối trên 18). Có nắp là mảnh vỡ riêng. Mỗi màu một matcap riêng.'],
    '11_TNT': ['TNT', 'Nổ bán kính 1,3 khi bi chạm, bi vẫn bay tiếp.'],
    '12_Phao_Hoa': ['Pháo hoa (Firework)', 'Vật trang trí và tên lửa. Dùng matcap vàng cho phần đáy.'],
    '13_Kim_Loai_Chan': ['Tấm chắn kim loại (Blocker)', 'Chướng ngại di động, từ màn 141. Chỉ là Unlit với một texture.'],
  };

  const col = (m, k) => (m.colors && m.colors[k]) || null;
  const sw = (c) => {
    if (!c) return '<span class="off">-</span>';
    const q = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
    const hdr = c.slice(0, 3).some((v) => v > 1.001);
    return `<span class="swc"><span class="sw" style="background:rgb(${q(c[0])},${q(c[1])},${q(c[2])})" title="${c.slice(0, 3).map((v) => v.toFixed(2)).join(', ')}"></span>${hdr ? '<small>HDR ' + Math.max(...c.slice(0, 3)).toFixed(1) + '</small>' : ''}</span>`;
  };
  const kw = (m, k) => ((m.keywords || []).includes(k) ? '<span class="on">bật</span>' : '<span class="off">tắt</span>');
  const tex = (m, k) => { const t = m.textures && m.textures[k]; return t ? esc(t.file.split('/').pop()) : '-'; };
  const f = (m, k, d = 3) => { const v = m.floats && m.floats[k]; return v === undefined ? '-' : Number(v.toFixed ? v.toFixed(d) : v).toString(); };

  const byGroup = {};
  for (const m of hybrid) (byGroup[m.group] = byGroup[m.group] || []).push(m);
  const sortName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });

  let groupsHtml = '';
  const toc = [];
  for (const g of Object.keys(GROUPS)) {
    const list = (byGroup[g] || []).sort(sortName);
    const fl = frag.filter((m) => m.group === g).sort(sortName);
    const ot = other.filter((m) => m.group === g);
    toc.push([slug(g), GROUPS[g][0]]);
    groupsHtml += `<h3 id="${slug(g)}">${esc(GROUPS[g][0])}</h3><p>${esc(GROUPS[g][1])}</p>`;
    if (list.length) {
      groupsHtml += `<table><thead><tr><th>Material</th><th>MatCap</th><th>Mask</th><th>Rim</th><th>Specular</th><th>Ramp (ngưỡng / mượt)</th><th>Spec (cỡ / nhám)</th><th>Rim (min–max)</th><th>Màu sáng</th><th>Màu bóng</th><th>Màu rim</th><th>Màu matcap</th><th>Màu specular</th><th>Texture màu</th><th>Matcap</th><th>Mask</th></tr></thead><tbody>`;
      for (const m of list) {
        groupsHtml += `<tr><td><b>${esc(m.name)}</b></td><td>${kw(m, 'TCP2_MATCAP')}</td><td>${kw(m, 'TCP2_MATCAP_MASK')}</td><td>${kw(m, 'TCP2_RIM_LIGHTING')}</td><td>${kw(m, 'TCP2_SPECULAR')}</td>`
          + `<td>${f(m, '_RampThreshold')} / ${f(m, '_RampSmoothing')}</td><td>${f(m, '_SpecularToonSize')} / ${f(m, '_SpecularRoughness')}</td><td>${f(m, '_RimMin')}–${f(m, '_RimMax')}</td>`
          + `<td>${sw(col(m, '_HColor'))}</td><td>${sw(col(m, '_SColor'))}</td><td>${sw(col(m, '_RimColor'))}</td><td>${sw(col(m, '_MatCapColor'))}</td><td>${sw(col(m, '_SpecularColor'))}</td>`
          + `<td>${tex(m, '_BaseMap')}</td><td>${tex(m, '_MatCapTex')}</td><td>${tex(m, '_MatCapMask')}</td></tr>`;
      }
      groupsHtml += `</tbody></table>`;
    }
    for (const m of ot) {
      groupsHtml += `<p><b>${esc(m.name)}</b>: shader <code>${esc(m.shader)}</code>, texture <code>${tex(m, '_BaseMap')}</code>, màu nhân ${sw(col(m, '_BaseColor'))}, không có hiệu ứng toon.</p>`;
    }
    if (fl.length) {
      groupsHtml += `<p class="note">Mảnh vỡ: ${fl.map((m) => `<code>${esc(m.name)}</code> (${tex(m, '_MainTexture')})`).join(', ')}.</p>`;
    }
  }

  const kwList = ['TCP2_MATCAP', 'TCP2_MATCAP_MASK', 'TCP2_RIM_LIGHTING', 'TCP2_RIM_LIGHTING_LIGHTMASK', 'TCP2_SPECULAR', 'TCP2_SHADOW_LIGHT_COLOR', 'TCP2_MOBILE', '_NORMALMAP'];
  const kwCount = kwList.map((k) => `<tr><td><code>${k}</code></td><td>${hybrid.filter((m) => (m.keywords || []).includes(k)).length} / ${hybrid.length}</td></tr>`).join('');

  const fragRows = frag.sort(sortName).map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.group)}</td><td>${tex(m, '_MainTexture')}</td><td>${f(m, '_OPACITY')}</td><td>${f(m, '_Surface')}</td><td>${f(m, '_ZWrite')}</td></tr>`).join('');

  const body = `
<h1>Vật liệu: Toony Colors Pro, matcap và mask</h1>
<p>Đọc từ bộ material trong file cài đặt Smash Fest! bản 547 (Unity 2022.3, URP). Có ${mats.length} material: ${hybrid.length} cho khối rắn, ${frag.length} cho mảnh vỡ, ${other.length} loại khác. Bảng dưới sinh thẳng từ thông số đã trích, không chỉnh tay.</p>

<h2 id="tong-quan">Ba shader được dùng</h2>
<table><thead><tr><th>Shader</th><th>Dùng cho</th><th>Số lượng</th></tr></thead><tbody>
<tr><td><code>Toony Colors Pro 2/Hybrid Shader 2</code></td><td>Mọi khối nguyên (đá, băng, lon, hộp, hũ, TNT, pháo hoa)</td><td>${hybrid.length}</td></tr>
<tr><td><code>Shader Graphs/Transparent3D</code></td><td>Mảnh vỡ của từng loại khối: trong suốt, không ghi Z, texture vỡ riêng</td><td>${frag.length}</td></tr>
<tr><td><code>Universal Render Pipeline/Unlit</code></td><td>Tấm chắn kim loại (BlockerMat)</td><td>${other.length}</td></tr>
</tbody></table>

<h2 id="cach-dung">Cách vật liệu được dựng</h2>
<p class="note">Mục này giải thích cách shader Toony Colors Pro hoạt động nói chung, kết hợp với thông số đo được ở các bảng bên dưới.</p>
<ol>
<li><b>Dải tô bóng (ramp).</b> Ánh sáng không đổ mịn mà bị cắt thành vài dải. <code>_RampThreshold</code> (khoảng 0,72 đến 0,87) quyết định chỗ cắt, <code>_RampSmoothing</code> quyết định độ mềm của đường cắt. Đá và hộp cắt khá cứng (smoothing 0,23 đến 0,3), hũ mứt và lon mềm hơn (khoảng 0,55), băng trụ mềm nhất (0,754).</li>
<li><b>Hai màu thay cho đen.</b> Vùng sáng nhân với <code>_HColor</code> (ở mọi khối đều là trắng). Vùng tối nhân với <code>_SColor</code>, và đây là chỗ tạo ra sắc thái: bóng của đá, băng, lon là xanh dương hoặc tím, bóng của hộp gỗ là cam nâu, bóng của hũ theo màu mứt. Nhờ vậy khối không bao giờ có bóng đen xám.</li>
<li><b>MatCap thay cho phản chiếu.</b> Texture matcap là một quả cầu đã tô sẵn ánh sáng, tra theo hướng pháp tuyến nhìn từ camera. Rẻ hơn reflection probe nhiều và luôn giống nhau ở mọi góc nhìn. Mỗi hũ mứt có matcap riêng (<code>apricot_matcap</code>, <code>grapes_matcap</code>, ...), lon dùng <code>can_matcap</code>, đá trụ dùng <code>circle_stone_matcap</code>.</li>
<li><b>Mask khoanh vùng.</b> Nhiều loại có texture mask riêng theo kích thước 1x1 đến 1x5 (đá, lon, hũ), khớp UV, để matcap chỉ rơi lên đúng chỗ (mép, mặt trên, thân hũ) chứ không phủ cả khối.</li>
<li><b>Specular kiểu toon.</b> Vệt sáng cứng, kích thước đo bằng <code>_SpecularToonSize</code>. Băng có vệt to (0,08), hũ và lon vuông có vệt nhỏ (0,005). Đá, hộp gỗ và lon trụ tắt specular.</li>
<li><b>Rim light.</b> Viền sáng ở mép nhìn nghiêng. Giá trị thường là 1,6 (HDR), một số lon trụ lên 2,14. Hũ mứt, lon và pháo đỏ có bật; đá, băng, TNT và hộp gỗ trụ không bật cờ <code>TCP2_RIM_LIGHTING</code>.</li>
</ol>
<blockquote>Cờ nào thực sự bật phải xem cột keyword. Material có thể gán sẵn matcap hay texture rim nhưng nếu thiếu keyword tương ứng thì shader không dùng. Ví dụ đá khối Stone_1x2 có <code>_UseMatCap = 1</code> nhưng chỉ có keyword <code>TCP2_MATCAP_MASK</code>, không có <code>TCP2_MATCAP</code>.</blockquote>

<h2 id="vat-ly">Hằng số vật lý đi kèm</h2>
<table><thead><tr><th>Thông số</th><th>Giá trị</th></tr></thead><tbody>
<tr><td>Ma sát khối (động / tĩnh)</td><td>0,6 / 0,6</td></tr>
<tr><td>Ma sát băng (động / tĩnh)</td><td>0,05 / 0,05</td></tr>
<tr><td>Độ nảy</td><td>0</td></tr>
<tr><td>Drag / AngularDrag của khối</td><td>0 / 0</td></tr>
<tr><td>BreakSpeedThreshold (khối vỡ được)</td><td>18</td></tr>
<tr><td>Khối lượng đạn / tốc độ bắn</td><td>1,5 / 180</td></tr>
<tr><td>Khối lượng mỗi mảnh vỡ (prefab)</td><td>0,05</td></tr>
</tbody></table>
<p>Khối lượng từng loại khối nằm ở trang <a href="gameplay.html">Cách chơi</a> (bảng <code>ObjectMassMaps</code>).</p>

<h2 id="theo-nhom">Thông số theo từng nhóm</h2>
<p class="note">Màu hiển thị đúng giá trị trong material (rê chuột lên ô màu để xem số RGB). Cột MatCap, Mask, Rim, Specular là cờ keyword thực sự bật.</p>
${groupsHtml}

<h2 id="co-keyword">Cờ keyword được bật</h2>
<table><thead><tr><th>Keyword</th><th>Số material bật (trong ${hybrid.length} khối rắn)</th></tr></thead><tbody>${kwCount}</tbody></table>

<h2 id="manh-vo">Vật liệu mảnh vỡ</h2>
<p>Mảnh vỡ dùng <code>Transparent3D</code> với độ mờ nền 0,204 ở nhóm đá, băng, nắp hũ và TNT. Các hộp gỗ và lon thì không khai báo giá trị này. Hai cột cuối: <code>_Surface = 1</code> là trong suốt, <code>_ZWrite = 0</code> là không ghi chiều sâu.</p>
<details><summary>Xem ${frag.length} material mảnh vỡ</summary>
<table><thead><tr><th>Material</th><th>Nhóm</th><th>Texture</th><th>_OPACITY</th><th>_Surface</th><th>_ZWrite</th></tr></thead><tbody>${fragRows}</tbody></table></details>

<h2 id="phao">Pháo và nền</h2>
<ul>
<li>Pháo gồm thân, đế, đạn và bệ cát, có rig xương và hai animation <code>CannonRigShoot</code>, <code>CannonRigIdle</code>.</li>
<li>Nền trong màn ghép từ nhiều lớp sprite (bầu trời, biển, cua, bãi cát) với vị trí, tỉ lệ, thứ tự vẽ riêng. Các màn nhiều chặng có <code>BGStage1</code> đến <code>BGStage3</code>.</li>
<li>Nền sprite không chịu ánh sáng, nên không bị ảnh hưởng bởi đèn hướng.</li>
</ul>
`;
  write('vat-lieu.html', layout({
    file: 'vat-lieu.html', title: 'Vật liệu',
    desc: 'Toàn bộ vật liệu của Smash Fest!: shader Toony Colors Pro, matcap, mask, ramp, màu bóng và mảnh vỡ.', body, toc: [['tong-quan', 'Ba shader được dùng'], ['cach-dung', 'Cách vật liệu được dựng'], ['vat-ly', 'Hằng số vật lý'], ['theo-nhom', 'Theo từng nhóm'], ...toc.map(([i, t]) => [i, '· ' + t]), ['co-keyword', 'Cờ keyword'], ['manh-vo', 'Mảnh vỡ'], ['phao', 'Pháo và nền']],
  }));
  fs.writeFileSync(path.join(OUT, '.mat-count'), `${mats.length}`);
}

// ---------- Phân tích thiết kế (trang có sẵn, vá nhẹ) ----------
{
  let t = read('SmashFest_Full/PhanTich.html');
  t = t.replace(/<p>Toàn bộ nằm trên máy ở[\s\S]*?<\/p>\s*<p>Art và âm thanh/, '<p>Art và âm thanh');
  t = t.replace('nên chỉ để tham khảo trên máy; trang phân tích này không chứa', 'nên trang này không chứa');
  t = t.replace(/Bài học cho Demolish/g, 'Bài học cho game cùng thể loại');
  const back = '<div style="padding:8px max(5vw,16px);font:700 14px Nunito,sans-serif;background:#fff3d6;color:#1b2633"><a href="index.html" style="color:#1683d8">← Về trang tổng quan Smash Fest! bóc tách</a></div>\n';
  t = t.replace(/<body[^>]*>/, (m) => m + '\n' + back);
  t = t.replace('<title>Phân tích Smash Fest</title>', '<title>Phân tích thiết kế · Smash Fest! bóc tách</title>');
  write('phan-tich.html', t);
}

// ---------- Tổng quan ----------
{
  const body = `
<div class="hero">
<h1>Smash Fest!, bóc tách từng lớp</h1>
<p>Game mobile bắn pháo hất khối rơi khỏi bàn (com.flow.cannonball, bản 547, Unity 2022.3 URP). Trang này gom lại những gì đọc được từ file cài đặt: luật chơi, vật lý, vật liệu, màu sắc và thiết kế 1000 màn.</p>
<div class="kf">
<div><b>1000</b>màn phân tích</div>
<div><b>${fs.readFileSync(path.join(OUT, '.mat-count'), 'utf8')}</b>material đọc được</div>
<div><b>−25</b>trọng lực</div>
<div><b>50 / 12</b>vòng giải vật lý</div>
<div><b>180 → 90</b>tốc độ bi</div>
</div>
</div>

<div class="cards">
<a class="card" href="gameplay.html"><h3>Cách chơi</h3><p>Vòng chơi, điều khiển, viên bi, từng loại khối và bảng khối lượng, bàn xoay và trượt, luật thắng thua.</p></a>
<a class="card" href="vat-ly.html"><h3>Vật lý và bắn</h3><p>Vì sao tháp xếp tự do vẫn đứng vững: solver, warm-up, collider nhỏ hơn ô lưới. Quy luật ngắm và va chạm của bi.</p></a>
<a class="card" href="vat-lieu.html"><h3>Vật liệu</h3><p>Shader Toony Colors Pro, ramp, matcap, mask, màu bóng. Bảng thông số từng material, có ô màu.</p></a>
<a class="card" href="mau-sac.html"><h3>Màu và đồ họa</h3><p>Color space, URP, đèn, ambient, camera, vì sao game không có hậu kỳ.</p></a>
<a class="card" href="tool.html"><h3>Tool xếp level</h3><p>Chọn vật liệu, xếp khối kiến trúc trên bàn xoay, đặt bot, kiểm tra độ vững, xuất JSON và code GridBuilder.</p></a>
<a class="card" href="phan-tich.html"><h3>Phân tích thiết kế</h3><p>Nhịp độ khó 10 màn, thống kê 1000 level, hình chính diện vẽ lại, meta và kiếm tiền.</p></a>
</div>

<h2 id="tom-tat">Tóm tắt trong 8 dòng</h2>
<ul>
<li>Không có điểm số. Thắng khi hết khối trên bàn, thua khi hết lượt bắn (18 đến 37 lượt).</li>
<li>Khối là vật rời, không keo, không mối nối, không đóng băng. Tháp vững nhờ cài đặt vật lý toàn cục và collider hẹp hơn ô lưới vài mm.</li>
<li>Trọng lực −25, bước 0,01 s, solver 50 vòng vị trí và 12 vòng vận tốc.</li>
<li>Hai giây đầu mỗi màn solver chạy kỹ hơn (tới 200/50) để các khối lún vài mm rồi yên.</li>
<li>Bi bay 180, ép về 90 ngay trước lần va đầu, rồi đẩy cả cụm khối chạm nhau với xung 3 chia khoảng cách.</li>
<li>Chỉ hũ mứt vỡ (va trên 18). Lon, hộp, đá, băng không vỡ, chỉ biến mất khi chạm đất.</li>
<li>Mọi khối rắn dùng cùng một shader toon: ramp cắt cứng, bóng nhuộm màu, matcap có mask.</li>
<li>Game không có hậu kỳ: Bloom, Vignette có khai báo nhưng weight bằng 0.</li>
</ul>

<h2 id="cach-doc">Cách đọc các trang</h2>
<p>Hai nhãn đánh dấu độ chắc chắn: <span class="tag r">đọc</span> là đọc thẳng từ lệnh máy hoặc dữ liệu, <span class="tag s">suy</span> là suy ra từ tên hàm và luồng gọi.</p>
<p>Cách làm: đọc <code>global-metadata</code> và <code>libil2cpp.so</code> để lấy tên lớp, hằng số và dịch ngược từng hàm; lấy material, prefab và scene từ file asset của Unity; đọc 1000 file màn gốc để thống kê.</p>
`;
  write('index.html', layout({
    file: 'index.html', title: 'Tổng quan',
    desc: 'Bóc tách game Smash Fest!: luật chơi, vật lý, vật liệu, màu sắc và thiết kế 1000 màn.', body, toc: [],
  }));
  fs.unlinkSync(path.join(OUT, '.mat-count'));
}

// ---------- Tool xếp level ----------
{
  const nav = '<nav class="top"><a class="brand" href="index.html">Smash Fest! bóc tách</a>' + PAGES.map(([f, t]) => '<a class="l" href="' + f + '"' + (f === 'tool.html' ? ' aria-current="page"' : '') + '>' + t + '</a>').join('') + '</nav>';
  const t = fs.readFileSync(path.join(__dirname, 'tool.template.html'), 'utf8').replace('{{NAV}}', nav).replace('{{SAMPLES}}', () => fs.readFileSync(path.join(__dirname, 'samples-b.json'), 'utf8'));
  write('tool.html', t);
}
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('done', fs.readdirSync(OUT));
