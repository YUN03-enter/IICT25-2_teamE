/*
 * sketch.js
 * - 기본 설정 (config)
 * - 전역 변수 (state)
 * - 데이터 상수 (data)
 * - preload()
 * - setup()
 * - draw()
 * - 각 씬별 화면 그리기 함수
 * - 마우스 이벤트 제어
 */

// ==========================================
// 1. 기본 설정 (Config)
// ==========================================
let startX, startY;

const SCENE = {
  INTRO: 0,           // 0. 메인 인트로 (시작 버튼 대기)
  INTRO_MSG_1: 0.1,   // 0-1. "벌써 2025년이..." (타이머 자동 넘김)
  REFLECTION: 0.2,    // 0-2. 2025 회고 키워드 선택 (선택 완료 대기)
  INTRO_MSG_2: 0.3,   // 0-3. "2025년을 보내셨군요" (타이머 자동 넘김)
  INTRO_MSG_3: 0.4,   // 0-4. "이제 2026년으로..." (타이머 자동 넘김)
  GOAL: 1,            // 1. 2026 목표 선택 (여기서 앱의 메인 테마 색상 결정)
  DETAIL: 2,          // 2. 세부 목표 선택 (LLM 트리거 포함)
  LOAD_LLM: 3,        // 3. 문장 생성 로딩 (AI 대기 화면)
  SENTENCE: 4,        // 4. 생성된 문장 선택
  CUSTOM: 5,          // 5. 옵션 설정 (이름, 무드, 카드배경 등)
  CAMERA: 100,          
  LOAD_STICKER: 6,    // 6. 스티커 생성 로딩
  DECO: 7,            // 7. 꾸미기 (결과물 미리보기 및 편집)
  RESULT: 8           // 8. 최종 결과 및 저장
};


// Figma 원본 해상도 기준값
let BASE_W = 1512;
let BASE_H_DEFAULT = 982; // 기본 화면 높이
const BASE_H_TALL = 1701;   // 꾸미기 화면(7번)용 긴 높이 (스크롤 필요) -> 필요 없음
let scaleX, scaleY; // Figma와 다른 화면의 비율을 맞추기 위한 용도

// ==========================================
// 2. 전역 변수 (State Variables)
// - 현재 상태를 관리하는 변수들입니다.
// ==========================================

let currentState = SCENE.INTRO; // 현재 씬 상태

let S = 1;                      // 화면 스케일 비율 (Window Width / 1512)
let sceneStartFrame = 0;        // 장면 전환 시점의 프레임 (타이머 계산용)

// 타임아웃용 변수
let lastInteractionFrame = 0; 
const TIMEOUT_FRAMES = 1800; // 30초=1800프레임
const WARNING_DURATION = 600; // [수정] 경고 시간 10초 (60 * 10)
const RESET_FRAMES = TIMEOUT_FRAMES + WARNING_DURATION; // 총 40초 후 리셋

// 타임아웃 팝업용 DOM 변수
let timeoutPopupDiv = null;

// [사용자 데이터 바구니]
// 사용자가 선택한 모든 값은 이곳에 저장되어 최종 결과물 생성에 쓰입니다.
let userData = {
  keywords2025: [],     // 0-2에서 선택한 회고 키워드 배열
  appTheme: "green",    // 1단계에서 결정된 앱 테마 (green, blue, red, yellow, purple)
  goalCategory: "",     // 목표 카테고리 코드 (예: 'career')
  goalLabel: "",        // 목표 한글 명칭 (예: '커리어')
  goalSlogan: "",       // 목표 슬로건 
  goalDetail: "",       // 2단계 세부 목표 텍스트
  isDirectInput: false, // 원래 직접 입력하는 목표를 담으려고 하였으나, 현재 직접 입력하는 텍스트도 선택하는 것과 같은 위치에 담기게 구성됨. 
                        // 따라서 필요없지만 미리 구성된 로직에서 조건으로 활용하기에 꼬임 방지를 위해 둠.
  selectedSentence: {"content" : "안녕하세요. \n 반갑습니다.", "author" : "정문기입", "book" : "정보문화기술입문"}, // 4단계에서 최종 선택한 문장
  cardBgColor: "#FFFFFF", // 결과 카드 배경색
};

// [에셋 저장소]
let assets = {
  ui: {},                 // UI 이미지 (박스, 풍선 등)
  titles: {},             // 타이틀 SVG
  bg: {},                 // 배경 관련 (현재는 코드로 처리)
  fonts: {},              // 폰트 파일 객체
  stickers: { inflow: {} , active: {}, clean:{}, cute : {}, dreamlike : {}, fairytale : {}, lovely : {}, modish : {}, quirky : {}, refined : {}, vintage : {}} // 스티커 이미지들
};

// [DOM 요소] - p5 캔버스 위에 띄우는 HTML 입력창
let nameInput; // custom 화면 이름 입력용
let detailInput; // 세부 목표 선택시 직접 입력용

// [7]화면에서 스티커를 불러올 때 + 조작할 때 필요한 변수
let customStickers = {active : 10, clean : 10, cute : 16, dreamlike : 24, fairytale : 14, lovely : 12, modish : 10, quirky : 10,refined : 10, vintage : 18}
let pick_title_mood = true; // 처음 deco화면으로 넘어갈 때만 스티커를 추출하기 위한 변수
let title_mood;
let pick_stk_candidates = true; // 처음 deco화면으로 넘어갈 때만 스티커를 추출하기 위한 변수
let candidates = []; // 20개 뽑아주는 스티커 담는 용도
let drag_now = -1; // 지금 드래그하는 스티커
let choose_now = -1; // 지금 고른 스티커
let resize_index = -1; // 지금 크기를 변경하는 스티커
let result; // 최종 결과물 저장
let last_step = false; // 최종 결과물 저장 제어용
let showConfirmPopup = false; // 최종 결과물 저장 확인 팝업 제어용

// [2]화면 직접 입력 버튼 지연 제어용
let detail_input_show = 0 

// [3] LLM 결과 받을 때 제어용
let outLoop = true;
let isDataLoaded = false; 
let list_;
let slicingFor = true; // true이면 LLM 에서 받은 문장을 보기 좋게 슬라이싱함.
let floatingSticker_list = [] // LLM 대기 화면에서 띄워줄 스티커를 랜덤으로 담는 object


// ==========================================
// 3. 데이터 상수 (Data)
// ==========================================

// 2025 회고 키워드 목록
const KEYWORDS_2025 = [
  "행복한", "성장한", "함께한", "새로운", "평온한",
  "우울한", "여유로운", "후련한", "치열한", "아쉬운",
  "아팠던", "감사한", "역동적인", "뿌듯한", "도전적인"
];

// 키워드 버튼 배경색 (파스텔톤 배열)
const KEYWORD_COLORS = [
  "#AEE4FF", "#FFE86F", "#FFB2BC", "#B5E6A3", "#E2CBF0", 
  "#C5E1A5", "#FFF59D", "#81D4FA", "#FFAB91", "#E1BEE7", 
  "#FFCDD2", "#C8E6C9", "#BBDEFB", "#FFE0B2", "#F0F4C3"  
];

// 결과 카드 배경색 팔레트
const CARD_COLORS = [
  "#FFCDD2", "#FFE0B2", "#FFF9C4", "#C8E6C9", 
  "#BBDEFB", "#E1BEE7", "#F5F5F5", "#FFFFFF",
];

// 테마별 배경 그라디언트 (Start Color -> End Color #F0F1F0)
const THEME_GRADIENTS = {
  intro:  ['#A2E4A2', '#F0F1F0'], 
  blue:   ['#80E4FF', '#F0F1F0'], 
  red:    ['#EAA3A1', '#F0F1F0'], 
  yellow: ['#F5E158', '#F0F1F0'], 
  green:  ['#96EC96', '#F0F1F0'], 
  purple: ['#DFC1E8', '#F0F1F0']  
};

// [2]단계 상세 선택지 데이터
const DETAIL_OPTIONS = {
  'career': [
    "취업: 귀하는 '최종 합격' 하셨습니다.",
    "대학원: 합격여부 | 합격 Admitted",
    "시험: 위의 사람은 OO시험에 합격하였음을 증명함."
  ],
  'love': [
    "짝사랑 성공: 그 사람이 나를 좋아하는 기적이 일어나길.",
    "연애 시작: 내년 크리스마스는 연인과 함께하길.",
    "연애 마무리: 웃으며 관계를 정리하게 되길.",
    "결혼: 내년에는 새로운 가족과 함께이길."
  ],
  'relax': [
    "독서와 글쓰기: 텍스트가 나를 한껏 품어주는 한 해.",
    "음악: 늘 그랬듯 Music is my Life☆",
    "건강: 건강은 국력이다! 국력을 키우는 한 해.",
    "휴식: 나태함과 게으름을 만끽하는 한 해."
  ],
  'relation': [
    "친구: 우리 우정 가늘고 영원하길.",
    "가족: 나의 믿을 구석이 더욱 든든해지길.",
    "스승: 평생 존경하고 싶은 멘토를 만나길."
  ],
  'adventure': [
    "해외생활: 머나먼 타국에서 몰랐던 나를 발견하는 한 해.",
    "독립: 나만의 규칙과 취향으로 나를 정의하는 한 해.",
    "휴학: 멈추는 게 더 큰 용기임을 기억하며, 숨을 돌리는 한 해."
  ]
};

