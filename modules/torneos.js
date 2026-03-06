/* ============================================================
   TORNEOS.JS — Escuela de Pádel V16
   Formatos: Round Robin, Americano, Mexicano, Escalera
   ============================================================ */

let editandoTorneoId = null;
let viendoTorneoId   = null;
let jornActual       = 0;
let filtroTipo       = '';

const TOR_PNG = {
  'Round Robin': '../icons/nav/tor_robin.png',
  'Americano':   '../icons/nav/tor_americano.png',
  'Mexicano':    '../icons/nav/tor_mexicano.png',
  'Escalera':    '../icons/nav/tor_escalera.png',
};

// ── Filtros ───────────────────────────────────────────────────
function setFiltroTipo(t) {
  filtroTipo = filtroTipo === t ? '' : t;
  renderFiltrosBtns();
  renderLista();
}
function renderFiltrosBtns() {
  document.querySelectorAll('.filtro-tipo-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tipo === filtroTipo);
  });
}

// ── Render lista ──────────────────────────────────────────────
function renderLista() {
  const db    = loadDB();
  const lista = document.getElementById('listaTorneos');
  const fJug  = (document.getElementById('filtroJugador').value||'').trim().toLowerCase();
  const fGrup = document.getElementById('filtroGrupoT').value;
  const selG  = document.getElementById('filtroGrupoT');
  const valG  = selG.value;
  selG.innerHTML = '<option value="">Todos los grupos</option>' +
    [...db.grupos].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
      .map(g=>`<option value="${g.id}"${g.id===valG?' selected':''}>${escHtml(g.nombre)}</option>`).join('');

  let torneos = [...db.torneos].sort((a,b)=>(b.fecha||b.creadoEn||'').localeCompare(a.fecha||a.creadoEn||''));
  if (filtroTipo) torneos = torneos.filter(t => t.tipo === filtroTipo);
  if (fJug) torneos = torneos.filter(t =>
    (t.participantes||[]).some(p => p.nombre.toLowerCase().includes(fJug))
  );

  document.getElementById('sectionCount').textContent = `${db.torneos.length} torneo${db.torneos.length!==1?'s':''}`;

  if (db.torneos.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🏆</div>
      <p>Sin torneos. Pulsa <strong>＋</strong> para crear el primero.</p></div>`; return;
  }
  if (torneos.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div>
      <p>Sin torneos con los filtros aplicados.</p></div>`; return;
  }

  lista.innerHTML = torneos.map(t => {
    const nJug     = (t.participantes||[]).length;
    const fechaStr = t.fecha ? new Date(t.fecha+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}) : '—';
    const badgeEst = t.estado==='En curso' ? 'badge-en-curso' : t.estado==='Programado' ? 'badge-programado' : 'badge-finalizado';
    const torPng   = TOR_PNG[t.tipo];
    const icoHtml  = torPng ? `<img src="${torPng}" alt="${t.tipo}" style="width:36px;height:36px;object-fit:contain;">` : '🏆';

    return `<div class="item-card" data-id="${t.id}">
      <div class="card-compact" onclick="toggleCard('${t.id}')">
        <div style="width:42px;height:42px;border-radius:10px;background:var(--amarillo-l);display:flex;align-items:center;justify-content:center;flex-shrink:0;">${icoHtml}</div>
        <div class="card-info">
          <div class="card-name">${escHtml(t.nombre)}</div>
          <div class="card-meta">
            <span class="tipo-chip tipo-${t.tipo.toLowerCase().replace(' ','-').replace(' ','')}">${t.tipo}</span>
            · ${fechaStr} · ${nJug} jugadores
          </div>
        </div>
        <span class="badge badge-estado ${badgeEst}">${t.estado}</span>
        <span class="chevron">▾</span>
      </div>
      <div class="card-expanded">
        <div class="card-fields">
          <div class="field-item"><div class="field-label">Tipo</div><div class="field-value">${t.tipo}</div></div>
          <div class="field-item"><div class="field-label">Fecha</div><div class="field-value">${fechaStr}</div></div>
          <div class="field-item"><div class="field-label">Hora</div><div class="field-value">${t.hora||'—'}</div></div>
          <div class="field-item"><div class="field-label">Pistas</div><div class="field-value">${t.pistas||1}</div></div>
          <div class="field-item"><div class="field-label">Jugadores</div><div class="field-value">${nJug}</div></div>
          <div class="field-item"><div class="field-label">Estado</div><div class="field-value"><span class="badge ${badgeEst}">${t.estado}</span></div></div>
        </div>
        <div class="card-actions">
          <button class="btn btn-verde btn-sm" onclick="verTorneo('${t.id}')">🏆 Ver torneo</button>
          <button class="btn btn-secondary btn-sm" onclick="abrirModal('${t.id}')">✏️ Editar</button>
          <button class="btn btn-danger-ghost btn-sm" onclick="pedirEliminar('${t.id}')">🗑️</button>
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

// ── Modal crear/editar ────────────────────────────────────────
function abrirModal(torneoId = null) {
  editandoTorneoId = torneoId;
  const db = loadDB();

  if (torneoId) {
    const t = db.torneos.find(x => x.id === torneoId);
    if (!t) return;
    document.getElementById('tModalTitle').textContent = 'Editar Torneo';
    document.getElementById('tNombre').value  = t.nombre;
    document.getElementById('tTipo').value    = t.tipo;
    document.getElementById('tFecha').value   = t.fecha || '';
    document.getElementById('tHora').value    = t.hora  || '';
    document.getElementById('tPistas').value  = t.pistas || 1;
    document.getElementById('tEstado').value  = t.estado || 'Programado';
  } else {
    document.getElementById('tModalTitle').textContent = 'Nuevo Torneo';
    document.getElementById('tNombre').value  = '';
    document.getElementById('tTipo').value    = 'Round Robin';
    document.getElementById('tFecha').value   = new Date().toISOString().slice(0,10);
    document.getElementById('tHora').value    = '';
    document.getElementById('tPistas').value  = 2;
    document.getElementById('tEstado').value  = 'Programado';
  }
  renderInputsParticipantes(torneoId);
  document.getElementById('tModalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('tNombre').focus(), 300);
}

function cerrarTModal() {
  document.getElementById('tModalOverlay').classList.remove('open');
  editandoTorneoId = null;
}

function cerrarTModalOverlay(e) {
  if (e.target === document.getElementById('tModalOverlay')) cerrarTModal();
}

function renderInputsParticipantes(torneoId = null) {
  const db   = loadDB();
  const tipo = document.getElementById('tTipo').value;
  const el   = document.getElementById('tParticipantes');

  let existentes = [];
  if (torneoId) {
    const t = db.torneos.find(x => x.id === torneoId);
    if (t) existentes = t.participantes || [];
  }

  const n = existentes.length || (tipo === 'Escalera' ? 8 : 4);
  const rows = [];
  for (let i = 0; i < n; i++) {
    const p = existentes[i] || {};
    rows.push(`<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;">
      <span style="width:22px;text-align:center;font-size:.8rem;color:var(--gris-3)">${i+1}</span>
      <input type="text" placeholder="Nombre jugador…" value="${escHtml(p.nombre||'')}" data-idx="${i}" class="part-input"
        style="flex:1;padding:8px 10px;border:2px solid var(--gris-5);border-radius:8px;font-family:inherit;font-size:.88rem;"
        oninput="buscarAlumnoInline(this)">
      <input type="hidden" class="part-id" value="${p.alumnoId||''}">
    </div>`);
  }

  el.innerHTML = `
    <div id="listaParticipantes">${rows.join('')}</div>
    <button type="button" class="btn btn-secondary btn-sm" onclick="addParticipante()" style="margin-top:4px;">＋ Añadir jugador</button>`;
}

function addParticipante() {
  const lista = document.getElementById('listaParticipantes');
  const i = lista.children.length;
  const div = document.createElement('div');
  div.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:6px;';
  div.innerHTML = `<span style="width:22px;text-align:center;font-size:.8rem;color:var(--gris-3)">${i+1}</span>
    <input type="text" placeholder="Nombre jugador…" data-idx="${i}" class="part-input"
      style="flex:1;padding:8px 10px;border:2px solid var(--gris-5);border-radius:8px;font-family:inherit;font-size:.88rem;"
      oninput="buscarAlumnoInline(this)">
    <input type="hidden" class="part-id" value="">`;
  lista.appendChild(div);
}

function buscarAlumnoInline(input) {
  const db  = loadDB();
  const val = input.value.trim().toLowerCase();
  // Sólo autocompletado simple — puede expandirse con datalist
  const match = db.alumnos.find(a => a.nombre.toLowerCase().startsWith(val));
  const hiddenId = input.nextElementSibling;
  if (match && hiddenId) hiddenId.value = match.id;
}

function getParticipantes() {
  const inputs  = document.querySelectorAll('.part-input');
  const ids     = document.querySelectorAll('.part-id');
  const result  = [];
  inputs.forEach((inp, i) => {
    const nombre = inp.value.trim();
    if (nombre) result.push({ id: generarId('par'), nombre, alumnoId: ids[i]?.value || null, pg:0, pp:0, pf:0, pc:0, rol:null });
  });
  return result;
}

function guardarTorneo() {
  const nombre = document.getElementById('tNombre').value.trim();
  const tipo   = document.getElementById('tTipo').value;
  const fecha  = document.getElementById('tFecha').value;
  const hora   = document.getElementById('tHora').value;
  const pistas = parseInt(document.getElementById('tPistas').value) || 1;
  const estado = document.getElementById('tEstado').value;

  if (!nombre) { showToast('⚠️ El nombre es obligatorio','toast-error'); return; }

  const participantes = getParticipantes();
  if (participantes.length < 4 && !editandoTorneoId) {
    showToast('⚠️ Mínimo 4 jugadores','toast-error'); return;
  }

  const db = loadDB();

  if (editandoTorneoId) {
    const t = db.torneos.find(x => x.id === editandoTorneoId);
    if (!t) return;
    t.nombre = nombre; t.tipo = tipo; t.fecha = fecha; t.hora = hora; t.pistas = pistas; t.estado = estado;
    saveDB(db);
    showToast(`✅ "${nombre}" actualizado`);
  } else {
    let jornadas = [];
    try {
      if      (tipo === 'Round Robin') jornadas = generarRoundRobin(participantes, pistas);
      else if (tipo === 'Americano')   jornadas = generarAmericano(participantes, pistas);
      else if (tipo === 'Mexicano')    jornadas = generarMexicano(participantes, pistas);
      else if (tipo === 'Escalera')    jornadas = generarEscalera(participantes, pistas);
    } catch(e) { console.error('Error generando jornadas',e); }

    db.torneos.push({
      id: generarId('tor'), nombre, tipo, fecha, hora, pistas, estado,
      participantes, jornadas, creadoEn: new Date().toISOString()
    });
    saveDB(db);
    showToast(`✅ Torneo "${nombre}" creado`);
  }

  cerrarTModal();
  renderLista();
}

// ── Generadores de jornadas ───────────────────────────────────
function generarRoundRobin(participantes, pistas) {
  const n     = participantes.length;
  const ids   = participantes.map(p => p.id);
  const pairs = [];
  for (let i = 0; i < n; i++)
    for (let j = i+1; j < n; j++)
      pairs.push([ids[i], ids[j]]);

  // Crear partidos (parejas de 2 vs 2 si n>=4, else 1v1)
  const partidos = [];
  if (n >= 4) {
    for (let i = 0; i < pairs.length; i += 2) {
      if (pairs[i+1]) partidos.push({ id: generarId('par'), equipoA:[pairs[i][0],pairs[i][1]], equipoB:[pairs[i+1][0],pairs[i+1][1]], pista:((partidos.length%pistas)+1), scoreA:null, scoreB:null, finalizado:false });
    }
  } else {
    pairs.forEach((p,i) => partidos.push({ id: generarId('par'), equipoA:[p[0]], equipoB:[p[1]], pista:((i%pistas)+1), scoreA:null, scoreB:null, finalizado:false }));
  }

  // Dividir en jornadas por pistas
  const jornadas = [];
  let chunk = [];
  partidos.forEach((p,i) => {
    chunk.push(p);
    if (chunk.length === pistas || i === partidos.length-1) {
      jornadas.push({ numero: jornadas.length+1, partidos: chunk });
      chunk = [];
    }
  });
  return jornadas;
}

function generarAmericano(participantes, pistas) {
  const ids = participantes.map(p => p.id);
  const n   = ids.length;
  const jornadas = [];
  const nJornadas = n - 1;
  for (let j = 0; j < nJornadas; j++) {
    const partidos = [];
    const rot = [...ids.slice(1)];
    const fijo = ids[0];
    const arr  = [fijo, ...rot.map((_,i) => rot[(i+j) % rot.length])];
    for (let p = 0; p < Math.floor(n/2); p++) {
      partidos.push({ id: generarId('par'), equipoA:[arr[p],arr[n-1-p]], equipoB:[arr[p+1]||arr[0],arr[n-2-p]||arr[1]], pista:(p%pistas)+1, scoreA:null, scoreB:null, finalizado:false });
    }
    jornadas.push({ numero: j+1, partidos });
  }
  return jornadas;
}

function generarMexicano(participantes, pistas) {
  // Jornada 1 aleatoria, las siguientes por ranking
  const ids = [...participantes.map(p => p.id)];
  for (let i = ids.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1)); [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  const partidos = [];
  for (let i = 0; i < Math.floor(ids.length/2); i++) {
    partidos.push({ id: generarId('par'), equipoA:[ids[i*2],ids[i*2+1]], equipoB:[ids[ids.length-1-i*2],ids[ids.length-2-i*2]||ids[0]], pista:(i%pistas)+1, scoreA:null, scoreB:null, finalizado:false });
  }
  return [{ numero:1, partidos }];
}

function generarEscalera(participantes, pistas) {
  const n   = participantes.length;
  const mid = Math.floor(n/2);
  const estrellas  = participantes.slice(0, mid).map(p => p.id);
  const promesas   = participantes.slice(mid).map(p => p.id);
  const partidos   = [];
  for (let i = 0; i < Math.floor(estrellas.length/2); i++) {
    partidos.push({ id: generarId('par'), equipoA:[estrellas[i*2],estrellas[i*2+1]||estrellas[0]], equipoB:[estrellas[estrellas.length-1-i*2],estrellas[estrellas.length-2-i*2]||estrellas[0]], pista:(i%pistas)+1, scoreA:null, scoreB:null, finalizado:false });
  }
  for (let i = 0; i < Math.floor(promesas.length/2); i++) {
    partidos.push({ id: generarId('par'), equipoA:[promesas[i*2],promesas[i*2+1]||promesas[0]], equipoB:[promesas[promesas.length-1-i*2],promesas[promesas.length-2-i*2]||promesas[0]], pista:((partidos.length)%pistas)+1, scoreA:null, scoreB:null, finalizado:false });
  }
  return [{ numero:1, partidos }];
}

// ── Vista interna torneo ──────────────────────────────────────
function verTorneo(id) {
  viendoTorneoId = id;
  jornActual     = 0;
  document.getElementById('vistaLista').style.display   = 'none';
  document.getElementById('vistaTorneo').style.display  = 'block';
  renderVistaTorneo();
}

function volverLista() {
  viendoTorneoId = null;
  document.getElementById('vistaLista').style.display  = 'block';
  document.getElementById('vistaTorneo').style.display = 'none';
  renderLista();
}

function renderVistaTorneo() {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === viendoTorneoId);
  if (!t) { volverLista(); return; }

  document.getElementById('vtNombre').textContent = t.nombre;
  document.getElementById('vtTipo').textContent   = t.tipo;

  const jornadas = t.jornadas || [];
  if (!jornadas.length) {
    document.getElementById('vtContenido').innerHTML = '<p style="color:var(--gris-3);text-align:center;padding:30px;">Sin jornadas generadas.</p>';
    return;
  }

  // Tabs jornadas
  document.getElementById('vtJornadaTabs').innerHTML = jornadas.map((j,i) =>
    `<button class="filter-chip${i===jornActual?' active':''}" onclick="irJornada(${i})">J${j.numero}</button>`
  ).join('');

  const jornada = jornadas[jornActual];
  document.getElementById('vtContenido').innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
      <button class="btn btn-secondary btn-sm" onclick="irJornada(${jornActual-1})" ${jornActual===0?'disabled':''}>‹</button>
      <span style="font-weight:700">Jornada ${jornada.numero}</span>
      <button class="btn btn-secondary btn-sm" onclick="irJornada(${jornActual+1})" ${jornActual===jornadas.length-1?'disabled':''}>›</button>
    </div>
    ${jornada.partidos.map(p => renderPartido(t, p)).join('')}
    <div style="margin-top:16px;">
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:.95rem;margin-bottom:8px;">📊 Clasificación</div>
      ${renderClasif(t)}
    </div>`;

  // Añadir jornada si todas finalizadas
  const todasFin = jornadas.every(j => j.partidos.every(p => p.finalizado));
  if (todasFin && t.tipo === 'Mexicano') {
    document.getElementById('vtContenido').innerHTML += `
      <div style="text-align:center;margin-top:12px;">
        <button class="btn btn-primary btn-sm" onclick="nuevaJornadaMexicano()">＋ Nueva jornada</button>
      </div>`;
  }
}

function renderPartido(torneo, p) {
  const nombres = (ids) => ids.map(id => {
    const part = (torneo.participantes||[]).find(x => x.id === id);
    return part ? escHtml(part.nombre) : '?';
  }).join(' / ');

  const scoreA = p.scoreA !== null ? p.scoreA : '';
  const scoreB = p.scoreB !== null ? p.scoreB : '';
  const bg = p.finalizado ? 'var(--verde-suave)' : 'var(--blanco)';

  return `<div style="background:${bg};border:1px solid var(--gris-5);border-radius:var(--radio-sm);padding:12px;margin-bottom:8px;">
    <div style="font-size:.72rem;color:var(--gris-3);margin-bottom:6px;">Pista ${p.pista}</div>
    <div style="display:flex;align-items:center;gap:8px;">
      <span style="flex:1;font-weight:600;font-size:.88rem;">${nombres(p.equipoA)}</span>
      <input type="number" min="0" value="${scoreA}" placeholder="—" data-pid="${p.id}" data-eq="A"
        onchange="actualizarScore('${torneo.id}','${p.id}',this,'A')"
        style="width:46px;text-align:center;padding:6px;border:2px solid var(--gris-5);border-radius:8px;font-family:inherit;font-weight:700;">
      <span style="color:var(--gris-3)">vs</span>
      <input type="number" min="0" value="${scoreB}" placeholder="—" data-pid="${p.id}" data-eq="B"
        onchange="actualizarScore('${torneo.id}','${p.id}',this,'B')"
        style="width:46px;text-align:center;padding:6px;border:2px solid var(--gris-5);border-radius:8px;font-family:inherit;font-weight:700;">
      <span style="flex:1;font-weight:600;font-size:.88rem;text-align:right;">${nombres(p.equipoB)}</span>
    </div>
    <div style="text-align:center;margin-top:8px;">
      ${!p.finalizado
        ? `<button class="btn btn-verde btn-sm" onclick="finalizarPartido('${torneo.id}','${p.id}')">✓ Finalizar</button>`
        : `<button class="btn btn-secondary btn-sm" onclick="reabrirPartido('${torneo.id}','${p.id}')">↩ Reabrir</button>`}
    </div>
  </div>`;
}

function actualizarScore(torneoId, partidoId, input, eq) {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === torneoId);
  if (!t) return;
  t.jornadas.forEach(j => j.partidos.forEach(p => {
    if (p.id === partidoId) {
      if (eq === 'A') p.scoreA = parseInt(input.value) || 0;
      else            p.scoreB = parseInt(input.value) || 0;
    }
  }));
  saveDB(db);
}

