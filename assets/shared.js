/**
 * Shared lightweight helpers for zenon-website-ideas prototypes.
 * - Optional live mainnet frontier height (cached 60s in sessionStorage, silent fallback)
 * - Standalone back-to-gallery pill (auto-hidden inside ?embed=1 iframe)
 */

const CACHE_KEY = 'znn_ideas_frontier_v1';
const CACHE_TTL = 60_000;
const RPC_ENDPOINTS = [
  'https://my.hc1node.com:35997',
  'https://node.zenonhub.io:35997',
];

export async function fetchFrontierHeight() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.height === 'number' && Date.now() - parsed.ts < CACHE_TTL) {
        return parsed.height;
      }
    }
  } catch {}

  for (const url of RPC_ENDPOINTS) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ledger.getFrontierMomentum', params: [] }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const json = await res.json();
      const height = Number(json?.result?.height);
      if (Number.isFinite(height) && height > 0) {
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ height, ts: Date.now() }));
        } catch {}
        return height;
      }
    } catch {}
  }
  return null;
}

export function hydrateFrontierElements(selector = '[data-frontier-height]') {
  const els = document.querySelectorAll(selector);
  if (!els.length) return;
  fetchFrontierHeight().then((height) => {
    if (!height) return;
    const formatted = `#${height.toLocaleString('en-US')}`;
    els.forEach((el) => {
      el.textContent = formatted;
    });
  });
}

export function initConceptBadge(currentId, rootPrefix = '../') {
  const params = new URLSearchParams(window.location.search);
  let isFramed = false;
  try {
    isFramed = window.self !== window.top;
  } catch {
    isFramed = true;
  }
  if (isFramed || params.get('embed') === '1') return;

  const nav = document.createElement('div');
  nav.className = 'concept-switcher-pill';
  nav.setAttribute('aria-label', 'Switch concept prototype');
  nav.innerHTML = `
    <a href="${rootPrefix}" class="cs-home">← Ideas</a>
    <span class="cs-sep" aria-hidden="true"></span>
    <a href="${rootPrefix}option-1/" class="cs-opt ${currentId === 1 ? 'is-active' : ''}">01</a>
    <a href="${rootPrefix}option-2/" class="cs-opt ${currentId === 2 ? 'is-active' : ''}">02</a>
    <a href="${rootPrefix}option-3/" class="cs-opt ${currentId === 3 ? 'is-active' : ''}">03</a>
    <a href="${rootPrefix}option-4/" class="cs-opt ${currentId === 4 ? 'is-active' : ''}">04</a>
    <a href="${rootPrefix}option-5/" class="cs-opt ${currentId === 5 ? 'is-active' : ''}">05</a>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .concept-switcher-pill {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 90;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 8px;
      border-radius: 999px;
      background: rgba(10, 12, 11, 0.84);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 11px;
      color: rgba(241, 244, 241, 0.78);
    }
    .concept-switcher-pill a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      padding: 0 9px;
      border-radius: 999px;
      text-decoration: none;
      color: inherit;
      transition: background 160ms ease, color 160ms ease;
    }
    .concept-switcher-pill a:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
    .concept-switcher-pill a.is-active {
      background: #00d557;
      color: #04140a;
      font-weight: 700;
    }
    .concept-switcher-pill .cs-sep {
      width: 1px;
      height: 14px;
      background: rgba(255, 255, 255, 0.14);
      margin: 0 2px;
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(nav);
}
