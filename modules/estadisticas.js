/* ============================================================
   ESTADISTICAS.JS — Escuela de Pádel V16
   ============================================================ */

let periodoActivo = 'mes';
let tabStats      = 'general';

const PER_PNG = {
  semana:    '../icons/nav/per_semana.png',
  mes:       '../icons/nav/per_mes.png',
  trimestre: '../icons/nav/per_trimestre.png',
  anio:      '../icons/nav/per_anio.png',
};

function getFechaDesde() {
  const hoy = new Date();
  if (periodoActivo === 'semana') {
    const d = new Date(hoy); d.setDate(hoy.getDate() - 7); return d.toISOString().slice(0,10);
  }
  if (periodoActivo === 'mes') {
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().slice(0,10);
  }
  if (periodoActivo === 'trimestre') {
    const d = new Date(hoy); d.setMonth(hoy.getMonth() - 3); return d.toISOString().slice(0,10);
  }
  // año
  return new Date(hoy.getFullYear(), 0, 1).toISOString().slice(0,10);
}

function setPeriodo(p) {
  periodoActivo = p;
  document.querySelectorAll('.periodo-btn').forEach(b => b.classList.toggle('active', b.dataset.periodo === p));
  renderStats();
}

function setTabStats(t) {
  tabStats = t;
  document.querySelectorAll('.tab-stats-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  document.querySelectorAll('.stats-section').forEach(s => s.style.display = 'none');
  const sec = document.getElementById(`stats_${t}`);
  if (sec) sec.style.display = 'block';
  renderStats();
}

function renderStats() {
  const db    = loadDB();
  const desde = getFechaDesde();
  const clases = db.clases.filter(c => c.fecha >= desde);
  const torneos = db.torneos.filter(t => (t.fecha||'') >= desde);

  if (tabStats === 'general')    renderGeneral(db, clases, torneos, desde);
  if (tabStats === 'alumnos')    renderAlumnos(db, clases, desde);
  if (tabStats === 'grupos')     renderGrupos(db, clases, desde);
  if (tabStats === 'ejercicios') renderEjercicios(db, clases, desde);
  if (tabStats === 'clases')     renderClasesStats(db, clases, desde);
  if (tabStats === 'torneos')    renderTorneosStats(db, torneos, desde);
}

function renderGeneral(db, clases, torneos, desde) {
  const el = document.getElementById('stats_general');
  if (!el) return;
  const realizadas   = clases.filter(c => c.estado === 'Realizada');
  const totalAsist   = realizadas.reduce((s,c) => s + (c.asistentes||[]).length, 0);
  const totalPosible = realizadas.reduce((c, cl) => {
    const g = getGrupoPorId(db, cl.grupoId);
    return c + (g ? g.alumnos.length : 0);
  }, 0);
  const pctAsist = totalPosible > 0 ? ((totalAsist/totalPosible)*100).toFixed(1) : 0;

  el.innerHTML = `
    <div class="stats-grid" style="margin-bottom:16px;">
      ${statCard('👥','Alumnos',db.alumnos.length,'var(--azul)')}
      ${statCard('🎾','Grupos',db.grupos.length,'var(--verde)')}
      ${statCard('📅','Clases realizadas',realizadas.length,'var(--naranja)')}
      ${statCard('🏆','Torneos',torneos.length,'var(--morado)')}
    </div>
    <div style="background:var(--blanco);border-radius:var(--radio);box-shadow:var(--sombra-sm);padding:14px;margin-bottom:14px;">
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;margin-bottom:8px;">📊 Asistencia media: ${pctAsist}%</div>
      <div style="height:8px;background:var(--gris-5);border-radius:8px;overflow:hidden;">
        <div style="height:100%;width:${pctAsist}%;background:linear-gradient(90deg,var(--azul),var(--verde));border-radius:8px;"></div>
      </div>
    </div>
    ${renderRankingAsistencia(db, clases)}
    ${renderRankingVictorias(db)}`;
}

function statCard(ico, label, valor, color) {
  return `<div class="stat-card" style="border-left:4px solid ${color};">
    <div class="stat-icon">${ico}</div>
    <div class="stat-value">${valor}</div>
    <div class="stat-label">${label}</div>
  </div>`;
}

function renderRankingAsistencia(db, clases) {
  const realizadas = clases.filter(c => c.estado==='Realizada');
  const stats = {};
  db.alumnos.forEach(a => { stats[a.id] = { nombre:a.nombre, asistidas:0, posibles:0 }; });
  realizadas.forEach(c => {
    const g = getGrupoPorId(db, c.grupoId);
    if (!g) return;
    g.alumnos.forEach(aid => { if(stats[aid]) stats[aid].posibles++; });
    (c.asistentes||[]).forEach(aid => { if(stats[aid]) stats[aid].asistidas++; });
  });
  const ranking = Object.values(stats)
    .filter(s => s.posibles > 0)
    .map(s => ({ ...s, pct: (s.asistidas/s.posibles*100).toFixed(1) }))
    .sort((a,b) => b.pct - a.pct)
    .slice(0, 10);
  if (!ranking.length) return '';
  return `<div style="background:var(--blanco);border-radius:var(--radio);box-shadow:var(--sombra-sm);padding:14px;margin-bottom:14px;">
    <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;margin-bottom:10px;">🏅 Top asistencia</div>
    ${ranking.map((a,i) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--gris-5);">
      <span style="font-size:.8rem;color:var(--gris-3);width:18px">${i+1}</span>
      <span style="flex:1;font-size:.85rem;font-weight:500">${escHtml(a.nombre)}</span>
      <span style="font-size:.85rem;font-weight:700;color:var(--verde-dark)">${a.pct}%</span>
    </div>`).join('')}
  </div>`;
}

function renderRankingVictorias(db) {
  const stats = {};
  db.torneos.filter(t => t.estado==='Finalizado').forEach(t => {
    (t.participantes||[]).forEach(p => {
      if (!stats[p.nombre]) stats[p.nombre] = { pg:0, pp:0 };
      stats[p.nombre].pg += (p.pg||0);
      stats[p.nombre].pp += (p.pp||0);
    });
  });
  const ranking = Object.entries(stats)
    .map(([nombre, s]) => ({ nombre, ...s, total: s.pg+s.pp }))
    .filter(p => p.total >= 3)
    .map(p => ({ ...p, pct: (p.pg/p.total*100).toFixed(1) }))
    .sort((a,b) => b.pct - a.pct)
    .slice(0, 5);
  if (!ranking.length) return '';
  return `<div style="background:var(--blanco);border-radius:var(--radio);box-shadow:var(--sombra-sm);padding:14px;">
    <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;margin-bottom:10px;">👑 Top victorias (mín 3 partidos)</div>
    ${ranking.map((p,i) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--gris-5);">
      <span style="font-size:.8rem;color:var(--gris-3);width:18px">${i+1}</span>
      <span style="flex:1;font-size:.85rem;font-weight:500">${escHtml(p.nombre)}</span>
      <span style="font-size:.75rem;color:var(--gris-3)">${p.pg}/${p.total}</span>
      <span style="font-size:.85rem;font-weight:700;color:var(--azul)">${p.pct}%</span>
    </div>`).join('')}
  </div>`;
}

