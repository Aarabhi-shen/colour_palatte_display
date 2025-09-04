// server.js
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Convert HSL → HEX
function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = x => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

// Convert HEX → HSL
function hexToHSL(H) {
  H = H.replace(/^#/, "");
  if (H.length === 3) H = H.split("").map(c => c + c).join("");
  const r = parseInt(H.substr(0, 2), 16) / 255;
  const g = parseInt(H.substr(2, 2), 16) / 255;
  const b = parseInt(H.substr(4, 2), 16) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)); break;
      case g: h = ((b - r) / d + 2); break;
      case b: h = ((r - g) / d + 4); break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// Generate palette by type
app.get("/palette/:type", (req, res) => {
  const type = req.params.type || "medium";
  const baseHue = Math.floor(Math.random() * 360);
  const saturation = 70;
  const lightness = type === "light" ? 70 : type === "dark" ? 30 : 50;

  const step = 15;
  const colors = [];

  for (let i = -2; i <= 2; i++) {
    const hue = (baseHue + i * step + 360) % 360;
    colors.push(hslToHex(hue, saturation, lightness).toUpperCase());
  }

  res.json({ paletteType: type, colors });
});

// Generate palette from given hex color
app.post("/palette/from-color", (req, res) => {
  const { hex } = req.body;
  if (!hex) return res.status(400).json({ error: "Hex color is required" });

  const { h, s, l } = hexToHSL(hex);
  const step = 15;
  const colors = [];

  for (let i = -2; i <= 2; i++) {
    const hue = (h + i * step + 360) % 360;
    colors.push(hslToHex(hue, s, l).toUpperCase());
  }

  res.json({ base: hex.toUpperCase(), colors });
});

app.listen(PORT, () => console.log(`🎨 Palette server running at http://localhost:${PORT}`));
