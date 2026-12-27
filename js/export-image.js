/**
 * Exportación del cronograma en formato imagen PNG (Canvas 2D)
 * Disponible por día individual y por los 4 días completos.
 */

function slugifyFilename(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loadCanvasImageSafe(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const probe = document.createElement("canvas");
        probe.width = 2;
        probe.height = 2;
        const pctx = probe.getContext("2d");
        pctx.drawImage(img, 0, 0, 2, 2);
        probe.toDataURL("image/png");
        resolve(img);
      } catch {
        // En modo file:// algunos navegadores bloquean lectura de píxeles locales
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function getCategoryColors(categoria) {
  switch (categoria) {
    case "devocion":
      return { bg: "rgba(200, 35, 51, 0.24)", border: "rgba(200, 35, 51, 0.55)", text: "#ff9ea8" };
    case "protocolo":
      return { bg: "rgba(30, 136, 214, 0.22)", border: "rgba(30, 136, 214, 0.5)", text: "#84ceff" };
    case "recorrido":
      return { bg: "rgba(22, 128, 60, 0.25)", border: "rgba(22, 128, 60, 0.55)", text: "#79eba4" };
    default:
      return { bg: "rgba(245, 204, 92, 0.16)", border: "rgba(245, 204, 92, 0.42)", text: "#f5cc5c" };
  }
}

function drawFestivePennantsOnCanvas(ctx, x, y, width, count) {
  const colors = ["#d92626", "#f59e0b", "#1e88d6", "#16a34a", "#f5cc5c"];
  const step = width / count;
  ctx.save();
  ctx.strokeStyle = "rgba(245, 204, 92, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + width / 2, y + 26, x + width, y);
  ctx.stroke();

  for (let i = 0; i < count; i++) {
    const x1 = x + i * step + 4;
    const x2 = x + (i + 1) * step - 4;
    const xm = (x1 + x2) / 2;
    const t = (xm - x) / width;
    const yTop = y + 4 * t * (1 - t) * 13;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x1, yTop);
    ctx.lineTo(x2, yTop);
    ctx.lineTo(xm, yTop + 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCrestMedallionOnCanvas(ctx, cx, cy, radius, escudoImg) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  const ringGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ringGrad.addColorStop(0, "#ffe89a");
  ringGrad.addColorStop(0.5, "#b87e14");
  ringGrad.addColorStop(1, "#f5cc5c");
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (escudoImg) {
    const size = radius * 2;
    ctx.drawImage(escudoImg, cx - radius, cy - radius, size, size);
  } else {
    const bgGrad = ctx.createRadialGradient(cx, cy - radius * 0.2, 6, cx, cy, radius);
    bgGrad.addColorStop(0, "#162d59");
    bgGrad.addColorStop(1, "#071022");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.strokeStyle = "#c82333";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#16803c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f5cc5c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(radius * 0.44)}px Cinzel, Georgia, serif`;
    ctx.fillText("SJ I", cx, cy - radius * 0.14);
    ctx.font = `700 ${Math.round(radius * 0.18)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = "#fbf7ee";
    ctx.fillText("LEALTAD", cx, cy + radius * 0.25);
    ctx.font = `700 ${Math.round(radius * 0.13)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = "#f5cc5c";
    ctx.fillText("HUÁNUCO", cx, cy + radius * 0.48);
  }
  ctx.restore();

  ctx.strokeStyle = "#071022";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawExportBackdrop(ctx, width, height) {
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "#060e1f");
  bg.addColorStop(0.5, "#0b1833");
  bg.addColorStop(1, "#060e1f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glow1 = ctx.createRadialGradient(width * 0.14, height * 0.08, 10, width * 0.14, height * 0.08, width * 0.45);
  glow1.addColorStop(0, "rgba(30, 136, 214, 0.18)");
  glow1.addColorStop(1, "rgba(30, 136, 214, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(width * 0.86, height * 0.14, 10, width * 0.86, height * 0.14, width * 0.42);
  glow2.addColorStop(0, "rgba(245, 204, 92, 0.14)");
  glow2.addColorStop(1, "rgba(245, 204, 92, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  const ribbon = ctx.createLinearGradient(0, 0, width, 0);
  ribbon.addColorStop(0, "#c82333");
  ribbon.addColorStop(0.22, "#f5cc5c");
  ribbon.addColorStop(0.45, "#16803c");
  ribbon.addColorStop(0.7, "#1e88d6");
  ribbon.addColorStop(0.88, "#f5cc5c");
  ribbon.addColorStop(1, "#c82333");
  ctx.fillStyle = ribbon;
  ctx.fillRect(0, 0, width, 10);

  ctx.strokeStyle = "rgba(245, 204, 92, 0.36)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 22, 26, width - 44, height - 48, 26);
  ctx.stroke();

  ctx.strokeStyle = "rgba(245, 204, 92, 0.15)";
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 32, 36, width - 64, height - 68, 20);
  ctx.stroke();
}

function drawPinIcon(ctx, x, y, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y - 3, 5.5, Math.PI, 0, false);
  ctx.lineTo(x, y + 7);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function downloadCanvasAsPng(canvas, filename) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("No se pudo generar el archivo PNG."));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve();
    }, "image/png");
  });
}