function renderAlumnos(db, clases, desde) {
  const el = document.getElementById('stats_alumnos');
  if (!el) return;
  const realizadas = clases.filter(c => c.estado==='Realizada');
  const stats = {};
  db.alumnos.forEach(a => {
    const grupo = getGrupoPorId(db, a.grupoId);
    stats[a.id] = { nombre:a.nombre, grupo: grupo?.nombre||'Sin grupo', asistidas:0, posibles:0 };
  });
  realizadas.forEach(c => {
    const g = getGrupoPorId(db, c.grupoId);
    if (!g) return;
    g.alumnos.forEach(aid => { if(stats[aid]) stats[aid].posibles++; });
    (c.asistentes||[]).forEach(aid => { if(stats[aid]) stats[aid].asistidas++; });
  });
  const lista = Object.values(stats).sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));
  el.innerHTML = lista.map(a => {
    const pct = a.posibles > 0 ? (a.asistidas/a.posibles*100).toFixed(1) : '—';
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--gris-5);">
      <div style="flex:1;">
        <div style="font-weight:600;font-size:.88rem;">${escHtml(a.nombre)}</div>
        <div style="font-size:.74rem;color:var(--gris-3)">${escHtml(a.grupo)}</div>
      </div>
      <span style="font-size:.88rem;font-weight:700;color:${pct>='75'?'var(--verde-dark)':pct<'50'?'var(--rojo)':'var(--amarillo)'}">${pct}${pct!=='—'?'%':''}</span>
    </div>`;
  }).join('') || '<div class="empty-state"><p>Sin datos</p></div>';
}

function renderGrupos(db, clases, desde) {
  const el = document.getElementById('stats_grupos');
  if (!el) return;
  el.innerHTML = db.grupos.map(g => {
    const cls      = clases.filter(c => c.grupoId === g.id && c.estado === 'Realizada');
    const alumnos  = getAlumnosPorGrupo(db, g.id);
    const totalA   = cls.reduce((s,c) => s+(c.asistentes||[]).length, 0);
    const posible  = cls.length * alumnos.length;
    const pct      = posible > 0 ? (totalA/posible*100).toFixed(1) : '—';
    return `<div style="background:var(--blanco);border-radius:var(--radio);box-shadow:var(--sombra-sm);padding:14px;margin-bottom:10px;">
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;">${escHtml(g.nombre)}</div>
      <div style="font-size:.78rem;color:var(--gris-3);margin:4px 0 8px">
        ${cls.length} clases · ${alumnos.length} alumnos · asistencia ${pct}${pct!=='—'?'%':''}
      </div>
    </div>`;
  }).join('') || '<div class="empty-state"><p>Sin grupos</p></div>';
}

function renderEjercicios(db, clases, desde) {
  const el = document.getElementById('stats_ejercicios');
  if (!el) return;
  const usos = {};
  clases.filter(c => c.estado==='Realizada').forEach(c => {
    (c.bloques||[]).forEach(b => {
      usos[b.ejercicioId] = (usos[b.ejercicioId]||0)+1;
    });
  });
  const top = Object.entries(usos)
    .map(([id,n]) => ({ n, ej: db.ejercicios.find(e=>e.id===id) }))
    .filter(x=>x.ej)
    .sort((a,b)=>b.n-a.n)
    .slice(0,15);

  el.innerHTML = top.map(x => `<div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--gris-5);">
    <span style="font-size:.72rem;background:var(--gris-5);padding:2px 7px;border-radius:8px;color:var(--gris-3)">${x.ej.categoria}</span>
    <span style="flex:1;font-size:.85rem;font-weight:500">${escHtml(x.ej.nombre)}</span>
    <span style="font-size:.88rem;font-weight:700;color:var(--azul)">${x.n}x</span>
  </div>`).join('') || '<div class="empty-state"><p>Sin datos de ejercicios</p></div>';
}

function renderClasesStats(db, clases, desde) {
  const el = document.getElementById('stats_clases');
  if (!el) return;
  const estados = {};
  clases.forEach(c => { estados[c.estado] = (estados[c.estado]||0)+1; });
  const total = clases.length;
  el.innerHTML = Object.entries(estados).map(([e,n]) =>
    `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--gris-5);">
      <span style="font-size:.88rem;font-weight:600">${e}</span>
      <span style="font-size:.88rem;font-weight:700">${n} <span style="color:var(--gris-3);font-weight:400">(${total?((n/total)*100).toFixed(0):0}%)</span></span>
    </div>`
  ).join('') || '<div class="empty-state"><p>Sin clases en este período</p></div>';
}

function renderTorneosStats(db, torneos, desde) {
  const el = document.getElementById('stats_torneos');
  if (!el) return;
  el.innerHTML = torneos.map(t => {
    const sorted = [...t.participantes].sort((a,b)=>b.pg-a.pg);
    return `<div style="background:var(--blanco);border-radius:var(--radio);box-shadow:var(--sombra-sm);padding:14px;margin-bottom:10px;">
      <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;">${escHtml(t.nombre)}</div>
      <div style="font-size:.78rem;color:var(--gris-3);margin:4px 0 8px">${t.tipo} · ${t.fecha||'—'}</div>
      ${sorted.slice(0,3).map((p,i)=>`<div style="font-size:.82rem;padding:3px 0;">${i===0?'🥇':i===1?'🥈':'🥉'} ${escHtml(p.nombre)} — ${p.pg||0}W/${p.pp||0}L</div>`).join('')}
    </div>`;
  }).join('') || '<div class="empty-state"><p>Sin torneos en este período</p></div>';
}

// ── Init ──────────────────────────────────────────────────────
renderStats();
