---
name: deploy
description: GIJO Labs 프로젝트를 프로덕션에 배포한다. 프론트엔드(Netlify)가 GitHub main 브랜치 푸시로 자동 배포되므로, 이 스킬은 빌드 검증 → main 동기화 → 푸시 → 배포 결과 확인까지를 담당한다. 백엔드는 현재 배포하지 않는다. "배포해줘", "deploy", "프로덕션 반영", "라이브 올려줘" 요청 시 사용.
---

# GIJO Labs 배포

## 배포 아키텍처

이 저장소는 **Git 푸시 기반 자동 배포**다. 배포 명령어를 직접 실행하는 것이 아니라, `main` 브랜치에 푸시하면 Netlify가 감지해서 빌드·배포한다.

> **백엔드는 배포하지 않는다.** Railway 배포는 2026-09-02 에 중단했다.
> 트라이얼 만료 + 4개월간 빌드 실패 상태였고, 그동안 화면은 `src/data/mockDb.js`
> 기반으로 정상 동작했다. 즉 현재 제품에 서버 DB가 필요 없다는 뜻이다.

| 대상 | 플랫폼 | 트리거 | 설정 파일 |
|---|---|---|---|
| 프론트엔드 (React/Vite) | Netlify | `main` 푸시 | `netlify.toml` |
| 백엔드 (FastAPI) | **미배포** | — | — |

- **저장소**: `git@github.com:gijotour/Labs.git`
- **GitHub Actions** — `.github/workflows/ci.yml` 이 `main` 푸시와 모든 PR 에서 lint · build · vitest · pytest 를 돌린다.
  `main` 푸시는 곧 배포이므로, 푸시한 뒤 CI 로 확인하지 말고 푸시 **전에** 아래 게이트를 먼저 통과시킨다.
- **Netlify**: `npm run build` → `dist` 퍼블리시, `/*` → `/index.html` 200 리다이렉트(SPA 라우팅)
- **백엔드**: `backend/` 코드는 저장소에 남아 있으나 어디에도 배포되지 않는다.
  로컬에서 `cd backend && .venv/Scripts/python -m uvicorn main:app` 으로 띄워 쓸 수는 있다.
  프론트는 `VITE_API_URL` 미설정 시 API 호출을 아예 하지 않으므로(`isRailwayApiEnabled()`)
  백엔드가 없어도 화면이 깨지지 않는다.

### 배포 전 품질 게이트

`main` 푸시 전에 네 가지를 모두 통과시킨다. 하나라도 실패하면 푸시하지 않는다.

```
npm run lint     # 오류 0 이어야 한다. 하나라도 나오면 푸시하지 않는다
npm run build    # 반드시 통과
npm test         # vitest — 프론트
cd backend && .venv/Scripts/python -m pytest -q   # 백엔드
```

`pytest`의 `test_api_contract.py`는 프론트가 호출하는 API 경로가 백엔드에 실제로
존재하는지 정적으로 대조한다. **이 테스트가 실패하면 배포하면 안 된다.**
과거에 `/api/guides`·`/api/users`가 배포 백엔드에 없어 관리자 화면이 죽은 적이 있다.

### 필수 환경변수 (Netlify)

`.env.example` 참고. **빌드 시점에 주입**되므로 값을 바꾸면 재배포가 필요하다.

| 키 | 용도 | 미설정 시 |
|---|---|---|
| `VITE_KAKAO_CHANNEL_URL` | 카톡 상담 버튼 | 버튼이 렌더되지 않음 |
| `VITE_API_URL` | 백엔드 주소 | API 를 부르지 않고 예시 자료로 동작. 백엔드를 배포하지 않으므로 **비워 두는 것이 정상**이다. 투어를 정식으로 열기 전에 Netlify 에 옛 주소가 남아 있으면 지운다 |

미설정이어도 빌드는 통과한다. 카카오 채널이 정해지면 그때 `VITE_KAKAO_CHANNEL_URL` 을 등록한다.

### 이 환경의 제약

- `netlify` CLI 는 쓰지 않는다. 임의로 설치하지 말고, Netlify 빌드 로그가 필요하면 사용자에게 대시보드 확인을 요청할 것.
- `gh` CLI 로 푸시 결과와 CI 결과를 확인한다.
- 여러 세션이 이 저장소를 동시에 고친다(git worktree). 푸시 직전에 `git fetch origin main` 으로 그 사이 들어온 커밋이 있는지 본다.

---

## 배포 절차

### 1단계 — 현재 상태 파악

```bash
git status --short
git branch --show-current
git rev-list --left-right --count origin/main...HEAD
```

