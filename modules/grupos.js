/* ============================================================
   GRUPOS.JS — Escuela de Pádel V16
   ============================================================ */

let editandoId   = null;
let eliminandoId = null;

function abrirModal(grupoId = null) {
  editandoId = grupoId;
  if (grupoId) {
    const db    = loadDB();
    const grupo = getGrupoPorId(db, grupoId);
    if (!grupo) return;
    document.getElementById('modalTitle').textContent = 'Editar Grupo';
    document.getElementById('btnGuardar').textContent = 'Guardar cambios';
    document.getElementById('fNombre').value  = grupo.nombre;
    document.getElementById('fNivel').value   = grupo.nivel   || 'Ninguno';
    document.getElementById('fPista').value   = String(grupo.pista || 1);
    document.getElementById('fCuota').value   = grupo.cuota != null ? grupo.cuota : '';
  } else {
    document.getElementById('modalTitle').textContent = 'Nuevo Grupo';
    document.getElementById('btnGuardar').textContent = 'Guardar grupo';
    document.getElementById('fNombre').value  = '';
    document.getElementById('fNivel').value   = 'Principiante';
    document.getElementById('fPista').value   = '1';
    document.getElementById('fCuota').value   = '';
  }
  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('fNombre').focus(), 300);
}

function cerrarModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  editandoId = null;
}

function cerrarModalOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) cerrarModal();
}

document.getElementById('fNombre').addEventListener('keydown', e => {
  if (e.key === 'Enter') guardarGrupo();
});

function guardarGrupo() {
  const nombre = document.getElementById('fNombre').value.trim();
  const nivel  = document.getElementById('fNivel').value;
  const pista  = parseInt(document.getElementById('fPista').value) || 1;
  const cuota  = parseFloat(document.getElementById('fCuota').value) || undefined;

  if (!nombre) {
    showToast('⚠️ El nombre es obligatorio', 'toast-error');
    document.getElementById('fNombre').focus(); return;
  }

  const db = loadDB();
  if (db.grupos.some(g => g.nombre.toLowerCase() === nombre.toLowerCase() && g.id !== editandoId)) {
    showToast('⚠️ Ya existe un grupo con ese nombre', 'toast-error');
    document.getElementById('fNombre').focus(); return;
  }

  if (editandoId) {
    const grupo  = getGrupoPorId(db, editandoId);
    if (!grupo) return;
    grupo.nombre = nombre; grupo.nivel = nivel; grupo.pista = pista;
    if (cuota !== undefined) grupo.cuota = cuota;
    saveDB(db);
    showToast(`✅ "${nombre}" actualizado`);
  } else {
    const nuevo = { id: generarId('gru'), nombre, nivel, pista, alumnos: [], creadoEn: new Date().toISOString() };
    if (cuota !== undefined) nuevo.cuota = cuota;
    db.grupos.push(nuevo);
    saveDB(db);
    showToast(`✅ Grupo "${nombre}" creado`);
  }
  cerrarModal();
  renderLista();
}

