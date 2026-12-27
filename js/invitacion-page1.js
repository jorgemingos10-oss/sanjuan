import { exportSingleDayImage } from "./export-image.js";
import { setupMusicPlayer } from "./music-player.js";
import { renderDayPanel } from "./schedule-renderer.js";

const ASSET_BASE = "../../";
const TARGET_DAY_ID = "dia-08";

const scheduleContainerEl = document.getElementById("scheduleContainer");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function setupLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  if (!lightbox || !lightboxImg || !lightboxClose) return;

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Imagen ampliada";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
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

function setupShareButton(dia, evento) {
  const btnShare = document.getElementById("btnShare");
  if (!btnShare) return;

  btnShare.addEventListener("click", async () => {
    const titulo = evento
      ? `Invitación al 1er día de Baile · ${evento.cuadrilla}`
      : "Invitación al 1er día de Baile · Cuadrilla San Juan I Lealtad";
    const texto = dia
      ? `Te invitamos al ${dia.titulo} (${dia.diaSemana} ${dia.fechaCompleta}) de la Cuadrilla San Juan I Lealtad.`
      : "Te invitamos al 1er día de Baile de la Cuadrilla San Juan I Lealtad.";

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
      showToast("Enlace de invitación copiado");
    } catch {
      showToast("Listo para compartir desde tu navegador");
    }
  });
}

async function init() {
  setupLightbox();
  setupMusicPlayer({ onNotify: showToast });

  try {
    const response = await fetch(`${ASSET_BASE}data/cronograma.json`, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const evento = data.evento;
    const diaIndex = (data.dias || []).findIndex((d) => d.id === TARGET_DAY_ID);
    const dia = diaIndex >= 0 ? data.dias[diaIndex] : null;

    if (!dia) {
      throw new Error(`No se encontró el día con id "${TARGET_DAY_ID}".`);
    }

    setupShareButton(dia, evento);

    const footerGratitude = document.getElementById("footerGratitude");
    if (footerGratitude && evento?.agradecimiento) {
      footerGratitude.textContent = evento.agradecimiento;
    }

    scheduleContainerEl.innerHTML = renderDayPanel(dia, diaIndex, { showExportButton: true });

    const exportBtn = scheduleContainerEl.querySelector("[data-export-day]");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        exportSingleDayImage(dia, evento, exportBtn, showToast, ASSET_BASE);
      });
    }
  } catch (err) {
    console.error("Error al cargar el cronograma del día 08:", err);
    setupShareButton(null, null);
    scheduleContainerEl.innerHTML = `
      <div class="status-card">
        <strong>No se pudo cargar el cronograma del 1er Día de Baile</strong>
        <p>
          Abre esta invitación desde <strong>GitHub Pages</strong> o usando un servidor local
          (<em>Live Server</em>) para cargar los datos de <code>data/cronograma.json</code>.
        </p>
      </div>
    `;
  }
}

init();
