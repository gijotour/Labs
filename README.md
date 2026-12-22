# GIJO Tour LaB (gijo.co.kr)

홈페이지 [gijo.co.kr](https://gijo.co.kr/) 저장소다. 상위 브랜드(Labs) 화면과 그 아래 서비스들이 한 앱에 들어 있다.
작업 규칙(서비스 경계 · CSS · 배포 전 검사)은 [CLAUDE.md](CLAUDE.md)가 정본이다.

## 주소와 폴더

| 주소 | 내용 | 폴더 |
|---|---|---|
| `/` `/tech` `/travel` | Labs 첫 화면과 갈래 | `src/labs/` |
| `/gijotour/*` | 지아이조 투어(체험판) | `src/tour-app/` |
| `/aster` `/gster` `/secmusou` `/mdstudio` `/bridgeai` `/talk` `/arcade` `/drink` | 제품 소개 | `src/product-pages/` |
| `/aster-tour` | GIJO ASTER 둘러보기 | `src/aster-tour/` |
| `/games` | 게임 목록 | `src/games/` |
| `/casino` | 카지노 룰 이해하기 | `src/casino/` |

없는 주소는 첫 화면으로 보낸다. 예전 연구 포털 주소(`/security`, `/llm`)도 그렇다.
서비스를 더할 때는 `src/App.jsx`의 `SERVICES` 배열에 한 줄을 넣는다.

## 실행과 검사

```bash
npm ci
npm run dev      # http://localhost:5173

npm run lint     # 오류 0이어야 한다
npm run build
npm test         # vitest
npm run test:py  # pytest (backend/.venv 필요, 만드는 법은 CLAUDE.md)
```

## 링크 미리보기

카톡·문자에 붙인 링크의 제목·설명·그림은 `src/share-pages.js` 에서 나온다. 빌드가 주소마다 HTML 을 하나씩 만든다(`scripts/share-preview.mjs`).

- 소개 글을 고치면 제목과 설명은 저절로 따라간다.
- 카드 그림에 든 글(제품 이름·한 줄 소개)을 고쳤으면 `npm run og:cards` 로 `public/og/` 의 그림을 다시 만들어 함께 커밋한다. 잊으면 `npm test` 가 알려 준다.
- 게임 앱과 MD Studio 도 `https://gijo.co.kr/og/…` 그림을 쓴다. 파일 이름을 바꾸지 않는다.

## 배포

`main`에 푸시하면 Netlify가 바로 배포한다. `main`이 곧 운영이다.
같은 검사를 GitHub Actions(`.github/workflows/ci.yml`)도 돌린다. 절차는 [배포 스킬](.claude/skills/deploy/SKILL.md)에 있다.
백엔드(`backend/`)는 코드와 시험만 남아 있고 배포하지 않는다.

## 이 홈페이지가 기대는 저장소

아래 저장소의 이름·주소를 바꾸거나 저장소를 지우면 홈페이지의 링크가 깨진다.

| 저장소 | 내용 | 홈페이지에서 쓰는 곳 |
|---|---|---|
| [gijotalk](https://github.com/gijotour/gijotalk) | 여행 회화 앱 | 타일, `/talk` |
| [gijodrink](https://github.com/gijotour/gijodrink) | 모임 게임 | 타일, `/drink`, `/games`, `netlify.toml`(옛 링크 넘기기) |
| [gijoarcade](https://github.com/gijotour/gijoarcade) | 혼자 하는 게임, 카지노 룰 연습판 | 타일, `/arcade`, `/games`, `/casino` |
| [secmusou](https://github.com/gijotour/secmusou) | 보안무쌍 | 타일, `/secmusou`, `netlify.toml`(`/games/secmusou/*` 대리 전송. 안드로이드 앱이 이 주소를 연다) |
| [GIJO_BridgeAI](https://github.com/gijotour/GIJO_BridgeAI) | 윈도우 프로그램 | 타일, `/bridgeai`. 설치판은 이 저장소의 릴리스에서 업데이트를 받는다 |
| [gijo-smart-md-studio](https://github.com/gijotour/gijo-smart-md-studio) | 문서 작성기 | 타일, `/mdstudio`. 설치판은 이 저장소의 릴리스에서 업데이트를 받는다 |
