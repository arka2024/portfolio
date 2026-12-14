import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function getOrCreateTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function createSignboardTexture(
  key: string,
  primaryText: string,
  secondaryText: string,
  bgColor = "#8B1E1E",
  borderColor = "#C6A36A",
  textColor = "#F4EBDD"
): THREE.CanvasTexture {
  return getOrCreateTexture(`sign:${key}`, 512, 192, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.strokeStyle = "rgba(244, 235, 221, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText(primaryText, w / 2, h * 0.4);

    ctx.fillStyle = borderColor;
    ctx.font = "600 22px sans-serif";
    ctx.fillText(secondaryText, w / 2, h * 0.72);
  });
}

export function createStationBoardTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("howrah-board-v2", 640, 220, (ctx, w, h) => {
    ctx.fillStyle = "#E9A84B";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#101820";
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = "#101820";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 54px sans-serif";
    ctx.fillText("হাওড়া জংশন", w / 2, h * 0.36);

    ctx.font = "bold 40px sans-serif";
    ctx.fillText("HOWRAH JUNCTION", w / 2, h * 0.72);
  });
}

export function createRoadTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("kolkata-road-v3", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#222934";
    ctx.fillRect(0, 0, w, h);

    // Asphalt aggregate + damp sheen streaks
    for (let i = 0; i < 4200; i++) {
      const x = (i * 73) % w;
      const y = (i * 137) % h;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.14)";
      ctx.fillRect(x, y, 2, 3);
    }

    // Iconic Kolkata black-and-white/gold painted kerbs
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = (y / 64) % 2 === 0 ? "#E9A84B" : "#181E26";
      ctx.fillRect(10, y, 14, 64);
      ctx.fillRect(w - 24, y, 14, 64);
    }

    // White edge lines
    ctx.fillStyle = "rgba(244, 235, 221, 0.45)";
    ctx.fillRect(32, 0, 4, h);
    ctx.fillRect(w - 36, 0, 4, h);

    // Center dashed lane marker
    ctx.fillStyle = "rgba(244, 235, 221, 0.72)";
    for (let y = 16; y < h; y += 96) {
      ctx.fillRect(w / 2 - 4, y, 8, 52);
    }

    // Embedded steel Kolkata tram rails
    ctx.fillStyle = "#8C96A4";
    ctx.fillRect(w * 0.31, 0, 6, h);
    ctx.fillRect(w * 0.69, 0, 6, h);
    ctx.fillStyle = "#0B0E12";
    ctx.fillRect(w * 0.31 + 6, 0, 3, h);
    ctx.fillRect(w * 0.69 - 3, 0, 3, h);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 56);
  return tex;
}

export function createBrickFacadeTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("kolkata-brick-facade-v2", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#853128";
    ctx.fillRect(0, 0, w, h);

    // Brick courses
    ctx.fillStyle = "rgba(244, 235, 221, 0.08)";
    for (let y = 0; y < h; y += 16) {
      ctx.fillRect(0, y, w, 2);
      const offset = (y / 16) % 2 === 0 ? 0 : 18;
      for (let x = offset; x < w; x += 36) {
        ctx.fillRect(x, y, 2, 16);
      }
    }

    // Cream sandstone architectural bands
    ctx.fillStyle = "#D5C3A8";
    ctx.fillRect(0, 0, w, 22);
    ctx.fillRect(0, h * 0.48, w, 16);
    ctx.fillRect(0, h - 18, w, 18);

    // Pointed Indo-Saracenic arched windows
    const cols = 4;
    const colW = w / cols;
    for (let i = 0; i < cols; i++) {
      const cx = i * colW + colW / 2;
      for (const rowY of [130, 380]) {
        ctx.fillStyle = "#D5C3A8";
        ctx.beginPath();
        ctx.arc(cx, rowY - 30, 34, Math.PI, 0);
        ctx.lineTo(cx + 34, rowY + 46);
        ctx.lineTo(cx - 34, rowY + 46);
        ctx.closePath();
        ctx.fill();

        const grad = ctx.createLinearGradient(cx, rowY - 56, cx, rowY + 42);
        grad.addColorStop(0, "#FFE5A8");
        grad.addColorStop(1, "#C97D28");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, rowY - 28, 25, Math.PI, 0);
        ctx.lineTo(cx + 25, rowY + 40);
        ctx.lineTo(cx - 25, rowY + 40);
        ctx.closePath();
        ctx.fill();
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  return tex;
}

export function createPujaLightGateTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("chandannagar-light-gate", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#0B0D14";
    ctx.fillRect(0, 0, w, h);

    // Ornate Chandannagar LED floral & geometric motif
    const colors = ["#E9A84B", "#FF5252", "#38BDF8", "#F4EBDD", "#34D399"];
    for (let x = 24; x < w; x += 28) {
      for (let y = 24; y < h; y += 28) {
        const distCenter = Math.hypot(x - w / 2, y - h / 2);
        const ring = Math.floor(distCenter / 32) % colors.length;
        ctx.fillStyle = colors[ring];
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Central Lotus mandala glow
    ctx.strokeStyle = "#FFE29A";
    ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -52, 14, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });
}

export function createStadiumTurfTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("eden-turf", 512, 512, (ctx, w, h) => {
    const stripeCount = 16;
    const stripeH = h / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#1F5435" : "#286541";
      ctx.fillRect(0, i * stripeH, w, stripeH);
    }
    // Subtle concentric mowing ring
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 150, 0, Math.PI * 2);
    ctx.stroke();
  });
}

