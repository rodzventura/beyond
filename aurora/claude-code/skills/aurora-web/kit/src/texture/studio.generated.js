/* eslint-disable */
// @ts-nocheck
// GERADO por scripts/sync-ascii-kernel.mjs a partir do aurora. ASCII Studio
// (index.html sha256:58859b85261f). Não editar — mude o Studio e rode `npm run textura:sync`.

const TAU = 6.283185307179586;

/* ====================== KERNEL (serializado no snippet) ================ */

function mulberry32(a){
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise4(rand){
  const perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--){
    const j = (rand() * (i + 1)) | 0;
    const t = perm[i]; perm[i] = perm[j]; perm[j] = t;
  }
  const p = new Uint16Array(512);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];

  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + t * (b - a);
  function grad4(h, x, y, z, w){
    h &= 31;
    let a = y, b = z, c = w;
    switch (h >> 3){
      case 1: a = w; b = x; c = y; break;
      case 2: a = z; b = w; c = x; break;
      case 3: a = y; b = z; c = w; break;
    }
    return ((h & 4) === 0 ? -a : a) + ((h & 2) === 0 ? -b : b) + ((h & 1) === 0 ? -c : c);
  }
  return function(x, y, z, w){
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255, W = Math.floor(w) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z); w -= Math.floor(w);
    const u = fade(x), v = fade(y), t = fade(z), s = fade(w);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z;
    const B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    const AAA = p[AA] + W, AAB = p[AA + 1] + W, ABA = p[AB] + W, ABB = p[AB + 1] + W;
    const BAA = p[BA] + W, BAB = p[BA + 1] + W, BBA = p[BB] + W, BBB = p[BB + 1] + W;
    return lerp(
      lerp(
        lerp(lerp(grad4(p[AAA], x, y, z, w),         grad4(p[BAA], x-1, y, z, w), u),
             lerp(grad4(p[ABA], x, y-1, z, w),       grad4(p[BBA], x-1, y-1, z, w), u), v),
        lerp(lerp(grad4(p[AAB], x, y, z-1, w),       grad4(p[BAB], x-1, y, z-1, w), u),
             lerp(grad4(p[ABB], x, y-1, z-1, w),     grad4(p[BBB], x-1, y-1, z-1, w), u), v), t),
      lerp(
        lerp(lerp(grad4(p[AAA+1], x, y, z, w-1),     grad4(p[BAA+1], x-1, y, z, w-1), u),
             lerp(grad4(p[ABA+1], x, y-1, z, w-1),   grad4(p[BBA+1], x-1, y-1, z, w-1), u), v),
        lerp(lerp(grad4(p[AAB+1], x, y, z-1, w-1),   grad4(p[BAB+1], x-1, y, z-1, w-1), u),
             lerp(grad4(p[ABB+1], x, y-1, z-1, w-1), grad4(p[BBB+1], x-1, y-1, z-1, w-1), u), v), t),
      s);
  };
}

function fbm(n4, x, y, z, w, oct, gain){
  let sum = 0, amp = 1, norm = 0, f = 1;
  for (let i = 0; i < oct; i++){
    sum += amp * n4(x * f, y * f, z * f, w * f);
    norm += amp; amp *= gain; f *= 2;
  }
  return norm > 0 ? sum / norm : 0;
}

function curve(v, c){
  if (v < 0) v = 0; else if (v > 1) v = 1;
  if (c === 0) return v;
  if (c > 0){
    const k = 1 + c * 6;
    return 1 / (1 + Math.exp(-k * (v - 0.5)));
  }
  const k = 1 + (-c) * 3;
  return 0.5 + (v - 0.5) / k;
}

function bayerMatrix(n){
  if (n <= 1) return [[0]];
  const s = bayerMatrix(n >> 1), h = n >> 1;
  const m = [];
  for (let y = 0; y < n; y++) m.push(new Array(n).fill(0));
  for (let y = 0; y < h; y++) for (let x = 0; x < h; x++){
    const v = s[y][x] * 4;
    m[y][x] = v; m[y][x + h] = v + 2; m[y + h][x] = v + 3; m[y + h][x + h] = v + 1;
  }
  return m;
}

