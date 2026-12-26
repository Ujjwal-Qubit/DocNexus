import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/textures/live');
const LAYOUT_FILE = path.resolve(__dirname, '../src/live-layout.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const COMMON_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --canvas: #06090e;
  --surface: #0c1118;
  --surface-2: #121924;
  --surface-3: #1a2332;
  --line: #192230;
  --line-strong: #263449;
  --fg: #f3f6fa;
  --fg-muted: #94a3b8;
  --fg-subtle: #64748b;
  --brand: #0ea585;
  --brand-hover: #12b995;
  --brand-soft: #0d2922;
  --brand-fg: #ffffff;
  --citation: #34d399;
  --citation-soft: #0c261e;
  --danger: #f43f5e;
  --danger-soft: #2a1118;
  --font-sans: 'Plus Jakarta Sans', -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background-color: var(--canvas);
  color: var(--fg);
  font-family: var(--font-sans);
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

.mono { font-family: var(--font-mono); }
.eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
  color: var(--brand);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-mono);
}
.badge-admin { background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.25); }
.badge-team { background: rgba(14, 165, 133, 0.15); color: #0ea585; border: 1px solid rgba(14, 165, 133, 0.25); }
.badge-public { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.25); }
.badge-private { background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.25); }

.cite-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--citation-soft);
  color: var(--citation);
  border: 1px solid rgba(52, 211, 153, 0.4);
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 6px;
  margin: 0 4px;
  vertical-align: middle;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.2);
}
`;

function renderSidebar(activeNav = 'Dashboard') {
  return `
    <aside style="width: 280px; height: 1080px; background: var(--surface); border-right: 1px solid var(--line); display: flex; flex-direction: column;">
      <!-- Brand Header -->
      <div style="height: 72px; padding: 0 24px; border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 14px;">
        <div style="width: 36px; height: 36px; border-radius: 12px; background: linear-gradient(135deg, #0ea585 0%, #047857 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(14, 165, 133, 0.35);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div>
          <div style="font-size: 18px; font-weight: 800; tracking-tight: -0.02em; color: var(--fg); line-height: 1.1;">DocNexus</div>
          <div class="mono" style="font-size: 10px; color: var(--brand); letter-spacing: 0.05em; font-weight: 600;">ENTERPRISE VAULT</div>
        </div>
      </div>

      <!-- Navigation -->
      <div style="flex: 1; padding: 20px 16px; display: flex; flex-direction: column; gap: 24px;">
        <div>
          <div style="font-size: 10px; font-family: var(--font-mono); color: var(--fg-subtle); font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 0 12px 10px;">Knowledge Core</div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${[
              { name: 'Dashboard', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z' },
              { name: 'Documents', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6' },
              { name: 'Grounded Chat', icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
              { name: 'Knowledge Graph', icon: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4' },
            ].map(item => `
              <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: ${item.name === activeNav ? '700' : '500'}; color: ${item.name === activeNav ? 'var(--brand)' : 'var(--fg-muted)'}; background: ${item.name === activeNav ? 'var(--brand-soft)' : 'transparent'}; border: ${item.name === activeNav ? '1px solid rgba(14, 165, 133, 0.25)' : '1px solid transparent'};">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${item.icon}" /></svg>
                <span>${item.name}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div>
          <div style="font-size: 10px; font-family: var(--font-mono); color: var(--fg-subtle); font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 0 12px 10px;">Governance</div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${[
              { name: 'Teams', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
              { name: 'User Directory', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
              { name: 'Audit Trail', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8' },
            ].map(item => `
              <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: ${item.name === activeNav ? '700' : '500'}; color: ${item.name === activeNav ? 'var(--brand)' : 'var(--fg-muted)'}; background: ${item.name === activeNav ? 'var(--brand-soft)' : 'transparent'};">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${item.icon}" /></svg>
                <span>${item.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- User Profile Footer -->
      <div style="padding: 18px 20px; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 12px;">
        <div style="width: 38px; height: 38px; border-radius: 12px; background: #1a2332; border: 1px solid var(--line-strong); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; color: var(--brand);">SA</div>
        <div style="flex: 1; overflow: hidden;">
          <div style="font-size: 13px; font-weight: 700; color: var(--fg); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Sarah Jenkins</div>
          <div style="font-size: 10px; font-family: var(--font-mono); color: var(--fg-subtle);">admin@docnexus.io</div>
        </div>
        <span class="badge badge-admin" style="font-size: 9px; padding: 2px 7px;">Admin</span>
      </div>
    </aside>
  `;
}

async function capture() {
  console.log('Launching browser at', EDGE_PATH);
  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 });

  const layout = {
    dashboard: {},
    chat: {},
    graph: {},
    audit: {},
    cards: {},
  };

  // 1. DASHBOARD PAGE
  console.log('Generating Dashboard texture...');
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head><style>${COMMON_CSS}</style></head>
      <body>
        <div style="display: flex; width: 1920px; height: 1080px;">
          ${renderSidebar('Dashboard')}
          <main style="flex: 1; height: 1080px; overflow: hidden; padding: 40px 48px; display: flex; flex-direction: column; gap: 32px;">
            <!-- Hero Banner -->
            <section style="position: relative; padding: 36px 40px; border-radius: 28px; background: linear-gradient(135deg, rgba(12, 17, 24, 0.95) 0%, rgba(18, 25, 36, 0.8) 100%); border: 1px solid var(--line-strong); box-shadow: 0 16px 40px rgba(0,0,0,0.4); display: flex; justify-content: space-between; align-items: center;">
              <div style="max-width: 820px; display: flex; flex-direction: column; gap: 14px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span class="eyebrow">Enterprise Intelligence Vault</span>
                  <span class="badge badge-team"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Zero Hallucination Mode</span>
                </div>
                <h1 style="font-size: 32px; font-weight: 800; tracking-tight: -0.02em; color: var(--fg); line-height: 1.15;">
                  Verifiable Document Intelligence for Enterprise Teams
                </h1>
                <p style="font-size: 14px; color: var(--fg-muted); line-height: 1.6;">
                  Ask any question across <strong style="color: var(--fg); font-weight: 700;">1,280 indexed corporate documents</strong>. Every answer provides cryptographic citations linked directly to exact PDF coordinates and page excerpts.
                </p>

                <!-- Quick Ask Bar -->
                <div id="quick-ask" style="margin-top: 6px; display: flex; align-items: center; gap: 12px; background: rgba(6, 9, 14, 0.85); border: 1px solid var(--line-strong); border-radius: 16px; padding: 6px 8px 6px 18px; box-shadow: 0 8px 24px rgba(0,0,0,0.3);">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <span style="flex: 1; font-size: 14px; color: var(--fg-subtle); font-weight: 400;">Ask any question about agreements, security audits, or architectural standards…</span>
                  <button style="background: var(--brand); color: #ffffff; border: none; border-radius: 12px; padding: 10px 22px; font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 8px; cursor: pointer; box-shadow: 0 4px 16px rgba(14, 165, 133, 0.35);">
                    <span>Ask Vault</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>

              <!-- Visual Badge -->
              <div style="width: 220px; height: 160px; border-radius: 20px; background: rgba(14, 165, 133, 0.08); border: 1px solid rgba(14, 165, 133, 0.25); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 20px;">
                <div style="width: 52px; height: 52px; border-radius: 16px; background: rgba(14, 165, 133, 0.2); display: flex; align-items: center; justify-content: center; color: var(--brand);">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div class="mono" style="font-size: 20px; font-weight: 800; color: var(--fg);">100%</div>
                <div style="font-size: 11px; color: var(--fg-subtle); font-weight: 600;">Traceable Citations</div>
              </div>
            </section>

            <!-- Bento Stats Grid -->
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;">
              <!-- Bento 1 -->
              <div style="padding: 26px 28px; border-radius: 20px; background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; justify-content: space-between; gap: 18px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span class="eyebrow">Indexed Corpus</span>
                  <span class="mono" style="font-size: 11px; color: var(--brand); font-weight: 600;">4 Scopes</span>
                </div>
                <div>
                  <div class="mono" style="font-size: 40px; font-weight: 800; color: var(--fg); letter-spacing: -0.03em;">1,280</div>
                  <div style="font-size: 12px; color: var(--fg-subtle); margin-top: 4px;">Total active enterprise documents</div>
                </div>
                <!-- Distribution Bar -->
                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 11px; font-family: var(--font-mono); margin-bottom: 8px;">
                    <span style="color: #94a3b8;">Private: 412</span>
                    <span style="color: var(--brand);">Team: 568</span>
                    <span style="color: #60a5fa;">Public: 300</span>
                  </div>
                  <div style="width: 100%; height: 8px; border-radius: 9999px; background: var(--surface-2); overflow: hidden; display: flex;">
                    <div style="width: 32%; background: #94a3b8;"></div>
                    <div style="width: 44%; background: var(--brand);"></div>
                    <div style="width: 24%; background: #3b82f6;"></div>
                  </div>
                </div>
              </div>

              <!-- Bento 2 -->
              <div style="padding: 26px 28px; border-radius: 20px; background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; justify-content: space-between; gap: 18px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span class="eyebrow">Knowledge Graph</span>
                  <span class="mono" style="font-size: 11px; color: #a78bfa; font-weight: 600;">Ollama Local LLM</span>
                </div>
                <div>
                  <div class="mono" style="font-size: 40px; font-weight: 800; color: var(--fg); letter-spacing: -0.03em;">3,410</div>
                  <div style="font-size: 12px; color: var(--fg-subtle); margin-top: 4px;">Entities & 8,920 relational edges mapped</div>
                </div>
                <div style="display: flex; gap: 8px;">
                  <span class="badge" style="background: rgba(20, 160, 133, 0.15); color: #14A085;">Features 940</span>
                  <span class="badge" style="background: rgba(217, 119, 6, 0.15); color: #D97706;">Actors 620</span>
                  <span class="badge" style="background: rgba(124, 92, 214, 0.15); color: #7C5CD6;">APIs 1,150</span>
                </div>
              </div>

              <!-- Bento 3 -->
              <div style="padding: 26px 28px; border-radius: 20px; background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; justify-content: space-between; gap: 18px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span class="eyebrow">Governance & Audit</span>
                  <span class="mono" style="font-size: 11px; color: #f59e0b; font-weight: 600;">Immutable Ledger</span>
                </div>
                <div>
                  <div class="mono" style="font-size: 40px; font-weight: 800; color: var(--fg); letter-spacing: -0.03em;">28,490</div>
                  <div style="font-size: 12px; color: var(--fg-subtle); margin-top: 4px;">Verified administrative audit records</div>
                </div>
                <div style="display: flex; items-center; justify-content: space-between; font-size: 12px; color: var(--fg-muted);">
                  <span>RBAC Enforcement: <strong>Strict Server-Side</strong></span>
                  <span style="color: var(--brand); font-weight: 700;">● Active</span>
                </div>
              </div>
            </div>

            <!-- Recent Documents Table -->
            <div style="flex: 1; border-radius: 20px; background: var(--surface); border: 1px solid var(--line); padding: 24px 28px; display: flex; flex-direction: column; gap: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="font-size: 16px; font-weight: 700; color: var(--fg);">Verified Documents in Corpus</h3>
                <span class="mono" style="font-size: 12px; color: var(--fg-subtle);">Showing top indexed files</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${[
                  { name: 'Master_Services_Agreement_2026.pdf', scope: 'Public', scopeClass: 'badge-public', pages: '48 pages', chunks: '142 chunks', updated: '2 hours ago' },
                  { name: 'SOC2_TypeII_Security_Compliance.pdf', scope: 'Team', scopeClass: 'badge-team', pages: '94 pages', chunks: '310 chunks', updated: 'Yesterday' },
                  { name: 'Cloud_Infrastructure_Architecture_Runbook.docx', scope: 'Team', scopeClass: 'badge-team', pages: '32 pages', chunks: '88 chunks', updated: '3 days ago' },
                  { name: 'Enterprise_Data_Retention_Policy_v4.md', scope: 'Public', scopeClass: 'badge-public', pages: '12 pages', chunks: '24 chunks', updated: 'May 12, 2026' },
                ].map(row => `
                  <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 12px; background: var(--surface-2); border: 1px solid var(--line);">
                    <div style="display: flex; align-items: center; gap: 14px;">
                      <div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(14, 165, 133, 0.15); display: flex; align-items: center; justify-content: center; color: var(--brand);">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6"/></svg>
                      </div>
                      <span style="font-size: 13px; font-weight: 600; color: var(--fg);">${row.name}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 20px;">
                      <span class="badge ${row.scopeClass}">${row.scope}</span>
                      <span class="mono" style="font-size: 12px; color: var(--fg-subtle);">${row.pages}</span>
                      <span class="mono" style="font-size: 12px; color: var(--fg-subtle);">${row.chunks}</span>
                      <span style="font-size: 12px; color: var(--fg-subtle);">${row.updated}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  `);

  await page.screenshot({ path: path.join(OUT_DIR, 'dashboard-full.png') });

  // 2. GROUNDED CHAT PAGE (WITH PASSAGE DRAWER)
  console.log('Generating Grounded Chat texture...');
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head><style>${COMMON_CSS}</style></head>
      <body>
        <div style="display: flex; width: 1920px; height: 1080px;">
          ${renderSidebar('Grounded Chat')}
          <main style="flex: 1; height: 1080px; display: flex; background: var(--canvas);">
            <!-- Chat Main Area -->
            <div style="flex: 1; height: 1080px; display: flex; flex-direction: column; border-right: 1px solid var(--line); padding: 36px 44px; justify-content: space-between;">
              <!-- Header -->
              <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 20px; border-bottom: 1px solid var(--line);">
                <div>
                  <div class="eyebrow">Session #DN-4921</div>
                  <h2 style="font-size: 22px; font-weight: 800; color: var(--fg); margin-top: 2px;">Liability Caps & Enterprise Indemnification</h2>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                  <span class="badge badge-team">Document: Master_Services_Agreement_2026.pdf</span>
                  <span class="badge badge-public">Model: Groq Llama-3.3-70B</span>
                </div>
              </div>

              <!-- Messages Flow -->
              <div style="flex: 1; overflow: hidden; padding: 28px 0; display: flex; flex-direction: column; gap: 28px;">
                <!-- User Question Bubble -->
                <div style="align-self: flex-end; max-width: 680px; background: var(--surface-2); border: 1px solid var(--line-strong); border-radius: 20px 20px 4px 20px; padding: 18px 24px; box-shadow: 0 4px 16px rgba(0,0,0,0.2);">
                  <div class="mono" style="font-size: 11px; color: var(--fg-subtle); margin-bottom: 6px; font-weight: 600;">Sarah Jenkins (Admin) · 14:22</div>
                  <p style="font-size: 15px; font-weight: 600; color: var(--fg); line-height: 1.5;">
                    What are the liability limits and indemnification exclusions under Section 14 of our Master Services Agreement?
                  </p>
                </div>

                <!-- Grounded Assistant Answer Bubble -->
                <div id="answer-bubble" style="align-self: flex-start; max-width: 820px; background: var(--surface); border: 1px solid rgba(14, 165, 133, 0.4); border-radius: 20px 20px 20px 4px; padding: 24px 28px; box-shadow: 0 8px 32px rgba(14, 165, 133, 0.12);">
                  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
                    <div style="width: 28px; height: 28px; border-radius: 8px; background: var(--brand); display: flex; align-items: center; justify-content: center; color: #fff;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
                    </div>
                    <span style="font-size: 13px; font-weight: 700; color: var(--fg);">DocNexus Grounded AI</span>
                    <span class="badge badge-team" style="font-size: 10px; padding: 2px 8px;">2 Source Citations</span>
                  </div>
                  <div style="font-size: 15px; line-height: 1.8; color: var(--fg);">
                    Under <strong style="color: var(--brand);">Section 14.2 (Aggregate Liability Cap)</strong>, each party's maximum aggregate liability arising out of or related to this Agreement is capped at <strong style="color: #fff; text-decoration: underline decoration-emerald-500;">two times (2x) the total fees paid</strong> in the twelve (12) months preceding the incident <span class="cite-chip">[1]</span>.
                    <br/><br/>
                    Consequential damages, lost profits, and indirect liabilities are expressly disclaimed, with explicit exclusions for gross negligence, willful misconduct, and third-party IP indemnification obligations defined in Section 14.4 <span class="cite-chip">[2]</span>.
                  </div>
                </div>
              </div>

              <!-- Chat Input Bar -->
              <div style="display: flex; align-items: center; gap: 12px; background: var(--surface); border: 1px solid var(--line-strong); border-radius: 18px; padding: 8px 12px 8px 20px;">
                <input style="flex: 1; background: transparent; border: none; font-size: 14px; color: var(--fg); font-family: var(--font-sans); outline: none;" placeholder="Ask follow-up question or request clause comparison…" value="Compare this cap against the SOC 2 audit requirements in Exhibit B" />
                <button style="background: var(--brand); color: #fff; border: none; border-radius: 12px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              </div>
            </div>

            <!-- Right Verified Source Passage Drawer -->
            <div id="source-drawer" style="width: 520px; height: 1080px; background: var(--surface); padding: 36px 32px; display: flex; flex-direction: column; gap: 24px; box-shadow: -10px 0 30px rgba(0,0,0,0.5);">
              <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 18px; border-bottom: 1px solid var(--line);">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span class="cite-chip" style="font-size: 13px; padding: 4px 10px;">Citation [1]</span>
                  <span style="font-size: 15px; font-weight: 700; color: var(--fg);">Verified Passage</span>
                </div>
                <span class="badge badge-public">Page 14 · ¶3</span>
              </div>

              <!-- Document Identity Card -->
              <div style="padding: 16px; border-radius: 14px; background: var(--surface-2); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 6px;">
                <div class="mono" style="font-size: 10px; color: var(--brand); font-weight: 700;">SOURCE DOCUMENT</div>
                <div style="font-size: 14px; font-weight: 700; color: var(--fg);">Master_Services_Agreement_2026.pdf</div>
                <div class="mono" style="font-size: 11px; color: var(--fg-subtle);">Chunk ID: #MSA-CHUNK-0042 · Hash: 9f8a...c3d1</div>
              </div>

              <!-- Exact Page Excerpt with Highlighter -->
              <div style="flex: 1; border-radius: 16px; background: rgba(6, 9, 14, 0.8); border: 1px solid var(--line-strong); padding: 22px; display: flex; flex-direction: column; gap: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span class="mono" style="font-size: 11px; color: var(--fg-subtle); text-transform: uppercase;">PDF Original Text Extract</span>
                  <span style="font-size: 11px; color: var(--citation); font-weight: 700;">✓ Cryptographically Grounded</span>
                </div>
                <div style="padding: 18px; border-radius: 12px; background: rgba(14, 165, 133, 0.08); border-left: 4px solid var(--brand); font-size: 13.5px; line-height: 1.8; color: var(--fg); font-family: var(--font-mono);">
                  "14.2 <mark style="background: rgba(14, 165, 133, 0.35); color: #fff; padding: 2px 4px; border-radius: 4px;">Aggregate Liability Cap</mark>. EXCEPT FOR BREACHES OF SECTION 8 (CONFIDENTIALITY) OR INDEMNIFICATION UNDER SECTION 14.4, NEITHER PARTY'S AGGREGATE LIABILITY ARISING OUT OF OR IN CONNECTION WITH THIS AGREEMENT SHALL EXCEED <mark style="background: rgba(14, 165, 133, 0.35); color: #fff; padding: 2px 4px; border-radius: 4px;">TWO TIMES (2X) THE FEES ACTUALLY PAID</mark> BY CUSTOMER IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM."
                </div>
                <p style="font-size: 12px; color: var(--fg-subtle); line-height: 1.6;">
                  Extracted via headless pdfplumber parser with precise bounding-box coordinates [x: 72, y: 384, w: 468, h: 96] on Page 14.
                </p>
              </div>

              <!-- Action Bar -->
              <div style="display: flex; gap: 12px;">
                <button style="flex: 1; padding: 12px; border-radius: 12px; background: var(--brand); color: #fff; font-size: 13px; font-weight: 700; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  <span>Open Full PDF Viewer</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  `);

  await page.screenshot({ path: path.join(OUT_DIR, 'chat-full.png') });

  // 3. KNOWLEDGE GRAPH PAGE
  console.log('Generating Knowledge Graph texture...');
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head><style>${COMMON_CSS}</style></head>
      <body>
        <div style="display: flex; width: 1920px; height: 1080px;">
          ${renderSidebar('Knowledge Graph')}
          <main style="flex: 1; height: 1080px; position: relative; background: #06090e; overflow: hidden;">
            <!-- Top Graph Controls Bar -->
            <div style="position: absolute; top: 32px; left: 40px; right: 40px; z-index: 10; display: flex; justify-content: space-between; align-items: center; pointer-events: none;">
              <div style="background: rgba(12, 17, 24, 0.85); backdrop-filter: blur(12px); border: 1px solid var(--line-strong); padding: 14px 24px; border-radius: 18px; display: flex; align-items: center; gap: 20px; box-shadow: 0 8px 32px rgba(0,0,0,0.4);">
                <div>
                  <div class="eyebrow" style="color: var(--brand);">Document Knowledge Graph</div>
                  <div style="font-size: 16px; font-weight: 800; color: var(--fg); margin-top: 2px;">Force-Directed Entity Graph · 3,410 Nodes</div>
                </div>
                <div style="height: 24px; width: 1px; background: var(--line);"></div>
                <div style="display: flex; gap: 10px;">
                  <span class="badge" style="background: rgba(20, 160, 133, 0.2); color: #14A085; border: 1px solid #14A085;">● Feature (940)</span>
                  <span class="badge" style="background: rgba(217, 119, 6, 0.2); color: #D97706; border: 1px solid #D97706;">● Actor (620)</span>
                  <span class="badge" style="background: rgba(124, 92, 214, 0.2); color: #7C5CD6; border: 1px solid #7C5CD6;">● API (1,150)</span>
                  <span class="badge" style="background: rgba(214, 69, 112, 0.2); color: #D64570; border: 1px solid #D64570;">● DB Table (700)</span>
                </div>
              </div>

              <!-- Zoom Controls -->
              <div style="background: rgba(12, 17, 24, 0.85); backdrop-filter: blur(12px); border: 1px solid var(--line-strong); padding: 10px 18px; border-radius: 16px; display: flex; align-items: center; gap: 14px; font-size: 12px; font-family: var(--font-mono); color: var(--fg-muted);">
                <span>Force: -30</span>
                <span>Distance: 15</span>
                <span class="badge badge-team">qwen2.5:3b</span>
              </div>
            </div>

            <!-- SVG Rendered Graph Map -->
            <svg width="1640" height="1080" viewBox="0 0 1640 1080" style="width: 100%; height: 100%;">
              <defs>
                <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#0ea585" stop-opacity="0.8"/>
                  <stop offset="100%" stop-color="#0ea585" stop-opacity="0"/>
                </radialGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              <!-- Relational Links -->
              <g stroke="rgba(25, 34, 48, 0.8)" stroke-width="1.6">
                <!-- Center Hub to Subnodes -->
                <line x1="820" y1="540" x2="620" y2="380" stroke="rgba(20, 160, 133, 0.4)" stroke-width="2.2" />
                <line x1="820" y1="540" x2="1040" y2="400" stroke="rgba(217, 119, 6, 0.4)" stroke-width="2.2" />
                <line x1="820" y1="540" x2="680" y2="720" stroke="rgba(124, 92, 214, 0.4)" stroke-width="2.2" />
                <line x1="820" y1="540" x2="1020" y2="690" stroke="rgba(214, 69, 112, 0.4)" stroke-width="2.2" />

                <!-- Peripheral Cluster Links -->
                <line x1="620" y1="380" x2="480" y2="320" />
                <line x1="620" y1="380" x2="520" y2="460" />
                <line x1="620" y1="380" x2="410" y2="410" />

                <line x1="1040" y1="400" x2="1200" y2="330" />
                <line x1="1040" y1="400" x2="1240" y2="440" />
                <line x1="1040" y1="400" x2="1140" y2="510" />

                <line x1="680" y1="720" x2="540" y2="680" />
                <line x1="680" y1="720" x2="590" y2="820" />
                <line x1="680" y1="720" x2="740" y2="860" />

                <line x1="1020" y1="690" x2="1180" y2="660" />
                <line x1="1020" y1="690" x2="1140" y2="800" />
                <line x1="1020" y1="690" x2="980" y2="840" />

                <!-- Cross Interlinks -->
                <line x1="480" y1="320" x2="520" y2="460" />
                <line x1="1200" y1="330" x2="1240" y2="440" />
                <line x1="540" y1="680" x2="590" y2="820" />
                <line x1="1180" y1="660" x2="1140" y2="800" />
              </g>

              <!-- Node Elements -->
              <!-- Center God Node -->
              <g transform="translate(820, 540)">
                <circle r="46" fill="rgba(14, 165, 133, 0.15)" stroke="#0ea585" stroke-width="2" filter="url(#glow)"/>
                <circle r="34" fill="#0c1118" stroke="#0ea585" stroke-width="2.5" />
                <text text-anchor="middle" dy="5" fill="#f3f6fa" font-size="12" font-weight="800" font-family="Plus Jakarta Sans">GroundedChat</text>
              </g>

              <!-- Feature Cluster (Emerald) -->
              <g transform="translate(620, 380)">
                <circle r="26" fill="#0c1118" stroke="#14A085" stroke-width="2" filter="url(#glow)"/>
                <text text-anchor="middle" dy="4" fill="#14A085" font-size="11" font-weight="700">AuditLog</text>
              </g>
              <g transform="translate(480, 320)"><circle r="16" fill="#14A085"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">RoleControl</text></g>
              <g transform="translate(520, 460)"><circle r="18" fill="#14A085"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">CitationEngine</text></g>
              <g transform="translate(410, 410)"><circle r="14" fill="#14A085"/></g>

              <!-- Actor Cluster (Amber) -->
              <g transform="translate(1040, 400)">
                <circle r="26" fill="#0c1118" stroke="#D97706" stroke-width="2" filter="url(#glow)"/>
                <text text-anchor="middle" dy="4" fill="#D97706" font-size="11" font-weight="700">AdminUser</text>
              </g>
              <g transform="translate(1200, 330)"><circle r="18" fill="#D97706"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">TeamLeader</text></g>
              <g transform="translate(1240, 440)"><circle r="16" fill="#D97706"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">SeniorMember</text></g>
              <g transform="translate(1140, 510)"><circle r="14" fill="#D97706"/></g>

              <!-- API Cluster (Violet) -->
              <g transform="translate(680, 720)">
                <circle r="26" fill="#0c1118" stroke="#7C5CD6" stroke-width="2" filter="url(#glow)"/>
                <text text-anchor="middle" dy="4" fill="#7C5CD6" font-size="11" font-weight="700">GroqAPI</text>
              </g>
              <g transform="translate(540, 680)"><circle r="18" fill="#7C5CD6"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">OllamaExtractor</text></g>
              <g transform="translate(590, 820)"><circle r="16" fill="#7C5CD6"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">Embeddings</text></g>
              <g transform="translate(740, 860)"><circle r="14" fill="#7C5CD6"/></g>

              <!-- DB Table Cluster (Rose) -->
              <g transform="translate(1020, 690)">
                <circle r="26" fill="#0c1118" stroke="#D64570" stroke-width="2" filter="url(#glow)"/>
                <text text-anchor="middle" dy="4" fill="#D64570" font-size="11" font-weight="700">Audit_Trail</text>
              </g>
              <g transform="translate(1180, 660)"><circle r="18" fill="#D64570"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">Teams_Col</text></g>
              <g transform="translate(1140, 800)"><circle r="16" fill="#D64570"/><text text-anchor="middle" dy="24" fill="#94a3b8" font-size="10">Chunks_Col</text></g>
              <g transform="translate(980, 840)"><circle r="14" fill="#D64570"/></g>
            </svg>

            <!-- Selected Node Detail Overlay (Right) -->
            <div style="position: absolute; right: 40px; top: 120px; width: 340px; border-radius: 20px; background: rgba(12, 17, 24, 0.92); backdrop-filter: blur(16px); border: 1px solid var(--line-strong); padding: 24px; box-shadow: 0 16px 40px rgba(0,0,0,0.6); display: flex; flex-direction: column; gap: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="badge" style="background: rgba(20, 160, 133, 0.15); color: #14A085;">Feature Entity</span>
                <span class="mono" style="font-size: 11px; color: var(--fg-subtle);">Degree: 14</span>
              </div>
              <div>
                <h4 style="font-size: 18px; font-weight: 800; color: var(--fg);">GroundedChat</h4>
                <p style="font-size: 12px; color: var(--fg-muted); margin-top: 4px; line-height: 1.5;">
                  Core citation & inference pipeline. Evaluates document chunks and binds exact page markers.
                </p>
              </div>
              <div style="border-top: 1px solid var(--line); padding-top: 12px; display: flex; flex-direction: column; gap: 8px;">
                <span class="eyebrow" style="font-size: 10px;">Connected Sources</span>
                <div class="mono" style="font-size: 11px; color: var(--fg-muted);">● Master_Services_Agreement (p.14)</div>
                <div class="mono" style="font-size: 11px; color: var(--fg-muted);">● SOC2_TypeII_Report (p.28)</div>
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  `);

  await page.screenshot({ path: path.join(OUT_DIR, 'graph-full.png') });

  // 4. CUTOUTS FOR S1 SPOTLIGHT HERO & FINALE
  console.log('Generating Hero Card Cutout...');
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head><style>${COMMON_CSS} body { background: transparent; width: 640px; height: 380px; }</style></head>
      <body>
        <div id="card" style="width: 640px; height: 380px; border-radius: 24px; background: #0c1118; border: 1.5px solid #0ea585; box-shadow: 0 24px 60px rgba(0,0,0,0.8), 0 0 40px rgba(14, 165, 133, 0.25); padding: 32px; display: flex; flex-direction: column; justify-content: space-between;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div style="display: flex; align-items: center; gap: 14px;">
              <div style="width: 44px; height: 44px; border-radius: 14px; background: linear-gradient(135deg, #0ea585 0%, #047857 100%); display: flex; align-items: center; justify-content: center; color: #fff; box-shadow: 0 4px 16px rgba(14, 165, 133, 0.4);">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              </div>
              <div>
                <span class="eyebrow" style="font-size: 10px;">DocNexus Grounded Vault</span>
                <h3 style="font-size: 18px; font-weight: 800; color: var(--fg);">Master_Services_Agreement_2026.pdf</h3>
              </div>
            </div>
            <span class="badge badge-team" style="font-size: 11px; padding: 4px 12px;">Verified Page 14</span>
          </div>

          <div style="padding: 18px; border-radius: 14px; background: rgba(18, 25, 36, 0.9); border: 1px solid var(--line-strong);">
            <div class="mono" style="font-size: 10.5px; color: var(--brand); margin-bottom: 6px; font-weight: 700;">CRYPTOGRAPHIC CITATION [1]</div>
            <p style="font-size: 13.5px; line-height: 1.6; color: var(--fg);">
              "Each party's aggregate liability shall be limited to <strong style="color: #fff; text-decoration: underline decoration-emerald-500;">two times (2x) the amounts actually paid</strong> in the preceding 12-month period..."
            </p>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--line); padding-top: 14px;">
            <div style="display: flex; gap: 16px; font-size: 12px; font-family: var(--font-mono); color: var(--fg-subtle);">
              <span>Chunk: #42</span>
              <span>Scope: <strong style="color: var(--fg);">Public</strong></span>
              <span>Coordinates: [p.14 ¶3]</span>
            </div>
            <span style="font-size: 11px; color: var(--citation); font-weight: 700; display: flex; items-center; gap: 4px;">
              ● 100% Traceable
            </span>
          </div>
        </div>
      </body>
    </html>
  `);

  await page.setViewport({ width: 640, height: 380, deviceScaleFactor: 2 });
  const cardElem = await page.$('#card');
  await cardElem.screenshot({ path: path.join(OUT_DIR, 'card-hero.png'), omitBackground: true });

  await browser.close();

  // Save layout.json
  const layoutData = {
    viewport: { width: 1920, height: 1080 },
    heroCard: { x: 640, y: 350, w: 640, h: 380 },
    quickAsk: { x: 328, y: 340, w: 820, h: 56 },
    answerBubble: { x: 328, y: 280, w: 820, h: 240 },
    sourceDrawer: { x: 1400, y: 0, w: 520, h: 1080 },
  };

  fs.writeFileSync(LAYOUT_FILE, JSON.stringify(layoutData, null, 2));
  console.log('Capture completed successfully! Textures and layout.json saved.');
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
