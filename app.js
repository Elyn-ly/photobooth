// Lógica principal
let peer = null;
let roomCode = "";
let isSolo = false;
let mirrorLocal = true;

let selectedLayoutId = "4cut";
let selectedFrame = CONFIG.frames[0];
let capturedShots = [];
let frameImageObj = null;

// Estado del editor
let editorObjects = [];
let drawPaths = [];
let currentTool = "stickers";
let selectedObjectIndex = -1;
let isDragging = false;
let isDrawing = false;

const localVideo = document.getElementById("local-video");
const remoteVideo = document.getElementById("remote-video");
const liveCanvas = document.getElementById("live-canvas");
const liveCtx = liveCanvas.getContext("2d");
const editorCanvas = document.getElementById("editor-canvas");
const editorCtx = editorCanvas.getContext("2d");

// Copos de nieve, destellos y PNGs cayendo
function initSnowAndSparkles() {
  const layer = document.getElementById("snow-layer");
  const items = [
    { type: "emoji", char: "❄️", color: "#93c5fd", size: "18px" },
    { type: "emoji", char: "❄",  color: "#f9a8d4", size: "15px" },
    { type: "emoji", char: "✦",  color: "#fbcfe8", size: "16px" },
    { type: "emoji", char: "❄",  color: "#bfdbfe", size: "13px" },
    { type: "emoji", char: "•",  color: "#f472b6", size: "14px" },
    { type: "emoji", char: "🌷",  keepColor: true, size: "18px" },
    { type: "emoji", char: "🎀",  keepColor:true, size: "14px" },
    { type: "image", src: "miffy.png", size: "40px" }
  ];

  for (let i = 0; i < 32; i++) {
    const item = items[i % items.length];
    let el;

    if (item.type === "image") {
      el = document.createElement("img");
      el.src = item.src;
      el.alt = "";
      el.style.width = item.size;
      el.style.height = "auto";
    } else {
      el = document.createElement("span");
      el.textContent = item.char;
      el.style.color = item.color;
      el.style.fontSize = item.size;
    }

    el.className = "falling-particle";
    el.style.left = Math.random() * 100 + "vw";
    el.style.animationDuration = (7 + Math.random() * 8) + "s";
    el.style.animationDelay = (-Math.random() * 12) + "s";
    layer.appendChild(el);
  }
}
initSnowAndSparkles();

// Navegación entre pantallas
function goToScreen(id) {
  document.querySelectorAll("section").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

// Generar código aleatorio de 5 letras
function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let res = "";
  for (let i = 0; i < 5; i++) res += chars[Math.floor(Math.random() * chars.length)];
  return res;
}

// Inicializar cámara
async function startCamera() {
  if (localVideo.srcObject) return localVideo.srcObject;
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
  localVideo.srcObject = stream;
  await localVideo.play();
  return stream;
}

function setOnlineBadge(online) {
  const badge = document.getElementById("connection-badge");
  if (!badge) return;
  badge.innerHTML = online
    ? `<span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Conectadas en vivo`
    : `<span class="w-2.5 h-2.5 rounded-full bg-[#fbbf24]"></span> Modo local`;
}

// Crear sala
document.getElementById("btn-create-room").onclick = async () => {
  await startCamera();
  roomCode = generateCode();
  renderCodeBoxes(roomCode);
  goToScreen("screen-lobby");

  peer = new Peer("xmas-booth-" + roomCode);
  peer.on("call", call => {
    call.answer(localVideo.srcObject);
    call.on("stream", remoteStream => {
      remoteVideo.srcObject = remoteStream;
      remoteVideo.play();
      isSolo = false;
      setOnlineBadge(true);
      document.getElementById("lobby-status").textContent = "¡Amiga conectada!";
      setTimeout(() => { initLayoutScreen(); goToScreen("screen-layout"); }, 800);
    });
  });
};

// Unirse a sala
document.getElementById("btn-join-room").onclick = async () => {
  const code = document.getElementById("input-room-code").value.trim().toUpperCase();
  if (code.length !== 5) return alert("Escribe el código de 5 letras");
  const stream = await startCamera();
  roomCode = code;

  peer = new Peer();
  peer.on("open", () => {
    const call = peer.call("xmas-booth-" + roomCode, stream);
    call.on("stream", remoteStream => {
      remoteVideo.srcObject = remoteStream;
      remoteVideo.play();
      isSolo = false;
      setOnlineBadge(true);
      initLayoutScreen();
      goToScreen("screen-layout");
    });
  });
};

