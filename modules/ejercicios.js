/* ============================================================
   EJERCICIOS.JS — Escuela de Pádel V16
   ============================================================ */

let editandoEjId = null;
let filtroCategoria = 'Todas';
let filtroNivel     = 'Todos';

// ── Precargar ejercicios ──────────────────────────────────────
function precargarSiVacio() {
  const db = loadDB();
  const existentes = new Set(db.ejercicios.map(e => e.nombre.toLowerCase()));
  const base = [
    // CALENTAMIENTO
    {nombre:'Carrera continua',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:[]},
    {nombre:'Movilidad articular',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:[]},
    {nombre:'Saltos laterales',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:[]},
    {nombre:'Globos suaves',categoria:'Calentamiento',tipo:'Globo',nivel:'Ninguno',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Volea suave parejas',categoria:'Calentamiento',tipo:'Volea',nivel:'Ninguno',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Saque + resto fácil',categoria:'Calentamiento',tipo:'Saque',nivel:'Principiante',duracion:'10 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Fondo de pista libre',categoria:'Calentamiento',tipo:'Técnica básica',nivel:'Ninguno',duracion:'10 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Escalera coordinación',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:['Escalera coordinación']},
    {nombre:'Aros coordinación',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:['Aros']},
    {nombre:'Piques cortos',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:['Conos']},
    {nombre:'Bandeja suave',categoria:'Calentamiento',tipo:'Remate',nivel:'Intermedio',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Smash suave',categoria:'Calentamiento',tipo:'Remate',nivel:'Intermedio',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Passing cruzado',categoria:'Calentamiento',tipo:'Ataque',nivel:'Intermedio',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Defensa paralela',categoria:'Calentamiento',tipo:'Defensa',nivel:'Principiante',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Bolea corta',categoria:'Calentamiento',tipo:'Volea',nivel:'Principiante',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Estiramiento dinámico',categoria:'Calentamiento',tipo:'Físico',nivel:'Ninguno',duracion:'5 min',jugadores:'4',material:[]},
    {nombre:'Peloteo libre',categoria:'Calentamiento',tipo:'Técnica básica',nivel:'Ninguno',duracion:'10 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Bajada al cristal',categoria:'Calentamiento',tipo:'Defensa',nivel:'Principiante',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Paralela fondo',categoria:'Calentamiento',tipo:'Ataque',nivel:'Principiante',duracion:'8 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Globo + smash',categoria:'Calentamiento',tipo:'Globo',nivel:'Intermedio',duracion:'10 min',jugadores:'4',material:['Pelotas']},
    // CARRITOS
    {nombre:'Carrito recto',categoria:'Carritos',tipo:'Técnica básica',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito cruzado',categoria:'Carritos',tipo:'Técnica básica',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito volea recto',categoria:'Carritos',tipo:'Volea',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito volea cruzada',categoria:'Carritos',tipo:'Volea',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito bandeja',categoria:'Carritos',tipo:'Remate',nivel:'Intermedio',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito smash',categoria:'Carritos',tipo:'Remate',nivel:'Intermedio',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito globo',categoria:'Carritos',tipo:'Globo',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito saque',categoria:'Carritos',tipo:'Saque',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito defensa cristal',categoria:'Carritos',tipo:'Defensa',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito resto',categoria:'Carritos',tipo:'Resto',nivel:'Principiante',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito ataque parejas',categoria:'Carritos',tipo:'Ataque',nivel:'Intermedio',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito defensa parejas',categoria:'Carritos',tipo:'Defensa',nivel:'Intermedio',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito táctica subida',categoria:'Carritos',tipo:'Táctica',nivel:'Intermedio',duracion:'15 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito combinado',categoria:'Carritos',tipo:'Técnica básica',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito fondo + volea',categoria:'Carritos',tipo:'Técnica básica',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito bandeja + víbora',categoria:'Carritos',tipo:'Remate',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito globo + smash',categoria:'Carritos',tipo:'Táctica',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito saque + subida',categoria:'Carritos',tipo:'Táctica',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito pressing',categoria:'Carritos',tipo:'Táctica',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    {nombre:'Carrito contrataque',categoria:'Carritos',tipo:'Ataque',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas','Canasta']},
    // SITUACIONES
    {nombre:'Situación 2x2 normal',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación ataque vs defensa',categoria:'Situaciones',tipo:'Táctica',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación desde el cristal',categoria:'Situaciones',tipo:'Defensa',nivel:'Principiante',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación globo + remate',categoria:'Situaciones',tipo:'Táctica',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación subida a red',categoria:'Situaciones',tipo:'Táctica',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_sube_red-1.html'},
    {nombre:'Situación saque resto',categoria:'Situaciones',tipo:'Saque',nivel:'Principiante',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación resto cruzado',categoria:'Situaciones',tipo:'Resto',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación smash + globo',categoria:'Situaciones',tipo:'Remate',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación presión red',categoria:'Situaciones',tipo:'Ataque',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación defensa pasillo',categoria:'Situaciones',tipo:'Defensa',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación 3 Fallos',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_3fallos.html'},
    {nombre:'21 A',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_21A.html'},
    {nombre:'21 B',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_21B.html'},
    {nombre:'21 C',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_21C.html'},
    {nombre:'El Olímpico',categoria:'Situaciones',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas'],animUrl:'../animations/animacion_olimpico.html'},
    {nombre:'Situación víbora',categoria:'Situaciones',tipo:'Remate',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación contrapared',categoria:'Situaciones',tipo:'Defensa',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación bajada pared fondo',categoria:'Situaciones',tipo:'Defensa',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación ataque pared lateral',categoria:'Situaciones',tipo:'Ataque',nivel:'Avanzado',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Situación lob defensivo',categoria:'Situaciones',tipo:'Globo',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    // PARTIDITOS
    {nombre:'Partidito libre',categoria:'Partiditos',tipo:'Táctica',nivel:'Ninguno',duracion:'30 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito doble fila',categoria:'Partiditos',tipo:'Táctica',nivel:'Ninguno',duracion:'25 min',jugadores:'8',material:['Pelotas']},
    {nombre:'Partidito sets cortos',categoria:'Partiditos',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito solo volea',categoria:'Partiditos',tipo:'Volea',nivel:'Intermedio',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito con condición',categoria:'Partiditos',tipo:'Táctica',nivel:'Intermedio',duracion:'25 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito competitivo',categoria:'Partiditos',tipo:'Táctica',nivel:'Avanzado',duracion:'30 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito por puntos',categoria:'Partiditos',tipo:'Táctica',nivel:'Ninguno',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito subida a red obligatoria',categoria:'Partiditos',tipo:'Táctica',nivel:'Intermedio',duracion:'25 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito globo solo',categoria:'Partiditos',tipo:'Globo',nivel:'Principiante',duracion:'20 min',jugadores:'4',material:['Pelotas']},
    {nombre:'Partidito americano rápido',categoria:'Partiditos',tipo:'Táctica',nivel:'Ninguno',duracion:'30 min',jugadores:'8',material:['Pelotas']},
  ];

  let cambiado = false;
  base.forEach(e => {
    if (!existentes.has(e.nombre.toLowerCase())) {
      db.ejercicios.push({
        id:          generarId('ej'),
        nombre:      e.nombre,
        descripcion: e.descripcion || '',
        categoria:   e.categoria,
        tipo:        e.tipo,
        nivel:       e.nivel,
        duracion:    e.duracion,
        jugadores:   e.jugadores,
        material:    e.material || [],
        videoUrl:    e.videoUrl || '',
        animUrl:     e.animUrl  || '',
        noUsar:      false,
        ultimoUso:   null,
        creadoEn:    new Date().toISOString()
      });
      existentes.add(e.nombre.toLowerCase());
      cambiado = true;
    }
  });
  if (cambiado) saveDB(db);
}

// ── Render filtros ────────────────────────────────────────────
const CAT_PNG = {
  'Calentamiento': '../icons/nav/cat_calentamiento.png',
  'Carritos':      '../icons/nav/cat_carritos.png',
  'Situaciones':   '../icons/nav/cat_situaciones.png',
  'Partiditos':    '../icons/nav/cat_partiditos.png',
};
const CAT_BG = {
  'Calentamiento': '#fff3e0',
  'Carritos':      'var(--azul-suave)',
  'Situaciones':   '#f3eeff',
  'Partiditos':    'var(--verde-suave)',
};

function renderFiltros() {
  const cats  = ['Todas', 'Calentamiento', 'Carritos', 'Situaciones', 'Partiditos'];
  const niv   = ['Todos', 'Ninguno', 'Principiante', 'Intermedio', 'Avanzado'];
  const fcEl  = document.getElementById('filtrosCat');
  const fnEl  = document.getElementById('filtrosNivel');
  if (!fcEl || !fnEl) return;

  fcEl.innerHTML = cats.map(c => {
    const active = c === filtroCategoria;
    const img = CAT_PNG[c] ? `<img src="${CAT_PNG[c]}" alt="${c}" style="width:20px;height:20px;object-fit:contain;${active?'filter:brightness(0) invert(1);':''}">` : '⭐';
    return `<button class="filter-chip${active?' active':''}" onclick="setFiltroCategoria('${c}')">${img} ${c}</button>`;
  }).join('');

  fnEl.innerHTML = niv.map(n => `
    <button class="filter-chip${n===filtroNivel?' active':''}" onclick="setFiltroNivel('${n}')">${n}</button>
  `).join('');
}

function setFiltroCategoria(c) { filtroCategoria = c; renderFiltros(); renderLista(); }
function setFiltroNivel(n)     { filtroNivel = n;     renderFiltros(); renderLista(); }

// ── Render lista ──────────────────────────────────────────────
function renderLista() {
  const db     = loadDB();
  const filtro = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const lista  = document.getElementById('listaEjercicios');

  let ejs = [...db.ejercicios];
  if (filtroCategoria !== 'Todas') ejs = ejs.filter(e => e.categoria === filtroCategoria);
  if (filtroNivel !== 'Todos')     ejs = ejs.filter(e => e.nivel === filtroNivel);
  if (filtro) {
    const palabras = filtro.split(/\s+/).filter(Boolean);
    ejs = ejs.filter(e => {
      const txt = `${e.nombre} ${e.descripcion||''} ${e.tipo||''}`.toLowerCase();
      return palabras.every(p => txt.includes(p));
    });
  }

  // Ordenar: no-usar al final, luego por último uso desc, luego alfabético
  ejs.sort((a,b) => {
    if (a.noUsar !== b.noUsar) return a.noUsar ? 1 : -1;
    if (a.ultimoUso && b.ultimoUso) return new Date(b.ultimoUso) - new Date(a.ultimoUso);
    if (a.ultimoUso) return -1;
    if (b.ultimoUso) return 1;
    return a.nombre.localeCompare(b.nombre, 'es');
  });

  document.getElementById('sectionCount').textContent = `${db.ejercicios.length} ejercicios`;

  if (db.ejercicios.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">⚡</div>
      <p>Sin ejercicios. Pulsa <strong>＋</strong> para añadir.</p></div>`; return;
  }
  if (ejs.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div>
      <p>Sin resultados para los filtros actuales.</p></div>`; return;
  }

  lista.innerHTML = ejs.map(e => {
    const catPng = CAT_PNG[e.categoria];
    const catBg  = CAT_BG[e.categoria] || 'var(--gris-5)';
    const icoHtml = catPng
      ? `<img src="${catPng}" alt="${escHtml(e.categoria)}" style="width:28px;height:28px;object-fit:contain;">`
      : '⚡';
    const diasAgo = e.ultimoUso
      ? Math.floor((Date.now()-new Date(e.ultimoUso))/86400000)
      : null;
    const cuandoStr = diasAgo === null ? 'Sin usar' :
      diasAgo === 0 ? 'hoy' : diasAgo === 1 ? 'ayer' : `hace ${diasAgo}d`;

    const matStr = e.material && e.material.length ? e.material.join(', ') : '—';

    return `<div class="item-card${e.noUsar?' opacity-low':''}" data-id="${e.id}" style="${e.noUsar?'opacity:.5':''}">
      <div class="card-compact" onclick="toggleCard('${e.id}')">
        <div style="width:42px;height:42px;border-radius:10px;background:${catBg};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${icoHtml}</div>
        <div class="card-info">
          <div class="card-name">${escHtml(e.nombre)}${e.noUsar?' <span style="font-size:.65rem;background:var(--rojo-light);color:var(--rojo);padding:1px 6px;border-radius:8px;">🚫 oculto</span>':''}</div>
          <div class="card-meta">
            ${e.tipo ? `<span>${escHtml(e.tipo)}</span> ·` : ''}
            <span class="badge badge-${(e.nivel||'ninguno').toLowerCase()}">${e.nivel||'Ninguno'}</span>
            ${e.duracion ? `· ${escHtml(e.duracion)}` : ''}
          </div>
        </div>
        <span class="chevron">▾</span>
      </div>
      <div class="card-expanded">
        ${e.descripcion ? `<p style="font-size:.85rem;color:var(--gris-2);padding:12px 0 4px;line-height:1.5;">${escHtml(e.descripcion)}</p>` : ''}
        <div class="card-fields">
          <div class="field-item"><div class="field-label">📂 Categoría</div><div class="field-value">${escHtml(e.categoria)}</div></div>
          <div class="field-item"><div class="field-label">🎯 Tipo</div><div class="field-value">${escHtml(e.tipo||'—')}</div></div>
          <div class="field-item"><div class="field-label">👥 Jugadores</div><div class="field-value">${escHtml(e.jugadores||'—')}</div></div>
          <div class="field-item"><div class="field-label">⏱ Duración</div><div class="field-value">${escHtml(e.duracion||'—')}</div></div>
          <div class="field-item"><div class="field-label">📦 Material</div><div class="field-value">${escHtml(matStr)}</div></div>
          <div class="field-item"><div class="field-label">🕒 Último uso</div><div class="field-value">${cuandoStr}</div></div>
        </div>
        <div class="card-actions" style="flex-wrap:wrap;">
          ${e.animUrl ? `<a href="${escHtml(e.animUrl)}" target="_blank" class="btn btn-verde btn-sm">🏃 Animación</a>` : ''}
          ${e.videoUrl ? `<a href="${escHtml(e.videoUrl)}" target="_blank" class="btn btn-secondary btn-sm">▶️ Video</a>` : ''}
          <button class="btn btn-secondary btn-sm" onclick="abrirModal('${e.id}')">✏️ Editar</button>
          <button class="btn btn-secondary btn-sm" onclick="toggleNoUsar('${e.id}')">${e.noUsar?'✅ Volver a usar':'🚫 No usar'}</button>
          <button class="btn btn-danger-ghost btn-sm" onclick="pedirEliminar('${e.id}')">🗑️</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function toggleCard(id) {
  const card = document.querySelector(`.item-card[data-id="${id}"]`);
  if (!card) return;
  document.querySelectorAll('.item-card.expanded').forEach(c => { if (c !== card) c.classList.remove('expanded'); });
  card.classList.toggle('expanded');
}

function toggleNoUsar(id) {
  const db = loadDB();
  const ej = db.ejercicios.find(e => e.id === id);
  if (!ej) return;
  ej.noUsar = !ej.noUsar;
  saveDB(db);
  showToast(ej.noUsar ? '🚫 Marcado como "no usar"' : '✅ Ejercicio reactivado');
  renderLista();
}

function pedirEliminar(id) {
  const db = loadDB();
  const ej = db.ejercicios.find(e => e.id === id);
  if (!ej) return;
  confirmar(`⚠️ Eliminar "${ej.nombre}"`, 'Esta acción no se puede deshacer.', () => {
    const db2 = loadDB();
    db2.ejercicios = db2.ejercicios.filter(e => e.id !== id);
    saveDB(db2);
    showToast(`🗑️ "${ej.nombre}" eliminado`);
    renderLista();
  });
}

// ── Modal ─────────────────────────────────────────────────────
const MATERIALES = ['Pelotas','Canasta','Conos','Aros','Picas','Red','Escalera coordinación','Palas','Globo','Conos de colores'];

function abrirModal(ejId = null) {
  editandoEjId = ejId;
  const db = loadDB();

  if (ejId) {
    const ej = db.ejercicios.find(e => e.id === ejId);
    if (!ej) return;
    document.getElementById('ejModalTitle').textContent = 'Editar Ejercicio';
    document.getElementById('ejBtnGuardar').textContent = 'Guardar cambios';
    document.getElementById('ejNombre').value      = ej.nombre;
    document.getElementById('ejCategoria').value   = ej.categoria;
    document.getElementById('ejTipo').value        = ej.tipo || '';
    document.getElementById('ejNivel').value       = ej.nivel || 'Ninguno';
    document.getElementById('ejDuracion').value    = ej.duracion || '';
    document.getElementById('ejJugadores').value   = ej.jugadores || '';
    document.getElementById('ejVideoUrl').value    = ej.videoUrl || '';
    document.getElementById('ejAnimUrl').value     = ej.animUrl  || '';
    document.getElementById('ejDescripcion').value = ej.descripcion || '';
    renderMaterialCheckboxes(ej.material || []);
  } else {
    document.getElementById('ejModalTitle').textContent = 'Nuevo Ejercicio';
    document.getElementById('ejBtnGuardar').textContent = 'Guardar ejercicio';
    document.getElementById('ejNombre').value      = '';
    document.getElementById('ejCategoria').value   = 'Calentamiento';
    document.getElementById('ejTipo').value        = '';
    document.getElementById('ejNivel').value       = 'Ninguno';
    document.getElementById('ejDuracion').value    = '';
    document.getElementById('ejJugadores').value   = '4';
    document.getElementById('ejVideoUrl').value    = '';
    document.getElementById('ejAnimUrl').value     = '';
    document.getElementById('ejDescripcion').value = '';
    renderMaterialCheckboxes([]);
  }
  document.getElementById('ejModalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('ejNombre').focus(), 300);
}

function renderMaterialCheckboxes(seleccionado = []) {
  const el = document.getElementById('ejMaterial');
  el.innerHTML = MATERIALES.map(m => `
    <label style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border:1.5px solid var(--gris-4);border-radius:8px;font-size:.8rem;cursor:pointer;background:${seleccionado.includes(m)?'var(--azul)':'var(--blanco)'};color:${seleccionado.includes(m)?'var(--blanco)':'var(--gris-2)'}">
      <input type="checkbox" name="material" value="${m}" ${seleccionado.includes(m)?'checked':''} style="display:none" onchange="actualizarMaterial()">
      ${m}
    </label>`).join('');
}

function actualizarMaterial() {
  document.querySelectorAll('#ejMaterial label').forEach(lbl => {
    const cb = lbl.querySelector('input');
    lbl.style.background = cb.checked ? 'var(--azul)' : 'var(--blanco)';
    lbl.style.color      = cb.checked ? 'var(--blanco)' : 'var(--gris-2)';
  });
}

function getMaterialSeleccionado() {
  return [...document.querySelectorAll('#ejMaterial input[name=material]:checked')].map(cb => cb.value);
}

function cerrarEjModal() {
  document.getElementById('ejModalOverlay').classList.remove('open');
  editandoEjId = null;
}

function cerrarEjModalOverlay(e) {
  if (e.target === document.getElementById('ejModalOverlay')) cerrarEjModal();
}

function guardarEjercicio() {
  const nombre    = document.getElementById('ejNombre').value.trim();
  const categoria = document.getElementById('ejCategoria').value;
  const tipo      = document.getElementById('ejTipo').value;
  const nivel     = document.getElementById('ejNivel').value;
  const duracion  = document.getElementById('ejDuracion').value.trim();
  const jugadores = document.getElementById('ejJugadores').value.trim();
  const videoUrl  = document.getElementById('ejVideoUrl').value.trim();
  const animUrl   = document.getElementById('ejAnimUrl').value.trim();
  const descripcion = document.getElementById('ejDescripcion').value.trim();
  const material  = getMaterialSeleccionado();

  if (!nombre) { showToast('⚠️ El nombre es obligatorio','toast-error'); return; }

  const db = loadDB();
  if (editandoEjId) {
    const ej = db.ejercicios.find(e => e.id === editandoEjId);
    if (!ej) return;
    Object.assign(ej, {nombre, categoria, tipo, nivel, duracion, jugadores, videoUrl, animUrl, descripcion, material});
    saveDB(db);
    showToast(`✅ "${nombre}" actualizado`);
  } else {
    db.ejercicios.push({
      id: generarId('ej'), nombre, categoria, tipo, nivel, duracion, jugadores,
      videoUrl, animUrl, descripcion, material,
      noUsar: false, ultimoUso: null, creadoEn: new Date().toISOString()
    });
    saveDB(db);
    showToast(`✅ "${nombre}" añadido`);
  }
  cerrarEjModal();
  renderLista();
}

// ── Init ──────────────────────────────────────────────────────
precargarSiVacio();
renderFiltros();
renderLista();
