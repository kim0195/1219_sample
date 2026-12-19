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
    currentScreen: "start", // "start" | "step" | "certificate" | "stickers" | "comics"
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
      Array.isArray(val.mission.choices) &&
      val.mission.choices.length > 0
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

    if (screenName === "certificate") {
      renderCertificate();
      requestAnimationFrame(() => {
        resizeSignatureCanvas(true);
      });
    } else if (screenName === "stickers") {
      renderStickersScreen();
    } else if (screenName === "comics") {
      renderComicsGalleryScreen();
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

  // (2-3) 추후 상황 미션 콘텐츠
  function renderMissionContent(val) {
    const mission = val.mission;
    const ms = state.missionAnswers[val.id];

    const box = document.createElement("div");
    box.className = "mission-box";

    const scenario = document.createElement("p");
    scenario.className = "mission-scenario";
    scenario.textContent = `${mission.scenario} ${mission.question || ""}`.trim();
    box.appendChild(scenario);

    const choicesWrap = document.createElement("div");
    choicesWrap.className = "mission-choices";

    const feedback = document.createElement("p");
    feedback.className = "mission-feedback";

    mission.choices.forEach((choiceText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choiceText;

      if (ms.selected === idx) {
        btn.classList.add(idx === mission.correctIndex ? "is-correct" : "is-wrong");
      }

      btn.addEventListener("click", () => {
        playClick();
        ms.selected = idx;
        ms.solved = idx === mission.correctIndex;
        renderStepScreen();
      });

      choicesWrap.appendChild(btn);
    });

    if (ms.selected !== null) {
      feedback.textContent = ms.solved
        ? mission.correctFeedback || "잘 골랐어요!"
        : mission.wrongFeedback || "다시 한번 생각해 볼까요?";
    }

    box.appendChild(choicesWrap);
    box.appendChild(feedback);
    dom.stepContent.appendChild(box);
    dom.btnStepNext.disabled = !ms.solved;
    dom.stepHelperText.textContent = ms.solved
      ? "미션 완료! 다음 단계로 이동하세요."
      : "알맞은 선택지를 골라 주세요.";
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

  // ---------- 3. 다짐서 화면 렌더링 ----------
  function renderCertificate() {
    dom.certWindowTitle.textContent =
      DATA.certificate.windowTitle || "certificate.exe — 합격 다짐서";
    dom.certSchoolName.textContent = DATA.schoolName;
    dom.certHeading.textContent = DATA.certificate.heading || `${DATA.ruleTitle} 합격 다짐서`;
    dom.certDate.textContent = getTodayText();
    dom.certStamp.textContent = DATA.certificate.stampText || "합격";
    dom.certPledgeText.textContent = DATA.certificate.pledgeText;
    dom.certNameLabel.textContent = DATA.certificate.nameLabel || "이름";
    dom.certNameInput.placeholder =
      DATA.certificate.namePlaceholder || "이름을 입력하세요";
    dom.certSignLabel.textContent = DATA.certificate.signLabel || "서명";
    dom.certFeedback.textContent = "";
    dom.certFeedback.classList.remove("is-error");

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
      headCheck.textContent = state.earnedIds.has(val.id) ? "★" : "";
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

    // 모은 배지 5개
    dom.certBadgesRow.innerHTML = "";
    DATA.values.forEach((val) => {
      const earned = state.earnedIds.has(val.id);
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
      playClick();
      clearSignature();
    });

    window.addEventListener("resize", () => {
      if (state.currentScreen === "certificate") {
        resizeSignatureCanvas(true);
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

  // ---------- 초기화 및 이벤트 연결 ----------
  function initEvents() {
    dom.btnStart.addEventListener("click", () => {
      playClick();
      openValue(0);
    });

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

    dom.btnCertHome.addEventListener("click", () => {
      playClick();
      renderStartScreen();
      showScreen("start");
    });

    dom.btnDownloadPng.addEventListener("click", downloadCertificatePng);

    dom.certNameInput.addEventListener("input", () => {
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
