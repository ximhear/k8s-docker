// Docker 명령어 데이터
// quick: 홈 카드에 보이는 바로 따라 하는 예시 / detail: 상세 페이지
export const docker = [
  // ───────────────────────── 컨테이너 실행·관리
  {
    slug: 'run',
    name: 'docker run',
    category: '컨테이너 실행·관리',
    summary: '이미지로 새 컨테이너를 만들고 실행',
    keywords: ['실행', '시작', '포트', '볼륨', '환경변수', 'detach'],
    quick: [
      { note: 'nginx를 백그라운드로 띄우고 localhost:8080 으로 접속', cmd: 'docker run -d --name web -p 8080:80 nginx:alpine' },
      { note: '일회용 셸 (종료하면 컨테이너 자동 삭제)', cmd: 'docker run --rm -it ubuntu:24.04 bash' },
      { note: '현재 폴더를 마운트 + 환경변수 전달', cmd: 'docker run --rm -v "$PWD":/app -w /app -e NODE_ENV=dev node:22 node index.js' },
    ],
    detail: {
      intro: '이미지에서 컨테이너를 **생성 + 시작**합니다. 로컬에 이미지가 없으면 자동으로 pull 합니다. 가장 많이 쓰는 명령이라 옵션 조합을 익혀두면 좋습니다.',
      syntax: 'docker run [옵션] <이미지>[:태그] [명령] [인자...]',
      options: [
        ['-d, --detach', '백그라운드 실행. 컨테이너 ID만 출력하고 터미널을 돌려줌'],
        ['-it', '`-i`(표준입력 유지) + `-t`(TTY). 셸에 들어갈 때 같이 씀'],
        ['--rm', '컨테이너가 종료되면 자동 삭제. 일회성 작업에 필수'],
        ['--name <이름>', '컨테이너 이름 지정. 없으면 랜덤 이름(`eager_turing` 같은)'],
        ['-p <호스트>:<컨테이너>', '포트 공개. `-p 127.0.0.1:8080:80` 처럼 바인딩 IP 지정 가능'],
        ['-v <호스트경로|볼륨>:<컨테이너경로>[:ro]', '볼륨/바인드 마운트. `:ro` 는 읽기 전용'],
        ['-e KEY=VALUE / --env-file <파일>', '환경변수 지정 / 파일(.env)에서 읽기'],
        ['-w <경로>', '작업 디렉터리'],
        ['--network <네트워크>', '연결할 네트워크. 같은 사용자 정의 네트워크면 이름으로 통신 가능'],
        ['--restart <정책>', '`no` | `on-failure[:N]` | `unless-stopped` | `always`'],
        ['--memory 512m / --cpus 1.5', '리소스 제한'],
        ['--entrypoint <명령>', '이미지의 ENTRYPOINT 덮어쓰기 (디버깅 시 유용)'],
        ['--platform linux/amd64', 'Apple Silicon 등에서 다른 아키텍처 이미지 실행'],
        ['-u <uid>:<gid>', '실행 사용자 지정. 마운트한 파일 권한 문제 해결에 사용'],
      ],
      examples: [
        {
          title: '웹 서버 띄우고 접속 확인',
          cmd: `docker run -d --name web -p 8080:80 nginx:alpine
curl -I http://localhost:8080`,
          out: `HTTP/1.1 200 OK
Server: nginx/1.27.3
Content-Type: text/html`,
          note: '정리할 땐 `docker rm -f web` 한 줄이면 됩니다.',
        },
        {
          title: '일회성 컨테이너로 명령만 실행',
          desc: '로컬에 도구를 설치하지 않고 특정 버전의 툴을 써볼 때 유용합니다.',
          cmd: `docker run --rm python:3.12-slim python -c "import sys; print(sys.version)"
docker run --rm -it alpine:3.20 sh   # 종료(exit)하면 컨테이너도 사라짐`,
          out: '3.12.8 (main, Dec  4 2024, 20:38:26) [GCC 12.2.0]',
        },
        {
          title: '현재 폴더를 컨테이너에 마운트해서 개발',
          desc: '호스트의 코드를 수정하면 컨테이너 안에서 바로 반영됩니다. 생성 파일의 소유자가 root가 되지 않도록 `-u` 를 같이 줍니다.',
          cmd: 'docker run --rm -it -v "$PWD":/app -w /app -u "$(id -u):$(id -g)" -p 3000:3000 node:22 npm run dev',
        },
        {
          title: 'DB 컨테이너: 환경변수 + 이름 있는 볼륨 + 재시작 정책',
          cmd: `docker volume create pgdata
docker run -d --name pg \\
  -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=app \\
  -v pgdata:/var/lib/postgresql/data \\
  -p 5432:5432 --restart unless-stopped \\
  postgres:16`,
          note: '컨테이너를 지워도 `pgdata` 볼륨의 데이터는 남습니다. 다시 같은 `-v pgdata:...` 로 띄우면 그대로 복구.',
        },
        {
          title: '같은 네트워크의 다른 컨테이너를 이름으로 호출',
          cmd: `docker network create appnet
docker run -d --name redis --network appnet redis:7
docker run --rm --network appnet redis:7 redis-cli -h redis ping`,
          out: 'PONG',
          note: '기본 `bridge` 네트워크에서는 이름 DNS가 안 됩니다. 꼭 사용자 정의 네트워크를 만드세요.',
        },
        {
          title: '이미지가 바로 죽을 때 엔트리포인트 바꿔서 들어가 보기',
          cmd: 'docker run --rm -it --entrypoint sh <이미지>',
          note: 'CMD/ENTRYPOINT 가 실패해서 컨테이너가 바로 종료될 때, 셸로 들어가 파일과 설정을 직접 확인할 수 있습니다.',
        },
      ],
      tips: [
        '옵션은 반드시 **이미지 이름 앞**에 와야 합니다. `docker run nginx -p 8080:80` 은 `-p` 가 nginx 명령의 인자로 넘어갑니다.',
        '`-p 8080:80` 은 0.0.0.0 에 바인딩되어 외부에서도 접근 가능합니다. 로컬만 열려면 `-p 127.0.0.1:8080:80`.',
        '`--rm` 과 `--restart` 는 같이 쓸 수 없습니다.',
        '`:latest` 태그는 "최신"이 아니라 그냥 기본 태그 이름입니다. 재현 가능하게 하려면 버전 태그를 명시하세요.',
      ],
      related: ['docker/ps', 'docker/exec', 'docker/logs', 'docker/stop-start', 'docker/volume', 'docker/network'],
    },
  },
  {
    slug: 'ps',
    name: 'docker ps',
    category: '컨테이너 실행·관리',
    summary: '컨테이너 목록 보기 (실행 중 / 전체)',
    keywords: ['목록', 'list', '상태', 'container ls'],
    quick: [
      { note: '실행 중인 컨테이너', cmd: 'docker ps' },
      { note: '종료된 것 포함 전체', cmd: 'docker ps -a' },
      { note: '이름·상태·포트만 깔끔하게', cmd: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"' },
    ],
    detail: {
      intro: '컨테이너 목록을 보여 줍니다. `docker container ls` 와 같습니다.',
      syntax: 'docker ps [옵션]',
      options: [
        ['-a, --all', '중지된 컨테이너까지 표시'],
        ['-q, --quiet', 'ID만 출력. 다른 명령과 조합할 때 사용'],
        ['-f, --filter', '`status=exited`, `name=web`, `ancestor=nginx`, `label=env=dev` 등으로 필터'],
        ['--format', 'Go 템플릿으로 출력 형식 지정'],
        ['-s, --size', '컨테이너가 쓰는 디스크 크기 표시'],
        ['-n <N> / -l', '최근 생성된 N개 / 마지막 1개'],
      ],
      examples: [
        {
          title: '기본 목록',
          cmd: 'docker ps',
          out: `CONTAINER ID   IMAGE          COMMAND                  CREATED         STATUS         PORTS                  NAMES
3f2a1c9d8e7b   nginx:alpine   "/docker-entrypoint.…"   2 minutes ago   Up 2 minutes   0.0.0.0:8080->80/tcp   web`,
        },
        {
          title: '종료된 컨테이너만 찾아서 한꺼번에 삭제',
          cmd: `docker ps -a -f status=exited
docker rm $(docker ps -aq -f status=exited)`,
          note: '`docker container prune` 으로도 같은 효과를 낼 수 있습니다.',
        },
        {
          title: '보기 좋은 형식으로 출력',
          cmd: 'docker ps -a --format "table {{.Names}}\\t{{.Image}}\\t{{.Status}}\\t{{.Ports}}"',
          out: `NAMES   IMAGE          STATUS                     PORTS
web     nginx:alpine   Up 5 minutes               0.0.0.0:8080->80/tcp
pg      postgres:16    Exited (0) 3 minutes ago`,
        },
        {
          title: '특정 이미지로 만든 컨테이너만 / 특정 이름 포함',
          cmd: `docker ps -a --filter ancestor=nginx:alpine
docker ps --filter name=api`,
        },
      ],
      tips: [
        'STATUS 가 `Exited (137)` 이면 보통 메모리 부족(OOM)이나 `kill` 로 강제 종료된 것, `Exited (1)` 은 앱 오류입니다. `docker logs` 로 원인을 확인하세요.',
        '`Restarting (1) ...` 이 반복되면 재시작 정책 때문에 계속 죽었다 살아나는 중입니다.',
      ],
      related: ['docker/run', 'docker/rm', 'docker/logs', 'docker/inspect'],
    },
  },
  {
    slug: 'exec',
    name: 'docker exec',
    category: '컨테이너 실행·관리',
    summary: '실행 중인 컨테이너 안에서 명령 실행 / 셸 접속',
    keywords: ['접속', '셸', 'bash', 'sh', '들어가기'],
    quick: [
      { note: '컨테이너 안으로 셸 접속', cmd: 'docker exec -it web sh' },
      { note: '명령 하나만 실행하고 나오기', cmd: 'docker exec web cat /etc/nginx/conf.d/default.conf' },
      { note: 'DB 컨테이너에서 바로 쿼리', cmd: 'docker exec -it pg psql -U postgres -d app' },
    ],
    detail: {
      intro: '**이미 실행 중인** 컨테이너 안에서 새 프로세스를 실행합니다. 디버깅에서 가장 많이 쓰는 명령입니다.',
      syntax: 'docker exec [옵션] <컨테이너> <명령> [인자...]',
      options: [
        ['-it', '대화형 셸에 들어갈 때'],
        ['-u, --user', '실행 사용자. 권한이 필요하면 `-u root`'],
        ['-e KEY=VALUE', '이번 실행에만 환경변수 추가'],
        ['-w, --workdir', '작업 디렉터리'],
        ['-d', '백그라운드로 실행'],
      ],
      examples: [
        {
          title: '셸로 들어가기 (bash 가 없으면 sh)',
          cmd: `docker exec -it web bash
# OCI runtime exec failed: ... "bash": executable file not found 가 나오면
docker exec -it web sh`,
          note: 'alpine, distroless 계열 이미지에는 bash 가 없습니다. distroless 는 sh 도 없으니 `docker debug` 나 `--entrypoint` 를 쓰세요.',
        },
        {
          title: '설정 파일 확인 / 환경변수 확인',
          cmd: `docker exec web nginx -T | head -30
docker exec web env | sort`,
        },
        {
          title: 'root 로 들어가서 디버깅 도구 설치',
          cmd: `docker exec -it -u root web sh
apk add --no-cache curl   # alpine
apt-get update && apt-get install -y curl   # debian/ubuntu`,
          note: '여기서 설치한 도구는 컨테이너를 다시 만들면 사라집니다. 임시 디버깅용입니다.',
        },
        {
          title: 'DB 덤프를 호스트 파일로 바로 저장',
          cmd: 'docker exec pg pg_dump -U postgres app > backup.sql',
          note: '리다이렉트(`>`)는 호스트 셸에서 처리되므로 결과가 호스트에 저장됩니다. 이때 `-t` 는 빼야 출력에 이상한 문자가 섞이지 않습니다.',
        },
      ],
      tips: [
        '중지된 컨테이너에는 exec 할 수 없습니다. 먼저 `docker start` 하거나 `docker run --entrypoint sh` 로 새로 띄우세요.',
        '`docker exec -it web sh -c "cd /app && ls"` 처럼 파이프·`&&` 를 컨테이너 안에서 쓰려면 `sh -c` 로 감싸세요.',
      ],
      related: ['docker/run', 'docker/logs', 'docker/cp', 'kubectl/exec'],
    },
  },
  {
    slug: 'logs',
    name: 'docker logs',
    category: '컨테이너 실행·관리',
    summary: '컨테이너 표준출력/에러 로그 보기',
    keywords: ['로그', 'tail', 'follow', '에러'],
    quick: [
      { note: '실시간으로 따라가며 보기 (최근 100줄부터)', cmd: 'docker logs -f --tail 100 web' },
      { note: '최근 10분 로그 + 타임스탬프', cmd: 'docker logs --since 10m -t web' },
      { note: '에러만 grep (stderr 포함)', cmd: 'docker logs web 2>&1 | grep -i error' },
    ],
    detail: {
      intro: '컨테이너의 stdout/stderr 출력을 봅니다. 앱이 파일로만 로그를 쓰면 여기 안 나오므로 앱은 stdout 으로 로그를 쓰는 것이 좋습니다.',
      syntax: 'docker logs [옵션] <컨테이너>',
      options: [
        ['-f, --follow', '새 로그를 계속 따라감 (Ctrl+C 로 종료)'],
        ['--tail <N>', '마지막 N줄만'],
        ['--since <시간>', '`10m`, `1h`, `2024-06-01T10:00:00` 이후 로그'],
        ['--until <시간>', '해당 시점 이전 로그'],
        ['-t, --timestamps', '각 줄에 타임스탬프 추가'],
      ],
      examples: [
        {
          title: '컨테이너가 바로 죽을 때 원인 보기',
          cmd: `docker ps -a --filter name=api
docker logs --tail 50 api`,
          out: `Error: connect ECONNREFUSED 127.0.0.1:5432
    at TCPConnectWrapper.afterConnect [as oncomplete] (node:net:1555:16)`,
          note: '컨테이너 안의 `127.0.0.1` 은 호스트가 아니라 그 컨테이너 자신입니다. DB 는 같은 네트워크의 컨테이너 이름(`pg`)이나 `host.docker.internal` 로 접근하세요.',
        },
        {
          title: '특정 시간대 로그만 잘라 보기',
          cmd: 'docker logs --since 2026-12-12T09:00:00 --until 2026-12-12T09:30:00 -t api',
        },
        {
          title: 'grep 으로 필터링 (stderr 까지)',
          cmd: 'docker logs -f api 2>&1 | grep --line-buffered -E "ERROR|WARN"',
          note: '`docker logs` 는 앱의 stderr 를 호스트의 stderr 로 내보내기 때문에 `2>&1` 없이 파이프하면 에러 로그가 grep 에 안 걸립니다.',
        },
      ],
      tips: [
        '로그가 너무 커져 디스크를 채울 수 있습니다. `docker run --log-opt max-size=10m --log-opt max-file=3` 으로 제한하세요.',
        'Compose 프로젝트 전체 로그는 `docker compose logs -f`.',
      ],
      related: ['docker/ps', 'docker/exec', 'docker/compose-logs', 'kubectl/logs'],
    },
  },
  {
    slug: 'stop-start',
    name: 'docker stop / start / restart',
    category: '컨테이너 실행·관리',
    summary: '컨테이너 중지·시작·재시작',
    keywords: ['중지', '재시작', 'kill', '멈추기'],
    quick: [
      { note: '정상 종료 (SIGTERM → 10초 후 SIGKILL)', cmd: 'docker stop web' },
      { note: '다시 시작 / 재시작', cmd: 'docker start web && docker restart web' },
      { note: '실행 중인 컨테이너 전부 중지', cmd: 'docker stop $(docker ps -q)' },
    ],
    detail: {
      intro: '`stop` 은 SIGTERM 을 보내 앱이 정리할 시간을 주고, 기본 10초 뒤에도 살아 있으면 SIGKILL 합니다. `start` 는 기존 컨테이너를 그대로(같은 설정·파일) 다시 실행합니다.',
      syntax: `docker stop [-t 초] <컨테이너...>
docker start [-a] [-i] <컨테이너...>
docker restart [-t 초] <컨테이너...>
docker kill [-s 시그널] <컨테이너...>`,
      options: [
        ['-t, --time <초>', 'SIGKILL 전 대기 시간 (stop/restart)'],
        ['-a, --attach', 'start 하면서 출력에 붙기'],
        ['-i', 'start 하면서 표준입력 연결 (셸 컨테이너 재진입)'],
        ['kill -s HUP', '임의 시그널 전송. nginx 설정 리로드 등'],
      ],
      examples: [
        {
          title: '종료에 시간이 걸리는 앱 넉넉히 기다리기',
          cmd: 'docker stop -t 30 api',
        },
        {
          title: '예전에 쓰던 셸 컨테이너에 다시 들어가기',
          cmd: `docker start -ai mybox`,
          note: '`docker run -it --name mybox ubuntu bash` 로 만들고 exit 했던 컨테이너. 설치했던 패키지가 그대로 남아 있습니다.',
        },
        {
          title: '설정 변경 후 시그널로 리로드',
          cmd: 'docker kill -s HUP web',
        },
      ],
      tips: [
        '`docker stop` 이 매번 10초 걸린다면 앱이 SIGTERM 을 처리하지 못하는 것입니다. 셸 형식 `CMD npm start` 대신 exec 형식 `CMD ["node","server.js"]` 를 쓰거나 `docker run --init` 을 사용하세요.',
        '`restart` 로는 이미지·환경변수·포트가 바뀌지 않습니다. 설정을 바꾸려면 컨테이너를 지우고 새로 `run` 해야 합니다.',
      ],
      related: ['docker/run', 'docker/rm', 'docker/ps'],
    },
  },
  {
    slug: 'rm',
    name: 'docker rm',
    category: '컨테이너 실행·관리',
    summary: '컨테이너 삭제',
    keywords: ['삭제', '제거', 'remove', 'container prune'],
    quick: [
      { note: '실행 중이어도 강제 삭제', cmd: 'docker rm -f web' },
      { note: '중지된 컨테이너 전부 정리', cmd: 'docker container prune -f' },
    ],
    detail: {
      intro: '컨테이너를 삭제합니다. 컨테이너 안에서 바뀐 파일(볼륨 제외)도 같이 사라집니다.',
      syntax: 'docker rm [옵션] <컨테이너...>',
      options: [
        ['-f, --force', '실행 중이면 kill 후 삭제'],
        ['-v, --volumes', '컨테이너에 딸린 **익명** 볼륨도 삭제 (이름 있는 볼륨은 유지)'],
      ],
      examples: [
        {
          title: '이름으로 여러 개 삭제',
          cmd: 'docker rm -f web api worker',
        },
        {
          title: '종료된 컨테이너만 삭제',
          cmd: `docker container prune
# 24시간 이상 된 것만
docker container prune --filter "until=24h"`,
          out: `WARNING! This will remove all stopped containers.
Are you sure you want to continue? [y/N] y
Deleted Containers:
4c1e8b2d9a3f...
Total reclaimed space: 12.4MB`,
        },
        {
          title: '이름 충돌 해결: "Conflict. The container name "/web" is already in use"',
          cmd: `docker rm -f web
docker run -d --name web -p 8080:80 nginx:alpine`,
        },
      ],
      tips: ['데이터를 지키려면 항상 이름 있는 볼륨이나 바인드 마운트를 쓰세요. 컨테이너 레이어의 데이터는 rm 과 함께 사라집니다.'],
      related: ['docker/ps', 'docker/system-prune', 'docker/volume'],
    },
  },
  {
    slug: 'cp',
    name: 'docker cp',
    category: '컨테이너 실행·관리',
    summary: '호스트 ↔ 컨테이너 파일 복사',
    keywords: ['복사', '파일', 'copy', '다운로드', '업로드'],
    quick: [
      { note: '컨테이너 → 호스트', cmd: 'docker cp web:/etc/nginx/nginx.conf ./nginx.conf' },
      { note: '호스트 → 컨테이너', cmd: 'docker cp ./index.html web:/usr/share/nginx/html/index.html' },
    ],
    detail: {
      intro: '컨테이너와 호스트 사이에 파일/디렉터리를 복사합니다. 중지된 컨테이너에도 동작합니다.',
      syntax: `docker cp <컨테이너>:<경로> <호스트경로>
docker cp <호스트경로> <컨테이너>:<경로>`,
      options: [['-a, --archive', 'UID/GID 등 소유 정보 유지'], ['-L', '심볼릭 링크를 따라가서 실제 파일 복사']],
      examples: [
        {
          title: '설정 파일 꺼내서 수정하고 다시 넣기',
          cmd: `docker cp web:/etc/nginx/conf.d/default.conf .
vi default.conf
docker cp default.conf web:/etc/nginx/conf.d/default.conf
docker exec web nginx -s reload`,
        },
        {
          title: '죽은 컨테이너에서 로그/덤프 파일 회수',
          cmd: 'docker cp api:/app/logs ./api-logs',
          note: '컨테이너가 Exited 상태여도 rm 하기 전이면 파일을 꺼낼 수 있습니다.',
        },
        {
          title: '디렉터리 내용만 복사 (끝에 /.)',
          cmd: 'docker cp ./dist/. web:/usr/share/nginx/html/',
        },
      ],
      tips: ['cp 로 넣은 파일은 컨테이너를 재생성하면 사라집니다. 지속적으로 필요하면 볼륨/바인드 마운트나 Dockerfile 의 COPY 로 해결하세요.'],
      related: ['docker/exec', 'docker/volume', 'kubectl/cp'],
    },
  },
  {
    slug: 'inspect',
    name: 'docker inspect',
    category: '컨테이너 실행·관리',
    summary: '컨테이너·이미지·네트워크의 상세 정보(JSON)',
    keywords: ['상세', 'ip', '설정', 'json', '헬스체크'],
    quick: [
      { note: '컨테이너 IP 주소', cmd: "docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' web" },
      { note: '마운트 정보', cmd: "docker inspect -f '{{json .Mounts}}' web | jq" },
      { note: '종료 코드와 OOM 여부', cmd: "docker inspect -f '{{.State.ExitCode}} OOM={{.State.OOMKilled}}' api" },
    ],
    detail: {
      intro: '모든 Docker 객체의 저수준 정보를 JSON 으로 보여 줍니다. `-f` 템플릿이나 `jq` 로 필요한 값만 뽑아 씁니다.',
      syntax: 'docker inspect [-f <템플릿>] <객체이름|ID...>',
      options: [['-f, --format', 'Go 템플릿으로 특정 필드 추출'], ['--type', '`container` | `image` | `volume` | `network` 지정 (이름이 겹칠 때)']],
      examples: [
        {
          title: '컨테이너가 왜 죽었는지: 종료 코드, OOM, 에러',
          cmd: "docker inspect -f 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}} err={{.State.Error}}' api",
          out: 'exit=137 oom=true err=',
          note: '`oom=true` 면 메모리 제한 초과입니다. `--memory` 를 늘리거나 앱 메모리 사용을 줄이세요.',
        },
        {
          title: '실행 시 쓴 환경변수·명령 확인',
          cmd: `docker inspect -f '{{json .Config.Env}}' api | jq
docker inspect -f '{{.Config.Cmd}} {{.Config.Entrypoint}}' api`,
        },
        {
          title: '헬스체크 상태와 최근 결과',
          cmd: "docker inspect -f '{{json .State.Health}}' api | jq '.Status, .Log[-1]'",
        },
        {
          title: '이미지의 기본 설정(포트, 엔트리포인트) 보기',
          cmd: "docker image inspect nginx:alpine -f '{{.Config.ExposedPorts}} {{.Config.Entrypoint}} {{.Config.Cmd}}'",
          out: 'map[80/tcp:{}] [/docker-entrypoint.sh] [nginx -g daemon off;]',
        },
      ],
      related: ['docker/ps', 'docker/logs', 'docker/stats'],
    },
  },
  {
    slug: 'stats',
    name: 'docker stats',
    category: '컨테이너 실행·관리',
    summary: '컨테이너별 CPU·메모리·네트워크 실시간 사용량',
    keywords: ['모니터링', 'cpu', '메모리', 'top', '리소스'],
    quick: [
      { note: '실시간 모니터링 (top 처럼)', cmd: 'docker stats' },
      { note: '한 번만 찍고 종료', cmd: 'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}"' },
    ],
    detail: {
      intro: '실행 중인 컨테이너의 리소스 사용량을 실시간으로 보여 줍니다. 컨테이너 안 프로세스는 `docker top` 으로 봅니다.',
      syntax: 'docker stats [옵션] [컨테이너...]',
      options: [['--no-stream', '한 번만 출력하고 종료'], ['-a', '중지된 컨테이너도 포함'], ['--format', '출력 형식']],
      examples: [
        {
          title: '전체 컨테이너 사용량',
          cmd: 'docker stats --no-stream',
          out: `CONTAINER ID   NAME   CPU %   MEM USAGE / LIMIT     MEM %   NET I/O          BLOCK I/O     PIDS
3f2a1c9d8e7b   web    0.00%   7.9MiB / 7.66GiB      0.10%   1.2kB / 0B       0B / 4.1kB    9
9b8c7d6e5f4a   pg     0.03%   38.5MiB / 512MiB      7.52%   3.4kB / 1.1kB    0B / 48MB     7`,
        },
        {
          title: '컨테이너 안에서 어떤 프로세스가 돌고 있나',
          cmd: 'docker top pg',
        },
      ],
      related: ['docker/inspect', 'kubectl/top'],
    },
  },

  // ───────────────────────── 이미지
  {
    slug: 'build',
    name: 'docker build',
    category: '이미지',
    summary: 'Dockerfile 로 이미지 빌드',
    keywords: ['빌드', 'dockerfile', 'buildx', '멀티플랫폼', '캐시'],
    quick: [
      { note: '현재 폴더의 Dockerfile 로 빌드 + 태그', cmd: 'docker build -t myapp:1.0 .' },
      { note: '다른 Dockerfile + 빌드 인자', cmd: 'docker build -f docker/Dockerfile.prod --build-arg VERSION=1.0 -t myapp:prod .' },
      { note: 'Mac(ARM)에서 서버용 amd64 이미지 만들고 바로 푸시', cmd: 'docker buildx build --platform linux/amd64 -t <레지스트리>/myapp:1.0 --push .' },
    ],
    detail: {
      intro: 'Dockerfile 과 **빌드 컨텍스트**(보통 `.`)로 이미지를 만듭니다. 컨텍스트의 파일만 COPY 할 수 있고, `.dockerignore` 로 불필요한 파일을 빼면 빌드가 빨라집니다.',
      syntax: 'docker build [옵션] <컨텍스트 경로|URL>',
      options: [
        ['-t, --tag <이름:태그>', '이미지 이름. 여러 번 지정 가능 (`-t app:1.0 -t app:latest`)'],
        ['-f, --file', 'Dockerfile 경로 (기본: 컨텍스트/Dockerfile)'],
        ['--build-arg KEY=VAL', 'Dockerfile 의 `ARG` 값 전달'],
        ['--target <스테이지>', '멀티스테이지에서 특정 스테이지까지만 빌드'],
        ['--no-cache', '캐시 무시하고 처음부터'],
        ['--platform', '`linux/amd64`, `linux/arm64` 등 (buildx)'],
        ['--progress=plain', '빌드 로그를 접지 않고 전부 출력 (디버깅용)'],
        ['--push / --load', 'buildx 결과를 레지스트리로 푸시 / 로컬 이미지로 로드'],
      ],
      examples: [
        {
          title: 'Node 앱 멀티스테이지 빌드',
          yamlLabel: 'Dockerfile',
          yaml: `# syntax=docker/dockerfile:1
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
EXPOSE 3000
USER node
CMD ["node", "dist/server.js"]`,
          cmd: `docker build -t myapp:1.0 .
docker run --rm -p 3000:3000 myapp:1.0`,
          note: '`package*.json` 을 먼저 COPY 하고 `npm ci` 를 해야 소스만 바뀔 때 의존성 설치 레이어가 캐시됩니다.',
        },
        {
          title: '.dockerignore 로 컨텍스트 줄이기',
          yamlLabel: '.dockerignore',
          yaml: `node_modules
.git
dist
*.log
.env`,
          cmd: 'docker build -t myapp:1.0 .',
          note: '빌드 시작 시 "transferring context: 500MB" 처럼 크다면 .dockerignore 가 빠진 것입니다.',
        },
        {
          title: '빌드 실패 원인 자세히 보기',
          cmd: 'docker build --progress=plain --no-cache -t myapp:debug . 2>&1 | tee build.log',
        },
        {
          title: '멀티 아키텍처(amd64 + arm64) 이미지 한 번에',
          cmd: `docker buildx create --use --name multi
docker buildx build --platform linux/amd64,linux/arm64 -t <레지스트리>/myapp:1.0 --push .`,
          note: 'Apple Silicon Mac 에서 그냥 빌드한 이미지를 amd64 서버/클러스터에 올리면 `exec format error` 가 납니다.',
        },
      ],
      tips: [
        '`RUN apt-get update` 와 `apt-get install` 은 한 RUN 에 같이 써야 캐시 때문에 오래된 패키지 목록을 쓰는 문제가 없습니다.',
        '비밀값을 `--build-arg` 로 넘기면 이미지 히스토리에 남습니다. `--secret id=npmrc,src=$HOME/.npmrc` + `RUN --mount=type=secret,id=npmrc` 를 쓰세요.',
      ],
      related: ['docker/images', 'docker/tag-push', 'docker/history', 'recipes/build-push-deploy'],
    },
  },
  {
    slug: 'images',
    name: 'docker images',
    category: '이미지',
    summary: '로컬 이미지 목록 보기',
    keywords: ['이미지 목록', 'image ls', 'dangling'],
    quick: [
      { note: '전체 이미지', cmd: 'docker images' },
      { note: '이름으로 필터', cmd: 'docker images "myapp*"' },
      { note: '<none> 태그(dangling) 이미지만', cmd: 'docker images -f dangling=true' },
    ],
    detail: {
      intro: '로컬에 저장된 이미지 목록입니다. `docker image ls` 와 같습니다.',
      syntax: 'docker images [옵션] [저장소[:태그]]',
      options: [['-a', '중간 레이어 이미지 포함'], ['-q', 'ID 만'], ['-f dangling=true', '태그 없는 이미지'], ['--digests', '다이제스트(sha256) 표시'], ['--format', '출력 형식']],
      examples: [
        {
          title: '이미지 크기 순으로 보기',
          cmd: 'docker images --format "{{.Size}}\\t{{.Repository}}:{{.Tag}}" | sort -h -r | head',
        },
        {
          title: '특정 이름의 이미지 전부 삭제',
          cmd: 'docker rmi $(docker images -q myapp)',
        },
      ],
      related: ['docker/rmi', 'docker/build', 'docker/system-prune'],
    },
  },
  {
    slug: 'pull',
    name: 'docker pull',
    category: '이미지',
    summary: '레지스트리에서 이미지 받기',
    keywords: ['다운로드', '받기', 'registry'],
    quick: [
      { note: '특정 버전 받기', cmd: 'docker pull redis:7.4-alpine' },
      { note: '다른 아키텍처 이미지 받기', cmd: 'docker pull --platform linux/amd64 mysql:8.0' },
    ],
    detail: {
      intro: '이미지를 레지스트리에서 받아옵니다. `run` 이 자동으로 pull 하지만, 미리 받아 두거나 최신으로 갱신할 때 씁니다.',
      syntax: 'docker pull [옵션] <이름>[:태그|@다이제스트]',
      options: [['--platform', '아키텍처 지정'], ['-a, --all-tags', '모든 태그 (주의: 매우 클 수 있음)'], ['-q', '진행 표시 없이']],
      examples: [
        {
          title: '태그 대신 다이제스트로 고정',
          cmd: 'docker pull nginx@sha256:<다이제스트>',
          note: '태그는 덮어쓸 수 있지만 다이제스트는 내용이 바뀌지 않습니다. 운영 환경 고정에 좋습니다.',
        },
        {
          title: '사설 레지스트리 이미지 받기',
          cmd: `docker login registry.example.com
docker pull registry.example.com/team/api:2.3.1`,
        },
      ],
      tips: ['Docker Hub 익명 pull 은 횟수 제한이 있습니다. `toomanyrequests` 오류가 나면 `docker login` 하세요.'],
      related: ['docker/login', 'docker/images', 'docker/tag-push'],
    },
  },
  {
    slug: 'tag-push',
    name: 'docker tag / push',
    category: '이미지',
    summary: '이미지에 레지스트리 주소 태그 달고 업로드',
    keywords: ['푸시', '업로드', '태그', 'registry', 'ecr', 'ghcr'],
    quick: [
      { note: 'Docker Hub 에 올리기', cmd: 'docker tag myapp:1.0 <사용자>/myapp:1.0\ndocker push <사용자>/myapp:1.0' },
      { note: 'GitHub Container Registry 에 올리기', cmd: 'docker tag myapp:1.0 ghcr.io/<사용자>/myapp:1.0\ndocker push ghcr.io/<사용자>/myapp:1.0' },
    ],
    detail: {
      intro: '`tag` 는 이미지에 새 이름(별칭)을 붙입니다. 레지스트리 주소가 이름에 포함되어야 그 레지스트리로 `push` 할 수 있습니다. 이름 규칙: `[레지스트리/][네임스페이스/]저장소:태그`.',
      syntax: `docker tag <원본이미지>[:태그] <새이름>[:태그]
docker push <이름>[:태그]`,
      options: [['push -a, --all-tags', '해당 저장소의 모든 태그 푸시']],
      examples: [
        {
          title: '버전 태그 + latest 함께 푸시',
          cmd: `docker build -t ghcr.io/<사용자>/myapp:1.2.0 -t ghcr.io/<사용자>/myapp:latest .
echo $GITHUB_TOKEN | docker login ghcr.io -u <사용자> --password-stdin
docker push --all-tags ghcr.io/<사용자>/myapp`,
        },
        {
          title: 'AWS ECR 에 푸시',
          cmd: `aws ecr get-login-password --region ap-northeast-2 | \\
  docker login --username AWS --password-stdin <계정ID>.dkr.ecr.ap-northeast-2.amazonaws.com
docker tag myapp:1.0 <계정ID>.dkr.ecr.ap-northeast-2.amazonaws.com/myapp:1.0
docker push <계정ID>.dkr.ecr.ap-northeast-2.amazonaws.com/myapp:1.0`,
        },
        {
          title: '로컬 레지스트리로 테스트',
          cmd: `docker run -d -p 5000:5000 --name registry registry:2
docker tag myapp:1.0 localhost:5000/myapp:1.0
docker push localhost:5000/myapp:1.0`,
        },
      ],
      tips: ['`denied: requested access to the resource is denied` 는 로그인 안 했거나, 이름의 네임스페이스가 내 계정이 아닌 경우입니다.'],
      related: ['docker/build', 'docker/login', 'recipes/build-push-deploy'],
    },
  },
  {
    slug: 'rmi',
    name: 'docker rmi / image prune',
    category: '이미지',
    summary: '이미지 삭제 / 안 쓰는 이미지 정리',
    keywords: ['이미지 삭제', '정리', '용량'],
    quick: [
      { note: '이미지 하나 삭제', cmd: 'docker rmi myapp:1.0' },
      { note: '<none> 이미지 정리', cmd: 'docker image prune -f' },
      { note: '컨테이너가 안 쓰는 이미지 전부 정리', cmd: 'docker image prune -a -f' },
    ],
    detail: {
      intro: '이미지를 지워 디스크를 확보합니다. 컨테이너(중지된 것 포함)가 쓰고 있는 이미지는 지워지지 않습니다.',
      syntax: `docker rmi [-f] <이미지...>
docker image prune [-a] [--filter until=<기간>]`,
      options: [['-f', '강제 삭제 (여러 태그가 붙은 이미지 등)'], ['prune -a', 'dangling 뿐 아니라 사용 안 하는 모든 이미지'], ['--filter until=168h', '7일 이상 된 것만']],
      examples: [
        {
          title: '"image is being used by stopped container" 해결',
          cmd: `docker ps -a --filter ancestor=myapp:1.0
docker rm <컨테이너ID>
docker rmi myapp:1.0`,
        },
        {
          title: '일주일 이상 된 안 쓰는 이미지만 정리',
          cmd: 'docker image prune -a --filter "until=168h"',
        },
      ],
      related: ['docker/images', 'docker/system-prune'],
    },
  },
  {
    slug: 'history',
    name: 'docker history / save / load',
    category: '이미지',
    summary: '이미지 레이어 확인 / tar 로 내보내기·가져오기',
    keywords: ['레이어', '크기', '오프라인', 'tar', 'export'],
    quick: [
      { note: '어느 레이어가 큰지 확인', cmd: 'docker history myapp:1.0' },
      { note: '인터넷 없는 서버로 이미지 옮기기', cmd: 'docker save myapp:1.0 | gzip > myapp.tar.gz\ngunzip -c myapp.tar.gz | docker load' },
    ],
    detail: {
      intro: '`history` 로 이미지가 어떤 명령으로 만들어졌고 각 레이어가 얼마나 큰지 보고, `save`/`load` 로 레지스트리 없이 이미지를 파일로 주고받습니다.',
      syntax: `docker history [--no-trunc] <이미지>
docker save -o <파일.tar> <이미지...>
docker load -i <파일.tar>`,
      options: [['--no-trunc', '명령을 자르지 않고 전체 표시'], ['-o / -i', '출력 / 입력 파일']],
      examples: [
        {
          title: '이미지가 왜 이렇게 큰지 확인',
          cmd: 'docker history --format "{{.Size}}\\t{{.CreatedBy}}" myapp:1.0 | head',
          out: `0B      CMD ["node" "dist/server.js"]
412MB   COPY /app/node_modules ./node_modules # buildkit
1.2MB   COPY /app/dist ./dist # buildkit
...`,
          note: 'node_modules 에 devDependencies 가 들어갔다면 `npm ci --omit=dev` 로 줄일 수 있습니다.',
        },
        {
          title: 'SSH 로 바로 다른 서버에 이미지 전송',
          cmd: 'docker save myapp:1.0 | gzip | ssh user@server "gunzip | docker load"',
        },
        {
          title: 'kind 클러스터에 로컬 이미지 넣기',
          cmd: 'kind load docker-image myapp:1.0',
          note: 'minikube 는 `minikube image load myapp:1.0`.',
        },
      ],
      related: ['docker/build', 'docker/images'],
    },
  },
  {
    slug: 'login',
    name: 'docker login',
    category: '이미지',
    summary: '레지스트리 로그인',
    keywords: ['인증', 'registry', 'credential', 'logout'],
    quick: [
      { note: 'Docker Hub 로그인', cmd: 'docker login' },
      { note: '토큰으로 비대화형 로그인 (CI 용)', cmd: 'echo "$REGISTRY_TOKEN" | docker login ghcr.io -u <사용자> --password-stdin' },
    ],
    detail: {
      intro: '레지스트리 인증 정보를 저장합니다. 이후 push/pull 에 자동으로 사용됩니다.',
      syntax: 'docker login [옵션] [레지스트리]\ndocker logout [레지스트리]',
      options: [['-u, --username', '사용자 이름'], ['--password-stdin', '표준입력으로 비밀번호/토큰 받기 (권장)']],
      examples: [
        {
          title: '어디에 로그인되어 있는지 확인',
          cmd: 'cat ~/.docker/config.json | jq ".auths | keys"',
        },
      ],
      tips: ['`-p <비밀번호>` 는 셸 히스토리에 남으니 쓰지 마세요. `--password-stdin` 을 사용하세요.'],
      related: ['docker/tag-push', 'docker/pull'],
    },
  },

  // ───────────────────────── 네트워크·볼륨
  {
    slug: 'volume',
    name: 'docker volume',
    category: '네트워크·볼륨',
    summary: '데이터를 보존하는 볼륨 생성·조회·삭제',
    keywords: ['볼륨', '데이터', '영구', 'mount', '백업'],
    quick: [
      { note: '볼륨 만들고 컨테이너에 연결', cmd: 'docker volume create mydata\ndocker run -d -v mydata:/data --name box alpine sleep 1d' },
      { note: '목록 / 안 쓰는 볼륨 정리', cmd: 'docker volume ls\ndocker volume prune -a' },
    ],
    detail: {
      intro: '볼륨은 Docker 가 관리하는 저장소로 컨테이너를 지워도 데이터가 남습니다. 호스트 폴더를 직접 연결하는 **바인드 마운트**(`-v /호스트/경로:/컨테이너`)와 구분하세요.',
      syntax: 'docker volume <create|ls|inspect|rm|prune> [옵션]',
      options: [['ls -f dangling=true', '어떤 컨테이너도 안 쓰는 볼륨'], ['prune -a', '사용하지 않는 이름 있는 볼륨까지 삭제'], ['inspect', '실제 저장 위치(Mountpoint) 확인']],
      examples: [
        {
          title: '볼륨 백업 (tar 로 묶어서 호스트에 저장)',
          cmd: 'docker run --rm -v pgdata:/data:ro -v "$PWD":/backup alpine tar czf /backup/pgdata.tgz -C /data .',
        },
        {
          title: '백업 복원',
          cmd: `docker volume create pgdata
docker run --rm -v pgdata:/data -v "$PWD":/backup alpine sh -c "cd /data && tar xzf /backup/pgdata.tgz"`,
        },
        {
          title: '볼륨 안 파일 살펴보기',
          cmd: 'docker run --rm -it -v pgdata:/data alpine ls -la /data',
        },
      ],
      tips: ['`docker volume prune` 은 되돌릴 수 없습니다. DB 볼륨이 있다면 실행 전에 `docker volume ls` 로 꼭 확인하세요.'],
      related: ['docker/run', 'docker/system-prune', 'docker/compose-up'],
    },
  },
  {
    slug: 'network',
    name: 'docker network',
    category: '네트워크·볼륨',
    summary: '컨테이너끼리 이름으로 통신하는 네트워크 관리',
    keywords: ['네트워크', 'dns', '통신', 'bridge', 'host'],
    quick: [
      { note: '네트워크 만들고 컨테이너 연결', cmd: 'docker network create appnet\ndocker run -d --name db --network appnet -e POSTGRES_PASSWORD=x postgres:16' },
      { note: '실행 중인 컨테이너를 네트워크에 추가', cmd: 'docker network connect appnet web' },
      { note: '네트워크에 누가 붙어 있나', cmd: "docker network inspect appnet -f '{{range .Containers}}{{.Name}} {{.IPv4Address}}{{\"\\n\"}}{{end}}'" },
    ],
    detail: {
      intro: '사용자 정의 bridge 네트워크에 연결된 컨테이너들은 **컨테이너 이름이 곧 호스트명**이 되어 서로 접근할 수 있습니다.',
      syntax: 'docker network <create|ls|inspect|connect|disconnect|rm|prune> [옵션]',
      options: [['create --driver bridge', '기본 드라이버'], ['--network host', '(run 옵션) 호스트 네트워크를 그대로 사용, 포트 매핑 불필요 (Linux)'], ['--network-alias', '추가 DNS 이름']],
      examples: [
        {
          title: '컨테이너 간 연결 테스트',
          cmd: `docker network create appnet
docker run -d --name api --network appnet -p 8080:80 nginx:alpine
docker run --rm --network appnet curlimages/curl -s http://api`,
          note: '컨테이너끼리는 **컨테이너 포트(80)** 로 통신합니다. 호스트 포트(8080)는 호스트에서 들어올 때만 씁니다.',
        },
        {
          title: '컨테이너에서 호스트의 서비스 접근',
          cmd: `# Docker Desktop (Mac/Windows)
docker run --rm curlimages/curl -s http://host.docker.internal:3000
# Linux
docker run --rm --add-host=host.docker.internal:host-gateway curlimages/curl -s http://host.docker.internal:3000`,
        },
      ],
      tips: ['기본 `bridge` 네트워크에서는 이름으로 접근할 수 없습니다. Compose 는 프로젝트마다 네트워크를 자동으로 만들어 줍니다.'],
      related: ['docker/run', 'docker/compose-up'],
    },
  },

  // ───────────────────────── Docker Compose
  {
    slug: 'compose-up',
    name: 'docker compose up / down',
    category: 'Docker Compose',
    summary: 'compose.yaml 의 서비스 전체를 한 번에 올리고 내리기',
    keywords: ['compose', '스택', '여러 컨테이너', 'yaml'],
    quick: [
      { note: '백그라운드로 전부 실행 (변경된 이미지는 다시 빌드)', cmd: 'docker compose up -d --build' },
      { note: '내리기 (볼륨까지 삭제하려면 -v)', cmd: 'docker compose down' },
      { note: '서비스 하나만 다시 만들기', cmd: 'docker compose up -d --force-recreate api' },
    ],
    detail: {
      intro: '`compose.yaml`(또는 `docker-compose.yml`)에 정의한 여러 컨테이너·네트워크·볼륨을 한 번에 관리합니다. 로컬 개발 환경에서 가장 실용적인 방법입니다.',
      syntax: `docker compose [-f <파일>] [-p <프로젝트>] up [옵션] [서비스...]
docker compose down [옵션]`,
      options: [
        ['up -d', '백그라운드 실행'],
        ['up --build', '실행 전 이미지 빌드'],
        ['up --force-recreate', '설정 변경이 없어도 컨테이너 재생성'],
        ['up --wait', '헬스체크가 healthy 가 될 때까지 대기 (CI 에서 유용)'],
        ['down -v', '이름 있는 볼륨까지 삭제 (DB 초기화)'],
        ['down --rmi local', '빌드한 이미지까지 삭제'],
        ['-f', '파일 지정. 여러 개면 뒤 파일이 앞 파일을 덮어씀'],
      ],
      examples: [
        {
          title: '웹 + DB + Redis 개발 환경',
          yamlLabel: 'compose.yaml',
          yaml: `services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/app
      REDIS_URL: redis://cache:6379
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - ./src:/app/src
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10
  cache:
    image: redis:7-alpine
volumes:
  pgdata:`,
          cmd: `docker compose up -d --build
docker compose ps`,
          out: `NAME          IMAGE         SERVICE   STATUS                   PORTS
proj-api-1    proj-api      api       Up 3 seconds             0.0.0.0:3000->3000/tcp
proj-cache-1  redis:7       cache     Up 4 seconds             6379/tcp
proj-db-1     postgres:16   db        Up 9 seconds (healthy)   5432/tcp`,
          note: 'api 컨테이너는 `db`, `cache` 라는 서비스 이름으로 다른 컨테이너에 접근합니다.',
        },
        {
          title: '운영용 설정 덮어쓰기',
          cmd: 'docker compose -f compose.yaml -f compose.prod.yaml up -d',
        },
        {
          title: 'DB 까지 완전히 초기화하고 다시 시작',
          cmd: `docker compose down -v
docker compose up -d`,
        },
        {
          title: '.env 파일로 변수 주입',
          yamlLabel: '.env',
          yaml: `TAG=1.4.2
API_PORT=3000`,
          cmd: `# compose.yaml 에서  image: myapp:\${TAG}  /  "\${API_PORT}:3000"  처럼 사용
docker compose config   # 변수가 치환된 최종 설정 확인`,
        },
      ],
      tips: [
        '`depends_on` 만으로는 "컨테이너 시작" 순서만 보장합니다. DB 가 **준비**될 때까지 기다리려면 `condition: service_healthy` + healthcheck 를 쓰세요.',
        '`docker-compose`(하이픈, v1)는 지원이 끝났습니다. `docker compose`(공백, v2)를 쓰세요.',
      ],
      related: ['docker/compose-logs', 'docker/run', 'docker/volume', 'docker/network'],
    },
  },
  {
    slug: 'compose-logs',
    name: 'docker compose logs / ps / exec',
    category: 'Docker Compose',
    summary: 'Compose 서비스 로그·상태 확인, 서비스 안에서 명령 실행',
    keywords: ['compose', '로그', '상태', 'restart'],
    quick: [
      { note: '전체 서비스 로그 따라가기', cmd: 'docker compose logs -f --tail 50' },
      { note: 'api 서비스 컨테이너에 셸 접속', cmd: 'docker compose exec api sh' },
      { note: '일회성 명령 (DB 마이그레이션 등)', cmd: 'docker compose run --rm api npm run migrate' },
    ],
    detail: {
      intro: '컨테이너 이름 대신 **서비스 이름**으로 다룹니다. `compose.yaml` 이 있는 폴더(또는 `-f`)에서 실행하세요.',
      syntax: `docker compose logs [-f] [--tail N] [서비스...]
docker compose ps [-a]
docker compose exec <서비스> <명령>
docker compose run --rm <서비스> <명령>
docker compose restart|stop|start [서비스...]`,
      options: [['exec', '이미 떠 있는 서비스 컨테이너에서 실행'], ['run --rm', '같은 설정으로 새 컨테이너를 만들어 실행 후 삭제'], ['run --service-ports', 'run 할 때도 ports 설정 적용'], ['logs --since 10m', '최근 10분']],
      examples: [
        {
          title: '특정 서비스 로그만',
          cmd: 'docker compose logs -f api db',
        },
        {
          title: '코드 바뀐 서비스만 다시 빌드·재시작',
          cmd: 'docker compose up -d --build api',
        },
        {
          title: '파일 변경 시 자동 반영 (watch)',
          cmd: 'docker compose watch',
          note: 'compose.yaml 의 서비스에 `develop.watch` 설정이 있어야 합니다 (sync/rebuild 규칙).',
        },
      ],
      related: ['docker/compose-up', 'docker/logs', 'docker/exec'],
    },
  },

  // ───────────────────────── 시스템·정리
  {
    slug: 'system-prune',
    name: 'docker system df / prune',
    category: '시스템·정리',
    summary: '디스크 사용량 확인 및 한 번에 정리',
    keywords: ['용량', '디스크', '정리', '청소', 'cache', 'builder'],
    quick: [
      { note: '무엇이 디스크를 쓰고 있나', cmd: 'docker system df' },
      { note: '중지된 컨테이너·dangling 이미지·네트워크·빌드 캐시 정리', cmd: 'docker system prune -f' },
      { note: '빌드 캐시만 정리', cmd: 'docker builder prune -f' },
    ],
    detail: {
      intro: 'Docker 는 쓰다 보면 이미지·빌드 캐시·볼륨이 수십 GB 쌓입니다. `df` 로 확인하고 `prune` 으로 정리하세요.',
      syntax: `docker system df [-v]
docker system prune [-a] [--volumes] [-f]`,
      options: [['-a', '컨테이너가 안 쓰는 이미지 전부 삭제 (dangling 뿐 아니라)'], ['--volumes', '사용 안 하는 익명 볼륨까지 삭제'], ['-f', '확인 없이 실행'], ['df -v', '항목별 상세']],
      examples: [
        {
          title: '사용량 확인',
          cmd: 'docker system df',
          out: `TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          37        5         18.2GB    15.6GB (85%)
Containers      9         3         120MB     98MB (81%)
Local Volumes   12        4         3.1GB     1.7GB (54%)
Build Cache     214       0         9.8GB     9.8GB`,
        },
        {
          title: '공격적으로 정리 (실행 중인 것에 필요한 것만 남김)',
          cmd: 'docker system prune -a --volumes',
          note: '다음 빌드/실행 때 이미지를 다시 받아야 하므로 시간이 걸릴 수 있습니다. 볼륨 데이터는 복구할 수 없으니 주의하세요.',
        },
      ],
      tips: ['Docker Desktop 은 가상 디스크 파일이 자동으로 줄지 않을 수 있습니다. 설정 > Resources 에서 디스크 크기를 조정하세요.'],
      related: ['docker/rmi', 'docker/rm', 'docker/volume'],
    },
  },
  {
    slug: 'context',
    name: 'docker context / info',
    category: '시스템·정리',
    summary: '어느 Docker 엔진에 연결되어 있는지 확인·전환',
    keywords: ['원격', 'ssh', 'context', 'version', 'info'],
    quick: [
      { note: '버전 / 엔진 정보', cmd: 'docker version && docker info' },
      { note: '원격 서버의 Docker 를 SSH 로 조작', cmd: 'docker context create prod --docker "host=ssh://user@server"\ndocker --context prod ps' },
    ],
    detail: {
      intro: '로컬 CLI 로 원격 서버의 Docker 엔진을 제어할 수 있습니다. 어느 엔진을 보고 있는지 헷갈릴 때 확인하세요.',
      syntax: 'docker context <ls|create|use|rm> ...',
      options: [['context ls', '컨텍스트 목록 (* 가 현재)'], ['context use <이름>', '기본 컨텍스트 전환'], ['--context <이름>', '이번 명령만 다른 컨텍스트로']],
      examples: [
        {
          title: '원격 컨텍스트로 전환했다가 돌아오기',
          cmd: `docker context use prod
docker ps
docker context use default`,
        },
        {
          title: '"Cannot connect to the Docker daemon" 점검',
          cmd: `docker context ls
docker info 2>&1 | head -5`,
          note: 'Docker Desktop 이 꺼져 있거나 Linux 에서 사용자가 `docker` 그룹에 없을 때 발생합니다. (`sudo usermod -aG docker $USER` 후 재로그인)',
        },
      ],
      related: ['kubectl/config'],
    },
  },
];
