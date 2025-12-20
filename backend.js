/*
 * backend.js
 * - LLM API 연동 (Google Gemini)
 * - 이미지 업로드 (Cloudinary)
 * - QR 코드 생성 (qrcode.js)
 */

// ==========================================
// 1. 설정 (Configuration)
// ==========================================
let geminiApiKey;
// let apiKey_num; // 몇 번째 apikey를 사용할 것인지에 관한 변수
let api_error = false;
let gemini_again = false;
const CLOUD_NAME = 'dhbslr7ki';
const UPLOAD_PRESET = 'QR_iict';

// LLM 시스템 프롬프트 (JSON 포맷 강제)
const SYSTEM_PROMPT = `
You are a helpful assistant for a New Year's greeting card service.
실제로 존재하는 문학 작품의 문장, 책 제목, 작가만 {}안에 넣은 3개만 하나의 []에 담아 Example처럼 JSON 포맷으로만 출력해.
설명이나 다른 말은 하지 마.

Example:
[
  {"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
  {"content": "가장 훌륭한 시는 아직 쓰여지지 않았다", "book": "오늘의 거짓말", "author": "나희덕"},
  {"content": "너의 우울이 길지 않기를", "book": "언어의 온도", "author": "이기주"}
]
`;


let modelingLLM = false;
let modelMessage; // LLM 결과 담는 용도

// ==========================================
// 2. LLM 문장 생성 함수
// ==========================================
async function generateContent(userData) {
console.log("▶ [API Request] 문장 생성 요청:", userData);
modelingLLM = true;
api_error = false;
const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

fetch(url, {

method: 'POST',

headers: {

'x-goog-api-key': geminiApiKey,

'Content-Type': 'application/json'

    },

body: JSON.stringify({

system_instruction: {

parts: [

          {

text: SYSTEM_PROMPT,

          },

        ],

      },

contents: [

        {

parts: [

            {

text: `${userData.goalCategory} 중 ${userData.goalDetail} 을 한 해의 목표로 가진 사람이 보면 좋을 실제 문학 문장, 책 제목, 작가명을 출력해줘.`,

            },

          ],

        },

      ],

    }),

  })

    .then(response => {

if (!response.ok) {
api_error = true;
throw new Error(`HTTP error! status: ${response.status}`);

      }

return response.json();


    })

    .then(data => {

console.log(data);

modelMessage = data.candidates[0].content.parts[0].text;
// apiKey_num = (apiKey_num+1)%5;
console.log(modelMessage);

    })

    .catch(error => {

console.error('Error:', error);
api_error = true;

    });

modelingLLM = false;
  }