export async function exportSingleDayImage(dia, evento, triggerBtn, onNotify = () => {}, assetBase = "") {
  if (!dia) return;

  const labelSpan = triggerBtn ? triggerBtn.querySelector("span") : null;
  const originalText = labelSpan ? labelSpan.textContent : "";
  if (triggerBtn) triggerBtn.disabled = true;
  if (labelSpan) labelSpan.textContent = "Generando PNG...";

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const [fondoImg, escudoImg] = await Promise.all([
      loadCanvasImageSafe(`${assetBase}assets/fondo_san_juan.jpeg`),
      loadCanvasImageSafe(`${assetBase}assets/escudo_san_juan.jpeg`)
    ]);

    const W = 1080;
    const padX = 64;
    const contentW = W - padX * 2;

    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d");

    const hasBanner = Boolean(fondoImg);
    const bannerH = hasBanner ? Math.round((contentW * 704) / 1384) : 176;
    const crestRadius = 62;

    const cardTextW = contentW - 116;
    const actMetrics = dia.actividades.map((item) => {
      mctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
      const titleLines = wrapCanvasLines(mctx, item.actividad, cardTextW);
      mctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
      const locLines = wrapCanvasLines(mctx, `Lugar: ${item.lugar}`, cardTextW - 26);
      const cardH = 74 + titleLines.length * 32 + 22 + locLines.length * 26 + 22;
      return { titleLines, locLines, cardH };
    });

    const mayorColW = (contentW - 20) / 2;
    mctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const comidaDetLines = wrapCanvasLines(mctx, dia.mayordomos.comidasDetalle, mayorColW - 44);
    const bandaDetLines = wrapCanvasLines(mctx, dia.mayordomos.bandaDetalle, mayorColW - 44);
    const mayorCardH = Math.max(134, 88 + Math.max(comidaDetLines.length, bandaDetLines.length) * 26 + 22);

    const totalTimelineH = actMetrics.reduce((acc, m) => acc + m.cardH + 18, 0) - 18;
    const headerBlockH = 56 + bannerH + crestRadius + 185;
    const footerH = 142;
    const H = headerBlockH + mayorCardH + 42 + totalTimelineH + footerH;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    drawExportBackdrop(ctx, W, H);

    let cursorY = 56;
    if (hasBanner) {
      ctx.save();
      const frameGrad = ctx.createLinearGradient(padX, cursorY, padX + contentW, cursorY + bannerH);
      frameGrad.addColorStop(0, "#f5cc5c");
      frameGrad.addColorStop(0.5, "#c82333");
      frameGrad.addColorStop(1, "#f5cc5c");
      ctx.fillStyle = frameGrad;
      drawRoundedRect(ctx, padX - 4, cursorY - 4, contentW + 8, bannerH + 8, 22);
      ctx.fill();

      drawRoundedRect(ctx, padX, cursorY, contentW, bannerH, 18);
      ctx.clip();
      ctx.drawImage(fondoImg, padX, cursorY, contentW, bannerH);

      const fade = ctx.createLinearGradient(0, cursorY + bannerH - 110, 0, cursorY + bannerH);
      fade.addColorStop(0, "rgba(7, 16, 34, 0)");
      fade.addColorStop(1, "rgba(7, 16, 34, 0.55)");
      ctx.fillStyle = fade;
      ctx.fillRect(padX, cursorY + bannerH - 110, contentW, 110);
      ctx.restore();
    } else {
      ctx.save();
      const skyGrad = ctx.createLinearGradient(padX, cursorY, padX, cursorY + bannerH);
      skyGrad.addColorStop(0, "#153b73");
      skyGrad.addColorStop(1, "#0b1a36");
      ctx.fillStyle = skyGrad;
      drawRoundedRect(ctx, padX, cursorY, contentW, bannerH, 20);
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 204, 92, 0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();
      drawFestivePennantsOnCanvas(ctx, padX + 16, cursorY + 14, contentW - 32, 22);

      ctx.fillStyle = "#f5cc5c";
      ctx.textAlign = "center";
      ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`COFRADÍA DE ${evento.danza.toUpperCase()} · ${evento.rangoFechas.toUpperCase()}`, W / 2, cursorY + 84);
      ctx.fillStyle = "#fbf7ee";
      ctx.font = '700 22px Cinzel, Georgia, serif';
      ctx.fillText("BARRIO DE SAN JUAN CUCHILLO", W / 2, cursorY + 116);
      ctx.restore();
    }

    const crestCy = cursorY + bannerH;
    drawCrestMedallionOnCanvas(ctx, W / 2, crestCy, crestRadius, escudoImg);

    cursorY = crestCy + crestRadius + 28;
    ctx.textAlign = "center";

    const datePillText = `${dia.etiqueta.toUpperCase()} · ${dia.diaSemana.toUpperCase()} · ${dia.fechaCompleta.toUpperCase()}`;
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const pillW = ctx.measureText(datePillText).width + 48;
    ctx.fillStyle = "rgba(245, 204, 92, 0.14)";
    ctx.strokeStyle = "rgba(245, 204, 92, 0.52)";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, (W - pillW) / 2, cursorY, pillW, 40, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5cc5c";
    ctx.textBaseline = "middle";
    ctx.fillText(datePillText, W / 2, cursorY + 21);

    cursorY += 76;
    const titleGrad = ctx.createLinearGradient(0, cursorY - 26, 0, cursorY + 28);
    titleGrad.addColorStop(0, "#fff9e6");
    titleGrad.addColorStop(0.7, "#f5cc5c");
    titleGrad.addColorStop(1, "#c98f1e");
    ctx.fillStyle = titleGrad;
    ctx.font = '800 46px Cinzel, Georgia, serif';
    ctx.fillText(dia.titulo.toUpperCase(), W / 2, cursorY);

    cursorY += 42;
    ctx.fillStyle = "#e6dbc4";
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${evento.cuadrilla} · ${evento.danza}`, W / 2, cursorY);

    cursorY += 39;
    const drawMayorBox = (bx, by, bw, bh, eyebrow, title, lines, accent) => {
      ctx.save();
      ctx.fillStyle = "rgba(13, 27, 56, 0.92)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, bx, by, bw, bh, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accent;
      drawRoundedRect(ctx, bx, by, 6, bh, 4);
      ctx.fill();

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#f5cc5c";
      ctx.font = '800 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(eyebrow, bx + 24, by + 20);

      ctx.fillStyle = "#fbf7ee";
      ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(title, bx + 24, by + 44);

      ctx.fillStyle = "#e6dbc4";
      ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
      lines.forEach((line, idx) => {
        ctx.fillText(line, bx + 24, by + 76 + idx * 26);
      });
      ctx.restore();
    };

    drawMayorBox(
      padX,
      cursorY,
      mayorColW,
      mayorCardH,
      "MAYORDOMOS",
      dia.mayordomos.comidasTitulo,
      comidaDetLines,
      "rgba(245, 204, 92, 0.55)"
    );
    drawMayorBox(
      padX + mayorColW + 20,
      cursorY,
      mayorColW,
      mayorCardH,
      "MAYORDOMOS · MÚSICA",
      dia.mayordomos.bandaTitulo,
      bandaDetLines,
      "rgba(30, 136, 214, 0.65)"
    );

    cursorY += mayorCardH + 34;
    const railX = padX + 16;
    const cardX = padX + 46;
    const cardW = contentW - 46;

    const railGrad = ctx.createLinearGradient(railX, cursorY, railX, cursorY + totalTimelineH);
    railGrad.addColorStop(0, "#f5cc5c");
    railGrad.addColorStop(0.6, "rgba(245, 204, 92, 0.55)");
    railGrad.addColorStop(1, "rgba(200, 35, 51, 0.7)");
    ctx.strokeStyle = railGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(railX, cursorY + 30);
    ctx.lineTo(railX, cursorY + totalTimelineH - 30);
    ctx.stroke();

    dia.actividades.forEach((item, idx) => {
      const m = actMetrics[idx];
      const cy = cursorY;

      ctx.fillStyle = "#071022";
      ctx.strokeStyle = "#f5cc5c";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(railX, cy + 36, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(16, 32, 64, 0.9)";
      ctx.strokeStyle = "rgba(245, 204, 92, 0.24)";
      ctx.lineWidth = 1.4;
      drawRoundedRect(ctx, cardX, cy, cardW, m.cardH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 19px "Plus Jakarta Sans", system-ui, sans-serif';
      const timeW = ctx.measureText(item.hora).width + 34;
      const timeGrad = ctx.createLinearGradient(cardX + 24, cy + 18, cardX + 24 + timeW, cy + 54);
      timeGrad.addColorStop(0, "#f5cc5c");
      timeGrad.addColorStop(1, "#d9a432");
      ctx.fillStyle = timeGrad;
      drawRoundedRect(ctx, cardX + 24, cy + 18, timeW, 36, 18);
      ctx.fill();

      ctx.fillStyle = "#071022";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(item.hora, cardX + 41, cy + 37);

      const catStyle = getCategoryColors(item.categoria);
      const catText = item.etiquetaCategoria.toUpperCase();
      ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
      const catW = ctx.measureText(catText).width + 26;
      const catX = cardX + cardW - 24 - catW;
      ctx.fillStyle = catStyle.bg;
      ctx.strokeStyle = catStyle.border;
      ctx.lineWidth = 1.2;
      drawRoundedRect(ctx, catX, cy + 21, catW, 30, 15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = catStyle.text;
      ctx.textAlign = "center";
      ctx.fillText(catText, catX + catW / 2, cy + 36);

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#fbf7ee";
      ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
      let textY = cy + 68;
      m.titleLines.forEach((line) => {
        ctx.fillText(line, cardX + 24, textY);
        textY += 32;
      });

      textY += 8;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 24, textY);
      ctx.lineTo(cardX + cardW - 24, textY);
      ctx.stroke();

      textY += 14;
      drawPinIcon(ctx, cardX + 34, textY + 12, "#f5cc5c");
      ctx.fillStyle = "#e6dbc4";
      ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
      m.locLines.forEach((line) => {
        ctx.fillText(line, cardX + 52, textY);
        textY += 26;
      });

      cursorY += m.cardH + 18;
    });

    const footerY = H - 88;
    ctx.strokeStyle = "rgba(245, 204, 92, 0.3)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padX, footerY - 22);
    ctx.lineTo(W - padX, footerY - 22);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#f5cc5c";
    ctx.font = '700 20px Cinzel, Georgia, serif';
    ctx.fillText(`${evento.cuadrilla.toUpperCase()} · BARRIO DE SAN JUAN CUCHILLO`, W / 2, footerY - 4);
    ctx.fillStyle = "#a6b7d4";
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Cronograma Oficial de Baile · ${evento.danza} · ${evento.rangoFechas}`, W / 2, footerY + 28);

    const filename = `cronograma-${slugifyFilename(dia.fechaCorta)}-${evento.anio}-${slugifyFilename(dia.titulo)}.png`;
    await downloadCanvasAsPng(canvas, filename);
    onNotify(`Imagen descargada: ${dia.fechaCorta} · ${dia.titulo}`);
  } catch (err) {
    console.error(err);
    onNotify("No se pudo exportar la imagen del día.");
  } finally {
    if (triggerBtn) triggerBtn.disabled = false;
    if (labelSpan) labelSpan.textContent = originalText;
  }
}

