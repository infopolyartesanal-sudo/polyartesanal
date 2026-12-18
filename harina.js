/* Panadería: elegir con qué harina se hace cada tanda (4 ceros, 3 ceros o mitad y mitad).
   - Harina.html(producto): desplegable (vacío si el producto no lleva harina 0000/000)
   - Harina.ingredientes(receta): renglones de la receta con la harina elegida
   - Harina.enviar(producto): lo que se manda a registrar_produccion */
(function () {
  var INFO = null, SEL = {}, pedido = 0;
  var NOM = { mitad: 'Mitad 4 ceros y mitad 3 ceros', '0000': 'Solo harina 4 ceros (0000)', '000': 'Solo harina 3 ceros (000)' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clave(n) {
    n = String(n || '').trim();
    try { var id = RECIPE_TO_PROD[n], c = id && PROD_CATALOG.find(function (x) { return x.id === id; }); if (c) n = c.nombre; } catch (e) {}
    return n.toLowerCase().trim();
  }
  function prod(n) { return (INFO && INFO.productos && INFO.productos[clave(n)]) || null; }
  function hay(k) { return INFO && INFO.stock ? +INFO.stock[k] || 0 : 0; }
  function inicial(n) {
    var p = prod(n); if (!p) return null;
    var m = p.modo, a = hay('h4'), b = hay('h3');
    if (m !== '000' && a <= 0 && b > 0) return '000';
    if (m !== '0000' && b <= 0 && a > 0) return '0000';
    return m;
  }
  function modo(n) { return prod(n) ? (SEL[clave(n)] || inicial(n)) : null; }
  function kg(x) { return (Math.round(x * 10) / 10).toLocaleString('es-AR') + ' kg'; }
  function aviso(n) {
    var m = modo(n), f = [];
    if (m !== '000' && hay('h4') <= 0) f.push('4 ceros');
    if (m !== '0000' && hay('h3') <= 0) f.push('3 ceros');
    return f.length ? '<span style="color:#b71c1c;font-weight:700">⚠️ No figura stock de harina ' + f.join(' ni ') + '.</span> ' : '';
  }
  function pie(n) { return aviso(n) + 'En depósito: 4 ceros ' + kg(hay('h4')) + ' · 3 ceros ' + kg(hay('h3')); }
  function html(n) {
    if (!prod(n)) return '';
    var m = modo(n);
    return '<div class="harinaBox" style="margin:0 0 14px;font-family:system-ui,sans-serif"><label style="display:block;font-size:12px;font-weight:700;color:#555;margin-bottom:6px">🌾 ¿Con qué harina?</label>' +
      '<select data-harina="' + esc(n) + '" style="width:100%;box-sizing:border-box;padding:12px;font-size:16px;font-weight:700;border:2px solid #534AB7;border-radius:10px;background:#fff;color:#1a1a1a">' +
      ['mitad', '0000', '000'].map(function (k) { return '<option value="' + k + '"' + (k === m ? ' selected' : '') + '>' + NOM[k] + '</option>'; }).join('') + '</select>' +
      '<div data-harina-pie style="font-size:11px;color:#777;margin-top:4px">' + pie(n) + '</div></div>';
  }
  // "2000g harina trigo 000" · "[Esponja] 420g Harina 0000 fidepan…" (no toca integral, centeno, "para empaste con harina", etc.)
  var RE = /^(\[[^\]]+\]\s*)?(\d+(?:[.,]\d+)?)\s*(kg|grs?|gms?|g)\b\.?\s*(?:de\s+)?harina\b(?!.*(integral|almendra|centeno|algarroba|avena|coco|garbanzo|leudante)).*?(?:^|[^0])(0{3,4})(?!0)(.*)$/i;
  function cant(g) { return g >= 1000 ? (Math.round(g / 10) / 100).toLocaleString('es-AR', { useGrouping: false }) + 'kg' : (Math.round(g * 10) / 10).toLocaleString('es-AR', { useGrouping: false }) + 'g'; }
  function ingredientes(r) {
    var L = (r && r.ingredients) || [], p = r && prod(r.name); if (!p) return L;
    var m = modo(r.name);
    if (!SEL[clave(r.name)] && !p.habitual && m === p.modo) return L;   // sin cambios: como está escrita
    var gr = {}, pos = [];
    L.forEach(function (t, i) {
      var x = typeof t === 'string' && t.match(RE); if (!x) return;
      var g = parseFloat(x[2].replace(',', '.')) * (/^k/i.test(x[3]) ? 1000 : 1);
      var uso = (x[6].match(/\bpara\b.*$/i) || [''])[0], k = (x[1] || '') + '|' + uso;
      if (!gr[k]) { gr[k] = { et: x[1] || '', uso: uso, g: 0, i: i }; }
      gr[k].g += g; pos[i] = k;
    });
    var out = [];
    L.forEach(function (t, i) {
      if (!pos[i]) { out.push(t); return; }
      var G = gr[pos[i]]; if (G.i !== i) return;
      (m === 'mitad' ? [['0000', 0.5], ['000', 0.5]] : [[m, 1]]).forEach(function (h) { out.push(G.et + cant(G.g * h[1]) + ' harina ' + h[0] + (G.uso ? ' ' + G.uso : '')); });
    });
    return out;
  }
  function cargar() {
    if (Date.now() - pedido < 5000) return Promise.resolve(INFO);
    pedido = Date.now();
    return sbFetch('POST', 'rpc/panaderia_harinas', {}).then(function (r) { if (r && r.productos) INFO = r; return INFO; }).catch(function () { return INFO; });
  }
  document.addEventListener('change', function (e) {
    var s = e.target; if (!s || !s.getAttribute || s.getAttribute('data-harina') == null) return;
    var n = s.getAttribute('data-harina'); SEL[clave(n)] = s.value;
    var b = s.parentNode.querySelector('[data-harina-pie]'); if (b) b.innerHTML = pie(n);
    if (typeof window.refrescarHarinaDetalle === 'function') window.refrescarHarinaDetalle(n);
  });
  window.Harina = {
    cargar: cargar, html: html, modo: modo, ingredientes: ingredientes, clave: clave,
    enviar: function (n) { return modo(n); },
    listo: function (n) { delete SEL[clave(n)]; pedido = 0; cargar(); }   // después de registrar vuelve a lo habitual y relee el stock
  };
  var n = 0; (function esperar() { if (window.POLY_USUARIO || n++ > 60) cargar(); else setTimeout(esperar, 1000); })();
  setInterval(function () { if (!document.hidden) cargar(); }, 300000);
})();