// json 형태에서 어긋 text를 LLM에서 받아오는 경우를 대비한 parsing 용도의 함수
function parsing(msg) {
  console.log('start parsing');
  let startIdx = msg.indexOf("[");
  let endIdx = msg.indexOf("]");

  if (startIdx === -1 || endIdx === -1) {
    console.error("형태가 올바르지 않습니다.");
    return null;
  }
  let jsonStr = msg.substring(startIdx, endIdx + 1);
  jsonStr = jsonStr.replace(/'/g, '"');
  let arr;
  try {
    arr = JSON.parse(jsonStr);
    return arr;
  } catch (e) {
    console.error("JSON 변환 실패:", e);
    return null;
  }
}


// ==========================================
// 3. 이미지 업로드 및 QR 생성 함수
// ==========================================
async function saveAndGenerateQR(imgObject) {
  const qrContainer = document.getElementById("qrcode");
  
  if (qrContainer) {
    // 1. 팝업 컨테이너 스타일 (410x435, 중앙 정렬, z-index 9999)
    qrContainer.style.display = 'block';
    qrContainer.style.width = '410px';
    qrContainer.style.height = '435px';
    qrContainer.style.borderRadius = '15px';
    
    // [수정] 테마별 그라디언트 적용 (userData, THEME_GRADIENTS 전역 변수 참조)
    // sketch.js에 정의된 전역 변수를 가져와서 배경으로 설정합니다.
    let themeKey = userData.appTheme || 'green'; // 기본값 방어
    let gradientColors = THEME_GRADIENTS[themeKey] || ['#96EC96', '#F0F1F0'];
    qrContainer.style.background = `linear-gradient(180deg, ${gradientColors[0]} 0%, ${gradientColors[1]} 100%)`;

    qrContainer.style.position = 'fixed';
    qrContainer.style.top = '50%';
    qrContainer.style.left = '50%';
    qrContainer.style.transform = 'translate(-50%, -50%)';
    qrContainer.style.zIndex = '9999';
    qrContainer.style.boxShadow = '0 0 20px rgba(0,0,0,0.3)';
    
    // 로딩 중 메시지
    qrContainer.innerHTML = `
      <div style="display:flex; justify-content:center; align-items:center; height:100%; color:#555;">
        <p style="font-family:'Pretendard';">이미지 생성 중...</p>
      </div>`; 
  }

  try {
    let pg = createGraphics(imgObject.width, imgObject.height);
    pg.image(imgObject, 0, 0); 
    let canvasData = pg.elt.toDataURL('image/png');
    pg.remove(); 
    
    const formData = new FormData();
    formData.append('file', canvasData);
    formData.append('upload_preset', UPLOAD_PRESET); 

    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (result.secure_url) {
      console.log("업로드 성공:", result.secure_url);
      
      if (qrContainer) {
        // 내부 초기화
        qrContainer.innerHTML = ""; 

        // 2. QR 코드 영역
        // 사이즈: 216x216
        // 위치: 가로 중앙 ((410-216)/2 = 97), 세로 상단 75px (문구 공간 확보를 위해 살짝 위)
        let qrWrapper = document.createElement('div');
        qrWrapper.style.position = 'absolute';
        qrWrapper.style.width = '216px';
        qrWrapper.style.height = '216px';
        qrWrapper.style.left = '97px'; 
        qrWrapper.style.top = '75px';
        
        // QR 코드 배경 흰색 패딩 (인식률 향상 및 디자인)
        qrWrapper.style.padding = '10px';
        qrWrapper.style.background = 'rgba(255, 255, 255, 0.5)';
        qrWrapper.style.borderRadius = '10px';
        
        qrContainer.appendChild(qrWrapper);

        new QRCode(qrWrapper, {
          text: result.secure_url,
          width: 216, // 패딩 제외 실제 코드 크기 조절 필요시 수정 가능 (현재 wrapper 기준)
          height: 216,
          colorDark : "#000000",
          colorLight : "#ffffff",
          correctLevel : QRCode.CorrectLevel.H
        });

        // 3. 텍스트 영역 ("이용해주셔서 감사합니다.")
        // Pretendard Regular 20, #5D5D5D, 자간 5%
        // 위치: QR 코드(75+216+20패딩=311) 아래쪽 적당한 곳 -> Top 340px
        let textDiv = document.createElement('div');
        textDiv.innerText = "이용해주셔서 감사합니다.";
        textDiv.style.position = 'absolute';
        textDiv.style.left = '0';
        textDiv.style.top = '340px';
        textDiv.style.width = '100%'; // 가로 전체 써서 text-align center 적용
        textDiv.style.textAlign = 'center';
        
        textDiv.style.fontFamily = "'프리텐다드', 'Pretendard', sans-serif";
        textDiv.style.fontSize = '20px';
        textDiv.style.fontWeight = '400'; // Regular
        textDiv.style.color = '#5D5D5D';
        textDiv.style.letterSpacing = '0.05em'; // 5%
        textDiv.style.lineHeight = 'normal'; // Auto
        
        qrContainer.appendChild(textDiv);

        // 4. 닫기 버튼
        let closeBtn = document.createElement('button');
        closeBtn.innerText = '×';
        closeBtn.style.position = 'absolute';
        closeBtn.style.top = '15px';
        closeBtn.style.right = '15px';
        closeBtn.style.background = 'transparent';
        closeBtn.style.border = 'none';
        closeBtn.style.fontSize = '24px';
        closeBtn.style.cursor = 'pointer';
        closeBtn.style.color = '#555';
        closeBtn.onclick = () => { qrContainer.style.display = 'none'; };
        qrContainer.appendChild(closeBtn);
      }
    } else {
      throw new Error(result.error?.message || "업로드 실패");
    }

  } catch (error) {
    console.error("에러 발생:", error);
    if(qrContainer) {
        qrContainer.innerHTML = `<p style="color:red; text-align:center; padding-top:200px;">오류가 발생했습니다.<br>${error.message}</p>`;
        setTimeout(() => { qrContainer.style.display = 'none'; }, 3000); 
    }
  }
}