export function createStadiumCrowdTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("eden-crowd", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#18212B";
    ctx.fillRect(0, 0, w, h);

    // Tier steps
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(0, y, w, 2);
    }

    // Spectators & mobile flash sparkles
    const palette = ["#E9A84B", "#F4EBDD", "#38BDF8", "#A52A2A", "#64748B"];
    for (let i = 0; i < 1400; i++) {
      const x = (i * 53) % w;
      const y = (i * 29) % h;
      ctx.fillStyle = i % 17 === 0 ? "#FFF4D1" : palette[i % palette.length];
      ctx.fillRect(x, y, i % 17 === 0 ? 3 : 2, i % 17 === 0 ? 3 : 4);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

export function createMarbleFacadeTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("victoria-marble", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#EFE6D8";
    ctx.fillRect(0, 0, w, h);

    // Fine Makrana marble stone courses
    ctx.strokeStyle = "rgba(160, 142, 118, 0.25)";
    ctx.lineWidth = 1.5;
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Recessed arched colonnade windows
    const cols = 4;
    const cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const cx = i * cw + cw / 2;
      ctx.fillStyle = "#D4C5AE";
      ctx.beginPath();
      ctx.arc(cx, h * 0.42, 32, Math.PI, 0);
      ctx.lineTo(cx + 32, h * 0.85);
      ctx.lineTo(cx - 32, h * 0.85);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(233, 168, 75, 0.36)";
      ctx.beginPath();
      ctx.arc(cx, h * 0.44, 22, Math.PI, 0);
      ctx.lineTo(cx + 22, h * 0.82);
      ctx.lineTo(cx - 22, h * 0.82);
      ctx.closePath();
      ctx.fill();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createAlponaTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("alpona-mandala-v3", 1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    // Rich terracotta-crimson Puja courtyard background
    const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
    bgGrad.addColorStop(0, "#9E2424");
    bgGrad.addColorStop(0.7, "#7A1B1B");
    bgGrad.addColorStop(1, "#4A1114");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Outer scalloped lace border
    ctx.strokeStyle = "#FAF3E8";
    ctx.lineWidth = 6;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 468, cy + Math.sin(a) * 468, 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Concentric crisp white rice-paste rings
    for (const [r, lw, col] of [
      [446, 7, "#FAF3E8"],
      [424, 3, "#E9A84B"],
      [350, 6, "#FAF3E8"],
      [255, 5, "#FAF3E8"],
      [162, 5, "#E9A84B"],
      [84, 5, "#FAF3E8"],
    ] as [number, number, string][]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer 16-petal sacred lotus ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -258);
      ctx.quadraticCurveTo(36, -335, 0, -412);
      ctx.quadraticCurveTo(-36, -335, 0, -258);
      ctx.fillStyle = i % 2 === 0 ? "rgba(250, 243, 232, 0.2)" : "rgba(233, 168, 75, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#FAF3E8";
      ctx.lineWidth = 5;
      ctx.stroke();

      // Inner kalka curl
      ctx.beginPath();
      ctx.arc(0, -340, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#E9A84B";
      ctx.fill();
      ctx.restore();
    }

    // Inner 12-petal golden-white lotus
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -162, 22, 62, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? "#FAF3E8" : "#FFE29A";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.restore();
    }

    // Central vermilion & gold dot mandala
    ctx.fillStyle = "#FAF3E8";
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E9A84B";
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    // Decorative rice-paste dots along ring
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.fillStyle = "#FAF3E8";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 435, cy + Math.sin(a) * 435, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createTaxiPlateTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("taxi-plate", 256, 80, (ctx, w, h) => {
    ctx.fillStyle = "#E9A84B";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#101820";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "#101820";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("WB 02 T 1962", w / 2, h / 2);
  });
}

export function createGlowTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("soft-glow", 128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(255, 240, 200, 1)");
    grad.addColorStop(0.35, "rgba(233, 168, 75, 0.55)");
    grad.addColorStop(1, "rgba(233, 168, 75, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createBuildingWindowsTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("kolkata-city-windows", 256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#171F2A";
    ctx.fillRect(0, 0, w, h);

    const cols = 4;
    const rows = 8;
    const cw = w / cols;
    const rh = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = (r * 13 + c * 7) % 11;
        const lit = hash < 6;
        const x = c * cw + 10;
        const y = r * rh + 12;
        const ww = cw - 20;
        const wh = rh - 24;

        ctx.fillStyle = lit
          ? hash % 2 === 0
            ? "#FFE2A4"
            : "#D9923B"
          : "#0F151D";
        ctx.fillRect(x, y, ww, wh);

        // Window mullion & balcony shadow
        ctx.fillStyle = "rgba(16, 24, 32, 0.45)";
        ctx.fillRect(x + ww / 2 - 1, y, 2, wh);
        ctx.fillRect(x - 3, y + wh, ww + 6, 4);
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createTechPlaqueTexture(
  key: string,
  title: string,
  items: string[],
  accentHex = "#E9A84B"
): THREE.CanvasTexture {
  return getOrCreateTexture(`rack:${key}`, 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#101720";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = accentHex;
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title.toUpperCase(), w / 2, 46);

    ctx.strokeStyle = "rgba(244, 235, 221, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 66);
    ctx.lineTo(w - 32, 66);
    ctx.stroke();

    ctx.fillStyle = "#F4EBDD";
    ctx.font = "600 21px monospace";
    const visible = items.slice(0, 6);
    visible.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const px = col === 0 ? w * 0.28 : w * 0.72;
      const py = 110 + row * 46;
      ctx.fillText(`• ${item}`, px, py);
    });
  });
}

