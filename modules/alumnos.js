/* ============================================================
   ALUMNOS.JS — Escuela de Pádel V16
   ============================================================ */

let editandoId   = null;
let fotoTemporal = '';

// ── Toast ─────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');

// ── Modal ─────────────────────────────────────────────────────
function abrirModal(alumnoId = null) {
  editandoId   = alumnoId;
  fotoTemporal = '';
  poblarSelectGrupos();

  if (alumnoId) {
    const db     = loadDB();
    const alumno = getAlumnoPorId(db, alumnoId);
    if (!alumno) return;
    document.getElementById('modalTitle').textContent  = 'Editar Alumno';
    document.getElementById('btnGuardar').textContent  = 'Guardar cambios';
    document.getElementById('fNombre').value    = alumno.nombre   || '';
    document.getElementById('fNivel').value     = alumno.nivel    || 'Ninguno';
    document.getElementById('fGrupo').value     = alumno.grupoId  || '';
    document.getElementById('fTelefono').value  = alumno.telefono || '';
    document.getElementById('fEmail').value     = alumno.email    || '';
    document.getElementById('fFechaNac').value  = alumno.fechaNac || '';
    document.getElementById('fNotas').value     = alumno.notas    || '';
    fotoTemporal = alumno.avatar || '';
    actualizarPreviewFoto(fotoTemporal);
  } else {
    document.getElementById('modalTitle').textContent = 'Nuevo Alumno';
    document.getElementById('btnGuardar').textContent = 'Guardar alumno';
    document.getElementById('fNombre').value    = '';
    document.getElementById('fNivel').value     = 'Principiante';
    document.getElementById('fGrupo').value     = '';
    document.getElementById('fTelefono').value  = '';
    document.getElementById('fEmail').value     = '';
    document.getElementById('fFechaNac').value  = '';
    document.getElementById('fNotas').value     = '';
    actualizarPreviewFoto('');
  }
  document.getElementById('nuevoGrupoInline').style.display = 'none';
  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('fNombre').focus(), 300);
}

function cerrarModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  editandoId   = null;
  fotoTemporal = '';
}

function cerrarModalOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) cerrarModal();
}

function poblarSelectGrupos() {
  const db  = loadDB();
  const sel = document.getElementById('fGrupo');
  sel.innerHTML = '<option value="">Sin grupo</option>' +
    [...db.grupos]
      .sort((a,b) => a.nombre.localeCompare(b.nombre,'es'))
      .map(g => `<option value="${g.id}">${escHtml(g.nombre)}</option>`)
      .join('');
}

// ── Guardar ───────────────────────────────────────────────────
function guardarAlumno() {
  const nombre   = document.getElementById('fNombre').value.trim();
  const nivel    = document.getElementById('fNivel').value;
  const grupoId  = document.getElementById('fGrupo').value || null;
  const telefono = document.getElementById('fTelefono').value.trim();
  const email    = document.getElementById('fEmail').value.trim();
  const fechaNac = document.getElementById('fFechaNac').value;
  const notas    = document.getElementById('fNotas').value.trim();

  if (!nombre) {
    showToast('⚠️ El nombre es obligatorio', 'toast-error');
    document.getElementById('fNombre').focus();
    return;
  }

  let db = loadDB();

  if (editandoId) {
    const alumno = getAlumnoPorId(db, editandoId);
    if (!alumno) return;
    const grupoAnterior = alumno.grupoId;
    alumno.nombre    = nombre;
    alumno.nivel     = nivel;
    alumno.telefono  = telefono;
    alumno.email     = email;
    alumno.fechaNac  = fechaNac;
    alumno.notas     = notas;
    alumno.avatar    = fotoTemporal;
    if (grupoAnterior !== grupoId) {
      db = asignarAlumnoAGrupo(db, editandoId, grupoId);
    }
    saveDB(db);
    showToast(`✅ "${nombre}" actualizado`);
  } else {
    const nuevoAlumno = {
      id:        generarId('alu'),
      nombre, nivel, telefono, email, fechaNac, notas,
      grupoId:   null,
      avatar:    fotoTemporal,
      creadoEn:  new Date().toISOString()
    };
    db.alumnos.push(nuevoAlumno);
    if (grupoId) db = asignarAlumnoAGrupo(db, nuevoAlumno.id, grupoId);
    saveDB(db);
    showToast(`✅ "${nombre}" añadido`);
  }

  cerrarModal();
  renderLista();
}

// ── Eliminar ──────────────────────────────────────────────────
function pedirEliminar(id) {
  const db     = loadDB();
  const alumno = getAlumnoPorId(db, id);
  if (!alumno) return;
  confirmar(
    `⚠️ Eliminar "${alumno.nombre}"`,
    'Esta acción eliminará al alumno de todos los grupos y clases.<br>No se puede deshacer.',
    () => {
      let db2 = loadDB();
      db2 = eliminarAlumnoDeDB(db2, id);
      saveDB(db2);
      showToast(`🗑️ "${alumno.nombre}" eliminado`);
      renderLista();
    }
  );
}

