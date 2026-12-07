# 역곡고등학교 · 우리의 마지막 페이지 2027

기존 졸업앨범의 최신 모바일 디자인과 현재 기능을 GitHub Pages용으로 정리한 소스입니다.

**먼저 `START-HERE.html`을 열어 주세요.** 이 파일은 설치 없이 읽을 수 있는 배포 설명서입니다.

## 반드시 알아둘 점

GitHub Pages는 HTML·CSS·JavaScript 화면을 호스팅합니다. 계정과 메시지를 저장하는 서버를 실행하지는 않습니다. 이 패키지는 화면은 GitHub Pages에서 실행하고, `server/gateway.js`를 Cloudflare Worker에 배포해 기존 서버 API에 연결합니다.

- Pages에 파일을 올리는 것만으로 로그인·공유 저장이 활성화되지는 않습니다.
- 연결 서버를 배포하고 `config.js`에 주소를 입력해야 현재 기능을 사용할 수 있습니다.
- 기존 서버는 `https://yeokgok-last-page-2027.silkysloth39.chatgpt.site/`입니다. 이 서버가 계속 운영되어야 합니다.
- 기존 서버·데이터베이스·회원 기록을 이번 작업에서 수정하거나 이전하지 않았습니다.
- 정수연·채아공주 등 실제 회원 데이터와 비밀번호를 ZIP이나 GitHub 저장소에 포함하지 않았습니다. 연결을 완료하면 기존 서버에 저장된 실제 기록을 로그인 후 조회합니다.
- GitHub Pages나 실제 Cloudflare 계정으로의 배포는 이 ZIP 제작 과정에서 수행하지 않았습니다.

## 유지한 기능

| 기능 | 실행 위치 |
|---|---|
| 남색 앨범 표지, 펼침 연출, 졸업 축하 연출·음악 | GitHub Pages의 브라우저 |
| 휴대폰 하단 메뉴, 검색, 앨범 페이지 이동·가로 넘김 | GitHub Pages의 브라우저 |
| 캐릭터·머리·표정·화장·의상·액세서리·포즈·배경과 이미지 저장 | 브라우저, 프로필 저장은 기존 서버 |
| 닉네임·비밀번호 가입/로그인, 이름·사진·메시지 수정 및 삭제 | 연결 서버를 통한 기존 서버 |
| 미안함·고마움·그리움·고백 스티커와 비공개 메시지 | 연결 서버를 통한 기존 서버 |
| 참여자 목록 및 공개 스티커 개수 | 연결 서버를 통한 기존 서버 |
| 예약 공개, 공개 전 메시지 보호 | 기존 서버의 시간·권한 검사 |
| 신고, 관리자 공지·공개일, 암호화 백업·복구 | 연결 서버를 통한 기존 서버 |

네컷·우리들의 단체사진·비밀편지·미니게임·시상식·칠판은 최근 삭제 요청대로 다시 넣지 않았습니다. 마음 스티커의 짧은 비공개 메시지는 유지됩니다.

표시 학교명은 이번 요청에 맞춰 `역곡고등학교`로 설정했습니다. `config.js`의 `schoolName`에서 바꿀 수 있습니다. 현재 서버의 기본 공개일 **2027년 1월 6일 00:00 한국 시간**도 유지했습니다. 연결 후에는 관리자가 설정한 서버 공개일이 우선하며, 브라우저 시계를 바꿔도 공개 전 원문을 얻을 수 없습니다.

## 가장 쉬운 배포: 화면은 Pages, 연결 서버는 Cloudflare

### 1. GitHub에 파일 업로드

1. GitHub에서 새 저장소를 만듭니다. 예: `yeokgok-yearbook`.
2. ZIP을 풀고 `yeokgok-last-page-2027` 폴더 **안에 있는 파일과 폴더**를 저장소 맨 위에 올립니다. ZIP 자체나 상위 폴더째 한 단계 더 감싸서 올리지 않습니다.
3. 저장소 목록에서 `index.html`, `config.js`, `server` 폴더가 바로 보여야 합니다.
4. GitHub Free에서 Pages를 사용하려면 공개 저장소를 사용합니다. 비공개 저장소의 Pages는 이를 지원하는 유료 요금제가 필요합니다. 비밀값이나 실제 회원 데이터를 저장소에 올리지 마세요.

### 2. 연결 서버 만들기 — 데이터베이스를 새로 만들 필요 없음

