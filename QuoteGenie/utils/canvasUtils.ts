
import { StyleConfig, FontStyle, LogoPosition, Quote } from '../types';

export const drawPostOnCanvas = (
  canvas: HTMLCanvasElement,
  imageSrc: string,
  quote: Quote,
  config: StyleConfig,
  previewWidth?: number
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject("Could not get canvas context");
      return;
    }

    // 1. Setup Dimensions
    let width = 1080;
    let height = 1080;

    if (config.aspectRatio === '4:5') height = 1350;
    else if (config.aspectRatio === '9:16') height = 1920;
    else if (config.aspectRatio === '16:9') { width = 1920; height = 1080; }

    if (previewWidth) {
      const ratio = height / width;
      width = previewWidth;
      height = previewWidth * ratio;
    }

    canvas.width = width;
    canvas.height = height;

    // Fill black base
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // Load Images
    const bgImg = new Image();
    bgImg.crossOrigin = "anonymous";
    bgImg.src = imageSrc;

    const logoImg = new Image();
    if (config.logoUrl) {
      logoImg.crossOrigin = "anonymous";
      logoImg.src = config.logoUrl;
    }

    const imagesToLoad = [
      new Promise((res) => {
        bgImg.onload = res;
        bgImg.onerror = () => { console.warn("Bg load failed"); res(null); };
      })
    ];

    if (config.logoUrl) {
      imagesToLoad.push(new Promise((res) => {
        logoImg.onload = res;
        logoImg.onerror = () => res(null);
      }));
    }

    Promise.all(imagesToLoad).then(() => {
      ctx.save(); // Save state before filters

      // 2. Apply Image Filters
      const { blur, brightness, contrast, grayscale, sepia } = config.filters;
      const filterString = `blur(${blur}px) brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%) sepia(${sepia}%)`;
      ctx.filter = filterString;

      // 3. Draw Background
      if (bgImg.width > 0) {
          let scale = 1;
          if (config.backgroundScale === 'contain') {
             scale = Math.min(width / bgImg.width, height / bgImg.height);
          } else {
             scale = Math.max(width / bgImg.width, height / bgImg.height);
          }

          const x = (width / 2) - (bgImg.width / 2) * scale;
          const y = (height / 2) - (bgImg.height / 2) * scale;
          
          ctx.globalAlpha = config.imageOpacity;
          ctx.drawImage(bgImg, x, y, bgImg.width * scale, bgImg.height * scale);
      }
      
      ctx.restore(); // Remove filters for text/overlay
      ctx.globalAlpha = 1.0;

      // 4. Draw Gradient Overlay
      if (config.gradientOverlay.enabled) {
        let grad;
        const { direction, color1, color2, opacity } = config.gradientOverlay;
        
        if (direction === 'to right') {
          grad = ctx.createLinearGradient(0, 0, width, 0);
        } else if (direction === 'to bottom right') {
          grad = ctx.createLinearGradient(0, 0, width, height);
        } else {
          grad = ctx.createLinearGradient(0, 0, 0, height);
        }
        
        grad.addColorStop(0, color1);
        grad.addColorStop(1, color2);
        
        ctx.fillStyle = grad;
        ctx.globalAlpha = opacity;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1.0;
      }

      // 5. Text Configuration
      let fontFamilyStr = 'Inter, sans-serif';
      switch (config.fontFamily) {
        case FontStyle.SERIF: fontFamilyStr = 'Playfair Display, serif'; break;
        case FontStyle.MERRIWEATHER: fontFamilyStr = 'Merriweather, serif'; break;
        case FontStyle.MONTSERRAT: fontFamilyStr = 'Montserrat, sans-serif'; break;
        case FontStyle.ROBOTO: fontFamilyStr = 'Roboto, sans-serif'; break;
        case FontStyle.OSWALD: fontFamilyStr = 'Oswald, sans-serif'; break;
        case FontStyle.LATO: fontFamilyStr = 'Lato, sans-serif'; break;
        case FontStyle.OPEN_SANS: fontFamilyStr = 'Open Sans, sans-serif'; break;
        case FontStyle.PACIFICO: fontFamilyStr = 'Pacifico, cursive'; break;
        case FontStyle.DANCING: fontFamilyStr = 'Dancing Script, cursive'; break;
        case FontStyle.MARKER: fontFamilyStr = 'Permanent Marker, cursive'; break;
        case FontStyle.RIGHTEOUS: fontFamilyStr = 'Righteous, cursive'; break;
        case FontStyle.LOBSTER: fontFamilyStr = 'Lobster, cursive'; break;
        case FontStyle.ABRIL: fontFamilyStr = 'Abril Fatface, cursive'; break;
        case FontStyle.MONO: fontFamilyStr = 'Space Mono, monospace'; break;
      }

      const baseFontSize = width < height ? width : height;
      const fontSizePx = (config.fontSize / 100) * (baseFontSize * 0.15);
      
      ctx.font = `bold ${fontSizePx}px ${fontFamilyStr}`;
      ctx.fillStyle = config.textColor;
      ctx.textAlign = config.textAlign;
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = config.textOpacity;

      if (config.textShadow) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = fontSizePx * 0.3;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = fontSizePx * 0.1;
      }

      // 6. Text Wrapping
      const maxWidth = width * 0.8;
      const lineHeight = fontSizePx * 1.3;
      const words = quote.text.split(' ');
      let line = '';
      const lines: string[] = [];

      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          lines.push(line);
          line = words[i] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);

      // 7. Draw Main Quote
      const totalHeight = lines.length * lineHeight;
      const verticalOffsetPx = (config.textOffsetY / 100) * height;
      let startY = ((height - totalHeight) / 2) + (lineHeight / 2) + verticalOffsetPx;
      const horizontalOffsetPx = (config.textOffsetX / 100) * width;

      lines.forEach((l) => {
        let startX = width / 2;
        if (config.textAlign === 'left') startX = width * 0.1;
        if (config.textAlign === 'right') startX = width * 0.9;
        startX += horizontalOffsetPx;
        
        ctx.fillText(l.trim(), startX, startY);
        startY += lineHeight;
      });

      // 8. Draw Hashtags (Optional)
      if (config.showHashtags && quote.hashtags && quote.hashtags.length > 0) {
        const tagStr = quote.hashtags.map(t => `#${t}`).join('  ');
        const tagSize = fontSizePx * 0.4;
        ctx.font = `normal ${tagSize}px 'Inter', sans-serif`;
        ctx.globalAlpha = config.textOpacity * 0.8; // Slightly dimmer
        
        let tagY = startY + (lineHeight * 0.5); // Gap after quote
        let tagX = width / 2;
        if (config.textAlign === 'left') tagX = width * 0.1;
        if (config.textAlign === 'right') tagX = width * 0.9;
        tagX += horizontalOffsetPx;

        ctx.fillText(tagStr, tagX, tagY);
      }

      // 9. Draw Logo
      ctx.globalAlpha = 1.0;
      if (config.logoUrl && logoImg.complete && logoImg.naturalWidth !== 0) {
        const logoW = width * config.logoSize;
        const logoH = logoW * (logoImg.height / logoImg.width);
        const margin = width * 0.05;
        let lx = 0, ly = 0;

        switch (config.logoPosition) {
          case 'top-left': lx = margin; ly = margin; break;
          case 'top-right': lx = width - logoW - margin; ly = margin; break;
          case 'bottom-left': lx = margin; ly = height - logoH - margin; break;
          case 'bottom-right': lx = width - logoW - margin; ly = height - logoH - margin; break;
          case 'center': lx = (width - logoW) / 2; ly = (height - logoH) / 2; break;
          case 'bottom-center': lx = (width - logoW) / 2; ly = height - logoH - margin; break;
        }

        ctx.globalAlpha = config.logoOpacity;
        ctx.shadowColor = "transparent";
        ctx.drawImage(logoImg, lx, ly, logoW, logoH);
      }

      resolve();
    }).catch(err => reject(err));
  });
};
