// const { TurnCompleteReason } = require("@google/genai");

// sticker 변수
let customStickers = {active : 10, clean : 10, cute : 16, dreamlike : 24, fairytale : 14, lovely : 12, modish : 10, quirky : 10,refined : 10, vintage : 18}
let pick_title_mood = true;
let title_mood;
let pick_stk_candidates = true;
let candidates = [];
let drag_now = -1;
let choose_now = -1;
let resize_index = -1;
let rotate_index = -1;
let rotateOffset;
let result;
let last_step = false;
let showConfirmPopup = false;
let detail_input_show = 0
let scaleX, scaleY;
// ==========================================
// 1. 설정 및 상태 상수 (Config & Globals)
// - 변하지 않는 고정 값들과 화면 순서를 정의합니다.
// ==========================================
let startX, startY;
let outLoop = true;
let isDataLoaded = false; 
let list_;
let slicingFor = true;
let floatingSticker_list = []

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

// ==========================================
// 2. 전역 변수 (State Variables)
// - 앱의 현재 상태를 관리하는 변수들입니다.
// ==========================================

// SCENE.INTRO로 바꾸기
let currentState = SCENE.INTRO; // 현재 씬 상태

let S = 1;                      // 화면 스케일 비율 (Window Width / 1512)
let sceneStartFrame = 0;        // 장면 전환 시점의 프레임 (타이머 계산용)