export function createPlacardTexture(
  key: string,
  headline: string,
  subtext = "",
  bgHex = "#3A225D",
  fgHex = "#FDB913",
  borderHex = "#F4EBDD"
): THREE.CanvasTexture {
  return getOrCreateTexture(`placard:${key}`, 384, 192, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = fgHex;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = subtext ? "900 72px sans-serif" : "900 88px sans-serif";
    ctx.fillText(headline, w / 2, subtext ? h * 0.42 : h * 0.5);

    if (subtext) {
      ctx.fillStyle = "#FAF3E8";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(subtext, w / 2, h * 0.78);
    }
  });
}

export function createKKRFlagTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("kkr-flag-v1", 512, 320, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#2A124C");
    grad.addColorStop(0.55, "#431D76");
    grad.addColorStop(1, "#220D3B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Gold diagonal sash stripes
    ctx.fillStyle = "#FDB913";
    ctx.fillRect(0, 0, w, 18);
    ctx.fillRect(0, h - 18, w, 18);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.22);
    ctx.fillStyle = "rgba(253, 185, 19, 0.18)";
    ctx.fillRect(-w, -26, w * 2, 52);
    ctx.restore();

    // Stylized Golden Crown Helmet Crest
    ctx.fillStyle = "#FDB913";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 44, 90);
    ctx.lineTo(w / 2 - 34, 50);
    ctx.lineTo(w / 2 - 12, 72);
    ctx.lineTo(w / 2, 40);
    ctx.lineTo(w / 2 + 12, 72);
    ctx.lineTo(w / 2 + 34, 50);
    ctx.lineTo(w / 2 + 44, 90);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FDB913";
    ctx.font = "900 104px Georgia, serif";
    ctx.fillText("KKR", w / 2, 168);

    ctx.fillStyle = "#FAF3E8";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("KORBO • LORBO • JEETBO", w / 2, 248);
  });
}

