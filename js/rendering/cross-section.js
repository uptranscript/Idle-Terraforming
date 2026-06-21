import { CANVAS, PARAMETERS } from '../config.js';
import { getSprite } from './sprites.js';

const LAYERS = [
  { id: 'core', label: 'Core', baseColor: [255, 120, 20], heightRatio: 0.15 },
  { id: 'mantle', label: 'Mantle', baseColor: [180, 60, 10], heightRatio: 0.25 },
  { id: 'crust', label: 'Crust', baseColor: [100, 80, 60], heightRatio: 0.10 },
  { id: 'atmosphere', label: 'Atmosphere', baseColor: [60, 80, 140], heightRatio: 0.35 },
  { id: 'space', label: 'Space', baseColor: [10, 10, 18], heightRatio: 0.15 },
];

let layerBounds = [];
let selectedLayer = null;
let spriteTimer = 0;

export function getSelectedLayer() {
  return selectedLayer;
}

export function setSelectedLayer(id) {
  selectedLayer = id;
}

function computeLayerBounds(state) {
  const viewWidth = Math.floor(CANVAS.width * 0.55);
  const viewHeight = CANVAS.height;
  const startX = 0;

  const totalGasMass = (state.parameters.co2 || 0) + (state.parameters.n2 || 0) +
    (state.parameters.h2o || 0) + (state.parameters.o2 || 0) + (state.parameters.ch4 || 0);
  const atmosphereScale = Math.min(2, Math.max(0.5, totalGasMass / 3000));

  const bounds = [];
  let currentY = viewHeight;

  for (const layer of LAYERS) {
    let ratio = layer.heightRatio;
    if (layer.id === 'atmosphere') {
      ratio *= atmosphereScale;
    }
    if (layer.id === 'space') {
      ratio = Math.max(0.05, ratio / atmosphereScale);
    }

    const height = Math.floor(viewHeight * ratio);
    const top = currentY - height;
    bounds.push({
      ...layer,
      x: startX,
      y: Math.max(0, top),
      width: viewWidth,
      height: Math.min(height, currentY),
    });
    currentY = Math.max(0, top);
  }

  layerBounds = bounds;
  return bounds;
}

function getLayerColor(layer, state) {
  const [r, g, b] = layer.baseColor;
  switch (layer.id) {
    case 'core': {
      const ceRatio = (state.parameters.coreEnergy || 0) / PARAMETERS.coreEnergy.max;
      const brightness = 0.3 + ceRatio * 0.7;
      return `rgb(${Math.floor(r * brightness)}, ${Math.floor(g * brightness)}, ${Math.floor(b * brightness)})`;
    }
    case 'atmosphere': {
      const co2Ratio = Math.min(1, (state.parameters.co2 || 0) / 1000);
      const tintR = Math.floor(r + co2Ratio * 40);
      const tintG = Math.floor(g - co2Ratio * 20);
      return `rgb(${tintR}, ${tintG}, ${b})`;
    }
    default:
      return `rgb(${r}, ${g}, ${b})`;
  }
}

export function renderCrossSection(state) {
  const { ctx } = getDrawContext();
  if (!ctx) return;

  const bounds = computeLayerBounds(state);
  spriteTimer += 16;

  for (const layer of bounds) {
    ctx.fillStyle = getLayerColor(layer, state);
    ctx.fillRect(layer.x, layer.y, layer.width, layer.height);

    if (selectedLayer === layer.id) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(layer.x, layer.y, layer.width - 1, layer.height - 1);
    }

    drawLayerSprites(ctx, layer, state);
  }

  drawLayerBorders(ctx, bounds);
}

function drawLayerSprites(ctx, layer, state) {
  if (layer.id === 'mantle') {
    const magma = getSprite('magma');
    if (magma) {
      magma.update(16);
      for (let x = layer.x; x < layer.x + layer.width; x += 20) {
        magma.draw(ctx, x, layer.y + layer.height / 2 - 8, 1);
      }
    }
  }

  if (layer.id === 'crust') {
    const tectonics = state.parameters.tectonicActivity || 30;
    if (tectonics > 20) {
      const volcano = getSprite('volcano');
      if (volcano) {
        volcano.update(16);
        volcano.draw(ctx, layer.x + layer.width / 2 - 8, layer.y - 8, 1);
      }
    }
  }

  if (layer.id === 'atmosphere') {
    const shimmer = getSprite('shimmer');
    if (shimmer) {
      shimmer.update(16);
      for (let x = layer.x; x < layer.x + layer.width; x += 24) {
        shimmer.draw(ctx, x, layer.y + 4, 1);
      }
    }
  }
}

function drawLayerBorders(ctx, bounds) {
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 1;
  for (const layer of bounds) {
    if (layer.id !== 'space') {
      ctx.beginPath();
      ctx.moveTo(layer.x, layer.y);
      ctx.lineTo(layer.x + layer.width, layer.y);
      ctx.stroke();
    }
  }
}

export function hitTestLayer(canvasX, canvasY) {
  for (const layer of layerBounds) {
    if (
      canvasX >= layer.x && canvasX < layer.x + layer.width &&
      canvasY >= layer.y && canvasY < layer.y + layer.height
    ) {
      return layer.id;
    }
  }
  return null;
}

export function getLayerBounds() {
  return layerBounds;
}

let drawCtx = null;

function getDrawContext() {
  if (!drawCtx) {
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      drawCtx = { ctx: canvas.getContext('2d'), canvas };
    }
  }
  return drawCtx || { ctx: null };
}
