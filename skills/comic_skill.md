# 4컷 만화 제작 스킬 (`comic_skill.md`)

> **언제 쓰나요?** 교육용 웹앱의 핵심 가치·규칙·개념마다 학생이 금방 공감할 수 있는 **4컷 픽셀 아트 만화(그림 + 말풍선 + 인물별 목소리)**를 기획·제작·연결할 때 씁니다.

---

## 1. 이야기 조건

- **가치·약속 연결**: 각 가치의 실천 약속 3개 중 **눈에 보이는 장면으로 표현하기 좋은 1개**를 고릅니다.
- **4컷 고정 흐름**:
  1. **1컷 (평소 상황)**: 학습·일상에서 흔히 마주치는 평범한 시작 장면
  2. **2컷 (어길 뻔함)**: 귀찮음·호기심·조급함 등 현실적인 유혹으로 약속을 어길 뻔한 순간
  3. **3컷 (전환·도움)**: 주인공이 스스로 깨닫거나, 친구·선생님이 자연스럽게 도와주는 장면
  4. **4컷 (실천 완료)**: 약속을 지키고 뿌듯하게 마무리하는 장면
- **등장인물 수**: **최대 2명** (`[주인공 역할]` + `[친구/선생님 등 상대 역할]`).
- **대사 원칙**:
  - 컷마다 **1줄, 20자 안팎** (읽기와 음성 재생이 빠르고 말풍선이 얼굴을 가리지 않게).
  - 교훈을 길게 훈계하지 말고 실제 학생이 할 법한 자연스러운 말투로 작성.

---

## 2. 주인공·상대 인물 외모 고정 템플릿

4칸 모두 **같은 인물이 나오도록 외모를 한 줄로 정해 1~4컷 프롬프트에 매번 똑같이** 적습니다.

```text
- 대상 학교급: [예: 초등학생 / 중학생 / 고등학생]
- 주인공 한 줄 외모:
  [머리 길이·색·모양], [옷차림(중·고등학생이면 단정한 한국 교복, 초등학생이면 편안한 일상복)], [눈에 띄는 포인트 1가지(예: 머리핀, 안경, 가디건 색)], [학교급에 맞는 키·얼굴 비율]
- 상대 인물 한 줄 외모 (필요 시):
  [친구 또는 선생님 구분], [머리 모양·색], [옷차림], [눈에 띄는 특징 1가지]
```

**주의사항**
- 첨부한 참고 그림이 있으면 그 그림의 **선·색감·빛 느낌만 말로 풀어** 그림체에 더하고, **참고 그림의 인물·글자는 절대 따라 그리지 않습니다.**
- 개인 실명·실제 학교명 대신 문서·프롬프트 안에서는 `[주인공 이름]`, `[친구 이름]`, `[선생님]`처럼 역할 자리표시자를 씁니다.

---

## 3. 그림체와 배경 기준

### 그림체 (고정 영어 키워드)
```text
cozy 16-bit pixel art, crisp square pixels, limited muted warm palette,
dark outlines, chibi characters with big heads and small bodies, soft warm lighting
```

### 배경 기준
- 대상 학교급에 맞는 **한국 교실/학습 공간** (나무 책걸상, 칠판, 창문, 사물함/게시판, **보호 케이스를 씌운 태블릿/디벗** 등).
- **4컷 모두 배경을 위쪽 끝까지 꽉 채웁니다.**
  - "말풍선을 얹을 빈 여백"을 달라고 쓰면 크림색/흰색 빈 띠가 생기므로 쓰지 않습니다.
  - 대신 카메라를 조금 넓게 잡아 **인물 머리 위쪽에 자연스러운 교실 벽·창문·칠판 공간이 보이게** 구도를 잡습니다.

### 절대 금지 요소 (이미지 생성 프롬프트에 반드시 포함)
- 이미지 안에 **글자, 숫자, 간판 텍스트, 말풍선, 자막, 워터마크 금지**.
- 컷과 컷 사이 **틈, 테두리, 검은 선, 흰 여백 금지** (4장이 정확히 같은 크기의 2×2 격자).

---

## 4. 결과 형식 (글로 먼저 승인받기)

그림을 그리기 전에 항상 **① 그림 프롬프트**와 **② 컷별 대사** 두 덩어리로 먼저 작성해 확인받습니다.

### ① 그림 프롬프트 (영어로, 그대로 쓸 수 있는 완성본)
```text
A single square illustration divided evenly into a 2x2 grid of 4 equal-sized panels with no borders, no frames, no gaps, and no dividing lines between panels. Full-bleed background extending to the very top edge of every panel (no blank margins, no empty cream strips, no header space). Strictly no text, no letters, no numbers, no speech bubbles, no captions, no labels, no watermarks anywhere in the image.

Art style: cozy 16-bit pixel art, crisp square pixels, limited muted warm palette, dark outlines, chibi characters with big heads and small bodies, soft warm lighting. [첨부 참고 이미지가 있을 때 선·색·빛 묘사 추가 — 인물·글자는 복사하지 않음을 명시.]

Setting: A realistic Korean [학교급: elementary/middle/high school] classroom with wooden desks and chairs, a green chalkboard, windows with soft daylight, and a tablet in a rugged protective case. Leave natural classroom wall/window/chalkboard area above characters' heads in the upper part of each panel for later UI overlay.

Main character (identical in all 4 panels): [주인공 외모 영어 한 줄 묘사].
Second character (appears in Panel 3, optional in Panel 4): [친구/선생님 외모 영어 한 줄 묘사].

- Top-left panel (Panel 1 — everyday situation): [같은 주인공 외모], [표정·행동·소품·배경 묘사].
- Top-right panel (Panel 2 — almost breaking the promise): [같은 주인공 외모], [유혹/망설임 표정·행동·소품 묘사].
- Bottom-left panel (Panel 3 — realization or help): [같은 주인공 외모] + [상대 인물 외모], [깨달음/조언/협력 장면 묘사].
- Bottom-right panel (Panel 4 — keeping the promise): [같은 주인공 외모], [실천 완료·밝은 표정·마무리 장면 묘사].
```