// ── Foto ──────────────────────────────────────────────────────
function onFotoSeleccionada(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    // Redimensionar
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 200;
      const ratio = Math.min(MAX / img.width, MAX / img.height);
      canvas.width  = img.width  * ratio;
      canvas.height = img.height * ratio;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      fotoTemporal = canvas.toDataURL('image/jpeg', 0.8);
      actualizarPreviewFoto(fotoTemporal);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function abrirUrlFoto() {
  const url = prompt('URL de la foto:');
  if (!url) return;
  fotoTemporal = url;
  actualizarPreviewFoto(url);
}

function quitarFoto() {
  fotoTemporal = '';
  actualizarPreviewFoto('');
}

function actualizarPreviewFoto(src) {
  const img  = document.getElementById('avatarPreviewImg');
  const txt  = document.getElementById('avatarPreviewText');
  const btn  = document.getElementById('btnQuitarFoto');
  if (src) {
    img.src          = src;
    img.style.display = 'block';
    txt.style.display = 'none';
    btn.style.display = 'inline-flex';
  } else {
    img.style.display = 'none';
    txt.style.display = 'block';
    btn.style.display = 'none';
  }
}

// ── Grupo inline ──────────────────────────────────────────────
function toggleNuevoGrupoInline() {
  const el = document.getElementById('nuevoGrupoInline');
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
  if (el.style.display === 'block') document.getElementById('fNuevoGrupoNombre').focus();
}

function crearGrupoInline() {
  const nombre = document.getElementById('fNuevoGrupoNombre').value.trim();
  const nivel  = document.getElementById('fNuevoGrupoNivel').value;
  if (!nombre) { showToast('⚠️ Nombre obligatorio', 'toast-error'); return; }
  const db = loadDB();
  if (db.grupos.some(g => g.nombre.toLowerCase() === nombre.toLowerCase())) {
    showToast('⚠️ Ya existe ese grupo', 'toast-error'); return;
  }
  const nuevo = { id: generarId('gru'), nombre, nivel, pista: 1, alumnos: [], creadoEn: new Date().toISOString() };
  db.grupos.push(nuevo);
  saveDB(db);
  poblarSelectGrupos();
  document.getElementById('fGrupo').value = nuevo.id;
  document.getElementById('fNuevoGrupoNombre').value = '';
  document.getElementById('nuevoGrupoInline').style.display = 'none';
  showToast(`✅ Grupo "${nombre}" creado`);
}

// ── Expandir card ─────────────────────────────────────────────
function toggleCard(id) {
  const card = document.querySelector(`.item-card[data-id="${id}"]`);
  if (!card) return;
  document.querySelectorAll('.item-card.expanded').forEach(c => { if (c !== card) c.classList.remove('expanded'); });
  card.classList.toggle('expanded');
  if (card.classList.contains('expanded')) renderCobrosAlumno(id, card);
}

// ── Bloque cobros en ficha ────────────────────────────────────
function renderCobrosAlumno(alumnoId, card) {
  const db        = loadDB();
  const mesActual = new Date().toISOString().slice(0, 7);
  const cobros    = (db.cobros || []).filter(c => c.alumnoId === alumnoId)
    .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  const pagoMes = cobros.find(c => c.mes === mesActual);
  let estadoHtml = '';
  if (pagoMes) {
    const tipos = { mensual: '✓ Pagado', bono: '🎟 Bono', libre: '€ Libre', matricula: '📋 Matrícula' };
    estadoHtml = `<span class="badge" style="background:var(--verde-suave);color:var(--verde-dark)">${tipos[pagoMes.tipo] || '✓ Pagado'} ${pagoMes.importe ? pagoMes.importe+'€' : ''}</span>`;
  } else {
    estadoHtml = `<a href="cobros.html" class="badge" style="background:var(--azul-suave);color:var(--azul)">＋ Registrar cobro →</a>`;
  }

  const historial = cobros.slice(0, 4).map(c => {
    const fecha = c.fecha ? new Date(c.fecha+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}) : '—';
    const tipos = { mensual:'📅', bono:'🎟', libre:'€', matricula:'📋' };
    return `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--gris-5);font-size:0.82rem;">
      <span>${tipos[c.tipo]||'💰'}</span>
      <span style="flex:1;color:var(--gris-2)">${fecha}</span>
      <span style="font-weight:700;color:var(--verde-dark)">${c.importe ? c.importe+'€' : '—'}</span>
    </div>`;
  }).join('');

  const bloque = card.querySelector('.cobros-bloque');
  if (bloque) {
    bloque.innerHTML = `
      <div style="font-size:0.70rem;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:var(--gris-3);margin-bottom:6px;">💰 Cobros</div>
      <div style="margin-bottom:8px">${estadoHtml}</div>
      ${historial || '<div style="font-size:0.8rem;color:var(--gris-3)">Sin cobros registrados</div>'}
      ${cobros.length > 4 ? `<a href="cobros.html" style="font-size:0.78rem;color:var(--azul);font-weight:600;">Ver todos →</a>` : ''}`;
  }
}