function phaseCurve(t, mode, amt){
  // precisa valer curve(0)=0 e curve(1)=1, senao o loop deixa de fechar
  if (mode === 'suave')  return t - (amt / 6.283185307179586) * Math.sin(6.283185307179586 * t);
  if (mode === 'pulso')  return t + (amt / 6.283185307179586) * Math.sin(6.283185307179586 * t);
  return t;
}

function equalize(val, n, amount){
  // o fbm normaliza pela soma das amplitudes e devolve uma faixa estreita
  // (~0.24..0.76): so os niveis do meio da rampa sao usados. Aqui a
  // distribuicao e achatada por CDF de 256 bins — O(n), sem ordenar.
  if (amount <= 0.001 || n < 2) return;
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < n; i++){ const v = val[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
  const span = mx - mn;
  if (span < 1e-6) return;
  const B = 256, hist = new Uint32Array(B), cdf = new Float32Array(B);
  const sc = (B - 1) / span;
  for (let i = 0; i < n; i++) hist[((val[i] - mn) * sc) | 0]++;
  let acc = 0;
  for (let b = 0; b < B; b++){ acc += hist[b]; cdf[b] = acc / n; }
  for (let i = 0; i < n; i++){
    const v = val[i];
    const eq = cdf[((v - mn) * sc) | 0];
    val[i] = v + (eq - v) * amount;
  }
}

function ditherPass(val, cols, rows, levels, mode){
  if (mode === 'none' || levels < 2) return;
  const step = 1 / (levels - 1);
  if (mode === 'fs'){
    for (let y = 0; y < rows; y++){
      for (let x = 0; x < cols; x++){
        const i = y * cols + x;
        const old = val[i];
        const nv = Math.round(old / step) * step;
        val[i] = nv;
        const err = old - nv;
        if (x + 1 < cols)                val[i + 1]           += err * 0.4375;
        if (y + 1 < rows){
          if (x > 0)                     val[i + cols - 1]    += err * 0.1875;
                                         val[i + cols]        += err * 0.3125;
          if (x + 1 < cols)              val[i + cols + 1]    += err * 0.0625;
        }
      }
    }
    return;
  }
  const n = mode === 'bayer2' ? 2 : mode === 'bayer4' ? 4 : 8;
  const m = bayerMatrix(n), den = n * n;
  for (let y = 0; y < rows; y++){
    for (let x = 0; x < cols; x++){
      const i = y * cols + x;
      val[i] += ((m[y % n][x % n] + 0.5) / den - 0.5) * step;
    }
  }
}

function quantize(val, idx, col, cols, rows, levels, invert, colorMode, accentAt, raw){
  // raw (opcional): o campo antes do dither. Em escala de 1 bit toda marca
  // fica no topo, entao a cor tem de sair do valor original, nao do nivel
  const n = cols * rows, last = levels - 1;
  for (let i = 0; i < n; i++){
    let v = val[i];
    if (v < 0) v = 0; else if (v > 1) v = 1;
    if (invert) v = 1 - v;
    let k = Math.round(v * last);
    if (k < 0) k = 0; else if (k > last) k = last;
    idx[i] = k;
    let q = k / last;
    if (raw){ q = raw[i]; if (q < 0) q = 0; else if (q > 1) q = 1; if (invert) q = 1 - q; }
    if (colorMode === 'mono')      col[i] = 0;
    else if (colorMode === 'duo')  col[i] = q < 0.5 ? 1 : 0;
    else                            col[i] = q >= accentAt ? 2 : (q < 0.34 ? 1 : 0);
  }
}

// Mascara de respiro: abre espaco para texto sem cortar reto. Devolve 0..1
// (1 = textura inteira). M = {forma, tam, suave, irreg}; n4 da a borda irregular.
function respiro(u, v, ar, M, n4){
  if (!M || M.forma === 'nenhuma') return 1;
  const sv = Math.max(0.005, M.suave), j = M.irreg * 0.18 * n4(u * 6 * ar, v * 6, 0.37, 0.71);
  const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  if (M.forma === 'centro' || M.forma === 'bordas'){
    const e = Math.hypot((u - 0.5) / (0.5 * M.tam), (v - 0.5) / (0.5 * M.tam)) + j * 2;
    const fora = ss(1 - sv * 2, 1 + sv * 2, e);
    return M.forma === 'centro' ? fora : 1 - fora;
  }
  const x = M.forma === 'esquerda' ? u : M.forma === 'direita' ? 1 - u : 1 - v;
  return 1 - ss(M.tam - sv, M.tam + sv, x + j);
}

/* ====================== GERADORES ====================== */
/* Cada make(P, seed, A) devolve FieldFn: (u, v, t, ar) -> 0..1
   u,v normalizados na composição · t fase 0..1 · ar = largura/altura  */

const GENS = [
{
  id:'campo.ruido', fam:'campo', label:'Ruído fractal',
  controls:[
    {k:'scale', l:'Escala',    t:'range', min:0.5, max:14,  step:0.1, d:3.4},
    {k:'oct',   l:'Oitavas',   t:'range', min:1,   max:6,   step:1,   d:4},
    {k:'gain',  l:'Ganho',     t:'range', min:0.2, max:0.8, step:0.01,d:0.5},
    {k:'warp',  l:'Distorção', t:'range', min:0,   max:2.5, step:0.05,d:0.45},
    {k:'cont',  l:'Contraste', t:'range', min:-1,  max:1,   step:0.02,d:0.25}
  ],
  make(P, seed){
    const n4 = makeNoise4(mulberry32(seed));
    return function(u, v, t, ar){
      const cz = P.loopR * Math.cos(TAU * t), cw = P.loopR * Math.sin(TAU * t);
      let x = u * P.scale * ar, y = v * P.scale;
      if (P.warp > 0){
        const wx = fbm(n4, x + 11.3, y + 7.7, cz, cw, 2, 0.5);
        const wy = fbm(n4, x - 5.1, y + 3.3, cz, cw, 2, 0.5);
        x += wx * P.warp; y += wy * P.warp;
      }
      return curve(fbm(n4, x, y, cz, cw, P.oct, P.gain) * 0.85 + 0.5, P.cont);
    };
  }
},
{
  id:'campo.fluxo', fam:'campo', label:'Campo de fluxo',
  controls:[
    {k:'scale', l:'Escala',    t:'range', min:0.5, max:10, step:0.1, d:2.6},
    {k:'steps', l:'Passos',    t:'range', min:2,   max:18, step:1,   d:9},
    {k:'len',   l:'Avanço',    t:'range', min:0.005,max:0.09,step:0.002,d:0.028},
    {k:'cont',  l:'Contraste', t:'range', min:-1,  max:1,  step:0.02,d:0.35}
  ],
  make(P, seed){
    const n4 = makeNoise4(mulberry32(seed));
    return function(u, v, t, ar){
      const cz = P.loopR * Math.cos(TAU * t), cw = P.loopR * Math.sin(TAU * t);
      let x = u, y = v, acc = 0;
      for (let i = 0; i < P.steps; i++){
        const ang = n4(x * P.scale * ar, y * P.scale, cz, cw) * TAU * 2;
        x += Math.cos(ang) * P.len;
        y += Math.sin(ang) * P.len;
        acc += n4(x * P.scale * ar * 1.7, y * P.scale * 1.7, cz, cw);
      }
      return curve(acc / P.steps * 1.1 + 0.5, P.cont);
    };
  }
},
{
  id:'campo.dissolucao', fam:'campo', label:'Dissolução',
  controls:[
    {k:'ang',  l:'Ângulo',     t:'range', min:0,   max:360,step:1,   d:90},
    {k:'soft', l:'Suavidade',  t:'range', min:0.02,max:1,  step:0.01,d:0.5},
    {k:'grain',l:'Grão',       t:'range', min:0.5, max:24, step:0.5, d:9},
    {k:'mix',  l:'Ruído',      t:'range', min:0,   max:1,  step:0.02,d:0.6}
  ],
  make(P, seed){
    const n4 = makeNoise4(mulberry32(seed));
    return function(u, v, t, ar){
      const a = P.ang * Math.PI / 180;
      const g = (u - 0.5) * Math.cos(a) + (v - 0.5) * Math.sin(a) + 0.5;
      const cz = P.loopR * Math.cos(TAU * t), cw = P.loopR * Math.sin(TAU * t);
      const n = n4(u * P.grain * ar, v * P.grain, cz, cw) * 0.5 + 0.5;
      const e = (g - 0.5) / Math.max(P.soft, 0.02) + 0.5;
      return Math.max(0, Math.min(1, e * (1 - P.mix) + (e * 0.5 + n * 0.5) * P.mix));
    };
  }
},

{
  id:'jornada.sonar', fam:'jornada', fase:'discovery', label:'Sonar', varia:0,
  look:{rampCustom:' ×', dither:'bayer4', marca:'escala', charPx:16},
  controls:[
    {k:'forma',  l:'Forma',        t:'select', opts:[['circulo','Círculo'],['quadrado','Quadrado'],['losango','Losango']], d:'quadrado'},
    {k:'freq',   l:'Anéis',        t:'range', min:1,   max:16,  step:0.5,  d:5},
    {k:'larg',   l:'Espessura',    t:'range', min:0.05,max:0.9, step:0.01, d:0.42},
    {k:'suave',  l:'Suavidade',    t:'range', min:0,   max:0.5, step:0.01, d:0.18},
    {k:'aten',   l:'Alcance',      t:'range', min:0,   max:1,   step:0.01, d:0.35},
    {k:'voltas', l:'Ondas/volta',  t:'range', min:1,   max:4,   step:1,    d:1},
    {k:'cx',     l:'Origem X',     t:'range', min:0,   max:1,   step:0.01, d:0.5},
    {k:'cy',     l:'Origem Y',     t:'range', min:0,   max:1,   step:0.01, d:0.5},
    {k:'rot',    l:'Rotação',      t:'range', min:0,   max:90,  step:1,    d:0}
  ],
  make(P){
    const a = P.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const ss = (e0, e1, x) => { const k = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-6, e1 - e0))); return k * k * (3 - 2 * k); };
    return function(u, v, t, ar){
      const dx = (u - P.cx) * ar, dy = v - P.cy;
      const x = dx * ca + dy * sa, y = -dx * sa + dy * ca;
      const d = P.forma === 'quadrado' ? Math.max(Math.abs(x), Math.abs(y))
              : P.forma === 'losango' ? (Math.abs(x) + Math.abs(y)) * 0.7071
              : Math.hypot(x, y);
      // anel viajando para fora; a faixa clara ocupa `larg` do periodo
      const ph = d * P.freq - t * P.voltas;
      const c = 0.5 + 0.5 * Math.cos(TAU * ph);
      const band = ss(1 - P.larg - P.suave, 1 - P.larg + P.suave, c);
      const fade = 1 - P.aten * Math.min(1, d / 0.9);
      // o nucleo pulsa no topo da escala: e o unico pico (o sinal)
      const nucleo = Math.exp(-Math.pow(d * P.freq / 0.18, 2)) * (0.5 + 0.5 * Math.cos(TAU * t * P.voltas));
      return Math.max(0, Math.min(1, Math.max(band * fade * 0.86, nucleo)));
    };
  }
},
{
  id:'jornada.fusao', fam:'jornada', fase:'build', label:'Fusão', varia:0,
  look:{rampCustom:' •', dither:'none', marca:'tamanho', htMax:2.4, charPx:12},
  controls:[
    {k:'bolhas', l:'Partes',       t:'range', min:2,   max:7,   step:1,    d:4},
    {k:'raio',   l:'Tamanho',      t:'range', min:0.05,max:0.4, step:0.005,d:0.1},
    {k:'dist',   l:'Afastamento',  t:'range', min:0,   max:0.8, step:0.01, d:0.32},
    {k:'halo',   l:'Halo',         t:'range', min:0.05,max:1.5, step:0.01, d:0.6},
    {k:'giro',   l:'Giro/volta',   t:'range', min:0,   max:2,   step:1,    d:0},
    {k:'cx',     l:'Origem X',     t:'range', min:0,   max:1,   step:0.01, d:0.5},
    {k:'cy',     l:'Origem Y',     t:'range', min:0,   max:1,   step:0.01, d:0.5},
    {k:'rot',    l:'Rotação',      t:'range', min:0,   max:360, step:1,    d:0}
  ],
  make(P, seed){
    const r = mulberry32(seed ^ 0x2F6B), B = [];
    for (let i = 0; i < 7; i++) B.push({ang: r() * TAU, ex: 0.75 + r() * 0.5, rr: 0.7 + r() * 0.6, ph: r()});
    const n = Math.max(2, Math.round(P.bolhas));
    const ss = (e0, e1, x) => { const k = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-6, e1 - e0))); return k * k * (3 - 2 * k); };
    return function(u, v, t, ar){
      // as partes se afastam e voltam a se juntar a cada volta: juntas em t=0
      const abre = 0.5 - 0.5 * Math.cos(TAU * t);
      const base = P.rot * Math.PI / 180 + TAU * t * P.giro;
      let F = 0, f1 = 0, f2 = 0;
      for (let i = 0; i < n; i++){
        const b = B[i];
        const ang = base + (i / n) * TAU + b.ang * 0.25;
        const R = P.dist * b.ex * (0.15 + 0.85 * abre);
        const bx = P.cx + Math.cos(ang) * R / ar, by = P.cy + Math.sin(ang) * R;
        const d2 = Math.pow((u - bx) * ar, 2) + Math.pow(v - by, 2);
        const fi = Math.pow(P.raio * b.rr, 2) / Math.max(1e-6, d2);
        F += fi;
        if (fi > f1){ f2 = f1; f1 = fi; } else if (fi > f2) f2 = fi;
      }
      // F = 1 e a borda; o halo e o degrade de fora. O pico (sinal) fica onde duas
      // partes se sobrepoem, e so em ~1 de 6 celulas: ponto de juncao, nao mancha
      const corpo = ss(1 - P.halo, 1, F) * 0.84;
      let hs = Math.imul(Math.floor(u * 997), 374761393) ^ Math.imul(Math.floor(v * 991), 668265263) ^ seed;
      hs = Math.imul(hs ^ (hs >>> 13), 1274126177);
      const raro = ((hs ^ (hs >>> 16)) >>> 0) / 4294967296 < 0.16 ? 1 : 0;
      const juncao = ss(0.9, 1.4, f2) * raro * 0.16;
      return Math.max(0, Math.min(1, corpo + juncao));
    };
  }
},
{
  id:'jornada.vortice', fam:'jornada', fase:'scale', label:'Vórtice', varia:0,
  look:{rampCustom:' #', dither:'bayer8', marca:'escala'},
  controls:[
    {k:'bracos', l:'Braços',       t:'range', min:1,   max:10,  step:1,    d:4},
    {k:'torcao', l:'Torção',       t:'range', min:0.2, max:2.5, step:0.05, d:1.1},
    {k:'densid', l:'Voltas da espiral', t:'range', min:0.05, max:1, step:0.01, d:0.32},
    {k:'abert',  l:'Abertura',     t:'range', min:0,   max:0.8, step:0.01, d:0.32},
    {k:'sentido',l:'Sentido',      t:'select', opts:[['1','Horário'],['-1','Anti-horário']], d:'1'},
    {k:'voltas', l:'Giros/volta',  t:'range', min:1,   max:4,   step:1,    d:1},
    {k:'cx',     l:'Origem X',     t:'range', min:0,   max:1,   step:0.01, d:0.5},
    {k:'cy',     l:'Origem Y',     t:'range', min:0,   max:1,   step:0.01, d:0.5}
  ],
  make(P){
    const ss = (e0, e1, x) => { const k = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-6, e1 - e0))); return k * k * (3 - 2 * k); };
    return function(u, v, t, ar){
      const x = (u - P.cx) * ar, y = v - P.cy;
      const l = Math.max(1e-6, Math.hypot(x, y));
      const s = +P.sentido || 1;
      const ang = s * Math.atan2(y, x) * Math.round(P.bracos) / TAU + t * P.voltas;
      // espiral: cada braço e um degrade de serra; o centro fica vazio (abertura)
      const off = P.densid / Math.pow(l, P.torcao) + ang;
      const f = off - Math.floor(off);
      const meio = ss(P.abert * 0.5, P.abert * 0.5 + 0.35, l);
      // teto abaixo do limiar do sinal: a aresta do braco e continua e viraria faixa laranja
      return Math.max(0, Math.min(1, f * meio * 0.86));
    };
  }
},
{
  id:'imagem.ascii', fam:'imagem', label:'Imagem → ASCII',
  controls:[
    {k:'bri',  l:'Brilho',    t:'range', min:-0.6,max:0.6, step:0.02,d:0},
    {k:'cont', l:'Contraste', t:'range', min:-1,  max:1,   step:0.02,d:0.15},
    {k:'gam',  l:'Gama',      t:'range', min:0.3, max:2.6, step:0.05,d:1},
    {k:'edge', l:'Bordas',    t:'range', min:0,   max:1,   step:0.02,d:0},
    {k:'fit',  l:'Ajuste',    t:'select', opts:[['cover','Preencher'],['contain','Conter']], d:'cover'}
  ],
  make(P, seed, A){
    const lum = A && A.lum, cols = A ? A.cols : 1, rows = A ? A.rows : 1;
    return function(u, v){
      if (!lum) return 0;
      let x = Math.floor(u * cols); if (x < 0) x = 0; else if (x >= cols) x = cols - 1;
      let y = Math.floor(v * rows); if (y < 0) y = 0; else if (y >= rows) y = rows - 1;
      const i = y * cols + x;
      let g = lum[i];
      if (P.edge > 0){
        const xr = x + 1 < cols ? lum[i + 1] : g;
        const yd = y + 1 < rows ? lum[i + cols] : g;
        g = g * (1 - P.edge) + Math.min(1, Math.abs(g - xr) * 4 + Math.abs(g - yd) * 4) * P.edge;
      }
      g = Math.pow(Math.max(0, Math.min(1, g + P.bri)), P.gam);
      return curve(g, P.cont);
    };
  }
},