export function createEdenGateBannerTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("eden-grand-gate-v1", 768, 224, (ctx, w, h) => {
    ctx.fillStyle = "#19102C";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#FDB913";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.strokeStyle = "#A855F7";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FDB913";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("EDEN GARDENS • ইডেন গার্ডেন্স", w / 2, 78);

    ctx.fillStyle = "#FAF3E8";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("HOME OF KKR  |  DADA'S KOLKATA", w / 2, 146);
  });
}

export function createFootpathPaverTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("kolkata-footpath-paver-v1", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#7D6F5D";
    ctx.fillRect(0, 0, w, h);

    // Interlocking Kolkata heritage footpath paver tiles
    const rows = 8;
    const cols = 4;
    const rw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (rw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * rw + shift;
        const y = r * rh;
        const tone = (r * 3 + c) % 4;
        ctx.fillStyle =
          tone === 0
            ? "#8E7E6A"
            : tone === 1
            ? "#796B59"
            : tone === 2
            ? "#9A8871"
            : "#6E6151";
        ctx.fillRect(x + 2, y + 2, rw - 4, rh - 4);
      }
    }

    // Tactile yellow kerb strip along inner road edge
    ctx.fillStyle = "#D4A34A";
    ctx.fillRect(0, 0, 14, h);
    ctx.fillRect(w - 14, 0, 14, h);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 78);
  return tex;
}

