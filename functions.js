/*
 * custom.js
 * - UI 요소 관련 함수
 * - 초기화 및 경고창 관련 함수
 */

// ==========================================
// 1. UI 요소 관련 함수
// ==========================================

// 2배율 이미지 그리기(좋은 해상도를 위해 실제 출력할 크기보다 2배 큰 이미지를 저장해둠)
function drawImage2x(img, x, y) { if (img) image(img, x, y, scaleX*img.width/2, scaleY*img.height/2); }
function drawImage2x_bg(img, x, y) { if (img) image(img, x, y, scaleX*img.width/2 - scaleX*8, scaleY*img.height/2); }
function drawImage4x(img, x, y) { if (img) image(img, x, y, scaleX*img.width/4, scaleY*img.height/4); }

// 장면 변경 용도
function changeScene(next) {
  currentState = next;
  sceneStartFrame = frameCount;
  window.scrollTo(0, 0);
  if (currentState !== SCENE.CUSTOM && nameInput) nameInput.hide();
  if (currentState !== SCENE.DETAIL && detailInput) detailInput.hide();
}

// 3초 자동 넘김 용도
function autoTransition(nextScene, seconds) {
  if ((frameCount - sceneStartFrame) / 60 > seconds) changeScene(nextScene);
}

// 그라데이션 용도(배경)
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

// 그림자 효과 스티커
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

// 자글자글한 원 그리기 (Noise)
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
  
  // 선택되면 배경 검은색, 아니면 원래 색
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

// 타원 버튼 (화면 1)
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
  
  // 호버 시 배경 검은색, 아니면 원래 테마색
  fill(isHover ? 0 : bgCol);

  beginShape();
  for (let a = 0; a < 360; a += 5) {
    let offset = map(noise(a * 0.1 + 100), 0, 1, -3, 3);
    let rX = (w / 2) + offset; let rY = (h / 2) + offset;
    vertex(rX * cos(a), rY * sin(a));
  }
  endShape(CLOSE);

  // 호버 시 글씨 흰색, 아니면 검은색
  fill(isHover ? 255 : 0); 
  noStroke(); textAlign(CENTER, CENTER);
  if(assets.fonts.hsyeolummulbit) textFont(assets.fonts.hsyeolummulbit);
  textSize(35); text(`[${label}]`, 0, -30); 
  if(assets.fonts.pretendard_light) textFont(assets.fonts.pretendard_light);
  textSize(25); textLeading(30); text(subLabel, 0, 30); 
  pop();
}

// 옵션 버튼 (끝이 둥근 사각형)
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

// 직접 입력 버튼 (텍스트만 표시)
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

// 완료 버튼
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


// (0-2 화면) 선택 완료 버튼용, 색을 지정해놔서 이 화면에서만 사용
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

// (4 화면) 선택지 버튼 그리기에 활용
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

// (4 화면) 선택지 버튼, 정사각형 모양 + 책, 저자 정보 출력
function drawCardBtn(x, y, w, h, data, onClick) {
  if(data.author.length + data.book.length > 18) {
  drawLongBtn(x, y, w, h, data.content + `\n- ${data.author}, \n <${data.book}>`, onClick);
  }
  else {drawLongBtn(x, y, w, h, data.content + `\n- ${data.author}, <${data.book}>`, onClick);}
}

function drawBtn(x, y, w, h, label, onClick) {
  drawLongBtn(x, y, w, h, label, onClick);
}

// 확정 팝업 전용 버튼 그리기 함수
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

// 버튼 그리기 (스타일 격리 적용)
// 뒤로 가기, 처음으로 함수에 적용
function drawButton(x, y, w, h, label) {
  push(); 
  rectMode(CENTER); 
  let isHover = isMouseOverButton(x, y, w, h);
  if (isHover) {
    fill(245, 245, 255); stroke(0); strokeWeight(2);
    rect(x, y, w * 1.02, h * 1.05, 10);
    fill(0); noStroke(); textAlign(CENTER, CENTER);
    textSize(label.length > 25 ? 17 : 21); textStyle(BOLD); 
  } else {
    fill(255); stroke(0); strokeWeight(1);
    rect(x, y, w, h, 10);
    fill(0); noStroke(); textAlign(CENTER, CENTER);
    textSize(label.length > 25 ? 16 : 20); textStyle(NORMAL);
  }
  text(label, x, y);
  pop(); 
}

// 버튼 그리기 (스타일 격리 적용)
// 뒤로 가기, 처음으로 함수에 적용
// HOVER
function isMouseOverButton(x, y, w, h) {
  return mouseX > x - w/2 && mouseX < x + w/2 && 
         mouseY > y - h/2 && mouseY < y + h/2;
}

// 뒤로 가기, 처음으로 버튼 함께 그려주는 함수
function drawNavButtons() {
  drawButton(80*scaleX, 50*scaleY, 100*scaleX, 40, "< 뒤로");
  drawButton(BASE_W - 80*scaleX, 50*scaleY, 100*scaleX, 40, "처음으로");
}