function pedirEliminarGrupo(id) {
  const db    = loadDB();
  const grupo = getGrupoPorId(db, id);
  if (!grupo) return;
  eliminandoId = id;

  let modal = document.getElementById('_confirmModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = '_confirmModal';
    modal.className = 'confirm-modal';
    modal.innerHTML = `<div class="confirm-box">
      <div class="confirm-title" id="_confirmTitle"></div>
      <div class="confirm-text"  id="_confirmText"></div>
      <select class="confirm-select" id="_confirmSelect"></select>
      <div class="confirm-btns" id="_confirmBtns" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) _cerrarConfirm(); });
  }

  const nAlumnos = grupo.alumnos.length;
  document.getElementById('_confirmTitle').textContent = `⚠️ Eliminar "${grupo.nombre}"`;
  const sel = document.getElementById('_confirmSelect');
  sel.style.display = 'none';

  if (nAlumnos === 0) {
    document.getElementById('_confirmText').innerHTML = '¿Eliminar este grupo? No se puede deshacer.';
    document.getElementById('_confirmBtns').innerHTML = `
      <button class="btn btn-danger-ghost" onclick="confirmarEliminarGrupo('sin-grupo')">🗑️ Eliminar grupo</button>
      <button class="btn btn-secondary"    onclick="_cerrarConfirm()">Cancelar</button>`;
  } else {
    const otros = db.grupos.filter(g => g.id !== id);
    document.getElementById('_confirmText').innerHTML =
      `Este grupo tiene <strong>${nAlumnos} alumno${nAlumnos>1?'s':''}</strong>. ¿Qué hago con ellos?`;
    sel.innerHTML = '<option value="">Selecciona grupo destino…</option>' +
      otros.map(g => `<option value="${g.id}">${escHtml(g.nombre)}</option>`).join('');
    if (otros.length > 0) sel.style.display = 'block';
    document.getElementById('_confirmBtns').innerHTML = `
      ${otros.length > 0 ? `<button class="btn btn-primary" onclick="confirmarMoverAlumnos()" style="background:var(--azul)">📦 Mover alumnos a otro grupo</button>` : ''}
      <button class="btn btn-danger-ghost" onclick="confirmarEliminarGrupo('sin-grupo')">❌ Dejarlos sin grupo</button>
      <button class="btn btn-secondary"    onclick="_cerrarConfirm()">Cancelar</button>`;
  }
  modal.classList.add('open');
}

function confirmarMoverAlumnos() {
  const dest = document.getElementById('_confirmSelect').value;
  if (!dest) { showToast('⚠️ Selecciona un grupo destino', 'toast-error'); return; }
  confirmarEliminarGrupo('mover', dest);
}

function confirmarEliminarGrupo(accion, destinoId = null) {
  if (!eliminandoId) return;
  const db      = loadDB();
  const grupo   = getGrupoPorId(db, eliminandoId);
  const nombre  = grupo ? grupo.nombre : '';
  const dbAct   = eliminarGrupoDB(db, eliminandoId, accion, destinoId);
  saveDB(dbAct);
  if (accion === 'mover' && destinoId) {
    const dest = getGrupoPorId(dbAct, destinoId);
    showToast(`✅ Eliminado. Alumnos movidos a "${dest ? dest.nombre : ''}"`);
  } else {
    showToast(`🗑️ Grupo "${nombre}" eliminado`);
  }
  _cerrarConfirm();
  eliminandoId = null;
  renderLista();
}

function toggleCard(id) {
  const card = document.querySelector(`.item-card[data-id="${id}"]`);
  if (!card) return;
  document.querySelectorAll('.item-card.expanded').forEach(c => { if (c !== card) c.classList.remove('expanded'); });
  card.classList.toggle('expanded');
}

function renderLista() {
  const db     = loadDB();
  const filtro = document.getElementById('searchInput').value.trim().toLowerCase();
  const lista  = document.getElementById('listaGrupos');

  let grupos = [...db.grupos].sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));
  if (filtro) {
    const palabras = filtro.split(/\s+/).filter(Boolean);
    grupos = grupos.filter(g => {
      const txt = `${g.nombre} ${g.nivel||''} ${g.pista||''}`.toLowerCase();
      return palabras.every(p => txt.includes(p));
    });
  }

  document.getElementById('sectionCount').textContent =
    `${db.grupos.length} grupo${db.grupos.length!==1?'s':''}`;

  if (db.grupos.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">👨‍👩‍👧‍👦</div>
      <p>Aún no hay grupos.<br>Pulsa <strong>＋</strong> para crear el primero.</p></div>`; return;
  }
  if (grupos.length === 0 && filtro) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div>
      <p>Sin resultados para "<strong>${escHtml(filtro)}</strong>"</p></div>`; return;
  }

  lista.innerHTML = grupos.map(g => {
    const alumnos  = getAlumnosPorGrupo(db, g.id);
    const cuotaStr = g.cuota != null ? `· ${g.cuota}€/mes` : '';
    const sublistaHtml = alumnos.length > 0
      ? `<div class="alumnos-sublist">
           <div class="alumnos-sublist-title">👥 Alumnos (${alumnos.length})</div>
           ${alumnos.map(a => {
             const { iniciales, color } = avatarIniciales(a.nombre);
             const av = a.avatar
               ? `<img src="${escHtml(a.avatar)}" style="width:24px;height:24px;border-radius:6px;object-fit:cover;">`
               : `<span class="avatar" style="background:${color};width:24px;height:24px;font-size:0.65rem;border-radius:6px;">${iniciales}</span>`;
             return `<div class="alumno-subitem">${av}<span style="flex:1;font-weight:500">${escHtml(a.nombre)}</span>
               <span class="badge badge-${(a.nivel||'ninguno').toLowerCase()}">${a.nivel||'Ninguno'}</span></div>`;
           }).join('')}
         </div>`
      : `<p style="font-size:.82rem;color:var(--gris-3);padding:10px 0;">Sin alumnos asignados.</p>`;

    return `<div class="item-card" data-id="${g.id}">
      <div class="card-compact" onclick="toggleCard('${g.id}')">
        <div class="avatar" style="background:var(--negro);font-size:1.3rem;border-radius:10px;">🎾</div>
        <div class="card-info">
          <div class="card-name">${escHtml(g.nombre)}</div>
          <div class="card-meta">
            <span class="badge badge-${(g.nivel||'ninguno').toLowerCase()}">${g.nivel||'Ninguno'}</span>
            <span class="badge badge-pista">PISTA ${g.pista||1}</span>
            · ${alumnos.length} alumno${alumnos.length!==1?'s':''} ${cuotaStr}
          </div>
        </div>
        <span class="chevron">▾</span>
      </div>
      <div class="card-expanded">
        ${sublistaHtml}
        <div class="card-actions">
          <button class="btn btn-secondary btn-sm"    onclick="abrirModal('${g.id}')">✏️ Editar</button>
          <button class="btn btn-danger-ghost btn-sm" onclick="pedirEliminarGrupo('${g.id}')">🗑️ Eliminar</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

renderLista();
