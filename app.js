// === DustGuard360 — App JavaScript ===

// Clock
function updateClock() {
  const now = new Date();
  const el = document.getElementById('clock');
  if (el) {
    el.textContent = now.toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false, timeZone: 'Asia/Kolkata'
    }) + ' IST';
  }
}
setInterval(updateClock, 1000);
updateClock();

// === Animated Counters ===
function animateCounter(el, target, duration = 2000) {
  const start = performance.now();
  const isFloat = target % 1 !== 0;
  function step(timestamp) {
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 4);
    const value = Math.round(ease * target);
    el.textContent = value.toLocaleString('en-IN');
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString('en-IN');
  }
  requestAnimationFrame(step);
}

function initCounters() {
  const counters = document.querySelectorAll('.counter');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        animateCounter(el, target);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  counters.forEach(c => obs.observe(c));
}

// === AQI Chart ===
function initAQIChart() {
  const ctx = document.getElementById('aqiChart');
  if (!ctx) return;

  const hours = [];
  for (let i = 0; i < 24; i++) {
    hours.push(i.toString().padStart(2, '0') + ':00');
  }

  // Realistic Raipur AQI values through the day (higher in morning/evening peaks)
  const aqiData = [
    168, 152, 138, 125, 119, 128,  // 0-5
    175, 248, 312, 295, 268, 234,  // 6-11 (morning peak at 8am)
    218, 205, 196, 188, 204, 271,  // 12-17
    318, 298, 264, 234, 208, 185   // 18-23 (evening peak at 18)
  ];

  const getColor = (val) => {
    if (val <= 50) return 'rgba(104,211,145,0.9)';
    if (val <= 100) return 'rgba(246,224,94,0.9)';
    if (val <= 150) return 'rgba(246,173,85,0.9)';
    if (val <= 200) return 'rgba(237,137,54,0.9)';
    if (val <= 300) return 'rgba(252,129,129,0.9)';
    return 'rgba(197,48,48,0.9)';
  };

  const barColors = aqiData.map(getColor);

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, 'rgba(252,129,129,0.5)');
  gradient.addColorStop(0.5, 'rgba(246,173,85,0.2)');
  gradient.addColorStop(1, 'rgba(104,211,145,0.05)');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: hours,
      datasets: [{
        label: 'AQI',
        data: aqiData,
        backgroundColor: barColors,
        borderColor: barColors,
        borderWidth: 0,
        borderRadius: 4,
        borderSkipped: false,
      }, {
        label: 'Trend',
        data: aqiData,
        type: 'line',
        borderColor: 'rgba(99,179,237,0.6)',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1800,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,18,32,0.95)',
          borderColor: 'rgba(99,179,237,0.3)',
          borderWidth: 1,
          titleColor: '#a0aec0',
          bodyColor: '#f7fafc',
          callbacks: {
            label: (ctx) => {
              const v = ctx.raw;
              let cat = '';
              if (v <= 50) cat = 'Good';
              else if (v <= 100) cat = 'Moderate';
              else if (v <= 150) cat = 'Unhealthy for Sensitive';
              else if (v <= 200) cat = 'Unhealthy';
              else if (v <= 300) cat = 'Very Unhealthy';
              else cat = 'Hazardous';
              return ` AQI: ${v}  (${cat})`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: {
            color: '#718096',
            font: { size: 9 },
            maxTicksLimit: 12,
            maxRotation: 0
          }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
          ticks: { color: '#718096', font: { size: 10 } },
          min: 0, max: 350,
          border: { dash: [4, 4] }
        }
      }
    }
  });
}

