/* ============================================================
   CLASES.JS — Escuela de Pádel V16
   Wizard 4 pasos: datos → asistencia → sugerencia → bloques
   ============================================================ */

let editandoClaseId = null;
let pasoActual      = 1;
let claseTemp       = {};
let cantidades      = { Calentamiento:1, Carritos:3, Situaciones:2, Partiditos:1 };
let modoInteligente = true;
let bloquesTemp     = [];
let tabActiva       = 'lista';

const ESTRUCTURA_NIVEL = {
  'Principiante': { Calentamiento:1, Carritos:4, Situaciones:1, Partiditos:1 },
  'Intermedio':   { Calentamiento:1, Carritos:3, Situaciones:2, Partiditos:1 },
  'Avanzado':     { Calentamiento:1, Carritos:2, Situaciones:3, Partiditos:1 },
  'Mixto':        { Calentamiento:1, Carritos:3, Situaciones:1, Partiditos:1 },
  'Ninguno':      { Calentamiento:1, Carritos:3, Situaciones:2, Partiditos:1 },
};

// ── Tabs ──────────────────────────────────────────────────────
function cambiarTab(tab) {
  tabActiva = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('tabLista').style.display    = tab === 'lista'    ? 'block' : 'none';
  document.getElementById('tabHistorial').style.display = tab === 'historial' ? 'block' : 'none';
  if (tab === 'historial') renderHistorial();
  else renderLista();
}

