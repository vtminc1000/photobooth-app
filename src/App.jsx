import { useRef, useState } from "react";
import "./App.css";

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const stripCanvasRef = useRef(null);
  const shutterSound = new Audio("/sounds/camera.mp3");

  const [photos, setPhotos] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [name, setName] = useState("");
  const [filter, setFilter] = useState("none");
  const [timer, setTimer] = useState(3);
  const [companionType, setCompanionType] = useState("none");
  const [selectedFrame, setSelectedFrame] = useState("cream");
  const [selectedCompanion, setSelectedCompanion] = useState("");
  const [flash, setFlash] = useState(false);
  const [dragPos, setDragPos] = useState({ x: 300, y: 300 });
  const [isDragging, setIsDragging] = useState(false);
  const [scale, setScale] = useState(1);

  const handleMouseDown = () => {
  setIsDragging(true);
};

const handleMouseUp = () => {
  setIsDragging(false);
};

const handleMouseMove = (e) => {
  if (!isDragging) return;

  const rect = e.currentTarget.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  setDragPos({ x, y });
};

  const filterOptions = {
    none: "none",
    soft: "brightness(1.1) contrast(1.05) saturate(1.2)",
    pink: "sepia(0.15) saturate(1.4) hue-rotate(-10deg) brightness(1.08)",
    vintage: "sepia(0.45) contrast(1.1) brightness(1.05)",
    bw: "grayscale(1)",
  };

  const frameOptions = {
    cream: { bg: "#fff7df", photoBg: "#ffffff", title: "#8b5a2b", accent: "#ffb703", second: "#ff8fab" },
    pink: { bg: "#ffe4ec", photoBg: "#ffffff", title: "#9d4edd", accent: "#ff5d8f", second: "#ffafcc" },
    yellow: { bg: "#fff1a8", photoBg: "#fffdf4", title: "#7a4b25", accent: "#ffb703", second: "#fb8500" },
    brown: { bg: "#f4e1c1", photoBg: "#fffaf0", title: "#5c3d2e", accent: "#b08968", second: "#7f5539" },
    nailoong: { bg: "#fff7df", photoBg: "#ffffff", title: "#8b5a2b", accent: "#ff8fab", second: "#ffb703" },
  };

  const companionOptions = {
    nailoong: [
      { name: "Nailoong 1", src: "/images/hd_restoration_result_image.png" },
      { name: "Nailoong 2", src: "/images/hd_restoration_result_image%20(1).png" },
      { name: "Nailoong 3", src: "/images/hd_restoration_result_image%20(2).png" },
      { name: "Nailoong 4", src: "/images/hd_restoration_result_image%20(3).png" },
    ],
    kpop: [
      { name: "Idol K-Pop 1", src: "/images/idol1.png" },
      { name: "Idol K-Pop 2", src: "/images/idol2.png" },
      { name: "Idol K-Pop 3", src: "/images/idol3.png" },
    ],
  };

  const loadImage = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
    });

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    videoRef.current.srcObject = stream;
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");

    ctx.filter = filterOptions[filter];
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";

    if (companionType !== "none" && selectedCompanion) {
      const companion = await loadImage(selectedCompanion);

      if (companion) {
        const size = canvas.width * 0.65 * scale;
        const x = dragPos.x - size / 2;
        const y = dragPos.y - size / 2;

        ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;

        ctx.drawImage(companion, x, y, size, size);

        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
      }
    }

    return canvas.toDataURL("image/png");
  };

  const takePhotoWithTimer = async () => {
    if (photos.length >= 4) {
      alert("Maksimal 4 foto yaa");
      return;
    }

    if (Number(timer) !== 0) {
      for (let t = Number(timer); t > 0; t--) {
        setCountdown(t);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    setCountdown("📸");
setFlash(true);

shutterSound.currentTime = 0;
shutterSound.play();

await new Promise((r) => setTimeout(r, 150));

const img = await capturePhoto();

setFlash(false);
    setPhotos((prev) => [...prev, img]);

    await new Promise((r) => setTimeout(r, 500));
    setCountdown(null);
  };

  const startAutoPhotobooth = async () => {
    setPhotos([]);

    for (let i = 0; i < 4; i++) {
      if (Number(timer) !== 0) {
        for (let t = Number(timer); t > 0; t--) {
          setCountdown(t);
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      setCountdown("📸");
setFlash(true);

shutterSound.currentTime = 0;
shutterSound.play();

await new Promise((r) => setTimeout(r, 150));

const img = await capturePhoto();

setFlash(false);
      setPhotos((prev) => [...prev, img]);

      await new Promise((r) => setTimeout(r, 700));
    }

    setCountdown(null);
  };

  const retakeLastPhoto = () => {
    setPhotos((prev) => prev.slice(0, -1));
  };

  const resetPhotos = () => {
    setPhotos([]);
  };

  const handleCompanionTypeChange = (value) => {
    setCompanionType(value);

    if (value === "none") {
      setSelectedCompanion("");
    } else {
      setSelectedCompanion(companionOptions[value][0].src);
    }
  };

  const downloadStrip = async () => {
    const frame = frameOptions[selectedFrame];
    const stripCanvas = stripCanvasRef.current;
    const ctx = stripCanvas.getContext("2d");

    const stripWidth = 500;
    const photoWidth = 430;
    const photoHeight = 310;
    const gap = 18;
    const headerHeight = 140;
    const footerHeight = 150;

    stripCanvas.width = stripWidth;
    stripCanvas.height =
      headerHeight +
      footerHeight +
      photos.length * photoHeight +
      (photos.length - 1) * gap;

    if (selectedFrame === "nailoong") {
      const bg = await loadImage("/images/nailoong%20(2).png");

      if (bg) {
        const pattern = ctx.createPattern(bg, "repeat");
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
      }

      ctx.fillStyle = "rgba(255, 247, 223, 0.82)";
      ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
    } else {
      ctx.fillStyle = frame.bg;
      ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
    }

    ctx.textAlign = "center";


    ctx.font = "bold 22px Arial";
    ctx.fillStyle = frame.second;
    ctx.fillText("PHOTOBOOTH", stripWidth / 2, 82);

    ctx.font = "18px Arial";
    ctx.fillStyle = frame.title;
    ctx.fillText(name || "Sweet Memories", stripWidth / 2, 112);

    for (let i = 0; i < photos.length; i++) {
      const img = await loadImage(photos[i]);

      const x = (stripWidth - photoWidth) / 2;
      const y = headerHeight + i * (photoHeight + gap);

      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;

      ctx.fillStyle = frame.photoBg;
      ctx.fillRect(x - 10, y - 10, photoWidth + 20, photoHeight + 20);

      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.strokeStyle = frame.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(x - 10, y - 10, photoWidth + 20, photoHeight + 20);

      if (img) {
        ctx.drawImage(img, x, y, photoWidth, photoHeight);
      }

      ctx.font = "26px Arial";
      ctx.fillStyle = frame.accent;
      ctx.fillText("✦", 45, y + 35);
      ctx.fillText("♡", stripWidth - 45, y + 45);
    }

    ctx.font = "bold 24px Arial";
    ctx.fillStyle = frame.accent;
    ctx.fillText("PHOTOBOOTH", stripWidth / 2, stripCanvas.height - 105);

    const date = new Date().toLocaleDateString();
    ctx.font = "18px Arial";
    ctx.fillStyle = frame.title;
    ctx.fillText(date, stripWidth / 2, stripCanvas.height - 78);

    const logo = await loadImage("/images/logo.png");

    if (logo) {
      const logoWidth = 200;
      const logoHeight = 100;
      const logoX = stripCanvas.width / 2 - logoWidth / 2;
      const logoY = stripCanvas.height - logoHeight + 20;

      ctx.globalAlpha = 0.9;
      ctx.drawImage(logo, logoX, logoY, logoWidth, logoHeight);
      ctx.globalAlpha = 1;
    }

    const link = document.createElement("a");
    link.download = "vtminc1000-photobooth.png";
    link.href = stripCanvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="app">
      {flash && <div className="flash"></div>}
      <img src="/images/nailoong1.jpg" className="mascot mascot-left" />
      <img src="/images/nailoong2.jpg" className="mascot mascot-right" />

      <header className="header">
        <img src="/images/logo.png" className="logo" />
        <h2>PHOTOBOOTH</h2>
        <p>Smile! You're on Photobooth ♡</p>
      </header>

      <main className="layout">
        <section className="camera-card">
          <h3>✨ MASUKKAN NAMAMU ✨</h3>

          <input
            type="text"
            placeholder="Masukkan nama..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="controls-row">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="none">Normal</option>
              <option value="soft">Soft Cute</option>
              <option value="pink">Pink Dreamy</option>
              <option value="vintage">Vintage</option>
              <option value="bw">Black & White</option>
            </select>

            <select value={timer} onChange={(e) => setTimer(e.target.value)}>
              <option value="0">Tanpa Timer</option>
              <option value="3">Timer 3 Detik</option>
              <option value="5">Timer 5 Detik</option>
            </select>
          </div>

          <select
            value={selectedFrame}
            onChange={(e) => setSelectedFrame(e.target.value)}
          >
            <option value="cream">Frame Cream Cute</option>
            <option value="pink">Frame Pink Sweet</option>
            <option value="yellow">Frame Yellow Nailoong</option>
            <option value="brown">Frame Brown Classic</option>
            <option value="nailoong">Frame Nailoong Cute</option>
          </select>

          <select
            value={companionType}
            onChange={(e) => handleCompanionTypeChange(e.target.value)}
          >
            <option value="none">Foto Sendiri</option>
            <option value="nailoong">Foto Bareng Nailoong</option>
            <option value="kpop">Foto Bareng Idol K-Pop</option>
          </select>

          {companionType !== "none" && (
            <div style={{ marginTop: "10px" }}>
              <label>Ukuran Idol</label>
              <input
                type="range"
                min="0.3"
                max="1.5"
                step="0.1"
                value={scale}
                onChange={(e) => setScale(e.target.value)}
              />
            </div>
          )}

          {companionType !== "none" && (
            <select
              value={selectedCompanion}
              onChange={(e) => setSelectedCompanion(e.target.value)}
            >
              {companionOptions[companionType].map((item, index) => (
                <option key={index} value={item.src}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
          

          <div
            className="video-box"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <video
              ref={videoRef}
              autoPlay
              style={{ filter: filterOptions[filter] }}
            />

            {companionType !== "none" && selectedCompanion && (
              <img
                src={selectedCompanion}
                className="nailoong-preview"
                alt="Companion"
                onMouseDown={handleMouseDown}
                style={{
                  left: dragPos.x,
                  top: dragPos.y,
                  transform: "translate(-50%, -50%)",
                  
                }}
                style={{
                  left: dragPos.x,
                  top: dragPos.y,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                }}
              />
            )}

            <div className="rec-badge">● REC</div>
            <div className="camera-active">🟢 Kamera aktif</div>
          </div>

          <div className="countdown-box">
            <p>BERSIAP FOTO!</p>
            <div key={countdown} className="countdown">
              {countdown !== null ? countdown : `${photos.length}/4 Foto`}
            </div>
          </div>

          <div className="buttons">
            <button onClick={startCamera}>📷 Start Camera</button>
            <button onClick={takePhotoWithTimer}>✨ Take 1 Foto</button>
            <button onClick={startAutoPhotobooth}>⚡ Auto 4 Foto</button>
            <button onClick={retakeLastPhoto}>↩ Retake</button>
            <button onClick={resetPhotos}>🗑 Reset</button>
          </div>
        </section>

        <section className="result-card">
          <h3>🌼 HASIL PHOTOBOOTH 🌼</h3>

          <div className={`photo-strip frame-${selectedFrame}`}>
            {photos.length === 0 ? (
              <p className="empty">Hasil fotomu akan muncul di sini</p>
            ) : (
              photos.map((photo, index) => (
                <div className="photo-frame" key={index}>
                  <img src={photo} alt={`Foto ${index + 1}`} />
                  <span>♡</span>
                </div>
              ))
            )}
          </div>

          {photos.length > 0 && (
            <button className="download" onClick={downloadStrip}>
              ⬇ Download
            </button>
          )}
        </section>
      </main>

      <canvas ref={canvasRef} style={{ display: "none" }} />
      <canvas ref={stripCanvasRef} style={{ display: "none" }} />
    </div>
  );
}

export default App;