function finalizarPartido(torneoId, partidoId) {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === torneoId);
  if (!t) return;
  t.jornadas.forEach(j => j.partidos.forEach(p => {
    if (p.id !== partidoId) return;
    p.finalizado = true;
    const ganA = (p.scoreA||0) > (p.scoreB||0);
    p.equipoA.forEach(id => {
      const part = t.participantes.find(x => x.id === id);
      if (part) { if(ganA) part.pg++; else part.pp++; part.pf+=(p.scoreA||0); part.pc+=(p.scoreB||0); }
    });
    p.equipoB.forEach(id => {
      const part = t.participantes.find(x => x.id === id);
      if (part) { if(!ganA) part.pg++; else part.pp++; part.pf+=(p.scoreB||0); part.pc+=(p.scoreA||0); }
    });
  }));
  // Si todos los partidos finalizados → torneo Finalizado
  const todos = t.jornadas.every(j => j.partidos.every(p => p.finalizado));
  if (todos && t.estado !== 'Finalizado') t.estado = 'Finalizado';
  else if (!todos && t.estado !== 'En curso') t.estado = 'En curso';
  saveDB(db);
  renderVistaTorneo();
}

function reabrirPartido(torneoId, partidoId) {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === torneoId);
  if (!t) return;
  t.jornadas.forEach(j => j.partidos.forEach(p => {
    if (p.id !== partidoId) return;
    // Revertir stats
    const ganA = (p.scoreA||0) > (p.scoreB||0);
    p.equipoA.forEach(id => {
      const part = t.participantes.find(x => x.id === id);
      if (part) { if(ganA) part.pg=Math.max(0,part.pg-1); else part.pp=Math.max(0,part.pp-1); }
    });
    p.equipoB.forEach(id => {
      const part = t.participantes.find(x => x.id === id);
      if (part) { if(!ganA) part.pg=Math.max(0,part.pg-1); else part.pp=Math.max(0,part.pp-1); }
    });
    p.finalizado = false;
  }));
  t.estado = 'En curso';
  saveDB(db);
  renderVistaTorneo();
}