// Modo prueba sola
document.getElementById("btn-solo-mode").onclick = async () => {
  await startCamera();
  isSolo = true;
  setOnlineBadge(false);
  initLayoutScreen();
  goToScreen("screen-layout");
};

document.getElementById("btn-lobby-solo").onclick = () => {
  isSolo = true;
  setOnlineBadge(false);
  initLayoutScreen();
  goToScreen("screen-layout");
};

function renderCodeBoxes(code) {
  const container = document.getElementById("code-boxes");
  container.innerHTML = code.split("").map(l => `<div class="code-digit">${l}</div>`).join("");
}

document.getElementById("btn-copy-link").onclick = () => {
  const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
  navigator.clipboard.writeText(url);
  alert("Enlace copiado: " + url);
};

document.getElementById("btn-share-link").onclick = async () => {
  const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
  if (navigator.share) {
    await navigator.share({ title: "Cabina Navideña", text: `Entra a mi sala con el código ${roomCode}`, url });
  } else {
    navigator.clipboard.writeText(url);
    alert("Enlace copiado: " + url);
  }
};

const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("room")) {
  document.getElementById("input-room-code").value = urlParams.get("room").toUpperCase();
}

// Pantalla 3: Formatos
function initLayoutScreen() {
  const grid = document.getElementById("layout-grid");
  grid.innerHTML = "";
  Object.values(CONFIG.layouts).forEach(lay => {
    const card = document.createElement("div");
    card.className = `bg-white/95 rounded-3xl p-5 text-center border-2 border-transparent cursor-pointer shadow-sm transition ${lay.id === selectedLayoutId ? "card-selected" : ""}`;
    card.innerHTML = `
      <div class="h-24 flex items-center justify-center mb-3">
        <div class="border-2 border-[#e04882] rounded-lg ${lay.id === '4cut' ? 'w-8 h-24' : lay.id === '2x2' ? 'w-20 h-16' : lay.id === '2cut' ? 'w-12 h-20' : 'w-14 h-16'}"></div>
      </div>
      <div class="font-bold text-base">${lay.name}</div>
      <div class="text-xs text-gray-400">${lay.subtitle}</div>
    `;
    card.onclick = () => {
      selectedLayoutId = lay.id;
      initLayoutScreen();
    };
    grid.appendChild(card);
  });
}

document.getElementById("btn-to-frames").onclick = () => {
  initFramesScreen();
  goToScreen("screen-frames");
};

// Pantalla 4: Marcos
function initFramesScreen() {
  const grid = document.getElementById("frames-grid");
  grid.innerHTML = "";
  const matchingFrames = CONFIG.frames.filter(f => f.layout === selectedLayoutId);
  if (!matchingFrames.some(f => f.id === selectedFrame?.id)) {
    selectedFrame = matchingFrames[0] || CONFIG.frames[0];
  }

  matchingFrames.forEach(frame => {
    const card = document.createElement("div");
    card.className = `h-fit bg-white/95 rounded-2xl p-3 text-center border-2 border-transparent cursor-pointer shadow-sm ${frame.id === selectedFrame.id ? "card-selected" : ""}`;
    card.innerHTML = `
      <div class="h-36 rounded-xl mb-2 flex items-center justify-center overflow-hidden border border-gray-100" style="background:${frame.bgColor}">
        ${frame.image
          ? `<img src="${frame.image}" class="h-full w-auto object-contain" />`
          : `<span class="text-xs font-bold px-2" style="color:${frame.textColor}">${frame.footerText}</span>`}
      </div>
      <div class="font-bold text-sm">${frame.name}</div>
    `;
    card.onclick = () => {
      selectedFrame = frame;
      initFramesScreen();
    };
    grid.appendChild(card);
  });
}

// Pantalla 5: Cabina en vivo
document.getElementById("btn-start-booth").onclick = () => {
  const layout = CONFIG.layouts[selectedLayoutId];
  liveCanvas.width = layout.width;
  liveCanvas.height = layout.height;
  capturedShots = [];

  if (selectedFrame.image) {
    frameImageObj = new Image();
    frameImageObj.src = selectedFrame.image;
  } else {
    frameImageObj = null;
  }

  updateShotCounter();
  goToScreen("screen-booth");
  requestAnimationFrame(renderLiveLoop);
};

document.getElementById("btn-flip-mirror").onclick = () => {
  mirrorLocal = !mirrorLocal;
};