// [2]단계 완료 버튼 색상 매핑
const FINISH_BTN_COLORS = {
  'career': '#84E5FF', 'love': '#E9A3A1', 'relax': '#F5E158',
  'relation': '#43E67C', 'adventure': '#DFC1E8'
};

// ==========================================
// 4. Preload (에셋 로드)
// - 이미지 올리기.
// ==========================================
function preload() {
  // [UI 이미지 로드] - 사용자 선택 이전 띄우는 이미지들 고정
  assets.ui.box = loadImage('data/ui/intro_box.png'); 
  assets.ui.balloonRed = loadImage('data/ui/intro_balloon_red.png');
  assets.ui.balloonGreen = loadImage('data/ui/intro_balloon_green.png');
  assets.ui.confetti = loadImage('data/ui/confetti.png'); 
  assets.ui.macFrame = loadImage('data/ui/frame_macbook.png'); 
  assets.ui.photoFrame = loadImage('data/ui/photo_booth.png');
  assets.ui.bgdots = loadImage('data/ui/bg_dots.png');


  // [타이틀 SVG 로드]
  assets.titles.cute = loadImage('data/titles/title_cute.svg');
  assets.titles.quirky = loadImage('data/titles/title_quirky.svg');
  assets.titles.clean = loadImage('data/titles/title_clean.svg');
  assets.titles.vintage = loadImage('data/titles/title_vintage.svg');
  assets.titles.dreamlike = loadImage('data/titles/title_dreamlike.svg');
  assets.titles.fairytale = loadImage('data/titles/title_fairytale.svg');
  assets.titles.lovely = loadImage('data/titles/title_lovely.svg');
  assets.titles.modish = loadImage('data/titles/title_modish.svg'); 
  assets.titles.refined = loadImage('data/titles/title_refined.svg'); 
  assets.titles.active = loadImage('data/titles/title_active.svg'); 

  // [스티커 이미지 로드] - inflow 폴더 사용, 사용자 선택 이전 각 목표 화면에서 띄울 이미지들
  const stickerFiles = [
    'butterfly_default_2.png', 'butterfly_default_4.png',
    'buttons_1.png', 'buttons_2.png', 'buttons_3.png', 'buttons_4.png', 'buttons_5.png', 'buttons_6.png', 'buttons_8.png',
    'heart_1.png', 'heartbutton_1.png',
    'horse_red_1.png', 'hug_bear_1.png', 'lamb_default.png', 'heart_tone_1.png'
  ];
  
  console.log("--- Sticker Loading Started ---");
  stickerFiles.forEach(file => {
    // 파일명에서 .png 확장자만 제거하여 키값으로 사용 (예: buttons_1)
    let key = file.replace('.png', '');
    let path = `data/stickers/inflow/${file}`;
    
    // 로드 성공/실패 핸들링
    assets.stickers.inflow[key] = loadImage(path, 
      () => {}, // 성공 시 (아무것도 안 함)
      (e) => { 
        console.error(`❌ Sticker Load Failed: ${path}`, e);
        assets.stickers.inflow[key] = createImage(10, 10); // 실패 시 빈 이미지 할당 (앱 멈춤 방지)
      }
    );
  });

  // [테마별 스티커 로드]
  // 스티커 이름을 하나하나 통제하기 어렵기에, 스티커 이미지의 이름은 숫자로 지정.
  // 각 테마에 맞는 스티커 개수를 저장한 customStickers를 이용해 번호대로 불러와 assests에 저장.
  let stickers_theme = Object.keys(customStickers);
  for (let i of stickers_theme) {
    let count_stk = customStickers[i];
    let newt;
    for (let t=0; t<count_stk; t++) {
      newt = t;
      if (t<10){newt = '0'+str(t)}
        let stk_name = `${i}_${newt}`;
        let stk_each_path = `data/stickers/${i}/${stk_name}.png`
        assets.stickers[i][t] = loadImage(stk_each_path);
    }
  }
  
  // [색상별 배경 로드] - deco에서 필요한 각 배경 사진도 마찬가지
  for (let i of customColor) {
    let bg_name = i;
    let bg_img_path = `data/bg/${bg_name}.png`;
    assets.bg[bg_name] = loadImage(bg_img_path);
  };

  console.log(assets.stickers) // 잘 로드했는지 확인용. 따로 에러 처리 없음.

  // [폰트 로드] - 에러 발생 시 콘솔에 경고만 출력하고 진행
  try {
    assets.fonts.pretendard_bold = loadFont("data/fonts/Pretendard-Bold.otf");
    assets.fonts.pretendard_extrabold = loadFont("data/fonts/Pretendard-ExtraBold.otf");
    assets.fonts.pretendard_light = loadFont("data/fonts/Pretendard-Light.otf");
    assets.fonts.pretendard_semibold = loadFont("data/fonts/Pretendard-SemiBold.otf");
    assets.fonts.hsyeolummulbit = loadFont("data/fonts/HSYeolumMulbit.ttf");
    assets.fonts.notoserifkr = loadFont("data/fonts/NotoSerifKR-VariableFont_wght.ttf");
    assets.fonts.dosgothic = loadFont("data/fonts/DOSGothic.ttf");
    assets.fonts.pretendard_reg = loadFont("data/fonts/Pretendard-Regular.otf");
    assets.fonts.gabiaHD = loadFont("data/fonts/GabiaHeuldot.ttf");


  } catch (e) { console.warn("Font loading error", e); }

  // 백엔드(API) 파일이 로드되었는지 확인 후 초기화
  if (typeof initBackend === 'function') initBackend();
}

// ==========================================
// 5. Setup
// - 캔버스 생성, DOM 요소 배치
// ==========================================

let customQuestions = ['1. 당신의 이름을 입력해주세요.', 
  '2. 어떤 무드를 선호하시나요? (2개 또는 3개를 선택해주세요.)', 
  '3. 원하는 배경색을 선택해주세요. (한 가지)', 
  '4. 원하는 폰트를 선택해주세요.(한 가지)', 
  '5. 사진을 넣으시겠어요? (선택)'];
let customMood = [
  '귀여운', '병맛스러운','깔끔한','몽환적인','동화적인','사랑스러운','세련된',
  '멋있는','빈티지한','생동감 있는'
];

let customMoodinEng = {
  '귀여운' : "cute", '병맛스러운' : "quirky", '깔끔한' : "clean",'몽환적인' : "dreamlike", '동화적인' : "fairytale",'사랑스러운' : 'lovely', '세련된' : "refined",
  '멋있는' : "modish", '빈티지한' : "vintage", '생동감 있는' : "active"
};
let customFontinEng = {
  '노트 세리프 KR' : "notoserifkr", '가비아 흘돋' : "gabiaHD",'DOS 고딕' : "dosgothic", 'HS여름물빛' : "hsyeolummulbit",'프리텐다드' : "pretendard_reg"}

// 커스텀 화면의 경우 선택지가 많아 아래로 스크롤해야 하기 때문에, DOM 버튼 사용하기 위함.
let customMoodbuttons = []; // 무드 버튼을 담을 것.
let customColorbuttons = []; // 색상 버튼을 담을 것.
let customFontbuttons = []; // 폰트 버튼을 담을 것.
let customColor = ['빨강', '주황', '노랑', '분홍', '회색', '초록' , '파랑', '보라', '검정', '흰색']; //색상 버튼에 들어갈 text
let customFont = ['노트 세리프 KR', '가비아 흘돋','DOS 고딕', 'HS여름물빛','프리텐다드'] //폰트 버튼에 들어갈 text

// 디버깅용으로 지정해둠. 어차피 INTRO부터 돌면 값이 바뀌기 때문에 의미 없음. 
let customResponse = {color : ['검정'] , font : ['DOS 고딕'], img : null, mood : ['깔끔한', '몽환적인', '멋있는'] , name : "이름"}; 
let cameraButton; // 카메라 버튼
let createBTN = null; // custom 화면에서 선택 완료 버튼

