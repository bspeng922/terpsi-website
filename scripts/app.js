/**
 * App — Binds trilingual copy, interactive avatar cards, atmosphere switcher,
 * track BPM selector, OS-aware direct release downloads, and 10-click stage easter egg.
 *
 * CALLING SPEC:
 *   Reads window.TERPSI_CATALOG, window.TERPSI_I18N, and window.TerpsiStagePreview.
 *   Side effects: Populates DOM containers, queries latest GitHub release, registers events.
 */
(function () {
  'use strict';

  const CATALOG = window.TERPSI_CATALOG;
  const I18N = window.TERPSI_I18N;
  const LOCALE_STORAGE_KEY = 'terpsi.website.locale';

  const state = {
    locale: detectInitialLocale(),
    platform: detectPlatform(),
    stageMode: 'concert',
    concertClicks: 0,
    activeBackdrop: CATALOG.BACKDROPS[0].id,
    activeTrack: CATALOG.TRACKS[0].id,
    release: cloneDefaultRelease(),
  };

  let stageController = null;

  function cloneDefaultRelease() {
    const rel = CATALOG.RELEASE;
    return {
      version: rel.version,
      releasesPageUrl: rel.releasesPageUrl,
      packages: {
        win: { ...rel.packages.win },
        mac: { ...rel.packages.mac },
      },
    };
  }

  function detectInitialLocale() {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_) {
      // Ignore storage errors
    }
    return 'en';
  }

  function detectPlatform() {
    const ua = (navigator.userAgent || navigator.platform || '').toLowerCase();
    return ua.includes('mac') ? 'mac' : 'win';
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  }

  function getCopy() {
    return I18N[state.locale] || I18N.en;
  }

  function applyStaticText(copy) {
    document.title = copy.metaTitle;
    document.documentElement.lang = state.locale;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const path = el.getAttribute('data-i18n').split('.');
      let value = copy;
      for (let i = 0; i < path.length; i += 1) {
        value = value && value[path[i]];
      }
      if (typeof value === 'string') {
        el.textContent = value.replace('{version}', state.release.version);
      }
    });
  }

  function renderLanguageSwitch() {
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === state.locale);
    });
  }

  function renderHero(copy) {
    const versionBadge = document.getElementById('version-pill');
    if (versionBadge) versionBadge.textContent = state.release.version;

    const primaryCta = document.getElementById('hero-download-btn');
    if (primaryCta) {
      const isMac = state.platform === 'mac';
      const pkg = isMac ? state.release.packages.mac : state.release.packages.win;
      primaryCta.textContent = `${isMac ? copy.hero.ctaMac : copy.hero.ctaWin} (${state.release.version})`;
      primaryCta.href = pkg.url;
      primaryCta.setAttribute('download', pkg.filename);
    }

    const statsEl = document.getElementById('hero-stats');
    if (statsEl) {
      statsEl.innerHTML = copy.hero.stats
        .map(
          (item) => `
          <div class="stat-card">
            <div class="stat-value">${escapeHtml(item.value)}</div>
            <div class="stat-label">${escapeHtml(item.label)}</div>
          </div>`,
        )
        .join('');
    }

    const chipsEl = document.getElementById('hero-chips');
    if (chipsEl) {
      chipsEl.innerHTML = copy.hero.floatingChips
        .map((chip) => `<span class="chip">${escapeHtml(chip)}</span>`)
        .join('');
    }

    document.querySelectorAll('[data-stage-mode]').forEach((btn) => {
      const active = btn.getAttribute('data-stage-mode') === state.stageMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const clickBtn = document.getElementById('simulate-concert-btn');
    if (clickBtn) {
      if (state.concertClicks >= 10) {
        clickBtn.textContent = copy.hero.concertActive;
      } else if (state.concertClicks > 0) {
        clickBtn.textContent = copy.hero.clickProgress.replace('{count}', String(state.concertClicks));
      } else {
        clickBtn.textContent = copy.hero.clickTestBtn;
      }
    }
  }

  function renderAvatars(copy) {
    const gridEl = document.getElementById('avatar-grid');
    if (gridEl) {
      gridEl.innerHTML = CATALOG.AVATARS.map((avatar) => {
        const info = copy.avatars.items[avatar.id];
        const specsHtml = avatar.specs
          .map((tag) => `<span class="spec-tag">${escapeHtml(tag)}</span>`)
          .join('');
        return `
          <article class="avatar-card" style="--avatar-accent: ${escapeHtml(avatar.accent)}">
            <div class="avatar-portrait">
              <img src="${escapeHtml(avatar.image)}" alt="${escapeHtml(info.name)} 3D avatar" width="${avatar.width}" height="${avatar.height}" loading="lazy" />
            </div>
            <div class="avatar-body">
              <div class="avatar-role">${escapeHtml(info.role)}</div>
              <h3 class="avatar-name">${escapeHtml(info.name)}</h3>
              <p class="avatar-bio">${escapeHtml(info.bio)}</p>
              <div class="spec-tags">${specsHtml}</div>
              <div class="clip-box">
                <strong>${escapeHtml(info.clipName)}</strong>
                <span>${escapeHtml(info.clipDesc)}</span>
              </div>
              <div class="avatar-credit">
                <span>${escapeHtml(copy.avatars.creditLabel)}: <a href="${escapeHtml(avatar.authorUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(avatar.author)}</a></span>
                <a href="${escapeHtml(avatar.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(avatar.license)} ↗</a>
              </div>
            </div>
          </article>`;
      }).join('');
    }

    const customTagsEl = document.getElementById('custom-import-tags');
    if (customTagsEl) {
      customTagsEl.innerHTML = copy.avatars.customTags
        .map((tag) => `<span class="spec-tag">${escapeHtml(tag)}</span>`)
        .join('');
    }
  }

  function renderInteractions(copy) {
    const cardsEl = document.getElementById('interaction-cards');
    if (cardsEl) {
      cardsEl.innerHTML = copy.interactions.cards
        .map(
          (card) => `
          <div class="glass-card" style="padding: 20px;">
            <h3 style="margin: 0 0 8px; font-size: 1.05rem; color: var(--gold-light);">${escapeHtml(card.title)}</h3>
            <p style="margin: 0; font-size: 0.9rem; color: var(--stage-muted);">${escapeHtml(card.desc)}</p>
          </div>`,
        )
        .join('');
    }

    const activeBd = CATALOG.BACKDROPS.find((b) => b.id === state.activeBackdrop) || CATALOG.BACKDROPS[0];
    const activeCopy = copy.interactions.backdrops[activeBd.id];
    const panelEl = document.getElementById('atmosphere-panel');
    if (panelEl) {
      panelEl.style.background = `radial-gradient(circle at 85% 20%, ${activeBd.accent}33, transparent 58%), radial-gradient(circle at 12% 85%, ${activeBd.rim}24, transparent 52%), rgba(16, 22, 35, 0.88)`;
      panelEl.style.borderColor = `${activeBd.accent}66`;
    }

    const activeTextEl = document.getElementById('atmosphere-active-desc');
    if (activeTextEl && activeCopy) {
      activeTextEl.innerHTML = `<strong style="color: ${escapeHtml(activeBd.accent)};">${escapeHtml(activeCopy.label)}</strong> · ${escapeHtml(activeCopy.hint)}`;
    }

    const swatchesEl = document.getElementById('atmosphere-swatches');
    if (swatchesEl) {
      swatchesEl.innerHTML = CATALOG.BACKDROPS.map((bd) => {
        const bdCopy = copy.interactions.backdrops[bd.id];
        const isActive = bd.id === state.activeBackdrop;
        return `
          <button type="button" class="swatch-btn ${isActive ? 'is-active' : ''}" data-backdrop="${escapeHtml(bd.id)}">
            <span class="swatch-dot" style="background: ${escapeHtml(bd.swatch)};"></span>
            <span>${escapeHtml(bdCopy.label)}</span>
          </button>`;
      }).join('');
    }
  }

  function renderMusic(copy) {
    const sourcesEl = document.getElementById('audio-sources-grid');
    if (sourcesEl) {
      sourcesEl.innerHTML = copy.music.sources
        .map(
          (src) => `
          <div class="glass-card" style="padding: 16px;">
            <strong style="display: block; color: var(--gold-light); margin-bottom: 4px;">${escapeHtml(src.name)}</strong>
            <span style="font-size: 0.85rem; color: var(--stage-muted);">${escapeHtml(src.detail)}</span>
          </div>`,
        )
        .join('');
    }

    const tracksEl = document.getElementById('tracks-grid');
    if (tracksEl) {
      tracksEl.innerHTML = CATALOG.TRACKS.map((track) => {
        const active = track.id === state.activeTrack;
        return `
          <button type="button" class="track-card ${active ? 'is-active' : ''}" data-track="${escapeHtml(track.id)}">
            <div class="track-head">
              <strong style="color: var(--stage-text);">${escapeHtml(track.title)}</strong>
              <span class="track-bpm">${escapeHtml(track.bpm)} BPM</span>
            </div>
            <div style="font-size: 0.82rem; color: var(--stage-muted); margin-top: 4px;">${escapeHtml(track.genre)}</div>
          </button>`;
      }).join('');
    }

    const catsEl = document.getElementById('action-categories');
    if (catsEl) {
      catsEl.innerHTML = CATALOG.ACTION_CATEGORIES.map((cat) => {
        const label = copy.music.categories[cat.id] || cat.id;
        return `<span class="action-chip">${escapeHtml(label)} · <strong>${cat.count}</strong></span>`;
      }).join('');
    }
  }

  function renderPersonaAndDownloads(copy) {
    const personasEl = document.getElementById('persona-grid');
    if (personasEl) {
      personasEl.innerHTML = CATALOG.PERSONAS.map((persona) => {
        const pCopy = copy.persona.personas[persona.id];
        return `
          <div class="persona-card">
            <div class="persona-icon" style="background: ${escapeHtml(persona.accent)}24; color: ${escapeHtml(persona.accent)}; border: 1px solid ${escapeHtml(persona.accent)}55;">
              ${escapeHtml(persona.icon)}
            </div>
            <h3 style="margin: 0 0 4px; font-size: 1.05rem;">${escapeHtml(pCopy.label)}</h3>
            <div style="font-size: 0.78rem; color: ${escapeHtml(persona.accent)}; margin-bottom: 8px;">${escapeHtml(pCopy.tagline)}</div>
            <p style="margin: 0; font-size: 0.86rem; color: var(--stage-muted);">${escapeHtml(pCopy.desc)}</p>
          </div>`;
      }).join('');
    }

    const securityEl = document.getElementById('security-grid');
    if (securityEl) {
      securityEl.innerHTML = copy.persona.securityCards
        .map(
          (card) => `
          <div class="glass-card" style="padding: 20px;">
            <h3 style="margin: 0 0 8px; font-size: 1.02rem; color: var(--gold-light);">${escapeHtml(card.title)}</h3>
            <p style="margin: 0; font-size: 0.88rem; color: var(--stage-muted);">${escapeHtml(card.desc)}</p>
          </div>`,
        )
        .join('');
    }

    const cardsEl = document.getElementById('download-packages-grid');
    if (cardsEl) {
      const items = [
        {
          key: 'win',
          title: copy.download.winTitle,
          desc: copy.download.winDesc,
          btnLabel: copy.download.downloadWinBtn,
          pkg: state.release.packages.win,
          color: 'var(--gold-light)',
        },
        {
          key: 'mac',
          title: copy.download.macTitle,
          desc: copy.download.macDesc,
          btnLabel: copy.download.downloadMacBtn,
          pkg: state.release.packages.mac,
          color: 'var(--spark)',
        },
      ];

      cardsEl.innerHTML = items
        .map((item) => {
          const recommended = item.key === state.platform;
          return `
            <div class="download-card ${recommended ? 'is-recommended' : ''}">
              <div class="download-meta">
                <h3 style="margin: 0; color: ${item.color};">${escapeHtml(item.title)}</h3>
                ${recommended ? `<span class="version-pill">${escapeHtml(copy.download.recommendedBadge)}</span>` : ''}
              </div>
              <div class="spec-tags">
                <span class="spec-tag">${escapeHtml(item.pkg.filename)}</span>
                <span class="spec-tag">${escapeHtml(state.release.version)}</span>
                ${item.pkg.sizeText ? `<span class="spec-tag">${escapeHtml(item.pkg.sizeText)}</span>` : ''}
              </div>
              <p style="margin: 0; font-size: 0.88rem; color: var(--stage-muted);">${escapeHtml(item.desc)}</p>
              <div style="margin-top: auto; padding-top: 8px;">
                <a class="btn ${recommended ? 'btn-primary' : 'btn-glass'}" style="width: 100%;" href="${escapeHtml(item.pkg.url)}" download="${escapeHtml(item.pkg.filename)}">
                  ${escapeHtml(item.btnLabel)}
                </a>
              </div>
            </div>`;
        })
        .join('');
    }

    const releasesLink = document.getElementById('all-releases-link');
    if (releasesLink) releasesLink.href = state.release.releasesPageUrl;

    const creditsEl = document.getElementById('credits-list');
    if (creditsEl) {
      creditsEl.innerHTML = CATALOG.AVATARS.map((avatar) => {
        const info = copy.avatars.items[avatar.id];
        return `
          <li>
            <strong>${escapeHtml(info.name)}</strong> (${escapeHtml(avatar.modelTitle)}) —
            <a class="credit-link" href="${escapeHtml(avatar.authorUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(avatar.author)}</a> ·
            <a class="credit-link" href="${escapeHtml(avatar.sourceUrl)}" target="_blank" rel="noopener noreferrer">Sketchfab</a> ·
            <a class="credit-link" href="${escapeHtml(avatar.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(avatar.license)}</a>
          </li>`;
      }).join('');
    }
  }

  async function refreshLatestRelease() {
    if (!window.location.protocol.startsWith('http')) return;
    try {
      const res = await fetch(CATALOG.RELEASE.latestApiUrl, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.assets)) return;

      const winAsset = data.assets.find((a) => typeof a.name === 'string' && a.name.endsWith('.exe'));
      const macAsset = data.assets.find((a) => typeof a.name === 'string' && a.name.endsWith('.dmg'));
      if (data.tag_name) state.release.version = data.tag_name;
      if (data.html_url) state.release.releasesPageUrl = data.html_url;
      if (winAsset) {
        state.release.packages.win = {
          filename: winAsset.name,
          url: winAsset.browser_download_url,
          sizeText: formatBytes(winAsset.size),
        };
      }
      if (macAsset) {
        state.release.packages.mac = {
          filename: macAsset.name,
          url: macAsset.browser_download_url,
          sizeText: formatBytes(macAsset.size),
        };
      }
      renderAll();
    } catch (_) {
      // Keep bundled fallback release metadata on network failure or rate limit
    }
  }

  function syncStructuredData() {
    const ldEl = document.getElementById('structured-data');
    if (!ldEl) return;
    try {
      const schema = JSON.parse(ldEl.textContent);
      const appNode = Array.isArray(schema['@graph'])
        ? schema['@graph'].find((node) => node['@type'] === 'SoftwareApplication')
        : null;
      if (!appNode) return;
      appNode.softwareVersion = state.release.version.replace(/^v/, '');
      const pkg = state.platform === 'mac' ? state.release.packages.mac : state.release.packages.win;
      if (pkg && pkg.url) appNode.downloadUrl = pkg.url;
      ldEl.textContent = JSON.stringify(schema);
    } catch (_) {
      // Ignore malformed JSON-LD
    }
  }

  function renderAll() {
    const copy = getCopy();
    applyStaticText(copy);
    renderLanguageSwitch();
    renderHero(copy);
    renderAvatars(copy);
    renderInteractions(copy);
    renderMusic(copy);
    renderPersonaAndDownloads(copy);
    syncStructuredData();
  }

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const langBtn = event.target.closest('[data-lang]');
      if (langBtn) {
        const nextLocale = langBtn.getAttribute('data-lang');
        if (I18N[nextLocale]) {
          state.locale = nextLocale;
          try {
            window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
          } catch (_) {
            // Ignore
          }
          renderAll();
        }
        return;
      }

      const stageBtn = event.target.closest('[data-stage-mode]');
      if (stageBtn) {
        state.stageMode = stageBtn.getAttribute('data-stage-mode');
        if (state.stageMode !== 'concert') state.concertClicks = 0;
        if (stageController) stageController.setStageMode(state.stageMode);
        renderHero(getCopy());
        return;
      }

      if (event.target.closest('#simulate-concert-btn')) {
        state.concertClicks = state.concertClicks >= 10 ? 0 : state.concertClicks + 1;
        if (state.concertClicks >= 10) {
          state.stageMode = 'concert';
        }
        if (stageController) {
          stageController.setStageMode(state.stageMode);
          stageController.triggerPulse();
        }
        renderHero(getCopy());
        return;
      }

      const bdBtn = event.target.closest('[data-backdrop]');
      if (bdBtn) {
        state.activeBackdrop = bdBtn.getAttribute('data-backdrop');
        renderInteractions(getCopy());
        return;
      }

      const trackBtn = event.target.closest('[data-track]');
      if (trackBtn) {
        state.activeTrack = trackBtn.getAttribute('data-track');
        const track = CATALOG.TRACKS.find((t) => t.id === state.activeTrack);
        if (track && stageController) stageController.setBpm(track.bpm, track.accent);
        renderMusic(getCopy());
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.TerpsiStagePreview) {
      stageController = window.TerpsiStagePreview.init(
        document.getElementById('hero-stage'),
        document.getElementById('beat-meter'),
      );
    }
    bindEvents();
    renderAll();
    refreshLatestRelease();
  });
})();
