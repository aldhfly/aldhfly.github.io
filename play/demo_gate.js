/* ALDHFLY GAMES — 8-Language 3-Level Interactive WebGL Demo Gate (aldhfly.github.io/play/ & itch.io) */
(function () {
  'use strict';

  var GP_URL = 'https://play.google.com/store/apps/details?id=com.dreamexpress.puzzletracks';
  var PORTAL_HOME_URL = 'https://aldhfly.github.io/';
  var SAVE_KEY = 'dream_express_save_v123_public';
  var SUPPORTED = ['ar', 'en', 'ja', 'ko', 'de', 'fr', 'es', 'pt'];
  var IS_STANDALONE_EMBED = window.__DEMO_PORTAL_MODE === 'itch';

  var DEMO_I18N = {
    ar: {
      dir: 'rtl',
      backLabel: '→ البوابة',
      backHref: '../ar/',
      topCta: '🚄 حمّل اللعبة الكاملة (150 مرحلة) مجاناً على Google Play',
      titleDone: 'أكملت النسخة التجريبية! (3 مراحل)',
      titleLevelFmt: 'المرحلة #{n} في النسخة الكاملة على Google Play',
      descHtml: 'حمّل اللعبة الكاملة مجاناً الآن على <strong>Google Play</strong> واستمتع بـ <strong>150 مرحلة ثلاثية الأبعاد</strong> عبر <strong>15 عالماً</strong> و<strong>9 قاطرات مطوّرة</strong> ومحطة الأحلام المركزية 3D ومهمات القطارين بدون إنترنت!',
      downloadBtn: '📲 حمّل النسخة الكاملة (150 مرحلة) مجاناً',
      replayBtn: 'إعادة لعب المراحل التجريبية (1–3)',
      lockedAriaFmt: 'المرحلة {n} — افتح النسخة الكاملة على Google Play'
    },
    en: {
      dir: 'ltr',
      backLabel: '← Portal',
      backHref: '../en/',
      topCta: '🚄 Download Full 150-Level Android Game on Google Play',
      titleDone: '3-Level Demo Complete!',
      titleLevelFmt: 'Level #{n} — Full Game on Google Play',
      descHtml: 'Unlock <strong>Levels 4–150</strong> across <strong>15 3D Biomes</strong>, Clockwork Gears &amp; Laser Gates, Dual-Train missions, 3D Grand Central Station Hub, and <strong>9 upgradeable locomotives</strong> — 100% Free &amp; Offline on Google Play!',
      downloadBtn: '📲 Download Full 150-Level Game on Google Play',
      replayBtn: 'Replay Demo Levels (1–3)',
      lockedAriaFmt: 'Level {n} — Unlock in full game on Google Play'
    },
    ja: {
      dir: 'ltr',
      backLabel: '← ポータル',
      backHref: '../ja/',
      topCta: '🚄 Google Playで全150ステージの完全版を無料ダウンロード',
      titleDone: '3ステージ体験版クリア！',
      titleLevelFmt: 'ステージ #{n} — 完全版でプレイ',
      descHtml: '<strong>Google Play</strong>で完全版を無料ダウンロードして、<strong>全150ステージ</strong>・<strong>15の3Dワールド</strong>・2編成同時運行ミッション・<strong>9種の機関車</strong>をオフラインで楽しもう！',
      downloadBtn: '📲 Google Playで完全版（全150ステージ）を入手',
      replayBtn: '体験版（1〜3）をもう一度遊ぶ',
      lockedAriaFmt: 'ステージ {n} — Google Play完全版でアンロック'
    },
    ko: {
      dir: 'ltr',
      backLabel: '← 포털',
      backHref: '../ko/',
      topCta: '🚄 Google Play에서 150스테이지 정식 버전 무료 다운로드',
      titleDone: '3스테이지 체험판 완료!',
      titleLevelFmt: '스테이지 #{n} — 정식 버전 전용',
      descHtml: '<strong>Google Play</strong>에서 무료 정식 버전을 다운로드하고 <strong>150개 3D 스테이지</strong>, <strong>15개 바이옴</strong>, 2대 열차 동시 미션, <strong>9종 기관차</strong>를 오프라인으로 즐기세요!',
      downloadBtn: '📲 Google Play에서 150스테이지 정식 버전 받기',
      replayBtn: '체험판 다시 플레이 (1–3)',
      lockedAriaFmt: '스테이지 {n} — Google Play 정식 버전에서 잠금 해제'
    },
    de: {
      dir: 'ltr',
      backLabel: '← Portal',
      backHref: '../de/',
      topCta: '🚄 Vollversion (150 Level) kostenlos bei Google Play laden',
      titleDone: '3-Level-Demo abgeschlossen!',
      titleLevelFmt: 'Level #{n} — Vollversion bei Google Play',
      descHtml: 'Schalte <strong>Level 4–150</strong> in <strong>15 3D-Welten</strong>, Doppelzug-Missionen, 3D-Hauptbahnhof und <strong>9 aufrüstbare Lokomotiven</strong> frei — 100 % kostenlos &amp; offline bei Google Play!',
      downloadBtn: '📲 Vollversion (150 Level) bei Google Play laden',
      replayBtn: 'Demo-Level (1–3) erneut spielen',
      lockedAriaFmt: 'Level {n} — In der Vollversion bei Google Play freischalten'
    },
    fr: {
      dir: 'ltr',
      backLabel: '← Portail',
      backHref: '../fr/',
      topCta: '🚄 Télécharger le jeu complet (150 niveaux) sur Google Play',
      titleDone: 'Démo 3 niveaux terminée !',
      titleLevelFmt: 'Niveau #{n} — Jeu complet sur Google Play',
      descHtml: 'Débloquez les <strong>niveaux 4 à 150</strong> à travers <strong>15 mondes 3D</strong>, les défis à deux trains, la Gare Centrale 3D et <strong>9 locomotives évolutives</strong> gratuitement et hors ligne sur Google Play !',
      downloadBtn: '📲 Télécharger la version complète (150 niveaux)',
      replayBtn: 'Rejouer la démo (1–3)',
      lockedAriaFmt: 'Niveau {n} — Débloquer dans le jeu complet sur Google Play'
    },
    es: {
      dir: 'ltr',
      backLabel: '← Portal',
      backHref: '../es/',
      topCta: '🚄 Descarga el juego completo (150 niveles) gratis en Google Play',
      titleDone: '¡Demo de 3 niveles completada!',
      titleLevelFmt: 'Nivel #{n} — Juego completo en Google Play',
      descHtml: 'Desbloquea los <strong>niveles 4–150</strong> en <strong>15 mundos 3D</strong>, misiones con dos trenes, la Estación Central 3D y <strong>9 locomotoras mejorables</strong> gratis y sin conexión en Google Play.',
      downloadBtn: '📲 Descargar juego completo (150 niveles) en Google Play',
      replayBtn: 'Volver a jugar la demo (1–3)',
      lockedAriaFmt: 'Nivel {n} — Desbloquear en el juego completo en Google Play'
    },
    pt: {
      dir: 'ltr',
      backLabel: '← Portal',
      backHref: '../pt/',
      topCta: '🚄 Baixe o jogo completo (150 fases) grátis no Google Play',
      titleDone: 'Demo de 3 fases concluída!',
      titleLevelFmt: 'Fase #{n} — Jogo completo no Google Play',
      descHtml: 'Desbloqueie as <strong>fases 4–150</strong> em <strong>15 biomas 3D</strong>, missões com dois trens, a Estação Central 3D e <strong>9 locomotivas evoluíveis</strong> grátis e offline no Google Play!',
      downloadBtn: '📲 Baixar jogo completo (150 fases) no Google Play',
      replayBtn: 'Jogar novamente a demo (1–3)',
      lockedAriaFmt: 'Fase {n} — Desbloquear no jogo completo no Google Play'
    }
  };

  var lastRequestedLevel = 0;

  function normLang(v) {
    var b = String(v || '').trim().toLowerCase().split(/[-_]/)[0];
    return SUPPORTED.indexOf(b) >= 0 ? b : '';
  }

  function getCurrentLang() {
    return (
      normLang(document.documentElement && document.documentElement.getAttribute('lang')) ||
      normLang(window.__BOOT_DETECTED_LANG) ||
      'en'
    );
  }

  function getPack(lang) {
    var lg = normLang(lang) || getCurrentLang();
    return DEMO_I18N[lg] || DEMO_I18N.en;
  }

  function parseLevelNum(text) {
    if (!text) return 0;
    var m = String(text).match(/\d+/);
    return m ? parseInt(m[0], 10) : 0;
  }

  function syncTopCtaBar(lang) {
    var lg = normLang(lang) || getCurrentLang();
    var pack = getPack(lg);
    var bar = document.getElementById('play-gp-cta-bar');
    if (bar) {
      bar.setAttribute('dir', pack.dir);
    }
    var backLink = document.getElementById('play-portal-back-link');
    if (backLink) {
      backLink.textContent = pack.backLabel;
      if (IS_STANDALONE_EMBED) {
        backLink.setAttribute('href', PORTAL_HOME_URL + lg + '/');
        backLink.setAttribute('target', '_blank');
        backLink.setAttribute('rel', 'noopener');
      } else {
        backLink.setAttribute('href', pack.backHref);
      }
    }
    var ctaLink = document.getElementById('play-gp-cta-link');
    if (ctaLink) {
      ctaLink.textContent = pack.topCta;
    }
  }

  function syncDemoModalText(lang, requestedLevel) {
    var dlg = document.getElementById('itch-gp-modal');
    if (!dlg) return;
    var pack = getPack(lang);
    dlg.setAttribute('dir', pack.dir);
    var req = Number(requestedLevel || lastRequestedLevel || 0);
    var titleEl = document.getElementById('itch-gp-modal-title');
    if (titleEl) {
      titleEl.textContent = req > 3
        ? pack.titleLevelFmt.replace('{n}', String(req))
        : pack.titleDone;
    }
    var descEl = document.getElementById('itch-gp-modal-desc');
    if (descEl) {
      descEl.innerHTML = pack.descHtml;
    }
    var dlEl = document.getElementById('itch-gp-download-link');
    if (dlEl) {
      dlEl.textContent = pack.downloadBtn;
    }
    var closeBtn = dlg.querySelector('.demo-gp-close-btn');
    if (closeBtn) {
      closeBtn.textContent = pack.replayBtn;
    }
  }

  function applyDemoLocale(lang) {
    var lg = normLang(lang) || getCurrentLang();
    syncTopCtaBar(lg);
    syncDemoModalText(lg, lastRequestedLevel);
    decorateMapNodes();
  }

  window.__onDemoLanguageChange = applyDemoLocale;

  function isElementVisibleForFocus(el) {
    if (!el || el === document.body || !document.contains(el)) return false;
    if (el.closest && el.closest('[hidden]')) return false;
    if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
    try {
      var cs = window.getComputedStyle(el);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    } catch (_) {}
    return true;
  }

  function cleanupClosedModal(dlg) {
    if (!dlg || dlg.open) return;
    dlg.returnValue = '';
    var prev = dlg._prevFocus;
    dlg._prevFocus = null;
    var active = document.activeElement;
    if (active && dlg.contains(active)) {
      if (isElementVisibleForFocus(prev) && typeof prev.focus === 'function') {
        try { prev.focus({ preventScroll: true }); } catch (_) {}
      }
      if (document.activeElement && dlg.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    }
    if (typeof window.syncEngine3DPauseState === 'function') {
      window.syncEngine3DPauseState();
    } else if (window.TrainEngine3D && typeof window.TrainEngine3D.resumeRendering === 'function') {
      try { window.TrainEngine3D.resumeRendering(); } catch (_) {}
    }
  }

  function ensureModal() {
    var existing = document.getElementById('itch-gp-modal');
    if (existing) return existing;

    var pack = getPack();
    var dlg = document.createElement('dialog');
    dlg.id = 'itch-gp-modal';
    dlg.setAttribute('dir', pack.dir);
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'itch-gp-modal-title');
    dlg.innerHTML =
      '<div class="demo-gp-modal-card">' +
        '<div class="demo-gp-emoji" aria-hidden="true">🚄⭐⭐⭐</div>' +
        '<h1 id="itch-gp-modal-title" class="demo-gp-title">' + pack.titleDone + '</h1>' +
        '<p id="itch-gp-modal-desc" class="demo-gp-desc">' + pack.descHtml + '</p>' +
        '<a id="itch-gp-download-link" class="demo-gp-download-btn" href="' + GP_URL + '" target="_blank" rel="noopener">' +
          pack.downloadBtn +
        '</a>' +
        '<form method="dialog" class="demo-gp-close-form">' +
          '<button type="submit" value="replay" class="demo-gp-close-btn" autofocus>' +
            pack.replayBtn +
          '</button>' +
        '</form>' +
      '</div>';

    var dlLink = dlg.querySelector('#itch-gp-download-link');
    if (dlLink) {
      dlLink.addEventListener('click', function () {
        if (typeof window.__trackDemoFunnel === 'function') {
          window.__trackDemoFunnel('demo_gp_cta_click', {
            cta_location: 'demo_modal',
            lang: getCurrentLang(),
            requested_level: lastRequestedLevel || 4
          });
        }
      });
    }

    var openObs = new MutationObserver(function () {
      if (!dlg.open) cleanupClosedModal(dlg);
    });
    openObs.observe(dlg, { attributes: true, attributeFilter: ['open'] });

    dlg.addEventListener('close', function () {
      cleanupClosedModal(dlg);
    });

    dlg.addEventListener('cancel', function () {
      queueMicrotask(function () {
        cleanupClosedModal(dlg);
      });
    });

    var closeForm = dlg.querySelector('.demo-gp-close-form');
    if (closeForm) {
      closeForm.addEventListener('submit', function () {
        queueMicrotask(function () {
          cleanupClosedModal(dlg);
        });
      });
    }

    var closeBtn = dlg.querySelector('.demo-gp-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        queueMicrotask(function () {
          cleanupClosedModal(dlg);
        });
      });
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var outside = function (e) {
        var r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var pressedOutside = false;
      dlg.addEventListener('pointerdown', function (e) {
        pressedOutside = outside(e);
      });
      dlg.addEventListener('pointerup', function (e) {
        if (pressedOutside && outside(e) && dlg.open) {
          dlg.close();
          queueMicrotask(function () {
            cleanupClosedModal(dlg);
          });
        }
      });
    }

    document.body.appendChild(dlg);
    return dlg;
  }

  function showDemoFullGameModal(requestedLevel) {
    lastRequestedLevel = Number(requestedLevel || 0);
    var dlg = ensureModal();
    if (!dlg.open) {
      var prev = document.activeElement;
      dlg._prevFocus = (prev && !dlg.contains(prev)) ? prev : null;
    }
    syncDemoModalText(getCurrentLang(), lastRequestedLevel);
    if (!dlg.open && typeof dlg.showModal === 'function') {
      try {
        dlg.showModal();
      } catch (_) {
        dlg.setAttribute('open', '');
      }
    }
    if (typeof window.syncEngine3DPauseState === 'function') {
      window.syncEngine3DPauseState();
    } else if (window.TrainEngine3D && typeof window.TrainEngine3D.pauseRendering === 'function') {
      try { window.TrainEngine3D.pauseRendering(); } catch (_) {}
    }
  }

  window.__showDemoFullGameModal = showDemoFullGameModal;

  function decorateMapNodes() {
    var pack = getPack();
    var list = document.getElementById('stations-list');
    if (list) {
      var nodes = list.querySelectorAll('.level-node-btn');
      for (var i = 0; i < nodes.length; i++) {
        var btn = nodes[i];
        var numEl = btn.querySelector('.level-num');
        var lvlNum = parseLevelNum(numEl ? numEl.textContent : btn.textContent);
        if (lvlNum > 3) {
          btn.disabled = false;
          btn.classList.add('locked', 'demo-locked-node');
          btn.dataset.demoLocked = '1';
          btn.dataset.demoLevel = String(lvlNum);
          btn.setAttribute('aria-label', pack.lockedAriaFmt.replace('{n}', String(lvlNum)));
          var starsMini = btn.querySelector('.level-stars-mini');
          if (starsMini && starsMini.textContent.indexOf('🔒') === -1) {
            starsMini.textContent = '🔒';
          }
        }
      }

      var dockPlayBtns = list.querySelectorAll('[id^="st-dock-play-"]');
      for (var j = 0; j < dockPlayBtns.length; j++) {
        var playBtn = dockPlayBtns[j];
        var sectorId = playBtn.id.replace('st-dock-play-', '');
        var tagEl = document.getElementById('st-dock-tag-' + sectorId);
        var dockLvl = parseLevelNum(tagEl ? tagEl.textContent : '');
        if (dockLvl > 3) {
          playBtn.disabled = false;
          playBtn.dataset.demoLocked = '1';
          playBtn.dataset.demoLevel = String(dockLvl);
        } else {
          delete playBtn.dataset.demoLocked;
          delete playBtn.dataset.demoLevel;
        }
      }
    }

    var tabsBar = document.getElementById('sector-tabs-bar');
    if (tabsBar) {
      var tabs = tabsBar.querySelectorAll('.sector-tab-pill, [data-sector-id], .sector-tab-btn');
      for (var k = 0; k < tabs.length; k++) {
        var tab = tabs[k];
        var rawSid = tab.getAttribute('data-sector-id') || (tab.dataset && tab.dataset.sectorId) || tab.textContent;
        var sid = parseLevelNum(rawSid) || (k + 1);
        if (sid > 1 && !tab.dataset.demoLockBadged && !tab.querySelector('.demo-tab-lock')) {
          tab.dataset.demoLockBadged = '1';
          var badge = document.createElement('span');
          badge.className = 'demo-tab-lock';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = ' 🔒';
          tab.appendChild(badge);
        }
      }
    }
  }

  function areDemoLevelsThreeStarred() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      var stars = (parsed && parsed.levelStars) || {};
      return (stars[1] || stars['1'] || 0) >= 3 &&
             (stars[2] || stars['2'] || 0) >= 3 &&
             (stars[3] || stars['3'] || 0) >= 3;
    } catch (_) {
      return false;
    }
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var topCta = target.closest('#play-gp-cta-link');
    if (topCta) {
      if (typeof window.__trackDemoFunnel === 'function') {
        window.__trackDemoFunnel('demo_gp_cta_click', {
          cta_location: 'top_bar',
          lang: getCurrentLang()
        });
      }
      return;
    }

    var lockedNode = target.closest('.level-node-btn[data-demo-locked="1"], [id^="st-dock-play-"][data-demo-locked="1"]');
    if (lockedNode) {
      e.preventDefault();
      e.stopImmediatePropagation();
      showDemoFullGameModal(parseLevelNum(lockedNode.dataset.demoLevel) || 4);
      return;
    }

    var nextBtn = target.closest('#btn-victory-next');
    if (nextBtn) {
      var hudTitle = (document.getElementById('hud-level-title') || {}).textContent || '';
      var vicTitle = (document.getElementById('victory-level-title') || {}).textContent || '';
      var lvl = parseLevelNum(vicTitle) || parseLevelNum(hudTitle);
      if (lvl >= 3) {
        e.preventDefault();
        e.stopImmediatePropagation();
        showDemoFullGameModal(4);
        return;
      }
    }

    var dailyBtn = target.closest('#btn-daily-challenge, #btn-daily-challenge-confirm, #btn-endless-mode');
    if (dailyBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      showDemoFullGameModal(dailyBtn.id === 'btn-endless-mode' ? 101 : 41);
      return;
    }

    var next3StarBtn = target.closest('#btn-map-next-3star');
    if (next3StarBtn && areDemoLevelsThreeStarred()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      showDemoFullGameModal(4);
      return;
    }
  }, true);

  function hideSimulatedAdSlot() {
    var slot = document.getElementById('admob-banner-slot');
    if (slot) {
      slot.hidden = true;
      slot.style.setProperty('display', 'none', 'important');
    }
  }

  function initObserver() {
    syncTopCtaBar(getCurrentLang());
    hideSimulatedAdSlot();
    decorateMapNodes();

    var stationsList = document.getElementById('stations-list');
    var tabsBar = document.getElementById('sector-tabs-bar');
    var obs = new MutationObserver(function () {
      decorateMapNodes();
      hideSimulatedAdSlot();
    });
    if (stationsList) obs.observe(stationsList, { childList: true, subtree: true });
    if (tabsBar) obs.observe(tabsBar, { childList: true, subtree: true });

    // Sync top CTA bar, modal copy, and locked aria-labels whenever in-game language toggles <html lang="...">
    var lastLang = getCurrentLang();
    var langObs = new MutationObserver(function () {
      var cur = getCurrentLang();
      if (cur && cur !== lastLang) {
        lastLang = cur;
        applyDemoLocale(cur);
      }
    });
    if (document.documentElement) {
      langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initObserver);
  } else {
    initObserver();
  }
})();