let capture; // 실시간 카메라
let cameraImg = null; // 사용자가 촬영한 이미지
let cameraOn = true; // 카메라 on,off 제어 용도
let howmanyCap = 0; // 카메라로 전환했다가 안 찍고 뒤로가기를 누를 때를 제어하기 위함

let c; //캔버스


// ==========================================
function setup() {
  calculateScale(); // 화면 비율 계산
  c = createCanvas(window.innerWidth, window.innerHeight);
  c.parent('p5-container'); // HTML의 main 태그 안에 캔버스 넣기
  // apiKey_num = int(random(5)) // API_KEY를 5 넣어두는 경우, 임의로 하나를 선정해서 번갈아 쓰기 위한 초기화
  
  while (geminiApiKey == null) {
    geminiApiKey = prompt("사용할 수 있는 Gemini API key를 입력하세요");
    if (geminiApiKey === null) {
      alert("입력하지 않으면 프로그램을 이용할 수 없습니다.");
    }
  }

  BASE_W = window.innerWidth;
  BASE_H_DEFAULT = window.innerHeight;
  
  // FIGMA(맥14프로 -> 현재) 화면 스케일 맞춤용
  scaleX = BASE_W / 1512;
  scaleY = BASE_H_DEFAULT / 982;

  // 그리기 모드 설정
  imageMode(CENTER);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  angleMode(DEGREES); // 회전을 도(Degree) 단위로 사용
  
  // [2단계 세부 목표 직접 입력창] - UI만 생성하고 현재는 비활성화 상태
  detailInput = createInput('');
  detailInput.parent('p5-container');
  detailInput.attribute('placeholder', '또는 직접 입력하세요.');
  detailInput.size(1314*scaleX, 79*scaleY); 
  detailInput.style('position', 'absolute');
  detailInput.style('font-size', '30px');
  detailInput.style('font-family', 'Pretendard-Bold, sans-serif'); 
  detailInput.style('color', '#000000'); 
  detailInput.style('padding-left', '10px'); 
  detailInput.style('border', '2px solid #000');
  detailInput.style('border-radius', '20px');
  detailInput.style('line-height', '79px'); // 텍스트 수직 중앙 정렬
  detailInput.style('box-sizing', 'border-box');
  detailInput.hide();

  sceneStartFrame = frameCount; // 타이머 시작점 초기화
  lastInteractionFrame = frameCount; // [추가] 초기화

  // [5단계 custom 선택지 단계] - UI만 생성하고 현재는 비활성화 상태
  
  // 이름 입력
  nameInput = createInput('');
  nameInput.attribute('placeholder', '이름을 입력하세요');
  nameInput.size(400, 50);
  nameInput.style('font-size', '24px');
  nameInput.style('text-align', 'center');
  nameInput.style('border', '2px solid #000');
  nameInput.style('border-radius', '10px');
  nameInput.hide();
  
  // DOM 버튼들; draw()에서 계속 불러오면 문제가 생기므로 setup()에서 한 번만 불러오고 숨겨놨다가 필요할 때 show()해서 씀
  // 선택 완료 버튼
  createBTN = createButton("선택 완료");
  createBTN.position(width/2 -80, 1650);
  createBTN.size(160, 60);
  createBTN.style("background-color", "#797171ff");
  createBTN.style("color", "#ffffffff");      
  createBTN.style("font-size", "20px");
  createBTN.style("border-radius", "10px");
  createBTN.style("font-family", "HS여름물빛")
  createBTN.going_next = false; // true로 바뀌면 다음 단계로

  // 무드 선택 버튼 : customMoodbuttons에 담아둠
  let totalW = width - 50
  for (let i = 0; i < customMood.length; i++) {
    let moodBTN = createButton(customMood[i]);
    moodBTN._value = customMood[i];
    let x = 20 + (i%5)*(totalW/5);
    let y = 500 + int(i/5)*70;
    moodBTN.position(x, y);
    moodBTN.size(totalW/5 - 15, 55);
    moodBTN.style("background-color", "#ffffff");
    moodBTN.style("color", "#000000"); 
    moodBTN.style('font-size', '20px');
    moodBTN.style('border-radius', '10px');
    moodBTN._ispressed = false;
    mouseOvercss(moodBTN, x, y, totalW/5 - 15, 55)
    mouseClickedcss(moodBTN, x, y,totalW/5 - 15, 55)
    moodBTN.hide()
    customMoodbuttons.push(moodBTN);
  }
 
  // 색상 선택 버튼 : customColorbuttons에 담아둠
  for (let i = 0; i < customColor.length; i++) {
    let colorBTN = createButton(customColor[i]);
    colorBTN._value = customColor[i];
    let x = 20 + (i%5)*(totalW/5);
    let y = 700 + int(i/5)*70;
    colorBTN.position(x, y);
    colorBTN.size(totalW/5 - 15, 55);
    colorBTN.style("background-color", "#ffffff");
    colorBTN.style("color", "#000000"); 
    colorBTN.style('font-size', '20px');
    colorBTN.style('border-radius', '10px');
    colorBTN._ispressed = false;
    mouseOvercss(colorBTN, x,y,totalW/5 - 15, 55)
    mouseClickedcss(colorBTN, x,y,totalW/5 - 15, 55)
    colorBTN.hide()
    customColorbuttons.push(colorBTN);
  }

  // 폰트 선택 버튼 : customFontbuttons에 담아둠
  for (let i = 0; i < customFont.length; i++) {
    let fontBTN = createButton(customFont[i]);
    fontBTN._value = customFont[i]
    let x = 20 + (i%5)*(totalW/5);
    let y = 925 + int(i/5)*70;
    fontBTN.position(x,y);
    fontBTN.size(totalW/5 - 15, 55);
    fontBTN.style("background-color", "#ffffff");
    fontBTN.style("color", "#000000"); 
    fontBTN.style('font-size', '20px');
    fontBTN.style('border-radius', '10px');
    fontBTN.style("font-family", customFont[i]);
    fontBTN._ispressed = false;
    mouseOvercss(fontBTN, x,y,totalW/5 - 15, 55)
    mouseClickedcss(fontBTN, x,y,totalW/5 - 15, 55)
    fontBTN.hide()
    customFontbuttons.push(fontBTN);
  }

  // 카메라 버튼
  cameraButton = createButton(`📷 눌러서 사진 촬영`)
  cameraButton.position(width/2 - 320, 1100);
  cameraButton.size(640, 480);
  cameraButton.style("background-color", "#ffffff");
  cameraButton.style("font-size", "22px");
  cameraButton.style("border-radius", "15px");
  mouseOvercss(cameraButton, width/2 - 320, 1100, 640, 480);
  cameraButton.hide()

  capture = createCapture(VIDEO);
  capture.size(640,480);
  capture.hide();
  pixelDensity(1);

}

// 브라우저 창 크기가 변할 때 호출되는 함수
function windowResized() {
  calculateScale();
  resizeCanvas(window.innerWidth, window.innerHeight);
}

// 1512px 기준으로 현재 화면이 몇 배율인지 계산 (S)
function calculateScale() {
  S = windowWidth / BASE_W;
  // 너무 작아지거나(0.4배) 커지는(1.0배) 것을 방지
  if (S > 1.0) S = 1.0; 
  if (S < 0.4) S = 0.4;
}

