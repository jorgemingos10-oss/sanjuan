/**
 * Reproductor de música tradicional reutilizable (<audio id="bgMusic">)
 * Soporta reproducción automática con desbloqueo en la primera interacción,
 * sincronización con el botón de cabecera y controles flotantes.
 */
export function setupMusicPlayer({ onNotify = () => {} } = {}) {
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
    if (
      e.target &&
      e.target.closest &&
      e.target.closest("#btnMusicHeader, #btnMusicPlay, #btnMusicMute, #btnMusicCollapse")
    ) {
      removeUnlockListeners();
      return;
    }
    audio
      .play()
      .then(() => {
        removeUnlockListeners();
      })
      .catch(() => {
        // Mantener a la espera de un gesto válido del usuario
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
        onNotify("No se pudo reproducir la música.");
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
    onNotify("No se encontró el archivo de audio.");
  });

  syncPlayState();
  updateProgress();
  tryAutoplay();
}
