/**
 * backend.js
 * - LLM API 연동 (Google Gemini)
 * - 이미지 업로드 (Cloudinary)
 * - QR 코드 생성 (qrcode.js)
 * 
 * 
 * 
 */
// ==========================================
// 1. 설정 (Configuration)
// ==========================================
let apiKey_num;
let api_error = false;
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
let modelMessage;
// ==========================================
// 2. LLM 문장 생성 함수
// ==========================================
// async function fetchSentencesFromLLM(category, detail) {
//   console.log(`▶ [AI Request] 카테고리: ${category}, 세부목표: ${detail}`);
  
//   const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

//   try {
//     const response = await fetch(url, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         system_instruction: {
//           parts: [{ text: SYSTEM_PROMPT }]
//         },
//         contents: [{
//           parts: [{
//             text: `사용자가 선택한 2026년 목표 키워드는 '${category}'이고, 구체적인 상황은 '${detail}'이야. 이 사람에게 힘이 되거나 영감을 줄 수 있는 한국 문학 작품 속 문장 3개를 추천해줘.`
//           }]
//         }]
//       })
//     });
// }
//     if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

//     const data = await response.json();
//     const rawText = data.candidates[0].content.parts[0].text;
    
//     console.log("▶ [AI Raw Response]", rawText);
    
//     // JSON 파싱 후 반환
//     return parseModelMessage(rawText);

//  } catch (error) {
//     console.error('❌ LLM Error:', error);
//     // 에러 발생 시 기본 문장 반환 (앱이 멈추지 않게)
//     return [
//       {"content": "흔들리지 않고 피는 꽃이 어디 있으랴", "book": "흔들리며 피는 꽃", "author": "도종환"},
//       {"content": "내년에는 더 멋진 일들이 당신을 기다려요", "book": "2026 희망", "author": "AI"},
//       {"content": "잠시 쉬어가도 괜찮아", "book": "위로의 말", "author": "관리자"}
//     ];
//   }
// }