// ── Render lista ──────────────────────────────────────────────
function renderLista() {
  const db     = loadDB();
  const filtro = document.getElementById('searchInput').value.trim().toLowerCase();
  const lista  = document.getElementById('listaAlumnos');

  let alumnos = [...db.alumnos].sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));

  if (filtro) {
    const palabras = filtro.split(/\s+/).filter(Boolean);
    alumnos = alumnos.filter(a => {
      const grupo = getGrupoPorId(db, a.grupoId);
      const texto = [a.nombre, a.nivel, a.email, a.telefono, grupo ? grupo.nombre : ''].join(' ').toLowerCase();
      return palabras.every(p => texto.includes(p));
    });
  }

  document.getElementById('sectionCount').textContent =
    `${db.alumnos.length} alumno${db.alumnos.length !== 1 ? 's' : ''}`;

  if (db.alumnos.length === 0) {
    lista.innerHTML = `<div class="empty-state">
      <div class="empty-icon">👤</div>
      <p>Aún no hay alumnos.<br>Pulsa <strong>＋</strong> para añadir el primero.</p>
    </div>`; return;
  }

  if (alumnos.length === 0 && filtro) {
    lista.innerHTML = `<div class="empty-state">
      <div class="empty-icon">🔍</div>
      <p>Sin resultados para "<strong>${escHtml(filtro)}</strong>"</p>
    </div>`; return;
  }

  lista.innerHTML = alumnos.map(a => {
    const grupo = getGrupoPorId(db, a.grupoId);
    const { iniciales, color } = avatarIniciales(a.nombre);
    const avatarHtml = a.avatar
      ? `<img src="${escHtml(a.avatar)}" style="width:42px;height:42px;border-radius:12px;object-fit:cover;">`
      : `<div class="avatar" style="background:${color}">${iniciales}</div>`;
    const nivelBadge = `<span class="badge badge-${(a.nivel||'ninguno').toLowerCase()}">${a.nivel||'Ninguno'}</span>`;
    const grupoText  = grupo ? escHtml(grupo.nombre) : '<span style="color:var(--gris-3)">Sin grupo</span>';

    // Campos expandidos
    const edad = a.fechaNac ? (() => {
      const diff = Date.now() - new Date(a.fechaNac).getTime();
      return Math.floor(diff / (365.25*24*3600*1000)) + ' años';
    })() : '—';

    const fields = [
      ['Nivel',     nivelBadge],
      ['Grupo',     grupo ? escHtml(grupo.nombre) : '—'],
      ['Teléfono',  a.telefono || '—'],
      ['Email',     a.email ? `<a href="mailto:${escHtml(a.email)}" style="color:var(--azul)">${escHtml(a.email)}</a>` : '—'],
      ['Edad',      edad],
      ['Notas',     a.notas ? escHtml(a.notas) : '—'],
    ];

    return `<div class="item-card" data-id="${a.id}">
      <div class="card-compact" onclick="toggleCard('${a.id}')">
        ${avatarHtml}
        <div class="card-info">
          <div class="card-name">${escHtml(a.nombre)}</div>
          <div class="card-meta">${nivelBadge} · ${grupoText}</div>
        </div>
        <span class="chevron">▾</span>
      </div>
      <div class="card-expanded">
        <div class="card-fields">
          ${fields.map(([l,v]) => `<div class="field-item"><div class="field-label">${l}</div><div class="field-value">${v}</div></div>`).join('')}
        </div>
        <div class="cobros-bloque" style="background:var(--fondo);border-radius:var(--radio-sm);padding:10px 12px;margin:8px 0;border:1px solid var(--gris-5);">
          <div style="font-size:0.78rem;color:var(--gris-3)">Cargando cobros…</div>
        </div>
        <div class="card-actions">
          <button class="btn btn-secondary btn-sm" onclick="abrirModal('${a.id}')">✏️ Editar</button>
          <button class="btn btn-danger-ghost btn-sm" onclick="pedirEliminar('${a.id}')">🗑️ Eliminar</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ── Enter en nombre ───────────────────────────────────────────
document.getElementById('fNombre').addEventListener('keydown', e => {
  if (e.key === 'Enter') guardarAlumno();
});

renderLista();
