/**
 * ============================================================
 * 서울여자고등학교 AI·에듀테크 활용 약속 — 내용 수정용 파일 (data.js)
 * ------------------------------------------------------------
 * 앞으로 학교명, 설명, 약속, 교표·배지 이미지, 4컷 만화, 미션 등을
 * 바꿀 때는 이 파일만 고치면 모든 화면과 PNG 다짐서에 자동 반영됩니다.
 *
 * [이미지·음성 경로 규칙]
 * - 맨 앞에 '/' 없이 상대 경로로 적어 주세요. (예: "assets/logo.png")
 * - 생성형 AI로 만든 그림·만화·목소리는 isAiGenerated: true 로 두면
 *   바로 아래에 작은 회색 글씨로 '생성형 AI로 제작'이 자동 표시됩니다.
 * ============================================================
 */

window.APP_DATA = {
  // 기본 정보
  schoolName: "서울여자고등학교",
  ruleTitle: "학교생활 규칙",
  appTitle: "꼬마 AI 검정 시험소",
  appSubtitle: "AI·에듀테크 활용 약속",
  startButtonText: "시험 시작",

  // 시작 화면 맨 위 한 줄 안내
  guidelineNotice:
    "서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」을 바탕으로 만들었습니다.",

  // 개인정보 미저장 안내 문구
  privacyNotice:
    "이름·서명·진행 상황은 어디에도 저장하거나 전송하지 않습니다.",

  // 시작·가치 선택 화면 배경 그림 (나머지 화면에는 같은 그림을 연하게 깔아 줍니다)
  backgroundImage: "assets/bg_exam_board.jpg",
  backgroundCreditText: "배경 그림: 생성형 AI로 제작",

  // 배경 그림 속 빈 도장 자리 5곳 좌표 (3:2 기준 퍼센트)
  stampPositions: [
    { x: 19.7, y: 71.2 }, // 1. 주도성 (하늘색 원)
    { x: 34.8, y: 58.9 }, // 2. 합목적성 (노란색 원)
    { x: 50.0, y: 71.2 }, // 3. 포용성 (분홍색 원)
    { x: 65.2, y: 58.9 }, // 4. 안전성 (민트색 원)
    { x: 80.3, y: 71.2 }, // 5. 투명성 (보라색 원)
  ],

  // 교표 설정 (나중에 이미지 경로를 넣으면 회색 자리 대신 그림이 표시됩니다)
  emblem: {
    placeholderLabel: "교표",
    image: "assets/school_emblem.png",
    isAiGenerated: false, // 학교 교표는 생성형 AI 제작물이 아니므로 false
  },

  // 다짐서(PNG) 기본 문구
  certificate: {
    windowTitle: "certificate.exe — 합격 다짐서",
    heading: "학교생활 규칙 합격 다짐서",
    pledgeText:
      "나는 위 5대 핵심 가치의 약속을 잘 지키며, AI·에듀테크를 책임감 있게 활용하겠습니다.",
    stampText: "합격",
    nameLabel: "이름",
    namePlaceholder: "이름을 입력하세요",
    signLabel: "서명 (손가락·펜·마우스)",
    downloadFileName: "서울여자고등학교_학교생활규칙_다짐서.png",
  },

  // 배지 획득 팝업 문구
  badgePopup: {
    windowTitle: "promise.exe",
    heading: "★ 배지를 모았어요! ★",
    loadingLabel: "다짐서 만드는 중",
  },

  // 공통 AI 제작 표시 문구
  aiCreditText: "생성형 AI로 제작",
  badgeCreditText: "배지 그림: 생성형 AI로 제작",

  // 인쇄용 스티커 2종 설정
  stickers: {
    openButtonText: "스티커 인쇄",
    windowTitle: "stickers.exe — 인쇄용 스티커",
    nameplateTitle: "1. 디벗 부착용 이름표",
    nameplateSubtitle: "디벗 뒷면 부착용 · 가로 180 × 세로 64 mm",
    nameplateFileName: "서울여자고등학교_디벗_부착용_이름표.png",
    sheetTitle: "2. 실천 점검용 스티커 (A4)",
    sheetSubtitle: "A4 한 장 · 배지 5종 × 6줄 (총 30개)",
    sheetHeaderLabel: "실천 점검용 스티커",
    sheetFileName: "서울여자고등학교_실천점검용_스티커_A4.png",
    printButtonText: "인쇄",
    downloadButtonText: "PNG로 저장",
  },

  // 만화 모아보기 설정 (학생 진행·배지에 영향 없음)
  comicGallery: {
    openButtonText: "만화 모아보기",
    windowTitle: "comics.exe — 만화 모아보기",
  },

  // 5대 핵심 가치 목록 (순서대로 진행됩니다)
  // ※ comic 또는 mission에 내용을 채우면 자동으로
  //    만화 → 설명 → 미션 → 약속 → 배지 순서가 켜집니다.
  //    현재처럼 null이면 설명 → 약속 → 배지 순서로 진행됩니다.
  values: [
    {
      id: "agency",
      order: 1,
      name: "주도성",
      english: "Agency",
      titleColor: "#9BE4FF",
      accentColor: "#4BC9FF", // 스카이 블루 키컬러
      badge: {
        placeholderLabel: "주도성",
        image: "assets/badge_agency.png",
        isAiGenerated: true,
      },
      comic: {
        isAiGenerated: true,
        creditText: "그림·목소리: 생성형 AI로 제작",
        durationMs: 5000,
        panels: [
          {
            image: "assets/comic_agency_1.png",
            audio: "assets/comic_agency_1.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "AI한테 먼저 자료를 좀 찾아볼까?",
            bubble: { side: "left", tail: "bottom-right", top: "4%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_agency_2.png",
            audio: "assets/comic_agency_2.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "귀찮은데 그냥 그대로 복사해서 낼까…",
            bubble: { side: "left", tail: "bottom-right", top: "4%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_agency_3.png",
            audio: "assets/comic_agency_3.wav",
            audioIsAiGenerated: true,
            speaker: "지민",
            dialogue: "네 생각과 질문으로 다시 써 보자!",
            bubble: { side: "right", tail: "bottom-right", top: "3.5%", right: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_agency_4.png",
            audio: "assets/comic_agency_4.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "좋아, 내 해석으로 깔끔하게 정리했어!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
        ],
      },
      description: "AI는 돕는 도구이며, 판단과 선택의 주체는 나입니다.",
      descriptionSource: "15쪽",
      mission: null,
      promises: [
        {
          text: "수업 목표와 연결된 탐구 질문과 문제를 스스로 정하겠습니다.",
          source: "활용 전·54쪽",
        },
        {
          text: "AI 결과를 그대로 복사하지 않고 내 해석과 질문으로 다시 정리하겠습니다.",
          source: "활용 중·54쪽",
        },
        {
          text: "최종 결과물을 AI의 문장이 아닌 나의 판단과 논증으로 완성하겠습니다.",
          source: "활용 후·55쪽",
        },
      ],
    },
    {
      id: "purposefulness",
      order: 2,
      name: "합목적성",
      english: "Purposefulness",
      titleColor: "#FFF08A",
      accentColor: "#FFD83D", // 개나리 옐로우 키컬러
      badge: {
        placeholderLabel: "합목적성",
        image: "assets/badge_purposefulness.png",
        isAiGenerated: true,
      },
      comic: {
        isAiGenerated: true,
        creditText: "그림·목소리: 생성형 AI로 제작",
        durationMs: 5000,
        panels: [
          {
            image: "assets/comic_purposefulness_1.png",
            audio: "assets/comic_purposefulness_1.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "오늘 목표 끝내고 쉴 시간도 정하자!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_purposefulness_2.png",
            audio: "assets/comic_purposefulness_2.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "잠깐만… 영상 하나만 더 보고 할까?",
            bubble: { side: "left", tail: "bottom-right", top: "4%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_purposefulness_3.png",
            audio: "assets/comic_purposefulness_3.wav",
            audioIsAiGenerated: true,
            speaker: "지민",
            dialogue: "배우는 시간엔 오락과 구분해야지!",
            bubble: { side: "right", tail: "bottom-right", top: "3.5%", right: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_purposefulness_4.png",
            audio: "assets/comic_purposefulness_4.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "그래, 집중하고 무리 없이 쉬어 가자!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
        ],
      },
      description: "나의 성장과 배움에 진짜 도움이 될 때만 AI를 씁니다.",
      descriptionSource: "15쪽",
      mission: null,
      promises: [
        {
          text: "AI·에듀테크를 쓰는 이유가 학습 목표 달성과 이어지는지 먼저 확인하겠습니다.",
          source: "활용 전·54쪽",
        },
        {
          text: "과제 완성만이 아니라 이해와 탐구를 깊게 하도록 활용하겠습니다.",
          source: "활용 중·54쪽",
        },
        {
          text: "학습 목적과 오락 목적을 구분하고, 과몰입과 수면 저해가 없었는지 스스로 점검하겠습니다.",
          source: "활용 후·55쪽",
        },
      ],
    },
    {
      id: "inclusiveness",
      order: 3,
      name: "포용성",
      english: "Inclusiveness",
      titleColor: "#FFB8DA",
      accentColor: "#FF78B9", // 베리 핑크 키컬러
      badge: {
        placeholderLabel: "포용성",
        image: "assets/badge_inclusiveness.png",
        isAiGenerated: true,
      },
      comic: {
        isAiGenerated: true,
        creditText: "그림·목소리: 생성형 AI로 제작",
        durationMs: 5000,
        panels: [
          {
            image: "assets/comic_inclusiveness_1.png",
            audio: "assets/comic_inclusiveness_1.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "이번 모둠 과제, 태블릿으로 준비하자!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_inclusiveness_2.png",
            audio: "assets/comic_inclusiveness_2.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "빠르니까 내가 혼자 다 입력할게.",
            bubble: { side: "left", tail: "bottom-left", top: "4%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_inclusiveness_3.png",
            audio: "assets/comic_inclusiveness_3.wav",
            audioIsAiGenerated: true,
            speaker: "지민",
            dialogue: "나도 같이 해 보고 싶어! 역할을 나누자.",
            bubble: { side: "left", tail: "bottom-left", top: "3%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_inclusiveness_4.png",
            audio: "assets/comic_inclusiveness_4.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "좋아, 번갈아 쓰니까 훨씬 즐겁네!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
        ],
      },
      description: "누구나 차별 없이 함께 참여하며 배우도록 AI를 씁니다.",
      descriptionSource: "15쪽",
      mission: null,
      promises: [
        {
          text: "모둠 활동에서 특정 학생에게만 도구 사용이 몰리지 않도록 역할을 나누겠습니다.",
          source: "활용 전·54쪽",
        },
        {
          text: "토의와 협업에서 반례, 대안, 한계 같은 다른 관점을 포함해 균형 있게 검토하겠습니다.",
          source: "활용 중·54쪽",
        },
        {
          text: "AI·에듀테크로 만든 결과물에 편견이나 차별적 표현이 없는지 점검하겠습니다.",
          source: "활용 후·55쪽",
        },
      ],
    },
    {
      id: "safety",
      order: 4,
      name: "안전성",
      english: "Safety",
      titleColor: "#A6F0D1",
      accentColor: "#42D9A2", // 에메랄드 민트 키컬러
      badge: {
        placeholderLabel: "안전성",
        image: "assets/badge_safety.png",
        isAiGenerated: true,
      },
      comic: {
        isAiGenerated: true,
        creditText: "그림·목소리: 생성형 AI로 제작",
        durationMs: 5000,
        panels: [
          {
            image: "assets/comic_safety_1.png",
            audio: "assets/comic_safety_1.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "AI한테 내 고민을 자세히 물어볼까?",
            bubble: { side: "left", tail: "bottom-left", top: "3%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_safety_2.png",
            audio: "assets/comic_safety_2.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "이름이랑 연락처도 그냥 같이 적어야지.",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_safety_3.png",
            audio: "assets/comic_safety_3.wav",
            audioIsAiGenerated: true,
            speaker: "지민",
            dialogue: "잠깐! 개인정보는 넣으면 안 돼!",
            bubble: { side: "right", tail: "bottom-right", top: "3.5%", right: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_safety_4.png",
            audio: "assets/comic_safety_4.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "맞아, 개인정보는 꼭 빼고 질문할게!",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "4%" },
            isAiGenerated: true,
          },
        ],
      },
      description: "오류·개인정보 침해·과의존으로부터 나의 안전을 지킵니다.",
      descriptionSource: "15쪽",
      mission: null,
      promises: [
        {
          text: "개인정보와 민감정보는 입력하지 않는 원칙을 지키겠습니다.",
          source: "활용 전·54쪽",
        },
        {
          text: "특정 도구에 지나치게 의존하거나 과몰입하지 않도록 사용 시간을 조절하겠습니다.",
          source: "활용 중·54쪽",
        },
        {
          text: "개인 계정 정보를 안전하게 관리하고, 사용 환경이 건강과 안전을 해치지 않는지 확인하겠습니다.",
          source: "활용 후·55쪽",
        },
      ],
    },
    {
      id: "transparency",
      order: 5,
      name: "투명성",
      english: "Transparency",
      titleColor: "#CFC3FF",
      accentColor: "#9F82FF", // 라벤더 퍼플 키컬러
      badge: {
        placeholderLabel: "투명성",
        image: "assets/badge_transparency.png",
        isAiGenerated: true,
      },
      comic: {
        isAiGenerated: true,
        creditText: "그림·목소리: 생성형 AI로 제작",
        durationMs: 5000,
        panels: [
          {
            image: "assets/comic_transparency_1.png",
            audio: "assets/comic_transparency_1.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "AI로 개요 잡으니 보고서가 금방 됐네.",
            bubble: { side: "right", tail: "bottom-right", top: "3%", right: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_transparency_2.png",
            audio: "assets/comic_transparency_2.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "그냥 내 것인 척 그대로 제출할까…",
            bubble: { side: "right", tail: "bottom-right", top: "3%", right: "4%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_transparency_3.png",
            audio: "assets/comic_transparency_3.wav",
            audioIsAiGenerated: true,
            speaker: "선생님",
            dialogue: "도움받은 범위를 솔직히 적으면 더 빛나.",
            bubble: { side: "right", tail: "bottom-left", top: "2.5%", right: "3.5%" },
            isAiGenerated: true,
          },
          {
            image: "assets/comic_transparency_4.png",
            audio: "assets/comic_transparency_4.wav",
            audioIsAiGenerated: true,
            speaker: "서연",
            dialogue: "네! 아이디어·개요 도움받았다고 적었어요.",
            bubble: { side: "left", tail: "bottom-left", top: "3.5%", left: "3.5%" },
            isAiGenerated: true,
          },
        ],
      },
      description: "AI 활용 여부와 과정을 정직하게 밝혀 믿음을 쌓습니다.",
      descriptionSource: "15쪽",
      mission: null,
      promises: [
        {
          text: "평가와 과제에서 AI·에듀테크의 허용 범위, 표기 기준, 안전수칙을 미리 확인하겠습니다.",
          source: "활용 전·54쪽",
        },
        {
          text: "사용 중인 자료의 출처와 참고 근거를 기록하며 검증 과정을 남기겠습니다.",
          source: "활용 중·54쪽",
        },
        {
          text: "AI·에듀테크의 도움을 받은 범위(아이디어, 개요, 문장, 코드, 검증 등)를 정직하게 표기하겠습니다.",
          source: "활용 후·55쪽",
        },
      ],
    },
  ],
};