export function createReflectingWaterTexture(): THREE.CanvasTexture {
  const tex = getOrCreateTexture("victoria-water-pool-v2", 512, 512, (ctx, w, h) => {
    // Rich moonlit teal-cobalt reflecting water base (never jet-black)
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1D4E68");
    grad.addColorStop(0.45, "#246482");
    grad.addColorStop(0.75, "#1B4C66");
    grad.addColorStop(1, "#173C52");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft reflected ivory & golden palace light shimmer columns in the water
    const palaceRefl = ctx.createRadialGradient(w / 2, h * 0.38, 12, w / 2, h * 0.45, 220);
    palaceRefl.addColorStop(0, "rgba(255, 234, 185, 0.58)");
    palaceRefl.addColorStop(0.45, "rgba(116, 198, 224, 0.34)");
    palaceRefl.addColorStop(1, "rgba(23, 60, 82, 0)");
    ctx.fillStyle = palaceRefl;
    ctx.fillRect(0, 0, w, h);

    // Rippled horizontal surface wave highlights
    for (let y = 8; y < h; y += 10) {
      const waveLen = 36 + ((y * 17) % 90);
      const xStart = (y * 43) % (w - waveLen);
      ctx.fillStyle =
        y % 20 === 0 ? "rgba(255, 244, 214, 0.22)" : "rgba(147, 217, 238, 0.25)";
      ctx.fillRect(xStart, y, waveLen, 2.5);
      ctx.fillRect((xStart + w * 0.5) % (w - waveLen), y + 4, waveLen * 0.7, 2);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 2.0);
  return tex;
}

export function createCharacterFaceTexture(
  variant: "male" | "female" | "kid"
): THREE.CanvasTexture {
  return getOrCreateTexture(`char-face-${variant}-v1`, 256, 128, (ctx, w, h) => {
    // Base warm South Asian skin tone
    ctx.fillStyle = variant === "kid" ? "#CE956A" : variant === "female" ? "#C98F63" : "#C08357";
    ctx.fillRect(0, 0, w, h);

    // Three.js SphereGeometry places +Z front at u = 0.25 (x = w * 0.25)
    // and -Z back of head at u = 0.75 (x = w * 0.75)
    const cx = w * 0.25;
    const cy = h * 0.52;

    // Back & sides dark black hair (covers x > w*0.44 and x < w*0.06, plus top crown)
    ctx.fillStyle = "#17151B";
    ctx.fillRect(0, 0, w, h * 0.26); // top crown
    ctx.fillRect(w * 0.43, 0, w * 0.57, h); // back of head
    ctx.fillRect(0, 0, w * 0.07, h); // left cheek hair edge

    // Sculpted hairline parting on forehead
    ctx.beginPath();
    ctx.arc(cx - 10, h * 0.24, 18, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 10, h * 0.24, 18, 0, Math.PI);
    ctx.fill();

    // Subtle rosy cheeks
    ctx.fillStyle = variant === "male" ? "rgba(190, 95, 75, 0.2)" : "rgba(215, 95, 95, 0.3)";
    ctx.beginPath();
    ctx.ellipse(cx - 16, cy + 7, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 16, cy + 7, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arched eyebrows
    ctx.strokeStyle = "#161318";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 5, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 5, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Expressive almond eyes with sclera + dark iris + catchlight
    for (const ex of [cx - 12, cx + 12]) {
      ctx.fillStyle = "#FAF7F2";
      ctx.beginPath();
      ctx.ellipse(ex, cy - 1, 5.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1A120E";
      ctx.beginPath();
      ctx.arc(ex, cy - 1, 2.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex + 1, cy - 2, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle nose bridge & nostril shadow
    ctx.strokeStyle = "#8C5432";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 1);
    ctx.lineTo(cx - 1.5, cy + 8);
    ctx.lineTo(cx + 2, cy + 9);
    ctx.stroke();

    // Friendly warm smile
    ctx.strokeStyle = variant === "female" ? "#9E2A2B" : "#7A3B28";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 7.5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Variant Bengali cultural details
    if (variant === "female") {
      // Bright crimson Bengali Bindi + subtle Sindoor parting touch
      ctx.fillStyle = "#C91A1A";
      ctx.beginPath();
      ctx.arc(cx, cy - 11, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E02424";
      ctx.fillRect(cx - 1.5, h * 0.19, 3, 7);
    } else if (variant === "male") {
      // Neat Bengali mustache & subtle festive Chandan/Kumkum tilak
      ctx.fillStyle = "#181418";
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.quadraticCurveTo(cx - 7, cy + 9, cx - 10, cy + 13);
      ctx.quadraticCurveTo(cx - 4, cy + 11.5, cx, cy + 11.5);
      ctx.quadraticCurveTo(cx + 4, cy + 11.5, cx + 10, cy + 13);
      ctx.quadraticCurveTo(cx + 7, cy + 9, cx, cy + 10);
      ctx.fill();

      ctx.fillStyle = "#D9381E";
      ctx.fillRect(cx - 1.4, cy - 13, 2.8, 6);
    }
  });
}

export function createKurtaTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("bengali-panjabi-kurta-v1", 256, 256, (ctx, w, h) => {
    // Neutral white cloth base so instanceColor tints cleanly!
    ctx.fillStyle = "#F5F2EC";
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical woven silk stripes
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (let x = 0; x < w; x += 16) {
      ctx.fillRect(x, 0, 4, h);
    }

    // Center Panjabi embroidered chest placket (facing +Z at u = 0.25 or cylinder front)
    // Note: CylinderGeometry front (+Z) is at u = 0 (seam) / u = 0.5 depending on start — place crisp collar trim around u = 0 & 0.5
    for (const cx of [w * 0.25, w * 0.5]) {
      ctx.fillStyle = "rgba(218, 178, 102, 0.65)";
      ctx.fillRect(cx - 9, 6, 18, h * 0.55);
      ctx.strokeStyle = "rgba(165, 42, 42, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 9, 6, 18, h * 0.55);
      // Gold kurta buttons
      ctx.fillStyle = "#E9A84B";
      for (let by = 24; by < h * 0.5; by += 26) {
        ctx.beginPath();
        ctx.arc(cx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Intricate golden hem embroidery border
    ctx.fillStyle = "rgba(233, 168, 75, 0.55)";
    ctx.fillRect(0, h - 22, w, 14);
  });
}

export function createSareeTexture(): THREE.CanvasTexture {
  return getOrCreateTexture("bengali-lal-paar-saree-v1", 256, 256, (ctx, w, h) => {
    // Neutral off-white cloth base so instanceColor tints richly!
    ctx.fillStyle = "#F7F4EE";
    ctx.fillRect(0, 0, w, h);

    // Soft pleated saree folds vertically
    for (let x = 0; x < w; x += 18) {
      ctx.fillStyle = x % 36 === 0 ? "rgba(0, 0, 0, 0.08)" : "rgba(255, 255, 255, 0.14)";
      ctx.fillRect(x, 0, 9, h);
    }

    // Ornate Zari gold + Bengali geometric woven border band along bottom
    ctx.fillStyle = "rgba(233, 168, 75, 0.85)";
    ctx.fillRect(0, h - 42, w, 10);
    ctx.fillStyle = "rgba(178, 34, 34, 0.85)";
    ctx.fillRect(0, h - 30, w, 24);
    ctx.fillStyle = "rgba(255, 226, 154, 0.85)";
    for (let x = 8; x < w; x += 20) {
      ctx.beginPath();
      ctx.arc(x, h - 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function disposeCachedTextures() {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
