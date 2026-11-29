/* Buscador por nombre para cualquier lista de productos.
   - agregarBuscador('id-del-contenedor', '.selector-de-cada-item', 'Buscar producto…')
     Pone un cuadro de búsqueda arriba del contenedor y oculta los items que no coinciden.
     Sigue funcionando aunque la lista se vuelva a dibujar.
   - buscadorSelect('id-del-select', 'Buscar producto…')
     Pone un cuadro arriba de un desplegable (<select>) y deja solo las opciones que coinciden.
   Busca sin tildes y por palabras sueltas ("medi mant" encuentra "Medialunas de manteca"). */
(function () {
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function coincide(texto, q) { var t = norm(texto), w = norm(q).split(' ').filter(Boolean); return w.every(function (x) { return t.indexOf(x) >= 0; }); }
  function crearInput(id, ph) {
    var inp = document.createElement('input');
    inp.id = id; inp.type = 'search'; inp.placeholder = '🔎 ' + (ph || 'Buscar producto…'); inp.autocomplete = 'off';
    inp.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;font-size:15px;border:1px solid #ccc;border-radius:10px;margin:0 0 10px;background:#fff;color:#222';
    return inp;
  }

  window.agregarBuscador = function (contId, itemSel, ph) {
    var cont = document.getElementById(contId); if (!cont || document.getElementById(contId + '-busq')) return;
    var inp = crearInput(contId + '-busq', ph);
    var caja = document.createElement('div'); caja.style.cssText = 'padding:10px 12px 0;position:sticky;top:0;z-index:5;background:inherit';
    caja.appendChild(inp);
    cont.parentNode.insertBefore(caja, cont);
    var aviso = null;
    function aplicar() {
      var q = inp.value, items = cont.querySelectorAll(itemSel), vis = 0;
      for (var i = 0; i < items.length; i++) { var ok = !q || coincide(items[i].textContent, q); items[i].style.display = ok ? '' : 'none'; if (ok) vis++; }
      if (!aviso || !cont.contains(aviso)) { aviso = document.createElement('div'); aviso.style.cssText = 'padding:14px;color:#888;text-align:center;font-size:14px'; }
      if (q && !vis) { aviso.textContent = 'No encontré "' + q + '"'; if (!cont.contains(aviso)) cont.insertBefore(aviso, cont.firstChild); }
      else if (cont.contains(aviso)) aviso.remove();
    }
    inp.addEventListener('input', aplicar);
    var pend = false;
    new MutationObserver(function () { if (pend || !inp.value) return; pend = true; setTimeout(function () { pend = false; aplicar(); }, 0); })
      .observe(cont, { childList: true, subtree: true });
  };

  window.buscadorSelect = function (selId, ph) {
    var sel = document.getElementById(selId); if (!sel || document.getElementById(selId + '-busq')) return;
    var inp = crearInput(selId + '-busq', ph); inp.style.margin = '0 0 6px';
    sel.parentNode.insertBefore(inp, sel);
    if (getComputedStyle(sel.parentNode).display === 'flex') { inp.style.flexBasis = '100%'; sel.parentNode.style.flexWrap = 'wrap'; }
    var todas = [], propio = false;
    function guardar() { todas = Array.prototype.map.call(sel.options, function (o) { return o.cloneNode(true); }); }
    function aplicar() {
      var q = inp.value, val = sel.value; propio = true;
      sel.innerHTML = '';
      todas.forEach(function (o) { if (!q || !o.value || coincide(o.textContent, q)) sel.appendChild(o.cloneNode(true)); });
      var reales = Array.prototype.filter.call(sel.options, function (o) { return o.value; });
      if (q && reales.length === 1) sel.value = reales[0].value; else if (Array.prototype.some.call(sel.options, function (o) { return o.value === val; })) sel.value = val;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      setTimeout(function () { propio = false; }, 0);
    }
    guardar();
    inp.addEventListener('input', aplicar);
    new MutationObserver(function () { if (propio) return; guardar(); if (inp.value) aplicar(); }).observe(sel, { childList: true });
  };
})();
