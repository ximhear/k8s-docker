# k8s·Docker 명령어 레퍼런스

복사해서 바로 따라 할 수 있는 Docker · kubectl 명령어 모음 사이트입니다.

- 홈: 명령어별 카드에 바로 실행 가능한 예시 2~3개 + 검색(`/` 키) + Docker/kubectl/레시피 필터
- 상세 페이지: 형식, 자주 쓰는 옵션 표, 따라 하는 예제(출력 예시 포함), 흔한 실수, 관련 명령
- 실전 레시피: 로컬 클러스터 첫 배포, 빌드→푸시→배포→롤백, 파드 장애 진단, 서비스 접속 불가, Docker 컨테이너 장애, 디스크 정리

## 구조

```
content/docker.mjs    # Docker 명령 데이터
content/kubectl.mjs   # kubectl 명령 데이터
content/recipes.mjs   # 상황별 레시피
build.mjs             # 의존성 없는 정적 사이트 생성기 → dist/
assets/               # CSS, JS (복사 버튼, 검색, 테마)
```

명령을 추가하려면 `content/*.mjs` 배열에 항목을 하나 추가하면 됩니다.

## 로컬 실행

```sh
node build.mjs
npx serve dist        # 또는 python3 -m http.server -d dist
```

## Vercel 배포

`vercel.json` 에 빌드 설정(`node build.mjs` → `dist`)이 들어 있으므로 Vercel 에서 이 저장소를 Import 하기만 하면 됩니다. 별도 프레임워크 설정은 필요 없습니다.