function updateShotCounter() {
  const total = CONFIG.layouts[selectedLayoutId].shots;
  const current = Math.min(capturedShots.length + 1, total);
  document.getElementById("shot-counter").textContent = `Foto ${current} / ${total}`;
}

function drawVideoCover(ctx, video, x, y, w, h, mirror = false) {
  if (!video || video.readyState < 2) {
    ctx.fillStyle = "#f3e8ec";
    ctx.fillRect(x, y, w, h);
    return;
  }
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const scale = Math.max(w / vw, h / vh);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (vw - sw) / 2;
  const sy = (vh - sh) / 2;

  ctx.save();
  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.drawImage(video, sx, sy, sw, sh, x, y, w, h);
  }
  ctx.restore();
}

function renderComposition(ctx, showLiveInCurrentSlot = true) {
  const layout = CONFIG.layouts[selectedLayoutId];
  ctx.fillStyle = selectedFrame.bgColor || "#ffffff";
  ctx.fillRect(0, 0, layout.width, layout.height);

  layout.slots.forEach((slot, idx) => {
    const halfW = slot.w / 2;
    if (capturedShots[idx]) {
      ctx.drawImage(capturedShots[idx], slot.x, slot.y, slot.w, slot.h);
    } else if (showLiveInCurrentSlot && idx === capturedShots.length) {
      drawVideoCover(ctx, localVideo, slot.x, slot.y, halfW, slot.h, mirrorLocal);
      const rightVideo = isSolo ? localVideo : remoteVideo;
      drawVideoCover(ctx, rightVideo, slot.x + halfW, slot.y, halfW, slot.h, !mirrorLocal);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }
  });

  if (frameImageObj && frameImageObj.complete) {
    ctx.drawImage(frameImageObj, 0, 0, layout.width, layout.height);
  } else if (selectedFrame.footerText) {
    ctx.fillStyle = selectedFrame.textColor || "#4a353b";
    ctx.font = "bold 28px Quicksand, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(selectedFrame.footerText, layout.width / 2, layout.height - 35);
  }
}

function renderLiveLoop() {
  if (document.getElementById("screen-booth").classList.contains("hidden")) return;
  renderComposition(liveCtx, true);
  requestAnimationFrame(renderLiveLoop);
}

document.getElementById("btn-capture").onclick = async () => {
  const btn = document.getElementById("btn-capture");
  btn.disabled = true;
  capturedShots = [];
  const layout = CONFIG.layouts[selectedLayoutId];

  for (let i = 0; i < layout.shots; i++) {
    updateShotCounter();
    await runCountdown(3);
    const slot = layout.slots[i];
    const snap = document.createElement("canvas");
    snap.width = slot.w;
    snap.height = slot.h;
    const sCtx = snap.getContext("2d");
    const halfW = slot.w / 2;
    drawVideoCover(sCtx, localVideo, 0, 0, halfW, slot.h, mirrorLocal);
    drawVideoCover(sCtx, isSolo ? localVideo : remoteVideo, halfW, 0, halfW, slot.h, !mirrorLocal);
    capturedShots.push(snap);
  }

  btn.disabled = false;
  openEditor();
};

function runCountdown(sec) {
  return new Promise(resolve => {
    const overlay = document.getElementById("countdown-overlay");
    const num = document.getElementById("countdown-number");
    overlay.classList.remove("hidden");
    let count = sec;
    num.textContent = count;
    const timer = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(timer);
        overlay.classList.add("hidden");
        resolve();
      } else {
        num.textContent = count;
      }
    }, 850);
  });
}

// Pantalla 6: Editor final
function openEditor() {
  const layout = CONFIG.layouts[selectedLayoutId];
  editorCanvas.width = layout.width;
  editorCanvas.height = layout.height;
  editorObjects = [];
  drawPaths = [];
  initStickersPanel();
  renderEditorCanvas();
  goToScreen("screen-editor");
}

function initStickersPanel() {
  const grid = document.getElementById("stickers-grid");
  grid.innerHTML = "";
  CONFIG.stickers.forEach(st => {
    const btn = document.createElement("button");
    btn.className = "p-2 rounded-xl bg-pink-50/70 hover:bg-pink-100 flex items-center justify-center text-2xl h-12";
    if (st.type === "emoji") {
      btn.textContent = st.value;
      btn.onclick = () => addStickerObject({ type: "emoji", value: st.value });
    } else {
      btn.innerHTML = `<img src="${st.src}" class="h-8 w-8 object-contain" />`;
      btn.onclick = () => {
        const img = new Image();
        img.src = st.src;
        img.onload = () => addStickerObject({ type: "image", img });
      };
    }
    grid.appendChild(btn);
  });
}