// [5] 커스텀 화면에서 쓰는 HTML 버튼에 적용되는 함수들
// HOVER 시 색 변경
function mouseOvercss(btn, x, y, w, h) {
  btn.elt.addEventListener("mouseenter", function() {
    if (!btn._ispressed) {
  btn.size(w*1.02, h*1.02);
  btn.position(x-w*0.01, y-h*0.01);
  btn.style("background-color", "#9fcdebff");
  btn.style("font-size", "21px");
  btn.style("font-weight", "bold");
}});

  btn.elt.addEventListener("mouseleave", function() {
    if (!btn._ispressed) {
  btn.position(x,y);
  btn.size(w, h);
  btn.style("background-color", "#ffffff");
  btn.style("font-size", "20px");
  btn.style("font-weight", "normal");
}}); 
}

// 버튼 클릭
function mouseClickedcss(btn, x, y, w, h) {  
  // 원래 위치 저장
  if (btn._originX === undefined) {
    btn._originX = x;
    btn._originY = y;
    btn._originW = w;
    btn._originH = h;
  }

  btn.mousePressed(() => {

    // 1. 색상 및 폰트 버튼의 경우 (각 하나만 선택 가능)
    if (customColorbuttons.includes(btn) || customFontbuttons.includes(btn)) {
    btn._ispressed = !btn._ispressed;

    // 1-1. 현재 누른 버튼의 상태 변화
    if (!btn._ispressed) {
      // 선택 해제시 -> 저장해둔 원래 좌표(_origin)로 정확히 복귀
      btn.position(btn._originX, btn._originY);
      btn.size(btn._originW, btn._originH);
      
      // 스타일 초기화
      btn.style("background-color", "#ffffff");
      btn.style("color", "#000000"); // 글씨 검은색
      btn.style("font-size", "20px");
      btn.style("font-weight", "normal");
    } else {
      // 선택 시 -> 원래 좌표 기준으로 확대 및 이동
      btn.size(btn._originW * 1.02, btn._originH * 1.02);
      // 커진 크기의 절반만큼(0.01) 왼쪽 위로 이동하여 중심 유지
      btn.position(btn._originX - btn._originW * 0.01, btn._originY - btn._originH * 0.01);
      
      // 스타일 적용 (진회색 반투명 + 흰색 글씨)
      btn.style("background-color", "rgba(56, 56, 56, 0.5)");
      btn.style("color", "#ffffff");
      btn.style("font-size", "21px");
      btn.style("font-weight", "bold");
    }

    // 1-2. 단일 선택 로직 (폰트 버튼 그룹)
    if (customFontbuttons.includes(btn)) {
      for (let otherBtn of customFontbuttons) {
        // 내가 아닌 다른 버튼이 켜져 있다면 끔
        if (otherBtn !== btn && otherBtn._ispressed) {
          otherBtn._ispressed = false;
          
          // 또한 다른 버튼을 원래 좌표로 복귀시킴
          if (otherBtn._originX !== undefined) {
             otherBtn.position(otherBtn._originX, otherBtn._originY);
             otherBtn.size(otherBtn._originW, otherBtn._originH);
          }
          
          otherBtn.style("background-color", "#ffffff");
          otherBtn.style("color", "#000000");
          otherBtn.style("font-size", "20px");
          otherBtn.style("font-weight", "normal");
        }
      }
    }
    // 1-3. 단일 선택 로직 (색상 버튼 그룹)
    else if (customColorbuttons.includes(btn)) {
      for (let otherBtn of customColorbuttons) {
        if (otherBtn !== btn && otherBtn._ispressed) {
          otherBtn._ispressed = false;
          
          // 또한 다른 버튼을 원래 좌표로 복귀시킴
          if (otherBtn._originX !== undefined) {
             otherBtn.position(otherBtn._originX, otherBtn._originY);
             otherBtn.size(otherBtn._originW, otherBtn._originH);
          }
          
          otherBtn.style("background-color", "#ffffff");
          otherBtn.style("color", "#000000");
          otherBtn.style("font-size", "20px");
          otherBtn.style("font-weight", "normal");
        }
      }
    }
  }

  // 2. 무드 버튼인 경우, 2개 또는 3개만 선택할 수 있음
  else if (customMoodbuttons.includes(btn)) {
    // 2-1. 이미 켜져있는 버튼의 수 측정
    let c_ = 0;
    for (let otherBtn of customMoodbuttons) {
      // 내가 아닌 다른 버튼이 켜져 있는지 확인
      if (otherBtn !== btn && otherBtn._ispressed) {c_ += 1;}
    }

    // 2-2. 2개 이하만 켜져 있다면 지금 누른 버튼을 켤 수 있음
      if (c_ <= 2) {
        btn._ispressed = !btn._ispressed;

    // 현재 누른 버튼의 상태 변화
    if (!btn._ispressed) {
      // 선택 해제 시 -> 원래 좌표로 정확히 복귀
      btn.position(btn._originX, btn._originY);
      btn.size(btn._originW, btn._originH);
      
      // 스타일 초기화
      btn.style("background-color", "#ffffff");
      btn.style("color", "#000000"); // 글씨 검은색
      btn.style("font-size", "20px");
      btn.style("font-weight", "normal");
    } else {
      // 선택 시 -> 원래 좌표 기준으로 확대 및 이동
      btn.size(btn._originW * 1.02, btn._originH * 1.02);
      // 커진 크기의 절반만큼(0.01) 왼쪽 위로 이동하여 중심 유지
      btn.position(btn._originX - btn._originW * 0.01, btn._originY - btn._originH * 0.01);
      
      // 스타일 적용 (진회색 반투명 + 흰색 글씨)
      btn.style("background-color", "rgba(56, 56, 56, 0.5)");
      btn.style("color", "#ffffff");
      btn.style("font-size", "21px");
      btn.style("font-weight", "bold");
    }
      }

      // 3개 이상 켜져 있다면 아무 동작도 발생하지 않음
      else if (c_ >3) {
      }
  }
});
}

