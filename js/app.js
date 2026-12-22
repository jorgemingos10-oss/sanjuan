import { exportSingleDayImage, exportAllDaysImage } from "./export-image.js";

const state = {
  evento: null,
  ubicaciones: [],
  dias: [],
  activeDayIndex: 0,
  showAllDays: false
};

const dayTabsEl = document.getElementById("dayTabs");
const scheduleContainerEl = document.getElementById("scheduleContainer");
const locationsListEl = document.getElementById("locationsList");
const btnViewSingle = document.getElementById("btnViewSingle");
const btnViewAll = document.getElementById("btnViewAll");
const btnExportDay = document.getElementById("btnExportDay");
const btnExportDayLabel = document.getElementById("btnExportDayLabel");
const btnExportAll = document.getElementById("btnExportAll");
const btnExportAllLabel = document.getElementById("btnExportAllLabel");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function buildMapsUrl(lugar) {
  const query = lugar.toLowerCase().includes("huánuco")
    ? `${lugar}, Perú`
    : `${lugar}, Huánuco, Perú`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function renderEventMetadata(evento, dias) {
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  };

  setText("brandTitle", evento.cuadrillaCorta);
  setText("brandSubtitle", `${evento.danza} · ${evento.anio}`);
  setText("heroKicker", evento.cofradia);
  setText("heroTitle", evento.cuadrilla);
  setText("heroSubtitle", evento.subtitulo);
  setText("heroDates", evento.rangoFechas);
  setText("heroNeighborhood", evento.barrio);
  setText("heroDaysCount", `${dias.length} Días de Tradición y Fe`);
  setText("footerTitle", evento.cuadrilla);
  setText("footerGratitude", evento.agradecimiento);
  setText("footerCopy", `Cronograma Oficial · ${evento.rangoFechas} · Huánuco, Perú`);
}

function renderLocations(ubicaciones) {
  if (!locationsListEl || !ubicaciones.length) return;

  locationsListEl.innerHTML = ubicaciones
    .map(
      (ub) => `
      <div class="location-item">
        <div class="location-item-title">${ub.nombre}</div>
        <p class="location-item-note">${ub.descripcion}</p>
        <div class="location-item-actions">
          <a class="maps-link" href="${buildMapsUrl(ub.nombre)}" target="_blank" rel="noopener noreferrer">
            Abrir en Google Maps
          </a>
          <button type="button" class="btn-mini" data-copy="${ub.textoCopiar || ub.nombre}">Copiar dirección</button>
        </div>
      </div>
    `
    )
    .join("");

  locationsListEl.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Dirección copiada: ${text}`);
      } catch {
        showToast(text);
      }
    });
  });
}

function renderDayPanel(dia, dayIndex) {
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

  return `
    <section class="day-panel" id="${dia.id}" role="tabpanel" aria-label="${dia.fechaCompleta} - ${dia.titulo}">
      <div class="day-header-card">
        <div class="day-header-top">
          <span class="day-date-pill">${dia.diaSemana} · ${dia.fechaCompleta}</span>
          <div class="day-header-meta">
            <span class="day-count-badge">${dia.actividades.length} actividades programadas</span>
            <button type="button" class="btn-export-day" data-export-day="${dayIndex}" title="Exportar imagen PNG de ${dia.fechaCompleta}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <span>Exportar imagen</span>
            </button>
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

function renderTabs() {
  dayTabsEl.innerHTML = state.dias
    .map(
      (dia, index) => `
      <button
        type="button"
        class="day-tab"
        role="tab"
        id="tab-${dia.id}"
        aria-controls="${dia.id}"
        aria-selected="${!state.showAllDays && state.activeDayIndex === index ? "true" : "false"}"
        data-index="${index}"
      >
        <div class="day-tab-top">
          <span class="day-tab-badge">${dia.etiqueta}</span>
          <span class="day-tab-weekday">${dia.diaSemana}</span>
        </div>
        <span class="day-tab-date">${dia.fechaCorta} ${state.evento.anio}</span>
        <span class="day-tab-name">${dia.titulo}</span>
      </button>
    `
    )
    .join("");

  dayTabsEl.querySelectorAll(".day-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeDayIndex = Number(btn.dataset.index);
      state.showAllDays = false;
      syncView();
    });
  });
}

