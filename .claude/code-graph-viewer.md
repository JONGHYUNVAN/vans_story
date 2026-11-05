# 코드 그래프 뷰어

프로젝트 페이지(`/projects/vansdevblog`)의 구조도 자리에 들어간다. 데이터는 `vans_devblog_fastapi` 분석기가 만들고, 기준 문서는 그쪽 `code_graph_design/README.md` 다. 이 문서와 다르면 그쪽을 따른다.

코드는 `feat/code-graph-viewer` 브랜치에 있다. `main` 에 합치면 푸시 때 바로 배포되므로 아래 "배포 순서"를 지킨 뒤 합친다. 2026-11-05 에 잘못 되돌렸다가 같은 날 되살렸다.

## 들어 있는 것

| 경로 | 역할 |
|---|---|
| `src/app/api/code-graph/route.ts` | 저장소 요약 목록 (공개) |
| `src/app/api/code-graph/[repo]/route.ts` | 파일 그래프와 진단 (공개) |
| `src/app/api/code-graph/[repo]/context/route.ts` | AI 컨텍스트 마크다운 (공개) |
| `src/app/api/code-graph/flows/[flow]/route.ts` | e2e 흐름 (공개) |
| `src/components/features/projects/code-graph/` | 뷰어 화면 5개와 데이터 훅 |
| `src/lib/code-graph/graph.ts` | 영향 반경 계산, mermaid 텍스트 생성, 저장소 키 검사 |
| `src/types/codeGraph.ts` | API 응답 타입 |
| `src/messages/{ko,en}/codeGraph.json` | 화면 문구 |
| 테스트 3개 | `graph.test.ts`, `codeGraph.test.ts`, `codeGraphMessages.test.ts` |
| `src/app/projects/vansdevblog/page.tsx` | `Architecture` 자리에 뷰어를 넣는다 |
| `src/lib/i18n.ts`, `src/constants/apiConfig.ts` | 메시지 등록, 캐시 60초 |

## 패치에만 있는 것

`code-graph-viewer.patch` 는 처음 구현 전체다. 기준 커밋은 `d92c0f3` 이고 분석기 보강 전 응답 형태로 쓰였다. 아래는 일부러 넣지 않았다.

| 경로 | 내용 | 뺀 이유 |
|---|---|---|
| `src/app/api/code-graph/[repo]/analyze/route.ts`, `api.md` | 재분석 BFF | 아래 "재분석" |
| `src/constants/projects.ts` | Storybook 항목 3곳, vansDevBlog `architecture` 블록 삭제 | 분석 결과를 보고 고치는 기존 화면 내용이다. 다른 세션에서 한다 |
| `src/components/features/projects/Architecture.tsx`, `src/types/project.ts`, `src/app/projects/stock-dashboard/page.tsx` | Figma 분기 삭제, `architecture` 선택 필드화 | 위 삭제에 딸린 변경이다 |
| `public/Architecture_Diagram.webp` 삭제 (패치 밖) | 구조도 이미지 | 위와 같다 |

`projects.ts` 의 `architecture` 블록은 이제 vansdevblog 페이지에서 그려지지 않지만 그대로 남아 있다.

## 재분석

뷰어는 읽기 전용이다(설계 G-34). 재분석은 CLI `code-graph analyze` 나 `X-Internal-Key` 를 붙인 `POST {repo}/analyze/` 로 한다. 버튼을 넣으려면 먼저 풀어야 한다.

- **관리자 확인:** 패치는 Spring `GET {AUTH_API_URL}/users` 가 200 이면 관리자로 본다. vans_story_be 에 `@EnableMethodSecurity` 가 없어 `@PreAuthorize` 가 무효로 보이고, 그러면 로그인한 사용자 누구나 통과한다. 회원가입은 공개다. 코드로만 확인했고 실행하지 않았다.
- **내부 키 범위:** `INTERNAL_API_KEY` 는 NestJS·FastAPI 와 같은 값이고 색인 삭제 API 도 연다. Vercel 에 두면 노출 범위가 넓어진다.

## 배포 순서

운영 `SEARCH_API_URL` 이 아직 Django 일 수 있다(`MIGRATION_PLAN.md` Phase 6 미완). 뷰어를 먼저 배포하면 구조도 자리에 오류 문구가 나온다.

1. FastAPI 컷오버
2. `CODE_GRAPH_REPOS` 설정과 저장소 4개 분석
3. vans_story 배포

## 화면

저장소 탭과 나란히 e2e 흐름 탭이 있다. 저장소 탭은 3단이다.

- **왼쪽:** 파일 검색과 진단 목록. 고립·허브는 DI 저장소에서 빈 목록으로 오므로 비면 숨긴다. 타입 전용 위반과 순환은 구분해서 보인다.
- **가운데:** mermaid. 평소에는 레이어 간 import 건수, 파일을 고르면 1~3단계 영향 반경. 빨강은 실행 시 위반, 주황은 타입으로만 어긴 위반, 점선은 실행 때 사라지는 import 다.
- **오른쪽:** 심볼, import, 사용하는 파일, 커밋에 고정한 GitHub 링크. 선택이 없으면 기술 스택.

mermaid 노드 id 는 번호이고 라벨은 엔티티로 바꾼다. `MermaidDiagram` 이 `securityLevel: loose` 이고, 경로에 `[id]`·`(server)` 가 들어가기 때문이다.

## 확인한 것과 못 한 것

임시 서버에 실제 FastAPI 라우터·서비스를 붙이고 실제 GitHub tarball 을 분석해 브라우저로 돌렸다. Mongo 만 메모리 저장소로 바꿨다.

- **확인:** 저장소 탭, 위반 21건 중 타입 전용 14건 표시, 실행 시 순환 1묶음(2파일), 타입 전용 순환 1묶음(14파일), 영향 반경, 파일 인스펙터, 흐름 4개 10구간 경고 없음, 375px 폭 가로 넘침 없음.
- **못 한 것:** 실제 클립보드 쓰기, 영어 화면(문구 키 일치 테스트만), 실제 Mongo, 운영 환경.

## 남은 작은 문제

- e2e 흐름 제목은 백엔드 고정 표에서 와서 영어 화면에서도 한국어다.
- 공개 조회는 `proxyGet` 을 써서 타임아웃이 없다.
- API 응답 형식이 어긋나면 렌더 예외로 전역 `error.tsx` 가 페이지 전체를 덮는다. 실제로 겪었다: Next 데이터 캐시에 남은 옛 응답에 `cycle_groups` 가 없어 첫 조회가 깨졌고, 재검증 뒤에는 정상이었다. 분석기 응답을 바꿔 배포할 때 같은 일이 날 수 있다.
- `<details>` 목록 항목을 mermaid 노드 클릭과 잇지 않았다. 파일 이동은 목록으로만 한다.
- 분석기의 `GET {repo}/impact/` 는 쓰지 않는다. 영향 반경은 받은 그래프로 프론트가 계산한다.
- `.next/dev/types/validator.ts` 는 지운 라우트를 참조한 채 남으면 타입 검사와 빌드를 막는다. `next dev` 를 한 번 띄우면 다시 만들어진다.
