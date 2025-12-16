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

  
function mouseClcikedcss(btn, x,y, w,h) {
  btn.mousePressed(() => {
    btn._ispressed = !btn._ispressed;
    if (!btn._ispressed) {
      btn.position(x,y)
      btn.size(w, h);
      btn.style("background-color", "#ffffff");
      btn.style("font-size", "20px");
      btn.style("font-weight", "normal");
    } else {
      btn.size(w*1.02, h*1.02);
      btn.position(x - w*0.01, y-0.01*h)
      btn.style("background-color", "#9fcdebff");
      btn.style("font-size", "21px");
      btn.style("font-weight", "bold");
    }

  if (customFontbuttons.includes(btn)) {
    let idx = customFontbuttons.indexOf(btn);
    for(let i=0;i<customFontbuttons.length;i++){
      if (i!==idx && customFontbuttons[i]._ispressed == true){
        let chn_btn = customFontbuttons[i]
        chn_btn._ispressed = false;
        let x = chn_btn.elt.offsetLeft;
        let y = chn_btn.elt.offsetTop;
        let w = (width - 50)/5 - 15;
        let h = 55;
        chn_btn.position(x+0.01*w, y+0.01*h);
        chn_btn.size(w,h);
        chn_btn.style("background-color", "#ffffff");
        chn_btn.style("font-size", "20px");
        chn_btn.style("font-weight", "normal");
      }
    }
  }
  else if (customColorbuttons.includes(btn)) {
    let idx = customColorbuttons.indexOf(btn);
    for(let i=0;i<customColorbuttons.length;i++){
      if (i!==idx && customColorbuttons[i]._ispressed == true){
        let chn_btn = customColorbuttons[i]
        chn_btn._ispressed = false;
        let x = chn_btn.elt.offsetLeft;
        let y = chn_btn.elt.offsetTop;
        let w = (width - 50)/5 - 15;
        let h = 55;
        chn_btn.position(x+0.01*w, y+0.01*h);
        chn_btn.size(w,h);
        chn_btn.style("background-color", "#ffffff");
        chn_btn.style("font-size", "20px");
        chn_btn.style("font-weight", "normal");
      }
    }
  }
  
})};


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
    mbtn.style("font-size", "20px");
    mbtn.style("font-weight", "normal");
    mbtn.hide();                  
  }

  for (let cbtn of customColorbuttons) {
    cbtn._ispressed = false;
    cbtn.size(totalW/5 - 15, 55);
    cbtn.style("background-color", "#ffffff");
    cbtn.style("font-size", "20px");
    cbtn.style("font-weight", "normal");
    cbtn.hide();                  
  }

  for (let fbtn of customFontbuttons) {
    fbtn._ispressed = false;
    fbtn.size(totalW/5 - 15, 55);
    fbtn.style("background-color", "#ffffff");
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