// [추가] 타임아웃용 변수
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
  isDirectInput: false, // 2단계 직접 입력 모드 여부 (현재 비활성화됨)
  //llmResult: null,      // LLM API가 반환한 문장 리스트
  selectedSentence: {"content" : "백사헌은 개쓰레기 같은 \n 하루를 보낸 참이었다.", "author" : "백덕수", "book" : "괴담에 떨어져도 출근을 해야 하는구나"}, // 4단계에서 최종 선택한 문장
  //userName: "",         // 5단계 입력 이름
  //moods: [],            // 5단계 선택 무드 태그
  cardBgColor: "#FFFFFF", // 결과 카드 배경색
  //font: "Pretendard",   // 폰트 설정
  //userPhoto: null,      // (확장용) 사용자 사진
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
let nameInput;
let detailInput;
// ==========================================
// 3. 데이터 상수 (Constants)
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
// 4. Preload (에셋 로드 함수)
// - 이미지를 메모리에 미리 올립니다.
// ==========================================
function preload() {
  // [UI 이미지 로드]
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

  // [스티커 이미지 로드] - inflow 폴더 사용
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

  for (let i of customColor) {
    let bg_name = i;
    let bg_img_path = `data/bg/${bg_name}.png`;
    assets.bg[bg_name] = loadImage(bg_img_path);
  };

  console.log(assets.stickers)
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
// 5. Setup (초기 설정 함수)
// - 캔버스 생성 및 DOM 요소를 배치합니다.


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

let customMoodbuttons = [];
let customColorbuttons = [];
let customFontbuttons = [];
let customColor = ['빨강', '주황', '노랑', '분홍', '회색', '초록' , '파랑', '보라', '검정', '흰색'];
let customFont = ['노트 세리프 KR', '가비아 흘돋','DOS 고딕', 'HS여름물빛','프리텐다드']
// 바꿔라 todo
let customResponse = {color : ['검정'] , font : ['DOS 고딕'], img : null, mood : ['깔끔한', '몽환적인', '멋있는'] , name : "이름임"};
let cameraButton;

let createBTN = null;
// let inputName;
let capture;
let cameraImg = null; // 사용자가 촬영한 이미지
let cameraOn = true;
let howmanyCap = 0;
let c;
// ==========================================
function setup() {
  calculateScale(); // 화면 비율 계산
  // const parent = document.getElementById("p5-container");
  // let w = parent.clientWidth;
  // let h = parent.clientHeight;
  // createCanvas(w, h).parent("p5-container");
  // let c = createCanvas(w,h);
  c = createCanvas(window.innerWidth, window.innerHeight);
  c.parent('p5-container'); // HTML의 main 태그 안에 캔버스 넣기
  // console.log(windowWidth)
  // console.log(window.innerHeight)
  apiKey_num = int(random(5))
  BASE_W = window.innerWidth;
  BASE_H_DEFAULT = window.innerHeight;

  scaleX = BASE_W / 1512;
  scaleY = BASE_H_DEFAULT / 982;
  // 그리기 모드 설정
  imageMode(CENTER);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  angleMode(DEGREES); // 회전을 도(Degree) 단위로 사용

  // [5단계 이름 입력창]
  nameInput = createInput('');
  nameInput.attribute('placeholder', '이름을 입력하세요');
  nameInput.size(400, 50);
  nameInput.style('font-size', '24px');
  nameInput.style('text-align', 'center');
  nameInput.style('border', '2px solid #000');
  nameInput.style('border-radius', '10px');
  nameInput.hide(); // 초기엔 숨김

  // [2단계 직접 입력창] - UI만 생성하고 현재는 비활성화 상태
  detailInput = createInput('');
  detailInput.parent('p5-container');
  detailInput.attribute('placeholder', '또는 직접 입력하세요.');
  detailInput.size(1314*scaleX, 79*scaleY); 
  detailInput.style('position', 'absolute');
  // detailInput.style('z-index', 99);
  detailInput.style('font-size', '30px');
  detailInput.style('font-family', 'Pretendard-Bold, sans-serif'); 
  detailInput.style('color', '#000000'); 
  detailInput.style('padding-left', '10px'); 
  detailInput.style('border', '2px solid #000');
  detailInput.style('border-radius', '20px');
  // detailInput.style('background', 'transparent');
  // detailInput.style('outline', 'none');
  detailInput.style('line-height', '79px'); // 텍스트 수직 중앙 정렬
  detailInput.style('box-sizing', 'border-box');
  detailInput.hide();

  sceneStartFrame = frameCount; // 타이머 시작점 초기화
  lastInteractionFrame = frameCount; // [추가] 초기화

  // [5단계 custom 선택지 단계]
  // // input name
  // inputName = createInput();
  // inputName.position(50, 170);
  // inputName.size(800,100);
  // inputName.style('position', 'absolute');
  // inputName.style('font-size', '24px');
  // inputName.style('font-weight', 'bold');
  // inputName.style('border', '3px solid black');
  // inputName.hide()

  // button _ html
  createBTN = createButton("선택 완료");
  createBTN.position(width/2 -80, 1650);
  createBTN.size(160, 60);
  createBTN.style("background-color", "#797171ff");
  createBTN.style("color", "#ffffffff");      
  createBTN.style("font-size", "20px");
  createBTN.style("border-radius", "10px");
  createBTN.style("font-family", "HS여름물빛")
  createBTN.going_next = false;
  // mouseOvercss(createBTN, width/2 -80, 1550, 160, 60); 


  //custom_element button _ mood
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
    customMoodbuttons.push(moodBTN); // 배열에 저장
  }
 
  // custom elemetn button _ color
  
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
    customColorbuttons.push(colorBTN); // 배열에 저장
  }

  // custom elemetn button _ font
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
    customFontbuttons.push(fontBTN); // 배열에 저장
  }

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
// - 매 프레임(초당 60회) 실행되며 화면을 그립니다.
// ==========================================
function draw() {
  cursor(ARROW); // 매 프레임 커서 초기화
  drawBackground(); // 배경 그리기

  // 현재 씬에 따라 캔버스 기준 높이 설정
  // let currentBaseH = (currentState === SCENE.DECO) ? BASE_H_TALL : BASE_H_DEFAULT;
  currentBaseH = BASE_H_DEFAULT;
  // 중앙 정렬을 위한 시작점(좌상단) 계산
  startX = (width - BASE_W * S) / 2;
  startY = (height - currentBaseH * S) / 2;
  
  // 꾸미기 화면은 스크롤을 위해 위쪽에 붙임
  // if (currentState === SCENE.DECO) startY = 50;

  // ----------------------------------------------------
  // ★ 좌표계 변환 (Matrix Transformation)
  // 이 구간 안에서는 Figma의 1512px 좌표를 그대로 사용 가능
  // ----------------------------------------------------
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
  
  // [디버그용 테두리] - 작업 영역 확인용 빨간 테두리 (!!!!! 배포 시 삭제/주석)
  // noFill(); stroke(255, 0, 0, 100); strokeWeight(2);
  // rectMode(CORNER);
  // // rect(0, 0, BASE_W, (currentState === SCENE.DECO) ? BASE_H_TALL : BASE_H_DEFAULT);
  // rect(0, 0, BASE_W, BASE_H_DEFAULT);

  pop();
  // ----------------------------------------------------
  // ★ 좌표계 변환 끝
  // ----------------------------------------------------

  // drawSceneNumber(startX, startY); // 페이지 번호 표시

  if ([1,2,4,5,100,7].includes(currentState)) {
    drawNavButtons();
  }

  // [추가] 사용자 비활동 체크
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

// 페이지 번호 표시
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
  
  // 시작하기 버튼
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
    // 자글자글 원 그리기 호출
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
  
  // 선택한 키워드 보여주기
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

// [1] 목표 선택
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

// [2] 세부 목표 선택 (가장 복잡한 화면)
function drawDetailSelect() {
  detail_input_show +=1 // 버튼이 갑자기 튀어나와서 조금 지연시키고자 함.
  // 0. 선택 안내 문구 그리기 - Y좌표가 다 다름!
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

  // 1. 스티커 배치 (Back)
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
  detailInput.show();
}
  if (detailInput.value() != '') {
    userData.goalDetail = detailInput.value();
  }
//   drawDirectInputBtn(91*scaleX, directBtnY, 1314*scaleX, 79*scaleY, userData.isDirectInput, () => {
//     userData.isDirectInput = true; userData.goalDetail = "";
//   }
// );

  // 4. 스티커 배치 (Front)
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
  let isValid = (userData.goalDetail !== "" ); // 직접입력 아닐때만 활성
  // && !userData.isDirectInput
  
  if (isValid) {
    let finishBtnY = directBtnY + 120*scaleY; // 입력창 아래에 배치
    drawFinishBtn(633*scaleX, finishBtnY, 246*scaleX, 82, "선택 완료", color(btnColor), () => {
      // LLM 호출
      generateContent(userData)
      detailInput.hide();
      detailInput.value("");
      // if (typeof fetchSentencesFromLLM === 'function') {
      //   fetchSentencesFromLLM(userData.goalCategory, userData.goalDetail).then(data => { userData.llmResult = data; });
      // }
      // floatingSticker_list 다음 화면에서 화면에 띄울 스티커 다섯개 뽑기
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
  // 스티커 둥둥 수정 중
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


  if (outLoop && !modelingLLM && modelMessage != null) {
    recommendedSentences = parsing(modelMessage);
    outLoop = false;
    isDataLoaded = true;
    userData.llmResult = recommendedSentences
    // if (recommendedSentences == null) {
    //   recommendedSentences = [
    //   {"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
    //   {"content": "내년에는 더 멋진 일들이 당신을 기다려요", "book": "2026 희망", "author": "AI"},
    //   {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}]
    // }
  }
  if (api_error) {
    outLoop = true;
    modelingLLM = false;
    generateContent(userData);
    api_error = false;
  }
  // 백엔드에서 데이터가 로드되면(isDataLoaded === true) 다음 단계로 이동



  if (isDataLoaded) { // 최소 1초 대기(UX)
    
     changeScene(SCENE.SENTENCE);
  }


  // if (userData.llmResult) changeScene(SCENE.SENTENCE);



}

// [4] 문장 선택
function drawSentenceSelect() {
  push();textSize(60); textAlign(CENTER, BOTTOM); fill(0); textFont(assets.fonts.hsyeolummulbit); text("당신을 위한 새해의 문장", BASE_W/2, 150*scaleY);
  textSize(25); textAlign(CENTER, TOP); fill(0); textFont(assets.fonts.pretendard_light); text("이 중 하나의 문장을 선택해주세요.", BASE_W/2, 150*scaleY + 50);pop();
  // 더미 데이터 예외처리
  // list_ = userData.llmResult || [{"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
  //     {"content": "내년에는 더 멋진 일들이 당신을 기다려요", "book": "2026 희망", "author": "AI"},
  //     {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}];
  if (slicingFor) {
  list_ =  userData.llmResult ? structuredClone(userData.llmResult) : [{"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
      {"content": "새는 알에서 나오려고 투쟁한다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다.", "book": "데미안", "author": "헤르만 헤세"},
      {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}];
  list_result = userData.llmResult ? structuredClone(userData.llmResult) :  [{"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
      {"content": "새는 알에서 나오려고 투쟁한다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다.", "book": "데미안", "author": "헤르만 헤세"},
      {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}];
  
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
    
    // let enter_ = int(orgin_.length / 18);
    // let new_ver = '';
    // if (enter_ >= 1)
    //   {let oldt = 0;
    //     let newt = 18;
    //     while(newt<=orgin_.length) {
    //       if ([',', '.'].includes(orgin_[newt])) {
    //         new_ver += orgin_.substring(oldt, newt+1) + '\n';
    //         oldt = newt+1;
    //         newt = newt + 18;
    //       } 
    //       else if ([' ','\n'].includes(orgin_[newt])) {
    //         new_ver += orgin_.substring(oldt, newt) + '\n';
    //         oldt = newt+1;
    //         newt = newt + 18;
    //       }
    //       else {
    //         newt -= 1
    //       }
    //   }
    // new_ver += orgin_.substring(oldt, orgin_.length);
    // list_[i]["content"] = new_ver
    // }
    let new_ver ='';

    for (idx=0;idx<new_list.length;idx++) {
      if (idx != new_list.length-1) { 
        new_ver += new_list[idx] + '\n'
      } else {new_ver += new_list[idx]}
    }

    list_[i]["content"] = new_ver }
    slicingFor = !slicingFor
    // console.log(list_result)
    // console.log(list_)

}
  
  drawCardBtn(350*scaleX, 550*scaleY, 400*scaleX, 300*scaleY, list_[0], () => selectSentence(list_result[0]));
  drawCardBtn(BASE_W/2, 550*scaleY, 400*scaleX, 300*scaleY, list_[1], () => selectSentence(list_result[1]));
  drawCardBtn(1162*scaleX, 550*scaleY, 400*scaleX, 300*scaleY, list_[2], () => selectSentence(list_result[2]));
}

// [5] 커스텀
// function drawCustomSetup() {
//   textAlign(LEFT); textSize(30); fill(0);
//   text("1. 이름 입력", 150, 200);
//   // 이름 입력은 DOM 처리됨
//   drawBtn(BASE_W/2, 1100, 300, 80, "선택 완료", () => changeScene(SCENE.LOAD_STICKER));
// }

// [6] 스티커 생성 로딩
function drawStickerLoading() {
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
// 일단은 확정하시겠습니까 팝업 띄우는거 추가할 겸 만져봤어요. 문제 생기면 저 깨워주세요..!
function drawDecoration() {
  // 1. 배경 및 기본 프레임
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

  // 2. 타이틀 및 텍스트 정보
  textSize(17); 
  if(assets.fonts.pretendard_bold) textFont(assets.fonts.pretendard_bold);
  textAlign(CENTER, CENTER);
  if(customResponse.name) text(`${customResponse.name}님을 위한 2026년 시즌그리팅`, BASE_W/2, frameY - scaleY*assets.bg[customResponse.color].height/4);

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

  // 3. 스티커 후보군 로직 (기존 유지)
  if (pick_stk_candidates) {
     let moods = customResponse.mood;
     let group_count = moods.length;
     let a = int(20/group_count);
     let now = 0;
     for (let i =0; i<group_count-1;i++) {
       let cuts = [];
       let mood_name = customMoodinEng[moods[i]];
       for (let t=0; t<a;t++) {
         let num = int(random(0, customStickers[mood_name]));
         while (cuts.includes(num)) { num = int(random(0, customStickers[mood_name])); };
         cuts.push(num);
         let find_stk = assets.stickers[mood_name][num];
         let obj;
         if (now < 5) {obj = {x: 60, y: scaleY*(200 + now*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} } 
         else if (now <10) {obj = {x: 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0}}
         else if (now < 15) { obj = {x: BASE_W - 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} }
         else if (now < 20) { obj = {x: BASE_W - 60, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} }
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
       if (now < 5) {obj = {x: 60, y: scaleY*(200 + now*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} } 
       else if (now <10) {obj = {x: 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0}}
       else if (now < 15) { obj = {x: BASE_W - 180, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} }
       else if (now < 20) { obj = {x: BASE_W - 60, y: scaleY*(200 + (now%5)*130), width: 80, height: scaleY*80, angle : 0, dragging : false, baseAngle : 0, prevMouseAngle : 0, accumulatedDelta : 0} }
       let new_cand = {sticker_img : find_stk, info : obj};
       candidates.push(new_cand);
       now += 1;
     }
     pick_stk_candidates = !pick_stk_candidates;
  }

  if (customResponse.img != null) {
    imageMode(CENTER);
    image(customResponse.img, BASE_W/2 + assets.ui.macFrame.width/4 - 148, frameY-100, 248.15, 182.1);
    image(assets.ui.photoFrame, BASE_W/2 + assets.ui.macFrame.width/4 - 150, frameY-100, 279.39, 222.27);
  }

  // 4. 스티커 그리기
  for (let i=0;i<20;i++) {
    if(candidates[i]) {
        push();
        let sticker_draw = candidates[i];
        translate(sticker_draw.info.x, sticker_draw.info.y);
        rotate(sticker_draw.info.angle);
        image(sticker_draw.sticker_img, 0,0, sticker_draw.info.width, sticker_draw.info.height) 
        pop();
        
  //       let dx_out = mouseX - candidates[i].info.x;
  //       let dy_out = mouseY - candidates[i].info.y;

  //         // 기준 좌표계는 고정
  //         let refAngle = candidates[i].info.dragging ? candidates[i].info.baseAngle : candidates[i].info.angle;
  //         // let refAngle = stk.info.angle;
  //         let localX = cos(-refAngle) * dx_out - sin(-refAngle) * dy_out;
  //         let localY = sin(-refAngle) * dx_out + cos(-refAngle) * dy_out;
  //         let mouseAngle = Math.atan2(localY, localX);
          
  //         // start drag 일단 선택하기
  //         if (!candidates[i].info.dragging && mouseIsPressed) {
  //           let hx = -candidates[i].info.width/2 - 10;
  //           let hy =  candidates[i].info.height/2 + 10;

  //         if ((localX - hx)**2 + (localY - hy)**2 < 400) {
  //             candidates[i].info.dragging = true;
  //             candidates[i].info.baseAngle = candidates[i].info.angle;
  //             candidates[i].info.prevMouseAngle = mouseAngle;
  //             candidates[i].info.accumulatedDelta = 0;
  //   }
  // }
  //         // dragging + 회전
  //         if (candidates[i].info.dragging && mouseIsPressed) {
        
  //         let delta = mouseAngle - candidates[i].info.prevMouseAngle;
  //         if (delta >  Math.PI) {delta -= 2*Math.PI};
  //         if (delta < -Math.PI) {delta += 2*Math.PI};

  //         candidates[i].info.accumulatedDelta += delta;
  //         candidates[i].info.prevMouseAngle = mouseAngle;
  //         candidates[i].info.angle = candidates[i].info.baseAngle + candidates[i].info.accumulatedDelta;
  //         // stk.info.angle = stk.info.baseAngle + delta;
  //       }
  //         // 마우스 뗴면 바로 false로 바꾸기
  //         if (!mouseIsPressed) {candidates[i].info.dragging = false}
    }
  }


  // 5. 스티커 조작 UI (팝업 없을 때만 표시)
  if (!showConfirmPopup && choose_now != -1 && candidates[choose_now]) {
      let stk = candidates[choose_now];
      // 캔버스 밖으로 나가거나 팔레트 영역에 있으면 조작 UI 안 띄우는 조건 등은 유지
      if (stk.info.x != 180 && stk.info.x != 60 && stk.info.x != BASE_W - 180 && stk.info.x != BASE_W - 60) {
          push();
          translate(stk.info.x, stk.info.y);
          rotate(stk.info.angle);
          noFill(); stroke(220); strokeWeight(2); rectMode(CENTER);
          rect(0,0, stk.info.width + 10, stk.info.height + 10);
          
          fill(255, 0, 0); noStroke();
          let bx = 0 + stk.info.width / 2; let by = 0 - stk.info.height / 2;
          circle(bx + 10, by - 10, 20); fill(255); textSize(10); text('X', bx + 10, by - 10);
          
          // fill(0, 0, 255);
          // let rx = 0 - stk.info.width / 2; let ry = 0 + stk.info.height / 2;
          // circle(rx - 10, ry + 10, 20); fill(255); textSize(10); text('↺', rx - 10, ry + 10);
          
          fill(0, 255, 0);
          let sx = 0 + stk.info.width / 2; let sy = 0 + stk.info.height / 2;
          circle(sx + 10, sy + 10, 20); fill("#"); textSize(10); text('↔', sx + 10, sy + 10);

          let dx = mouseX - stk.info.x; let dy = mouseY -stk.info.y;
          let rotatedX = cos(-stk.info.angle)*dx - sin(-stk.info.angle)*dy;
          let rotatedY = sin(-stk.info.angle)*dx + cos(-stk.info.angle)*dy;
          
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
          // let d_r = dist(rotatedX, rotatedY, rx-10, ry+10);
          // if (mouseIsPressed && d_r <=20 ) { 
            
          // let lastx = - stk.info.width/2;
          // let lasty = stk.info.height/2;
          // let nowx = mouseX - stk.info.x
          // let nowy = mouseY - stk.info.y
          // // stk.info.angle = Math.atan2(lastx*nowy - lasty*nowx, lastx*nowx + lasty*nowy)

          // }
          let d_s = dist(rotatedX, rotatedY, sx + 10, sy + 10);
          if (mouseIsPressed && d_s <=20) { resize_index = choose_now;}
          pop();
        
          
  }
  }

  // 6. 결과 저장 및 이동
  if (last_step) {
      result = get(BASE_W/2-scaleX*assets.ui.macFrame.width/4, 
                   frameY - scaleY*assets.ui.macFrame.height/4 - scaleY*assets.bg[customResponse.color].height/4, 
                   scaleX*assets.ui.macFrame.width/2, 
                   scaleY*assets.bg[customResponse.color].height/2);
      changeScene(SCENE.RESULT);
  }

  // 7. [수정] 제작 완료 버튼 -> 팝업 트리거
  let btnColor = FINISH_BTN_COLORS[userData.goalCategory] || '#FFFFFF';
  drawFinishBtn(BASE_W/2 - 150*scaleX, 880*scaleY - 40, 300*scaleX, 80, "제작 완료", color(btnColor), () => {choose_now = -1;
    showConfirmPopup = true;})
  // drawSolidBtn(BASE_W/2 - 150*scaleX, 880*scaleY - 40, 300*scaleX, 80,"제작 완료", () => {
  //   choose_now = -1;
  //   showConfirmPopup = true; 
  // }, 20);

  // 8. [NEW] 확정 팝업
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
  textSize(50); fill(0); textFont(assets.fonts.hsyeolummulbit); text("당신을 위한 시즌그리팅이 완성되었습니다!", BASE_W/2, 100*scaleY);
  image(result, BASE_W/2, 500*scaleY);
  // drawFinishBtn(x, y, w, h, label, bgCol, onClick) 
  drawFinishBtn(BASE_W/2 - 300, 850*scaleY, 250, 70, "처음으로", "#A6E5A6", () => {
    resetService();
    userData.keywords2025 = [];
    changeScene(SCENE.INTRO);
  });
  drawFinishBtn(BASE_W/2 + 50, 850*scaleY, 250, 70, "QR 다운", "#95DEF2", () => {
    saveAndGenerateQR(result);
  });
}


// ==========================================================================================
// 8. 헬퍼 및 UI 함수들 (Helpers & UI)
// ==========================================================================================

// 2배율 이미지 그리기
function drawImage2x(img, x, y) { if (img) image(img, x, y, scaleX*img.width/2, scaleY*img.height/2); }
function drawImage2x_bg(img, x, y) { if (img) image(img, x, y, scaleX*img.width/2 - scaleX*8, scaleY*img.height/2); }
function drawImage4x(img, x, y) { if (img) image(img, x, y, scaleX*img.width/4, scaleY*img.height/4); }

// 장면 변경
function changeScene(next) {
  currentState = next;
  sceneStartFrame = frameCount;
  window.scrollTo(0, 0);
  if (currentState !== SCENE.CUSTOM && nameInput) nameInput.hide();
  if (currentState !== SCENE.DETAIL && detailInput) detailInput.hide();
}

// 3초 자동 넘김
function autoTransition(nextScene, seconds) {
  if ((frameCount - sceneStartFrame) / 60 > seconds) changeScene(nextScene);
}

// 그라데이션
function setGradient(x, y, w, h, c1, c2, axis) {
  noFill();
  if (axis === 1) { 
    for (let i = y; i <= y + h; i++) {
      let inter = map(i, y, y + h, 0, 1);
      let c = lerpColor(c1, c2, inter);
      stroke(c);
      line(x, i, x + w, i);
    }
  }
}

// 목표 선택 핸들러
function setGoal(cat, theme, label, slogan) {
  userData.goalCategory = cat;
  userData.appTheme = theme;
  userData.goalLabel = label;
  userData.goalSlogan = slogan;
  userData.isDirectInput = false;
  changeScene(SCENE.DETAIL);
}

function selectSentence(txt) { userData.selectedSentence = txt; changeScene(SCENE.CUSTOM);}

// [UI] 그림자 효과 스티커
function drawStickerWithShadow(img, x, y, w, h, angle=0) {
  if (!img || img.width <= 1) return;
  push();
  drawingContext.shadowOffsetX = 8;
  drawingContext.shadowOffsetY = 8;
  drawingContext.shadowBlur = 4;
  drawingContext.shadowColor = 'rgba(0, 0, 0, 0.5)';
  translate(x, y); rotate(angle); imageMode(CENTER); image(img, 0, 0, w, h);
  pop();
}

// [UI] 자글자글한 원 그리기 (Noise)
function drawRoughEllipse(x, y, w, h, bgCol, isSelected, label, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  if (onClick && dist(mx, my, x, y) < w/2) {
    cursor(HAND);
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true; onClick(); setTimeout(() => window.isClicking = false, 300);
    }
  }
  push(); translate(x, y); stroke(0); strokeWeight(isSelected ? 4 : 2); 
  
  // 수정: 선택되면 배경 검은색, 아니면 원래 색
  fill(isSelected ? 0: bgCol);

  beginShape();
  for (let a = 0; a < 360; a += 5) { 
    let angle = a; let offset = map(noise(a * 0.1, frameCount * 0.01), 0, 1, -2, 2); 
    let rX = (w / 2) + offset + (isSelected ? 5 : 0); let rY = (h / 2) + offset + (isSelected ? 5 : 0);
    vertex(rX * cos(angle), rY * sin(angle));
  }
  endShape(CLOSE);
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textAlign(CENTER, CENTER); textSize(35); 
  // 수정: 선택되면 글씨 흰색, 아니면 검은색
  fill(isSelected ? 255: 0); 
  noStroke(); text(label, 0, 0); pop();
}

// [UI] 타원 버튼 (1단계)
function drawGoalEllipse(x, y, w, h, label, subLabel, bgCol, themeKey, goalKey) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  let isHover = dist(mx, my, x, y) < w/2;
  let borderCol = 0; let borderW = 2;
  if (isHover) {
    cursor(HAND); borderW = 5; 
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true;
      setGoal(goalKey, themeKey, label, subLabel); 
      setTimeout(() => window.isClicking = false, 300);
    }
  }
  push(); translate(x, y); stroke(borderCol); strokeWeight(borderW); 
  
  // 수정: 호버 시 배경 검은색, 아니면 원래 테마색
  fill(isHover ? 0 : bgCol);

  beginShape();
  for (let a = 0; a < 360; a += 5) {
    let offset = map(noise(a * 0.1 + 100), 0, 1, -3, 3);
    let rX = (w / 2) + offset; let rY = (h / 2) + offset;
    vertex(rX * cos(a), rY * sin(a));
  }
  endShape(CLOSE);

  // 수정: 호버 시 글씨 흰색, 아니면 검은색
  fill(isHover ? 255 : 0); 
  noStroke(); textAlign(CENTER, CENTER);
  if(assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(35); text(`[${label}]`, 0, -30); 
  if(assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light);
  textSize(25); textLeading(30); text(subLabel, 0, 30); 
  pop();
}

// [UI] 옵션 버튼 (둥근 사각형)
function drawOptionBtn(x, y, w, h, label, isSelected, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  let isHover = (mx > x && mx < x+w && my > y && my < y+h);
  if (isHover || isSelected) {
    cursor(HAND);
    if (isHover && mouseIsPressed && !window.isClicking) {
      window.isClicking = true; onClick(); setTimeout(() => window.isClicking = false, 300);
    }
  }
  push(); stroke(0); strokeWeight(isSelected ? 3 : 1); fill(isSelected ? 240 : 255); 
  rectMode(CORNER); rect(x, y, w, h, 20); 
  fill(0); noStroke(); textAlign(LEFT, CENTER); textSize(30); 
  let parts = label.split(":");
  let leftText = parts[0] + (parts.length > 1 ? ":" : "");
  let rightText = parts.length > 1 ? parts.slice(1).join(":") : "";
  if(assets.fonts.pretendard_bold) textFont(assets.fonts.pretendard_bold);
  text(leftText, x + 30, y + h/2); 
  if (rightText) {
    let leftWidth = textWidth(leftText);
    if(assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light);
    text(rightText, x + 30 + leftWidth + 10, y + h/2); 
  }
  pop();
}

// [UI] 직접 입력 버튼 (텍스트만 표시)
function drawDirectInputBtn(x, y, w, h, isEditing, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  if (mx > x && mx < x+w && my > y && my < y+h) {
    // 커서는 보여주지만 클릭은 무시
    cursor(HAND);
  }
  push(); stroke(0); strokeWeight(1); fill(255);
  rectMode(CORNER); rect(x, y, w, h, 20);
  fill(0); noStroke(); textAlign(LEFT, CENTER);
  if(assets.fonts.pretendard_bold) textFont(assets.fonts.pretendard_bold);
  textSize(30); text("직접 입력하기", x + 30, y + h/2);
  pop();
}

// [UI] 완료 버튼
function drawFinishBtn(x, y, w, h, label, bgCol, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  let isHover = (mx > x && mx < x+w && my > y && my < y+h);
  push();
  if (isHover) {
    cursor(HAND);
    translate(x + w / 2, y + h / 2);
    scale(1.05);
    translate(-(x + w / 2), -(y + h / 2));
    stroke(0);
    strokeWeight(3);
    fill(lerpColor(bgCol, color(0), 0.15));
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true; onClick(); setTimeout(() => window.isClicking = false, 300);
    }
  }   else {stroke(0); strokeWeight(2); fill(bgCol)};
  rectMode(CORNER); stroke(0); strokeWeight(2);
  rect(x, y, w, h, 20); 
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(35); fill(0); noStroke(); textAlign(CENTER, CENTER);
  text(label, x + w/2, y + h/2); pop();
}



function drawSolidBtn(x, y, w, h, label, onClick, radius=0) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  push();
  if (mx > x && mx < x+w && my > y && my < y+h) {
    cursor(HAND);
    translate(x + w / 2, y + h / 2);
    scale(1.05);
    translate(-(x + w / 2), -(y + h / 2));
    stroke(0);
    strokeWeight(3);
    fill('#33C565');
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true; onClick(); setTimeout(() => window.isClicking = false, 300);
    }
  }
  else {stroke(0); strokeWeight(2); fill("#43E67C")};
  rectMode(CORNER);
  rect(x, y, w, h, radius); 
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(35); fill(0); noStroke(); textAlign(CENTER, CENTER); text(label, x + w/2, y + h/2); pop();
}

function drawLongBtn(x, y, w, h, label, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  fill(255); stroke(0); strokeWeight(1);
  if (mx > x-w/2 && mx < x+w/2 && my > y-h/2 && my < y+h/2) {
    cursor(HAND); fill(240);
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true; onClick(); setTimeout(()=>window.isClicking=false, 300);
    }
  }
  rect(x, y, w, h, 20); fill(0); noStroke(); textSize(22); text(label, x, y);
}

function drawCardBtn(x, y, w, h, data, onClick) {
  if(data.author.length + data.book.length > 18) {
  drawLongBtn(x, y, w, h, data.content + `\n- ${data.author}, \n <${data.book}>`, onClick);
  }
  else {drawLongBtn(x, y, w, h, data.content + `\n- ${data.author}, <${data.book}>`, onClick);}
}

function drawBtn(x, y, w, h, label, onClick) {
  drawLongBtn(x, y, w, h, label, onClick);
}

// [추가] 확정 팝업 전용 버튼 그리기 함수
function drawPopupBtn(x, y, w, h, label, onClick) {
  let mx = (mouseX - (width - BASE_W * S) / 2) / S;
  let my = (mouseY - (height - BASE_H_DEFAULT * S) / 2) / S;
  let isHover = (mx > x - w/2 && mx < x + w/2 && my > y - h/2 && my < y + h/2);
  
  fill('#FFF8F6'); 
  stroke(0); strokeWeight(1);
  
  // 호버 시 커서 변경 및 클릭 처리
  if (isHover) {
    cursor(HAND);
    if (mouseIsPressed && !window.isClicking) {
      window.isClicking = true; 
      onClick(); 
      setTimeout(() => window.isClicking = false, 300);
    }
  }
  rect(x, y, w, h, 6); 
  
  fill(0); noStroke(); textAlign(CENTER, CENTER);
  if (assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(24);
  text(label, x, y);
}

function mousePressed() {

  lastInteractionFrame = frameCount; // [추가]

  if (currentState == SCENE.DECO) {
    if (showConfirmPopup) return; // [추가]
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

  if ([1,2,4,5,100,7].includes(currentState)) {
    if (isMouseOverButton(80*scaleX, 50*scaleY, 100*scaleX, 40)) { goBack(); return; }
    if (isMouseOverButton(BASE_W - 80*scaleX, 50*scaleY, 100*scaleX, 40)) { resetService(); changeScene(SCENE.INTRO); return; }
  }
}

function mouseDragged() {
  if (currentState == SCENE.DECO && drag_now != -1) {
    candidates[drag_now].info.x = mouseX;
    candidates[drag_now].info.y = mouseY;
  }
  // resize 방법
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

function mouseReleased() {
  if (currentState == SCENE.DECO && (drag_now + resize_index > -2)) {
    let stk_num;
    if (drag_now != -1) {
      stk_num = drag_now;
    }
    else if (resize_index != -1) {
      stk_num = resize_index;
    }

    let stk = candidates[stk_num];
    if(mouseX + stk.info.width/2 <= ( BASE_W/2 + scaleX*assets.bg[customResponse.color].width/4) && mouseX -stk.info.width/2 >= ( BASE_W/2 - scaleX * assets.bg[customResponse.color].width/4) && mouseY + stk.info.height/2 <= ( 500*scaleY + scaleY * assets.bg[customResponse.color].height/4)&& mouseY - stk.info.height/2 >= ( scaleY*500 - scaleY * assets.bg[customResponse.color].height/4)) {
    // candidates[dragfunc].info.x = mouseX;
    // candidates[dragfunc].info.y = mouseY - 50;
    // candidates[drag_now].info.width = 100;
    // candidates[drag_now].info.height = 100;
  } else {
    stk.info.width = 80;
    stk.info.height = scaleY*80;
    stk.info.angle = 0;
    if ( choose_now <5 ) {candidates[choose_now].info.x = 60; candidates[choose_now].info.y = scaleY*(200 + choose_now*130) }
    else if (choose_now <10) {candidates[choose_now].info.x = 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
    else if (choose_now < 15) {candidates[choose_now].info.x = BASE_W - 180; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
    else if (choose_now < 20) {candidates[choose_now].info.x = BASE_W - 60; candidates[choose_now].info.y = scaleY*(200 + (choose_now%5)*130)}
  }
}
  drag_now = -1;
  resize_index = -1;
  choose_now = -1;
  stk_num = -1;
  
}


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

// [추가] 마우스 움직일 때도 타이머 리셋
function mouseMoved() {
  lastInteractionFrame = frameCount;
}
  
function resetService() {
  // 1. 질문 영역(DOM) 초기화
  const questionArea = select('#questionArea');
  if (questionArea) {            
    questionArea.html("");
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
  }

  // [추가] QR 팝업창 자동 닫기 및 내용 비우기
  const qrContainer = document.getElementById("qrcode");
  if (qrContainer) {
    qrContainer.style.display = 'none';
    qrContainer.innerHTML = ""; 
  }

  // 2. 사용자 데이터 초기화 < 혹시 문제 생기면 고쳐야 함!
  userData = {
    keywords2025: [],     
    appTheme: "green",    
    goalCategory: "",     
    goalLabel: "",        
    goalSlogan: "",       
    goalDetail: "",       
    isDirectInput: false, 
    selectedSentence: {"content" : "백사헌은 개쓰레기 같은 \n 하루를 보낸 참이었다.", "author" : "백덕수", "book" : "괴담에 떨어져도 출근을 해야 하는구나"}, 
    cardBgColor: "#FFFFFF", 
  };
  detail_input_show = 0;
  result = null; 
  resetCustomInputs(); // custom.js의 입력창 초기화 호출

  // 3. 카메라 및 기타 상태 초기화
  cameraOn = true;
  cameraImg = null;
  howmanyCap = 0;
  
  if (cameraButton) {
    cameraButton.html(`📷 눌러서 사진 촬영`);
    cameraButton.style("background-image", "none");
    cameraButton.style("background-color", "#ffffff");
    cameraButton.style("font-size", "22px");
  }

  modelMessage = null;
  outLoop = true;
  isDataLoaded = false;

  pick_title_mood = true;
  title_mood = null;
  pick_stk_candidates = true;
  candidates = [];

  slicingFor = true;
  last_step = false;

  // [추가] 확정 팝업 상태 초기화
  showConfirmPopup = false;
}


function goBack() {
  if (currentState ==  1) {changeScene(SCENE.REFLECTION)};
  if (currentState == 2) {changeScene(SCENE.GOAL);
    userData.goalDetail = '';
    detail_input_show = 0;
  };
  if (currentState ==  4) {changeScene(SCENE.DETAIL);
    modelMessage = null;
    outLoop = true;
    isDataLoaded = false;
    floatingSticker_list = [];
    detail_input_show = 0;
  };
  if (currentState ==  5) {
    resetCustomInputs();
    cameraImg = null;
    howmanyCap = 0;
    cameraOn = false;
    const questionArea = select('#questionArea');
    if (questionArea) {questionArea.html("");
      questionArea.style('display', 'none');
      document.body.style.overflowY = "hidden";};
    changeScene(SCENE.SENTENCE);
  };
  if (currentState ==  100) {
    if (howmanyCap == 0) {
      cameraImg = null;
      cameraOn = true;}
    changeScene(SCENE.CUSTOM)
  };
  if (currentState ==  7) {
    candidates = [];
    pick_stk_candidates = true;
    pick_title_mood = true;
    last_step = false;
    changeScene(SCENE.CUSTOM);
  };
}

// [추가][수정] 타임아웃 체크 및 경고창 표시
function checkInactivity() {
  let elapsed = frameCount - lastInteractionFrame;

  // 1. 40초 초과 시 -> 리셋
  if (elapsed > RESET_FRAMES) {
    resetService();
    changeScene(SCENE.INTRO);
    lastInteractionFrame = frameCount; // 타이머 재설정

    // 팝업 숨기기
    if (timeoutPopupDiv) timeoutPopupDiv.style('display', 'none');
    return;
  }

  // 2. 30초(1800프레임) 초과 시 -> 경고창 표시
  if (elapsed > TIMEOUT_FRAMES) {
    let remainingSeconds = Math.ceil((RESET_FRAMES - elapsed) / 60);
    drawTimeoutPopup(remainingSeconds);
  } else {
    // 경고 시간이 아니면 팝업 숨김
    if (timeoutPopupDiv) timeoutPopupDiv.style('display', 'none');
  }
}

// [함수 교체] drawTimeoutPopup (HTML DOM 버전) < HTML이지만 그냥 편한거 쓰기로 할까요...?
function drawTimeoutPopup(sec) {
  // DOM 요소가 없으면 생성 (최초 1회)
  if (!timeoutPopupDiv) {
    timeoutPopupDiv = createDiv('');
    timeoutPopupDiv.id('timeout-popup');
    
    // 스타일 설정 (QR 팝업(9999)보다 높은 10000 설정)
    timeoutPopupDiv.style('position', 'fixed');
    timeoutPopupDiv.style('top', '0');
    timeoutPopupDiv.style('left', '0');
    timeoutPopupDiv.style('width', '100vw');
    timeoutPopupDiv.style('height', '100vh');
    timeoutPopupDiv.style('background-color', 'rgba(0, 0, 0, 0.6)'); // 배경 딤 처리
    timeoutPopupDiv.style('z-index', '10000'); // 최상위 레벨
    timeoutPopupDiv.style('display', 'flex');
    timeoutPopupDiv.style('justify-content', 'center');
    timeoutPopupDiv.style('align-items', 'center');
    timeoutPopupDiv.style('flex-direction', 'column');
  }

  // 내용 업데이트
  // 스타일은 인라인이나 클래스로 더 예쁘게 꾸밀 수 있습니다.
  timeoutPopupDiv.html(`
    <div style="
      background: white; 
      padding: 40px; 
      border-radius: 20px; 
      text-align: center; 
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      border: 2px solid black;
      min-width: 400px;
    ">
      <h2 style="margin: 0 0 10px 0; font-size: 30px; font-family: 'HS여름물빛', sans-serif;">아직 꾸미고 계신가요?</h2>
      <p style="margin: 0 0 20px 0; font-size: 18px; color: #666; font-family: 'Pretendard', sans-serif;">마우스를 움직이면 계속할 수 있어요.</p>
      <div style="font-size: 60px; font-weight: bold; color: #FF5252; font-family: 'Pretendard', sans-serif;">${sec}</div>
    </div>
  `);
  
  // 화면에 표시
  timeoutPopupDiv.style('display', 'flex');
}