export async function exportAllDaysImage(dias, evento, triggerBtn, onNotify = () => {}, assetBase = "") {
  if (!dias || !dias.length) return;

  const labelSpan = triggerBtn ? triggerBtn.querySelector("span") : null;
  const originalText = labelSpan ? labelSpan.textContent : "";
  if (triggerBtn) triggerBtn.disabled = true;
  if (labelSpan) labelSpan.textContent = "Generando PNG...";

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const [fondoImg, escudoImg] = await Promise.all([
      loadCanvasImageSafe(`${assetBase}assets/fondo_san_juan.jpeg`),
      loadCanvasImageSafe(`${assetBase}assets/escudo_san_juan.jpeg`)
    ]);

    const W = 1680;
    const padX = 64;
    const colGap = 32;
    const rowGap = 32;
    const contentW = W - padX * 2;
    const colW = (contentW - colGap) / 2;
    const innerPad = 28;
    const actTextW = colW - innerPad * 2 - 122;
    const locTextW = colW - innerPad * 2 - 28;

    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d");

    const dayLayouts = dias.map((dia) => {
      mctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
      const mayComidaLines = wrapCanvasLines(mctx, `${dia.mayordomos.comidasTitulo} ${dia.mayordomos.comidasDetalle}`, colW - innerPad * 2 - 28);
      const mayBandaLines = wrapCanvasLines(mctx, `${dia.mayordomos.bandaTitulo} ${dia.mayordomos.bandaDetalle}`, colW - innerPad * 2 - 28);
      const mayorBoxH = 44 + mayComidaLines.length * 22 + 12 + mayBandaLines.length * 22 + 16;

      const items = dia.actividades.map((item) => {
        mctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
        const titleLines = wrapCanvasLines(mctx, item.actividad, actTextW);
        mctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
        const locLines = wrapCanvasLines(mctx, `Lugar: ${item.lugar}`, locTextW - 18);
        const itemH = Math.max(30, titleLines.length * 24) + 8 + locLines.length * 20 + 24;
        return { item, titleLines, locLines, itemH };
      });

      const totalItemsH = items.reduce((sum, x) => sum + x.itemH + 10, 0) - 10;
      const cardH = 122 + mayorBoxH + 22 + totalItemsH + 24;
      return { dia, mayComidaLines, mayBandaLines, mayorBoxH, items, cardH };
    });

    // Soporta cualquier número de días en cuadrícula de 2 columnas
    const rowHeights = [];
    for (let i = 0; i < dayLayouts.length; i += 2) {
      const leftH = dayLayouts[i].cardH;
      const rightH = dayLayouts[i + 1] ? dayLayouts[i + 1].cardH : leftH;
      rowHeights.push(Math.max(leftH, rightH));
    }

    const totalGridH = rowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, rowHeights.length - 1) * rowGap;

    const hasBanner = Boolean(fondoImg);
    const bannerW = 980;
    const bannerH = hasBanner ? Math.round((bannerW * 704) / 1384) : 168;
    const crestRadius = 64;
    const headerH = 56 + bannerH + crestRadius + 178;
    const footerH = 136;
    const H = headerH + totalGridH + footerH;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    drawExportBackdrop(ctx, W, H);

    let cursorY = 56;
    if (hasBanner) {
      const bx = (W - bannerW) / 2;
      ctx.save();
      const frameGrad = ctx.createLinearGradient(bx, cursorY, bx + bannerW, cursorY + bannerH);
      frameGrad.addColorStop(0, "#f5cc5c");
      frameGrad.addColorStop(0.5, "#c82333");
      frameGrad.addColorStop(1, "#f5cc5c");
      ctx.fillStyle = frameGrad;
      drawRoundedRect(ctx, bx - 4, cursorY - 4, bannerW + 8, bannerH + 8, 22);
      ctx.fill();

      drawRoundedRect(ctx, bx, cursorY, bannerW, bannerH, 18);
      ctx.clip();
      ctx.drawImage(fondoImg, bx, cursorY, bannerW, bannerH);

      const fade = ctx.createLinearGradient(0, cursorY + bannerH - 100, 0, cursorY + bannerH);
      fade.addColorStop(0, "rgba(7, 16, 34, 0)");
      fade.addColorStop(1, "rgba(7, 16, 34, 0.52)");
      ctx.fillStyle = fade;
      ctx.fillRect(bx, cursorY + bannerH - 100, bannerW, 100);
      ctx.restore();
    } else {
      ctx.save();
      const skyGrad = ctx.createLinearGradient(padX, cursorY, padX, cursorY + bannerH);
      skyGrad.addColorStop(0, "#153b73");
      skyGrad.addColorStop(1, "#0b1a36");
      ctx.fillStyle = skyGrad;
      drawRoundedRect(ctx, padX, cursorY, contentW, bannerH, 22);
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 204, 92, 0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();
      drawFestivePennantsOnCanvas(ctx, padX + 20, cursorY + 12, contentW - 40, 32);

      ctx.fillStyle = "#f5cc5c";
      ctx.textAlign = "center";
      ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`COFRADÍA DE ${evento.danza.toUpperCase()} · BARRIO DE SAN JUAN CUCHILLO`, W / 2, cursorY + 86);
      ctx.restore();
    }

    const crestCy = cursorY + bannerH;
    drawCrestMedallionOnCanvas(ctx, W / 2, crestCy, crestRadius, escudoImg);

    cursorY = crestCy + crestRadius + 24;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const badgeText = `CRONOGRAMA OFICIAL DE BAILE · ${evento.rangoFechas.toUpperCase()}`;
    ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const badgeW = ctx.measureText(badgeText).width + 52;
    ctx.fillStyle = "rgba(245, 204, 92, 0.14)";
    ctx.strokeStyle = "rgba(245, 204, 92, 0.5)";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, (W - badgeW) / 2, cursorY, badgeW, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5cc5c";
    ctx.fillText(badgeText, W / 2, cursorY + 20);

    cursorY += 68;
    const titleGrad = ctx.createLinearGradient(0, cursorY - 26, 0, cursorY + 28);
    titleGrad.addColorStop(0, "#fff9e6");
    titleGrad.addColorStop(0.7, "#f5cc5c");
    titleGrad.addColorStop(1, "#c98f1e");
    ctx.fillStyle = titleGrad;
    ctx.font = '800 44px Cinzel, Georgia, serif';
    ctx.fillText(evento.cuadrilla.toUpperCase(), W / 2, cursorY);

    cursorY += 36;
    ctx.fillStyle = "#e6dbc4";
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Danza de los ${evento.danza} · Programa Completo de los ${dias.length} Días`, W / 2, cursorY);

    let rowY = headerH;
    for (let i = 0; i < dayLayouts.length; i++) {
      const rowIdx = Math.floor(i / 2);
      const colIdx = i % 2;
      if (colIdx === 0 && rowIdx > 0) {
        rowY += rowHeights[rowIdx - 1] + rowGap;
      }

      const { dia, mayComidaLines, mayBandaLines, mayorBoxH, items } = dayLayouts[i];
      const pos = {
        x: padX + colIdx * (colW + colGap),
        y: rowY,
        h: rowHeights[rowIdx]
      };

      ctx.save();
      const cardBg = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y + pos.h);
      cardBg.addColorStop(0, "rgba(18, 35, 70, 0.95)");
      cardBg.addColorStop(1, "rgba(10, 20, 42, 0.96)");
      ctx.fillStyle = cardBg;
      ctx.strokeStyle = "rgba(245, 204, 92, 0.42)";
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, pos.x, pos.y, colW, pos.h, 22);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      drawRoundedRect(ctx, pos.x, pos.y, colW, pos.h, 22);
      ctx.clip();
      const barGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x + colW, pos.y);
      barGrad.addColorStop(0, "#c82333");
      barGrad.addColorStop(0.5, "#f5cc5c");
      barGrad.addColorStop(1, "#16803c");
      ctx.fillStyle = barGrad;
      ctx.fillRect(pos.x, pos.y, colW, 6);
      ctx.restore();

      let y = pos.y + 24;
      const pillLabel = `${dia.etiqueta.toUpperCase()} · ${dia.diaSemana.toUpperCase()} · ${dia.fechaCompleta.toUpperCase()}`;
      ctx.font = '800 14px "Plus Jakarta Sans", system-ui, sans-serif';
      const pW = ctx.measureText(pillLabel).width + 28;
      ctx.fillStyle = "rgba(245, 204, 92, 0.14)";
      ctx.strokeStyle = "rgba(245, 204, 92, 0.48)";
      ctx.lineWidth = 1.2;
      drawRoundedRect(ctx, pos.x + innerPad, y, pW, 30, 15);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f5cc5c";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(pillLabel, pos.x + innerPad + 14, y + 16);

      y += 56;
      ctx.fillStyle = "#fbf7ee";
      ctx.font = '800 30px Cinzel, Georgia, serif';
      ctx.fillText(dia.titulo, pos.x + innerPad, y);

      y += 32;
      ctx.fillStyle = "rgba(7, 16, 34, 0.68)";
      ctx.strokeStyle = "rgba(245, 204, 92, 0.25)";
      ctx.lineWidth = 1.2;
      drawRoundedRect(ctx, pos.x + innerPad, y, colW - innerPad * 2, mayorBoxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textBaseline = "top";
      ctx.fillStyle = "#f5cc5c";
      ctx.font = '800 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText("MAYORDOMOS DEL DÍA", pos.x + innerPad + 16, y + 14);

      let my = y + 36;
      ctx.fillStyle = "#fbf7ee";
      ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
      mayComidaLines.forEach((line) => {
        ctx.fillText(line, pos.x + innerPad + 16, my);
        my += 22;
      });

      my += 8;
      ctx.fillStyle = "#84ceff";
      mayBandaLines.forEach((line) => {
        ctx.fillText(line, pos.x + innerPad + 16, my);
        my += 22;
      });

      y += mayorBoxH + 18;
      items.forEach(({ item, titleLines, locLines, itemH }) => {
        ctx.fillStyle = "rgba(12, 26, 54, 0.84)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, pos.x + innerPad, y, colW - innerPad * 2, itemH, 12);
        ctx.fill();
        ctx.stroke();

        const tGrad = ctx.createLinearGradient(pos.x + innerPad + 12, y + 12, pos.x + innerPad + 110, y + 40);
        tGrad.addColorStop(0, "#f5cc5c");
        tGrad.addColorStop(1, "#d9a432");
        ctx.fillStyle = tGrad;
        drawRoundedRect(ctx, pos.x + innerPad + 12, y + 12, 98, 28, 14);
        ctx.fill();

        ctx.fillStyle = "#071022";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '800 14px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(item.hora, pos.x + innerPad + 61, y + 27);

        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#fbf7ee";
        ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
        let ay = y + 12;
        titleLines.forEach((line) => {
          ctx.fillText(line, pos.x + innerPad + 122, ay);
          ay += 24;
        });

        const locY = Math.max(y + 44, ay + 4);
        drawPinIcon(ctx, pos.x + innerPad + 20, locY + 9, "#f5cc5c");
        ctx.fillStyle = "#d9ccb0";
        ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
        locLines.forEach((line, lIdx) => {
          ctx.fillText(line, pos.x + innerPad + 34, locY + lIdx * 20);
        });

        y += itemH + 10;
      });

      ctx.restore();
    }

    const footerY = H - 84;
    ctx.strokeStyle = "rgba(245, 204, 92, 0.3)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(padX, footerY - 22);
    ctx.lineTo(W - padX, footerY - 22);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#f5cc5c";
    ctx.font = '700 22px Cinzel, Georgia, serif';
    ctx.fillText(`${evento.cuadrilla.toUpperCase()} · ${evento.danza.toUpperCase()} · ${evento.rangoFechas.toUpperCase()}`, W / 2, footerY - 4);
    ctx.fillStyle = "#a6b7d4";
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Agradecimiento especial a todos los mayordomos e integrantes de la cuadrilla · ${evento.barrio}`, W / 2, footerY + 30);

    const filename = `cronograma-completo-07-10-ene-${evento.anio}-san-juan-i-lealtad.png`;
    await downloadCanvasAsPng(canvas, filename);
    onNotify(`Imagen descargada: Cronograma completo (${dias.length} días)`);
  } catch (err) {
    console.error(err);
    onNotify("No se pudo exportar la imagen de los 4 días.");
  } finally {
    if (triggerBtn) triggerBtn.disabled = false;
    if (labelSpan) labelSpan.textContent = originalText;
  }
}
