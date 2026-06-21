const spriteMap = new Map();

export class SpriteAnimation {
  constructor(image, frameWidth, frameHeight, frameCount, fps = 8) {
    this.image = image;
    this.frameWidth = frameWidth;
    this.frameHeight = frameHeight;
    this.frameCount = frameCount;
    this.fps = fps;
    this.frameDuration = 1000 / fps;
    this.elapsed = 0;
    this.currentFrame = 0;
  }

  update(deltaMs) {
    this.elapsed += deltaMs;
    if (this.elapsed >= this.frameDuration) {
      this.currentFrame = (this.currentFrame + 1) % this.frameCount;
      this.elapsed -= this.frameDuration;
    }
  }

  draw(ctx, x, y, scale = 1) {
    const sx = this.currentFrame * this.frameWidth;
    ctx.drawImage(
      this.image,
      sx, 0, this.frameWidth, this.frameHeight,
      Math.floor(x), Math.floor(y),
      Math.floor(this.frameWidth * scale), Math.floor(this.frameHeight * scale),
    );
  }

  reset() {
    this.currentFrame = 0;
    this.elapsed = 0;
  }
}

export function createPlaceholderSprite(frameWidth, frameHeight, frameCount, colors) {
  const canvas = document.createElement('canvas');
  canvas.width = frameWidth * frameCount;
  canvas.height = frameHeight;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < frameCount; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(i * frameWidth, 0, frameWidth, frameHeight);
    ctx.fillStyle = colors[(i + 1) % colors.length];
    const inset = Math.floor(frameWidth * 0.25);
    ctx.fillRect(
      i * frameWidth + inset,
      inset,
      frameWidth - inset * 2,
      frameHeight - inset * 2,
    );
  }

  const img = new Image();
  img.src = canvas.toDataURL();
  return img;
}

export function registerSprite(name, animation) {
  spriteMap.set(name, animation);
}

export function getSprite(name) {
  return spriteMap.get(name);
}

export async function loadSpriteSheet(name, src, frameWidth, frameHeight, frameCount, fps = 8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const anim = new SpriteAnimation(img, frameWidth, frameHeight, frameCount, fps);
      registerSprite(name, anim);
      resolve(anim);
    };
    img.onerror = () => {
      console.warn(`Failed to load sprite: ${src}, using placeholder`);
      const placeholder = createPlaceholderSprite(frameWidth, frameHeight, frameCount, ['#f44', '#fa4', '#ff4', '#4f4']);
      placeholder.onload = () => {
        const anim = new SpriteAnimation(placeholder, frameWidth, frameHeight, frameCount, fps);
        registerSprite(name, anim);
        resolve(anim);
      };
      placeholder.onerror = () => reject(new Error(`Failed to create placeholder for ${name}`));
    };
    img.src = src;
  });
}

export function initPlaceholderSprites() {
  const volcanoColors = ['#ff4400', '#ff6600', '#ff8800', '#ffaa00'];
  const volcanoImg = createPlaceholderSprite(16, 16, 4, volcanoColors);
  const volcanoAnim = new SpriteAnimation(volcanoImg, 16, 16, 4, 8);
  registerSprite('volcano', volcanoAnim);

  const magmaColors = ['#cc2200', '#ee4400', '#ff6600', '#ee4400'];
  const magmaImg = createPlaceholderSprite(16, 16, 4, magmaColors);
  const magmaAnim = new SpriteAnimation(magmaImg, 16, 16, 4, 6);
  registerSprite('magma', magmaAnim);

  const shimmerColors = ['#aaccff22', '#88aaee44', '#aaccff22', '#6688cc44'];
  const shimmerImg = createPlaceholderSprite(16, 16, 4, shimmerColors);
  const shimmerAnim = new SpriteAnimation(shimmerImg, 16, 16, 4, 4);
  registerSprite('shimmer', shimmerAnim);
}