function renderSchedule() {
  if (state.showAllDays) {
    scheduleContainerEl.innerHTML = state.dias.map((dia, idx) => renderDayPanel(dia, idx)).join("");
  } else {
    scheduleContainerEl.innerHTML = renderDayPanel(state.dias[state.activeDayIndex], state.activeDayIndex);
  }

  scheduleContainerEl.querySelectorAll("[data-export-day]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-export-day"));
      exportSingleDayImage(state.dias[idx], state.evento, btn, showToast);
    });
  });
}

function syncView() {
  if (!state.dias.length) return;

  btnViewSingle.setAttribute("aria-pressed", String(!state.showAllDays));
  btnViewAll.setAttribute("aria-pressed", String(state.showAllDays));
  dayTabsEl.style.display = state.showAllDays ? "none" : "grid";

  const currentDay = state.dias[state.activeDayIndex];
  if (btnExportDay && btnExportDayLabel) {
    btnExportDay.style.display = state.showAllDays ? "none" : "inline-flex";
    btnExportDayLabel.textContent = `Exportar ${currentDay.fechaCorta} (PNG)`;
  }

  if (btnExportAll && btnExportAllLabel) {
    if (state.showAllDays) {
      btnExportAll.className = "btn-export";
      btnExportAllLabel.textContent = `Exportar los ${state.dias.length} días (PNG)`;
    } else {
      btnExportAll.className = "btn-export-secondary";
      btnExportAllLabel.textContent = `Exportar ${state.dias.length} días (PNG)`;
    }
  }

  renderTabs();
  renderSchedule();
}

function buildPennants() {
  const group = document.getElementById("pennantsGroup");
  if (!group) return;
  const colors = ["#d92626", "#f59e0b", "#1e88d6", "#16a34a", "#f5cc5c"];
  const count = 34;
  const step = 1200 / count;
  let html = "";
  for (let i = 0; i < count; i++) {
    const x1 = i * step + 4;
    const x2 = (i + 1) * step - 4;
    const xm = (x1 + x2) / 2;
    const t = xm / 1200;
    const yTop = 4 + 4 * t * (1 - t) * 14;
    const yTip = yTop + 21;
    const color = colors[i % colors.length];
    html += `<polygon points="${x1.toFixed(1)},${yTop.toFixed(1)} ${x2.toFixed(1)},${yTop.toFixed(1)} ${xm.toFixed(1)},${yTip.toFixed(1)}" fill="${color}" opacity="0.92" />`;
  }
  group.innerHTML = html;
}

function startCountdown(evento) {
  const startDate = new Date(evento.inicioISO).getTime();
  const endDate = new Date(evento.finISO).getTime();
  const labelEl = document.getElementById("countdownLabel");
  const gridEl = document.getElementById("countdownGrid");
  const dEl = document.getElementById("cdDays");
  const hEl = document.getElementById("cdHours");
  const mEl = document.getElementById("cdMins");
  const sEl = document.getElementById("cdSecs");

  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const now = Date.now();
    if (now < startDate) {
      const diff = startDate - now;
      dEl.textContent = pad(Math.floor(diff / 86400000));
      hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
      mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
      sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
    } else if (now <= endDate) {
      labelEl.textContent = `¡La festividad ${evento.cuadrillaCorta} ${evento.anio} está en curso!`;
      gridEl.style.display = "none";
    } else {
      labelEl.textContent = `Festividad ${evento.rangoFechas} · ¡Viva ${evento.cuadrillaCorta}!`;
      gridEl.style.display = "none";
    }
  }

  tick();
  setInterval(tick, 1000);
}

function setupLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Imagen ampliada";
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    const handler = () => openLightbox(el.dataset.lightboxSrc, el.dataset.lightboxCaption);
    el.addEventListener("click", handler);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handler();
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

function setupShareButton() {
  const btnShare = document.getElementById("btnShare");
  if (!btnShare) return;

  btnShare.addEventListener("click", async () => {
    const titulo = state.evento
      ? `Cronograma ${state.evento.anio} · ${state.evento.cuadrilla}`
      : "Cronograma 2027 · Cuadrilla San Juan I Lealtad";
    const texto = state.evento
      ? `Cronograma oficial de baile de los ${state.evento.danza} - ${state.evento.cuadrilla} (${state.evento.rangoFechas}).`
      : "Cronograma oficial de baile de los Negritos de Huánuco - Cuadrilla San Juan I Lealtad.";

    const shareData = { title: titulo, text: texto, url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Enlace copiado para compartir");
    } catch {
      showToast("Listo para compartir desde tu navegador");
    }
  });
}

function setupControls() {
  btnViewSingle.addEventListener("click", () => {
    state.showAllDays = false;
    syncView();
  });

  btnViewAll.addEventListener("click", () => {
    state.showAllDays = true;
    syncView();
  });

  if (btnExportDay) {
    btnExportDay.addEventListener("click", () => {
      exportSingleDayImage(state.dias[state.activeDayIndex], state.evento, btnExportDay, showToast);
    });
  }

  if (btnExportAll) {
    btnExportAll.addEventListener("click", () => {
      exportAllDaysImage(state.dias, state.evento, btnExportAll, showToast);
    });
  }
}

