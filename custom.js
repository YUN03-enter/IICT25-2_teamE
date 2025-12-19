// state 5에서 쓰는 함수들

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

// mouse"Clciked"css라 되어 있던 오타 수정했습니다. sketch.js도 바꿨어요.
// 버튼을 누를 때마다 좌표가 조금씩 밀리는 문제, 제자리를 못 찾아가는 문제를 처리해보고자 했습니다.
function mouseClickedcss(btn, x, y, w, h) {
  
  // [수정] 버튼의 원래 위치와 크기를 버튼 객체 내부에 '박제'합니다.
  // 이 값은 절대 변하지 않으므로 언제든 원래 자리로 돌아갈 수 있습니다.
  if (btn._originX === undefined) {
    btn._originX = x;
    btn._originY = y;
    btn._originW = w;
    btn._originH = h;
  }

  btn.mousePressed(() => {
    if (customColorbuttons.includes(btn) || customFontbuttons.includes(btn)) {
    btn._ispressed = !btn._ispressed;

    // 1. 현재 누른 버튼의 상태 변화
    if (!btn._ispressed) {
      // [선택 해제] -> 저장해둔 원래 좌표(_origin)로 정확히 복귀
      btn.position(btn._originX, btn._originY);
      btn.size(btn._originW, btn._originH);
      
      // 스타일 초기화
      btn.style("background-color", "#ffffff");
      btn.style("color", "#000000"); // 글씨 검은색
      btn.style("font-size", "20px");
      btn.style("font-weight", "normal");
    } else {
      // [선택됨] -> 원래 좌표 기준으로 확대 및 이동
      btn.size(btn._originW * 1.02, btn._originH * 1.02);
      // 커진 크기의 절반만큼(0.01) 왼쪽 위로 이동하여 중심 유지
      btn.position(btn._originX - btn._originW * 0.01, btn._originY - btn._originH * 0.01);
      
      // 스타일 적용 (진회색 반투명 + 흰색 글씨)
      btn.style("background-color", "rgba(56, 56, 56, 0.5)");
      btn.style("color", "#ffffff");
      btn.style("font-size", "21px");
      btn.style("font-weight", "bold");
    }

    // 2. 단일 선택 로직 (폰트 버튼 그룹)
    if (customFontbuttons.includes(btn)) {
      for (let otherBtn of customFontbuttons) {
        // 내가 아닌 다른 버튼이 켜져 있다면 끔
        if (otherBtn !== btn && otherBtn._ispressed) {
          otherBtn._ispressed = false;
          
          // [핵심] 다른 버튼도 '그 버튼만의 원래 좌표'로 복귀시킴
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
    // 3. 단일 선택 로직 (색상 버튼 그룹)
    else if (customColorbuttons.includes(btn)) {
      for (let otherBtn of customColorbuttons) {
        if (otherBtn !== btn && otherBtn._ispressed) {
          otherBtn._ispressed = false;
          
          // [핵심] 다른 버튼도 '그 버튼만의 원래 좌표'로 복귀시킴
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
  
  else if (customMoodbuttons.includes(btn)) {
    let c_ = 0;
    for (let otherBtn of customMoodbuttons) {
      // 내가 아닌 다른 버튼이 켜져 있는지 확인
      if (otherBtn !== btn && otherBtn._ispressed) {c_ += 1;}
    }
      if (c_ <= 2) {
        // 버튼을 켤 수 있음
        btn._ispressed = !btn._ispressed;

    // 1. 현재 누른 버튼의 상태 변화
    if (!btn._ispressed) {
      // [선택 해제] -> 저장해둔 원래 좌표(_origin)로 정확히 복귀
      btn.position(btn._originX, btn._originY);
      btn.size(btn._originW, btn._originH);
      
      // 스타일 초기화
      btn.style("background-color", "#ffffff");
      btn.style("color", "#000000"); // 글씨 검은색
      btn.style("font-size", "20px");
      btn.style("font-weight", "normal");
    } else {
      // [선택됨] -> 원래 좌표 기준으로 확대 및 이동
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
      else if (c_ >3) {
        // 아무 동작도 발생하지 않음
      }
  }

});

}


function camera_on(){
  textAlign(CENTER); textSize(20); noStroke(); fill(0);
  text("촬영 버튼을 눌러 사진을 찍어주세요!", BASE_W/2, 50*scaleY);

  if (cameraOn) {
  capture.loadPixels();
  push();
  translate(BASE_W/2, BASE_H_DEFAULT/2);
  scale(-1,1);
  let graphics = createGraphics(640, 480);
    graphics.noStroke();

    let grid = 15;
    for (let y = 0; y < capture.height; y += grid) {
      for (let x = 0; x < capture.width; x += grid) {
        let i = (y * capture.width + x) * 4;
        let r = capture.pixels[i];
        let g = capture.pixels[i+1];
        let b = capture.pixels[i+2];
        let bright = 0.299 * r + 0.587 * g + 0.114 * b;
        let radius = map(bright, 0, 255, grid, 0);
        graphics.fill(0);
        graphics.ellipse(x, y, radius, radius);
      }
    }
    image(graphics, 0, 0, 640, 480);
  pop();
  drawLongBtn(BASE_W/2, BASE_H_DEFAULT/2 + 370*scaleY , 160, 80*scaleY, '촬영하기', 
    () => {cameraImg = get(BASE_W/2 - 320, BASE_H_DEFAULT/2 - 240, 640, 480);
    // cameraImg.save('capture_test.jpg');
    // cameraImg.loadPixels();
    // cameraImg = graphics;
    cameraOn = !cameraOn})
}
  else {
  image(cameraImg, BASE_W/2, BASE_H_DEFAULT/2, 640, 480);
  drawLongBtn(BASE_W/2 - 200, BASE_H_DEFAULT/2 + 370*scaleY, 160, 80*scaleY, '다시찍기', () => {
    cameraOn = !cameraOn
  })
  drawLongBtn(BASE_W/2 + 200, BASE_H_DEFAULT/2 + 370*scaleY, 160, 80*scaleY, '저장하기', () => {
    howmanyCap += 1;
    changeScene(SCENE.CUSTOM);
  })
  // drawButton(width/2 - 120, height/2 + 300, 160, 60, '다시찍기');
  // drawButton(width/2 + 120, height/2 + 300, 160, 60, '저장하기');
  }
   
  
}


// 커스텀 된 것들 초기화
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

//선택지 유지 - 이전화면으로 돌아갈 때
// 커스텀 된 것들 초기화
function maintainCustomInputs() {
  nameInput.hide();
  let totalW = width - 50;

  for (let mbtn of customMoodbuttons) {
    mbtn.hide();                  
  }

  for (let cbtn of customColorbuttons) {
    // cbtn._ispressed = false;
    cbtn.hide();                  
  }

  for (let fbtn of customFontbuttons) {
    // fbtn._ispressed = false;
    fbtn.hide();                  
  }
}


// 버튼 그리기 (스타일 격리 적용)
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

function isMouseOverButton(x, y, w, h) {
  return mouseX > x - w/2 && mouseX < x + w/2 && 
         mouseY > y - h/2 && mouseY < y + h/2;
}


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

function drawNavButtons() {
  drawButton(80*scaleX, 50*scaleY, 100*scaleX, 40, "< 뒤로");
  drawButton(BASE_W - 80*scaleX, 50*scaleY, 100*scaleX, 40, "처음으로");
}