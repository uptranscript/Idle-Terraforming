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
  const container = document.getElementById('game-container');
  const containerW = container.clientWidth;
  const containerH = container.clientHeight;

  const aspect = CANVAS.width / CANVAS.height;
  let displayW, displayH;

  if (containerW / containerH > aspect) {
    displayH = containerH;
    displayW = displayH * aspect;
  } else {
    displayW = containerW;
    displayH = displayW / aspect;
  }

  canvas.style.width = `${Math.floor(displayW)}px`;
  canvas.style.height = `${Math.floor(displayH)}px`;

  scaleX = CANVAS.width / displayW;
  scaleY = CANVAS.height / displayH;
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
