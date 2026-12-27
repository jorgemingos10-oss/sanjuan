/**
 * Renderizador reutilizable de tarjetas de día del cronograma
 * Usado por la página principal y la página de invitación (dia-08).
 */

export function buildMapsUrl(lugar) {
  const normalized = String(lugar).toLowerCase();
  const query = normalized.includes("huánuco") || normalized.includes("huanuco")
    ? `${lugar}, Perú`
    : `${lugar}, Huánuco, Perú`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function renderDayPanel(dia, dayIndex = 0, { showExportButton = true } = {}) {
  const actividadesHtml = dia.actividades
    .map(
      (item) => `
      <article class="activity-card">
        <span class="activity-dot" aria-hidden="true"></span>
        <div class="activity-top">
          <span class="time-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            ${item.hora}
          </span>
          <span class="moment-tag ${item.categoria}">${item.etiquetaCategoria}</span>
        </div>
        <h4 class="activity-title">${item.actividad}</h4>
        <div class="activity-location-row">
          <div class="activity-location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span><strong>Lugar:</strong> ${item.lugar}</span>
          </div>
          <a class="maps-link" href="${buildMapsUrl(item.lugar)}" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            Mapa
          </a>
        </div>
      </article>
    `
    )
    .join("");

  const exportButtonHtml = showExportButton
    ? `
      <button type="button" class="btn-export-day" data-export-day="${dayIndex}" title="Exportar imagen PNG de ${dia.fechaCompleta}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
        <span>Exportar imagen</span>
      </button>
    `
    : "";

  return `
    <section class="day-panel" id="${dia.id}" role="tabpanel" aria-label="${dia.fechaCompleta} - ${dia.titulo}">
      <div class="day-header-card">
        <div class="day-header-top">
          <span class="day-date-pill">${dia.diaSemana} · ${dia.fechaCompleta}</span>
          <div class="day-header-meta">
            <span class="day-count-badge">${dia.actividades.length} actividades programadas</span>
            ${exportButtonHtml}
          </div>
        </div>
        <h3 class="day-main-title">${dia.titulo}</h3>

        <div class="mayordomos-grid" aria-label="Mayordomos del día">
          <div class="mayordomo-box">
            <div class="mayordomo-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div>
              <div class="mayordomo-label">Mayordomos</div>
              <div class="mayordomo-role">${dia.mayordomos.comidasTitulo}</div>
              <div class="mayordomo-detail">${dia.mayordomos.comidasDetalle}</div>
            </div>
          </div>

          <div class="mayordomo-box">
            <div class="mayordomo-icon band-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
            </div>
            <div>
              <div class="mayordomo-label">Mayordomos · Música</div>
              <div class="mayordomo-role">${dia.mayordomos.bandaTitulo}</div>
              <div class="mayordomo-detail">${dia.mayordomos.bandaDetalle}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="timeline" aria-label="Hora y actividad">
        ${actividadesHtml}
      </div>
    </section>
  `;
}
