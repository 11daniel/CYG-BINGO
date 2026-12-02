export interface DemoAvatarConfig {
  name: string;
  bgStart: string;
  bgEnd: string;
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
  badge: string;
  hat?: 'santa' | 'reindeer' | 'none';
}

export function createDemoPhotoDataUrl(cfg: DemoAvatarConfig): string {
  const hatSvg =
    cfg.hat === 'santa'
      ? `
        <path d="M98 86 C110 42, 168 38, 198 74 L178 96 Z" fill="#C81D25" />
        <rect x="94" y="82" width="94" height="16" rx="8" fill="#FFFFFF" />
        <circle cx="202" cy="76" r="10" fill="#FFFFFF" />
      `
      : cfg.hat === 'reindeer'
      ? `
        <path d="M108 74 L96 42 M96 56 L84 48 M96 56 L106 44" stroke="#78350F" stroke-width="6" stroke-linecap="round" fill="none"/>
        <path d="M172 74 L184 42 M184 56 L196 48 M184 56 L174 44" stroke="#78350F" stroke-width="6" stroke-linecap="round" fill="none"/>
      `
      : '';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${cfg.bgStart}" />
          <stop offset="100%" stop-color="${cfg.bgEnd}" />
        </linearGradient>
      </defs>
      <rect width="280" height="280" fill="url(#bg)" />
      <!-- Festive bokeh lights -->
      <circle cx="38" cy="44" r="16" fill="#FDE68A" opacity="0.25" />
      <circle cx="242" cy="54" r="22" fill="#FCA5A5" opacity="0.22" />
      <circle cx="232" cy="212" r="18" fill="#BBF7D0" opacity="0.22" />
      <circle cx="48" cy="206" r="12" fill="#FFFFFF" opacity="0.2" />
      <!-- Shoulders / sweater -->
      <path d="M52 280 C56 212, 92 188, 140 188 C188 188, 224 212, 228 280 Z" fill="${cfg.shirt}" />
      <path d="M84 226 Q140 248 196 226" stroke="${cfg.accent}" stroke-width="8" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>
      <!-- Neck -->
      <rect x="124" y="164" width="32" height="32" rx="12" fill="${cfg.skin}" />
      <!-- Hair back -->
      <circle cx="140" cy="116" r="52" fill="${cfg.hair}" />
      <!-- Face -->
      <circle cx="140" cy="126" r="44" fill="${cfg.skin}" />
      <!-- Cheeks -->
      <circle cx="114" cy="136" r="6" fill="#F87171" opacity="0.35" />
      <circle cx="166" cy="136" r="6" fill="#F87171" opacity="0.35" />
      <!-- Eyes & Smile -->
      <circle cx="123" cy="122" r="4.5" fill="#1E293B" />
      <circle cx="157" cy="122" r="4.5" fill="#1E293B" />
      <path d="M124 142 Q140 156 156 142" stroke="#7F1D1D" stroke-width="4" stroke-linecap="round" fill="none" />
      <!-- Fringe -->
      <path d="M96 116 C100 84, 180 84, 184 116 C168 96, 112 96, 96 116 Z" fill="${cfg.hair}" />
      ${hatSvg}
      <!-- Festive pill tag -->
      <rect x="18" y="18" width="44" height="28" rx="14" fill="rgba(255,255,255,0.88)" />
      <text x="40" y="37" font-size="16" text-anchor="middle">${cfg.badge}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Generates a short real looping video via HTMLCanvasElement + MediaRecorder
 * so the Video square renders an actual muted looping <video> element in Demo Fill.
 * Falls back to null if MediaRecorder / captureStream is unsupported.
 */
export async function createDemoVideoDataUrl(): Promise<string | null> {
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;

  if (typeof canvas.captureStream !== 'function') {
    return null;
  }

  const mimeCandidates = [
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  const mimeType = mimeCandidates.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) {
    return null;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const stream = canvas.captureStream(24);
  const chunks: BlobPart[] = [];

  return new Promise((resolve) => {
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 350_000 });
    } catch {
      resolve(null);
      return;
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (chunks.length === 0) {
        resolve(null);
        return;
      }
      const blob = new Blob(chunks, { type: mimeType });
      const reader = new FileReader();
      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    };

    const totalFrames = 28;
    let frame = 0;

    const drawFrame = () => {
      const t = frame / totalFrames;
      const angle = t * Math.PI * 2;

      const grad = ctx.createLinearGradient(0, 0, 320, 320);
      grad.addColorStop(0, '#14532D');
      grad.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 320, 320);

      // Animated twinkling snowflakes/stars
      for (let i = 0; i < 10; i++) {
        const x = 32 + ((i * 67) % 256);
        const y = ((i * 53 + frame * 7) % 300) + 10;
        const r = 2.5 + Math.sin(angle + i) * 1.5;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.75)' : 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
        ctx.fill();
      }

      // Person circle silhouette
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.arc(160, 134 + Math.sin(angle) * 4, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📖', 160, 134 + Math.sin(angle) * 4);

      // Animated audio waveform bars (simulating verse recitation clip)
      const bars = 9;
      const barWidth = 10;
      const gap = 8;
      const startX = 160 - ((bars * barWidth + (bars - 1) * gap) / 2);
      for (let b = 0; b < bars; b++) {
        const h = 14 + Math.abs(Math.sin(angle * 2 + b * 0.7)) * 34;
        ctx.fillStyle = b % 2 === 0 ? '#FBBF24' : '#86EFAC';
        ctx.fillRect(startX + b * (barWidth + gap), 232 - h / 2, barWidth, h);
      }

      frame++;
      if (frame < totalFrames) {
        setTimeout(drawFrame, 42);
      } else {
        setTimeout(() => {
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }, 60);
      }
    };

    recorder.start();
    drawFrame();
  });
}
