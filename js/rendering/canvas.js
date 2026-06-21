import { CANVAS } from '../config.js';

let canvas, ctx;
let scaleX = 1;
let scaleY = 1;

export function initCanvas() {
  canvas = document.getElementById('game-canvas');
  ctx = canvas.getContext('2d');

  canvas.width = CANVAS.width;
  canvas.height = CANVAS.height;
  ctx.imageSmoothingEnabled = false;

  resize();
  window.addEventListener('resize', resize);

  return { canvas, ctx };
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  scaleX = CANVAS.width / w;
  scaleY = CANVAS.height / h;
}

export function getCtx() {
  return ctx;
}

export function getCanvas() {
  return canvas;
}

export function clearCanvas() {
  ctx.fillStyle = '#0a0a12';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
}

export function screenToCanvas(screenX, screenY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (screenX - rect.left) * scaleX,
    y: (screenY - rect.top) * scaleY,
  };
}

export function getCanvasRect() {
  return canvas.getBoundingClientRect();
}