// ==========================================
// 6. Main Draw Loop (메인 루프)
// - 매 프레임(초당 60회) 실행
// ==========================================
function draw() {
  // API KEY 먼저 받기

  cursor(ARROW); // 매 프레임 커서 초기화
  drawBackground(); // 배경 그리기

  currentBaseH = BASE_H_DEFAULT; // 원래 긴 창을 그릴 생각이었으나 하나만 쓰기로 결정

  // 중앙 정렬을 위한 시작점(좌상단) 계산
  startX = (width - BASE_W * S) / 2;
  startY = (height - currentBaseH * S) / 2;

  // ----------------------------------------------------
  // 좌표계 변환 (Matrix Transformation)
  // 이 구간 안에서는 Figma의 1512px 좌표를 그대로 사용 가능

  push();
  translate(startX, startY);
  scale(S);

  // [화면 전환 슬라이드 효과] - 장면 시작 후 0.5초간 살짝 내려옴
  let slideOffset = 0;
  let elapsed = frameCount - sceneStartFrame;
  if (elapsed < 30) { 
    let t = elapsed / 30;
    slideOffset = (1 - t) * (1 - t) * -50; 
  }
  translate(0, slideOffset);

  // [상태 머신 (State Machine)] - 현재 단계에 맞는 함수 호출
  switch (currentState) {
    case SCENE.INTRO:        drawIntro(); break;
    case SCENE.INTRO_MSG_1:  drawIntroMsg1(); break;
    case SCENE.REFLECTION:   drawReflection(); break;
    case SCENE.INTRO_MSG_2:  drawIntroMsg2(); break;
    case SCENE.INTRO_MSG_3:  drawIntroMsg3(); break;
    case SCENE.GOAL:         drawGoalSelect(); break;
    case SCENE.DETAIL:       drawDetailSelect(); break;
    case SCENE.LOAD_LLM:     drawLLMLoading(); break;
    case SCENE.SENTENCE:     drawSentenceSelect(); break;
    case SCENE.CUSTOM:       drawCustomSetup(); break;
    case SCENE.CAMERA:       camera_on(); break;
    case SCENE.LOAD_STICKER: drawStickerLoading(); break;
    case SCENE.DECO:         drawDecoration(); break;
    case SCENE.RESULT:       drawResult(); break;
  }
  
  // [디버그용 테두리] - 작업 영역 확인용 빨간 테두리 (배포 시 주석 처리  - 완료)
  // noFill(); stroke(255, 0, 0, 100); strokeWeight(2);
  // rectMode(CORNER);
  // // rect(0, 0, BASE_W, (currentState === SCENE.DECO) ? BASE_H_TALL : BASE_H_DEFAULT);
  // rect(0, 0, BASE_W, BASE_H_DEFAULT);

  pop();

  // 좌표계 변환 끝
  // ----------------------------------------------------

  // drawSceneNumber(startX, startY); // 페이지 번호 표시 (배포 시 주석 처리  - 완료)

  // 일부 화면에서만 뒤로 가기, 처음으로 버튼 보여주기
  if ([1,2,4,5,100,7].includes(currentState)) {
    drawNavButtons();
  }

  // 사용자 비활동 체크
  if (currentState !== SCENE.INTRO) {
    checkInactivity();
  }

}

// ==========================================
// 7. 씬별 그리기 함수 (Scene Functions)
// ==========================================

// 배경 그리기 (테마별 그라데이션 적용)
function drawBackground() {
  let gColors;
  if (currentState <= SCENE.INTRO_MSG_3) {
    gColors = THEME_GRADIENTS.intro;
  } else {
    gColors = THEME_GRADIENTS[userData.appTheme] || THEME_GRADIENTS.intro;
  }
  setGradient(0, 0, width, height, color(gColors[0]), color(gColors[1]), 1); 
}

// 페이지 번호 표시 - 배포시 주석처리되어 활용되지 않음
function drawSceneNumber(startX, startY) {
  let showMarker = (currentState >= SCENE.INTRO_MSG_1 && currentState <= SCENE.INTRO_MSG_3) || 
                   currentState === SCENE.GOAL || 
                   currentState === SCENE.DETAIL;
  
  if (showMarker) {
    let targetX = startX + 1405 * S;
    let targetY = startY + 56 * S;
    push();
    if (assets.fonts.notoserifkr) textFont(assets.fonts.notoserifkr);
    textSize(30); 
    fill(0); noStroke(); textAlign(RIGHT, TOP); 
    let label = "0";
    if (currentState === SCENE.GOAL) label = "1";
    if (currentState === SCENE.DETAIL) label = "2"; 
    
    text(label, targetX, targetY);
    pop();
  }
}

// [0] 인트로
function drawIntro() {
  push(); rectMode(CORNER); imageMode(CORNER); textAlign(LEFT, TOP);
  // 배경 컨페티
  push(); translate(680*scaleX, 440*scaleY); rotate(0); imageMode(CENTER); 
  if(assets.ui.confetti) image(assets.ui.confetti, 0, 0, 1393.57*scaleX, 1035.45*scaleY); pop();
  
  // 박스 둥둥
  let floatY = sin(frameCount * 3) * 10; 
  if(assets.ui.box) image(assets.ui.box, 0, 35 + floatY, 868, 585);
  
  // 텍스트
  fill(0); textSize(30);
  if (assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light); else textStyle(NORMAL); 
  text("당신에게 꼭 맞는 문학 문장을 활용한,", 900*scaleX, 580*scaleY - 20);
  textSize(80); 
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit); else textStyle(BOLD); 
  text("2026 시즌 그리팅 만들기", 642*scaleX, 624*scaleY);
  textStyle(NORMAL); textFont('sans-serif'); 
  
  // 풍선
  push(); translate(1421.64*scaleX, 706.38*scaleY + floatY * 0.5); rotate(0); imageMode(CENTER);
  if(assets.ui.balloonRed) image(assets.ui.balloonRed, 0, 0, 65.26*scaleX, 142.77*scaleY); pop();
  if(assets.ui.balloonGreen) image(assets.ui.balloonGreen, 1334*scaleX, 704.39*scaleY + floatY * 0.7, 103.99*scaleX, 206.24*scaleY);
  
  // 시작하기 버튼 : intro 화면에서는 줄글로 구현했으나 이후 이를 바탕으로 function 제작 후 활용;
  let btnX = 1108*scaleX; let btnY = 809*scaleY; let btnW = 226*scaleX; let btnH = 68;
  let startX = (width - BASE_W * S) / 2; let startY = (height - BASE_H_DEFAULT * S) / 2;
  let localMX = (mouseX - startX) / S; let localMY = (mouseY - startY) / S;
  let isHover = (localMX > btnX && localMX < btnX + btnW && localMY > btnY && localMY < btnY + btnH);
  
  push();
  if (isHover) {
    cursor(HAND); translate(btnX + btnW/2, btnY + btnH/2); scale(1.05); translate(-(btnX + btnW/2), -(btnY + btnH/2));
    stroke(0); strokeWeight(3); fill('#33C565'); 
  } else { stroke(0); strokeWeight(2); fill('#43E67C'); }
  rect(btnX, btnY, btnW, btnH, 20);
  noStroke(); fill(0); textSize(35); textAlign(CENTER, CENTER); 
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit); else textStyle(BOLD);
  text("시작하기", btnX + btnW/2, btnY + btnH/2); pop();
  
  if (isHover && mouseIsPressed && !window.isClicking) {
     window.isClicking = true; changeScene(SCENE.INTRO_MSG_1); setTimeout(() => window.isClicking = false, 300);
  }
  pop(); 
}

// [0-1] 인트로 메시지 1
function drawIntroMsg1() {
  textAlign(LEFT, TOP); fill(0);
  if (assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light); else textStyle(NORMAL);
  textSize(35); text("벌써 2025년이 저물어가요!", 98, 390);
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit); else textStyle(BOLD);
  textSize(70); text("당신의 지난 한 해는 어땠나요?", 98, 451);
  textFont("sans-serif"); textAlign(CENTER, CENTER); autoTransition(SCENE.REFLECTION, 3);
}

// [0-2] 키워드 선택
function drawReflection() {
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(40); fill(0); textAlign(CENTER, TOP);
  text("1년을 돌아보고, 어울리는 키워드 1~3가지를 골라보세요.", BASE_W/2, 58*scaleY);
  
  // 키워드 그리드 배치
  let cols = 5; let gapX = 260*scaleX; let gapY = 180*scaleY; let floatY = sin(frameCount * 4) * 5; 
  for (let i = 0; i < KEYWORDS_2025.length; i++) {
    let c = i % cols; let r = Math.floor(i / cols);
    let x = 240*scaleX + c * gapX; let y = 250*scaleY + r * 200 * scaleY + floatY; 
    let kw = KEYWORDS_2025[i];
    let isSelected = userData.keywords2025.includes(kw);
    let bgCol = KEYWORD_COLORS[i];

    // 자글자글 원 그리기 호출 : 선택된 요소는 userData.keywords2025에 저장하여 다음 화면에서 다시 활용
    drawRoughEllipse(x, y, 152*scaleX, 132*scaleY, bgCol, isSelected, kw, () => {
      if (isSelected) userData.keywords2025 = userData.keywords2025.filter(k => k !== kw);
      else if (userData.keywords2025.length < 3) userData.keywords2025.push(kw);
    });
  }
  if (userData.keywords2025.length > 0) {
    drawSolidBtn(633*scaleX, 848*scaleY, 246*scaleX, 82, "선택 완료", () => changeScene(SCENE.INTRO_MSG_2), 20);
  }
}

// [0-3] 메시지 2
function drawIntroMsg2() {
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(65); fill(0); textAlign(CENTER, TOP);
  text("2025년을 보내셨군요,", BASE_W/2, 491); 
  
  // 앞서 [0-2]에서 선택한 키워드 보여주기
  let count = userData.keywords2025.length;
  let y = 222; let floatY = sin(frameCount * 4) * 5; 
  let positions = [];
  if (count === 1) positions = [BASE_W/2];
  else if (count === 2) positions = [BASE_W/2 - 250, BASE_W/2 + 250];
  else positions = [BASE_W/2 - 400, BASE_W/2, BASE_W/2 + 400];
  for (let i = 0; i < count; i++) {
    let originalIdx = KEYWORDS_2025.indexOf(userData.keywords2025[i]);
    let col = KEYWORD_COLORS[originalIdx] || "#FFF";
    drawRoughEllipse(positions[i], y + floatY, 201, 173, col, false, userData.keywords2025[i], null);
  }
  autoTransition(SCENE.INTRO_MSG_3, 3);
}