{
  id:'tipo.mascara', fam:'tipo', label:'Tipografia',
  controls:[
    {k:'word',  l:'Palavra',  t:'text',   d:'aurora.'},
    {k:'wmark', l:'Wordmark oficial', t:'toggle', d:false, hint:'Usa o SVG versionado da marca como máscara. Não redesenha nem recolore.'},
    {k:'weight',l:'Peso',     t:'range',  min:100, max:800, step:100, d:600},
    {k:'track', l:'Tracking', t:'range',  min:-0.08,max:0.5, step:0.005, d:0},
    {k:'fill',  l:'Ocupação', t:'range',  min:0.3, max:1,   step:0.01, d:0.86},
    {k:'inner', l:'Textura interna', t:'gen', d:'campo.ruido'},
    {k:'where', l:'Aplicar em', t:'select', opts:[['dentro','Dentro'],['fora','Fora'],['ambos','Ambos']], d:'dentro'},
    {k:'floor', l:'Piso',     t:'range',  min:0, max:1, step:0.02, d:0}
  ],
  make(P, seed, A){
    const mask = A && A.mask, cols = A ? A.cols : 1, rows = A ? A.rows : 1;
    const innerFn = A && A.innerFn;
    return function(u, v, t, ar){
      let m = 0;
      if (mask){
        let x = Math.floor(u * cols); if (x < 0) x = 0; else if (x >= cols) x = cols - 1;
        let y = Math.floor(v * rows); if (y < 0) y = 0; else if (y >= rows) y = rows - 1;
        m = mask[y * cols + x];
      }
      if (P.where === 'fora') m = 1 - m;
      else if (P.where === 'ambos') m = 1;
      const tex = innerFn ? innerFn(u, v, t, ar) : 1;
      return Math.max(0, Math.min(1, m * tex + (1 - m) * P.floor));
    };
  }
}
];

function genById(id){ return GENS.find(g => g.id === id) || GENS[0]; }

export { mulberry32, makeNoise4, fbm, curve, phaseCurve, equalize, bayerMatrix, ditherPass, quantize, GENS, genById };