async function generateContent(userData) {
console.log("▶ [API Request] 문장 생성 요청:", userData);
console.log(apiKey_num)
modelingLLM = true;
api_error = false;
const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

fetch(url, {

method: 'POST',

headers: {

'x-goog-api-key': apikey_list[apiKey_num],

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
apiKey_num = (apiKey_num+1)%5;
console.log(modelMessage);

    })

    .catch(error => {

console.error('Error:', error);
apiKey_num = (apiKey_num+1)%5;
api_error = true;

    });

modelingLLM = false;
  }
// modelMessage = parseModelMessage(modelMessage);


// LLM 응답 텍스트를 JSON 객체로 변환하는 헬퍼 함수
// function parseModelMessage(msg) {
//   try {
//     const startIdx = msg.indexOf("[");
//     const endIdx = msg.lastIndexOf("]"); // 뒤에서부터 찾기 (안전장치)
    
//     if (startIdx === -1 || endIdx === -1) throw new Error("JSON 브라켓을 찾을 수 없음");
    
//     let jsonStr = msg.substring(startIdx, endIdx + 1);
//     // 가끔 LLM이 작은따옴표를 쓰는 경우 변환
//     // (주의: 문장 안에 작은따옴표가 있을 수 있으므로 단순 치환은 위험할 수 있으나, 기존 로직 유지)
//     // jsonStr = jsonStr.replace(/'/g, '"'); 
    
//     return JSON.parse(jsonStr);
//   } catch (e) {
//     console.error("❌ JSON Parsing Failed:", e);
//     return null;
//   }
// }


function parsing(msg) {
  console.log('start parsing');
  let startIdx = msg.indexOf("[");
  let endIdx = msg.indexOf("]");

  if (startIdx === -1 || endIdx === -1) {
    console.error("형태가 올바르지 않습니다.");
    // modelMiss = true;
    return null;
  }
  let jsonStr = msg.substring(startIdx, endIdx + 1);
  jsonStr = jsonStr.replace(/'/g, '"');
  let arr;
  try {
    arr = JSON.parse(jsonStr);
    // modelMiss = false;
    return arr;
  } catch (e) {
    console.error("JSON 변환 실패:", e);
    // modelMiss = true;
    return null;
  }
}


// ==========================================
// 3. 이미지 업로드 및 QR 생성 함수 (backend.js)
// ==========================================
async function saveAndGenerateQR(imgObject) {
  const qrContainer = document.getElementById("qrcode");
  
  if (qrContainer) {
    // [수정] 팝업 컨테이너 스타일 (819x869, 중앙 정렬, z-index 9999)
    qrContainer.style.display = 'block';
    qrContainer.style.width = '819px';
    qrContainer.style.height = '869px';
    qrContainer.style.borderRadius = '15px';
    qrContainer.style.backgroundColor = '#FFFFFF';
    qrContainer.style.position = 'fixed';
    qrContainer.style.top = '50%';
    qrContainer.style.left = '50%';
    qrContainer.style.transform = 'translate(-50%, -50%)';
    qrContainer.style.zIndex = '9999';
    qrContainer.style.boxShadow = '0 0 20px rgba(0,0,0,0.3)';
    
    // 로딩 중 메시지
    qrContainer.innerHTML = `
      <div style="display:flex; justify-content:center; align-items:center; height:100%; color:#555;">
        <p>이미지 생성 중...</p>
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
      console.log("✅ 업로드 성공:", result.secure_url);
      
      if (qrContainer) {
        // 내부 초기화
        qrContainer.innerHTML = ""; 

        // 1. QR 코드 영역 (512x512, top:110, left:154)
        // QRCode 라이브러리는 div 안에 canvas/img를 생성하므로 래퍼 div를 위치시킵니다.
        let qrWrapper = document.createElement('div');
        qrWrapper.style.position = 'absolute';
        qrWrapper.style.width = '512px';
        qrWrapper.style.height = '512px';
        qrWrapper.style.left = '154px';
        qrWrapper.style.top = '110px';
        qrContainer.appendChild(qrWrapper);

        new QRCode(qrWrapper, {
          text: result.secure_url,
          width: 512,
          height: 512,
          colorDark : "#000000",
          colorLight : "#ffffff",
          correctLevel : QRCode.CorrectLevel.H
        });

        // 2. 텍스트 영역 ("이용해주셔서 감사합니다.")
        // (83, 698), Pretendard Regular 35, #5D5D5D, 자간 5%
        let textDiv = document.createElement('div');
        textDiv.innerText = "이용해주셔서 감사합니다.";
        textDiv.style.position = 'absolute';
        textDiv.style.left = '83px';
        textDiv.style.top = '698px';
        // 중앙 정렬을 위해 너비를 명시해야 합니다. (전체너비 819 - 좌우여백 83*2 ? or 100%)
        // 명세상 (83, 698)이 텍스트 박스 시작점이고 "가운데 정렬"이라면,
        // 텍스트 박스 너비는 819 - 83 - 83 = 653px 정도로 추정됩니다.
        textDiv.style.width = '653px'; 
        textDiv.style.textAlign = 'center';
        
        textDiv.style.fontFamily = "'프리텐다드', 'Pretendard', sans-serif";
        textDiv.style.fontSize = '35px';
        textDiv.style.fontWeight = '400'; // Regular
        textDiv.style.color = '#5D5D5D';
        textDiv.style.letterSpacing = '0.05em'; // 5%
        textDiv.style.lineHeight = 'normal'; // Auto
        
        qrContainer.appendChild(textDiv);

        // 3. 닫기 버튼 (UX상 필요하다면 추가, 디자인 명세에 없다면 제거 가능)
        // 일단 우측 상단에 작게 숨겨두거나 하단에 배치
        let closeBtn = document.createElement('button');
        closeBtn.innerText = '×';
        closeBtn.style.position = 'absolute';
        closeBtn.style.top = '20px';
        closeBtn.style.right = '20px';
        closeBtn.style.background = 'transparent';
        closeBtn.style.border = 'none';
        closeBtn.style.fontSize = '30px';
        closeBtn.style.cursor = 'pointer';
        closeBtn.onclick = () => { qrContainer.style.display = 'none'; };
        qrContainer.appendChild(closeBtn);
      }
    } else {
      throw new Error(result.error?.message || "업로드 실패");
    }

  } catch (error) {
    console.error("❌ 에러 발생:", error);
    if(qrContainer) {
        qrContainer.innerHTML = `<p style="color:red; text-align:center; padding-top:400px;">오류가 발생했습니다.<br>${error.message}</p>`;
        setTimeout(() => { qrContainer.style.display = 'none'; }, 3000); 
    }
  }
}