/**
 * ============================================================
 * 서울여자고등학교 학교생활 규칙 — 꼬마 AI 검정 시험소 (app.js)
 * - 순수 JavaScript (빌드·서버·외부 저장 없음)
 * - 이름·서명·진행 상황은 메모리(state)에만 잠시 유지되며
 *   어디에도 저장(localStorage/쿠키 등)하거나 전송하지 않습니다.
 * ============================================================
 */

(function () {
  "use strict";

  const DATA = window.APP_DATA;
  if (!DATA || !Array.isArray(DATA.values) || DATA.values.length === 0) {
    return;
  }

  // ---------- 메모리 전용 앱 상태 (저장·전송 없음) ----------
  const state = {
    currentScreen: "start", // "start" | "step" | "certificate" | "stickers" | "comics" | "missions"
    currentValueIndex: 0,
    currentStepType: "description", // "comic" | "description" | "mission" | "promises"
    earnedIds: new Set(),
    promiseChecks: {},
    missionAnswers: {},
    soundEnabled: false,
    hasSignature: false,
    audioCtx: null,
  };

  // 가치별 약속 체크 배열(3개) 초기화
  DATA.values.forEach((val) => {
    state.promiseChecks[val.id] = val.promises.map(() => false);
    state.missionAnswers[val.id] = { selected: null, solved: false };
  });

  // ---------- DOM 참조 ----------
  const $ = (id) => document.getElementById(id);

  const dom = {
    taskbarTitle: $("taskbar-title"),
    btnHome: $("btn-home"),
    badgeTray: $("badge-tray"),
    trayProgress: $("tray-progress"),
    btnSound: $("btn-sound"),

    appBgLayer: $("app-bg-layer"),
    startBgImage: $("start-bg-image"),
    startBgCredit: $("start-bg-credit"),
    startBadgeCredit: $("start-badge-credit"),
    screenStart: $("screen-start"),
    guidelineNotice: $("guideline-notice"),
    startEmblemSlot: $("start-emblem-slot"),
    startSchoolName: $("start-school-name"),
    startRuleTitle: $("start-rule-title"),
    startAppSubtitle: $("start-app-subtitle"),
    startValuesPreview: $("start-values-preview"),
    btnStart: $("btn-start"),
    startPrivacyNotice: $("start-privacy-notice"),
    btnOpenStickers: $("btn-open-stickers"),
    btnOpenComics: $("btn-open-comics"),
    btnOpenMissions: $("btn-open-missions"),
    btnOpenCertPreview: $("btn-open-cert-preview"),

    screenStep: $("screen-step"),
    stepTitlebar: $("step-titlebar"),
    stepWindowTitle: $("step-window-title"),
    stepOrderLabel: $("step-order-label"),
    stepValueName: $("step-value-name"),
    stepBreadcrumb: $("step-breadcrumb"),
    stepContent: $("step-content"),
    btnStepPrev: $("btn-step-prev"),
    stepHelperText: $("step-helper-text"),
    btnStepNext: $("btn-step-next"),

    screenCertificate: $("screen-certificate"),
    certWindowTitle: $("cert-window-title"),
    certEmblemSlot: $("cert-emblem-slot"),
    certSchoolName: $("cert-school-name"),
    certHeading: $("cert-heading"),
    certDate: $("cert-date"),
    certStamp: $("cert-stamp"),
    certPromisesGrid: $("cert-promises-grid"),
    certPledgeText: $("cert-pledge-text"),
    certBadgesRow: $("cert-badges-row"),
    certBadgesCredit: $("cert-badges-credit"),
    certNameLabel: $("cert-name-label"),
    certNameInput: $("cert-name-input"),
    certSignLabel: $("cert-sign-label"),
    btnClearSign: $("btn-clear-sign"),
    signCanvas: $("signature-canvas"),
    signPlaceholder: $("sign-placeholder"),
    btnCertHome: $("btn-cert-home"),
    btnDownloadPng: $("btn-download-png"),
    certFeedback: $("cert-feedback"),

    badgeModal: $("badge-modal"),
    confettiLayer: $("confetti-layer"),
    modalWindowTitle: $("modal-window-title"),
    modalHeading: $("modal-heading"),
    modalBadgeShowcase: $("modal-badge-showcase"),
    modalCollectedList: $("modal-collected-list"),
    modalLoadingLabel: $("modal-loading-label"),
    modalLoadingPercent: $("modal-loading-percent"),
    modalLoadingBar: $("modal-loading-bar"),
    btnModalNext: $("btn-modal-next"),

    screenStickers: $("screen-stickers"),
    stickersWindowTitle: $("stickers-window-title"),
    btnStickersClose: $("btn-stickers-close"),
    stickerNameplateTitle: $("sticker-nameplate-title"),
    stickerNameplateSubtitle: $("sticker-nameplate-subtitle"),
    stickerSheetTitle: $("sticker-sheet-title"),
    stickerSheetSubtitle: $("sticker-sheet-subtitle"),
    canvasNameplate: $("canvas-nameplate"),
    canvasSheet: $("canvas-sheet"),
    stickerFeedback: $("sticker-feedback"),
    btnStickerPrint: $("btn-sticker-print"),
    btnStickerDownload: $("btn-sticker-download"),
    printImgNameplate: $("print-img-nameplate"),
    printImgSheet: $("print-img-sheet"),
    certConfettiLayer: $("cert-confetti-layer"),

    screenComics: $("screen-comics"),
    comicsTitlebar: $("comics-titlebar"),
    comicsWindowTitle: $("comics-window-title"),
    btnComicsClose: $("btn-comics-close"),
    comicsSelector: $("comics-selector"),
    comicsViewer: $("comics-viewer"),

    screenMissions: $("screen-missions"),
    missionsTitlebar: $("missions-titlebar"),
    missionsWindowTitle: $("missions-window-title"),
    btnMissionsClose: $("btn-missions-close"),
    missionsSelector: $("missions-selector"),
    missionsViewer: $("missions-viewer"),
  };

  // ---------- 날짜 포맷 (YYYY.MM.DD) ----------
  function getTodayText() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}.${m}.${d}`;
  }

  // ---------- 선택형 레트로 효과음 (Web Audio, 외부 파일 없음) ----------
  function playTone(freq, duration, delay = 0, type = "square", volume = 0.06) {
    if (!state.soundEnabled) return;
    try {
      if (!state.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        state.audioCtx = new AudioCtx();
      }
      const ctx = state.audioCtx;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + delay + duration
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration + 0.02);
    } catch (_) {
      // 오디오 미지원 환경은 조용히 무시
    }
  }

  function playClick() {
    playTone(580, 0.055, 0, "square", 0.035);
  }

  function playBadgeFanfare() {
    playTone(523.25, 0.12, 0, "square", 0.05);
    playTone(659.25, 0.12, 0.11, "square", 0.05);
    playTone(783.99, 0.14, 0.22, "square", 0.055);
    playTone(1046.5, 0.3, 0.34, "square", 0.06);
  }

  function playCompleteFanfare() {
    playTone(523.25, 0.1, 0, "square", 0.05);
    playTone(659.25, 0.1, 0.09, "square", 0.05);
    playTone(783.99, 0.1, 0.18, "square", 0.05);
    playTone(1046.5, 0.14, 0.27, "square", 0.06);
    playTone(1318.5, 0.38, 0.39, "square", 0.06);
  }

  // ---------- 공통 UI 생성 헬퍼 ----------
  function createAiCredit(customText) {
    const p = document.createElement("p");
    p.className = "ai-credit";
    p.textContent = customText || DATA.aiCreditText || "생성형 AI로 제작";
    return p;
  }

  function createBadgeCredit() {
    return createAiCredit(DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작");
  }

  function getPromiseParts(item) {
    if (item && typeof item === "object") {
      return { text: item.text || "", source: item.source || "" };
    }
    return { text: String(item || ""), source: "" };
  }

  function renderEmblemInto(container) {
    container.innerHTML = "";
    const slot = document.createElement("div");
    slot.className = "emblem-slot";

    if (DATA.emblem && DATA.emblem.image) {
      slot.classList.add("has-image");
      const img = document.createElement("img");
      img.src = DATA.emblem.image;
      img.alt = `${DATA.schoolName} ${DATA.emblem.placeholderLabel || "교표"}`;
      slot.appendChild(img);
    } else {
      slot.textContent = (DATA.emblem && DATA.emblem.placeholderLabel) || "교표";
    }

    container.appendChild(slot);

    if (DATA.emblem && DATA.emblem.image && DATA.emblem.isAiGenerated) {
      container.appendChild(createAiCredit());
    }
  }

  function createBadgeVisualContent(val, className) {
    const box = document.createElement("div");
    box.className = className;

    if (val.badge && val.badge.image) {
      const img = document.createElement("img");
      img.src = val.badge.image;
      img.alt = `${val.name} 배지`;
      box.appendChild(img);
    } else {
      box.textContent = (val.badge && val.badge.placeholderLabel) || val.name;
    }

    return box;
  }

  // ---------- 가치별 활성 단계 계산 ----------
  // 만화 → 설명 → 미션 → 약속 순서.
  // 만화·미션이 비어 있으면 자동으로 건너뛰고 설명 → 약속으로 진행합니다.
  function getStepsForValue(val) {
    const steps = [];
    if (
      val.comic &&
      Array.isArray(val.comic.panels) &&
      val.comic.panels.length > 0
    ) {
      steps.push("comic");
    }
    steps.push("description");
    if (
      val.mission &&
      ((Array.isArray(val.mission.choices) && val.mission.choices.length > 0) ||
        (Array.isArray(val.mission.items) && val.mission.items.length > 0))
    ) {
      steps.push("mission");
    }
    steps.push("promises");
    return steps;
  }

  const STEP_LABELS = {
    comic: "만화",
    description: "설명",
    mission: "미션",
    promises: "약속",
  };

  // ---------- 화면 전환 ----------
  let comicTimer = null;
  let comicAudio = null;
  let comicCutToken = 0;
  let comicCutIndex = 0;
  let comicSoundToggleHandler = null;

  function stopComicPlayback() {
    comicCutToken += 1;
    if (comicTimer) {
      clearTimeout(comicTimer);
      comicTimer = null;
    }
    if (comicAudio) {
      try {
        comicAudio.onended = null;
        comicAudio.onerror = null;
        comicAudio.onloadedmetadata = null;
        comicAudio.ontimeupdate = null;
        comicAudio.pause();
        comicAudio.currentTime = 0;
      } catch (_) {}
      comicAudio = null;
    }
  }

  function showScreen(screenName) {
    if (screenName !== "step" && screenName !== "comics") {
      stopComicPlayback();
      comicSoundToggleHandler = null;
    }
    if (screenName !== "certificate" && isCertPreview) {
      exitCertPreview();
    }

    state.currentScreen = screenName;
    document.body.classList.toggle("is-start", screenName === "start");
    dom.screenStart.classList.toggle("active", screenName === "start");
    dom.screenStep.classList.toggle("active", screenName === "step");
    dom.screenCertificate.classList.toggle(
      "active",
      screenName === "certificate"
    );
    if (dom.screenStickers) {
      dom.screenStickers.classList.toggle("active", screenName === "stickers");
    }
    if (dom.screenComics) {
      dom.screenComics.classList.toggle("active", screenName === "comics");
    }
    if (dom.screenMissions) {
      dom.screenMissions.classList.toggle("active", screenName === "missions");
    }

    if (screenName === "certificate") {
      renderCertificate(isCertPreview);
      requestAnimationFrame(() => {
        if (isCertPreview) {
          resizeSignatureCanvas(false);
          drawSampleSignature();
        } else {
          resizeSignatureCanvas(true);
        }
      });
    } else if (screenName === "stickers") {
      renderStickersScreen();
    } else if (screenName === "comics") {
      renderComicsGalleryScreen();
    } else if (screenName === "missions") {
      renderMissionsGalleryScreen();
    }
    renderTaskbar();
  }

  // ---------- 상단 작업표시줄(트레이) 렌더링 ----------
  function renderTaskbar() {
    dom.taskbarTitle.textContent = DATA.appTitle;
    dom.badgeTray.innerHTML = "";

    const activeValId =
      state.currentScreen === "step"
        ? DATA.values[state.currentValueIndex].id
        : null;

    DATA.values.forEach((val, idx) => {
      const earned = state.earnedIds.has(val.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tray-badge " + (earned ? "earned" : "locked");
      if (earned) {
        btn.style.background = val.titleColor;
      }
      if (activeValId === val.id) {
        btn.classList.add("active-now");
      }

      const canOpen =
        earned ||
        idx === state.currentValueIndex ||
        (idx > 0 && state.earnedIds.has(DATA.values[idx - 1].id));

      btn.disabled = !canOpen;
      btn.title = earned
        ? `${val.name} 배지 획득 (다시 보기)`
        : canOpen
        ? `${val.name} 진행하기`
        : `${val.name} (이전 과목 완료 후 열림)`;

      const thumb = document.createElement("span");
      thumb.className = "tray-badge-thumb";
      if (val.badge && val.badge.image) {
        const img = document.createElement("img");
        img.src = val.badge.image;
        img.alt = "";
        thumb.appendChild(img);
      } else {
        thumb.textContent = earned ? "★" : String(val.order);
      }

      const label = document.createElement("span");
      label.className = "tray-badge-label";
      label.textContent = val.name;

      btn.appendChild(thumb);
      btn.appendChild(label);

      btn.addEventListener("click", () => {
        if (!canOpen) return;
        playClick();
        openValue(idx);
      });

      dom.badgeTray.appendChild(btn);
    });

    dom.trayProgress.textContent = `${state.earnedIds.size} / ${DATA.values.length}`;
  }

  // ---------- 1. 시작 화면 렌더링 (배경 그림 위 5개 도장 버튼 배치) ----------
  function renderStartScreen() {
    dom.guidelineNotice.textContent = DATA.guidelineNotice;
    dom.startSchoolName.textContent = DATA.schoolName;
    dom.startRuleTitle.textContent = DATA.ruleTitle;
    dom.startAppSubtitle.textContent = `${DATA.appTitle} · ${DATA.appSubtitle}`;
    dom.btnStart.textContent = DATA.startButtonText || "시험 시작";
    dom.startPrivacyNotice.textContent = DATA.privacyNotice;
    if (dom.btnOpenStickers) {
      dom.btnOpenStickers.textContent =
        (DATA.stickers && DATA.stickers.openButtonText) || "스티커 인쇄";
    }
    if (dom.btnOpenComics) {
      dom.btnOpenComics.textContent =
        (DATA.comicGallery && DATA.comicGallery.openButtonText) || "만화 모아보기";
    }
    if (dom.btnOpenMissions) {
      dom.btnOpenMissions.textContent =
        (DATA.missionGallery && DATA.missionGallery.openButtonText) || "미션 모아보기";
    }
    if (dom.btnOpenCertPreview) {
      dom.btnOpenCertPreview.textContent =
        (DATA.certificate && DATA.certificate.previewButtonText) || "인증서 예시보기";
    }

    if (DATA.backgroundImage) {
      if (dom.startBgImage) dom.startBgImage.src = DATA.backgroundImage;
      if (dom.appBgLayer) {
        dom.appBgLayer.style.backgroundImage = `url("${DATA.backgroundImage}")`;
      }
    }
    if (dom.startBgCredit) {
      dom.startBgCredit.textContent =
        DATA.backgroundCreditText || "배경 그림: 생성형 AI로 제작";
    }
    if (dom.startBadgeCredit) {
      dom.startBadgeCredit.textContent =
        DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작";
    }

    renderEmblemInto(dom.startEmblemSlot);

    const defaultSpots = [
      { x: 19.7, y: 71.2 },
      { x: 34.8, y: 58.9 },
      { x: 50.0, y: 71.2 },
      { x: 65.2, y: 58.9 },
      { x: 80.3, y: 71.2 },
    ];
    const spots = Array.isArray(DATA.stampPositions)
      ? DATA.stampPositions
      : defaultSpots;

    dom.startValuesPreview.innerHTML = "";
    DATA.values.forEach((val, idx) => {
      const earned = state.earnedIds.has(val.id);
      const pos = spots[idx] || defaultSpots[idx] || { x: 20 + idx * 15, y: 66 };

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stamp-btn " + (earned ? "earned" : "locked");
      btn.style.setProperty("--cx", `${pos.x}%`);
      btn.style.setProperty("--cy", `${pos.y}%`);
      if (earned) {
        btn.style.background = val.titleColor;
      }
      btn.setAttribute(
        "aria-label",
        `${val.order}. ${val.name} (${earned ? "획득 완료" : "미획득"})`
      );

      const visual = document.createElement("span");
      visual.className = "stamp-btn-thumb";
      if (val.badge && val.badge.image) {
        const img = document.createElement("img");
        img.src = val.badge.image;
        img.alt = `${val.name} 배지`;
        visual.appendChild(img);
      } else {
        visual.textContent = earned ? "★" : String(val.order);
      }
      const nameEl = document.createElement("span");
      nameEl.className = "stamp-btn-name";
      nameEl.textContent = val.name;

      const stateText = document.createElement("span");
      stateText.className = "stamp-btn-state";
      stateText.textContent = earned ? "획득 완료" : "미획득";

      btn.appendChild(visual);
      btn.appendChild(nameEl);
      btn.appendChild(stateText);

      btn.addEventListener("click", () => {
        playClick();
        openValue(idx);
      });

      dom.startValuesPreview.appendChild(btn);
    });
  }

  // ---------- 가치 열기 (만화 있으면 만화부터, 비었으면 설명부터) ----------
  function openValue(index) {
    state.currentValueIndex = index;
    const val = DATA.values[index];
    const steps = getStepsForValue(val);
    state.currentStepType = steps[0];
    renderStepScreen();
    showScreen("step");
  }

  // ---------- 2. 가치별 진행 화면 렌더링 ----------
  function renderStepScreen() {
    const val = DATA.values[state.currentValueIndex];
    const steps = getStepsForValue(val);
    const stepIdx = steps.indexOf(state.currentStepType);
    const earned = state.earnedIds.has(val.id);

    const keyColor = val.accentColor || val.titleColor;
    dom.screenStep.style.setProperty("--value-accent", keyColor);
    dom.stepTitlebar.style.background = keyColor;
    dom.stepWindowTitle.textContent = `${val.id}.exe — ${val.name}`;
    dom.stepOrderLabel.textContent = `${val.order} / ${DATA.values.length}`;
    dom.stepValueName.textContent = val.name;

    // 단계 표시줄
    dom.stepBreadcrumb.innerHTML = "";
    steps.forEach((stepKey, i) => {
      const chip = document.createElement("span");
      chip.className = "crumb";
      if (i === stepIdx) chip.classList.add("is-active");
      else if (i < stepIdx || earned) chip.classList.add("is-done");
      chip.textContent = STEP_LABELS[stepKey];
      dom.stepBreadcrumb.appendChild(chip);

      if (i < steps.length - 1) {
        const arrow = document.createElement("span");
        arrow.className = "crumb-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "▶";
        dom.stepBreadcrumb.appendChild(arrow);
      }
    });

    // 콘텐츠 렌더링
    stopComicPlayback();
    dom.stepContent.innerHTML = "";
    dom.stepHelperText.textContent = "";
    dom.btnStepNext.disabled = false;

    if (state.currentStepType === "comic") {
      comicCutIndex = 0;
      renderComicContent(val);
      dom.btnStepNext.textContent = "다음";
    } else if (state.currentStepType === "description") {
      renderDescriptionContent(val, earned);
      dom.btnStepNext.textContent = "다음";
    } else if (state.currentStepType === "mission") {
      renderMissionContent(val);
      dom.btnStepNext.textContent = "다음";
    } else if (state.currentStepType === "promises") {
      renderPromisesContent(val);
      updatePromiseNextButton(val);
    }

    dom.btnStepPrev.textContent =
      stepIdx === 0 && state.currentValueIndex === 0 ? "처음으로" : "이전";
  }

  // (2-1) 만화 공통 재생기 (학습 화면 · 만화 모아보기 공용)
  function mountComicPlayer(container, val, options = {}) {
    const comic = val.comic;
    const panels = comic.panels;
    const total = panels.length;
    const duration = comic.durationMs || 5000;
    const isActive =
      typeof options.isActive === "function" ? options.isActive : () => false;
    const onComplete =
      typeof options.onComplete === "function" ? options.onComplete : null;

    container.innerHTML = "";
    comicCutIndex = 0;

    const stage = document.createElement("div");
    stage.className = "comic-single-stage";
    stage.style.setProperty(
      "--value-accent",
      val.accentColor || val.titleColor || "#FFE45E"
    );

    // 진행 바 (컷 번호·설명·선택 버튼 없음)
    const track = document.createElement("div");
    track.className = "comic-progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    const fill = document.createElement("div");
    fill.className = "comic-progress-fill";
    track.appendChild(fill);
    stage.appendChild(track);

    // 한 컷 크게 표시되는 액자 + 코드 말풍선
    const frame = document.createElement("figure");
    frame.className = "comic-frame";
    const img = document.createElement("img");
    img.className = "comic-panel-img-single";
    frame.appendChild(img);

    const bubble = document.createElement("div");
    bubble.className = "comic-speech-bubble";
    const speakerEl = document.createElement("span");
    speakerEl.className = "comic-speaker";
    const textEl = document.createElement("span");
    textEl.className = "comic-dialogue";
    bubble.appendChild(speakerEl);
    bubble.appendChild(textEl);
    frame.appendChild(bubble);

    stage.appendChild(frame);

    // 만화 바로 아래 AI 제작 표시
    const hasAudio = panels.some((p) => Boolean(p.audio));
    if (comic.isAiGenerated || panels.some((p) => p.isAiGenerated)) {
      const credit = createAiCredit(
        comic.creditText ||
          (hasAudio ? "그림·목소리: 생성형 AI로 제작" : "그림: 생성형 AI로 제작")
      );
      credit.classList.add("comic-credit");
      stage.appendChild(credit);
    }

    container.appendChild(stage);

    function advanceFromCut(idx, myToken) {
      if (myToken !== comicCutToken || !isActive()) return;
      if (idx + 1 < total) {
        comicCutIndex = idx + 1;
        showCut(comicCutIndex);
      } else if (onComplete) {
        comicCutIndex = 0;
        comicSoundToggleHandler = null;
        onComplete();
      } else {
        track.setAttribute("aria-valuenow", "100");
        fill.style.transition = "width 120ms linear";
        fill.style.width = "100%";
      }
    }

    function startTimedAdvance(idx, myToken, ms) {
      const startPct = (idx / total) * 100;
      const endPct = ((idx + 1) / total) * 100;
      track.setAttribute("aria-valuenow", String(Math.round(endPct)));
      fill.style.transition = "none";
      fill.style.width = `${startPct}%`;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (myToken !== comicCutToken || !isActive()) return;
          fill.style.transition = `width ${ms}ms linear`;
          fill.style.width = `${endPct}%`;
        });
      });

      comicTimer = setTimeout(() => {
        comicTimer = null;
        advanceFromCut(idx, myToken);
      }, ms);
    }

    function showCut(idx) {
      stopComicPlayback();
      const myToken = comicCutToken;
      const panel = panels[idx];
      img.src = panel.image;
      img.alt = `${val.name} 만화 장면`;

      if (panel.dialogue) {
        bubble.hidden = false;
        const tailDir =
          panel.bubble && panel.bubble.tail === "bottom-left"
            ? "tail-bottom-left"
            : "tail-bottom-right";
        bubble.className = `comic-speech-bubble ${tailDir}`;
        bubble.style.top = (panel.bubble && panel.bubble.top) || "4%";
        bubble.style.left = (panel.bubble && panel.bubble.left) || "auto";
        bubble.style.right = (panel.bubble && panel.bubble.right) || "auto";

        if (panel.speaker) {
          speakerEl.hidden = false;
          speakerEl.textContent = panel.speaker;
        } else {
          speakerEl.hidden = true;
        }
        textEl.textContent = panel.dialogue;
      } else {
        bubble.hidden = true;
      }

      const startPct = (idx / total) * 100;
      const endPct = ((idx + 1) / total) * 100;
      const slicePct = endPct - startPct;

      // 소리가 켜져 있고 음성 파일이 있으면 대사 음성을 재생하고 끝나면 다음 컷으로
      if (state.soundEnabled && panel.audio) {
        track.setAttribute("aria-valuenow", String(Math.round(endPct)));
        fill.style.transition = "none";
        fill.style.width = `${startPct}%`;

        let fellBack = false;
        const fallbackToTimer = () => {
          if (fellBack || myToken !== comicCutToken || !isActive()) return;
          fellBack = true;
          if (comicAudio) {
            try {
              comicAudio.onended = null;
              comicAudio.onerror = null;
              comicAudio.onloadedmetadata = null;
              comicAudio.ontimeupdate = null;
              comicAudio.pause();
            } catch (_) {}
            comicAudio = null;
          }
          startTimedAdvance(idx, myToken, duration);
        };

        try {
          const audio = new Audio(panel.audio);
          audio.preload = "auto";
          comicAudio = audio;

          audio.ontimeupdate = () => {
            if (myToken !== comicCutToken || !isActive()) return;
            if (audio.duration && Number.isFinite(audio.duration)) {
              const ratio = Math.min(1, audio.currentTime / audio.duration);
              fill.style.transition = "width 120ms linear";
              fill.style.width = `${startPct + slicePct * ratio}%`;
            }
          };

          audio.onended = () => {
            if (myToken !== comicCutToken || !isActive()) return;
            fill.style.transition = "width 120ms linear";
            fill.style.width = `${endPct}%`;
            comicAudio = null;
            comicTimer = setTimeout(() => {
              comicTimer = null;
              advanceFromCut(idx, myToken);
            }, 350);
          };

          audio.onerror = fallbackToTimer;

          const playResult = audio.play();
          if (playResult && typeof playResult.catch === "function") {
            playResult.catch(fallbackToTimer);
          }
        } catch (_) {
          fallbackToTimer();
        }
      } else {
        // 소리가 꺼져 있으면 기존처럼 5초 뒤 자동으로 다음 컷으로
        startTimedAdvance(idx, myToken, duration);
      }
    }

    comicSoundToggleHandler = () => {
      if (isActive()) {
        showCut(comicCutIndex);
      }
    };

    showCut(comicCutIndex);
  }

  // (2-1a) 학습 단계용 만화 화면
  function renderComicContent(val) {
    dom.btnStepNext.disabled = true;
    dom.stepHelperText.textContent = "잠시 후 자동으로 넘어가요";

    mountComicPlayer(dom.stepContent, val, {
      isActive: () =>
        state.currentScreen === "step" &&
        state.currentStepType === "comic" &&
        DATA.values[state.currentValueIndex].id === val.id,
      onComplete: () => {
        state.currentStepType = "description";
        renderStepScreen();
      },
    });
  }

  // (2-2) 설명 콘텐츠
  function renderDescriptionContent(val, earned) {
    const layout = document.createElement("div");
    layout.className = "desc-layout";

    const badgeBox = document.createElement("div");
    badgeBox.className = "desc-badge-box " + (earned ? "earned" : "locked");
    if (earned) {
      badgeBox.style.background = val.titleColor;
    }
    badgeBox.appendChild(createBadgeVisualContent(val, "desc-badge-circle"));

    const badgeStatus = document.createElement("span");
    badgeStatus.className = "desc-badge-status";
    badgeStatus.textContent = earned ? "획득 완료" : "미획득";
    badgeBox.appendChild(badgeStatus);

    if (val.badge && val.badge.image && val.badge.isAiGenerated) {
      badgeBox.appendChild(createBadgeCredit());
    }

    const panel = document.createElement("div");
    panel.className = "desc-panel";

    const kicker = document.createElement("p");
    kicker.className = "desc-kicker";
    kicker.textContent = `${DATA.ruleTitle} · ${val.name} 설명`;
    panel.appendChild(kicker);

    const text = document.createElement("p");
    text.className = "desc-text";
    text.textContent = val.description || "(설명 자리)";
    panel.appendChild(text);

    if (val.descriptionSource) {
      const src = document.createElement("p");
      src.className = "desc-source";
      src.textContent = val.descriptionSource;
      panel.appendChild(src);
    }

    layout.appendChild(badgeBox);
    layout.appendChild(panel);
    dom.stepContent.appendChild(layout);
  }

  // (2-3) 상황 미션 공통 렌더러 (학습 단계 · 미션 모아보기 공용)
  function mountMissionPlayer(container, val, options = {}) {
    const mission = val.mission;
    const ms = options.stateObj;
    const mode = options.mode || "step"; // "step" | "gallery"
    const isGallery = mode === "gallery";
    const onStateChange =
      typeof options.onStateChange === "function" ? options.onStateChange : null;
    const onGoPromises =
      typeof options.onGoPromises === "function" ? options.onGoPromises : null;
    const onReplay =
      typeof options.onReplay === "function" ? options.onReplay : null;

    container.innerHTML = "";
    const accent = val.accentColor || val.titleColor || "#9BE4FF";

    const stage = document.createElement("div");
    stage.className = "mission-stage";
    stage.style.setProperty("--value-accent", accent);

    // 1. '미션' 꼬리표와 제목 + 2. 상황 한 문장 & 굵고 큰 지시 한 문장
    const header = document.createElement("div");
    header.className = "mission-header";

    const titleRow = document.createElement("div");
    titleRow.className = "mission-title-row";
    const tag = document.createElement("span");
    tag.className = "mission-tag";
    tag.textContent = mission.tag || "미션";
    const title = document.createElement("h3");
    title.className = "mission-title";
    title.textContent = mission.title || "";
    titleRow.appendChild(tag);
    titleRow.appendChild(title);

    const scenario = document.createElement("p");
    scenario.className = "mission-scenario";
    scenario.textContent = mission.scenario || "";

    const instruction = document.createElement("p");
    instruction.className = "mission-instruction";
    instruction.textContent = mission.instruction || "";

    header.appendChild(titleRow);
    header.appendChild(scenario);
    header.appendChild(instruction);
    stage.appendChild(header);

    // 3. 실제 디벗 화면처럼 보이는 조작 카드
    const card = document.createElement("div");
    card.className = "mission-chat-card";

    const bar = document.createElement("div");
    bar.className = "mission-chat-bar";
    bar.style.background = val.titleColor || accent;

    const appLabel = document.createElement("span");
    appLabel.className = "mission-chat-app";
    const appEmoji = document.createElement("span");
    appEmoji.className = "mission-chat-emoji";
    appEmoji.setAttribute("aria-hidden", "true");
    appEmoji.textContent =
      mission.kind === "prompt-rewrite"
        ? "🤖"
        : mission.kind === "drag-sort"
        ? "📱"
        : mission.kind === "find-tap"
        ? "📄"
        : mission.kind === "select-remove"
        ? "🔒"
        : "📤";
    const appName = document.createElement("span");
    appName.textContent =
      mission.appLabel || mission.chatAppLabel || "미션 화면";
    appLabel.appendChild(appEmoji);
    appLabel.appendChild(appName);

    const countBadge = document.createElement("span");
    countBadge.className = "mission-chat-count";
    bar.appendChild(appLabel);
    bar.appendChild(countBadge);
    card.appendChild(bar);

    // 4. 결과 칸 (힌트 1줄 또는 미션 완료! + 배운 점 + 버튼)
    const resultBox = document.createElement("div");
    resultBox.className = "mission-result-box";
    resultBox.setAttribute("role", "status");
    resultBox.setAttribute("aria-live", "polite");

    function updateResultBox(showHintNow, emptyMessage) {
      resultBox.innerHTML = "";
      resultBox.classList.remove("is-empty", "is-hint", "is-complete");

      const wrap = document.createElement("div");
      wrap.className = "mission-result-text-wrap";

      if (ms.solved) {
        resultBox.classList.add("is-complete");
        const badge = document.createElement("span");
        badge.className = "mission-result-badge";
        badge.textContent = `🎉 ${mission.completeHeading || "미션 완료!"}`;
        const msg = document.createElement("p");
        msg.className = "mission-result-text";
        msg.textContent = mission.correctFeedback || "";
        wrap.appendChild(badge);
        wrap.appendChild(msg);
        resultBox.appendChild(wrap);

        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = "retro-btn retro-btn-primary mission-go-btn pixel-font";
        if (isGallery) {
          actionBtn.textContent = "다시 해 보기";
          actionBtn.addEventListener("click", () => {
            playClick();
            if (onReplay) onReplay();
          });
        } else {
          actionBtn.textContent = mission.goPromisesLabel || "약속 보러 가기";
          actionBtn.addEventListener("click", () => {
            playClick();
            if (onGoPromises) onGoPromises();
          });
        }
        resultBox.appendChild(actionBtn);
      } else if (showHintNow) {
        resultBox.classList.add("is-hint");
        const msg = document.createElement("p");
        msg.className = "mission-result-text";
        msg.textContent = `💡 ${mission.wrongFeedback || "다시 한번 살펴보세요."}`;
        wrap.appendChild(msg);
        resultBox.appendChild(wrap);
      } else {
        resultBox.classList.add("is-empty");
        const msg = document.createElement("p");
        msg.className = "mission-result-text";
        msg.textContent = emptyMessage || "안내에 따라 하나씩 해 보세요.";
        wrap.appendChild(msg);
        resultBox.appendChild(wrap);
      }
    }

    function notify(helperText) {
      if (onStateChange) onStateChange(ms.solved, helperText);
    }

    function triggerShake(el) {
      el.classList.remove("is-shake");
      void el.offsetWidth;
      el.classList.add("is-wrong", "is-shake");
      setTimeout(() => {
        el.classList.remove("is-shake");
      }, 380);
    }

    // ---- [1] 주도성: AI 채팅 요청문 고쳐 쓰기 ----
    if (mission.kind === "prompt-rewrite") {
      if (!Array.isArray(ms.pickedIndices)) ms.pickedIndices = [];
      if (typeof ms.lastWrongIndex !== "number") ms.lastWrongIndex = null;

      const requiredCount = mission.choices.filter((c) => c.isCorrect).length;
      const pickedSet = new Set(ms.pickedIndices);
      ms.solved = ms.pickedIndices.length >= requiredCount;

      countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
      countBadge.classList.toggle("is-done", ms.solved);

      const body = document.createElement("div");
      body.className = "mission-chat-body";

      const draftRow = document.createElement("div");
      draftRow.className = "mission-draft-row";

      const draftBadge = document.createElement("span");
      draftBadge.className = "mission-draft-badge";
      const draftText = document.createElement("p");
      draftText.className = "mission-draft-text";
      const draftChips = document.createElement("div");
      draftChips.className = "mission-draft-chips";
      const sendIcon = document.createElement("span");
      sendIcon.className = "mission-draft-send";
      sendIcon.setAttribute("aria-hidden", "true");

      function syncDraftPreview() {
        draftBadge.textContent =
          ms.pickedIndices.length > 0
            ? mission.rewrittenBadgeText || "고쳐 쓴 요청문"
            : mission.draftBadgeText || "처음 적은 문장";
        draftRow.classList.toggle(
          "is-rewriting",
          ms.pickedIndices.length > 0 && !ms.solved
        );
        draftRow.classList.toggle("is-complete", ms.solved);

        if (ms.pickedIndices.length === 0) {
          draftText.hidden = false;
          draftText.className = "mission-draft-text is-struck";
          draftText.textContent = mission.initialDraft || "";
          draftChips.hidden = true;
          draftChips.innerHTML = "";
          sendIcon.textContent = "✎";
        } else {
          draftText.hidden = true;
          draftChips.hidden = false;
          draftChips.innerHTML = "";
          ms.pickedIndices.forEach((i) => {
            const c = mission.choices[i];
            const chip = document.createElement("span");
            chip.className = "mission-draft-chip";
            chip.textContent = `${c.emoji || ""} ${c.shortLabel || c.text}`.trim();
            draftChips.appendChild(chip);
          });
          sendIcon.textContent = ms.solved ? "↑" : "✎";
        }
      }

      draftRow.appendChild(draftBadge);
      draftRow.appendChild(draftText);
      draftRow.appendChild(draftChips);
      draftRow.appendChild(sendIcon);
      syncDraftPreview();
      body.appendChild(draftRow);

      const chipGrid = document.createElement("div");
      chipGrid.className = "mission-chip-grid";

      mission.choices.forEach((choice, idx) => {
        const isPicked = pickedSet.has(idx);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-chip-btn" + (isPicked ? " is-correct" : "");
        btn.setAttribute("aria-pressed", String(isPicked));

        const emoji = document.createElement("span");
        emoji.className = "mission-chip-emoji";
        emoji.setAttribute("aria-hidden", "true");
        emoji.textContent = choice.emoji || "💬";

        const text = document.createElement("span");
        text.className = "mission-chip-text";
        text.textContent = choice.text;

        const mark = document.createElement("span");
        mark.className = "mission-chip-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = isPicked ? "✓" : "";

        btn.appendChild(emoji);
        btn.appendChild(text);
        btn.appendChild(mark);

        btn.addEventListener("click", () => {
          if (ms.solved || pickedSet.has(idx)) return;
          if (choice.isCorrect) {
            playClick();
            pickedSet.add(idx);
            ms.pickedIndices.push(idx);
            ms.lastWrongIndex = null;
            ms.solved = ms.pickedIndices.length >= requiredCount;

            btn.classList.remove("is-wrong", "is-shake");
            btn.classList.add("is-correct");
            btn.setAttribute("aria-pressed", "true");
            mark.textContent = "✓";

            countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
            countBadge.classList.toggle("is-done", ms.solved);

            syncDraftPreview();
            if (ms.solved) playBadgeFanfare();

            updateResultBox(
              false,
              `알맞은 문장 조각 ${requiredCount}개를 골라 요청문을 완성해 보세요. (${ms.pickedIndices.length} / ${requiredCount})`
            );
            notify(
              ms.solved
                ? "미션 완료! 약속 보러 가기를 눌러 주세요."
                : `알맞은 조각 ${ms.pickedIndices.length} / ${requiredCount}개 선택됨`
            );
          } else {
            playTone(230, 0.14, 0, "square", 0.045);
            ms.lastWrongIndex = idx;
            mark.textContent = "!";
            triggerShake(btn);
            updateResultBox(true);
          }
        });

        chipGrid.appendChild(btn);
      });

      body.appendChild(chipGrid);
      card.appendChild(body);
      stage.appendChild(card);

      updateResultBox(
        !ms.solved && ms.lastWrongIndex !== null,
        `알맞은 문장 조각 ${requiredCount}개를 골라 요청문을 완성해 보세요. (${ms.pickedIndices.length} / ${requiredCount})`
      );
      stage.appendChild(resultBox);
      container.appendChild(stage);
      notify(
        ms.solved
          ? "미션 완료! 약속 보러 가기를 눌러 주세요."
          : `알맞은 조각 ${ms.pickedIndices.length} / ${requiredCount}개 선택됨`
      );
      return;
    }

    // ---- [2] 합목적성: 디벗 알림·앱 끌어다 놓기 분류 (터치 드래그 + 탭 선택 겸용) ----
    if (mission.kind === "drag-sort") {
      if (!ms.sorted || typeof ms.sorted !== "object") ms.sorted = {};
      if (typeof ms.lastWrong !== "boolean") ms.lastWrong = false;

      const items = mission.items || [];
      const total = items.length;
      let selectedItemIdx = null;

      function getSortedCount() {
        return Object.keys(ms.sorted).length;
      }

      ms.solved = getSortedCount() >= total;
      countBadge.textContent = `${getSortedCount()} / ${total}`;
      countBadge.classList.toggle("is-done", ms.solved);

      const body = document.createElement("div");
      body.className = "drag-sort-body";

      const pool = document.createElement("div");
      pool.className = "drag-pool";

      const binsWrap = document.createElement("div");
      binsWrap.className = "drag-bins";

      const binElements = {};
      const binLists = {};

      function assignToBin(itemIdx, binId, cardEl) {
        if (ms.solved || ms.sorted[itemIdx]) return;
        const item = items[itemIdx];
        if (!item) return;

        if (item.target === binId) {
          playClick();
          ms.sorted[itemIdx] = binId;
          ms.lastWrong = false;
          selectedItemIdx = null;
          ms.solved = getSortedCount() >= total;

          if (ms.solved) playBadgeFanfare();
          renderSortBoard();
          updateResultBox(
            false,
            `카드를 알맞은 칸으로 끌어 놓으세요. (누른 뒤 칸을 눌러도 돼요 · ${getSortedCount()} / ${total})`
          );
          notify(
            ms.solved
              ? "미션 완료! 약속 보러 가기를 눌러 주세요."
              : `분류 완료 ${getSortedCount()} / ${total}`
          );
        } else {
          playTone(230, 0.14, 0, "square", 0.045);
          ms.lastWrong = true;
          if (cardEl) triggerShake(cardEl);
          updateResultBox(true);
        }
      }

      mission.bins.forEach((bin) => {
        const binEl = document.createElement("div");
        binEl.className = `drag-bin is-${bin.id}`;
        binEl.dataset.binId = bin.id;

        const head = document.createElement("div");
        head.className = "drag-bin-head";
        const left = document.createElement("span");
        left.textContent = `${bin.emoji} ${bin.label}`;
        const cnt = document.createElement("span");
        cnt.className = "drag-bin-cnt";
        head.appendChild(left);
        head.appendChild(cnt);

        const list = document.createElement("div");
        list.className = "drag-bin-list";

        binEl.appendChild(head);
        binEl.appendChild(list);

        binEl.addEventListener("click", () => {
          if (selectedItemIdx !== null) {
            const cardEl = pool.querySelector(`[data-item-idx="${selectedItemIdx}"]`);
            assignToBin(selectedItemIdx, bin.id, cardEl);
          }
        });

        binElements[bin.id] = binEl;
        binLists[bin.id] = { list, cnt };
        binsWrap.appendChild(binEl);
      });

      function clearOverStates() {
        Object.values(binElements).forEach((el) => el.classList.remove("is-over"));
      }

      function renderSortBoard() {
        pool.innerHTML = "";
        let remaining = 0;

        items.forEach((item, idx) => {
          if (ms.sorted[idx]) return;
          remaining += 1;
          const cardEl = document.createElement("button");
          cardEl.type = "button";
          cardEl.className =
            "drag-card" + (selectedItemIdx === idx ? " is-selected" : "");
          cardEl.dataset.itemIdx = String(idx);

          const em = document.createElement("span");
          em.className = "drag-card-emoji";
          em.setAttribute("aria-hidden", "true");
          em.textContent = item.emoji;

          const tx = document.createElement("span");
          tx.className = "drag-card-text";
          tx.textContent = item.text;

          cardEl.appendChild(em);
          cardEl.appendChild(tx);

          // 터치·마우스 겸용 Pointer Drag + 탭 선택 폴백
          cardEl.addEventListener("pointerdown", (e) => {
            if (ms.solved || e.button > 0) return;
            e.preventDefault();
            const startX = e.clientX;
            const startY = e.clientY;
            let moved = false;
            let ghost = null;

            const onMove = (ev) => {
              const dx = ev.clientX - startX;
              const dy = ev.clientY - startY;
              if (!moved && Math.hypot(dx, dy) > 8) {
                moved = true;
                cardEl.classList.add("is-dragging");
                ghost = document.createElement("div");
                ghost.className = "drag-ghost";
                const gem = document.createElement("span");
                gem.textContent = item.emoji;
                const gtx = document.createElement("span");
                gtx.textContent = item.text;
                ghost.appendChild(gem);
                ghost.appendChild(gtx);
                document.body.appendChild(ghost);
              }
              if (moved && ghost) {
                ghost.style.left = `${ev.clientX}px`;
                ghost.style.top = `${ev.clientY}px`;
                clearOverStates();
                const hit = document.elementFromPoint(ev.clientX, ev.clientY);
                const overBin = hit ? hit.closest(".drag-bin") : null;
                if (overBin) overBin.classList.add("is-over");
              }
            };

            const finish = (ev) => {
              window.removeEventListener("pointermove", onMove);
              window.removeEventListener("pointerup", finish);
              window.removeEventListener("pointercancel", finish);
              clearOverStates();
              cardEl.classList.remove("is-dragging");

              if (ghost) {
                ghost.remove();
                ghost = null;
              }

              if (moved) {
                const hit = document.elementFromPoint(ev.clientX, ev.clientY);
                const dropBin = hit ? hit.closest(".drag-bin") : null;
                if (dropBin && dropBin.dataset.binId) {
                  assignToBin(idx, dropBin.dataset.binId, cardEl);
                }
              } else {
                // 짧은 탭이면 선택 토글 → 칸을 눌러서 놓기 가능
                playClick();
                selectedItemIdx = selectedItemIdx === idx ? null : idx;
                pool.querySelectorAll(".drag-card").forEach((c) => {
                  c.classList.toggle(
                    "is-selected",
                    Number(c.dataset.itemIdx) === selectedItemIdx
                  );
                });
              }
            };

            window.addEventListener("pointermove", onMove);
            window.addEventListener("pointerup", finish);
            window.addEventListener("pointercancel", finish);
          });

          pool.appendChild(cardEl);
        });

        pool.classList.toggle("is-empty", remaining === 0);

        mission.bins.forEach((bin) => {
          const { list, cnt } = binLists[bin.id];
          list.innerHTML = "";
          const assigned = items
            .map((item, idx) => ({ item, idx }))
            .filter(({ idx }) => ms.sorted[idx] === bin.id);
          cnt.textContent = `${assigned.length}개`;

          if (assigned.length === 0) {
            const empty = document.createElement("p");
            empty.className = "drag-bin-empty";
            empty.textContent = "여기에 놓아 보세요";
            list.appendChild(empty);
          } else {
            assigned.forEach(({ item }) => {
              const pill = document.createElement("div");
              pill.className = "drag-sorted-pill";
              const em = document.createElement("span");
              em.className = "drag-sorted-emoji";
              em.setAttribute("aria-hidden", "true");
              em.textContent = item.emoji;
              const tx = document.createElement("span");
              tx.textContent = item.text;
              pill.appendChild(em);
              pill.appendChild(tx);
              list.appendChild(pill);
            });
          }
        });

        const done = getSortedCount();
        countBadge.textContent = `${done} / ${total}`;
        countBadge.classList.toggle("is-done", ms.solved);
      }

      renderSortBoard();
      body.appendChild(pool);
      body.appendChild(binsWrap);
      card.appendChild(body);
      stage.appendChild(card);

      updateResultBox(
        !ms.solved && ms.lastWrong,
        `카드를 알맞은 칸으로 끌어 놓으세요. (누른 뒤 칸을 눌러도 돼요 · ${getSortedCount()} / ${total})`
      );
      stage.appendChild(resultBox);
      container.appendChild(stage);
      notify(
        ms.solved
          ? "미션 완료! 약속 보러 가기를 눌러 주세요."
          : `분류 완료 ${getSortedCount()} / ${total}`
      );
      return;
    }

    // ---- [3] 포용성: 모둠 발표 AI 초안 속 치우친 문장 찾아 누르기 ----
    if (mission.kind === "find-tap") {
      if (!Array.isArray(ms.pickedIndices)) ms.pickedIndices = [];
      if (typeof ms.lastWrongIndex !== "number") ms.lastWrongIndex = null;

      const requiredCount = mission.choices.filter((c) => c.isCorrect).length;
      const pickedSet = new Set(ms.pickedIndices);
      ms.solved = ms.pickedIndices.length >= requiredCount;

      countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
      countBadge.classList.toggle("is-done", ms.solved);

      const body = document.createElement("div");
      body.className = "mission-chat-body";

      const docTitle = document.createElement("div");
      docTitle.className = "mission-doc-title";
      docTitle.textContent = `📝 ${mission.docTitle || "AI 초안 문서"}`;
      body.appendChild(docTitle);

      const list = document.createElement("div");
      list.className = "mission-doc-list";

      mission.choices.forEach((choice, idx) => {
        const isPicked = pickedSet.has(idx);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-doc-line" + (isPicked ? " is-correct" : "");
        btn.setAttribute("aria-pressed", String(isPicked));

        const em = document.createElement("span");
        em.className = "mission-chip-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = choice.emoji || "📄";

        const tx = document.createElement("span");
        tx.className = "mission-chip-text";
        tx.textContent = choice.text;

        const badge = document.createElement("span");
        badge.className = "mission-doc-tag";
        badge.textContent = isPicked ? "✓ 표시됨" : "표시";

        btn.appendChild(em);
        btn.appendChild(tx);
        btn.appendChild(badge);

        btn.addEventListener("click", () => {
          if (ms.solved || pickedSet.has(idx)) return;
          if (choice.isCorrect) {
            playClick();
            pickedSet.add(idx);
            ms.pickedIndices.push(idx);
            ms.lastWrongIndex = null;
            ms.solved = ms.pickedIndices.length >= requiredCount;

            btn.classList.remove("is-wrong", "is-shake");
            btn.classList.add("is-correct");
            btn.setAttribute("aria-pressed", "true");
            badge.textContent = "✓ 표시됨";

            countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
            countBadge.classList.toggle("is-done", ms.solved);

            if (ms.solved) playBadgeFanfare();
            updateResultBox(
              false,
              `치우친 문장 ${requiredCount}개를 모두 찾아 눌러 보세요. (${ms.pickedIndices.length} / ${requiredCount})`
            );
            notify(
              ms.solved
                ? "미션 완료! 약속 보러 가기를 눌러 주세요."
                : `치우친 문장 ${ms.pickedIndices.length} / ${requiredCount}개 찾음`
            );
          } else {
            playTone(230, 0.14, 0, "square", 0.045);
            ms.lastWrongIndex = idx;
            badge.textContent = "균형";
            triggerShake(btn);
            updateResultBox(true);
          }
        });

        list.appendChild(btn);
      });

      body.appendChild(list);
      card.appendChild(body);
      stage.appendChild(card);

      updateResultBox(
        !ms.solved && ms.lastWrongIndex !== null,
        `치우친 문장 ${requiredCount}개를 모두 찾아 눌러 보세요. (${ms.pickedIndices.length} / ${requiredCount})`
      );
      stage.appendChild(resultBox);
      container.appendChild(stage);
      notify(
        ms.solved
          ? "미션 완료! 약속 보러 가기를 눌러 주세요."
          : `치우친 문장 ${ms.pickedIndices.length} / ${requiredCount}개 찾음`
      );
      return;
    }

    // ---- [4] 안전성: 전송 전 위험한 정보 골라 빼기 ----
    if (mission.kind === "select-remove") {
      if (!Array.isArray(ms.pickedIndices)) ms.pickedIndices = [];
      if (typeof ms.lastWrongIndex !== "number") ms.lastWrongIndex = null;

      const requiredCount = mission.choices.filter((c) => c.isCorrect).length;
      const pickedSet = new Set(ms.pickedIndices);
      ms.solved = ms.pickedIndices.length >= requiredCount;

      countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
      countBadge.classList.toggle("is-done", ms.solved);

      const body = document.createElement("div");
      body.className = "mission-chat-body";

      const draftRow = document.createElement("div");
      draftRow.className = "mission-draft-row" + (ms.solved ? " is-complete" : "");
      const draftBadge = document.createElement("span");
      draftBadge.className = "mission-draft-badge";
      draftBadge.textContent = ms.solved ? "점검 완료" : "전송 대기";
      const draftText = document.createElement("p");
      draftText.className = "mission-draft-text";
      draftText.textContent = ms.solved
        ? "개인정보·민감정보를 모두 빼고 안전하게 보낼 준비가 됐어요!"
        : mission.previewHeader || "전송할 내용 점검하기";
      const sendIcon = document.createElement("span");
      sendIcon.className = "mission-draft-send";
      sendIcon.setAttribute("aria-hidden", "true");
      sendIcon.textContent = ms.solved ? "↑" : "🛡";
      draftRow.appendChild(draftBadge);
      draftRow.appendChild(draftText);
      draftRow.appendChild(sendIcon);
      body.appendChild(draftRow);

      const chipGrid = document.createElement("div");
      chipGrid.className = "mission-chip-grid";

      mission.choices.forEach((choice, idx) => {
        const isRemoved = pickedSet.has(idx);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-chip-btn" + (isRemoved ? " is-removed" : "");
        btn.setAttribute("aria-pressed", String(isRemoved));

        const em = document.createElement("span");
        em.className = "mission-chip-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = choice.emoji || "📄";

        const tx = document.createElement("span");
        tx.className = "mission-chip-text";
        tx.textContent = choice.text;

        const mark = document.createElement("span");
        mark.className = "mission-chip-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = isRemoved ? "✕" : "";

        btn.appendChild(em);
        btn.appendChild(tx);
        btn.appendChild(mark);

        btn.addEventListener("click", () => {
          if (ms.solved || pickedSet.has(idx)) return;
          if (choice.isCorrect) {
            playClick();
            pickedSet.add(idx);
            ms.pickedIndices.push(idx);
            ms.lastWrongIndex = null;
            ms.solved = ms.pickedIndices.length >= requiredCount;

            btn.classList.remove("is-wrong", "is-shake");
            btn.classList.add("is-removed");
            btn.setAttribute("aria-pressed", "true");
            mark.textContent = "✕";

            countBadge.textContent = `${ms.pickedIndices.length} / ${requiredCount}`;
            countBadge.classList.toggle("is-done", ms.solved);

            if (ms.solved) {
              draftRow.classList.add("is-complete");
              draftBadge.textContent = "점검 완료";
              draftText.textContent =
                "개인정보·민감정보를 모두 빼고 안전하게 보낼 준비가 됐어요!";
              sendIcon.textContent = "↑";
              playBadgeFanfare();
            }

            updateResultBox(
              false,
              `빼거나 가려야 할 위험한 정보 ${requiredCount}개를 골라 눌러 주세요. (${ms.pickedIndices.length} / ${requiredCount})`
            );
            notify(
              ms.solved
                ? "미션 완료! 약속 보러 가기를 눌러 주세요."
                : `위험한 정보 ${ms.pickedIndices.length} / ${requiredCount}개 제외됨`
            );
          } else {
            playTone(230, 0.14, 0, "square", 0.045);
            ms.lastWrongIndex = idx;
            mark.textContent = "!";
            triggerShake(btn);
            updateResultBox(true);
          }
        });

        chipGrid.appendChild(btn);
      });

      body.appendChild(chipGrid);
      card.appendChild(body);
      stage.appendChild(card);

      updateResultBox(
        !ms.solved && ms.lastWrongIndex !== null,
        `빼거나 가려야 할 위험한 정보 ${requiredCount}개를 골라 눌러 주세요. (${ms.pickedIndices.length} / ${requiredCount})`
      );
      stage.appendChild(resultBox);
      container.appendChild(stage);
      notify(
        ms.solved
          ? "미션 완료! 약속 보러 가기를 눌러 주세요."
          : `위험한 정보 ${ms.pickedIndices.length} / ${requiredCount}개 제외됨`
      );
      return;
    }

    // ---- [5] 투명성: 과제 제출 전 AI 활용 표시 순서 맞히기 ----
    if (mission.kind === "order-seq") {
      if (!Array.isArray(ms.selectedOrder)) ms.selectedOrder = [];
      if (typeof ms.lastWrong !== "boolean") ms.lastWrong = false;

      const items = mission.items || [];
      const total = items.length;
      ms.solved = ms.selectedOrder.length >= total;

      countBadge.textContent = `${ms.selectedOrder.length} / ${total}`;
      countBadge.classList.toggle("is-done", ms.solved);

      const body = document.createElement("div");
      body.className = "mission-chat-body";

      const slotsRow = document.createElement("div");
      slotsRow.className = "order-slots-row";

      function renderOrderSlots() {
        slotsRow.innerHTML = "";
        for (let stepNum = 1; stepNum <= total; stepNum += 1) {
          const pill = document.createElement("div");
          const pickedIdx = ms.selectedOrder[stepNum - 1];
          const isFilled = typeof pickedIdx === "number";
          const isNext = !ms.solved && stepNum === ms.selectedOrder.length + 1;
          pill.className =
            "order-slot-pill" +
            (isFilled ? " is-filled" : isNext ? " is-next" : "");
          if (isFilled) {
            pill.textContent = `${stepNum}. ${items[pickedIdx].emoji}`;
          } else {
            pill.textContent = isNext ? `${stepNum}번 고르기` : `${stepNum}번`;
          }
          slotsRow.appendChild(pill);
        }
      }

      renderOrderSlots();
      body.appendChild(slotsRow);

      const chipGrid = document.createElement("div");
      chipGrid.className = "mission-chip-grid";

      items.forEach((item, idx) => {
        const pickedPos = ms.selectedOrder.indexOf(idx);
        const isDone = pickedPos !== -1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mission-chip-btn" + (isDone ? " is-correct" : "");
        btn.setAttribute("aria-pressed", String(isDone));

        const em = document.createElement("span");
        em.className = "mission-chip-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = item.emoji || "📋";

        const tx = document.createElement("span");
        tx.className = "mission-chip-text";
        tx.textContent = item.text;

        const stepBadge = document.createElement("span");
        stepBadge.className = "order-step-badge";
        stepBadge.textContent = isDone ? `${pickedPos + 1}` : "?";

        btn.appendChild(em);
        btn.appendChild(tx);
        btn.appendChild(stepBadge);

        btn.addEventListener("click", () => {
          if (ms.solved || ms.selectedOrder.includes(idx)) return;
          const expectedOrder = ms.selectedOrder.length + 1;
          if (item.order === expectedOrder) {
            playClick();
            ms.selectedOrder.push(idx);
            ms.lastWrong = false;
            ms.solved = ms.selectedOrder.length >= total;

            btn.classList.remove("is-wrong", "is-shake");
            btn.classList.add("is-correct");
            btn.setAttribute("aria-pressed", "true");
            stepBadge.textContent = String(expectedOrder);

            renderOrderSlots();
            countBadge.textContent = `${ms.selectedOrder.length} / ${total}`;
            countBadge.classList.toggle("is-done", ms.solved);

            if (ms.solved) playBadgeFanfare();
            updateResultBox(
              false,
              `지금 누를 차례는 ${ms.selectedOrder.length + 1}번 단계예요. (${ms.selectedOrder.length} / ${total})`
            );
            notify(
              ms.solved
                ? "미션 완료! 약속 보러 가기를 눌러 주세요."
                : `${ms.selectedOrder.length} / ${total} 순서 완성`
            );
          } else {
            playTone(230, 0.14, 0, "square", 0.045);
            ms.lastWrong = true;
            triggerShake(btn);
            updateResultBox(true);
          }
        });

        chipGrid.appendChild(btn);
      });

      body.appendChild(chipGrid);
      card.appendChild(body);
      stage.appendChild(card);

      updateResultBox(
        !ms.solved && ms.lastWrong,
        `지금 누를 차례는 ${ms.selectedOrder.length + 1}번 단계예요. (${ms.selectedOrder.length} / ${total})`
      );
      stage.appendChild(resultBox);
      container.appendChild(stage);
      notify(
        ms.solved
          ? "미션 완료! 약속 보러 가기를 눌러 주세요."
          : `${ms.selectedOrder.length} / ${total} 순서 완성`
      );
      return;
    }
  }

  // (2-3a) 학습 단계용 상황 미션 화면
  function renderMissionContent(val) {
    const ms = state.missionAnswers[val.id];
    mountMissionPlayer(dom.stepContent, val, {
      stateObj: ms,
      mode: "step",
      onStateChange: (solved, helperText) => {
        dom.btnStepNext.disabled = !solved;
        if (helperText) dom.stepHelperText.textContent = helperText;
      },
      onGoPromises: () => {
        state.currentStepType = "promises";
        renderStepScreen();
      },
    });
  }

  // (2-4) 약속 체크 콘텐츠 (가치마다 3개)
  function renderPromisesContent(val) {
    const intro = document.createElement("p");
    intro.className = "promise-intro";
    intro.textContent = `${val.name} 약속 ${val.promises.length}가지를 읽고 모두 체크해 주세요.`;
    dom.stepContent.appendChild(intro);

    const list = document.createElement("div");
    list.className = "promise-list";

    const checks = state.promiseChecks[val.id];

    val.promises.forEach((rawPromise, idx) => {
      const { text: promiseText, source: promiseSource } =
        getPromiseParts(rawPromise);
      const isChecked = Boolean(checks[idx]);
      const item = document.createElement("button");
      item.type = "button";
      item.className = "promise-item" + (isChecked ? " checked" : "");
      item.setAttribute("role", "checkbox");
      item.setAttribute("aria-checked", String(isChecked));

      const box = document.createElement("span");
      box.className = "promise-checkbox";
      box.setAttribute("aria-hidden", "true");
      box.textContent = isChecked ? "✓" : "";

      const wrap = document.createElement("span");
      wrap.className = "promise-text-wrap";

      const txt = document.createElement("span");
      txt.className = "promise-text";
      txt.textContent = `${idx + 1}. ${promiseText}`;
      wrap.appendChild(txt);

      if (promiseSource) {
        const src = document.createElement("span");
        src.className = "promise-source";
        src.textContent = promiseSource;
        wrap.appendChild(src);
      }

      item.appendChild(box);
      item.appendChild(wrap);

      item.addEventListener("click", () => {
        checks[idx] = !checks[idx];
        playClick();
        item.classList.toggle("checked", checks[idx]);
        item.setAttribute("aria-checked", String(checks[idx]));
        box.textContent = checks[idx] ? "✓" : "";
        updatePromiseNextButton(val);
      });

      list.appendChild(item);
    });

    dom.stepContent.appendChild(list);
  }

  function updatePromiseNextButton(val) {
    const checks = state.promiseChecks[val.id];
    const checkedCount = checks.filter(Boolean).length;
    const total = checks.length;
    const allChecked = checkedCount === total;
    const alreadyEarned = state.earnedIds.has(val.id);

    dom.btnStepNext.disabled = !allChecked;
    dom.btnStepNext.textContent = alreadyEarned
      ? state.currentValueIndex === DATA.values.length - 1
        ? "다짐서 보기"
        : "다음 과목"
      : "배지 받기";

    dom.stepHelperText.textContent = allChecked
      ? `${checkedCount} / ${total} 확인 완료!`
      : `${checkedCount} / ${total} 확인됨 · 모두 체크하면 배지를 받아요`;
  }

  // ---------- 이전 / 다음 버튼 이동 ----------
  function handleStepPrev() {
    playClick();
    stopComicPlayback();
    const val = DATA.values[state.currentValueIndex];
    const steps = getStepsForValue(val);
    const stepIdx = steps.indexOf(state.currentStepType);

    if (stepIdx > 0) {
      state.currentStepType = steps[stepIdx - 1];
      renderStepScreen();
    } else if (state.currentValueIndex > 0) {
      state.currentValueIndex -= 1;
      const prevVal = DATA.values[state.currentValueIndex];
      const prevSteps = getStepsForValue(prevVal);
      state.currentStepType = prevSteps[prevSteps.length - 1];
      renderStepScreen();
    } else {
      renderStartScreen();
      showScreen("start");
    }
  }

  function handleStepNext() {
    // 만화 단계에서는 학생이 건너뛸 수 없도록 차단
    if (state.currentStepType === "comic") return;

    const val = DATA.values[state.currentValueIndex];
    const steps = getStepsForValue(val);
    const stepIdx = steps.indexOf(state.currentStepType);

    if (stepIdx < steps.length - 1) {
      playClick();
      state.currentStepType = steps[stepIdx + 1];
      renderStepScreen();
      return;
    }

    // 약속 단계 완료
    const checks = state.promiseChecks[val.id];
    if (!checks.every(Boolean)) return;

    const wasEarned = state.earnedIds.has(val.id);
    if (!wasEarned) {
      state.earnedIds.add(val.id);
      renderTaskbar();
      if (state.earnedIds.size === DATA.values.length) {
        playCompleteFanfare();
      } else {
        playBadgeFanfare();
      }
      openBadgePopup(val);
    } else {
      playClick();
      goAfterValue();
    }
  }

  function goAfterValue() {
    const allDone = state.earnedIds.size === DATA.values.length;
    if (state.currentValueIndex < DATA.values.length - 1) {
      openValue(state.currentValueIndex + 1);
    } else if (allDone) {
      showScreen("certificate");
    } else {
      const nextUnfinished = DATA.values.findIndex(
        (v) => !state.earnedIds.has(v.id)
      );
      openValue(nextUnfinished >= 0 ? nextUnfinished : 0);
    }
  }

  // ---------- 배지 획득 팝업 + 픽셀 폭죽 + 로딩바 ----------
  function spawnPixelConfetti() {
    dom.confettiLayer.innerHTML = "";
    const colors = [
      "#FFE45E",
      "#9BE4FF",
      "#FFB8DA",
      "#A6F0D1",
      "#CFC3FF",
      "#7464F2",
    ];
    for (let i = 0; i < 34; i += 1) {
      const piece = document.createElement("span");
      piece.className = "pixel-confetti";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      piece.style.animationDuration = `${1.15 + Math.random() * 0.75}s`;
      const size = 9 + Math.floor(Math.random() * 8);
      piece.style.width = `${size}px`;
      piece.style.height = `${size}px`;
      dom.confettiLayer.appendChild(piece);
    }
  }

  function spawnBadgeBurst(layer, accentColor) {
    const palette = [
      accentColor || "#FFE45E",
      "#FFE45E",
      "#FFFFFF",
      "#9BE4FF",
      "#FFB8DA",
      "#A6F0D1",
      "#CFC3FF",
    ];

    // 1. 바깥·안쪽 충격파 링 2개
    const outerRing = document.createElement("span");
    outerRing.className = "burst-ring";
    outerRing.style.setProperty("--burst-color", accentColor || "#FFE45E");
    layer.appendChild(outerRing);

    const innerRing = document.createElement("span");
    innerRing.className = "burst-ring is-inner";
    layer.appendChild(innerRing);

    // 2. 사방으로 뻗는 빛줄기 12개
    const rayCount = 12;
    for (let i = 0; i < rayCount; i += 1) {
      const ray = document.createElement("span");
      ray.className = "burst-ray";
      ray.style.setProperty("--ray-angle", `${(360 / rayCount) * i}deg`);
      ray.style.setProperty(
        "--burst-color",
        i % 2 === 0 ? accentColor || "#FFE45E" : "#FFE45E"
      );
      layer.appendChild(ray);
    }

    // 3. 방사형으로 터지는 픽셀 파편·반짝이 24개
    const particleCount = 24;
    for (let i = 0; i < particleCount; i += 1) {
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.22;
      const dist = 108 + Math.random() * 92;
      const bx = Math.round(Math.cos(angle) * dist);
      const by = Math.round(Math.sin(angle) * dist);
      const isStar = i % 3 === 0;

      const p = document.createElement("span");
      p.className = "burst-particle " + (isStar ? "is-star" : "is-square");
      if (isStar) {
        p.textContent = i % 6 === 0 ? "✦" : "✧";
        p.style.setProperty("--bp-size", `${17 + Math.floor(Math.random() * 8)}px`);
      } else {
        p.style.setProperty("--bp-size", `${8 + Math.floor(Math.random() * 7)}px`);
      }
      p.style.setProperty("--burst-color", palette[i % palette.length]);
      p.style.setProperty("--bx", `${bx}px`);
      p.style.setProperty("--by", `${by}px`);
      p.style.setProperty("--brot", `${Math.round((Math.random() - 0.5) * 360)}deg`);
      p.style.setProperty("--bp-delay", `${(Math.random() * 0.08).toFixed(2)}s`);
      p.style.setProperty("--bp-dur", `${(0.62 + Math.random() * 0.3).toFixed(2)}s`);
      layer.appendChild(p);
    }
  }

  function openBadgePopup(val) {
    dom.modalWindowTitle.textContent = DATA.badgePopup.windowTitle || "promise.exe";
    dom.modalHeading.textContent = DATA.badgePopup.heading || "★ 배지를 모았어요! ★";

    const accent = val.accentColor || val.titleColor;
    dom.modalBadgeShowcase.innerHTML = "";

    const stage = document.createElement("div");
    stage.className = "modal-badge-stage";

    const burstLayer = document.createElement("div");
    burstLayer.className = "badge-burst-layer";
    burstLayer.setAttribute("aria-hidden", "true");
    spawnBadgeBurst(burstLayer, accent);
    stage.appendChild(burstLayer);

    const tile = document.createElement("div");
    tile.className = "modal-badge-tile";
    tile.style.background = accent;
    tile.appendChild(createBadgeVisualContent(val, "modal-badge-circle"));

    const label = document.createElement("span");
    label.className = "modal-badge-label";
    label.textContent = val.name;
    tile.appendChild(label);
    stage.appendChild(tile);
    dom.modalBadgeShowcase.appendChild(stage);

    if (val.badge && val.badge.image && val.badge.isAiGenerated) {
      dom.modalBadgeShowcase.appendChild(createBadgeCredit());
    }

    const earnedNames = DATA.values
      .filter((v) => state.earnedIds.has(v.id))
      .map((v) => v.name)
      .join(" · ");
    dom.modalCollectedList.textContent = earnedNames;

    const total = DATA.values.length;
    const count = state.earnedIds.size;
    const percent = Math.round((count / total) * 100);
    const filledBlocks = Math.round((percent / 100) * 10);

    dom.modalLoadingLabel.textContent =
      DATA.badgePopup.loadingLabel || "다짐서 만드는 중";
    dom.modalLoadingPercent.textContent = `${percent}%`;

    dom.modalLoadingBar.innerHTML = "";
    for (let i = 0; i < 10; i += 1) {
      const block = document.createElement("span");
      block.className = "load-block" + (i < filledBlocks ? " filled" : "");
      dom.modalLoadingBar.appendChild(block);
    }

    dom.btnModalNext.textContent =
      count === total ? "다짐서 만들기" : "다음 과목";

    spawnPixelConfetti();
    dom.badgeModal.hidden = false;
    dom.btnModalNext.focus();
  }

  function closeBadgePopupAndAdvance() {
    playClick();
    dom.badgeModal.hidden = true;
    dom.confettiLayer.innerHTML = "";
    goAfterValue();
  }

  // ---------- 3. 다짐서 화면 렌더링 (예시보기 지원 · 진행 무영향) ----------
  let isCertPreview = false;
  let certPreviewBackup = null;

  function drawSampleSignature() {
    const rect = dom.signCanvas.getBoundingClientRect();
    const w = rect.width || dom.signCanvas.width;
    const h = rect.height || dom.signCanvas.height;
    if (!w || !h) return;

    signCtx.clearRect(0, 0, w, h);
    signCtx.save();
    signCtx.strokeStyle = "#1E1C70";
    signCtx.lineWidth = 3;
    signCtx.lineCap = "round";
    signCtx.lineJoin = "round";
    signCtx.globalAlpha = 0.72;

    // 예시용 손글씨 느낌의 곡선 서명 (실제 서명 상태는 변경하지 않음)
    const cx = w * 0.5;
    const cy = h * 0.56;
    signCtx.beginPath();
    signCtx.moveTo(cx - w * 0.24, cy + h * 0.08);
    signCtx.bezierCurveTo(
      cx - w * 0.19,
      cy - h * 0.34,
      cx - w * 0.09,
      cy - h * 0.24,
      cx - w * 0.08,
      cy + h * 0.06
    );
    signCtx.bezierCurveTo(
      cx - w * 0.07,
      cy + h * 0.24,
      cx - w * 0.01,
      cy - h * 0.2,
      cx + w * 0.05,
      cy - h * 0.04
    );
    signCtx.bezierCurveTo(
      cx + w * 0.1,
      cy + h * 0.1,
      cx + w * 0.17,
      cy - h * 0.18,
      cx + w * 0.25,
      cy - h * 0.08
    );
    signCtx.stroke();

    signCtx.beginPath();
    signCtx.moveTo(cx - w * 0.18, cy + h * 0.2);
    signCtx.quadraticCurveTo(cx + w * 0.04, cy + h * 0.12, cx + w * 0.24, cy + h * 0.16);
    signCtx.stroke();
    signCtx.restore();

    dom.signPlaceholder.classList.add("hidden");
  }

  function enterCertPreview() {
    if (!isCertPreview) {
      let canvasBackup = null;
      if (state.hasSignature && dom.signCanvas.width > 0 && dom.signCanvas.height > 0) {
        canvasBackup = document.createElement("canvas");
        canvasBackup.width = dom.signCanvas.width;
        canvasBackup.height = dom.signCanvas.height;
        canvasBackup.getContext("2d").drawImage(dom.signCanvas, 0, 0);
      }
      certPreviewBackup = {
        name: dom.certNameInput.value,
        hasSignature: state.hasSignature,
        canvasBackup,
      };
    }
    isCertPreview = true;
    showScreen("certificate");
  }

  function exitCertPreview() {
    if (!isCertPreview) return;
    isCertPreview = false;
    dom.screenCertificate.classList.remove("is-preview");
    dom.certNameInput.readOnly = false;
    dom.btnClearSign.disabled = false;
    dom.btnDownloadPng.disabled = false;

    if (certPreviewBackup) {
      dom.certNameInput.value = certPreviewBackup.name;
      state.hasSignature = certPreviewBackup.hasSignature;
      const rect = dom.signCanvas.getBoundingClientRect();
      signCtx.clearRect(
        0,
        0,
        rect.width || dom.signCanvas.width,
        rect.height || dom.signCanvas.height
      );
      if (certPreviewBackup.canvasBackup) {
        signCtx.drawImage(
          certPreviewBackup.canvasBackup,
          0,
          0,
          rect.width || dom.signCanvas.width,
          rect.height || dom.signCanvas.height
        );
        dom.signPlaceholder.classList.add("hidden");
      } else {
        dom.signPlaceholder.classList.remove("hidden");
      }
      certPreviewBackup = null;
    } else {
      dom.certNameInput.value = "";
      clearSignature();
    }
  }

  function renderCertificate(previewMode = false) {
    dom.screenCertificate.classList.toggle("is-preview", previewMode);
    dom.certWindowTitle.textContent = previewMode
      ? DATA.certificate.previewWindowTitle || "certificate.exe — 합격 다짐서 (예시)"
      : DATA.certificate.windowTitle || "certificate.exe — 합격 다짐서";
    dom.certSchoolName.textContent = DATA.schoolName;
    dom.certHeading.textContent = DATA.certificate.heading || `${DATA.ruleTitle} 합격 다짐서`;
    dom.certDate.textContent = getTodayText();
    dom.certStamp.textContent = DATA.certificate.stampText || "합격";
    dom.certPledgeText.textContent = DATA.certificate.pledgeText;
    dom.certNameLabel.textContent = DATA.certificate.nameLabel || "이름";
    dom.certNameInput.placeholder =
      DATA.certificate.namePlaceholder || "이름을 입력하세요";
    dom.certSignLabel.textContent = DATA.certificate.signLabel || "서명";

    dom.certNameInput.readOnly = previewMode;
    dom.btnClearSign.disabled = previewMode;
    dom.btnDownloadPng.disabled = previewMode;

    if (previewMode) {
      dom.certNameInput.value = DATA.certificate.previewSampleName || "예시 학생";
      dom.certFeedback.textContent =
        DATA.certificate.previewNotice ||
        "예시 화면입니다. 다섯 가치를 모두 마친 뒤 내 이름과 서명으로 다짐서를 만들 수 있어요.";
      dom.certFeedback.classList.remove("is-error");
    } else {
      dom.certFeedback.textContent = "";
      dom.certFeedback.classList.remove("is-error");
    }

    renderEmblemInto(dom.certEmblemSlot);

    // 5대 가치 약속 전체 (각 3개씩)
    dom.certPromisesGrid.innerHTML = "";
    DATA.values.forEach((val) => {
      const card = document.createElement("div");
      card.className = "cert-value-card";

      const head = document.createElement("div");
      head.className = "cert-value-head";
      head.style.background = val.titleColor;
      const headTitle = document.createElement("span");
      headTitle.textContent = `${val.order}. ${val.name}`;
      const headCheck = document.createElement("span");
      headCheck.textContent = previewMode || state.earnedIds.has(val.id) ? "★" : "";
      head.appendChild(headTitle);
      head.appendChild(headCheck);

      const ul = document.createElement("ul");
      ul.className = "cert-value-promises";
      val.promises.forEach((rawPromise, idx) => {
        const { text: promiseText } = getPromiseParts(rawPromise);
        const li = document.createElement("li");
        // 다짐서에는 출처 없이 약속 문장만 표시
        li.textContent = `✓ ${idx + 1}. ${promiseText}`;
        ul.appendChild(li);
      });

      card.appendChild(head);
      card.appendChild(ul);
      dom.certPromisesGrid.appendChild(card);
    });

    // 모은 배지 5개 (예시보기에서는 5개 모두 컬러로 미리 보여 줌)
    dom.certBadgesRow.innerHTML = "";
    DATA.values.forEach((val) => {
      const earned = previewMode || state.earnedIds.has(val.id);
      const mini = document.createElement("div");
      mini.className = "cert-badge-mini" + (earned ? "" : " locked");
      if (earned) {
        mini.style.background = val.titleColor;
      }

      mini.appendChild(createBadgeVisualContent(val, "cert-badge-mini-circle"));

      const nm = document.createElement("span");
      nm.textContent = val.name;
      mini.appendChild(nm);

      dom.certBadgesRow.appendChild(mini);
    });

    if (dom.certBadgesCredit) {
      const hasAiBadge = DATA.values.some(
        (v) => v.badge && v.badge.image && v.badge.isAiGenerated
      );
      dom.certBadgesCredit.textContent = hasAiBadge
        ? DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작"
        : "";
    }
  }

  // ---------- 서명 캔버스 (마우스 · 터치 · 애플펜슬 지원) ----------
  const signCtx = dom.signCanvas.getContext("2d");
  let isDrawing = false;
  let lastPoint = null;

  function resizeSignatureCanvas(preserve = true) {
    const rect = dom.signCanvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    let backup = null;
    if (preserve && state.hasSignature) {
      backup = document.createElement("canvas");
      backup.width = dom.signCanvas.width;
      backup.height = dom.signCanvas.height;
      backup.getContext("2d").drawImage(dom.signCanvas, 0, 0);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.signCanvas.width = Math.round(rect.width * dpr);
    dom.signCanvas.height = Math.round(rect.height * dpr);
    signCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    signCtx.lineCap = "round";
    signCtx.lineJoin = "round";
    signCtx.strokeStyle = "#1E1C70";
    signCtx.lineWidth = 3.2;

    if (backup) {
      signCtx.drawImage(backup, 0, 0, rect.width, rect.height);
    }
  }

  function getCanvasPoint(evt) {
    const rect = dom.signCanvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top,
    };
  }

  function setupSignatureEvents() {
    const canvas = dom.signCanvas;

    canvas.addEventListener("pointerdown", (e) => {
      if (isCertPreview) return;
      e.preventDefault();
      if (canvas.width === 0) resizeSignatureCanvas(false);
      canvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      lastPoint = getCanvasPoint(e);
      state.hasSignature = true;
      dom.signPlaceholder.classList.add("hidden");

      signCtx.beginPath();
      signCtx.arc(lastPoint.x, lastPoint.y, 1.6, 0, Math.PI * 2);
      signCtx.fillStyle = "#1E1C70";
      signCtx.fill();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing) return;
      e.preventDefault();
      const pt = getCanvasPoint(e);
      signCtx.beginPath();
      signCtx.moveTo(lastPoint.x, lastPoint.y);
      signCtx.lineTo(pt.x, pt.y);
      signCtx.stroke();
      lastPoint = pt;
    });

    const endStroke = () => {
      isDrawing = false;
      lastPoint = null;
    };

    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);
    canvas.addEventListener("pointerleave", endStroke);

    dom.btnClearSign.addEventListener("click", () => {
      if (isCertPreview) return;
      playClick();
      clearSignature();
    });

    window.addEventListener("resize", () => {
      if (state.currentScreen === "certificate") {
        if (isCertPreview) {
          resizeSignatureCanvas(false);
          drawSampleSignature();
        } else {
          resizeSignatureCanvas(true);
        }
      }
    });
  }

  function clearSignature() {
    const rect = dom.signCanvas.getBoundingClientRect();
    signCtx.clearRect(0, 0, rect.width || dom.signCanvas.width, rect.height || dom.signCanvas.height);
    state.hasSignature = false;
    dom.signPlaceholder.classList.remove("hidden");
  }

  // ---------- 가로형 16:10 (1600x1000) PNG 다짐서 내려받기 ----------
  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text).split(" ");
    let line = "";
    let lines = [];
    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const testLine = line ? line + " " + word : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = testLine;
      }
      // 단일 어절이 칸보다 길 경우 글자 단위로 줄바꿈
      while (ctx.measureText(line).width > maxWidth && line.length > 1) {
        let cut = line.length - 1;
        while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxWidth) {
          cut -= 1;
        }
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "…";
    }
    lines.forEach((l, idx) => {
      ctx.fillText(l, x, y + idx * lineHeight);
    });
    return lines.length;
  }

  async function downloadCertificatePng() {
    const studentName = dom.certNameInput.value.trim();
    if (!studentName) {
      dom.certFeedback.textContent = "이름을 입력한 뒤 PNG로 내려받아 주세요.";
      dom.certFeedback.classList.add("is-error");
      dom.certNameInput.focus();
      return;
    }
    if (!state.hasSignature) {
      dom.certFeedback.textContent = "서명 칸에 손글씨로 서명해 주세요.";
      dom.certFeedback.classList.add("is-error");
      return;
    }

    dom.certFeedback.textContent = "다짐서 이미지를 만들고 있어요…";
    dom.certFeedback.classList.remove("is-error");

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {}
    }

    const W = 1600;
    const H = 1000;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const BLUE = "#1E1C70";
    const YELLOW = "#FFE45E";
    const FONT_PIXEL = '"DungGeunMo", "Apple SD Gothic Neo", "Malgun Gothic", monospace';
    const FONT_BODY = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    // 1. 파스텔 핑크 격자 배경
    ctx.fillStyle = "#FFD9EC";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.78)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 배경 반짝이
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `36px ${FONT_BODY}`;
    ctx.fillText("✦", 28, 70);
    ctx.fillText("✧", W - 64, 96);
    ctx.fillText("✧", 28, H - 36);
    ctx.fillText("✦", W - 64, H - 40);

    // 2. OS 자격증 창 그림자 + 본체
    const wx = 72;
    const wy = 56;
    const ww = W - 144;
    const wh = H - 112;

    ctx.fillStyle = BLUE;
    ctx.fillRect(wx + 12, wy + 12, ww, wh);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, wy, ww, wh);

    // 창 제목줄 (개나리 노랑)
    const barH = 62;
    ctx.fillStyle = "#FFF08A";
    ctx.fillRect(wx, wy, ww, barH);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(wx, wy + barH);
    ctx.lineTo(wx + ww, wy + barH);
    ctx.stroke();

    ctx.fillStyle = BLUE;
    ctx.font = `bold 26px ${FONT_PIXEL}`;
    ctx.textBaseline = "middle";
    ctx.fillText(
      DATA.certificate.windowTitle || "certificate.exe — 합격 다짐서",
      wx + 28,
      wy + barH / 2 + 1
    );

    // 제목줄 장식 아이콘
    ["_", "□", "×"].forEach((sym, i) => {
      const bx = wx + ww - 134 + i * 38;
      const by = wy + 15;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx, by, 30, 30);
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, 30, 30);
      ctx.font = `bold 18px ${FONT_PIXEL}`;
      ctx.textAlign = "center";
      ctx.fillText(sym, bx + 15, by + 16);
    });
    ctx.textAlign = "left";

    // 3. 머리말 (교표 · 학교명 · 제목 · 날짜 · 합격 도장)
    const contentX = wx + 44;
    const contentW = ww - 88;
    const headerY = wy + barH + 28;

    const embCx = contentX + 48;
    const embCy = headerY + 48;
    const embImg = await loadImageSafe(DATA.emblem && DATA.emblem.image);
    ctx.save();
    ctx.beginPath();
    ctx.arc(embCx, embCy, 48, 0, Math.PI * 2);
    ctx.fillStyle = embImg ? "#FFFFFF" : "#E2E5EC";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = embImg ? BLUE : "#8D93A5";
    if (!embImg) ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.restore();

    if (embImg) {
      try {
        ctx.save();
        ctx.beginPath();
        ctx.arc(embCx, embCy, 46, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(embImg, embCx - 46, embCy - 46, 92, 92);
        ctx.restore();
      } catch (_) {}
    } else {
      ctx.fillStyle = "#555B6B";
      ctx.font = `bold 24px ${FONT_PIXEL}`;
      ctx.textAlign = "center";
      ctx.fillText(
        (DATA.emblem && DATA.emblem.placeholderLabel) || "교표",
        embCx,
        embCy + 1
      );
      ctx.textAlign = "left";
    }

    ctx.fillStyle = "#2E2CA0";
    ctx.font = `900 24px ${FONT_BODY}`;
    ctx.fillText(DATA.schoolName, contentX + 120, headerY + 26);

    ctx.fillStyle = BLUE;
    ctx.font = `bold 44px ${FONT_PIXEL}`;
    ctx.fillText(
      DATA.certificate.heading || `${DATA.ruleTitle} 합격 다짐서`,
      contentX + 120,
      headerY + 72
    );

    // 날짜 & 합격 도장
    const dateStr = getTodayText();
    ctx.textAlign = "right";
    ctx.font = `bold 26px ${FONT_PIXEL}`;
    ctx.fillStyle = BLUE;
    ctx.fillText(dateStr, contentX + contentW - 122, headerY + 54);
    ctx.textAlign = "left";

    // 도장
    const stX = contentX + contentW - 52;
    const stY = headerY + 48;
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(-0.16);
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = BLUE;
    ctx.stroke();
    ctx.fillStyle = BLUE;
    ctx.font = `bold 26px ${FONT_PIXEL}`;
    ctx.textAlign = "center";
    ctx.fillText(DATA.certificate.stampText || "합격", 0, 2);
    ctx.restore();
    ctx.textAlign = "left";

    // 구분선
    const divY = headerY + 114;
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(contentX, divY);
    ctx.lineTo(contentX + contentW, divY);
    ctx.stroke();

    // 4. 본문 2열 (약속 15개 문장 전체가 출처 없이 또렷이 들어가도록 왼쪽 폭 확대)
    const bodyTop = divY + 24;
    const bodyH = wy + wh - bodyTop - 36;
    const leftW = Math.round(contentW * 0.6);
    const gap = 28;
    const rightX = contentX + leftW + gap;
    const rightW = contentW - leftW - gap;

    // 왼쪽: 5대 핵심 가치 약속 카드 (2×2 + 하단 1개 와이드)
    const cardGap = 12;
    const cardW = (leftW - cardGap) / 2;
    const cardH = (bodyH - cardGap * 2) / 3;

    DATA.values.forEach((val, idx) => {
      const isLast = idx === 4;
      const cx = isLast ? contentX : contentX + (idx % 2) * (cardW + cardGap);
      const cy = isLast
        ? bodyTop + 2 * (cardH + cardGap)
        : bodyTop + Math.floor(idx / 2) * (cardH + cardGap);
      const cw = isLast ? leftW : cardW;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(cx, cy, cw, cardH);
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(cx, cy, cw, cardH);

      // 카드 헤더
      const chH = 38;
      ctx.fillStyle = val.accentColor || val.titleColor;
      ctx.fillRect(cx, cy, cw, chH);
      ctx.beginPath();
      ctx.moveTo(cx, cy + chH);
      ctx.lineTo(cx + cw, cy + chH);
      ctx.stroke();

      ctx.fillStyle = BLUE;
      ctx.font = `bold 21px ${FONT_PIXEL}`;
      ctx.fillText(`${val.order}. ${val.name}`, cx + 14, cy + chH / 2 + 1);
      if (state.earnedIds.has(val.id)) {
        ctx.textAlign = "right";
        ctx.fillText("★", cx + cw - 14, cy + chH / 2 + 1);
        ctx.textAlign = "left";
      }

      // 약속 3개 (다짐서에는 출처 없이 문장만 전체 표시)
      ctx.fillStyle = BLUE;
      ctx.font = `700 15.5px ${FONT_BODY}`;
      if (isLast) {
        const colW = (cw - 44) / 3;
        val.promises.forEach((rawPromise, pIdx) => {
          const { text: promiseText } = getPromiseParts(rawPromise);
          drawWrappedText(
            ctx,
            `✓ ${pIdx + 1}. ${promiseText}`,
            cx + 14 + pIdx * (colW + 8),
            cy + chH + 30,
            colW - 4,
            23,
            5
          );
        });
      } else {
        let curY = cy + chH + 25;
        val.promises.forEach((rawPromise, pIdx) => {
          const { text: promiseText } = getPromiseParts(rawPromise);
          const used = drawWrappedText(
            ctx,
            `✓ ${pIdx + 1}. ${promiseText}`,
            cx + 12,
            curY,
            cw - 24,
            20,
            3
          );
          curY += used * 20 + 8;
        });
      }
    });

    // 오른쪽 1: 다짐 문구
    const pledgeH = 104;
    ctx.fillStyle = "#FFF9CC";
    ctx.fillRect(rightX, bodyTop, rightW, pledgeH);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 4;
    ctx.strokeRect(rightX, bodyTop, rightW, pledgeH);

    ctx.fillStyle = BLUE;
    ctx.font = `700 20px ${FONT_BODY}`;
    drawWrappedText(
      ctx,
      DATA.certificate.pledgeText,
      rightX + 18,
      bodyTop + 34,
      rightW - 36,
      30,
      3
    );

    // 오른쪽 2: 배지 5개 (흰 칼선 투명 PNG 그대로 표시)
    const badgesY = bodyTop + pledgeH + 18;
    const badgeGap = 8;
    const bW = (rightW - badgeGap * 4) / 5;
    const bH = 116;

    for (let i = 0; i < DATA.values.length; i += 1) {
      const val = DATA.values[i];
      const earned = state.earnedIds.has(val.id);
      const bx = rightX + i * (bW + badgeGap);

      ctx.fillStyle = earned ? val.titleColor : "#E2E5EC";
      ctx.fillRect(bx, badgesY, bW, bH);
      ctx.strokeStyle = earned ? BLUE : "#8D93A5";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, badgesY, bW, bH);

      const bImg = await loadImageSafe(val.badge && val.badge.image);
      const bcx = bx + bW / 2;

      if (bImg) {
        try {
          ctx.save();
          if (!earned) ctx.filter = "grayscale(100%)";
          ctx.imageSmoothingEnabled = false;
          const imgSize = Math.min(bW - 14, 72);
          ctx.drawImage(
            bImg,
            bcx - imgSize / 2,
            badgesY + 10,
            imgSize,
            imgSize
          );
          ctx.restore();
        } catch (_) {}
      } else {
        ctx.fillStyle = earned ? BLUE : "#555B6B";
        ctx.font = `bold 19px ${FONT_PIXEL}`;
        ctx.textAlign = "center";
        ctx.fillText(earned ? "★" : String(val.order), bcx, badgesY + 46);
      }

      ctx.fillStyle = earned ? BLUE : "#555B6B";
      ctx.font = `bold 16px ${FONT_PIXEL}`;
      ctx.textAlign = "center";
      ctx.fillText(val.name, bcx, badgesY + bH - 18);
      ctx.textAlign = "left";
    }

    // 배지 줄 바로 아래 AI 제작 표시
    ctx.fillStyle = "#7B8090";
    ctx.font = `500 13px ${FONT_BODY}`;
    ctx.textAlign = "right";
    ctx.fillText(
      DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작",
      rightX + rightW,
      badgesY + bH + 17
    );
    ctx.textAlign = "left";

    // 오른쪽 3: 이름
    const nameY = badgesY + bH + 34;
    ctx.fillStyle = BLUE;
    ctx.font = `bold 23px ${FONT_PIXEL}`;
    ctx.fillText(DATA.certificate.nameLabel || "이름", rightX, nameY + 26);

    ctx.fillStyle = "#F9FAFF";
    ctx.fillRect(rightX + 82, nameY, rightW - 82, 52);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(rightX + 82, nameY, rightW - 82, 52);

    ctx.fillStyle = BLUE;
    ctx.font = `900 25px ${FONT_BODY}`;
    ctx.fillText(studentName, rightX + 102, nameY + 27);

    // 오른쪽 4: 서명
    const signLabelY = nameY + 80;
    ctx.fillStyle = BLUE;
    ctx.font = `bold 24px ${FONT_PIXEL}`;
    ctx.fillText("서명", rightX, signLabelY + 14);

    const signBoxY = signLabelY + 34;
    const signBoxH = bodyTop + bodyH - signBoxY - 38;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(rightX, signBoxY, rightW, signBoxH);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(rightX, signBoxY, rightW, signBoxH);

    // 실제 손글씨 서명 복사
    if (dom.signCanvas.width > 0 && dom.signCanvas.height > 0) {
      const sRatio = dom.signCanvas.width / dom.signCanvas.height;
      let drawW = rightW - 24;
      let drawH = drawW / sRatio;
      if (drawH > signBoxH - 16) {
        drawH = signBoxH - 16;
        drawW = drawH * sRatio;
      }
      const dx = rightX + (rightW - drawW) / 2;
      const dy = signBoxY + (signBoxH - drawH) / 2;
      ctx.drawImage(dom.signCanvas, dx, dy, drawW, drawH);
    }

    // 하단 가이드라인 출처 한 줄
    ctx.fillStyle = "#7B8090";
    ctx.font = `500 15px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.fillText(DATA.guidelineNotice, W / 2, wy + wh - 18);

    // PNG 다운로드 실행
    const fileName =
      DATA.certificate.downloadFileName ||
      `${DATA.schoolName}_${DATA.ruleTitle}_다짐서.png`;

    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          fallbackDownloadDataUrl(canvas, fileName);
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        playBadgeFanfare();
        spawnCertificateConfetti();
        dom.certFeedback.textContent = "PNG 다짐서를 내려받았습니다!";
        dom.certFeedback.classList.remove("is-error");
      }, "image/png");
    } catch (_) {
      fallbackDownloadDataUrl(canvas, fileName);
    }
  }

  let certConfettiTimer = null;

  function clearCertificateConfetti() {
    if (certConfettiTimer) {
      clearTimeout(certConfettiTimer);
      certConfettiTimer = null;
    }
    if (dom.certConfettiLayer) {
      dom.certConfettiLayer.innerHTML = "";
    }
  }

  function spawnCertificateConfetti() {
    const layer = dom.certConfettiLayer;
    if (!layer) return;
    clearCertificateConfetti();

    const colors = [
      "#FFE45E",
      "#4BC9FF",
      "#FFD83D",
      "#FF78B9",
      "#42D9A2",
      "#9F82FF",
      "#FFFFFF",
    ];
    const total = 72;
    for (let i = 0; i < total; i += 1) {
      const piece = document.createElement("span");
      const kindRoll = i % 5;
      if (kindRoll === 0) {
        piece.className = "cert-confetti-piece is-star";
        piece.textContent = i % 10 === 0 ? "✦" : "✧";
        piece.style.setProperty("--cf-w", `${15 + Math.floor(Math.random() * 9)}px`);
      } else if (kindRoll === 1 || kindRoll === 2) {
        piece.className = "cert-confetti-piece is-ribbon";
        piece.style.setProperty("--cf-w", `${8 + Math.floor(Math.random() * 4)}px`);
        piece.style.setProperty("--cf-h", `${15 + Math.floor(Math.random() * 8)}px`);
      } else {
        piece.className = "cert-confetti-piece is-square";
        piece.style.setProperty("--cf-w", `${9 + Math.floor(Math.random() * 6)}px`);
      }

      piece.style.left = `${(Math.random() * 98).toFixed(2)}%`;
      piece.style.setProperty("--cf-color", colors[i % colors.length]);
      piece.style.setProperty("--cf-drift", `${Math.round((Math.random() - 0.5) * 180)}px`);
      piece.style.setProperty("--cf-rot", `${Math.round(420 + Math.random() * 420) * (Math.random() > 0.5 ? 1 : -1)}deg`);
      piece.style.setProperty("--cf-delay", `${(Math.random() * 0.95).toFixed(2)}s`);
      piece.style.setProperty("--cf-dur", `${(2.35 + Math.random() * 1.15).toFixed(2)}s`);
      layer.appendChild(piece);
    }

    certConfettiTimer = setTimeout(() => {
      if (dom.certConfettiLayer) {
        dom.certConfettiLayer.innerHTML = "";
      }
      certConfettiTimer = null;
    }, 4600);
  }

  function fallbackDownloadDataUrl(canvas, fileName) {
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      playBadgeFanfare();
      spawnCertificateConfetti();
      dom.certFeedback.textContent = "PNG 다짐서를 내려받았습니다!";
      dom.certFeedback.classList.remove("is-error");
    } catch (_) {
      dom.certFeedback.textContent =
        "이미지 저장 중 문제가 생겼어요. 다시 시도해 주세요.";
      dom.certFeedback.classList.add("is-error");
    }
  }

  // ---------- 4. 인쇄용 스티커 2종 (화면 미리보기 · A4 인쇄 · PNG 저장 동일 출력) ----------
  let stickerRenderPromise = null;
  let stickersReady = false;

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawDieCutBadge(ctx, img, dx, dy, size, shadowAlpha = 0.42) {
    ctx.save();
    ctx.shadowColor = `rgba(30, 28, 112, ${shadowAlpha})`;
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, dx, dy, size, size);
    ctx.restore();
  }

  function drawStickerNameplateCanvas(canvas, embImg, badgeImgs) {
    const W = 1800;
    const H = 640;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const BLUE = "#1E1C70";
    const BLUE_SOFT = "#2E2CA0";
    const YELLOW = "#FFE45E";
    const CELL_BG = "#E6EAF3";
    const FONT_PIXEL = '"DungGeunMo", "Apple SD Gothic Neo", "Malgun Gothic", monospace';
    const FONT_BODY = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    // 흰 배경 & 레트로 테두리
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = YELLOW;
    ctx.fillRect(10, 10, W - 20, 14);

    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, W - 20, H - 20);

    // ----- 위 줄: 교표 · 학교명 · 약속 이름 · 손으로 쓸 빈칸 -----
    const topCy = 128;

    // 교표 원형
    const embCx = 116;
    const embR = 62;
    ctx.save();
    ctx.beginPath();
    ctx.arc(embCx, topCy, embR, 0, Math.PI * 2);
    ctx.fillStyle = embImg ? "#FFFFFF" : "#E2E5EC";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = BLUE;
    ctx.stroke();
    ctx.restore();

    if (embImg) {
      try {
        ctx.save();
        ctx.beginPath();
        ctx.arc(embCx, topCy, embR - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(
          embImg,
          embCx - (embR - 2),
          topCy - (embR - 2),
          (embR - 2) * 2,
          (embR - 2) * 2
        );
        ctx.restore();
      } catch (_) {}
    } else {
      ctx.fillStyle = "#555B6B";
      ctx.font = `bold 28px ${FONT_PIXEL}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("교표", embCx, topCy);
      ctx.textAlign = "left";
    }

    // 학교명 + 약속 이름
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = BLUE_SOFT;
    ctx.font = `900 30px ${FONT_BODY}`;
    ctx.fillText(DATA.schoolName, 200, topCy - 26);

    ctx.fillStyle = BLUE;
    ctx.font = `bold 52px ${FONT_PIXEL}`;
    ctx.fillText(DATA.ruleTitle, 200, topCy + 24);

    // 손으로 쓸 빈칸 박스 (__학년 __반 __번 이름______)
    const boxX = 650;
    const boxY = 66;
    const boxW = 1102;
    const boxH = 124;

    ctx.fillStyle = "#F9FAFF";
    drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 4;
    ctx.stroke();

    const parts = [
      { kind: "line", w: 92 },
      { kind: "text", text: "학년", gapAfter: 26 },
      { kind: "line", w: 92 },
      { kind: "text", text: "반", gapAfter: 26 },
      { kind: "line", w: 92 },
      { kind: "text", text: "번", gapAfter: 44 },
      { kind: "text", text: "이름", gapAfter: 16 },
      { kind: "line", w: 344 },
    ];

    ctx.font = `700 42px ${FONT_BODY}`;
    let totalW = 0;
    parts.forEach((p) => {
      if (p.kind === "line") {
        totalW += p.w;
      } else {
        p.tw = ctx.measureText(p.text).width;
        totalW += p.tw + (p.gapAfter || 0);
      }
    });

    let curX = boxX + (boxW - totalW) / 2;
    const textY = boxY + boxH / 2 + 2;
    const lineY = boxY + boxH / 2 + 26;

    ctx.fillStyle = BLUE;
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 4.5;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    parts.forEach((p) => {
      if (p.kind === "line") {
        ctx.beginPath();
        ctx.moveTo(curX + 4, lineY);
        ctx.lineTo(curX + p.w - 4, lineY);
        ctx.stroke();
        curX += p.w;
      } else {
        ctx.fillText(p.text, curX, textY);
        curX += p.tw + (p.gapAfter || 0);
      }
    });

    // 점선 구분선
    ctx.save();
    ctx.strokeStyle = "#AEB7CE";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(46, 224);
    ctx.lineTo(W - 46, 224);
    ctx.stroke();
    ctx.restore();

    // ----- 아래 줄: 배지 5개 나란히 + 가치 이름 -----
    const rowX = 46;
    const rowY = 248;
    const rowW = W - 92;
    const cardGap = 22;
    const cardW = (rowW - cardGap * (DATA.values.length - 1)) / DATA.values.length;
    const cardH = 322;

    DATA.values.forEach((val, idx) => {
      const cx = rowX + idx * (cardW + cardGap);
      const cy = rowY;
      const accent = val.accentColor || val.titleColor;

      // 흰 칼선이 선명히 보이는 연한 매트 배경 카드
      ctx.save();
      drawRoundedRectPath(ctx, cx, cy, cardW, cardH, 16);
      ctx.fillStyle = CELL_BG;
      ctx.fill();
      ctx.clip();

      // 상단 가치별 키컬러 띠
      ctx.fillStyle = accent;
      ctx.fillRect(cx, cy, cardW, 14);
      ctx.restore();

      drawRoundedRectPath(ctx, cx, cy, cardW, cardH, 16);
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // 배지 이미지 (흰 칼선 유지 + 선명한 픽셀)
      const bImg = badgeImgs[idx];
      const badgeSize = 208;
      const bx = cx + (cardW - badgeSize) / 2;
      const by = cy + 32;

      if (bImg) {
        drawDieCutBadge(ctx, bImg, bx, by, badgeSize, 0.42);
      } else {
        ctx.fillStyle = "#555B6B";
        ctx.font = `bold 36px ${FONT_PIXEL}`;
        ctx.textAlign = "center";
        ctx.fillText(String(val.order), cx + cardW / 2, by + badgeSize / 2);
      }

      // 가치 이름
      ctx.fillStyle = BLUE;
      ctx.font = `bold 38px ${FONT_PIXEL}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(val.name, cx + cardW / 2, cy + cardH - 40);
    });

    // 하단 AI 제작 표시 (작은 회색 글씨)
    ctx.fillStyle = "#7B8090";
    ctx.font = `500 18px ${FONT_BODY}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(
      DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작",
      W - 48,
      H - 36
    );
    ctx.textAlign = "left";
  }

  function drawStickerSheetCanvas(canvas, embImg, badgeImgs) {
    const W = 1654;
    const H = 2339;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const BLUE = "#1E1C70";
    const CELL_BG = "#E6EAF3";
    const CUT_LINE = "#9AA4BA";
    const FONT_PIXEL = '"DungGeunMo", "Apple SD Gothic Neo", "Malgun Gothic", monospace';
    const FONT_BODY = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    const stickerCfg = DATA.stickers || {};

    // 흰 A4 용지 배경
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // 상단 작은 제목줄
    const marginX = 78;
    const headCy = 96;

    if (embImg) {
      try {
        ctx.save();
        ctx.beginPath();
        ctx.arc(marginX + 26, headCy, 26, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = BLUE;
        ctx.stroke();
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(embImg, marginX + 2, headCy - 24, 48, 48);
        ctx.restore();
      } catch (_) {}
    }

    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = BLUE;
    ctx.font = `900 32px ${FONT_BODY}`;
    ctx.fillText(
      `${DATA.schoolName} · ${DATA.ruleTitle}`,
      marginX + (embImg ? 68 : 0),
      headCy + 1
    );

    ctx.textAlign = "right";
    ctx.fillStyle = "#555B6B";
    ctx.font = `bold 28px ${FONT_PIXEL}`;
    ctx.fillText(
      `${stickerCfg.sheetHeaderLabel || "실천 점검용 스티커"} (5종 × 6줄)`,
      W - marginX,
      headCy + 1
    );

    // 머리말 구분선
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(marginX, 142);
    ctx.lineTo(W - marginX, 142);
    ctx.stroke();

    // 5열 × 6행 = 30개 반복 스티커 배치
    const cols = DATA.values.length;
    const rows = 6;
    const gridTop = 172;
    const gridBottom = 2236;
    const gridW = W - marginX * 2;
    const gridH = gridBottom - gridTop;
    const colGap = 24;
    const rowGap = 26;
    const cellW = (gridW - colGap * (cols - 1)) / cols;
    const cellH = (gridH - rowGap * (rows - 1)) / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const val = DATA.values[c];
        const bImg = badgeImgs[c];
        const x = marginX + c * (cellW + colGap);
        const y = gridTop + r * (cellH + rowGap);

        // 흰 칼선이 또렷이 보이도록 연한 회청색 매트 배경 + 점선 오림선
        ctx.save();
        drawRoundedRectPath(ctx, x, y, cellW, cellH, 22);
        ctx.fillStyle = CELL_BG;
        ctx.fill();
        ctx.clip();

        ctx.fillStyle = val.accentColor || val.titleColor;
        ctx.fillRect(x, y, cellW, 10);
        ctx.restore();

        ctx.save();
        drawRoundedRectPath(ctx, x, y, cellW, cellH, 22);
        ctx.strokeStyle = CUT_LINE;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([9, 7]);
        ctx.stroke();
        ctx.restore();

        // 배지 이미지 (흰 칼선 유지 + 선명한 픽셀)
        const badgeSize = 228;
        const bx = x + (cellW - badgeSize) / 2;
        const by = y + 26;

        if (bImg) {
          drawDieCutBadge(ctx, bImg, bx, by, badgeSize, 0.44);
        } else {
          ctx.fillStyle = "#555B6B";
          ctx.font = `bold 36px ${FONT_PIXEL}`;
          ctx.textAlign = "center";
          ctx.fillText(String(val.order), x + cellW / 2, by + badgeSize / 2);
        }

        // 가치 이름
        ctx.fillStyle = BLUE;
        ctx.font = `bold 27px ${FONT_PIXEL}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(val.name, x + cellW / 2, y + cellH - 34);
      }
    }

    // 시트 맨 아래 작은 회색 글씨로 AI 제작 표시
    ctx.fillStyle = "#7B8090";
    ctx.font = `500 22px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      DATA.badgeCreditText || "배지 그림: 생성형 AI로 제작",
      W / 2,
      H - 50
    );
    ctx.textAlign = "left";
  }

  function syncPrintImages() {
    try {
      if (dom.printImgNameplate && dom.canvasNameplate) {
        dom.printImgNameplate.src = dom.canvasNameplate.toDataURL("image/png");
      }
      if (dom.printImgSheet && dom.canvasSheet) {
        dom.printImgSheet.src = dom.canvasSheet.toDataURL("image/png");
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async function renderStickersScreen() {
    const cfg = DATA.stickers || {};
    if (dom.stickersWindowTitle) {
      dom.stickersWindowTitle.textContent =
        cfg.windowTitle || "stickers.exe — 인쇄용 스티커";
    }
    if (dom.stickerNameplateTitle) {
      dom.stickerNameplateTitle.textContent =
        cfg.nameplateTitle || "1. 디벗 부착용 이름표";
    }
    if (dom.stickerNameplateSubtitle) {
      dom.stickerNameplateSubtitle.textContent =
        cfg.nameplateSubtitle || "디벗 뒷면 부착용 · 가로 180 × 세로 64 mm";
    }
    if (dom.stickerSheetTitle) {
      dom.stickerSheetTitle.textContent =
        cfg.sheetTitle || "2. 실천 점검용 스티커 (A4)";
    }
    if (dom.stickerSheetSubtitle) {
      dom.stickerSheetSubtitle.textContent =
        cfg.sheetSubtitle || "A4 한 장 · 배지 5종 × 6줄 (총 30개)";
    }
    if (dom.btnStickerPrint) {
      dom.btnStickerPrint.textContent = cfg.printButtonText || "인쇄";
    }
    if (dom.btnStickerDownload) {
      dom.btnStickerDownload.textContent = cfg.downloadButtonText || "PNG로 저장";
    }
    if (dom.stickerFeedback) {
      dom.stickerFeedback.textContent = "";
      dom.stickerFeedback.classList.remove("is-error");
    }

    if (stickerRenderPromise) {
      await stickerRenderPromise;
      return;
    }

    stickerRenderPromise = (async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch (_) {}
      }

      const [embImg, badgeImgs] = await Promise.all([
        loadImageSafe(DATA.emblem && DATA.emblem.image),
        Promise.all(
          DATA.values.map((val) => loadImageSafe(val.badge && val.badge.image))
        ),
      ]);

      if (dom.canvasNameplate) {
        drawStickerNameplateCanvas(dom.canvasNameplate, embImg, badgeImgs);
      }
      if (dom.canvasSheet) {
        drawStickerSheetCanvas(dom.canvasSheet, embImg, badgeImgs);
      }
      syncPrintImages();
      stickersReady = true;
    })();

    try {
      await stickerRenderPromise;
    } finally {
      stickerRenderPromise = null;
    }
  }

  function triggerCanvasPngDownload(canvas, fileName) {
    return new Promise((resolve) => {
      const saveWithDataUrl = () => {
        try {
          const url = canvas.toDataURL("image/png");
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          resolve(true);
        } catch (_) {
          resolve(false);
        }
      };

      try {
        canvas.toBlob((blob) => {
          if (!blob) {
            saveWithDataUrl();
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          resolve(true);
        }, "image/png");
      } catch (_) {
        saveWithDataUrl();
      }
    });
  }

  async function handlePrintStickers() {
    playClick();
    if (!stickersReady) {
      await renderStickersScreen();
    }
    const synced = syncPrintImages();
    if (!synced) {
      if (dom.stickerFeedback) {
        dom.stickerFeedback.textContent =
          "인쇄 이미지를 준비하지 못했어요. 웹 주소(GitHub Pages 등)에서 열어 주세요.";
        dom.stickerFeedback.classList.add("is-error");
      }
      return;
    }
    if (dom.stickerFeedback) {
      dom.stickerFeedback.textContent =
        "A4 인쇄 창을 열었어요. 여백 '없음' 또는 '기본값', 배율 100%로 인쇄해 주세요.";
      dom.stickerFeedback.classList.remove("is-error");
    }
    window.print();
  }

  async function handleDownloadStickersPng() {
    playClick();
    if (dom.stickerFeedback) {
      dom.stickerFeedback.textContent = "스티커 PNG 2종을 만들고 있어요…";
      dom.stickerFeedback.classList.remove("is-error");
    }
    if (!stickersReady) {
      await renderStickersScreen();
    }

    const cfg = DATA.stickers || {};
    const name1 =
      cfg.nameplateFileName || `${DATA.schoolName}_디벗_부착용_이름표.png`;
    const name2 =
      cfg.sheetFileName || `${DATA.schoolName}_실천점검용_스티커_A4.png`;

    const ok1 = dom.canvasNameplate
      ? await triggerCanvasPngDownload(dom.canvasNameplate, name1)
      : false;

    await new Promise((resolve) => setTimeout(resolve, 300));

    const ok2 = dom.canvasSheet
      ? await triggerCanvasPngDownload(dom.canvasSheet, name2)
      : false;

    if (dom.stickerFeedback) {
      if (ok1 && ok2) {
        playBadgeFanfare();
        dom.stickerFeedback.textContent =
          "스티커 2종 PNG를 내려받았어요! (이름표 · 실천 점검용)";
        dom.stickerFeedback.classList.remove("is-error");
      } else {
        dom.stickerFeedback.textContent =
          "일부 이미지를 저장하지 못했어요. 다시 시도해 주세요.";
        dom.stickerFeedback.classList.add("is-error");
      }
    }
  }

  // ---------- 5. 만화 모아보기 화면 (학생 진행·배지에 영향 없음) ----------
  let gallerySelectedValueId = null;

  function renderComicsGalleryScreen() {
    if (!dom.comicsSelector || !dom.comicsViewer) return;
    const cfg = DATA.comicGallery || {};
    if (dom.comicsWindowTitle) {
      dom.comicsWindowTitle.textContent =
        cfg.windowTitle || "comics.exe — 만화 모아보기";
    }

    const comicValues = DATA.values.filter(
      (v) => v.comic && Array.isArray(v.comic.panels) && v.comic.panels.length > 0
    );
    if (comicValues.length === 0) return;

    const selected =
      comicValues.find((v) => v.id === gallerySelectedValueId) || comicValues[0];
    gallerySelectedValueId = selected.id;

    dom.comicsSelector.innerHTML = "";
    comicValues.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "comic-tab-btn" + (val.id === selected.id ? " is-active" : "");
      btn.style.setProperty("--tab-accent", val.accentColor || val.titleColor);
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(val.id === selected.id));

      const dot = document.createElement("span");
      dot.className = "comic-tab-dot";
      dot.setAttribute("aria-hidden", "true");
      btn.appendChild(dot);

      const label = document.createElement("span");
      label.textContent = val.name;
      btn.appendChild(label);

      btn.addEventListener("click", () => {
        playClick();
        gallerySelectedValueId = val.id;
        openComicInGallery(val);
      });

      dom.comicsSelector.appendChild(btn);
    });

    openComicInGallery(selected);
  }

  function openComicInGallery(val) {
    if (!dom.comicsViewer) return;
    if (dom.comicsTitlebar) {
      dom.comicsTitlebar.style.background =
        val.accentColor || val.titleColor || "#cfc3ff";
    }
    if (dom.comicsSelector) {
      const buttons = dom.comicsSelector.querySelectorAll(".comic-tab-btn");
      const comicValues = DATA.values.filter(
        (v) => v.comic && Array.isArray(v.comic.panels) && v.comic.panels.length > 0
      );
      buttons.forEach((btn, idx) => {
        const isCurrent = comicValues[idx] && comicValues[idx].id === val.id;
        btn.classList.toggle("is-active", Boolean(isCurrent));
        btn.setAttribute("aria-selected", String(Boolean(isCurrent)));
      });
    }

    stopComicPlayback();
    mountComicPlayer(dom.comicsViewer, val, {
      isActive: () =>
        state.currentScreen === "comics" && gallerySelectedValueId === val.id,
      onComplete: null, // 모아보기에서는 마지막 컷에 머무르며 학생 진행에 영향 없음
    });
  }

  // ---------- 6. 미션 모아보기 화면 (학생 진행·배지에 영향 없음) ----------
  let galleryMissionValueId = null;
  let galleryMissionStates = {};

  function getMissionGalleryState(valId, reset = false) {
    if (reset || !galleryMissionStates[valId]) {
      galleryMissionStates[valId] = { solved: false };
    }
    return galleryMissionStates[valId];
  }

  function renderMissionsGalleryScreen() {
    if (!dom.missionsSelector || !dom.missionsViewer) return;
    const cfg = DATA.missionGallery || {};
    if (dom.missionsWindowTitle) {
      dom.missionsWindowTitle.textContent =
        cfg.windowTitle || "missions.exe — 미션 모아보기";
    }

    const missionValues = DATA.values.filter((v) => Boolean(v.mission));
    if (missionValues.length === 0) return;

    const selected =
      missionValues.find((v) => v.id === galleryMissionValueId) || missionValues[0];
    galleryMissionValueId = selected.id;

    dom.missionsSelector.innerHTML = "";
    missionValues.forEach((val) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "comic-tab-btn" + (val.id === selected.id ? " is-active" : "");
      btn.style.setProperty("--tab-accent", val.accentColor || val.titleColor);
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(val.id === selected.id));

      const dot = document.createElement("span");
      dot.className = "comic-tab-dot";
      dot.setAttribute("aria-hidden", "true");
      btn.appendChild(dot);

      const label = document.createElement("span");
      label.textContent = val.name;
      btn.appendChild(label);

      btn.addEventListener("click", () => {
        playClick();
        galleryMissionValueId = val.id;
        openMissionInGallery(val);
      });

      dom.missionsSelector.appendChild(btn);
    });

    openMissionInGallery(selected);
  }

  function openMissionInGallery(val) {
    if (!dom.missionsViewer) return;
    if (dom.missionsTitlebar) {
      dom.missionsTitlebar.style.background =
        val.accentColor || val.titleColor || "#9be4ff";
    }
    if (dom.missionsSelector) {
      const buttons = dom.missionsSelector.querySelectorAll(".comic-tab-btn");
      const missionValues = DATA.values.filter((v) => Boolean(v.mission));
      buttons.forEach((btn, idx) => {
        const isCurrent = missionValues[idx] && missionValues[idx].id === val.id;
        btn.classList.toggle("is-active", Boolean(isCurrent));
        btn.setAttribute("aria-selected", String(Boolean(isCurrent)));
      });
    }

    mountMissionPlayer(dom.missionsViewer, val, {
      stateObj: getMissionGalleryState(val.id),
      mode: "gallery",
      onReplay: () => {
        getMissionGalleryState(val.id, true);
        openMissionInGallery(val);
      },
    });
  }

  // ---------- 초기화 및 이벤트 연결 ----------
  function initEvents() {
    dom.btnStart.addEventListener("click", () => {
      playClick();
      openValue(0);
    });

    if (dom.btnOpenMissions) {
      dom.btnOpenMissions.addEventListener("click", () => {
        playClick();
        const firstMission = DATA.values.find((v) => Boolean(v.mission));
        galleryMissionValueId = firstMission ? firstMission.id : null;
        showScreen("missions");
      });
    }

    if (dom.btnMissionsClose) {
      dom.btnMissionsClose.addEventListener("click", () => {
        playClick();
        renderStartScreen();
        showScreen("start");
      });
    }

    if (dom.btnOpenComics) {
      dom.btnOpenComics.addEventListener("click", () => {
        playClick();
        const firstComic = DATA.values.find(
          (v) => v.comic && Array.isArray(v.comic.panels) && v.comic.panels.length > 0
        );
        gallerySelectedValueId = firstComic ? firstComic.id : null;
        showScreen("comics");
      });
    }

    if (dom.btnComicsClose) {
      dom.btnComicsClose.addEventListener("click", () => {
        playClick();
        renderStartScreen();
        showScreen("start");
      });
    }

    if (dom.btnOpenStickers) {
      dom.btnOpenStickers.addEventListener("click", () => {
        playClick();
        showScreen("stickers");
      });
    }

    if (dom.btnStickersClose) {
      dom.btnStickersClose.addEventListener("click", () => {
        playClick();
        renderStartScreen();
        showScreen("start");
      });
    }

    if (dom.btnStickerPrint) {
      dom.btnStickerPrint.addEventListener("click", handlePrintStickers);
    }

    if (dom.btnStickerDownload) {
      dom.btnStickerDownload.addEventListener("click", handleDownloadStickersPng);
    }

    dom.btnHome.addEventListener("click", () => {
      playClick();
      renderStartScreen();
      showScreen("start");
    });

    dom.btnSound.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      dom.btnSound.setAttribute("aria-pressed", String(state.soundEnabled));
      dom.btnSound.textContent = state.soundEnabled ? "소리 켜짐" : "소리 꺼짐";
      if (state.soundEnabled) playClick();
      const onComicView =
        (state.currentScreen === "step" && state.currentStepType === "comic") ||
        state.currentScreen === "comics";
      if (onComicView && typeof comicSoundToggleHandler === "function") {
        comicSoundToggleHandler();
      }
    });

    dom.btnStepPrev.addEventListener("click", handleStepPrev);
    dom.btnStepNext.addEventListener("click", handleStepNext);
    dom.btnModalNext.addEventListener("click", closeBadgePopupAndAdvance);

    if (dom.btnOpenCertPreview) {
      dom.btnOpenCertPreview.addEventListener("click", () => {
        playClick();
        enterCertPreview();
      });
    }

    dom.btnCertHome.addEventListener("click", () => {
      playClick();
      renderStartScreen();
      showScreen("start");
    });

    dom.btnDownloadPng.addEventListener("click", () => {
      if (isCertPreview) return;
      downloadCertificatePng();
    });

    dom.certNameInput.addEventListener("input", () => {
      if (isCertPreview) return;
      dom.certFeedback.textContent = "";
      dom.certFeedback.classList.remove("is-error");
    });

    setupSignatureEvents();
  }

  function init() {
    document.title = `${DATA.schoolName} ${DATA.ruleTitle} — ${DATA.appTitle}`;
    initEvents();
    renderStartScreen();
    renderTaskbar();
    showScreen("start");
  }

  init();
})();
