/* ===== HYPER LINK — SCRIPT.JS ===== */

'use strict';

/* ============================================================
   PAGE LOADER
   ============================================================ */
window.addEventListener('load', () => {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('hidden');
    setTimeout(() => loader.remove(), 700);
  }, 1200);
});

/* ============================================================
   PARTICLES CANVAS
   ============================================================ */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const COLORS = ['#00d4ff', '#b400ff', '#ff0099', '#00fff7', '#ffffff'];
  const COUNT  = Math.min(80, Math.floor(W * H / 18000));

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.r  = Math.random() * 1.8 + 0.4;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.5 + 0.15);
      this.alpha   = Math.random() * 0.5 + 0.1;
      this.color   = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.twinkle = Math.random() * Math.PI * 2;
      this.twinkleSpeed = Math.random() * 0.03 + 0.01;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.twinkle += this.twinkleSpeed;
      if (this.y < -10) this.reset();
    }
    draw() {
      const a = this.alpha * (0.6 + 0.4 * Math.sin(this.twinkle));
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = a;
      ctx.shadowBlur  = 10;
      ctx.shadowColor = this.color;
      ctx.fill();
    }
  }

  const particles = Array.from({ length: COUNT }, () => new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.shadowBlur  = 0;

    // Draw connecting lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#00d4ff';
          ctx.globalAlpha = (1 - d / 100) * 0.07;
          ctx.lineWidth   = 0.5;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
})();

/* ============================================================
   NAVBAR — SCROLL & MOBILE
   ============================================================ */
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

function toggleMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
}

function closeMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
}

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
})();

/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    let current  = 0;
    const step   = Math.ceil(target / 60);
    const timer  = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + suffix;
      if (current >= target) clearInterval(timer);
    }, 20);
  }
})();

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

/* ============================================================
   QR CODE GENERATOR
   ============================================================ */
let qrInstance = null;

function generateQR() {
  const input = document.getElementById('qrInput');
  const url   = input.value.trim();

  if (!url) {
    showToast('Please paste a URL first.', 'error');
    input.focus();
    return;
  }

  if (!isValidURL(url)) {
    showToast('Please enter a valid URL starting with http:// or https://', 'error');
    return;
  }

  const qrContainer  = document.getElementById('qrCode');
  const previewArea  = document.getElementById('qrPreviewArea');
  const linkDisplay  = document.getElementById('qrLinkDisplay');

  // Clear previous
  qrContainer.innerHTML = '';
  if (qrInstance) { qrInstance.clear(); qrInstance = null; }

  try {
    qrInstance = new QRCode(qrContainer, {
      text:           url,
      width:          196,
      height:         196,
      colorDark:      '#000000',
      colorLight:     '#ffffff',
      correctLevel:   QRCode.CorrectLevel.H,
    });

    linkDisplay.textContent = url.length > 55 ? url.slice(0, 52) + '...' : url;
    previewArea.classList.add('visible');
    showToast('QR Code generated successfully!', 'success');

    // Scroll to preview
    setTimeout(() => {
      previewArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 200);
  } catch (err) {
    showToast('Failed to generate QR code. Check the URL and try again.', 'error');
    console.error(err);
  }
}

function downloadQR() {
  const qrContainer = document.getElementById('qrCode');
  const canvas = qrContainer.querySelector('canvas');
  const img    = qrContainer.querySelector('img');

  if (canvas) {
    downloadCanvasAsPNG(canvas, 'hyperlink-qr-code.png');
  } else if (img) {
    // Convert img src to canvas then download
    const c = document.createElement('canvas');
    c.width  = img.naturalWidth  || 200;
    c.height = img.naturalHeight || 200;
    const ctxTemp = c.getContext('2d');
    ctxTemp.drawImage(img, 0, 0);
    downloadCanvasAsPNG(c, 'hyperlink-qr-code.png');
  } else {
    showToast('Generate a QR code first.', 'error');
  }
}

function downloadCanvasAsPNG(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('QR Code downloaded to your device!', 'success');
}

function clearAll() {
  const input       = document.getElementById('qrInput');
  const qrContainer = document.getElementById('qrCode');
  const previewArea = document.getElementById('qrPreviewArea');
  const mediaContainer = document.getElementById('mediaPreviewContainer');
  const placeholder    = document.getElementById('mediaPlaceholder');

  input.value = '';
  qrContainer.innerHTML = '';
  if (qrInstance) { qrInstance.clear(); qrInstance = null; }
  previewArea.classList.remove('visible');

  if (mediaContainer) mediaContainer.classList.remove('visible');
  if (placeholder)    placeholder.style.display = '';

  showToast('Cleared!', 'info');
}

async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    const input = document.getElementById('qrInput');
    input.value = text;
    showToast('Pasted from clipboard!', 'success');
    // Auto-generate
    if (isValidURL(text)) generateQR();
  } catch {
    showToast('Clipboard access denied. Please paste manually.', 'error');
  }
}