function irJornada(i) {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === viendoTorneoId);
  if (!t) return;
  jornActual = Math.max(0, Math.min(i, (t.jornadas||[]).length - 1));
  renderVistaTorneo();
}

function nuevaJornadaMexicano() {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === viendoTorneoId);
  if (!t) return;
  const ranking = [...t.participantes].sort((a,b) => (b.pg-(b.pp||0)) - (a.pg-(a.pp||0)));
  const partidos = [];
  for (let i = 0; i < Math.floor(ranking.length/2); i++) {
    partidos.push({ id: generarId('par'), equipoA:[ranking[i*2].id,ranking[i*2+1]?.id||ranking[0].id], equipoB:[ranking[ranking.length-1-i*2].id,ranking[ranking.length-2-i*2]?.id||ranking[0].id], pista:(i%t.pistas)+1, scoreA:null, scoreB:null, finalizado:false });
  }
  t.jornadas.push({ numero: t.jornadas.length+1, partidos });
  saveDB(db);
  jornActual = t.jornadas.length - 1;
  renderVistaTorneo();
}

function renderClasif(t) {
  const sorted = [...t.participantes].sort((a,b) => {
    if (b.pg !== a.pg) return b.pg - a.pg;
    return (b.pf-b.pc) - (a.pf-a.pc);
  });
  return `<table style="width:100%;font-size:.82rem;border-collapse:collapse;">
    <thead><tr style="color:var(--gris-3);font-size:.7rem;text-transform:uppercase;">
      <th style="text-align:left;padding:4px">Jugador</th>
      <th style="text-align:center;padding:4px">PG</th>
      <th style="text-align:center;padding:4px">PP</th>
      <th style="text-align:center;padding:4px">Pts</th>
    </tr></thead>
    <tbody>${sorted.map((p,i) => `<tr style="border-top:1px solid var(--gris-5);">
      <td style="padding:5px;font-weight:${i<3?'700':'500'}">${i===0?'🥇 ':i===1?'🥈 ':i===2?'🥉 ':''}${escHtml(p.nombre)}</td>
      <td style="text-align:center;color:var(--verde-dark);font-weight:700">${p.pg||0}</td>
      <td style="text-align:center;color:var(--rojo)">${p.pp||0}</td>
      <td style="text-align:center">${(p.pf||0)-(p.pc||0)}</td>
    </tr>`).join('')}</tbody>
  </table>`;
}

function pedirEliminar(id) {
  const db = loadDB();
  const t  = db.torneos.find(x => x.id === id);
  if (!t) return;
  confirmar(`⚠️ Eliminar "${t.nombre}"`, 'Esta acción no se puede deshacer.', () => {
    const db2 = loadDB();
    db2.torneos = db2.torneos.filter(x => x.id !== id);
    saveDB(db2);
    showToast(`🗑️ "${t.nombre}" eliminado`);
    renderLista();
  });
}

renderLista();
