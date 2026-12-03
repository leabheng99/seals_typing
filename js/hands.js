/* ==========================================================
   Hand illustrations (SVG) — back of hands, as seen over a keyboard.
   Each finger is addressable via [data-finger="LP" | "LR" | ... | "RT"].
   ========================================================== */
const Hands = (() => {
  const MIRROR_W = 240;
  // Left-hand geometry (pinky → index, then thumb). Right hand is mirrored.
  const GEOM = [
    { f: 'P', x: 50,  y: 180, len: 78,  w: 25, rot: -16 },
    { f: 'R', x: 85,  y: 158, len: 100, w: 28, rot: -7 },
    { f: 'M', x: 121, y: 150, len: 112, w: 29, rot: 0 },
    { f: 'I', x: 157, y: 158, len: 98,  w: 28, rot: 8 },
    { f: 'T', x: 178, y: 238, len: 72,  w: 31, rot: 50 }
  ];

  const tipPos = g => {
    const r = (g.rot * Math.PI) / 180;
    return { x: g.x + Math.sin(r) * (g.len + 4), y: g.y - Math.cos(r) * (g.len + 4) };
  };

  function finger(g, id, side) {
    const r = g.w / 2, L = g.len;
    return `
      <g class="finger" data-finger="${id}" style="--fc:${FINGERS[id].color}" transform="translate(${g.x} ${g.y}) rotate(${g.rot})">
        <rect class="skin" fill="url(#skin-${side})" x="${-r}" y="${-L}" width="${g.w}" height="${L + 42}" rx="${r}" ry="${r}"/>
        <rect class="shade" x="${r * 0.2}" y="${-L + r}" width="${r * 0.6}" height="${L}" rx="${r * 0.3}"/>
        <path class="crease" d="M${-r * 0.6} ${-L * 0.42} q${r * 0.6} ${r * 0.3} ${r * 1.2} 0 M${-r * 0.5} ${-L * 0.72} q${r * 0.5} ${r * 0.25} ${r} 0"/>
        <rect class="nail" x="${-g.w * 0.31}" y="${-L + 4}" width="${g.w * 0.62}" height="${g.w * 0.84}" rx="${g.w * 0.28}"/>
        <rect class="nail-shine" x="${-g.w * 0.17}" y="${-L + 7}" width="${g.w * 0.13}" height="${g.w * 0.44}" rx="2"/>
      </g>`;
  }

  function render(side) {
    const id = f => side + f;
    const fingers = GEOM.filter(g => g.f !== 'T').map(g => finger(g, id(g.f), side)).join('');
    const thumb = finger(GEOM[4], id('T'), side);
    const knuckles = GEOM.slice(0, 4)
      .map(g => `<ellipse class="knuckle" cx="${g.x}" cy="${g.y + 4}" rx="9" ry="3.5"/>`).join('');
    const palm = `
      <path class="palm" fill="url(#skin-${side})" d="M34 188 C30 162 48 148 76 145 L170 145 C190 148 200 168 201 192 L205 238 C207 270 194 292 180 308 L68 308 C50 286 38 250 34 188 Z"/>
      <path class="tendon" d="M86 175 C90 220 96 250 100 290 M121 168 C121 215 121 250 121 292 M156 175 C150 220 146 250 142 290"/>
      ${knuckles}
      <rect class="cuff" x="60" y="298" width="128" height="34" rx="9"/>
      <rect class="cuff-band" x="60" y="298" width="128" height="7" rx="3"/>`;
    const mirror = side === 'R' ? ` transform="translate(${MIRROR_W} 0) scale(-1 1)"` : '';
    const tips = GEOM.map(g => {
      const p = tipPos(g);
      const x = side === 'R' ? MIRROR_W - p.x : p.x;
      const fid = id(g.f);
      return `<g class="tip" data-tip="${fid}" style="--fc:${FINGERS[fid].color}" transform="translate(${x.toFixed(1)} ${(p.y - 16).toFixed(1)})">
        <circle r="16"/><text text-anchor="middle" dy="6"></text></g>`;
    }).join('');

    return `
      <svg viewBox="-14 -30 268 364" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${side === 'L' ? 'Left' : 'Right'} hand">
        <defs>
          <linearGradient id="skin-${side}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fde3cd"/>
            <stop offset=".55" stop-color="#f4c19d"/>
            <stop offset="1" stop-color="#e3a47c"/>
          </linearGradient>
        </defs>
        <g${mirror}>${fingers}${palm}${thumb}</g>
        ${tips}
      </svg>`;
  }

  return { render };
})();
