// 상황별로 순서대로 따라 하는 레시피
export const recipes = [
  {
    slug: 'local-cluster',
    emoji: '🧪',
    title: '내 PC 에 쿠버네티스 띄우고 첫 배포하기',
    summary: 'kind 로 5분 만에 로컬 클러스터 → nginx 배포 → 브라우저 접속 → 정리',
    keywords: ['kind', 'minikube', '로컬', '설치', '처음', '입문', '시작'],
    prereq: 'Docker 실행 중, `kubectl` 과 `kind` 설치 (`brew install kubectl kind` 또는 공식 문서 참고)',
    steps: [
      { title: '클러스터 생성', cmd: `kind create cluster --name dev
kubectl cluster-info --context kind-dev
kubectl get nodes`, out: `NAME                STATUS   ROLES           AGE   VERSION
dev-control-plane   Ready    control-plane   40s   v1.31.2` },
      { title: '네임스페이스 만들고 기본으로 설정', cmd: `kubectl create namespace demo
kubectl config set-context --current --namespace=demo` },
      { title: 'nginx 배포 (복제 2개)', cmd: `kubectl create deployment web --image=nginx:1.27 --replicas=2
kubectl rollout status deploy/web
kubectl get pods -o wide` },
      { title: 'Service 만들고 내 PC 에서 접속', cmd: `kubectl expose deploy/web --port=80
kubectl port-forward svc/web 8080:80
# 브라우저에서 http://localhost:8080` },
      { title: '이미지 버전 올려 보고 롤백까지', cmd: `kubectl set image deploy/web nginx=nginx:1.27-alpine
kubectl rollout status deploy/web
kubectl rollout history deploy/web
kubectl rollout undo deploy/web`, note: '`kubectl create deployment` 로 만들면 컨테이너 이름은 이미지 이름(`nginx`)이 됩니다.' },
      { title: '내가 빌드한 이미지 넣어서 쓰기', cmd: `docker build -t myapp:dev .
kind load docker-image myapp:dev --name dev
kubectl create deployment myapp --image=myapp:dev`, note: '로컬 이미지는 `imagePullPolicy` 가 `Always` 면 레지스트리에서 받으려다 실패합니다. `:latest` 대신 `:dev` 같은 태그를 쓰면 기본값이 `IfNotPresent` 라 안전합니다.' },
      { title: '정리', cmd: 'kind delete cluster --name dev' },
    ],
    related: ['kubectl/config', 'kubectl/create', 'kubectl/expose', 'kubectl/port-forward', 'kubectl/rollout'],
  },
  {
    slug: 'build-push-deploy',
    emoji: '🚀',
    title: '앱 이미지 빌드 → 푸시 → 쿠버네티스 배포 → 롤백',
    summary: '실무 배포 한 사이클을 순서대로. 버전 태그, 시크릿, 롤링 업데이트, 문제 시 되돌리기',
    keywords: ['배포', 'ci', 'cd', 'registry', '업데이트', '릴리스'],
    prereq: '앱 소스 + Dockerfile, 레지스트리 계정(ghcr.io 예시), 클러스터 접근 권한',
    steps: [
      { title: '버전 태그로 이미지 빌드', desc: 'Git 커밋 해시를 태그로 쓰면 어떤 코드가 배포됐는지 추적하기 쉽습니다.', cmd: `export IMG=ghcr.io/<사용자>/myapp:$(git rev-parse --short HEAD)
docker build --platform linux/amd64 -t $IMG .
docker run --rm -p 3000:3000 $IMG   # 로컬에서 먼저 확인` },
      { title: '레지스트리에 푸시', cmd: `echo "$GITHUB_TOKEN" | docker login ghcr.io -u <사용자> --password-stdin
docker push $IMG` },
      { title: '클러스터가 프라이빗 이미지를 받을 수 있게 pull secret 생성 (최초 1회)', cmd: `kubectl create secret docker-registry regcred \\
  --docker-server=ghcr.io --docker-username=<사용자> --docker-password=<토큰>` },
      { title: '매니페스트 작성', yamlLabel: 'k8s/app.yaml', yaml: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 2
  selector:
    matchLabels: { app: myapp }
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }   # 무중단
  template:
    metadata:
      labels: { app: myapp }
    spec:
      imagePullSecrets: [{ name: regcred }]
      containers:
        - name: myapp
          image: ghcr.io/<사용자>/myapp:REPLACE_ME
          ports: [{ containerPort: 3000 }]
          envFrom: [{ secretRef: { name: myapp-env } }]
          readinessProbe:
            httpGet: { path: /health, port: 3000 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata:
  name: myapp
spec:
  selector: { app: myapp }
  ports: [{ port: 80, targetPort: 3000 }]`, cmd: `kubectl create secret generic myapp-env --from-env-file=.env.prod
kubectl apply -f k8s/app.yaml
kubectl set image deploy/myapp myapp=$IMG`, note: 'readinessProbe 가 있어야 새 파드가 실제로 준비된 뒤에 트래픽이 넘어가 무중단 배포가 됩니다.' },
      { title: '배포 완료 확인 + 변경 사유 기록', cmd: `kubectl rollout status deploy/myapp --timeout=5m
kubectl annotate deploy/myapp kubernetes.io/change-cause="$IMG" --overwrite
kubectl get pods -l app=myapp` },
      { title: '동작 확인', cmd: `kubectl port-forward svc/myapp 8080:80 &
curl -s localhost:8080/health` },
      { title: '문제가 생기면 즉시 롤백', cmd: `kubectl rollout history deploy/myapp
kubectl rollout undo deploy/myapp
kubectl rollout status deploy/myapp` },
    ],
    tips: ['CI 에서는 `kubectl rollout status` 가 실패하면 파이프라인을 실패시키고 `rollout undo` 를 실행하도록 구성하세요.', '설정(.env)만 바뀌었을 때는 이미지 재빌드 없이 Secret 갱신 후 `kubectl rollout restart deploy/myapp`.'],
    related: ['docker/build', 'docker/tag-push', 'kubectl/apply', 'kubectl/rollout', 'kubectl/configmap-secret'],
  },
  {
    slug: 'pod-debugging',
    emoji: '🩺',
    title: '파드가 안 뜰 때 상태별 진단 순서',
    summary: 'Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled, Running 인데 0/1 … 상태별로 무엇을 볼지',
    keywords: ['crashloopbackoff', 'pending', 'imagepullbackoff', 'oomkilled', '트러블슈팅', '장애', '에러'],
    intro: '어떤 상태든 시작은 같습니다: **get → describe(Events) → logs(--previous)**. 그다음 상태별로 아래를 확인하세요.',
    steps: [
      { title: '공통 1단계: 상태 확인', cmd: 'kubectl get pods -o wide', out: `NAME                    READY   STATUS             RESTARTS     AGE
api-5f6c7b9d4-qwmnr     0/1     CrashLoopBackOff   7 (1m ago)   15m
worker-6c9d8f7b5-x2l9k  0/1     Pending            0            3m
web-7d4b9c8f6d-2xkqp    0/1     ImagePullBackOff   0            2m` },
      { title: '공통 2단계: Events 와 이전 로그', cmd: `kubectl describe pod <파드> | sed -n '/Events:/,$p'
kubectl logs <파드> --previous --tail=100` },
      { title: '**Pending** — 스케줄할 노드가 없음', cmd: `kubectl describe pod <파드> | grep -A3 FailedScheduling
kubectl top nodes
kubectl get pvc`, note: '`Insufficient cpu/memory` → requests 축소 또는 노드 추가 · `node(s) had untolerated taint` → toleration 추가 · `didn\'t match Pod\'s node affinity/selector` → nodeSelector 확인 · `pod has unbound immediate PersistentVolumeClaims` → PVC/StorageClass 확인' },
      { title: '**ImagePullBackOff / ErrImagePull** — 이미지를 못 받음', cmd: `kubectl get pod <파드> -o jsonpath='{.spec.containers[*].image}'
kubectl get pod <파드> -o jsonpath='{.spec.imagePullSecrets}'
docker pull <그 이미지>   # 내 PC 에서 받아지는지`, note: '태그 오타 · 프라이빗 레지스트리인데 `imagePullSecrets` 없음 · 토큰 만료 · `no match for platform` 이면 arm64/amd64 불일치' },
      { title: '**CrashLoopBackOff** — 시작했다가 계속 죽음', cmd: `kubectl logs <파드> --previous
kubectl get pod <파드> -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'`, out: '{"exitCode":1,"reason":"Error","finishedAt":"2026-12-12T03:10:22Z"}', note: 'exitCode 1 → 앱 에러(로그 확인: 환경변수 누락, DB 연결 실패가 흔함) · 127 → 명령/파일 없음(command, args 확인) · 137 → 강제 종료(OOM 또는 liveness 실패) · 0 인데 반복 → 프로세스가 백그라운드로 가고 메인이 끝남' },
      { title: '죽는 파드를 살려 두고 들어가 보기', cmd: 'kubectl debug <파드> -it --copy-to=debug-pod --container=<컨테이너> -- sh', note: '복제 파드에서 원래 시작 명령을 직접 실행해 보며 원인을 찾고, 끝나면 `kubectl delete pod debug-pod`.' },
      { title: '**OOMKilled** — 메모리 제한 초과', cmd: `kubectl describe pod <파드> | grep -B2 -A3 "Last State"
kubectl top pod <파드> --containers`, out: `Last State:     Terminated
  Reason:       OOMKilled
  Exit Code:    137`, note: '`resources.limits.memory` 를 늘리거나, JVM/Node 같은 런타임의 힙 크기를 limit 보다 작게 맞추세요 (예: `NODE_OPTIONS=--max-old-space-size=384`).' },
      { title: '**Running 인데 READY 0/1** — readinessProbe 실패', cmd: `kubectl describe pod <파드> | grep -i -A2 readiness
kubectl exec <파드> -- wget -qO- localhost:<포트>/<헬스경로>`, note: '프로브 경로·포트 오타, 앱이 `127.0.0.1` 에만 바인딩(→ `0.0.0.0` 으로), 시작이 느림(→ `startupProbe` 또는 `initialDelaySeconds`)' },
      { title: '**CreateContainerConfigError** — 설정 참조 실패', cmd: "kubectl describe pod <파드> | grep -i -E 'configmap|secret' ", note: '참조하는 ConfigMap/Secret 이나 그 안의 key 가 없습니다. `kubectl get cm,secret` 으로 이름을 확인하세요.' },
    ],
    tips: ['상태별 요약: Pending=스케줄 · ImagePull=이미지 · CrashLoop=앱/명령 · OOMKilled=메모리 · 0/1 Ready=프로브 · ConfigError=CM/Secret.', '로그가 비어 있다면 `--previous` 를 빼먹지 않았는지 확인하세요.'],
    related: ['kubectl/get', 'kubectl/describe', 'kubectl/logs', 'kubectl/debug', 'kubectl/events'],
  },
  {
    slug: 'service-not-reachable',
    emoji: '🔌',
    title: '서비스에 접속이 안 될 때 (Service · Ingress)',
    summary: '파드 → Service → Ingress 순서로 어디서 끊겼는지 한 단계씩 확인',
    keywords: ['연결', '접속 불가', '502', '503', 'endpoints', 'dns', 'ingress', '네트워크'],
    intro: '안쪽부터 바깥으로 확인합니다. **파드 자체 → Service(Endpoints) → DNS → Ingress**. 어느 단계에서 실패하는지 찾으면 원인이 좁혀집니다.',
    steps: [
      { title: '파드가 직접 응답하는지', cmd: `kubectl get pods -l app=web -o wide
kubectl port-forward pod/<파드> 8080:<컨테이너포트>
curl -v localhost:8080`, note: '여기서 안 되면 Service 문제가 아니라 앱 문제입니다. 앱이 `0.0.0.0` 에 바인딩되어 있는지, 포트가 맞는지 확인.' },
      { title: 'Service 에 Endpoints 가 있는지', cmd: `kubectl get endpoints web
kubectl get svc web -o jsonpath='{.spec.selector}'; echo
kubectl get pods --show-labels | grep web`, out: `NAME   ENDPOINTS   AGE
web    <none>      5m`, note: '`<none>` 이면: selector 와 파드 라벨 불일치 또는 파드가 Ready 가 아님. targetPort 가 컨테이너 포트와 다른 경우도 흔합니다.' },
      { title: '클러스터 안에서 Service 이름으로 호출', cmd: `kubectl run tmp --rm -it --image=nicolaka/netshoot --restart=Never -- bash
# 안에서
nslookup web
curl -v http://web:80
curl -v http://web.<네임스페이스>.svc.cluster.local`, note: 'DNS 가 안 되면 `kubectl -n kube-system get pods -l k8s-app=kube-dns` 로 CoreDNS 상태를 확인하세요. NetworkPolicy 가 있다면 `kubectl get networkpolicy` 도 확인.' },
      { title: 'Ingress 확인', cmd: `kubectl get ingress
kubectl describe ingress web
kubectl get ingressclass`, note: 'ADDRESS 가 비어 있으면 Ingress Controller 가 없거나 `ingressClassName` 이 틀린 것입니다. 404 는 host/path 불일치, 502/503 은 백엔드 Service 문제.' },
      { title: 'Ingress Controller 로그', cmd: 'kubectl -n ingress-nginx logs deploy/ingress-nginx-controller --tail=50 | grep -i web' },
      { title: 'LoadBalancer 외부 IP 가 pending 일 때', cmd: 'kubectl describe svc web | sed -n "/Events:/,$p"', note: '로컬 클러스터(kind/minikube)에는 클라우드 LB 가 없습니다. `minikube tunnel` 이나 MetalLB, 또는 port-forward 를 사용하세요.' },
    ],
    related: ['kubectl/expose', 'kubectl/describe', 'kubectl/port-forward', 'kubectl/debug'],
  },
  {
    slug: 'docker-container-dies',
    emoji: '🐳',
    title: 'Docker 컨테이너가 바로 죽거나 접속이 안 될 때',
    summary: '종료 코드 → 로그 → 셸로 들어가 확인 → 포트·네트워크 점검',
    keywords: ['exited', '종료', '포트', '접속 안됨', 'docker 에러', 'exec format error'],
    steps: [
      { title: '상태와 종료 코드 확인', cmd: `docker ps -a --filter name=<컨테이너>
docker inspect -f 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' <컨테이너>`, note: '0 = 할 일 끝나서 정상 종료(포그라운드 프로세스 없음) · 1 = 앱 오류 · 126/127 = 실행 권한/명령 없음 · 137 = OOM 또는 kill · `exec format error` = 아키텍처 불일치(`--platform` 확인)' },
      { title: '로그 확인', cmd: 'docker logs --tail 100 <컨테이너>' },
      { title: '엔트리포인트를 셸로 바꿔서 들어가 보기', cmd: `docker run --rm -it --entrypoint sh <이미지>
# 안에서 원래 명령을 직접 실행해 보며 에러 확인`, note: '이미지의 원래 명령은 `docker image inspect <이미지> -f "{{.Config.Entrypoint}} {{.Config.Cmd}}"` 로 확인.' },
      { title: '포트 연결이 안 될 때', cmd: `docker port <컨테이너>
docker exec <컨테이너> sh -c "netstat -tlnp 2>/dev/null || ss -tlnp"`, note: '앱이 `127.0.0.1` 에만 리슨하면 컨테이너 밖에서 접근할 수 없습니다. `0.0.0.0` 으로 바인딩하세요. `-p` 의 오른쪽은 **컨테이너 안 포트**입니다.' },
      { title: '다른 컨테이너(DB 등)에 연결이 안 될 때', cmd: `docker network create appnet
docker network connect appnet <앱컨테이너>
docker network connect appnet <db컨테이너>
docker exec <앱컨테이너> sh -c "nc -zv <db컨테이너> 5432"`, note: '컨테이너 안에서 `localhost` 는 자기 자신입니다. 같은 사용자 정의 네트워크에서 **컨테이너 이름**으로 접근하세요.' },
    ],
    related: ['docker/ps', 'docker/logs', 'docker/inspect', 'docker/run', 'docker/network'],
  },
  {
    slug: 'docker-disk-full',
    emoji: '🧹',
    title: 'Docker 가 디스크를 가득 채웠을 때 안전하게 정리',
    summary: '무엇이 얼마나 쓰는지 확인하고, 데이터는 지키면서 단계별로 비우기',
    keywords: ['용량', '디스크', 'no space left', '정리', 'prune', '청소'],
    steps: [
      { title: '사용량 확인', cmd: 'docker system df' },
      { title: '1단계 (안전): 빌드 캐시 + 중지된 컨테이너 + dangling 이미지', cmd: `docker builder prune -f
docker container prune -f
docker image prune -f` },
      { title: '2단계: 실행 중인 컨테이너가 안 쓰는 이미지 전부', cmd: 'docker image prune -a -f', note: '다음 실행 때 이미지를 다시 받습니다.' },
      { title: '3단계 (주의): 안 쓰는 볼륨', cmd: `docker volume ls -f dangling=true
docker volume prune -a`, note: 'DB 데이터 볼륨이 있을 수 있습니다. 목록을 보고 필요한 것은 먼저 백업하세요.' },
      { title: '컨테이너 로그가 큰 경우', cmd: `sudo sh -c 'du -h /var/lib/docker/containers/*/*-json.log | sort -h | tail'
# 앞으로는 로그 크기 제한
docker run --log-opt max-size=10m --log-opt max-file=3 ...`, note: 'Linux 기준 경로입니다. `/etc/docker/daemon.json` 에 `"log-opts": {"max-size": "10m", "max-file": "3"}` 를 넣으면 기본값이 됩니다.' },
    ],
    related: ['docker/system-prune', 'docker/rmi', 'docker/volume', 'docker/logs'],
  },
];