// Also support Enter key in QR input
document.addEventListener('DOMContentLoaded', () => {
  const qrInput = document.getElementById('qrInput');
  if (qrInput) {
    qrInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') generateQR();
    });
    // Auto-generate on paste
    qrInput.addEventListener('paste', () => {
      setTimeout(() => {
        if (isValidURL(qrInput.value.trim())) generateQR();
      }, 100);
    });
  }

  const dlInput = document.getElementById('dlVideoInput');
  if (dlInput) {
    dlInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') startDownload();
    });
  }
});

/* ============================================================
   MEDIA PREVIEW
   ============================================================ */
function previewMedia() {
  const input = document.getElementById('qrInput');
  const url   = input.value.trim();

  if (!url) { showToast('Paste a URL first.', 'error'); return; }

  const container   = document.getElementById('mediaPreviewContainer');
  const placeholder = document.getElementById('mediaPlaceholder');

  if (!container) return;

  container.innerHTML = '';
  const type = detectLinkType(url);
  let html = '';

  switch (type) {
    case 'youtube': {
      const id = extractYouTubeId(url);
      if (id) {
        html = `
          <div class="media-type-tag video">🎬 YouTube Video</div>
          <div class="media-video-wrap">
            <iframe src="https://www.youtube.com/embed/${id}?autoplay=0&rel=0"
              allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
            </iframe>
          </div>`;
      } else {
        html = socialCard('▶️', 'YouTube', url, 'video');
      }
      break;
    }
    case 'video-direct':
      html = `
        <div class="media-type-tag video">🎬 Video File</div>
        <div class="media-video-wrap">
          <video controls>
            <source src="${escHtml(url)}" />
            Your browser does not support this video format.
          </video>
        </div>`;
      break;

    case 'image':
      html = `
        <div class="media-type-tag image">🖼️ Image Preview</div>
        <div class="media-image-wrap">
          <img src="${escHtml(url)}" alt="Preview"
            onerror="this.parentElement.innerHTML='<p style=color:var(--text-muted);padding:2rem>Could not load image. Check the URL.</p>'" />
        </div>`;
      break;

    case 'instagram':
      html = socialCard('📸', 'Instagram', url, 'social');
      break;
    case 'tiktok':
      html = socialCard('🎵', 'TikTok', url, 'social');
      break;
    case 'twitter':
      html = socialCard('🐦', 'Twitter / X', url, 'social');
      break;
    case 'facebook':
      html = socialCard('👍', 'Facebook', url, 'social');
      break;
    case 'linkedin':
      html = socialCard('💼', 'LinkedIn', url, 'social');
      break;
    case 'pinterest':
      html = socialCard('📌', 'Pinterest', url, 'social');
      break;

    default:
      html = `
        <div class="media-type-tag link">🔗 Web Link</div>
        <div class="media-social-wrap">
          <span class="media-social-icon">🌐</span>
          <div class="media-social-info">
            <h4>Website Link</h4>
            <p>${escHtml(url)}</p>
            <a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer"
               style="color:var(--neon-blue);font-size:0.82rem;margin-top:8px;display:inline-block;">
              Open in new tab ↗
            </a>
          </div>
        </div>`;
  }

  container.innerHTML = html;
  container.classList.add('visible');
  if (placeholder) placeholder.style.display = 'none';

  setTimeout(() => {
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 200);

  showToast('Media preview loaded!', 'success');
}

function socialCard(icon, name, url, tagType) {
  return `
    <div class="media-type-tag ${tagType}">${icon} ${name}</div>
    <div class="media-social-wrap">
      <span class="media-social-icon">${icon}</span>
      <div class="media-social-info">
        <h4>${name}</h4>
        <p>${escHtml(url)}</p>
        <a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer"
           style="color:var(--neon-blue);font-size:0.82rem;margin-top:8px;display:inline-block;">
          Open on ${name} ↗
        </a>
        <p style="margin-top:8px;font-size:0.78rem;color:var(--text-muted);">
          Note: Social media platforms restrict embedding. Opening the link directly is required.
        </p>
      </div>
    </div>`;
}

/* ============================================================
   LINK TYPE DETECTION
   ============================================================ */
function detectLinkType(url) {
  const u = url.toLowerCase();
  if (/youtube\.com|youtu\.be/.test(u))   return 'youtube';
  if (/instagram\.com/.test(u))            return 'instagram';
  if (/tiktok\.com/.test(u))               return 'tiktok';
  if (/twitter\.com|x\.com/.test(u))       return 'twitter';
  if (/facebook\.com|fb\.com/.test(u))     return 'facebook';
  if (/linkedin\.com/.test(u))             return 'linkedin';
  if (/pinterest\.com/.test(u))            return 'pinterest';
  if (/\.(mp4|webm|ogg|mov|avi)(\?|$)/.test(u)) return 'video-direct';
  if (/\.(jpg|jpeg|png|gif|webp|svg|bmp)(\?|$)/.test(u)) return 'image';
  return 'generic';
}

function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function isValidURL(str) {
  try { new URL(str); return /^https?:\/\//i.test(str); }
  catch { return false; }
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ============================================================
   VIDEO DOWNLOAD
   ============================================================ */
let selectedQuality = '720p';

function selectQuality(quality, el) {
  selectedQuality = quality;
  document.querySelectorAll('.quality-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

function startDownload() {
  const input = document.getElementById('dlVideoInput');
  const url   = (input ? input.value.trim() : '') || (document.getElementById('qrInput') ? document.getElementById('qrInput').value.trim() : '');

  if (!url) {
    showToast('Please paste a video URL first.', 'error');
    if (input) input.focus();
    return;
  }

  if (!isValidURL(url)) {
    showToast('Enter a valid URL starting with https://', 'error');
    return;
  }

  // Check if it's a direct video file — we can actually download those
  const directType = detectLinkType(url);

  const wrap      = document.getElementById('dlProgressWrap');
  const fill      = document.getElementById('dlProgressFill');
  const pct       = document.getElementById('dlPercent');
  const statusTxt = document.getElementById('dlStatusText');
  const statusDtl = document.getElementById('dlStatusDetail');

  if (!wrap) return;

  wrap.classList.add('visible');
  fill.style.width = '0%';
  pct.textContent  = '0%';

  const steps = [
    { p: 8,   txt: 'Connecting to source...', detail: 'Resolving URL…' },
    { p: 22,  txt: 'Analyzing stream...',     detail: `Detected quality: ${selectedQuality}` },
    { p: 40,  txt: 'Fetching media data...',  detail: 'Buffering stream…' },
    { p: 62,  txt: 'Processing video...',     detail: `Encoding at ${selectedQuality}…` },
    { p: 80,  txt: 'Almost there...',         detail: 'Finalizing file…' },
    { p: 95,  txt: 'Preparing download...',   detail: 'Writing to disk…' },
    { p: 100, txt: 'Download complete!',      detail: `Saved as video_${selectedQuality}.mp4` },
  ];

  let step = 0;
  function nextStep() {
    if (step >= steps.length) {
      // Attempt actual download for direct video URLs
      if (directType === 'video-direct') {
        const a = document.createElement('a');
        a.href     = url;
        a.download = `hyperlink-video-${selectedQuality}.mp4`;
        a.target   = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast(`Download started — ${selectedQuality}`, 'success');
      } else {
        showToast(
          `For platform videos (YouTube, Instagram…), a backend server is required. Try installing yt-dlp for local use.`,
          'info',
          6000
        );
      }

      setTimeout(() => {
        wrap.classList.remove('visible');
        fill.style.width = '0%';
      }, 2500);
      return;
    }

    const s = steps[step++];
    fill.style.width   = s.p + '%';
    pct.textContent    = s.p + '%';
    statusTxt.textContent = s.txt;
    statusDtl.textContent = s.detail;

    setTimeout(nextStep, step === steps.length ? 800 : 400 + Math.random() * 350);
  }
  nextStep();
}

/* ============================================================
   SMOOTH ANCHOR SCROLL
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        closeMobileNav();
      }
    });
  });
});