// ==========================================
// 2. 초기화 및 경고창 관련 함수
// ==========================================


// 초기화 함수
function resetService() {
  // 질문 영역(DOM) 숨기기
  const questionArea = select('#questionArea');
  if (questionArea) {            
    questionArea.html("");
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
  }

  // QR 팝업창 자동 닫기 및 내용 비우기
  const qrContainer = document.getElementById("qrcode");
  if (qrContainer) {
    qrContainer.style.display = 'none';
    qrContainer.innerHTML = ""; 
  }

  // 사용자 데이터 초기화
  userData = {
    keywords2025: [],     
    appTheme: "green",    
    goalCategory: "",     
    goalLabel: "",        
    goalSlogan: "",       
    goalDetail: "",       
    isDirectInput: false, 
    selectedSentence: {"content" : "안녕하세요. \n 반갑습니다.", "author" : "정문기입", "book" : "정보문화기술입문"}, 
    cardBgColor: "#FFFFFF", 
  };
  detail_input_show = 0;
  result = null; 
  resetCustomInputs(); // custom 화면의 입력창 초기화 함수 호출

  //카메라 및 기타 상태 변수 초기화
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

  showConfirmPopup = false;
  floatingSticker_list = [];
}

// 뒤로 가기 버튼
function goBack() {

  // 현재 화면 마다 다른 초기화 로직
  if (currentState ==  1) {changeScene(SCENE.REFLECTION)};
  if (currentState == 2) {changeScene(SCENE.GOAL);
    userData.goalDetail = '';
    detail_input_show = 0;
  };
  if (currentState ==  4) {changeScene(SCENE.DETAIL);
    // 기존 선택지는 클릭된 상태로 보임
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

// [화면 5]에서 커스텀 된 것들 초기화하는 함수
function resetCustomInputs() {
  nameInput.value(''); 
  nameInput.hide();
  let totalW = width - 50;

  for (let mbtn of customMoodbuttons) {
    mbtn._ispressed = false;
    mbtn.size(totalW/5 - 15, 55);
    mbtn.style("background-color", "#ffffff");
    mbtn.style("color", "#000000")
    mbtn.style("font-size", "20px");
    mbtn.style("font-weight", "normal");
    mbtn.hide();                  
  }

  for (let cbtn of customColorbuttons) {
    cbtn._ispressed = false;
    cbtn.size(totalW/5 - 15, 55);
    cbtn.style("background-color", "#ffffff");
    cbtn.style("color", "#000000")
    cbtn.style("font-size", "20px");
    cbtn.style("font-weight", "normal");
    cbtn.hide();                  
  }

  for (let fbtn of customFontbuttons) {
    fbtn._ispressed = false;
    fbtn.size(totalW/5 - 15, 55);
    fbtn.style("background-color", "#ffffff");
    fbtn.style("color", "#000000")
    fbtn.style("font-size", "20px");
    fbtn.style("font-weight", "normal");
    fbtn.hide();                  
  }
  createBTN.going_next = false;

  cameraButton = createButton(`📷 눌러서 사진 촬영`);
  cameraButton.position(width/2 - 320, 1100);
  cameraButton.size(640, 480);
  cameraButton.style("background-color", "#ffffff");
  cameraButton.style("font-size", "22px");
  cameraButton.style("border-radius", "15px");
  mouseOvercss(cameraButton, width/2 - 320, 1100, 640, 480);
  cameraButton.hide()
}

// [화면 5]에서 커스텀 된 것들을 유지하는 함수
// camera로 넘어갔다가 오는 경우 저장하기 위해 사용
function maintainCustomInputs() {
  nameInput.hide();

  for (let mbtn of customMoodbuttons) {
    mbtn.hide();                  
  }

  for (let cbtn of customColorbuttons) {
    cbtn.hide();                  
  }

  for (let fbtn of customFontbuttons) {
    fbtn.hide();                  
  }
}


// 마우스 움직일 때도 타이머 리셋
function mouseMoved() {
  lastInteractionFrame = frameCount;
}

// 타임아웃 체크 및 경고창 표시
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

// drawTimeoutPopup (HTML DOM 버전)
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