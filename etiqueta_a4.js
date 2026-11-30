/* Etiquetas chicas para hoja A4 adhesiva: 10 por hoja (2 columnas x 5 filas, 105 x 59,4 mm).
   window.etiquetasA4Doc(d, cantidad) devuelve el HTML completo listo para imprimir.
   d = {nombre, peso, ingredientes, contiene, elab, vence, rne, porcion, filas:[[nombre, porción, %VD, cada 100 g, esSub]]} */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function simple(d) {
    return '<div class="et s"><div class="marca"><b>Poly</b> <i>Artesanal</i><span>PANADERÍA DE AUTOR</span></div>' +
      '<div class="snom">' + esc(d.nombre) + '</div>' +
      '<div class="sfe">Fecha: <b>' + esc(d.elab || '____/____/____') + '</b></div>' +
      '<div class="scons">' + esc(d.conservacion || 'Conservar en heladera 15 días · Freezer 2 meses') + '</div></div>';
  }
  function una(d) {
    if (d.simple) return simple(d);
    var filas = (d.filas || []).map(function (f) {
      return '<tr' + (f[4] ? ' class="sub"' : '') + '><td>' + esc(f[0]) + '</td><td>' + esc(f[1]) + '</td><td>' + esc(f[2]) + '</td></tr>';
    }).join('');
    return '<div class="et"><div class="izq">' +
      '<div class="marca"><b>Poly</b> <i>Artesanal</i><span>PANADERÍA DE AUTOR</span></div>' +
      '<div class="nom">' + esc(d.nombre) + '</div>' +
      '<div class="peso">Peso neto: <b>' + esc(d.peso) + '</b></div>' +
      '<div class="ing"><b>Ingredientes:</b> ' + esc(d.ingredientes) + '</div>' +
      (d.contiene ? '<div class="cont"><b>Contiene: ' + esc(d.contiene) + '</b></div>' : '') +
      '<div class="fechas"><span>Elab.: <b>' + esc(d.elab || '__/__/__') + '</b></span><span>Vence: <b>' + esc(d.vence || '__/__/__') + '</b></span></div>' +
      '<div class="pie">' + (d.rne ? esc(d.rne) + ' · ' : '') + 'Conservar en lugar fresco y seco. Galván 3512, Villa Urquiza, CABA · @polyartesanal</div>' +
      '</div><div class="der"><div class="nt">INFORMACIÓN NUTRICIONAL</div><div class="por">Porción ' + esc(d.porcion) + '</div>' +
      '<table><tr><th></th><th>Porción</th><th>%VD*</th></tr>' + filas + '</table>' +
      '<div class="vd">*% Valores Diarios con base a una dieta de 2.000 kcal u 8.400 kJ. Sus valores diarios pueden ser mayores o menores dependiendo de sus necesidades energéticas.</div></div></div>';
  }
  window.etiquetasA4Doc = function (d, cantidad) {
    var n = Math.max(1, +cantidad || 10), hojas = Math.ceil(n / 10), h = '';
    for (var s = 0; s < hojas; s++) {
      h += '<div class="hoja">';
      for (var i = 0; i < 10; i++) h += (s * 10 + i < n) ? una(d) : '<div class="et vacia"></div>';
      h += '</div>';
    }
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Etiquetas ' + esc(d.nombre) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Lato:wght@400;700&display=swap" rel="stylesheet">' +
      '<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Lato,Arial,sans-serif;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.hoja{width:210mm;height:297mm;display:grid;grid-template-columns:105mm 105mm;grid-template-rows:repeat(5,59.4mm);page-break-after:always;overflow:hidden}.hoja:last-child{page-break-after:auto}' +
      '.et{width:105mm;height:59.4mm;padding:3.2mm 3.6mm;display:grid;grid-template-columns:1fr 37mm;gap:2.4mm;overflow:hidden}' +
      '.izq{display:flex;flex-direction:column;gap:.9mm;min-width:0}' +
      '.marca{font-family:"Playfair Display",serif;color:#0C461F;font-size:9pt;line-height:1;border-bottom:.5mm solid #C9A84C;padding-bottom:.8mm}.marca i{color:#C9A84C}.marca span{font-family:Lato,sans-serif;font-size:4.6pt;letter-spacing:.5pt;margin-left:1.5mm;color:#0C461F}' +
      '.nom{font-family:"Playfair Display",serif;font-weight:700;font-size:9.5pt;line-height:1.05;color:#0C461F}' +
      '.peso{font-size:7pt}.ing{font-size:5.4pt;line-height:1.2}.cont{font-size:5.6pt}' +
      '.fechas{display:flex;gap:3mm;font-size:6.4pt;margin-top:auto}.pie{font-size:4.4pt;color:#555;line-height:1.15}' +
      '.der{border:.3mm solid #0C461F;padding:1mm;display:flex;flex-direction:column}.nt{background:#0C461F;color:#F5F0E9;font-weight:700;font-size:5.4pt;text-align:center;padding:.5mm}' +
      '.por{font-size:4.8pt;text-align:center;margin:.5mm 0}table{width:100%;border-collapse:collapse;font-size:4.7pt;line-height:1.15}' +
      'th{font-weight:700;text-align:right;border-bottom:.2mm solid #0C461F}th:first-child{text-align:left}td{padding:.15mm 0;border-bottom:.1mm solid #ddd}td+td{text-align:right;white-space:nowrap;padding-left:.8mm}tr.sub td:first-child{padding-left:1.5mm}' +
      '.vd{font-size:3.6pt;line-height:1.15;color:#444;margin-top:auto;padding-top:.5mm}' +
      '.et.s{display:flex;flex-direction:column;justify-content:space-between;padding:5mm 7mm;text-align:center}.et.s .marca{font-size:12pt;padding-bottom:1.5mm}.et.s .marca span{font-size:6pt}' +
      '.snom{font-family:"Playfair Display",serif;font-weight:700;font-size:17pt;line-height:1.1;color:#0C461F}.sfe{font-size:11pt}.scons{font-size:9pt;font-weight:700;color:#0C461F;border-top:.4mm solid #C9A84C;padding-top:1.5mm}' +
      '@media screen{body{background:#888}.hoja{background:#fff;margin:10px auto;box-shadow:0 2px 8px rgba(0,0,0,.3)}.et{outline:1px dashed #ccc}}' +
      '</style></head><body>' + h + '</body></html>';
  };
})();