// [0-4] 메시지 3
function drawIntroMsg3() {
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit); else textStyle(BOLD);
  textSize(65); fill(0); textAlign(CENTER, TOP);
  text("이제 2026년으로 넘어가볼까요?", BASE_W/2, 421); 
  autoTransition(SCENE.GOAL, 3);
}

// [1] 목표 선택(category)
function drawGoalSelect() {
  if(assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(65); fill(0); textAlign(LEFT, TOP);
  text("2026년, 무엇을 이루고 싶으신가요?", 100*scaleX, 200*scaleY);
  
  // 5개의 타원형 버튼 배치
  let f1 = sin(frameCount * 2) * 5;
  let f2 = sin(frameCount * 2 + 60) * 5;
  let f3 = sin(frameCount * 2 + 120) * 5;
  let w = 259*scaleX; let h = 214*scaleY;
  let row1Y = 500*scaleY; let row2Y = 780*scaleY;
  let centerX = BASE_W/2; let gapX = 320*scaleX; 
  
  drawGoalEllipse(centerX - gapX, row1Y + f1, w, h, "커리어", "꿈이 현실이\n되는 시간", THEME_GRADIENTS.blue[0], 'blue', 'career');
  drawGoalEllipse(centerX, row1Y + f2, w, h, "여유", "소란한 세상 속\n나 돌보기", THEME_GRADIENTS.yellow[0], 'yellow', 'relax');
  drawGoalEllipse(centerX + gapX, row1Y + f3, w, h, "모험", "낯선 곳으로의\n담대한 걸음", THEME_GRADIENTS.purple[0], 'purple', 'adventure');
  drawGoalEllipse(centerX - gapX/2, row2Y + f1, w, h, "사랑", "너를 통해\n알아가는 나", THEME_GRADIENTS.red[0], 'red', 'love');
  drawGoalEllipse(centerX + gapX/2, row2Y + f2, w, h, "관계", "함께의 미학에\n대하여", THEME_GRADIENTS.green[0], 'green', 'relation');
}

// [2] 세부 목표 선택
function drawDetailSelect() {
  // 캔버스가 약간 지연되며 아래로 내려오게 설정되어 있는데 (draw 앞부분 참고) 
  // 때문에 직접 입력 버튼(DOM)이 먼저 갑자기 튀어나와서 조금 지연시키고자 함
  detail_input_show +=1 

  // 0. 선택 안내 문구 그리기 - Y좌표가 다 다름
  const guideYPositions = {
    'career': 161,
    'love': 150,
    'relax': 150,
    'relation': 164,
    'adventure': 155
  };

  let guideY = guideYPositions[userData.goalCategory] || 100; // 없으면 기본값 100

  if (assets.fonts.pretendard_semibold) textFont(assets.fonts.pretendard_semibold);
  textSize(28); fill(0); textAlign(LEFT, BOTTOM);
  text("당신의 상황과 제일 잘 맞는 세부 목표를 선택해주세요.", 91 * scaleX, guideY * scaleY-5);

  if(assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(65); fill(0); textAlign(LEFT, TOP);
  let slogan = userData.goalSlogan.replace(/\n/g, " ");
  text(`${userData.goalLabel}: ${slogan}`, 91*scaleX, guideY*scaleY + 5);

  // 1. 스티커 배치 (Back) : 임의 지정 -> inflow에서 불러옴
  switch(userData.goalCategory) {
    case 'career': 
      drawStickerWithShadow(assets.stickers.inflow['buttons_4'], 126*scaleX, 790*scaleY, 108*scaleX, 107*scaleY);
      drawStickerWithShadow(assets.stickers.inflow['buttons_3'], 45*scaleX, 737*scaleY, 81*scaleX, 79*scaleY);
      break;
    case 'relax': 
      drawStickerWithShadow(assets.stickers.inflow['buttons_6'], 772*scaleX, 79*scaleY, 123*scaleX, 125*scaleY);
      drawStickerWithShadow(assets.stickers.inflow['buttons_8'], 862*scaleX, 145*scaleY, 94*scaleX, 94*scaleY);
      break;
    case 'relation': 
      drawStickerWithShadow(assets.stickers.inflow['buttons_1'], 789*scaleX, 122*scaleY, 80*scaleX, 80*scaleY);
      drawStickerWithShadow(assets.stickers.inflow['buttons_4'], 879*scaleX, 202*scaleY, 70*scaleX, 70*scaleY);
      break;
    case 'adventure': 
      drawStickerWithShadow(assets.stickers.inflow['buttons_5'], 258*scaleX, 781*scaleY, 64*scaleX, 63*scaleY);
      drawStickerWithShadow(assets.stickers.inflow['buttons_2'], 336*scaleX, 832*scaleY, 92*scaleX, 92*scaleY);
      break;
  }

  // 2. 선택지 버튼 그리기
  let options = DETAIL_OPTIONS[userData.goalCategory] || [];
  let isThree = (options.length === 3);
  let yPositions = isThree ? [367*scaleY, 469*scaleY, 574*scaleY] : [305*scaleY, 407*scaleY, 512*scaleY, 617*scaleY];

  for(let i=0; i<options.length; i++) {
    let isSelected = (userData.goalDetail === options[i] && !userData.isDirectInput);
    drawOptionBtn(91*scaleX, yPositions[i], 1314*scaleX, 79*scaleY, options[i], isSelected, () => {
      userData.goalDetail = options[i]; userData.isDirectInput = false; detailInput.value("");
    });
  }

  if (yPositions.length == 3) { 
    push();stroke(0); strokeWeight(1);
    fill(255);rectMode(CORNER); rect(91*scaleX, 679*scaleY, 1314*scaleX, 79*scaleY, 20); 
    fill(200); noStroke(); textFont(assets.fonts.pretendard_bold); textAlign(LEFT, CENTER); textSize(30); text('또는 직접 입력하세요',91*scaleX + 30, 679*scaleY + 79*scaleY/2 - 5);pop();
  } else {
    push(); stroke(0); strokeWeight(1);
    fill(255); rectMode(CORNER); rect(91*scaleX, 722*scaleY, 1314*scaleX, 79*scaleY, 20); 
    fill(200); noStroke(); textFont(assets.fonts.pretendard_bold); textAlign(LEFT, CENTER); textSize(30); text('또는 직접 입력하세요',91*scaleX + 30, 722*scaleY + 79*scaleY/2 - 5);pop();}
  
  // 3. 직접 입력 버튼
  let directBtnY = isThree ? 679*scaleY : 722*scaleY; // 3개면 679, 4개면 722
  detailInput.position(startX + 91*scaleX, startY + directBtnY);
  if (detail_input_show >= 50){
  detailInput.show();}
  if (detailInput.value() != '') {
    userData.goalDetail = detailInput.value();}

  // 4. 스티커 배치 (Front) : 임의 지정 -> inflow에서 불러옴
  switch(userData.goalCategory) {
    case 'career': 
      drawStickerWithShadow(assets.stickers.inflow['butterfly_default_4'], 998*scaleX, 56*scaleY, 385*scaleX, 385*scaleY, 0);
      break;
    case 'love': 
      drawStickerWithShadow(assets.stickers.inflow['heart_1'], 1056*scaleX, 56*scaleY, 283.98*scaleX, 257.14*scaleY, -17.85);
      drawStickerWithShadow(assets.stickers.inflow['heartbutton_1'], 206*scaleX, 758*scaleY, 256.7*scaleX, 144.3*scaleY, 11);
      break;
    case 'relax': 
      drawStickerWithShadow(assets.stickers.inflow['lamb_default'], 1162*scaleX, 552*scaleY, 219*scaleX, 358*scaleY);
      break;
    case 'relation': 
      drawStickerWithShadow(assets.stickers.inflow['hug_bear_1'], 1103*scaleX, 604*scaleY, 225*scaleX, 315*scaleY);
      break;
    case 'adventure': 
      drawStickerWithShadow(assets.stickers.inflow['horse_red_1'], 1003*scaleX, 39*scaleY, 425*scaleX, 425*scaleY);
      break;
  }

  // 5. 완료 버튼
  let btnColor = FINISH_BTN_COLORS[userData.goalCategory] || '#FFFFFF';
  let isValid = (userData.goalDetail !== "" ); // 입력값이 들어가면 완료 버튼 활성화(선택, 직접 입력 상관 x)
  
  if (isValid) {
    let finishBtnY = directBtnY + 120*scaleY; // 입력창 아래에 배치
    drawFinishBtn(633*scaleX, finishBtnY, 246*scaleX, 82, "선택 완료", color(btnColor), () => {
      // LLM 호출
      generateContent(userData)
      
      // DOM 버튼 숨기기
      detailInput.hide();
      detailInput.value("");
      
      // 다음 화면에서 띄울 스티커 테마 다르게 다섯개 뽑기
      let already_theme = [];
      let ypos = [120, 270, 400, 350, 450];
      let xpos = [130, BASE_W/2 + 400, BASE_W/2 - 100, 200, BASE_W - 250];
      for (i=0;i<5;i++){
      let stickers_theme = Object.keys(customStickers);
      let stiker_theme_int = int(random(stickers_theme.length))
      while (already_theme.includes(stiker_theme_int)) {
        stiker_theme_int = int(random(stickers_theme.length));
      }
      let stiker_theme_name = stickers_theme[stiker_theme_int];
      let stiker_image_int = int(random(customStickers[stiker_theme_name]));
      let stiker_info = {"image" : assets.stickers[stiker_theme_name][stiker_image_int],"x" : xpos[i], "y" : ypos[i], "w" : random(100,150), "xspeed" : 1}
      floatingSticker_list.push(stiker_info)}
      changeScene(SCENE.LOAD_LLM);
    });
  }
}

// [3] LLM 로딩
function drawLLMLoading() {
  // 스티커 둥둥
  for (let i=0; i< floatingSticker_list.length;i++) {
    let infos = floatingSticker_list[i];
    let floatY = sin(frameCount * 3 * (i+1)) * 10; 
    image(infos.image, infos.x, infos.y + floatY, infos.w, infos.w)
    if (floatingSticker_list[i].x >= BASE_W - floatingSticker_list[i].w/2) {
      floatingSticker_list[i].xspeed = -1;
    } else if (floatingSticker_list[i].x <= floatingSticker_list[i].w/2) {
      floatingSticker_list[i].xspeed = 1;
    } 

    floatingSticker_list[i].x += floatingSticker_list[i].xspeed;

  }

  // 문구
  textAlign(CENTER, TOP); fill(0);
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(60);
  text("당신에게 어울리는 문장을 찾고 있습니다.", BASE_W/2, 593 * scaleY);

  if (assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light);
  textSize(35);
  text("잠시만 기다려주세요.", BASE_W/2, 751 * scaleY);

  

  // 로딩 애니메이션
  let centerX = 652 * scaleX + (104 * scaleX); // 652 + 208/2
  let centerY = 317 * scaleY + (104 * scaleY); // 317 + 208/2

  push();
  translate(centerX, centerY); 
  for (let i = 0; i < 8; i++) {
    push();
    rotate(i * 45);    // 0도, 45도, 90도... 배치
    translate(40, 0);  // 중심에서 40만큼 떨어진 곳
    
    let alphaStep = (int(frameCount / 5) + i) % 8; 
    let alpha = map(alphaStep, 0, 7, 50, 255); // 투명도 변화

    fill(160, alpha); 
    noStroke();
    rect(0, -6, 40, 12, 6); // 둥글고 긴 막대
    pop();
  }
  pop();

  // LLM에서 결과를 잘 받아온다면
  if (outLoop && !modelingLLM && modelMessage != null) {
    recommendedSentences = parsing(modelMessage);
    outLoop = false;
    isDataLoaded = true;
    userData.llmResult = recommendedSentences
  }
  // 오류가 나는 경우 -> api 다른 걸로 바꿔서 한 번 더 실행
  if (api_error) {
    outLoop = true;
    modelingLLM = false;
    gemini_again = true;
    api_error = false;
    console.log('api error');
    geminiApiKey = prompt("사용할 수 있는 Gemini API key를 입력하세요")
    if (geminiApiKey == null) {
      alert("입력하지 않으면 프로그램을 이용할 수 없습니다.");
      noLoop();
    }
    generateContent(userData);
  }

  // 백엔드에서 데이터가 로드되면(isDataLoaded === true) 다음 단계로 이동
  if (isDataLoaded) { 
     changeScene(SCENE.SENTENCE);
  }

}

// [4] 문장 선택
function drawSentenceSelect() {
  // 지시 문구
  push();textSize(60); textAlign(CENTER, BOTTOM); fill(0); textFont(assets.fonts.hsyeolummulbit); text("당신을 위한 새해의 문장", BASE_W/2, 150*scaleY);
  textSize(25); textAlign(CENTER, TOP); fill(0); textFont(assets.fonts.pretendard_light); text("이 중 하나의 문장을 선택해주세요.", BASE_W/2, 150*scaleY + 50);pop();
  
  // 버튼 안에 문장이 잘 담기게 하기 위한 slicing을 한 번만 진행하기 위하여 boolean 변수 활용
  if (slicingFor) {
  // list_ 는 선택지 화면에 띄우기 위한 용도로 '.','.' 글자수 18자 내외로 제한하여 줄바꿈한다.
  list_ =  userData.llmResult ? structuredClone(userData.llmResult) : [{"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
      {"content": "새는 알에서 나오려고 투쟁한다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다.", "book": "데미안", "author": "헤르만 헤세"},
      {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}];

  // list_result는 마지막 결과물을 만들 때 담기 위한 줄바꿈으로, '.'','로만 줄바꿈한다.
  list_result = userData.llmResult ? structuredClone(userData.llmResult) :  [{"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
      {"content": "새는 알에서 나오려고 투쟁한다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다.", "book": "데미안", "author": "헤르만 헤세"},
      {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}];
  
  // 줄바꿈 로직
  for (let i=0; i<3;i++) {
    let origin_sentence = list_[i]["content"]; let oldt = 0; let newt = 0
    let orgin_ = [];
    
    while(newt<=origin_sentence.length) {
      if (origin_sentence[newt] == '.' || origin_sentence[newt] == ',') {
        orgin_.push(origin_sentence.substring(oldt,newt+1));
        oldt = newt+1;
        newt = newt+1;
    } else {newt = newt+1}
    }
    if (oldt != origin_sentence.length) {
      orgin_.push(origin_sentence.substring(oldt,origin_sentence.length+1))
    }
    new_result = '';

    for (idx=0;idx<orgin_.length;idx++) {
      if (idx != orgin_.length-1) { 
        new_result += orgin_[idx] + '\n'
      } else {new_result += orgin_[idx]}
    }

    list_result[i]["content"] = new_result;
    console.log(new_result);

    let new_list = [];
    for (elements=0;elements<orgin_.length;elements++) {
        let ot = 0;
        let nt = 22;
        let lookup = orgin_[elements];
        while (nt < lookup.length && nt != 0 ) {
          if (lookup[nt] == ' ') {
          new_list.push(lookup.substring(ot, nt));
            ot = nt +1;
            nt = nt + 22;
        }
        else {nt = nt - 1}
        }
      new_list.push(orgin_[elements].substring(ot, lookup.length));
      }
    
    let new_ver ='';

    for (idx=0;idx<new_list.length;idx++) {
      if (idx != new_list.length-1) { 
        new_ver += new_list[idx] + '\n'
      } else {new_ver += new_list[idx]}
    }

    list_[i]["content"] = new_ver }
    slicingFor = !slicingFor // 한 번 줄바꾸면 slicingFor을 false로 바꿔, 매 화면 계속 줄바꿈 내용이 바뀌지 않도록 함

}
  // 선택지 버튼
  drawCardBtn(350*scaleX, 550*scaleY, 400*scaleX, 300*scaleY, list_[0], () => selectSentence(list_result[0]));
  drawCardBtn(BASE_W/2, 550*scaleY, 400*scaleX, 300*scaleY, list_[1], () => selectSentence(list_result[1]));
  drawCardBtn(1162*scaleX, 550*scaleY, 400*scaleX, 300*scaleY, list_[2], () => selectSentence(list_result[2]));
}

// [5] 커스텀 화면
// userDeco.js 에서 drawCustomSetup() 를 정의함


// [6] 스티커 생성 로딩
function drawStickerLoading() {
  // 실제로 뭔가 이루어지지는 않음. 다음 단계로 넘어가기 위한 대기 화면 용도
  // 스티커 강조를 위한;

  // 로딩 애니메이션
  let centerX = 652 * scaleX + (104 * scaleX); // 652 + 208/2
  let centerY = 317 * scaleY + (104 * scaleY); // 317 + 208/2

  push();
  translate(centerX, centerY); 
  for (let i = 0; i < 8; i++) {
    push();
    rotate(i * 45);    // 0도, 45도, 90도... 배치
    translate(40, 0);  // 중심에서 40만큼 떨어진 곳
    
    let alphaStep = (int(frameCount / 5) + i) % 8; 
    let alpha = map(alphaStep, 0, 7, 50, 255); // 투명도 변화

    fill(160, alpha); 
    noStroke();
    rect(0, -6, 40, 12, 6); // 둥글고 긴 막대
    pop();
  }
  pop();


  textSize(50); fill(0); textAlign(CENTER, CENTER); textFont(assets.fonts.hsyeolummulbit);
  text("어울리는 스티커를 제작중입니다.", BASE_W/2, 593*scaleY);
  textSize(35); fill(0); textAlign(CENTER, CENTER); textFont(assets.fonts.pretendard_reg);
  text("잠시만 기다려주세요.", BASE_W/2, 751*scaleY);
  if(frameCount - sceneStartFrame > 90) changeScene(SCENE.DECO); // 1.5초
}

// [7] 꾸미기 화면
function drawDecoration() {

  //배경 및 기본 프레임
  textSize(60); fill(0); textAlign(CENTER, CENTER); 
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(55);
  text("스티커를 드래그해서 원하는 대로 꾸며보세요!", BASE_W/2, 95*scaleY);
  
  let frameY = scaleY*500;
  if (customResponse && assets.bg[customResponse.color]) {
      drawImage2x_bg(assets.bg[customResponse.color], BASE_W/2, frameY);
      drawImage2x(assets.ui.macFrame, BASE_W/2, frameY - scaleY*assets.bg[customResponse.color].height/4);
  }
  drawImage4x(assets.ui.bgdots, BASE_W/2-100, frameY-scaleY*50);

  // 타이틀, 텍스트 정보
  textSize(17); 
  if(assets.fonts.pretendard_bold) textFont(assets.fonts.pretendard_bold);
  textAlign(CENTER, CENTER);
  if(customResponse.name) text(`${customResponse.name}님을 위한 2026년 시즌그리팅`, BASE_W/2, frameY - scaleY*assets.bg[customResponse.color].height/4);

  // 사용자 선택지에 맞게 배경색, 폰트 꺼내오기, 타이틀 꺼내오기
  if (pick_title_mood) {
    let moods = customResponse.mood;
    if(moods.length == 1) { title_mood = moods[0]; } 
    else { let random_title = int(random(0,moods.length)); title_mood = moods[random_title]; }
    pick_title_mood = !pick_title_mood;
  }
  let title_stk_load = customMoodinEng[title_mood];
  if(assets.titles[title_stk_load]) {
      push(); imageMode(CORNER);
      image(assets.titles[title_stk_load], BASE_W/2 - scaleX*430, frameY-scaleY*290 + 40);
      
      let content_font_loas = customFontinEng[customResponse.font[0]];
      let contentColor = (customResponse.color[0] == '검정') ? 255 : 0;
      
      textSize(25); fill(contentColor); textAlign(RIGHT, BOTTOM); 
      if(assets.fonts[content_font_loas]) textFont(assets.fonts[content_font_loas]);
      text(userData.selectedSentence.content, BASE_W/2 + scaleX*assets.ui.macFrame.width/4 - scaleX*20, frameY+scaleY*150 + 20);
      
      textSize(15); fill(contentColor); textAlign(RIGHT, TOP); 
      if(assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light);
      text(`- ${userData.selectedSentence.author} <${userData.selectedSentence.book}>`, BASE_W/2 + scaleX*assets.ui.macFrame.width/4 - scaleX*20, frameY+scaleY*170 + 30);
      pop();
  }

  // 화면에 보여줄 20개 스티커를 뽑는 로직
  // 한 번만 뽑고, 계속 똑같은 스티커 사용
  if (pick_stk_candidates) {
     let moods = customResponse.mood;
     let group_count = moods.length;
     let a = int(20/group_count);
     let now = 0;
     for (let i =0; i<group_count-1;i++) {
       let cuts = []; // 중복없이 나오도록 지정
       let mood_name = customMoodinEng[moods[i]];
       for (let t=0; t<a;t++) {
         let num = int(random(0, customStickers[mood_name]));
         while (cuts.includes(num)) { num = int(random(0, customStickers[mood_name])); };
         cuts.push(num);
         let find_stk = assets.stickers[mood_name][num];
         let obj;
         if (now < 5) {obj = {x: 60, y: scaleY*(200 + now*130), width: 80, height: scaleY*80, angle : 0} } 
         else if (now <10) {obj = {x: 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0}}
         else if (now < 15) { obj = {x: BASE_W - 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0} }
         else if (now < 20) { obj = {x: BASE_W - 60, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0} }
         let new_cand = {sticker_img : find_stk, info : obj};
         candidates.push(new_cand);
         now += 1;
       }
     }
     let cuts = [];
     let mood_name = customMoodinEng[moods[group_count-1]];
     let rest = 20 - (group_count-1)*a;
     for (let t=0; t<rest;t++) {
       let num = int(random(0, customStickers[mood_name]));
       while (cuts.includes(num)) { num = int(random(0, customStickers[mood_name])); }
       cuts.push(num);
       let find_stk = assets.stickers[mood_name][num];
       let obj;
       if (now < 5) {obj = {x: 60, y: scaleY*(200 + now*130), width: 80, height: scaleY*80, angle : 0} } 
       else if (now <10) {obj = {x: 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0}}
       else if (now < 15) { obj = {x: BASE_W - 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0} }
       else if (now < 20) { obj = {x: BASE_W - 60, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0} }
       let new_cand = {sticker_img : find_stk, info : obj};
       candidates.push(new_cand);
       now += 1;
     }
     pick_stk_candidates = !pick_stk_candidates;
  }


  // 사용자가 사진을 찍은 경우에만 프레임과 함께 불러옴
  if (customResponse.img != null) {
    imageMode(CENTER);
    image(customResponse.img, BASE_W/2 + assets.ui.macFrame.width/4 - 148, frameY-100, 248.15, 182.1);
    image(assets.ui.photoFrame, BASE_W/2 + assets.ui.macFrame.width/4 - 150, frameY-100, 279.39, 222.27);
  }

  // 스티커 그리기
  for (let i=0;i<20;i++) {
    if(candidates[i]) {
        push();
        let sticker_draw = candidates[i];
        translate(sticker_draw.info.x, sticker_draw.info.y);
        rotate(sticker_draw.info.angle);
        image(sticker_draw.sticker_img, 0,0, sticker_draw.info.width, sticker_draw.info.height) 
        pop();
    }
  }

  // 스티커 조작 (팝업 없을 때만 표시)
  if (!showConfirmPopup && choose_now != -1 && candidates[choose_now]) {
      let stk = candidates[choose_now];
      // 캔버스 밖으로 나가거나 팔레트 영역에 있으면 조작 UI(box) 안 띄우는 조건 유지
      if (stk.info.x != 180 && stk.info.x != 60 && stk.info.x != BASE_W - 180 && stk.info.x != BASE_W - 60) {
          push();
          
          //box
          translate(stk.info.x, stk.info.y);
          rotate(stk.info.angle);
          noFill(); stroke(220); strokeWeight(2); rectMode(CENTER);
          rect(0,0, stk.info.width + 10, stk.info.height + 10);
          
          // 삭제 버튼
          fill(255, 0, 0); noStroke();
          let bx = 0 + stk.info.width / 2; let by = 0 - stk.info.height / 2;
          circle(bx + 10, by - 10, 20); fill(255); textSize(10); text('X', bx + 10, by - 10);
          
          // 크기 조정 버튼
          fill(0, 255, 0);
          let sx = 0 + stk.info.width / 2; let sy = 0 + stk.info.height / 2;
          circle(sx + 10, sy + 10, 20); fill(255); textSize(10); text('↔', sx + 10, sy + 10);

          // 본래 rotate 기능을 의도하고 작성했던 코드이기에 roate가 없는 지금 단순화해도 되나 잘 동작하므로 그대로 사용
          let dx = mouseX - stk.info.x; let dy = mouseY -stk.info.y;
          let rotatedX = cos(-stk.info.angle)*dx - sin(-stk.info.angle)*dy;
          let rotatedY = sin(-stk.info.angle)*dx + cos(-stk.info.angle)*dy;
          
          // x 버튼이 눌리면
          let d_x = dist(rotatedX, rotatedY, bx + 10, by - 10);
          if (mouseIsPressed && d_x <= 20) {
             candidates[choose_now].info.angle = 0;
             candidates[choose_now].info.width = 80;
             candidates[choose_now].info.height = scaleY*80;
             // 원래 위치 복귀 로직
             if ( choose_now <5 ) {candidates[choose_now].info.x = 60; candidates[choose_now].info.y = scaleY*(200 + choose_now*130) }
             else if (choose_now <10) {candidates[choose_now].info.x = 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
             else if (choose_now < 15) {candidates[choose_now].info.x = BASE_W - 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
             else if (choose_now < 20) {candidates[choose_now].info.x = BASE_W - 60; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
             choose_now = -1;
          }

          // resize 버튼이 눌리면 -> 세밀한 동작은 mousePressed, mouseDragged, mouseReleased에 구현
          let d_s = dist(rotatedX, rotatedY, sx + 10, sy + 10);
          if (mouseIsPressed && d_s <=20) { resize_index = choose_now;}
          pop();
        
          
  }
  }

  // 결과 저장 및 이동
  if (last_step) {
      result = get(BASE_W/2-scaleX*assets.ui.macFrame.width/4, 
                   frameY - scaleY*assets.ui.macFrame.height/4 - scaleY*assets.bg[customResponse.color].height/4, 
                   scaleX*assets.ui.macFrame.width/2, 
                   scaleY*assets.bg[customResponse.color].height/2);
      changeScene(SCENE.RESULT);
  }

  // 제작 완료 버튼 -> 팝업 트리거, box가 보이고 있다면 제거
  let btnColor = FINISH_BTN_COLORS[userData.goalCategory] || '#FFFFFF';
  drawFinishBtn(BASE_W/2 - 150*scaleX, 880*scaleY - 40, 300*scaleX, 80, "제작 완료", color(btnColor), () => {choose_now = -1;
    showConfirmPopup = true;})

  // 확정 팝업
  if (showConfirmPopup) {
    let cx = BASE_W / 2;
    let cy = 500 * scaleY;

    push();
    rectMode(CENTER);

    // 그림자
    drawingContext.shadowOffsetX = 10;
    drawingContext.shadowOffsetY = 10;
    drawingContext.shadowBlur = 4;
    drawingContext.shadowColor = 'rgba(0, 0, 0, 0.25)';

    // 박스
    fill('#FF968F'); 
    stroke(0); strokeWeight(1);
    rect(cx, cy, 366 * scaleX, 210 * scaleY, 14);

    // 그림자 해제
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
    drawingContext.shadowBlur = 0;

    // 질문 텍스트
    fill(0); noStroke(); textAlign(CENTER, CENTER);
    if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
    textSize(28);
    text("이대로 확정하시겠습니까?", cx, cy - 30 * scaleY);

    // 버튼
    let btnW = 100 * scaleX;
    let btnH = 60 * scaleY;
    let btnY = cy + 40 * scaleY;
    
    // 예 버튼
    let yesX = cx - 70 * scaleX; 
    drawPopupBtn(yesX, btnY, btnW, btnH, "예", () => {
      showConfirmPopup = false;
      last_step = true;
    });

    // 아니오 버튼
    let noX = cx + 70 * scaleX;
    drawPopupBtn(noX, btnY, btnW, btnH, "아니오", () => {
      showConfirmPopup = false;
    });

    pop();
  }
}


// [8] 결과 화면
function drawResult() {
  // 문구
  textSize(50); fill(0); textFont(assets.fonts.hsyeolummulbit); text("당신을 위한 시즌그리팅이 완성되었습니다!", BASE_W/2, 100*scaleY);
  image(result, BASE_W/2, 500*scaleY);
  
  // 버튼
  drawFinishBtn(BASE_W/2 - 300, 850*scaleY, 250, 70, "처음으로", "#A6E5A6", () => {
  resetService();
  userData.keywords2025 = [];
  changeScene(SCENE.INTRO);
  });
  drawFinishBtn(BASE_W/2 + 50, 850*scaleY, 250, 70, "QR 다운", "#95DEF2", () => {
    // QR
    saveAndGenerateQR(result);
  });
}

// ==========================================
// 8. 마우스 이벤트 제어
// ==========================================


// 마우스 누를 때
function mousePressed() {

  lastInteractionFrame = frameCount; // 움직임이 없을 때 경고창을 띄우기 위한 카운트 다운 리셋

  if (currentState == SCENE.DECO) {
    if (showConfirmPopup) return; // 팝업
    // 각 스티커를 for문으로 돌면서 마우스가 스티커를 클릭했는지의 여부를 확인
    for (let idx = 0; idx<20;idx++) { 
      let checking_stk = candidates[idx];
      let x = checking_stk.info.x;
      let y = checking_stk.info.y;
      let w = checking_stk.info.width;
      let h = checking_stk.info.height;
      let angle = checking_stk.info.angle;
      let dx = mouseX - x;
      let dy = mouseY - y;
      let rotatedX = cos(-angle) * dx - sin(-angle) * dy;
      let rotatedY = sin(-angle) * dx + cos(-angle) * dy;
      if (rotatedX >= -w/2 && rotatedX <= w/2 && rotatedY >= -h/2 && rotatedY <= h/2) {
        drag_now = idx;
        choose_now = idx;
        break;
      }
    }
  }

  // 뒤로가기, 처음으로 버튼을 눌렀을 때 동작
  if ([1,2,4,5,100,7].includes(currentState)) {
    if (isMouseOverButton(80*scaleX, 50*scaleY, 100*scaleX, 40)) { goBack(); return; }
    if (isMouseOverButton(BASE_W - 80*scaleX, 50*scaleY, 100*scaleX, 40)) { resetService(); changeScene(SCENE.INTRO); return; }
  }
}


// 마우스를 끌 때
function mouseDragged() {
  // (화면 7) 스티커 이동 수행
  if (currentState == SCENE.DECO && drag_now != -1) {
    candidates[drag_now].info.x = mouseX;
    candidates[drag_now].info.y = mouseY;
  }
  // (화면 7) 스티커 resize 수행
  if (currentState == SCENE.DECO && resize_index != -1) {
    drag_now = -1;
    let stk = candidates[resize_index];
    let dx = mouseX - stk.info.x;
    let dy = mouseY - stk.info.y;

    let localX =  cos(stk.info.angle) * dx + sin(stk.info.angle) * dy;
    let localY = -sin(stk.info.angle) * dx + cos(stk.info.angle) * dy;

    let ax = Math.abs(localX);
    let ay = Math.abs(localY);
    let new_rad;

    if (ax>ay) {
      new_rad = ax * 2;
    } else {new_rad = ay * 2}

    stk.info.width = max(1, new_rad);
    stk.info.height = max(1, new_rad);
  }
}

// 마우스 뗄 때
function mouseReleased() {
  // (화면 8) 무언가 선택되어 있었다면 해제하기
  if (currentState == SCENE.DECO && (drag_now + resize_index > -2)) {
    let stk_num;
    if (drag_now != -1) {
      stk_num = drag_now;
    }
    else if (resize_index != -1) {
      stk_num = resize_index;
    }

    // 스티커 위치가 올바른 곳에 있지 않으면 원래 위치로 초기화
    let stk = candidates[stk_num];
    if(mouseX + stk.info.width/2 <= ( BASE_W/2 + scaleX*assets.bg[customResponse.color].width/4) && mouseX -stk.info.width/2 >= ( BASE_W/2 - scaleX * assets.bg[customResponse.color].width/4) && mouseY + stk.info.height/2 <= ( 500*scaleY + scaleY * assets.bg[customResponse.color].height/4)&& mouseY - stk.info.height/2 >= ( scaleY*500 - scaleY * assets.bg[customResponse.color].height/4)) {} 
    else { stk.info.width = 80;
    stk.info.height = scaleY*80;
    stk.info.angle = 0;
    if ( choose_now <5 ) {candidates[choose_now].info.x = 60; candidates[choose_now].info.y = scaleY*(200 + choose_now*130) }
    else if (choose_now <10) {candidates[choose_now].info.x = 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
    else if (choose_now < 15) {candidates[choose_now].info.x = BASE_W - 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
    else if (choose_now < 20) {candidates[choose_now].info.x = BASE_W - 60; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
  }
}
  // 스티커 선택 해제
  drag_now = -1;
  resize_index = -1;
  choose_now = -1;
  stk_num = -1;
  
}

// 스티커 선택(눌렀다가 떼는 경우 따로 추가 -> 자연스러움 용도)
function mouseClicked() {
  if (currentState == SCENE.DECO) {
    for (let idx = 0; idx<20;idx++) { 
      let checking_stk = candidates[idx];
      let x = checking_stk.info.x;
      let y = checking_stk.info.y;
      let w = checking_stk.info.width;
      let h = checking_stk.info.height;
      if (mouseX >= x - w/2 && mouseX <= x + w/2 && mouseY >= y - h/2 && mouseY <= y + h/2) {
        choose_now = idx;
        break;
      }
    }
  }
}