1. Cloudflare 대시보드에서 **Workers & Pages**로 이동합니다.
2. 새 Worker를 만들고 기본 예제를 배포합니다. 이름 예: `yeokgok-pages-api`.
3. 코드 편집 화면에서 기본 코드를 전부 지운 뒤 **`server/gateway.js` 전체 내용**을 붙여 넣고 배포합니다.
4. Worker의 **Settings → Variables and Secrets**에서 아래 공개 환경 변수를 추가하고 변경을 배포합니다.

| 이름 | 값 예시 |
|---|---|
| `ALLOWED_ORIGINS` | `https://내GitHub아이디.github.io` |

`내GitHub아이디`는 실제 아이디로 바꿉니다. `https://`를 포함하고, **저장소 이름이나 끝의 `/`는 넣지 않습니다.** 예를 들어 Pages 주소가 `https://minji.github.io/yeokgok-yearbook/`이면 값은 `https://minji.github.io`입니다. 사용자 도메인을 쓰면 그 도메인의 정확한 origin도 쉼표로 추가합니다. `*`는 사용하지 않습니다.

이 연결 서버는 정해진 기존 졸업앨범 API만 요청합니다. 별도 DB·새 회원 가입·관리자 비밀번호 입력은 배포 설정에 필요하지 않습니다. 실제 방문자는 사이트 안에서 자신의 닉네임과 비밀번호로 로그인합니다.

Worker 기본 주소를 열었을 때 `configured: true`가 포함된 JSON이 보이면 설정값이 등록된 상태입니다. 이것만으로 전체 로그인 성공이 검증된 것은 아니므로 마지막 점검도 하세요.

### 3. 연결 서버 주소 입력

GitHub의 `config.js`에서 다음 한 줄을 수정합니다.

```js
apiBaseUrl: 'https://실제Worker이름.실제계정이름.workers.dev',
```

맨 뒤에 `/api`를 붙이지 않습니다. `existingSiteUrl`은 안내 링크이며 `apiBaseUrl` 대신 사용할 수 없습니다. 기존 서버 주소를 `apiBaseUrl`에 바로 넣으면 기존 서버의 쿠키·출처 제한 때문에 동작하지 않습니다. 반드시 위에서 배포한 연결 서버 주소를 넣습니다.

### 4. GitHub Pages 켜기

이 패키지에 포함된 자동배포 사용:

1. 저장소 **Settings → Pages**.
2. **Build and deployment → Source: GitHub Actions** 선택.
3. 저장소 **Actions** 탭에서 **Deploy yearbook to GitHub Pages** 실행 결과를 확인합니다. 필요하면 **Run workflow**로 시작합니다.
4. 제공한 `.github/workflows/pages.yml`은 테스트를 실행하고 `_site`에 화면 파일만 모아 배포합니다. `.github` 폴더도 업로드되어 있어야 합니다.
5. 배포가 끝나면 표시되는 Pages 주소를 엽니다. 이후 `main` 수정마다 자동으로 다시 배포됩니다.

`.github` 폴더 업로드가 어렵다면 대안으로 `.github/workflows/pages.yml`을 삭제하고 **Source: Deploy from a branch → main → /(root)**를 선택할 수 있습니다. 이 방식도 수정 시 자동 배포되지만 자동 테스트는 실행하지 않습니다. 두 방식을 동시에 설정할 필요는 없습니다.

### 5. 최종 점검

- 남색 표지와 학교명이 보이는지 확인합니다.
- 기존 닉네임·비밀번호로 로그인하여 기존 프로필이 나오는지 확인합니다.
- 휴대폰에서 앨범/내 사진/친구들/내 프로필 메뉴가 화면 아래에 보이는지 확인합니다.
- 친구 목록과 스티커 개수가 나오고, 받은 마음 내용은 본인만 열리는지 확인합니다.
- 공개일 전 다른 사람의 졸업 메시지가 잠겨 있는지 확인합니다.
- 관리자 화면은 Pages 주소 뒤에 `?admin=1`을 붙여 엽니다. 예: `https://minji.github.io/yeokgok-yearbook/?admin=1`. `/manage-site/` 폴더 주소도 지원합니다.
- 기존 사이트와 Pages 사이트에서 로그인을 별도로 해야 합니다. 계정·비밀번호·프로필 데이터는 같은 기존 서버를 사용합니다.

## 파일 구성