- 작업 트리가 더러우면 **먼저 사용자에게 커밋 여부를 확인**한다. 임의로 커밋하지 말 것.
- `origin/main...HEAD` 결과가 `0	0`이면 이미 동기화된 상태 → 배포할 새 변경이 없다. 사용자에게 알리고 중단한다.

### 2단계 — 빌드 검증 (필수)

```bash
npm run build
```

- **반드시 통과해야 한다.** 실패하면 배포를 중단하고 오류를 먼저 수정한다. Netlify는 같은 명령을 실행하므로, 로컬에서 실패하면 프로덕션에서도 실패한다.
- 정상 시 `dist/index.html`, `dist/assets/*` 생성. 참고 소요 시간 ~0.5초.

```bash
npm run lint
```

- **차단 조건이다.** 현재 오류 0(2026-12-22 확인)이다. 하나라도 나오면 배포를 멈추고 먼저 고친다.

### 3단계 — main으로 반영

현재 브랜치가 `main`이 아니면, 사용자에게 **머지 방식을 확인한 뒤** 진행한다. 브랜치 전략을 임의로 결정하지 말 것.

```bash
git checkout main
git merge <작업브랜치>
git push origin main
```

현재 브랜치가 이미 `main`이면 바로:

```bash
git push origin main
```

> ⚠️ worktree에서는 다른 worktree가 점유한 브랜치로 `checkout`이 불가능하다. 실패하면 `git worktree list`로 어느 경로가 해당 브랜치를 쓰는지 확인하고, 머지를 그쪽에서 하도록 안내한다.

### 4단계 — 배포 결과 확인

푸시 직후:

```bash
git log --oneline -1 origin/main
git rev-list --left-right --count origin/main...HEAD   # 0	0 이어야 정상
```

그 다음 CI 결과와 실제 화면을 확인한다:

```bash
gh api repos/gijotour/Labs/commits/main/check-runs --jq '.check_runs[]|"\(.name) \(.conclusion)"'
curl -s https://gijo.co.kr/ | grep -o 'assets/index-[^"]*'   # 지금 떠 있는 파일
```

- **이번에 바꾼 문구가 떠 있는 파일 안에 있는지** 본다. 파일 이름은 Netlify 환경값 때문에 로컬 빌드와 다를 수 있어 이름 비교만으로 판단하지 않는다.
- 빌드가 실패했으면 화면은 이전 판 그대로다. 사용자에게 **Netlify 대시보드**의 빌드 로그 확인을 요청한다.

배포 완료를 **확인 없이 단정하지 말 것.** 푸시까지 완료했다면 "푸시 완료, Netlify 자동 배포 진행 중"이라고 사실대로 보고한다.

---

## 로컬 확인 (배포 전 눈으로 볼 때)

```bash
npm run dev              # Vite 개발 서버 → http://localhost:5173
npm run preview          # 빌드 결과물 확인 (프로덕션과 동일)
```

주요 경로: `/` (Labs 첫 화면) · `/tech` · `/travel` · `/aster` · `/games` · `/gijotour/*` (투어)

> `start.sh` / `stop.sh` / `status.sh`는 **Linux 전용**이다. `fuser` 명령과 `venv/` 경로를 쓰기 때문에 윈도우와 macOS에서는 동작하지 않는다. 위의 npm 스크립트를 쓸 것. `start_server.sh`는 `/home/john/...` 하드코딩 경로라 사용 불가.

---

## 트러블슈팅

**빌드는 되는데 배포 후 새로고침 시 404**
→ SPA 리다이렉트 문제. `netlify.toml`의 `/*` → `/index.html` 200 규칙이 살아있는지 확인.

**백엔드 API가 응답하지 않음**
→ 정상이다. 백엔드는 배포되지 않는다. 관리자 가이드/사용자 화면은
  "백엔드 API가 설정되지 않았습니다" 안내를 띄우고 입력폼을 비활성화한다.
  다시 배포가 필요해지면 `backend/` 코드와 pytest 6건이 그대로 남아 있으므로
  호스팅만 새로 붙이면 된다.

**푸시가 거부됨 (non-fast-forward)**
→ `git fetch origin && git log --oneline origin/main -5`로 원격에 무엇이 들어왔는지 확인한 뒤, 사용자에게 리베이스/머지 방침을 묻는다. `--force`는 사용하지 말 것.

---

## 알려진 이슈 (배포와 별개, 기회 될 때 정리)

- 백엔드는 `backend/`(FastAPI) 하나뿐이다. 공존하던 Node 백엔드 `server/`는 제거됐다.
  두 백엔드가 같은 `DATABASE_URL`에 서로 다른 `proposals` 스키마를 만들던 충돌이 있었다.
