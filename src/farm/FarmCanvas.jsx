import { useEffect, useRef, useState } from "react";
import { TILE, MAP, COLS, LINES, WIDTH, HEIGHT, tileAt, isSolid, START } from "./map.js";

const SPEED = 140; // pixels per second
const SIZE = 20; // the farmer is a SIZE x SIZE square
const KEYS = {
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
};

// Small deterministic noise so the grass looks the same every frame.
function speckle(col, row) {
  const n = Math.sin(col * 12.9898 + row * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function drawTile(ctx, tile, col, row) {
  const x = col * TILE;
  const y = row * TILE;
  const s = speckle(col, row);

  // Grass under everything, so trees and water sit on it.
  ctx.fillStyle = s > 0.5 ? "#7cb342" : "#77ad3e";
  ctx.fillRect(x, y, TILE, TILE);
  if (s > 0.7) {
    ctx.fillStyle = "#689f38";
    ctx.fillRect(x + 6 + s * 10, y + 8, 2, 5);
    ctx.fillRect(x + 18, y + 18 + s * 6, 2, 5);
  }

  if (tile === "d") {
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(x, y, TILE, TILE);
    // Tilled furrows.
    ctx.fillStyle = "#6d4c41";
    for (let i = 4; i < TILE; i += 8) ctx.fillRect(x + 2, y + i, TILE - 4, 3);
  } else if (tile === "w") {
    ctx.fillStyle = "#4fc3f7";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#b3e5fc";
    ctx.fillRect(x + 6 + s * 8, y + 10, 8, 2);
  } else if (tile === "t") {
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(x + 13, y + 18, 6, 12);
    ctx.fillStyle = s > 0.5 ? "#2e7d32" : "#33691e";
    ctx.beginPath();
    ctx.arc(x + 16, y + 14, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The static map is drawn once to an offscreen canvas and copied each frame.
function renderMap() {
  const layer = document.createElement("canvas");
  layer.width = WIDTH;
  layer.height = HEIGHT;
  const ctx = layer.getContext("2d");
  for (let row = 0; row < LINES; row++) {
    for (let col = 0; col < COLS; col++) drawTile(ctx, MAP[row][col], col, row);
  }
  // A darker border around the planting area.
  ctx.strokeStyle = "#4e342e";
  ctx.lineWidth = 2;
  for (let row = 0; row < LINES; row++) {
    for (let col = 0; col < COLS; col++) {
      if (MAP[row][col] !== "d") continue;
      const x = col * TILE;
      const y = row * TILE;
      if (tileAt(col, row - 1) !== "d") line(ctx, x, y, x + TILE, y);
      if (tileAt(col, row + 1) !== "d") line(ctx, x, y + TILE, x + TILE, y + TILE);
      if (tileAt(col - 1, row) !== "d") line(ctx, x, y, x, y + TILE);
      if (tileAt(col + 1, row) !== "d") line(ctx, x + TILE, y, x + TILE, y + TILE);
    }
  }
  return layer;
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// True if a farmer centred on (x, y) would overlap a solid tile.
function blocked(x, y) {
  const half = SIZE / 2;
  const corners = [
    [x - half, y - half], [x + half - 1, y - half],
    [x - half, y + half - 1], [x + half - 1, y + half - 1],
  ];
  return corners.some(([cx, cy]) => isSolid(tileAt(Math.floor(cx / TILE), Math.floor(cy / TILE))));
}

function typingInField(event) {
  const tag = event.target?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable;
}

export default function FarmCanvas() {
  const canvasRef = useRef(null);
  const [onDirt, setOnDirt] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const mapLayer = renderMap();
    const held = new Set();
    const farmer = { ...START };
    let lastOnDirt = false;
    let last = performance.now();
    let frame = 0;

    function onKeyDown(e) {
      const dir = KEYS[e.code];
      if (!dir || typingInField(e)) return;
      e.preventDefault(); // keep the arrow keys from scrolling the page
      held.add(dir);
    }
    function onKeyUp(e) {
      const dir = KEYS[e.code];
      if (dir) held.delete(dir);
    }
    function onBlur() {
      held.clear();
    }

    function step(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      let dx = (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0);
      let dy = (held.has("down") ? 1 : 0) - (held.has("up") ? 1 : 0);
      if (dx && dy) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
      }
      // Move one axis at a time so the farmer slides along walls.
      const nx = farmer.x + dx * SPEED * dt;
      if (!blocked(nx, farmer.y)) farmer.x = nx;
      const ny = farmer.y + dy * SPEED * dt;
      if (!blocked(farmer.x, ny)) farmer.y = ny;

      const col = Math.floor(farmer.x / TILE);
      const row = Math.floor(farmer.y / TILE);
      const dirt = tileAt(col, row) === "d";
      if (dirt !== lastOnDirt) {
        lastOnDirt = dirt;
        setOnDirt(dirt);
      }

      ctx.drawImage(mapLayer, 0, 0);
      if (dirt) {
        // Highlight the plot tile the farmer is standing on.
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 2;
        ctx.strokeRect(col * TILE + 1, row * TILE + 1, TILE - 2, TILE - 2);
      }
      // Shadow, then the farmer.
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(farmer.x - SIZE / 2 + 2, farmer.y - SIZE / 2 + 4, SIZE, SIZE);
      ctx.fillStyle = "#ff7043";
      ctx.fillRect(farmer.x - SIZE / 2, farmer.y - SIZE / 2, SIZE, SIZE);
      ctx.strokeStyle = "#bf360c";
      ctx.lineWidth = 2;
      ctx.strokeRect(farmer.x - SIZE / 2 + 1, farmer.y - SIZE / 2 + 1, SIZE - 2, SIZE - 2);

      frame = requestAnimationFrame(step);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <div className="farm">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="farm-canvas"
        aria-label="Mapa da fazenda. Use as setas ou WASD para andar."
      />
      <p className="muted farm-hint">
        {onDirt ? "🟫 Você está na área de plantio" : "Ande com as setas ou WASD"}
      </p>
    </div>
  );
}