function addStickerObject(data) {
  editorObjects.push({
    ...data,
    x: editorCanvas.width / 2,
    y: editorCanvas.height / 2,
    size: 80
  });
  renderEditorCanvas();
}

document.getElementById("btn-add-text").onclick = () => {
  const txt = document.getElementById("custom-text-input").value.trim();
  if (!txt) return;
  editorObjects.push({
    type: "text",
    value: txt,
    color: document.getElementById("text-color").value,
    x: editorCanvas.width / 2,
    y: editorCanvas.height / 2,
    size: 36
  });
  document.getElementById("custom-text-input").value = "";
  renderEditorCanvas();
};

function renderEditorCanvas() {
  renderComposition(editorCtx, false);

  drawPaths.forEach(path => {
    if (path.points.length < 2) return;
    editorCtx.strokeStyle = path.color;
    editorCtx.lineWidth = path.size;
    editorCtx.lineCap = "round";
    editorCtx.beginPath();
    editorCtx.moveTo(path.points[0].x, path.points[0].y);
    path.points.forEach(p => editorCtx.lineTo(p.x, p.y));
    editorCtx.stroke();
  });

  editorObjects.forEach(obj => {
    editorCtx.save();
    if (obj.type === "emoji") {
      editorCtx.font = `${obj.size}px serif`;
      editorCtx.textAlign = "center";
      editorCtx.textBaseline = "middle";
      editorCtx.fillText(obj.value, obj.x, obj.y);
    } else if (obj.type === "image") {
      editorCtx.drawImage(obj.img, obj.x - obj.size / 2, obj.y - obj.size / 2, obj.size, obj.size);
    } else if (obj.type === "text") {
      editorCtx.fillStyle = obj.color;
      editorCtx.font = `bold ${obj.size}px Quicksand, sans-serif`;
      editorCtx.textAlign = "center";
      editorCtx.textBaseline = "middle";
      editorCtx.fillText(obj.value, obj.x, obj.y);
    }
    editorCtx.restore();
  });
}

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(b => {
      b.classList.remove("bg-[#231d1f]", "text-white");
      b.classList.add("bg-white", "text-[#2d2326]");
    });
    btn.classList.add("bg-[#231d1f]", "text-white");
    btn.classList.remove("bg-white", "text-[#2d2326]");

    currentTool = btn.dataset.tab;
    ["stickers", "draw", "text"].forEach(p => {
      document.getElementById("panel-" + p).classList.toggle("hidden", p !== currentTool);
    });
  };
});

function getCanvasPos(e) {
  const rect = editorCanvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) * (editorCanvas.width / rect.width),
    y: (clientY - rect.top) * (editorCanvas.height / rect.height)
  };
}

editorCanvas.addEventListener("pointerdown", e => {
  const pos = getCanvasPos(e);
  if (currentTool === "draw") {
    isDrawing = true;
    drawPaths.push({
      color: document.getElementById("draw-color").value,
      size: Number(document.getElementById("draw-size").value),
      points: [pos]
    });
  } else {
    selectedObjectIndex = editorObjects.findLastIndex(
      obj => Math.hypot(obj.x - pos.x, obj.y - pos.y) < 60
    );
    if (selectedObjectIndex !== -1) isDragging = true;
  }
});

editorCanvas.addEventListener("pointermove", e => {
  const pos = getCanvasPos(e);
  if (isDrawing) {
    drawPaths[drawPaths.length - 1].points.push(pos);
    renderEditorCanvas();
  } else if (isDragging && selectedObjectIndex !== -1) {
    editorObjects[selectedObjectIndex].x = pos.x;
    editorObjects[selectedObjectIndex].y = pos.y;
    renderEditorCanvas();
  }
});

window.addEventListener("pointerup", () => {
  isDrawing = false;
  isDragging = false;
});

document.getElementById("btn-clear-decorations").onclick = () => {
  editorObjects = [];
  drawPaths = [];
  renderEditorCanvas();
};

document.getElementById("btn-download").onclick = () => {
  const link = document.createElement("a");
  link.download = `cabina-navidena-${Date.now()}.png`;
  link.href = editorCanvas.toDataURL("image/png");
  link.click();
};