### ② 컷별 대사 (한국어)
```text
- 고른 약속: [약속 원문 1개]
- 1컷 — [화자 역할]: "[20자 안팎 한 줄 대사]"
- 2컷 — [화자 역할]: "[20자 안팎 한 줄 대사]"
- 3컷 — [화자 역할]: "[20자 안팎 한 줄 대사]"
- 4컷 — [화자 역할]: "[20자 안팎 한 줄 대사]"
```

---

## 5. 목소리(TTS) 기준

- **인물별 구분**: 등장인물마다 나이·성격에 맞는 **서로 다른 목소리**를 배정합니다.
  - 예) 학생 주인공: `[학교급]` 또래의 밝고 자연스러운 톤
  - 예) 친구: 주인공과 음높이·말투가 구분되는 또래 톤
  - 예) 선생님: 따뜻하고 차분한 어른 톤
- **사전 1회 생성**: 제작 시 Gemini TTS 등으로 한 번만 생성해 **`.wav` 파일(24kHz, mono, RIFF/WAVE)**로 저장합니다. **앱이 열릴 때마다 새로 생성하지 않습니다.**
- **파일명 규칙** (상대 경로):
  - 이미지: `assets/comic_[가치영문ID]_[1~4].png`
  - 음성: `assets/comic_[가치영문ID]_[1~4].wav`
- **한도 대응**: 여러 편을 한꺼번에 만들 때 호출 제한(RPM/RPD)에 걸리면 잠시 간격을 두거나, 동급 대체 TTS 모델로 남은 파일만 생성해 모든 컷의 파일 규격을 맞춥니다.

---

## 6. 앱에 넣는 방식

### 이미지 자르기
- 생성한 2×2 한 장짜리 이미지를 **정확히 4등분 정사각 이미지**(예: `500×500` PNG)로 자릅니다.
- 자른 4장을 순서대로 저장: 좌상(`_1`) → 우상(`_2`) → 좌하(`_3`) → 우하(`_4`).

### `data.js` 연결 구조
```js
comic: {
  isAiGenerated: true,
  creditText: "그림·목소리: 생성형 AI로 제작",
  durationMs: 5000,
  panels: [
    {
      image: "assets/comic_[id]_1.png",
      audio: "assets/comic_[id]_1.wav",
      audioIsAiGenerated: true,
      speaker: "[화자 역할]",
      dialogue: "[20자 안팎 대사]",
      bubble: { side: "left", tail: "bottom-right", top: "4%", left: "4%" },
      isAiGenerated: true,
    },
    // 2, 3, 4컷 반복
  ],
}
```
- **말풍선 위치 조정**: 각 컷의 인물 얼굴을 가리지 않도록 `top`, `left` 또는 `right`, 꼬리 방향(`bottom-left` / `bottom-right`)을 개별 조정합니다.

### 화면·재생 동작
- **한 화면 한 컷**: 크게, 스크롤 없이 표시합니다.
- **최소 UI**: 상단 **진행 바만** 두고, 컷 번호·컷 설명·컷 선택 버튼·건너뛰기 버튼은 넣지 않습니다.
- **소리 버튼**: 앱 맨 위에 전체 `[소리 켜짐/꺼짐]` 버튼 **하나만** 둡니다.
- **자동 전환 규칙**:
  - **소리 켜짐 + 음성 파일 있음**: 대사 음성이 재생되는 동안 진행 바가 채워지고, 음성이 끝나면 짧은 여운(약 0.35초) 뒤 다음 컷으로 이동.
  - **소리 꺼짐 또는 음성 재생 실패**: 기본 **5초(`durationMs`)** 뒤 자동으로 다음 컷으로 이동.
  - **4컷 종료 후**: 핵심 가치 설명 화면으로 자동 전환.
- **건너뛰기 차단**: 본 학습 진행 중 만화 단계에서는 학생이 다음 버튼으로 건너뛰지 못하게 합니다.
- **AI 표시**: 만화 프레임 바로 아래에 작은 회색 글씨로 `'그림·목소리: 생성형 AI로 제작'`을 표시합니다.
- **만화가 없는 가치**: 자동으로 건너뛰고 설명 화면부터 시작합니다.
- **만화 모아보기**: 모든 편을 완성한 뒤 첫 화면 아래에 `'만화 모아보기'` 버튼을 추가합니다. 같은 재생기(`mountComicPlayer`)를 재사용하되 마지막 컷에 머물게 하고, **학생 진행·배지에는 영향을 주지 않습니다.**
