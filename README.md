# Rabbit Market

[![눈 내리는 밤, 큰 트리와 가게와 눈사람이 있는 크리스마스 마켓](share.jpg)](https://batlabresearch.github.io/YENA/)

공룡, 행성, 무지개, 바다, 숲 놀이 앱을 한 주소에서 골라 들어가는 크리스마스 마켓입니다.

**바로 열기: https://batlabresearch.github.io/YENA/**

- 카드를 누르면 앱이 열립니다. 좁은 화면에서는 옆으로 밀면 나머지 카드가 나옵니다. 앱 안의 트리 버튼을 누르면 마켓으로 돌아옵니다.
- 아이디는 여기서 한 번만 만들면 다섯 앱이 함께 씁니다. 예전에 앱에서 만든 아이디는 이름이 같으면 하나로 묶이고, 별과 카드도 그대로 이어집니다.
- 오른쪽 아래 톱니바퀴를 1.5초 동안 누르면 아이디를 고치거나 지울 수 있습니다. 놀이 설명을 들려줄 언어(영어, 한국어, 중국어 중 하나)와 단어를 읽어 줄 언어(여러 개 가능)도 여기서 아이디마다 정하고, 다섯 앱에 함께 적용됩니다. 하루 사용 시간과 놀이 단계는 각 앱의 톱니바퀴에서 정합니다(Ocean World에는 아직 없고, Forest World에는 놀이 단계만 있습니다).
- 기록은 쓰는 기기에만 남고 어디로도 보내지 않습니다.
- 한 번 열어 둔 앱은 인터넷 없이도 열립니다.

## 들어 있는 앱

| 앱 | 주소 | 저장소 |
|---|---|---|
| Dino Park | https://batlabresearch.github.io/Dino/ | [Dino](https://github.com/batlabresearch/Dino) |
| Planet Helper | https://batlabresearch.github.io/planet-helper/ | [planet-helper](https://github.com/batlabresearch/planet-helper) |
| Rainbow World | https://batlabresearch.github.io/rainbow/ | [rainbow](https://github.com/batlabresearch/rainbow) |
| Ocean World | https://batlabresearch.github.io/ocean/ | [ocean](https://github.com/batlabresearch/ocean) |
| Forest World | https://batlabresearch.github.io/forest/ | [forest](https://github.com/batlabresearch/forest) |

## 태블릿에 설치하기

크롬에서 위 주소를 열고, 오른쪽 위 메뉴에서 "홈 화면에 추가"를 누르면 앱처럼 전체 화면으로 열립니다.

## 파일을 고친 뒤

`python tools/pack.py`를 실행하면 인터넷 없이 쓰는 파일 목록과 버전(`sw.js`)이 새로 만들어집니다.

## 사용한 자료 (Credits)

| 자료 | 출처 | 조건 |
|---|---|---|
| 마켓의 3D, 그림, 효과음 | 이 화면을 위해 코드로 직접 만듦 | |
| 카드의 5초 영상, 아이디 그림 | 다섯 앱의 화면에서 찍음. 행성과 별 사진은 [Solar System Scope](https://www.solarsystemscope.com/textures/) | 행성과 별 사진은 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), 크기를 줄이고 얼굴을 그려 사용 |
| 글꼴 (`fonts/`) | Quicksand, Noto Sans KR | [SIL OFL 1.1](licenses/OFL-1.1.txt), 필요한 글자만 남김 |
| 3D (`js/vendor/three.js`) | [three.js](https://threejs.org) | [MIT](licenses/three.js-MIT.txt) |