| 경로 | 용도 |
|---|---|
| `index.html`, `style.css`, `client.js`, `avatar.js` | 실제 Pages 화면·디자인·캐릭터 |
| `config.js` | 학교명과 공개 연결 서버 주소 |
| `transport.js` | Pages에서 로그인 세션과 API 통신 처리 |
| `manage-site/index.html` | 정적 호스팅용 관리자 진입 화면 |
| `.nojekyll`, `robots.txt` | 정적 배포 보조 파일과 검색 차단 요청 |
| `server/gateway.js`, `server/wrangler.jsonc` | 기존 서버 연결용 Worker 코드·CLI 설정 |
| `scripts/` | 정적 배포 파일 생성·설정 도우미·로컬 미리보기 |
| `tests/` | 실제 원본 API를 사용하는 격리 테스트 |
| `source-original/` | 최신 원본 서버·SQL 스키마·화면 소스 참고본 |
| `.github/workflows/pages.yml` | 선택 사항인 테스트 및 Pages 자동배포 |

`source-original`은 서버를 완전히 이전하고 싶은 개발자를 위한 참고 소스입니다. 실제 DB 파일·서버 비밀값·호스팅 계정 자격증명은 없습니다. 독립 서버 이전에는 별도 DB와 비밀값 및 데이터 이전 작업이 필요합니다. 기본 연결 방식에서는 이 작업이 필요하지 않습니다.

## 로컬 확인: Node.js 24

설치할 npm 의존성 없이 다음을 실행합니다.

```sh
npm test
npm run dev
```

표시되는 포트에 접속합니다. 로컬 미리보기에는 **미리보기 친구 / preview-only-2027**이라는 합성 테스트 계정이 있으며, 메모리 DB만 사용하고 서버 종료 시 사라집니다. 운영 서버에 테스트 계정을 만들지 않습니다. 위 테스트 자격증명은 실제 서비스 계정이 아닙니다.

실제 공개 설정 상태만 보려면 `npm run preview`를 실행합니다. 이 모드는 `config.js`를 그대로 사용하며 임시 테스트 계정을 넣지 않습니다. HTML을 파일 탐색기에서 더블클릭하는 `file://` 방식으로는 JavaScript 모듈을 정상 실행할 수 없으므로 HTTP 미리보기 또는 GitHub Pages에서 엽니다.

`npm run build`는 `_site/`에 공개 화면 파일만 생성합니다. 이 폴더에는 원본 서버 코드·테스트 코드·회원 DB가 복사되지 않습니다.

CLI로 연결 서버를 배포할 개발자는 `server/wrangler.jsonc`의 `ALLOWED_ORIGINS`를 수정한 다음 `server` 폴더에서 `npx wrangler login`, `npx wrangler deploy`를 실행합니다. 대시보드 배포와 CLI 배포 중 하나만 사용하면 됩니다.

## 유지보수와 보안

- 원본 서버 주소는 `server/gateway.js` 상단 `UPSTREAM`에 고정되어 있습니다. 임의 URL을 중계하는 공개 프록시가 아닙니다.
- 연결 서버는 허용한 Pages origin에만 CORS 응답을 제공합니다. 사용자별 권한 검사는 원본 서버가 그대로 수행합니다.
- 로그인 시 발급된 세션만 브라우저에 보관하고 비밀번호는 보관하지 않습니다. `rememberLogin: false`로 바꾸면 일반 계정의 로그인도 탭 세션 저장소를 사용합니다. 관리자 로그인은 기본적으로 탭 세션 저장소를 사용합니다.
- 세션은 쿠키 대신 인증 헤더로 전달하여 브라우저의 타사 쿠키 차단에 의존하지 않습니다. 공개 PC에서는 로그아웃하세요. Pages와 같은 origin에서 실행되는 다른 스크립트도 신뢰할 수 있어야 합니다.
- 기존 서버가 비공개로 변경되거나 종료되면 이 패키지의 공유 기능도 사용할 수 없습니다. `source-original`을 이용한 독립 서버 이전은 별도 작업입니다.
- 연결 서버를 통하는 일부 접근 제한은 원본 서버에서 공유될 수 있습니다. 많은 사람이 동시에 재로그인을 반복해 제한 메시지가 뜨면 잠시 뒤 다시 시도합니다.
- 배포 서비스의 요금제·사용량 제한은 각 계정에서 확인합니다. 유료 AI API는 추가하지 않았습니다.

## 검증 범위

`VALIDATION.md`에 실제 실행한 검사를 기록했습니다. 격리된 원본 API와 연결 서버로 기능을 검증했으며, 실제 GitHub Pages/새 Cloudflare 계정으로의 배포 및 실제 계정으로의 종단간 접속은 아직 수행하지 않았습니다.

## 공식 문서

- GitHub Pages가 제공하는 정적 호스팅: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Pages 만들기: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Pages 자동배포: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Cloudflare Workers 시작: https://developers.cloudflare.com/workers/get-started/dashboard/
- Workers CORS 예제: https://developers.cloudflare.com/workers/examples/cors-header-proxy/
