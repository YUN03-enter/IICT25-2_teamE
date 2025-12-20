// [5] 커스텀 화면
function drawCustomSetup() {
  // 결과 확인 및 새로고침 (랜덤 레이아웃)
  c.style('pointer-events', 'none');
  textSize(60); fill(0); textFont(assets.fonts.hsyeolummulbit);text("이제 꾸밀 단계예요!", BASE_W/2, 100*scaleY);
  push(); textSize(30); textAlign(CENTER, TOP);fill(0); textFont(assets.fonts.pretendard_light);text("선호하는 스타일을 알려주시면, 저희가 제작해드릴게요.", BASE_W/2, 200*scaleY); pop();


  // html 이용 -> 스크롤 가능한 영역 생성
  const questionArea = select('#questionArea')
  questionArea.style('display', 'block');
  document.body.style.overflowY = "auto";
  questionArea.html(""); // 기존 내용 초기화
  let domX = startX + (BASE_W/2 - 220) * S; 
  let domY = startY + 250 * S;
  nameInput.position(domX, domY + 50);
  nameInput.show();
  nameInput.style("z-index", "99");

  // 질문 로드
  for (let i=0;i<customQuestions.length;i++){
    const custom_question = customQuestions[i]
    const questionText = createDiv(custom_question);
    questionText.parent(questionArea);
    questionText.style("position", "absolute")
    questionText.style("top", (domY + i*200)+"px");
    questionText.style("left", 40+"px");
    questionText.style("font-size", "24px");
    questionText.style("font-weight", "bold");
  }

  // setup()에서 처음 한 번만 만들고 보이는 방식으로 구현되어 있음. -> 관련 요소 수정은 sketch.js 의 setup()에서 가능
  // 숨겨둔 버튼들 보여주기
  for (let mbtn of customMoodbuttons) {
    mbtn.parent('questionArea');
    mbtn.show();
  }
  for (let cbtn of customColorbuttons) {
    cbtn.parent('questionArea');
    cbtn.show();
  }
  for (let fbtn of customFontbuttons) {
    fbtn.parent('questionArea');
    fbtn.show();
  }

  // 카메라 버튼
  cameraButton.parent("questionArea");
  cameraButton.show();

  // 선택 완료 버튼
  createBTN.parent("questionArea");
  
  // 카메라 버튼이 눌리면 카메라를 찍을 수 있는 화면으로 넘어감
  cameraButton.mousePressed(() => {
    console.log('clicked')
    questionArea.html("")
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
    maintainCustomInputs();
    cameraOn = true;
    changeScene(SCENE.CAMERA);
  })


  // 카메라로 사진을 찍고 왔다면 찍은 사진 보여주기
  if (!cameraOn && howmanyCap != 0) {
  let imgFilled = cameraImg.canvas.toDataURL();
  cameraButton.style("background-image", `url(${imgFilled})`);
  cameraButton.style("background-size", "cover");
  cameraButton.html('📷 눌러서 다시 찍기')
  cameraButton.style("color", "white")
  cameraButton.style("text-shadow", "2px 2px 4px black");
  }
  
  // 사용자가 선택한 요소들을 customResponse에 저장
  customResponse['name'] = nameInput.value();
  customResponse['mood']= customMoodbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['color'] = customColorbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['font'] = customFontbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['img'] = cameraImg;


  // 지정된 숫자만큼 선택지를 골랐다면 '선택 완료' 버튼 색이 바뀌고, 클릭이 가능
  if (customResponse['name']!= '' && [2,3].includes(customResponse['mood'].length) && customResponse['color'].length == 1 && customResponse['font'].length == 1) {
    if (createBTN.style("background-color") === "rgb(121, 113, 113)") {createBTN.style("background-color", "#43E67C")};
    createBTN.style("color", "#000000");
    createBTN.going_next = true;

    // HOVER 기능
    createBTN.elt.addEventListener("mouseenter", function() {
    createBTN.style("background-color", "#33C565");
    createBTN.style("font-weight", "bold");
    createBTN.style("font-size", "21px");
    })

    createBTN.elt.addEventListener("mouseleave", function() {
      createBTN.style("background-color", "#43E67C");
      createBTN.style("font-weight", "normal");
      createBTN.style("font-size", "20px");
    })
  
  } else {
    createBTN.style("background-color", "#797171ff");
    createBTN.style("color", "#ffffffff");  
  }


  // 선택 완료 버튼을 누른 경우
  // 선택지 저장
  if (createBTN.going_next == true) {
  createBTN.mousePressed(() => {
    customResponse['name'] = nameInput.value();
    customResponse['mood']= customMoodbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['color'] = customColorbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['font'] = customFontbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['img'] = cameraImg;
    
    // 리셋 + 다음 단계로 넘어감
    console.log(customResponse);
    changeScene(SCENE.LOAD_STICKER);
    questionArea.html("");
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
    resetCustomInputs();
  });
  }
}

// [100] 카메라 화면 제어 함수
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
  }
}