// ── Render lista ──────────────────────────────────────────────
function renderLista() {
  const db      = loadDB();
  const lista   = document.getElementById('listaClases');
  const fGrupo  = document.getElementById('filtroGrupo').value;
  const fEstado = document.getElementById('filtroEstado').value;

  // Poblar filtro grupos
  const selG = document.getElementById('filtroGrupo');
  const valG = selG.value;
  selG.innerHTML = '<option value="">Todos los grupos</option>' +
    [...db.grupos].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
      .map(g=>`<option value="${g.id}"${g.id===valG?'selected':''}>${escHtml(g.nombre)}</option>`).join('');

  let clases = [...db.clases].sort((a,b) => b.fecha.localeCompare(a.fecha));
  if (fGrupo)  clases = clases.filter(c => c.grupoId === fGrupo);
  if (fEstado) clases = clases.filter(c => c.estado  === fEstado);

  document.getElementById('sectionCount').textContent = `${db.clases.length} clase${db.clases.length!==1?'s':''}`;

  if (db.clases.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">📅</div>
      <p>Sin clases aún. Pulsa <strong>＋</strong> para crear la primera.</p></div>`; return;
  }
  if (clases.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div>
      <p>Sin clases con los filtros aplicados.</p></div>`; return;
  }

  const BADGE = {
    Programada:'badge-programada', Realizada:'badge-realizada',
    Anulada:'badge-anulada', Festivo:'badge-festivo', Suspendida:'badge-anulada'
  };

  lista.innerHTML = clases.map(c => {
    const grupo    = getGrupoPorId(db, c.grupoId);
    const fechaStr = new Date(c.fecha+'T12:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    const nAsist   = (c.asistentes||[]).length;
    const nBloques = (c.bloques||[]).length;
    const badge    = BADGE[c.estado] || 'badge-programada';

    return `<div class="item-card" data-id="${c.id}">
      <div class="card-compact" onclick="toggleCard('${c.id}')">
        <div class="avatar" style="background:var(--azul-suave);font-size:1.2rem;">📅</div>
        <div class="card-info">
          <div class="card-name">${grupo ? escHtml(grupo.nombre) : 'Grupo eliminado'}</div>
          <div class="card-meta">${fechaStr}${c.hora?' · '+c.hora:''}</div>
        </div>
        <span class="badge badge-estado ${badge}">${c.estado}</span>
        <span class="chevron">▾</span>
      </div>
      <div class="card-expanded">
        <div class="card-fields">
          <div class="field-item"><div class="field-label">Fecha</div><div class="field-value">${fechaStr}</div></div>
          <div class="field-item"><div class="field-label">Hora</div><div class="field-value">${c.hora||'—'}</div></div>
          <div class="field-item"><div class="field-label">Duración</div><div class="field-value">${c.duracion||'—'}</div></div>
          <div class="field-item"><div class="field-label">Estado</div><div class="field-value"><span class="badge ${badge}">${c.estado}</span></div></div>
          ${c.estado==='Realizada'?`
          <div class="field-item"><div class="field-label">Asistentes</div><div class="field-value">${nAsist} alumno${nAsist!==1?'s':''}</div></div>
          <div class="field-item"><div class="field-label">Ejercicios</div><div class="field-value">${nBloques} bloque${nBloques!==1?'s':''}</div></div>`:''}
          ${c.observaciones?`<div class="field-item" style="grid-column:1/-1"><div class="field-label">Notas</div><div class="field-value">${escHtml(c.observaciones)}</div></div>`:''}
        </div>
        ${c.bloques&&c.bloques.length?`
        <div style="background:var(--fondo);border-radius:var(--radio-sm);padding:10px;margin:6px 0;border:1px solid var(--gris-5);">
          <div style="font-size:.7rem;font-weight:700;text-transform:uppercase;color:var(--gris-3);margin-bottom:6px;">Bloques de clase</div>
          ${c.bloques.map(b=>`<div style="display:flex;gap:8px;font-size:.82rem;padding:3px 0;border-bottom:1px solid var(--gris-5);">
            <span style="width:80px;flex-shrink:0;color:var(--gris-3)">${b.categoria}</span>
            <span style="flex:1">${escHtml(b.nombre)}</span>
            <span style="color:var(--gris-3)">${b.duracion||''}</span>
          </div>`).join('')}
        </div>` : ''}
        <div class="card-actions">
          <button class="btn btn-secondary btn-sm" onclick="abrirWizard('${c.id}')">✏️ Editar</button>
          <button class="btn btn-danger-ghost btn-sm" onclick="pedirEliminar('${c.id}')">🗑️ Eliminar</button>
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

// ── Historial ─────────────────────────────────────────────────
function renderHistorial() {
  const db    = loadDB();
  const lista = document.getElementById('tabHistorial');
  const meses = {};
  db.clases.filter(c => c.estado !== 'Programada').forEach(c => {
    const m = c.fecha.slice(0,7);
    if (!meses[m]) meses[m] = [];
    meses[m].push(c);
  });
  const keys = Object.keys(meses).sort((a,b)=>b.localeCompare(a));
  if (!keys.length) { lista.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><p>Sin historial aún.</p></div>'; return; }

  lista.innerHTML = keys.map(m => {
    const cls   = meses[m];
    const realizadas = cls.filter(c=>c.estado==='Realizada').length;
    const [y,mon] = m.split('-');
    const label = new Date(parseInt(y),parseInt(mon)-1,1).toLocaleDateString('es-ES',{month:'long',year:'numeric'});
    return `<div style="margin-bottom:16px;">
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:.95rem;color:var(--negro);margin-bottom:8px;padding:0 2px;">${label} <span style="font-size:.75rem;font-weight:600;color:var(--gris-3)">· ${realizadas} realizadas</span></div>
      <div class="block-card">
        ${cls.sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(c=>{
          const grupo = getGrupoPorId(db,c.grupoId);
          const fecha = new Date(c.fecha+'T12:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
          const BADGE = {Programada:'badge-programada',Realizada:'badge-realizada',Anulada:'badge-anulada',Festivo:'badge-festivo',Suspendida:'badge-anulada'};
          return `<div class="item-row">
            <div class="item-icon ic-clase">📅</div>
            <div class="item-body">
              <div class="item-name">${grupo?escHtml(grupo.nombre):'Grupo eliminado'}</div>
              <div class="item-sub">${fecha}${c.hora?' · '+c.hora:''}</div>
            </div>
            <span class="item-badge ${BADGE[c.estado]||''}">${c.estado}</span>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('');
}

// ── Wizard ────────────────────────────────────────────────────
function abrirWizard(claseId = null) {
  editandoClaseId = claseId;
  bloquesTemp     = [];
  pasoActual      = 1;

  const db = loadDB();
  const hoy = new Date().toISOString().slice(0,10);

  if (claseId) {
    const c = db.clases.find(cl => cl.id === claseId);
    if (!c) return;
    claseTemp = { ...c, asistentes: [...(c.asistentes||[])], bloques: (c.bloques||[]).map(b=>({...b})) };
    bloquesTemp = claseTemp.bloques;
  } else {
    claseTemp = { fecha: hoy, hora:'', grupoId:'', duracion:'60 min', estado:'Programada', observaciones:'', asistentes:[], bloques:[] };
  }

  poblarSelectGrupos();
  mostrarPaso(1);
  document.getElementById('wizardOverlay').classList.add('open');
}

function poblarSelectGrupos() {
  const db  = loadDB();
  const sel = document.getElementById('wGrupo');
  sel.innerHTML = '<option value="">Selecciona un grupo…</option>' +
    [...db.grupos].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
      .map(g=>`<option value="${g.id}"${g.id===claseTemp.grupoId?' selected':''}>${escHtml(g.nombre)}</option>`).join('');
}

function cerrarWizard() {
  document.getElementById('wizardOverlay').classList.remove('open');
  editandoClaseId = null;
}

function mostrarPaso(n) {
  pasoActual = n;
  for(let i=1;i<=4;i++) {
    const p = document.getElementById(`paso${i}`);
    if (p) p.style.display = i===n ? 'block' : 'none';
  }
  document.getElementById('wPasoLabel').textContent = `Paso ${n} de 4`;
  if (n===1) rellenarPaso1();
  if (n===2) rellenarPaso2();
  if (n===3) rellenarPaso3();
  if (n===4) rellenarPaso4();
}

function rellenarPaso1() {
  document.getElementById('wFecha').value       = claseTemp.fecha || '';
  document.getElementById('wHora').value        = claseTemp.hora  || '';
  document.getElementById('wGrupo').value       = claseTemp.grupoId || '';
  document.getElementById('wDuracion').value    = claseTemp.duracion || '60 min';
  document.getElementById('wEstado').value      = claseTemp.estado || 'Programada';
  document.getElementById('wObservaciones').value = claseTemp.observaciones || '';
}

function siguientePaso1() {
  const fecha     = document.getElementById('wFecha').value;
  const grupoId   = document.getElementById('wGrupo').value;
  const hora      = document.getElementById('wHora').value;
  const duracion  = document.getElementById('wDuracion').value.trim() || '60 min';
  const estado    = document.getElementById('wEstado').value;
  const observaciones = document.getElementById('wObservaciones').value.trim();

  if (!fecha)   { showToast('⚠️ La fecha es obligatoria','toast-error'); return; }
  if (!grupoId) { showToast('⚠️ Selecciona un grupo','toast-error');     return; }

  claseTemp = { ...claseTemp, fecha, hora, grupoId, duracion, estado, observaciones };

  if (estado !== 'Realizada') {
    guardarClase();
  } else {
    mostrarPaso(2);
  }
}

function rellenarPaso2() {
  const db      = loadDB();
  const alumnos = getAlumnosPorGrupo(db, claseTemp.grupoId);
  const el      = document.getElementById('listaAsistencia');

  if (!alumnos.length) {
    el.innerHTML = '<p style="color:var(--gris-3);font-size:.85rem">Este grupo no tiene alumnos.</p>'; return;
  }
  el.innerHTML = alumnos.map(a => {
    const checked = (claseTemp.asistentes||[]).includes(a.id) ? 'checked' : '';
    const { iniciales, color } = avatarIniciales(a.nombre);
    const av = a.avatar
      ? `<img src="${escHtml(a.avatar)}" style="width:32px;height:32px;border-radius:8px;object-fit:cover;">`
      : `<span class="avatar" style="background:${color};width:32px;height:32px;font-size:.7rem;">${iniciales}</span>`;
    return `<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--gris-5);cursor:pointer;">
      <input type="checkbox" value="${a.id}" ${checked} style="width:18px;height:18px;accent-color:var(--azul);">
      ${av}
      <span style="flex:1;font-weight:500">${escHtml(a.nombre)}</span>
      <span class="badge badge-${(a.nivel||'ninguno').toLowerCase()}">${a.nivel||'Ninguno'}</span>
    </label>`;
  }).join('');
}

function seleccionarTodos() {
  document.querySelectorAll('#listaAsistencia input[type=checkbox]').forEach(cb => cb.checked = true);
}
function seleccionarNinguno() {
  document.querySelectorAll('#listaAsistencia input[type=checkbox]').forEach(cb => cb.checked = false);
}

function siguientePaso2() {
  claseTemp.asistentes = [...document.querySelectorAll('#listaAsistencia input:checked')].map(cb => cb.value);
  mostrarPaso(3);
}

function rellenarPaso3() {
  const db    = loadDB();
  const grupo = getGrupoPorId(db, claseTemp.grupoId);
  const nivel = grupo ? grupo.nivel : 'Ninguno';
  if (modoInteligente && ESTRUCTURA_NIVEL[nivel]) {
    cantidades = { ...ESTRUCTURA_NIVEL[nivel] };
  }
  renderPaso3();
}

function renderPaso3() {
  const cats = ['Calentamiento','Carritos','Situaciones','Partiditos'];
  document.getElementById('p3Modo').innerHTML = `
    <div style="display:flex;gap:8px;margin-bottom:12px;">
      <button class="btn btn-sm ${modoInteligente?'btn-primary':'btn-secondary'}" onclick="setModo(true)">🧠 Inteligente</button>
      <button class="btn btn-sm ${!modoInteligente?'btn-primary':'btn-secondary'}" onclick="setModo(false)">✋ Manual</button>
    </div>`;
  document.getElementById('p3Cantidades').innerHTML = cats.map(cat => `
    <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--gris-5);">
      <span style="flex:1;font-weight:600">${cat}</span>
      <button class="btn btn-secondary btn-sm" onclick="ajustarCant('${cat}',-1)">−</button>
      <span style="width:28px;text-align:center;font-weight:700">${cantidades[cat]||0}</span>
      <button class="btn btn-secondary btn-sm" onclick="ajustarCant('${cat}',1)">+</button>
    </div>`).join('');
}

function setModo(inteligente) {
  modoInteligente = inteligente;
  if (inteligente) {
    const db    = loadDB();
    const grupo = getGrupoPorId(db, claseTemp.grupoId);
    const nivel = grupo ? grupo.nivel : 'Ninguno';
    if (ESTRUCTURA_NIVEL[nivel]) cantidades = { ...ESTRUCTURA_NIVEL[nivel] };
  }
  renderPaso3();
}

function ajustarCant(cat, delta) {
  cantidades[cat] = Math.max(0, (cantidades[cat]||0) + delta);
  renderPaso3();
}

function siguientePaso3() {
  const db   = loadDB();
  bloquesTemp = generarBloques(db);
  mostrarPaso(4);
}

function generarBloques(db) {
  const cats  = ['Calentamiento','Carritos','Situaciones','Partiditos'];
  const bloques = [];
  cats.forEach(cat => {
    const n = cantidades[cat] || 0;
    if (!n) return;
    const candidatos = db.ejercicios
      .filter(e => e.categoria === cat && !e.noUsar)
      .sort((a,b) => {
        if (!a.ultimoUso && !b.ultimoUso) return 0;
        if (!a.ultimoUso) return -1;
        if (!b.ultimoUso) return 1;
        return new Date(a.ultimoUso) - new Date(b.ultimoUso);
      });
    // Mezclar el tercio inferior
    const tercio = Math.ceil(candidatos.length / 3);
    const pool   = candidatos.slice(0, tercio * 2);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const seleccionados = pool.slice(0, n);
    seleccionados.forEach(e => bloques.push({
      uid:         generarId('blq'),
      ejercicioId: e.id,
      nombre:      e.nombre,
      categoria:   e.categoria,
      duracion:    e.duracion || '',
      noRealizado: false
    }));
  });
  return bloques;
}

function rellenarPaso4() {
  renderPaso4();
}

function renderPaso4() {
  const el = document.getElementById('p4Bloques');
  if (!bloquesTemp.length) {
    el.innerHTML = '<p style="color:var(--gris-3);font-size:.85rem">Sin bloques. Añade manualmente o vuelve al paso anterior.</p>'; return;
  }
  el.innerHTML = bloquesTemp.map((b,i) => `
    <div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--gris-5);">
      <span style="font-size:.72rem;background:var(--gris-5);padding:2px 7px;border-radius:8px;color:var(--gris-3)">${b.categoria}</span>
      <span style="flex:1;font-size:.88rem;font-weight:500">${escHtml(b.nombre)}</span>
      <span style="font-size:.78rem;color:var(--gris-3)">${b.duracion}</span>
      <button class="btn btn-danger-ghost btn-sm" onclick="quitarBloque(${i})">✕</button>
    </div>`).join('');
}

function quitarBloque(i) {
  bloquesTemp.splice(i,1);
  renderPaso4();
}

function agregarBloqueManual(cat) {
  const db   = loadDB();
  const ejs  = db.ejercicios.filter(e => e.categoria===cat && !e.noUsar);
  if (!ejs.length) { showToast('⚠️ Sin ejercicios en esa categoría','toast-error'); return; }
  const e = ejs[Math.floor(Math.random()*ejs.length)];
  bloquesTemp.push({ uid: generarId('blq'), ejercicioId:e.id, nombre:e.nombre, categoria:e.categoria, duracion:e.duracion||'', noRealizado:false });
  renderPaso4();
}

function guardarClase() {
  claseTemp.bloques = bloquesTemp;
  const db = loadDB();

  // Actualizar ultimoUso de ejercicios usados
  bloquesTemp.forEach(b => {
    const ej = db.ejercicios.find(e => e.id === b.ejercicioId);
    if (ej) ej.ultimoUso = new Date().toISOString();
  });

  if (editandoClaseId) {
    const idx = db.clases.findIndex(c => c.id === editandoClaseId);
    if (idx !== -1) db.clases[idx] = { ...db.clases[idx], ...claseTemp, id: editandoClaseId };
    showToast('✅ Clase actualizada');
  } else {
    db.clases.push({ ...claseTemp, id: generarId('cla'), creadoEn: new Date().toISOString() });
    showToast('✅ Clase registrada');
  }

  saveDB(db);
  cerrarWizard();
  renderLista();
}

function pedirEliminar(id) {
  const db = loadDB();
  const c  = db.clases.find(cl => cl.id === id);
  if (!c) return;
  const grupo = getGrupoPorId(db, c.grupoId);
  confirmar(`⚠️ Eliminar clase`, `Clase de ${grupo?escHtml(grupo.nombre):'grupo'} del ${c.fecha}. No se puede deshacer.`, () => {
    const db2 = loadDB();
    db2.clases = db2.clases.filter(cl => cl.id !== id);
    saveDB(db2);
    showToast('🗑️ Clase eliminada');
    renderLista();
  });
}

// ── Init ──────────────────────────────────────────────────────
renderLista();
