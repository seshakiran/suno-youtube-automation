/**
 * Thumbnail Generator - Create viral thumbnails for focus music
 * 
 * Creates aesthetic lo-fi/study style thumbnails that attract views
 */

import { createCanvas, loadImage, Canvas } from "canvas";
import * as fs from "fs";
import * as path from "path";

interface ThumbnailOptions {
  width?: number;
  height?: number;
  style?: "lofi" | "neon" | "minimal" | "wave";
}

const DEFAULT_WIDTH = 1280;
const DEFAULT_HEIGHT = 720;

export async function generateThumbnail(
  title: string,
  options: ThumbnailOptions = {}
): Promise<string> {
  const { width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT, style = "lofi" } = options;

  const outputDir = process.env.OUTPUT_DIR || "./output";
  const outputPath = path.join(outputDir, `thumbnail_${Date.now()}.png`);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`🎨 Generating ${style} thumbnail: "${title}"`);

  switch (style) {
    case "lofi":
      await createLofiThumbnail(title, width, height, outputPath);
      break;
    case "neon":
      await createNeonThumbnail(title, width, height, outputPath);
      break;
    case "wave":
      await createWaveThumbnail(title, width, height, outputPath);
      break;
    default:
      await createMinimalThumbnail(title, width, height, outputPath);
  }

  console.log(`✅ Thumbnail saved: ${outputPath}`);
  return outputPath;
}

// Lofi aesthetic - dark, cozy, vinyl vibes
async function createLofiThumbnail(
  title: string,
  width: number,
  height: number,
  outputPath: string
): Promise<void> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Dark gradient background
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#1a1a2e");
  gradient.addColorStop(0.5, "#16213e");
  gradient.addColorStop(1, "#0f3460");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add some noise effect with dots
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  for (let i = 0; i < 1000; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Decorative circle (vinyl record)
  ctx.strokeStyle = "rgba(233, 69, 96, 0.3)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 200, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 150, 0, Math.PI * 2);
  ctx.stroke();

  // Center dot
  ctx.fillStyle = "#e94560";
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 30, 0, Math.PI * 2);
  ctx.fill();

  // Title text
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 60px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  
  // Wrap title if too long
  const words = title.split(" ");
  let line = "";
  let y = height / 2 + 280;
  const lineHeight = 70;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > width - 100 && i > 0) {
      ctx.fillText(line, width / 2, y);
      line = words[i] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, width / 2, y);

  // "FOCUS MUSIC" label
  ctx.fillStyle = "#e94560";
  ctx.font = "bold 24px Arial";
  ctx.fillText("🎵 FOCUS MUSIC", width / 2, height - 60);

  // Save
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(outputPath, buffer);
}

// Neon style - glowing, colorful
async function createNeonThumbnail(
  title: string,
  width: number,
  height: number,
  outputPath: string
): Promise<void> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Dark background
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, width, height);

  // Neon glow effect
  const colors = ["#00ffff", "#ff00ff", "#ffff00", "#00ff00"];
  
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(Math.random() * width, 0);
    ctx.lineTo(Math.random() * width, height);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 80px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, width / 2, height / 2);

  // Music notes
  ctx.font = "40px Arial";
  ctx.fillText("🎵 🎶 🎧", width / 2, height - 80);

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(outputPath, buffer);
}

// Wave style - audio visualization
async function createWaveThumbnail(
  title: string,
  width: number,
  height: number,
  outputPath: string
): Promise<void> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Gradient background
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, "#667eea");
  gradient.addColorStop(0.5, "#764ba2");
  gradient.addColorStop(1, "#f093fb");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Draw audio waves
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 3;

  for (let y = height / 2 - 100; y <= height / 2 + 100; y += 50) {
    ctx.beginPath();
    for (let x = 0; x < width; x += 10) {
      const amplitude = Math.sin(x * 0.02 + y * 0.01) * 30;
      const yOffset = Math.sin(x * 0.01) * amplitude;
      if (x === 0) {
        ctx.moveTo(x, y + yOffset);
      } else {
        ctx.lineTo(x, y + yOffset);
      }
    }
    ctx.stroke();
  }

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 60px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, width / 2, height / 2);

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(outputPath, buffer);
}

// Minimal style - clean, simple
async function createMinimalThumbnail(
  title: string,
  width: number,
  height: number,
  outputPath: string
): Promise<void> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // White background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Title
  ctx.fillStyle = "#000000";
  ctx.font = "bold 60px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, width / 2, height / 2);

  // Decorative line
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 100, height / 2 + 80);
  ctx.lineTo(width / 2 + 100, height / 2 + 80);
  ctx.stroke();

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(outputPath, buffer);
}

console.log("🖼️ Thumbnail Generator Module loaded");