function setupMusicPlayer() {
  const audio = document.getElementById("bgMusic");
  const player = document.getElementById("musicPlayer");
  const btnHeader = document.getElementById("btnMusicHeader");
  const btnHeaderLabel = document.getElementById("btnMusicHeaderLabel");
  const btnPlay = document.getElementById("btnMusicPlay");
  const btnMute = document.getElementById("btnMusicMute");
  const btnCollapse = document.getElementById("btnMusicCollapse");
  const timeEl = document.getElementById("musicTime");
  const progressBar = document.getElementById("musicProgress");
  const progressFill = document.getElementById("musicProgressFill");

  if (!audio || !player) return;

  audio.volume = 0.7;
  let userPaused = false;
  let unlockListenersActive = false;

  const formatTime = (secs) => {
    if (!Number.isFinite(secs) || secs < 0) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  function removeUnlockListeners() {
    if (!unlockListenersActive) return;
    unlockListenersActive = false;
    player.classList.remove("is-waiting-autoplay");
    ["pointerdown", "touchstart", "keydown"].forEach((evt) => {
      window.removeEventListener(evt, onFirstInteraction, true);
    });
  }

  function onFirstInteraction(e) {
    if (userPaused) {
      removeUnlockListeners();
      return;
    }
    // Si el primer toque es sobre los propios controles de música, dejar que su manejador actúe
    if (e.target && e.target.closest && e.target.closest("#btnMusicHeader, #btnMusicPlay, #btnMusicMute, #btnMusicCollapse")) {
      removeUnlockListeners();
      return;
    }
    audio.play()
      .then(() => {
        removeUnlockListeners();
      })
      .catch(() => {
        // Mantener a la espera de un gesto válido (ej. click o toque)
      });
  }

  function armAutoplayOnInteraction() {
    if (unlockListenersActive || userPaused) return;
    unlockListenersActive = true;
    player.classList.add("is-waiting-autoplay");
    ["pointerdown", "touchstart", "keydown"].forEach((evt) => {
      window.addEventListener(evt, onFirstInteraction, { capture: true, passive: true });
    });
  }

  async function tryAutoplay() {
    if (userPaused) return;
    try {
      await audio.play();
      removeUnlockListeners();
    } catch {
      // El navegador bloqueó el autoplay inicial: se activará automáticamente en la primera interacción
      armAutoplayOnInteraction();
    }
  }

  function syncPlayState() {
    const playing = !audio.paused && !audio.ended;
    player.classList.toggle("is-playing", playing);
    if (playing) {
      removeUnlockListeners();
    }
    if (btnPlay) {
      btnPlay.setAttribute("aria-pressed", String(playing));
      btnPlay.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música de los Negritos de Huánuco");
    }
    if (btnHeader) {
      btnHeader.classList.toggle("is-playing", playing);
      btnHeader.setAttribute("aria-pressed", String(playing));
      btnHeader.title = playing ? "Pausar música tradicional" : "Reproducir música tradicional";
    }
    if (btnHeaderLabel) {
      btnHeaderLabel.textContent = playing ? "Pausar" : "Música";
    }
  }

  async function togglePlay() {
    removeUnlockListeners();
    if (audio.paused) {
      userPaused = false;
      try {
        await audio.play();
        if (player.classList.contains("is-collapsed")) {
          player.classList.remove("is-collapsed");
        }
      } catch (err) {
        console.error("No se pudo reproducir el audio:", err);
        showToast("No se pudo reproducir la música.");
      }
    } else {
      userPaused = true;
      audio.pause();
    }
  }

  function updateProgress() {
    const duration = audio.duration || 0;
    const current = audio.currentTime || 0;
    const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
    if (timeEl) timeEl.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  }

  if (btnHeader) btnHeader.addEventListener("click", togglePlay);
  if (btnPlay) btnPlay.addEventListener("click", togglePlay);

  if (btnMute) {
    btnMute.addEventListener("click", () => {
      audio.muted = !audio.muted;
      btnMute.classList.toggle("is-muted", audio.muted);
      btnMute.setAttribute("aria-pressed", String(audio.muted));
      btnMute.setAttribute("aria-label", audio.muted ? "Activar sonido" : "Silenciar sonido");
    });
  }

  if (btnCollapse) {
    btnCollapse.addEventListener("click", () => {
      player.classList.toggle("is-collapsed");
    });
  }

  if (progressBar) {
    const seekAtClientX = (clientX) => {
      const rect = progressBar.getBoundingClientRect();
      if (!rect.width || !audio.duration) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audio.duration;
      updateProgress();
    };

    progressBar.addEventListener("click", (e) => seekAtClientX(e.clientX));
    progressBar.addEventListener("keydown", (e) => {
      if (!audio.duration) return;
      if (e.key === "ArrowRight") {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        updateProgress();
      } else if (e.key === "ArrowLeft") {
        audio.currentTime = Math.max(0, audio.currentTime - 5);
        updateProgress();
      }
    });
  }

  audio.addEventListener("play", syncPlayState);
  audio.addEventListener("pause", syncPlayState);
  audio.addEventListener("ended", syncPlayState);
  audio.addEventListener("loadedmetadata", updateProgress);
  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("error", () => {
    showToast("No se encontró el archivo de audio.");
  });

  syncPlayState();
  updateProgress();
  tryAutoplay();
}

async function init() {
  buildPennants();
  setupLightbox();
  setupShareButton();
  setupControls();
  setupMusicPlayer();

  try {
    const response = await fetch("data/cronograma.json", { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    state.evento = data.evento;
    state.ubicaciones = data.ubicaciones || [];
    state.dias = data.dias || [];

    renderEventMetadata(state.evento, state.dias);
    renderLocations(state.ubicaciones);
    startCountdown(state.evento);
    syncView();
  } catch (err) {
    console.error("Error al cargar data/cronograma.json:", err);
    scheduleContainerEl.innerHTML = `
      <div class="status-card">
        <strong>No se pudo cargar el cronograma (data/cronograma.json)</strong>
        <p>
          Abre el sitio desde <strong>GitHub Pages</strong> o usando un servidor local
          (por ejemplo, la extensión <em>Live Server</em>) para cargar el archivo JSON.
        </p>
      </div>
    `;
  }
}

init();
