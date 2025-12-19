function drawCustomSetup() {
  // [State 5] 결과 확인 및 새로고침 (랜덤 레이아웃)
  c.style('pointer-events', 'none');
  textSize(60); fill(0); textFont(assets.fonts.hsyeolummulbit);text("이제 꾸밀 단계예요!", BASE_W/2, 100*scaleY);
  push(); textSize(30); textAlign(CENTER, TOP);fill(0); textFont(assets.fonts.pretendard_light);text("선호하는 스타일을 알려주시면, 저희가 제작해드릴게요.", BASE_W/2, 200*scaleY); pop();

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

  // 이름 입력
    //   inputName.show();

  // custom buttons -> 이거 계속 draw()에서 냅다 불러오면 오류가 나서 setup()에서 처음 한 번만 만들고 보이는 방식으로 구현했음.
  // 즉 관련 요소를 수정하려면 sketch.js 의 setup()으로 가셔야 합니다.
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

  // 컨트롤 버튼
  createBTN.parent("questionArea");
  
  cameraButton.mousePressed(() => {
    console.log('clicked')
    questionArea.html("")
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
    maintainCustomInputs();
    cameraOn = true;
    changeScene(SCENE.CAMERA);
  })

  if (!cameraOn && howmanyCap != 0) {
  let imgFilled = cameraImg.canvas.toDataURL();
  cameraButton.style("background-image", `url(${imgFilled})`);
  cameraButton.style("background-size", "cover");
  cameraButton.html('📷 눌러서 다시 찍기')
  cameraButton.style("color", "white")
  cameraButton.style("text-shadow", "2px 2px 4px black");
  }
  
  customResponse['name'] = nameInput.value();
  customResponse['mood']= customMoodbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['color'] = customColorbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['font'] = customFontbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
  customResponse['img'] = cameraImg;

  if (customResponse['name']!= '' && [2,3].includes(customResponse['mood'].length) && customResponse['color'].length == 1 && customResponse['font'].length == 1) {
    if (createBTN.style("background-color") === "rgb(121, 113, 113)") {createBTN.style("background-color", "#43E67C")};
    createBTN.style("color", "#000000");
    createBTN.going_next = true;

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

  // 선택지 저장하고 다음 단계로 넘어가기
  // TODO
  if (createBTN.going_next == true) {
  createBTN.mousePressed(() => {
    customResponse['name'] = nameInput.value();
    customResponse['mood']= customMoodbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['color'] = customColorbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['font'] = customFontbuttons.filter(btn => btn._ispressed).map(btn => btn._value);
    customResponse['img'] = cameraImg;
    
    // 다음 단계로 넘어감
    console.log(customResponse);
    changeScene(SCENE.LOAD_STICKER);
    // uploadAndGenerateQR(); // 서버 전송 및 QR 생성 요청
    // currentState = SCENE.LOAD_STICKER;
    questionArea.html("");
    questionArea.style('display', 'none');
    document.body.style.overflowY = "hidden";
    resetCustomInputs();
  });
  }
}