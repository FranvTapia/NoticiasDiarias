const $ = id => document.getElementById(id);
const larga = f => {
  const t = new Intl.DateTimeFormat('es-CL', {weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(new Date(f + 'T12:00:00Z'));
  return t[0].toUpperCase() + t.slice(1);
};
const leer = async (ruta, tipo) => {
  const r = await fetch(ruta, {cache: 'no-cache'});
  if (!r.ok) throw new Error(ruta + ' ' + r.status);
  return r[tipo]();
};
function enlazar(id, ed) {
  $(id).hidden = !ed;
  if (ed) $(id).href = '?e=' + ed.fecha;
}
// Índice lateral (solo visible en pantallas anchas). Al elegir algo, abre su sección.
function armarIndice(main) {
  const lista = document.createElement('ol');
  let n = 0;
  const enlace = (destino, texto, seccion) => {
    destino.id = 'n' + (++n);
    const a = document.createElement('a');
    a.href = '#' + destino.id;
    a.textContent = texto;
    if (seccion) a.className = 'seccion';
    a.onclick = () => { const d = destino.closest('details'); if (d) d.open = true; };
    return a;
  };
  main.querySelectorAll('details').forEach(d => {
    const li = document.createElement('li');
    li.append(enlace(d, d.querySelector('summary strong').textContent, true));
    d.querySelectorAll(d.querySelector('h4') ? 'h4' : 'h3').forEach(h => {
      if (h.textContent.trim() !== 'En breve') li.append(enlace(h, h.textContent));
    });
    lista.append(li);
  });
  const titulo = document.createElement('h2');
  titulo.textContent = 'En esta edición';
  $('indice').replaceChildren(titulo, lista);
}
async function iniciar() {
  const eds = (await leer('ediciones.json', 'json')).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const pedida = new URLSearchParams(location.search).get('e');
  const i = pedida ? eds.findIndex(e => e.fecha === pedida) : 0;
  if (i < 0 || !eds.length) throw new Error('Edición inexistente');
  const ed = eds[i];
  const md = await leer('ediciones/' + ed.fecha + '.md', 'text');
  const main = $('edicion');
  main.innerHTML = DOMPurify.sanitize(marked.parse(md));
  // La cabecera del sitio ya muestra el título y la fecha.
  const h1 = main.querySelector('h1');
  if (h1) {
    const p = h1.nextElementSibling;
    if (p && p.tagName === 'P') p.remove();
    h1.remove();
  }
  main.querySelectorAll('hr').forEach(n => n.remove());
  $('fecha').textContent = larga(ed.fecha);
  document.title = 'El diario de hoy, ' + larga(ed.fecha).toLowerCase();
  main.querySelectorAll('details').forEach(d => {
    if (d.querySelector('h4')) d.querySelectorAll('h3').forEach(h => h.classList.add('sub'));
  });
  main.querySelectorAll('summary').forEach(s => s.childNodes.forEach(n => {
    if (n.nodeType === 3) n.textContent = n.textContent.replace(/^\s*·\s*/, '');
  }));
  main.querySelectorAll('p').forEach(p => { if (/^Fuentes?:/.test(p.textContent.trim())) p.classList.add('fuentes'); });
  main.querySelectorAll('a').forEach(a => { a.rel = 'noopener'; });
  armarIndice(main);
  enlazar('siguiente', eds[i - 1]);
  enlazar('anterior', eds[i + 1]);
  const todo = $('todo');
  todo.onclick = () => {
    const abrir = todo.getAttribute('aria-pressed') !== 'true';
    main.querySelectorAll('details').forEach(d => { d.open = abrir; });
    todo.setAttribute('aria-pressed', abrir);
    todo.textContent = abrir ? 'Cerrar todo' : 'Abrir todo';
  };
  const otras = eds.filter(e => e !== ed);
  $('archivo').hidden = !otras.length;
  otras.forEach(e => {
    const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
    a.href = '?e=' + e.fecha; a.textContent = larga(e.fecha); s.textContent = e.titular;
    li.append(a, s); $('lista').append(li);
  });
}
iniciar().catch(err => {
  console.error(err);
  $('edicion').innerHTML = '<p>No se pudo cargar esta edición. <a href="./">Ir a la más reciente</a></p>';
});