// === Source Donut Chart ===
function initSourceChart() {
  const ctx = document.getElementById('sourceChart');
  if (!ctx) return;

  const sources = [
    { label: 'Transport / Road Dust', value: 29, color: '#f6ad55' },
    { label: 'Steel Industry (BSP)', value: 23, color: '#fc8181' },
    { label: 'Coal & Power Plants', value: 18, color: '#ed8936' },
    { label: 'Construction/Demo', value: 12, color: '#b794f4' },
    { label: 'Open Burning', value: 9, color: '#63b3ed' },
    { label: 'Domestic/Other', value: 9, color: '#4fd1c5' },
  ];

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: sources.map(s => s.label),
      datasets: [{
        data: sources.map(s => s.value),
        backgroundColor: sources.map(s => s.color),
        borderColor: '#060912',
        borderWidth: 3,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      animation: { animateRotate: true, duration: 1600, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,18,32,0.95)',
          borderColor: 'rgba(99,179,237,0.3)',
          borderWidth: 1,
          bodyColor: '#f7fafc',
          titleColor: '#a0aec0',
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.raw}%`
          }
        }
      }
    }
  });

  // Build legend
  const legendEl = document.getElementById('sourceLegend');
  if (legendEl) {
    sources.forEach(s => {
      const item = document.createElement('div');
      item.className = 'source-item';
      item.innerHTML = `
        <div class="source-dot" style="background:${s.color}"></div>
        <span>${s.label} <strong style="color:${s.color}">${s.value}%</strong></span>
      `;
      legendEl.appendChild(item);
    });
  }
}

// === Particles Background ===
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = 30;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 2 + 1;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const duration = Math.random() * 20 + 15;
    const delay = Math.random() * -20;
    p.style.cssText = `
      position: absolute;
      width: ${size}px; height: ${size}px;
      left: ${x}%; top: ${y}%;
      border-radius: 50%;
      background: rgba(${Math.random() > 0.5 ? '252,129,129' : '99,179,237'},${Math.random() * 0.3 + 0.1});
      animation: float ${duration}s ${delay}s ease-in-out infinite;
    `;
    container.appendChild(p);
  }

  // Inject float animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float {
      0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.5; }
      25% { transform: translateY(-30px) translateX(15px); opacity: 0.8; }
      50% { transform: translateY(-10px) translateX(-10px); opacity: 0.3; }
      75% { transform: translateY(-40px) translateX(5px); opacity: 0.7; }
    }
  `;
  document.head.appendChild(style);
}

// === AQI Color Class for Stat Card ===
function updateStatCardColors() {
  // Animate the AQI stat card glow
  const aqiCard = document.getElementById('stat-aqi');
  if (aqiCard) {
    setTimeout(() => {
      aqiCard.style.boxShadow = '0 0 40px rgba(252,129,129,0.2)';
    }, 2000);
  }
}

// === Intersection Observer for Animations ===
function initScrollAnimations() {
  const cards = document.querySelectorAll('.solution-card, .bottom-card, .stat-card');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach((card, idx) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity 0.5s ease ${idx * 0.07}s, transform 0.5s ease ${idx * 0.07}s, box-shadow 0.3s, border-color 0.3s, background 0.3s`;
    obs.observe(card);
  });
}

// === Table Row Animations ===
function initTableAnimations() {
  const rows = document.querySelectorAll('.data-table tbody tr');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bars = entry.target.querySelectorAll('.pct-bar span');
        bars.forEach(bar => {
          const width = bar.style.width;
          bar.style.width = '0';
          setTimeout(() => { bar.style.width = width; }, 100);
        });
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  rows.forEach(r => obs.observe(r));
}

// === Calculator ===
function initCalculator() {
  const range = document.getElementById('fleetSizeRange');
  const numInput = document.getElementById('fleetSize');
  const costEl = document.getElementById('calc-cost');
  const dustEl = document.getElementById('calc-dust');
  const finesEl = document.getElementById('calc-fines');

  if (!range || !numInput) return;

  function updateCalc(val) {
    const fleet = parseInt(val) || 0;
    
    // Tier 1 cost: 4200 per truck
    const cost = fleet * 4200;
    // Dust prevented (approximate yearly based on 5.18 tonnes per truck)
    const dustPrevented = fleet * 5.18;
    
    // Fines avoided (approx 12500 per truck per year in potential NGT fines)
    const fines = fleet * 12500;

    const formatRupees = (num) => {
      if (num >= 10000000) return '₹' + (num / 10000000).toFixed(2) + ' Cr';
      if (num >= 100000) return '₹' + (num / 100000).toFixed(2) + ' Lakhs';
      return '₹' + num.toLocaleString('en-IN');
    };

    costEl.textContent = formatRupees(cost);
    dustEl.textContent = Math.round(dustPrevented).toLocaleString('en-IN') + ' tonnes';
    finesEl.textContent = formatRupees(fines);
  }

  range.addEventListener('input', (e) => {
    numInput.value = e.target.value;
    updateCalc(e.target.value);
  });

  numInput.addEventListener('input', (e) => {
    range.value = e.target.value;
    updateCalc(e.target.value);
  });

  updateCalc(range.value);
}

// === Init ===
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initCounters();
  initScrollAnimations();
  initTableAnimations();
  initCalculator();

  // Charts need Chart.js — wait for lib
  if (typeof Chart !== 'undefined') {
    initAQIChart();
    initSourceChart();
  } else {
    const script = document.querySelector('script[src*="chart.js"]');
    if (script) {
      script.addEventListener('load', () => {
        initAQIChart();
        initSourceChart();
      });
    }
  }

  updateStatCardColors();
});
