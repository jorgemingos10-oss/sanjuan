import { exportSingleDayImage, exportAllDaysImage } from "./export-image.js";
import { setupMusicPlayer } from "./music-player.js";
import { buildMapsUrl, renderDayPanel } from "./schedule-renderer.js";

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

async function init() {
  buildPennants();
  setupLightbox();
  setupShareButton();
  setupControls();
  setupMusicPlayer({ onNotify: showToast });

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
