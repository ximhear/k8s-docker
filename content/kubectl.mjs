// kubectl 명령어 데이터
export const kubectl = [
  // ───────────────────────── 클러스터·컨텍스트
  {
    slug: 'config',
    name: 'kubectl config',
    category: '클러스터·컨텍스트',
    summary: '어느 클러스터·네임스페이스를 보고 있는지 확인하고 전환',
    keywords: ['context', '컨텍스트', '네임스페이스', 'kubeconfig', '클러스터 전환'],
    quick: [
      { note: '현재 컨텍스트 / 전체 목록', cmd: 'kubectl config current-context\nkubectl config get-contexts' },
      { note: '클러스터 전환', cmd: 'kubectl config use-context <컨텍스트>' },
      { note: '기본 네임스페이스 바꾸기 (매번 -n 안 써도 됨)', cmd: 'kubectl config set-context --current --namespace=<네임스페이스>' },
    ],
    detail: {
      intro: 'kubectl 은 `~/.kube/config`(kubeconfig)의 **컨텍스트**(클러스터 + 사용자 + 기본 네임스페이스)를 기준으로 동작합니다. 운영/개발 클러스터를 헷갈리지 않도록 명령 전에 꼭 확인하는 습관을 들이세요.',
      syntax: 'kubectl config <get-contexts|current-context|use-context|set-context|view|delete-context> ...',
      options: [
        ['get-contexts', '컨텍스트 목록. `*` 가 현재'],
        ['use-context <이름>', '기본 컨텍스트 전환'],
        ['set-context --current --namespace=<ns>', '현재 컨텍스트의 기본 네임스페이스 변경'],
        ['view --minify', '현재 컨텍스트에 해당하는 설정만'],
        ['--context <이름> (전역 옵션)', '이번 명령만 다른 클러스터로'],
        ['KUBECONFIG=a:b', '여러 kubeconfig 파일 합쳐서 사용'],
      ],
      examples: [
        {
          title: '지금 어디에 연결되어 있나',
          cmd: 'kubectl config get-contexts',
          out: `CURRENT   NAME              CLUSTER           AUTHINFO          NAMESPACE
*         dev-cluster       dev-cluster       dev-admin         backend
          prod-cluster      prod-cluster      prod-admin        default
          kind-kind         kind-kind         kind-kind`,
        },
        {
          title: '현재 기본 네임스페이스 확인',
          cmd: "kubectl config view --minify -o jsonpath='{..namespace}'",
          out: 'backend',
        },
        {
          title: 'EKS / GKE 클러스터를 kubeconfig 에 추가',
          cmd: `aws eks update-kubeconfig --region ap-northeast-2 --name <클러스터>
gcloud container clusters get-credentials <클러스터> --region asia-northeast3`,
        },
        {
          title: '다른 kubeconfig 파일 잠깐 쓰기',
          cmd: 'KUBECONFIG=~/Downloads/new-cluster.yaml kubectl get nodes',
        },
      ],
      tips: [
        '`kubectx` / `kubens` 도구를 설치하면 `kubectx prod`, `kubens backend` 처럼 짧게 전환할 수 있습니다.',
        '셸 프롬프트에 현재 컨텍스트를 표시(kube-ps1 등)하면 운영 클러스터 실수를 크게 줄일 수 있습니다.',
      ],
      related: ['kubectl/get', 'kubectl/api-resources', 'docker/context'],
    },
  },
  {
    slug: 'api-resources',
    name: 'kubectl api-resources / explain',
    category: '클러스터·컨텍스트',
    summary: '리소스 종류·약어 확인, YAML 필드 설명 보기',
    keywords: ['약어', 'shortnames', 'yaml 필드', '문서', 'spec'],
    quick: [
      { note: '리소스 종류와 약어(po, svc, deploy …)', cmd: 'kubectl api-resources' },
      { note: 'YAML 필드 뜻 바로 찾기', cmd: 'kubectl explain deployment.spec.strategy' },
      { note: '하위 필드 전체 트리', cmd: 'kubectl explain pod.spec.containers --recursive | less' },
    ],
    detail: {
      intro: 'YAML 을 쓰다가 필드 이름이나 구조가 기억나지 않을 때, 인터넷 검색보다 `explain` 이 빠르고 클러스터 버전에 정확히 맞습니다.',
      syntax: `kubectl api-resources [--namespaced=true|false] [-o wide]
kubectl explain <리소스>[.필드...] [--recursive]`,
      options: [['--namespaced=false', '클러스터 범위 리소스만 (Node, PV, ClusterRole …)'], ['--recursive', '하위 필드 전부'], ['--api-version', '특정 API 버전 기준']],
      examples: [
        {
          title: '자주 쓰는 약어',
          cmd: 'kubectl api-resources | grep -E "^(pods|services|deployments|configmaps|secrets|ingresses|persistentvolumeclaims|namespaces|nodes) "',
          out: `configmaps                cm       v1          true   ConfigMap
namespaces                ns       v1          false  Namespace
nodes                     no       v1          false  Node
persistentvolumeclaims    pvc      v1          true   PersistentVolumeClaim
pods                      po       v1          true   Pod
secrets                            v1          true   Secret
services                  svc      v1          true   Service
deployments               deploy   apps/v1     true   Deployment
ingresses                 ing      networking.k8s.io/v1  true  Ingress`,
        },
        {
          title: 'probe 설정 필드 찾아보기',
          cmd: 'kubectl explain pod.spec.containers.livenessProbe.httpGet',
        },
      ],
      related: ['kubectl/get', 'kubectl/config'],
    },
  },

  // ───────────────────────── 조회
  {
    slug: 'get',
    name: 'kubectl get',
    category: '조회',
    summary: '리소스 목록·상태 조회 (가장 많이 쓰는 명령)',
    keywords: ['목록', '조회', '상태', 'pod', '파드', 'wide', 'yaml', 'jsonpath', 'watch'],
    quick: [
      { note: '파드 목록 + 노드·IP 까지', cmd: 'kubectl get pods -o wide' },
      { note: '자주 보는 리소스 한 번에 / 모든 네임스페이스', cmd: 'kubectl get deploy,svc,pods\nkubectl get pods -A' },
      { note: '상태 변화를 실시간으로 지켜보기', cmd: 'kubectl get pods -w' },
    ],
    detail: {
      intro: '리소스를 조회합니다. 출력 형식(`-o`)과 라벨 셀렉터(`-l`)를 조합하면 대부분의 확인 작업을 할 수 있습니다.',
      syntax: 'kubectl get <리소스>[,<리소스>...] [이름] [-n <ns>] [옵션]',
      options: [
        ['-n <ns> / -A', '네임스페이스 지정 / 모든 네임스페이스'],
        ['-o wide', '노드, IP 등 추가 열'],
        ['-o yaml / -o json', '전체 정의 출력 (백업, 비교용)'],
        ['-o name', '`pod/web-xxx` 형태로 이름만 (다른 명령 파이프용)'],
        ["-o jsonpath='{...}'", '특정 필드만 추출'],
        ['-o custom-columns=…', '원하는 열만 표로'],
        ['-l app=web', '라벨 셀렉터로 필터'],
        ['--field-selector status.phase=Running', '필드로 필터'],
        ['--show-labels', '라벨 열 표시'],
        ['-w, --watch', '변경을 계속 표시'],
        ['--sort-by=.metadata.creationTimestamp', '정렬'],
      ],
      examples: [
        {
          title: '파드 상태 한눈에 보기',
          cmd: 'kubectl get pods -o wide',
          out: `NAME                   READY   STATUS             RESTARTS      AGE   IP           NODE
web-7d4b9c8f6d-2xkqp   1/1     Running            0             3h    10.1.0.12    node-a
web-7d4b9c8f6d-8hjzt   1/1     Running            0             3h    10.1.1.7     node-b
api-5f6c7b9d4-qwmnr    0/1     CrashLoopBackOff   12 (2m ago)   40m   10.1.0.31    node-a`,
          note: '`READY 0/1`, `CrashLoopBackOff`, `RESTARTS` 가 늘어나는 파드부터 `describe` 와 `logs --previous` 로 확인하세요.',
        },
        {
          title: '문제 있는 파드만 골라 보기 (Running/Completed 가 아닌 것)',
          cmd: 'kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded',
        },
        {
          title: '라벨로 필터 + 라벨 보기',
          cmd: `kubectl get pods -l app=web --show-labels
kubectl get pods -l 'env in (dev,staging),tier!=db'`,
        },
        {
          title: '이미지 버전만 뽑아 보기',
          cmd: "kubectl get deploy -o custom-columns=NAME:.metadata.name,IMAGE:.spec.template.spec.containers[*].image,READY:.status.readyReplicas",
          out: `NAME   IMAGE                       READY
web    nginx:1.27                  3
api    ghcr.io/acme/api:2.4.1      2`,
        },
        {
          title: 'jsonpath 로 값 하나 꺼내기',
          cmd: `# 파드 IP
kubectl get pod <파드> -o jsonpath='{.status.podIP}'
# 노드별 InternalIP
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\\t"}{.status.addresses[?(@.type=="InternalIP")].address}{"\\n"}{end}'`,
        },
        {
          title: '현재 리소스를 YAML 로 저장 (백업·복제용)',
          cmd: 'kubectl get deploy web -o yaml > web-deploy.yaml',
          note: '`status`, `metadata.uid`, `resourceVersion` 등은 다시 apply 할 때 지워 주는 것이 좋습니다.',
        },
        {
          title: '최근 생성 순으로 정렬',
          cmd: 'kubectl get pods --sort-by=.metadata.creationTimestamp',
        },
      ],
      tips: [
        '`kubectl get all` 은 이름과 달리 ConfigMap, Secret, Ingress, PVC 는 보여 주지 않습니다.',
        '`alias k=kubectl` 과 자동완성(`source <(kubectl completion zsh)`)을 설정하면 훨씬 빨라집니다.',
      ],
      related: ['kubectl/describe', 'kubectl/logs', 'kubectl/events', 'kubectl/api-resources'],
    },
  },
  {
    slug: 'describe',
    name: 'kubectl describe',
    category: '조회',
    summary: '리소스 상세 + 최근 이벤트 (문제 원인 찾기의 출발점)',
    keywords: ['상세', '이벤트', '원인', 'pending', '디버깅'],
    quick: [
      { note: '파드가 왜 안 뜨는지 (맨 아래 Events 확인)', cmd: 'kubectl describe pod <파드>' },
      { note: '노드 리소스 할당 상태', cmd: 'kubectl describe node <노드> | grep -A 8 "Allocated resources"' },
      { note: '서비스가 어떤 파드로 연결되는지', cmd: 'kubectl describe svc <서비스>' },
    ],
    detail: {
      intro: '리소스의 사람이 읽기 좋은 상세 정보와 **Events** 를 보여 줍니다. Pending, ImagePullBackOff, CrashLoopBackOff 등 대부분의 문제 원인이 Events 에 나옵니다.',
      syntax: 'kubectl describe <리소스> [이름 | -l <셀렉터>] [-n <ns>]',
      options: [['-l', '라벨로 여러 개'], ['--show-events=false', '이벤트 생략']],
      examples: [
        {
          title: 'Pending 파드: 스케줄 실패 원인',
          cmd: 'kubectl describe pod api-5f6c7b9d4-qwmnr',
          out: `...
Events:
  Type     Reason            Age   From               Message
  ----     ------            ----  ----               -------
  Warning  FailedScheduling  12s   default-scheduler  0/3 nodes are available: 3 Insufficient memory.`,
          note: '`Insufficient cpu/memory` → requests 를 줄이거나 노드 추가. `didn\'t match node selector` / `untolerated taint` → nodeSelector·toleration 확인. `unbound PersistentVolumeClaim` → PVC/StorageClass 확인.',
        },
        {
          title: 'ImagePullBackOff 원인',
          cmd: 'kubectl describe pod <파드> | sed -n "/Events:/,$p"',
          out: `Warning  Failed   8s  kubelet  Failed to pull image "ghcr.io/acme/api:2.4.l": ... not found
Warning  Failed   8s  kubelet  Error: ErrImagePull`,
          note: '태그 오타, 프라이빗 레지스트리 인증(`imagePullSecrets`) 누락, 아키텍처 불일치가 흔한 원인입니다.',
        },
        {
          title: 'Service 의 Endpoints 가 비어 있는지 확인',
          cmd: 'kubectl describe svc web',
          out: `Selector:          app=web
Port:              http  80/TCP
TargetPort:        8080/TCP
Endpoints:         10.1.0.12:8080,10.1.1.7:8080`,
          note: '`Endpoints: <none>` 이면 Service 의 selector 와 파드 라벨이 다르거나, 파드가 Ready 가 아닙니다.',
        },
      ],
      related: ['kubectl/get', 'kubectl/events', 'kubectl/logs', 'recipes/pod-debugging'],
    },
  },
  {
    slug: 'events',
    name: 'kubectl events',
    category: '조회',
    summary: '네임스페이스의 최근 이벤트를 시간순으로',
    keywords: ['이벤트', 'warning', '경고', '최근'],
    quick: [
      { note: '경고만 시간순', cmd: 'kubectl events --types=Warning' },
      { note: '특정 파드 관련 이벤트', cmd: 'kubectl events --for pod/<파드>' },
      { note: '구버전 kubectl 이라면', cmd: 'kubectl get events --sort-by=.lastTimestamp' },
    ],
    detail: {
      intro: '파드 하나가 아니라 네임스페이스 전체에서 "방금 무슨 일이 있었나"를 볼 때 씁니다. 이벤트는 기본 1시간만 보관됩니다.',
      syntax: 'kubectl events [-n <ns> | -A] [--for <리소스/이름>] [--types=Warning,Normal] [-w]',
      options: [['--types=Warning', '경고만'], ['--for', '특정 리소스'], ['-w', '실시간'], ['-A', '모든 네임스페이스']],
      examples: [
        {
          title: '배포 직후 문제 감시',
          cmd: 'kubectl events -w --types=Warning',
          out: `LAST SEEN   TYPE      REASON      OBJECT                     MESSAGE
5s          Warning   BackOff     Pod/api-5f6c7b9d4-qwmnr    Back-off restarting failed container api
2s          Warning   Unhealthy   Pod/web-7d4b9c8f6d-2xkqp   Readiness probe failed: HTTP probe failed with statuscode: 503`,
        },
        {
          title: '클러스터 전체 경고',
          cmd: 'kubectl events -A --types=Warning | tail -30',
        },
      ],
      related: ['kubectl/describe', 'kubectl/get'],
    },
  },

  // ───────────────────────── 생성·적용·삭제
  {
    slug: 'apply',
    name: 'kubectl apply',
    category: '생성·적용·삭제',
    summary: 'YAML 을 클러스터에 반영 (선언형 배포)',
    keywords: ['배포', 'yaml', 'manifest', 'kustomize', 'diff', '적용'],
    quick: [
      { note: '파일 하나 / 폴더 전체 적용', cmd: 'kubectl apply -f deploy.yaml\nkubectl apply -f k8s/' },
      { note: '적용 전에 무엇이 바뀌는지 미리 보기', cmd: 'kubectl diff -f k8s/' },
      { note: 'kustomize 폴더 적용', cmd: 'kubectl apply -k overlays/prod' },
    ],
    detail: {
      intro: 'YAML(매니페스트)에 적힌 "원하는 상태"를 클러스터에 반영합니다. 없으면 만들고, 있으면 차이만 업데이트합니다. 운영에서는 `create` 보다 `apply` 를 기본으로 씁니다.',
      syntax: 'kubectl apply (-f <파일|폴더|URL> | -k <kustomize폴더>) [옵션]',
      options: [
        ['-f', '파일·폴더·URL. 여러 번 지정 가능'],
        ['-R', '폴더를 재귀적으로'],
        ['-k', 'kustomization.yaml 이 있는 폴더'],
        ['--dry-run=server', '서버 검증만 하고 실제 반영 안 함'],
        ['--server-side', '서버 사이드 apply (큰 CRD 등에서 annotation 크기 문제 해결)'],
        ['--prune -l <셀렉터>', 'YAML 에서 빠진 리소스 삭제 (주의해서 사용)'],
      ],
      examples: [
        {
          title: 'Deployment + Service 만들고 적용',
          yamlLabel: 'web.yaml',
          yaml: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels: { app: web }
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          readinessProbe:
            httpGet: { path: /, port: 80 }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 80`,
          cmd: `kubectl apply -f web.yaml
kubectl rollout status deploy/web
kubectl get deploy,svc,pods -l app=web`,
          out: `deployment.apps/web created
service/web created
deployment "web" successfully rolled out`,
        },
        {
          title: '변경 사항 미리 보기 → 적용',
          cmd: `kubectl diff -f web.yaml
kubectl apply -f web.yaml`,
          note: '`diff` 는 변경이 있으면 종료 코드 1을 반환합니다. CI 에서 드리프트 감지에도 사용할 수 있습니다.',
        },
        {
          title: '명령으로 YAML 뼈대 생성 후 수정해서 apply',
          cmd: `kubectl create deployment api --image=ghcr.io/acme/api:1.0 --replicas=2 --port=8080 \\
  --dry-run=client -o yaml > api.yaml
# api.yaml 편집 (resources, env, probe 추가)
kubectl apply -f api.yaml`,
          note: 'YAML 을 처음부터 손으로 쓰는 것보다 훨씬 빠르고 들여쓰기 실수가 없습니다.',
        },
        {
          title: '원격 URL 매니페스트 적용',
          cmd: 'kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml',
        },
      ],
      tips: [
        '`kubectl edit` 나 `scale` 로 바꾼 값은 다음 `apply` 때 YAML 값으로 되돌아갑니다. 변경은 YAML 에 남기세요.',
        '`kubectl apply` 는 YAML 에서 리소스를 지운다고 클러스터에서 삭제되지 않습니다. `kubectl delete -f` 를 쓰세요.',
      ],
      related: ['kubectl/create', 'kubectl/delete', 'kubectl/rollout', 'recipes/build-push-deploy'],
    },
  },
  {
    slug: 'create',
    name: 'kubectl create',
    category: '생성·적용·삭제',
    summary: '명령 한 줄로 리소스 생성 (네임스페이스, 디플로이, 잡 …)',
    keywords: ['생성', 'namespace', 'job', 'cronjob', 'dry-run', 'yaml 생성'],
    quick: [
      { note: '네임스페이스 만들기', cmd: 'kubectl create namespace staging' },
      { note: '디플로이먼트 바로 만들기', cmd: 'kubectl create deployment web --image=nginx:1.27 --replicas=3' },
      { note: 'CronJob 을 지금 즉시 한 번 실행', cmd: 'kubectl create job manual-run --from=cronjob/<크론잡>' },
    ],
    detail: {
      intro: '명령형으로 리소스를 만듭니다. 이미 있으면 에러가 납니다. 실무에서는 `--dry-run=client -o yaml` 로 **YAML 생성기**로 쓰는 경우가 많습니다.',
      syntax: 'kubectl create <종류> <이름> [옵션]',
      options: [['--dry-run=client -o yaml', '만들지 않고 YAML 만 출력'], ['--image', '컨테이너 이미지'], ['--replicas', '복제 수'], ['--port', '컨테이너 포트'], ['--from', '(job) cronjob 으로부터 생성'], ['--schedule', '(cronjob) 크론 표현식']],
      examples: [
        {
          title: '주로 쓰는 생성 명령 모음',
          cmd: `kubectl create namespace dev
kubectl create deployment api --image=ghcr.io/acme/api:1.0 -n dev
kubectl create job hello --image=busybox -- echo "hello"
kubectl create cronjob nightly --image=busybox --schedule="0 3 * * *" -- sh -c "date; echo backup"
kubectl create serviceaccount ci-bot -n dev`,
        },
        {
          title: 'CronJob 을 기다리지 않고 지금 실행해서 테스트',
          cmd: `kubectl create job nightly-test --from=cronjob/nightly
kubectl logs -f job/nightly-test`,
        },
        {
          title: 'Ingress YAML 뼈대 생성',
          cmd: 'kubectl create ingress web --class=nginx --rule="example.com/*=web:80" --dry-run=client -o yaml',
        },
      ],
      related: ['kubectl/apply', 'kubectl/configmap-secret', 'kubectl/expose'],
    },
  },
  {
    slug: 'delete',
    name: 'kubectl delete',
    category: '생성·적용·삭제',
    summary: '리소스 삭제 (파드 재생성 유도 포함)',
    keywords: ['삭제', '제거', 'terminating', 'force'],
    quick: [
      { note: 'YAML 로 만든 것 그대로 삭제', cmd: 'kubectl delete -f web.yaml' },
      { note: '파드 삭제 → Deployment 가 새로 만들어 줌', cmd: 'kubectl delete pod <파드>' },
      { note: '라벨로 여러 개 삭제', cmd: 'kubectl delete pods -l app=web' },
    ],
    detail: {
      intro: '리소스를 지웁니다. Deployment/ReplicaSet 이 관리하는 파드는 지워도 곧 새로 생성되므로 "재시작" 용도로도 씁니다.',
      syntax: 'kubectl delete (-f <파일> | <종류> <이름...> | <종류> -l <셀렉터>) [옵션]',
      options: [['-l', '라벨 셀렉터'], ['--all', '해당 종류 전부 (네임스페이스 안)'], ['--grace-period=<초>', '종료 유예 시간'], ['--force --grace-period=0', '즉시 강제 삭제 (최후의 수단)'], ['--wait=false', '삭제 완료를 기다리지 않음']],
      examples: [
        {
          title: '네임스페이스 통째로 정리',
          cmd: 'kubectl delete namespace feature-123',
          note: '안에 있는 모든 리소스가 함께 삭제됩니다. 운영 컨텍스트가 아닌지 꼭 확인하세요.',
        },
        {
          title: 'Terminating 에서 멈춘 파드 강제 삭제',
          cmd: 'kubectl delete pod <파드> --grace-period=0 --force',
          note: '노드가 죽어서 응답이 없을 때 등에만 사용하세요. StatefulSet 파드는 데이터 손상 위험이 있습니다.',
        },
        {
          title: '완료된(Completed) 파드 정리',
          cmd: 'kubectl delete pods --field-selector=status.phase==Succeeded',
        },
      ],
      tips: ['삭제 전에 같은 명령을 `get` 으로 바꿔 실행해 대상이 맞는지 확인하세요. (`kubectl get pods -l app=web` → `delete`)'],
      related: ['kubectl/apply', 'kubectl/rollout', 'kubectl/get'],
    },
  },
  {
    slug: 'edit-patch',
    name: 'kubectl edit / patch',
    category: '생성·적용·삭제',
    summary: '라이브 리소스를 바로 수정',
    keywords: ['수정', '편집', 'patch', '긴급', 'hotfix'],
    quick: [
      { note: '에디터로 바로 수정 (저장하면 반영)', cmd: 'KUBE_EDITOR="code --wait" kubectl edit deploy web' },
      { note: '한 줄로 필드 수정', cmd: 'kubectl patch deploy web -p \'{"spec":{"replicas":4}}\'' },
    ],
    detail: {
      intro: '파일 없이 클러스터의 리소스를 직접 수정합니다. 긴급 대응엔 빠르지만, YAML 과 어긋나므로 나중에 반드시 소스에도 반영하세요.',
      syntax: `kubectl edit <종류>/<이름>
kubectl patch <종류> <이름> [--type=strategic|merge|json] -p '<패치>'`,
      options: [['--type=merge', 'JSON merge patch'], ['--type=json', 'JSON Patch (op/path/value) — 배열 항목 지정 수정'], ['KUBE_EDITOR', '사용할 에디터 지정']],
      examples: [
        {
          title: '환경변수 하나 추가 (strategic merge)',
          cmd: 'kubectl patch deploy api -p \'{"spec":{"template":{"spec":{"containers":[{"name":"api","env":[{"name":"LOG_LEVEL","value":"debug"}]}]}}}}\'',
          note: '컨테이너 배열은 `name` 으로 매칭되어 해당 컨테이너만 수정됩니다. 더 간단히: `kubectl set env deploy/api LOG_LEVEL=debug`.',
        },
        {
          title: 'JSON Patch 로 첫 번째 컨테이너 이미지 변경',
          cmd: 'kubectl patch deploy web --type=json -p=\'[{"op":"replace","path":"/spec/template/spec/containers/0/image","value":"nginx:1.27.3"}]\'',
        },
        {
          title: 'Terminating 에서 멈춘 리소스 finalizer 제거',
          cmd: 'kubectl patch pvc <pvc> -p \'{"metadata":{"finalizers":null}}\' --type=merge',
          note: '정리 로직을 건너뛰는 것이므로 원인을 알 때만 사용하세요.',
        },
      ],
      related: ['kubectl/apply', 'kubectl/set-image', 'kubectl/scale'],
    },
  },
  {
    slug: 'configmap-secret',
    name: 'kubectl create configmap / secret',
    category: '생성·적용·삭제',
    summary: '설정값·비밀값을 파일이나 리터럴로 생성',
    keywords: ['configmap', 'secret', '환경변수', 'tls', 'docker-registry', 'base64', '비밀'],
    quick: [
      { note: '.env 파일로 ConfigMap 생성', cmd: 'kubectl create configmap app-config --from-env-file=.env' },
      { note: '비밀값 Secret 생성', cmd: 'kubectl create secret generic db-cred --from-literal=username=app --from-literal=password=\'S3cr3t!\'' },
      { note: 'Secret 값 디코딩해서 보기', cmd: "kubectl get secret db-cred -o jsonpath='{.data.password}' | base64 -d" },
    ],
    detail: {
      intro: '앱 설정은 ConfigMap, 비밀번호·토큰은 Secret 으로 이미지와 분리합니다. Secret 은 base64 로 **인코딩**만 되어 있을 뿐 암호화가 아니니 접근 권한 관리가 중요합니다.',
      syntax: `kubectl create configmap <이름> (--from-literal=K=V | --from-file=<파일> | --from-env-file=<파일>)
kubectl create secret generic <이름> (...같은 옵션)
kubectl create secret tls <이름> --cert=<crt> --key=<key>
kubectl create secret docker-registry <이름> --docker-server=... --docker-username=... --docker-password=...`,
      options: [['--from-literal', '키=값 직접'], ['--from-file', '파일 내용을 값으로 (키=파일이름)'], ['--from-env-file', 'KEY=VALUE 줄 단위 파일'], ['--dry-run=client -o yaml', 'YAML 생성 (적용 대신 저장)']],
      examples: [
        {
          title: '설정 파일을 ConfigMap 으로 만들고 볼륨으로 마운트',
          cmd: 'kubectl create configmap nginx-conf --from-file=default.conf',
          yamlLabel: 'deployment 일부',
          yaml: `spec:
  containers:
    - name: web
      image: nginx:1.27
      volumeMounts:
        - name: conf
          mountPath: /etc/nginx/conf.d
  volumes:
    - name: conf
      configMap:
        name: nginx-conf`,
        },
        {
          title: 'Secret 을 환경변수로 주입',
          yamlLabel: 'container 일부',
          yaml: `envFrom:
  - configMapRef: { name: app-config }   # 전체 키를 환경변수로
env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef: { name: db-cred, key: password }`,
          cmd: `kubectl apply -f api.yaml
kubectl exec deploy/api -- printenv DB_PASSWORD`,
        },
        {
          title: '프라이빗 레지스트리 pull 용 Secret',
          cmd: `kubectl create secret docker-registry regcred \\
  --docker-server=ghcr.io --docker-username=<사용자> --docker-password=<토큰>
# Pod spec 에:  imagePullSecrets: [{ name: regcred }]`,
        },
        {
          title: '기존 ConfigMap 을 파일 내용으로 갱신 (멱등)',
          cmd: 'kubectl create configmap app-config --from-env-file=.env --dry-run=client -o yaml | kubectl apply -f -',
          note: 'ConfigMap 을 바꿔도 **환경변수로 주입된 값은 파드 재시작 전까지 안 바뀝니다**. `kubectl rollout restart deploy/api` 를 실행하세요.',
        },
        {
          title: 'Secret 모든 키 디코딩해서 보기',
          cmd: "kubectl get secret db-cred -o go-template='{{range $k,$v := .data}}{{$k}}={{$v | base64decode}}{{\"\\n\"}}{{end}}'",
        },
      ],
      tips: ['Secret YAML 을 Git 에 그대로 커밋하지 마세요. Sealed Secrets, External Secrets, SOPS 같은 도구를 고려하세요.'],
      related: ['kubectl/apply', 'kubectl/rollout', 'kubectl/exec'],
    },
  },

  // ───────────────────────── 디버깅
  {
    slug: 'logs',
    name: 'kubectl logs',
    category: '디버깅',
    summary: '파드(컨테이너) 로그 보기',
    keywords: ['로그', 'previous', '크래시', 'follow', 'tail', '여러 파드'],
    quick: [
      { note: '실시간으로 따라가기', cmd: 'kubectl logs -f <파드>' },
      { note: '재시작 전(죽기 직전) 로그 — CrashLoopBackOff 필수', cmd: 'kubectl logs <파드> --previous' },
      { note: 'Deployment 의 모든 파드 로그 합쳐 보기', cmd: 'kubectl logs -f -l app=web --all-containers --prefix --max-log-requests=10' },
    ],
    detail: {
      intro: '컨테이너의 stdout/stderr 를 봅니다. 파드 이름 대신 `deploy/web` 처럼 쓰면 그중 한 파드를 자동으로 골라 줍니다.',
      syntax: 'kubectl logs [-f] [-p] (<파드> | <종류>/<이름> | -l <셀렉터>) [-c <컨테이너>]',
      options: [
        ['-f', '따라가기'],
        ['-p, --previous', '직전에 죽은 컨테이너의 로그'],
        ['-c <컨테이너>', '파드에 컨테이너가 여러 개일 때 (사이드카 등)'],
        ['--all-containers', '모든 컨테이너'],
        ['-l <셀렉터>', '라벨로 여러 파드 (기본 최대 5개 → `--max-log-requests`)'],
        ['--prefix', '각 줄 앞에 파드/컨테이너 이름'],
        ['--tail=<N> / --since=10m', '마지막 N줄 / 최근 기간'],
        ['--timestamps', '타임스탬프'],
      ],
      examples: [
        {
          title: '크래시 원인 찾기',
          cmd: `kubectl get pods
kubectl logs api-5f6c7b9d4-qwmnr --previous --tail=50`,
          out: `Error: Missing required env var DATABASE_URL
    at loadConfig (/app/dist/config.js:12:11)`,
          note: '`--previous` 없이 보면 방금 재시작한 새 컨테이너 로그(거의 비어 있음)만 보여서 원인을 놓치기 쉽습니다.',
        },
        {
          title: '컨테이너가 여러 개인 파드',
          cmd: `kubectl get pod <파드> -o jsonpath='{.spec.containers[*].name}'
kubectl logs <파드> -c istio-proxy`,
        },
        {
          title: '이름 몰라도 Deployment / Job 으로 바로',
          cmd: `kubectl logs deploy/web --since=15m
kubectl logs job/migrate -f`,
        },
        {
          title: '초기화 컨테이너(initContainer) 로그',
          cmd: 'kubectl logs <파드> -c <init컨테이너이름>',
          note: '파드가 `Init:0/1` 또는 `Init:CrashLoopBackOff` 에 멈춰 있을 때 확인하세요.',
        },
      ],
      tips: ['여러 파드 로그를 색깔별로 편하게 보려면 `stern` 도구가 좋습니다: `stern web --since 10m`.'],
      related: ['kubectl/describe', 'kubectl/exec', 'kubectl/debug', 'recipes/pod-debugging', 'docker/logs'],
    },
  },
  {
    slug: 'exec',
    name: 'kubectl exec',
    category: '디버깅',
    summary: '파드 컨테이너 안에서 명령 실행 / 셸 접속',
    keywords: ['접속', '셸', 'bash', 'sh', '들어가기'],
    quick: [
      { note: '파드에 셸 접속', cmd: 'kubectl exec -it <파드> -- sh' },
      { note: 'Deployment 의 아무 파드에서 명령 실행', cmd: 'kubectl exec deploy/api -- env' },
      { note: '파드 안에서 다른 서비스 연결 테스트', cmd: 'kubectl exec -it deploy/api -- wget -qO- http://web.default.svc.cluster.local' },
    ],
    detail: {
      intro: '실행 중인 컨테이너에서 명령을 실행합니다. `--` 뒤부터가 컨테이너 안에서 실행할 명령입니다.',
      syntax: 'kubectl exec [-it] (<파드> | <종류>/<이름>) [-c <컨테이너>] -- <명령> [인자...]',
      options: [['-it', '대화형 셸'], ['-c', '컨테이너 지정'], ['--', 'kubectl 옵션과 실행할 명령을 구분 (필수)']],
      examples: [
        {
          title: '셸 접속 (bash 없으면 sh)',
          cmd: `kubectl exec -it api-5f6c7b9d4-qwmnr -- bash
kubectl exec -it api-5f6c7b9d4-qwmnr -- sh`,
        },
        {
          title: '파이프나 && 를 컨테이너 안에서 쓰기',
          cmd: 'kubectl exec deploy/api -- sh -c "ls -la /app && cat /app/config.json | head"',
        },
        {
          title: 'DB 파드에서 쿼리 실행',
          cmd: 'kubectl exec -it statefulset/postgres -- psql -U postgres -c "select now();"',
        },
        {
          title: '클러스터 DNS 확인',
          cmd: 'kubectl exec -it deploy/api -- nslookup web',
          note: '같은 네임스페이스는 `web`, 다른 네임스페이스는 `web.<ns>`, 전체 이름은 `web.<ns>.svc.cluster.local`.',
        },
      ],
      tips: ['셸이 없는 이미지(distroless 등)는 exec 할 수 없습니다. `kubectl debug` 로 디버그 컨테이너를 붙이세요.'],
      related: ['kubectl/debug', 'kubectl/logs', 'kubectl/cp', 'docker/exec'],
    },
  },
  {
    slug: 'port-forward',
    name: 'kubectl port-forward',
    category: '디버깅',
    summary: '내 PC 포트로 파드/서비스 접근 (외부 노출 없이)',
    keywords: ['포트', '터널', '로컬 접속', 'db 접속', '포워딩'],
    quick: [
      { note: '서비스를 localhost:8080 으로', cmd: 'kubectl port-forward svc/web 8080:80' },
      { note: '클러스터 DB 에 로컬 툴로 접속', cmd: 'kubectl port-forward svc/postgres 5432:5432' },
      { note: '백그라운드로 열고 테스트', cmd: 'kubectl port-forward deploy/api 3000:3000 >/dev/null &\ncurl localhost:3000/health' },
    ],
    detail: {
      intro: 'Service/Ingress 를 만들지 않고도 내 컴퓨터에서 클러스터 내부 앱에 접속할 수 있습니다. 개발·디버깅용입니다 (운영 트래픽용 아님).',
      syntax: 'kubectl port-forward (<파드> | svc/<이름> | deploy/<이름>) [<로컬포트>:]<원격포트> [...]',
      options: [['--address 0.0.0.0', '다른 기기에서도 접속 가능하게 (기본은 localhost 만)'], ['<로컬>:<원격>', '`:80` 처럼 로컬 생략 시 랜덤 포트']],
      examples: [
        {
          title: '서비스 포워딩 후 접속',
          cmd: `kubectl port-forward svc/web 8080:80
# 다른 터미널에서
curl -s localhost:8080 | head -5`,
          out: `Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
Handling connection for 8080`,
        },
        {
          title: '여러 포트 한 번에',
          cmd: 'kubectl port-forward pod/<파드> 8080:80 9090:9090',
        },
        {
          title: '모니터링 대시보드 열기 (예: Grafana)',
          cmd: 'kubectl -n monitoring port-forward svc/grafana 3000:80',
        },
      ],
      tips: [
        'svc 로 포워딩해도 실제로는 그중 **파드 하나**에 고정 연결됩니다. 로드밸런싱 테스트용이 아닙니다.',
        '파드가 재시작되면 포워딩이 끊깁니다. 다시 실행하세요.',
      ],
      related: ['kubectl/expose', 'kubectl/exec'],
    },
  },
  {
    slug: 'debug',
    name: 'kubectl debug / run',
    category: '디버깅',
    summary: '디버그 컨테이너 붙이기, 임시 파드로 네트워크 테스트',
    keywords: ['디버그', 'ephemeral', 'distroless', 'netshoot', '임시 파드', '노드 접속'],
    quick: [
      { note: '클러스터 안에서 임시 파드로 curl 테스트 (끝나면 삭제)', cmd: 'kubectl run tmp --rm -it --image=curlimages/curl --restart=Never -- curl -sv http://web' },
      { note: '셸 없는 파드에 디버그 컨테이너 붙이기', cmd: 'kubectl debug -it <파드> --image=busybox --target=<컨테이너>' },
      { note: '노드에 접속 (호스트 파일시스템은 /host)', cmd: 'kubectl debug node/<노드> -it --image=ubuntu' },
    ],
    detail: {
      intro: '`kubectl run` 은 테스트용 파드를 빠르게 띄우고, `kubectl debug` 는 실행 중인 파드에 도구가 들어 있는 임시 컨테이너를 붙이거나 파드 복사본을 만들어 조사합니다.',
      syntax: `kubectl run <이름> --image=<이미지> [--rm -it --restart=Never] [-- <명령>]
kubectl debug -it <파드> --image=<이미지> [--target=<컨테이너>]
kubectl debug <파드> -it --copy-to=<새이름> [--container=<c>] [-- sh]
kubectl debug node/<노드> -it --image=<이미지>`,
      options: [
        ['--rm -it --restart=Never', '대화형으로 실행하고 종료 시 삭제'],
        ['--target', '대상 컨테이너의 프로세스 네임스페이스 공유 (ps 로 앱 프로세스 보임)'],
        ['--copy-to', '파드를 복제해 디버깅 (원본에 영향 없음)'],
        ['--set-image', '복제본의 이미지 교체'],
        ['--profile=general|netadmin|sysadmin', '디버그 컨테이너 권한 프로필'],
      ],
      examples: [
        {
          title: '네트워크 문제 조사용 만능 파드 (netshoot)',
          cmd: 'kubectl run netshoot --rm -it --image=nicolaka/netshoot --restart=Never -- bash',
          note: '안에서 `dig web.default.svc.cluster.local`, `curl -v`, `nc -zv db 5432`, `tcpdump` 등을 쓸 수 있습니다.',
        },
        {
          title: '크래시하는 파드를 복제해서 셸로 들어가기',
          cmd: 'kubectl debug api-5f6c7b9d4-qwmnr -it --copy-to=api-debug --container=api -- sh',
          note: '원래 명령 대신 sh 가 실행되므로 죽지 않고 들어가 파일·환경변수를 볼 수 있습니다. 끝나면 `kubectl delete pod api-debug`.',
        },
        {
          title: 'distroless 컨테이너 디버깅',
          cmd: `kubectl debug -it api-5f6c7b9d4-qwmnr --image=busybox:1.36 --target=api
# 안에서
ps aux
ls /proc/1/root/app`,
        },
        {
          title: '노드에 들어가서 kubelet 로그 보기',
          cmd: `kubectl debug node/node-a -it --image=ubuntu
chroot /host
journalctl -u kubelet --since "10 min ago"`,
          note: '끝나면 생성된 `node-debugger-...` 파드를 삭제하세요.',
        },
      ],
      related: ['kubectl/exec', 'kubectl/logs', 'recipes/pod-debugging'],
    },
  },
  {
    slug: 'top',
    name: 'kubectl top',
    category: '디버깅',
    summary: '파드·노드 CPU/메모리 사용량',
    keywords: ['리소스', 'cpu', '메모리', '모니터링', 'metrics-server'],
    quick: [
      { note: '메모리 많이 쓰는 파드 순', cmd: 'kubectl top pods --sort-by=memory' },
      { note: '노드 사용량', cmd: 'kubectl top nodes' },
      { note: '컨테이너별로', cmd: 'kubectl top pod <파드> --containers' },
    ],
    detail: {
      intro: 'metrics-server 가 설치되어 있어야 동작합니다. requests/limits 를 정할 때 실제 사용량 기준으로 삼으세요.',
      syntax: 'kubectl top (pods|nodes) [이름] [-A] [--sort-by=cpu|memory] [--containers]',
      options: [['--sort-by', 'cpu 또는 memory'], ['--containers', '컨테이너 단위'], ['-A', '모든 네임스페이스']],
      examples: [
        {
          title: '노드 사용량',
          cmd: 'kubectl top nodes',
          out: `NAME     CPU(cores)   CPU%   MEMORY(bytes)   MEMORY%
node-a   812m         20%    5120Mi          66%
node-b   355m          8%    3012Mi          39%`,
        },
        {
          title: '"error: Metrics API not available" 해결',
          cmd: 'kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml',
          note: 'kind/로컬 클러스터에서는 metrics-server 에 `--kubelet-insecure-tls` 인자가 필요할 수 있습니다.',
        },
      ],
      related: ['kubectl/describe', 'kubectl/autoscale', 'docker/stats'],
    },
  },
  {
    slug: 'cp',
    name: 'kubectl cp',
    category: '디버깅',
    summary: '파드 ↔ 로컬 파일 복사',
    keywords: ['복사', '파일', '다운로드', '업로드', '덤프'],
    quick: [
      { note: '파드 → 로컬', cmd: 'kubectl cp <파드>:/app/logs/app.log ./app.log' },
      { note: '로컬 → 파드 (다른 네임스페이스)', cmd: 'kubectl cp ./data.sql <ns>/<파드>:/tmp/data.sql' },
    ],
    detail: {
      intro: '컨테이너 안에 `tar` 가 있어야 동작합니다. 대용량이나 tar 없는 이미지에서는 `exec` + 리다이렉트를 쓰세요.',
      syntax: `kubectl cp [<ns>/]<파드>:<경로> <로컬경로> [-c <컨테이너>]
kubectl cp <로컬경로> [<ns>/]<파드>:<경로> [-c <컨테이너>]`,
      options: [['-c', '컨테이너 지정'], ['--retries', '네트워크 끊김 시 재시도 횟수']],
      examples: [
        {
          title: 'tar 없는 컨테이너에서 파일 꺼내기',
          cmd: 'kubectl exec <파드> -- cat /app/config.json > config.json',
        },
        {
          title: 'DB 덤프 받기',
          cmd: 'kubectl exec statefulset/postgres -- pg_dump -U postgres app | gzip > app.sql.gz',
        },
      ],
      related: ['kubectl/exec', 'docker/cp'],
    },
  },

  // ───────────────────────── 배포 관리
  {
    slug: 'rollout',
    name: 'kubectl rollout',
    category: '배포 관리',
    summary: '배포 진행 확인, 이력, 롤백, 무중단 재시작',
    keywords: ['롤백', 'undo', '재시작', 'restart', '배포 상태', 'history'],
    quick: [
      { note: '배포 완료까지 대기 (CI 에서 필수)', cmd: 'kubectl rollout status deploy/web --timeout=5m' },
      { note: '직전 버전으로 롤백', cmd: 'kubectl rollout undo deploy/web' },
      { note: '무중단으로 파드 전체 재시작 (ConfigMap 변경 반영 등)', cmd: 'kubectl rollout restart deploy/web' },
    ],
    detail: {
      intro: 'Deployment / StatefulSet / DaemonSet 의 롤링 업데이트를 관리합니다. 배포 사고 시 `undo` 한 줄로 되돌리는 것이 핵심입니다.',
      syntax: 'kubectl rollout <status|history|undo|restart|pause|resume> <종류>/<이름> [옵션]',
      options: [
        ['status --timeout', '완료까지 대기. 실패/타임아웃이면 종료 코드 1'],
        ['history [--revision=N]', '리비전 이력 / 특정 리비전 상세'],
        ['undo [--to-revision=N]', '직전 / 특정 리비전으로 롤백'],
        ['restart', '파드 템플릿에 재시작 annotation 을 넣어 롤링 재시작'],
        ['pause / resume', '여러 변경을 모아서 한 번에 롤아웃'],
      ],
      examples: [
        {
          title: '새 이미지 배포 → 상태 확인',
          cmd: `kubectl set image deploy/web web=nginx:1.27.3
kubectl rollout status deploy/web`,
          out: `Waiting for deployment "web" rollout to finish: 1 out of 3 new replicas have been updated...
Waiting for deployment "web" rollout to finish: 2 out of 3 new replicas have been updated...
deployment "web" successfully rolled out`,
        },
        {
          title: '이력 확인하고 특정 버전으로 롤백',
          cmd: `kubectl rollout history deploy/web
kubectl rollout history deploy/web --revision=3
kubectl rollout undo deploy/web --to-revision=3`,
          out: `REVISION  CHANGE-CAUSE
3         v1.4.0 release
4         v1.5.0 release
5         hotfix: memory limit`,
          note: 'CHANGE-CAUSE 를 남기려면 배포 후 `kubectl annotate deploy/web kubernetes.io/change-cause="v1.5.0 release"`.',
        },
        {
          title: 'Secret/ConfigMap 수정 후 반영',
          cmd: `kubectl apply -f app-config.yaml
kubectl rollout restart deploy/api
kubectl rollout status deploy/api`,
        },
        {
          title: '배포가 멈췄을 때 (새 파드가 Ready 가 안 됨)',
          cmd: `kubectl get rs -l app=web
kubectl describe deploy web | tail -20
kubectl rollout undo deploy/web`,
          note: '`progressDeadlineSeconds`(기본 600초)를 넘기면 status 가 `ProgressDeadlineExceeded` 로 실패합니다.',
        },
      ],
      tips: ['`rollout undo` 후에도 Git 의 YAML 은 여전히 새 버전입니다. 다음 apply 때 다시 문제 버전이 배포되지 않도록 소스도 되돌리세요.'],
      related: ['kubectl/set-image', 'kubectl/scale', 'kubectl/apply', 'recipes/build-push-deploy'],
    },
  },
  {
    slug: 'set-image',
    name: 'kubectl set image / env / resources',
    category: '배포 관리',
    summary: '이미지·환경변수·리소스를 명령으로 바로 변경',
    keywords: ['이미지 변경', '버전 업', '환경변수', 'requests', 'limits'],
    quick: [
      { note: '이미지 교체 (롤링 업데이트 시작)', cmd: 'kubectl set image deploy/api api=ghcr.io/acme/api:2.5.0' },
      { note: '환경변수 추가/변경/삭제', cmd: 'kubectl set env deploy/api LOG_LEVEL=debug\nkubectl set env deploy/api LOG_LEVEL-' },
      { note: '리소스 요청/제한 변경', cmd: 'kubectl set resources deploy/api -c api --requests=cpu=100m,memory=256Mi --limits=memory=512Mi' },
    ],
    detail: {
      intro: 'YAML 수정 없이 자주 바꾸는 필드를 변경합니다. 파드 템플릿이 바뀌므로 롤링 업데이트가 일어납니다.',
      syntax: `kubectl set image <종류>/<이름> <컨테이너>=<이미지> [...]
kubectl set env <종류>/<이름> KEY=VAL | KEY- | --from=configmap/<cm>
kubectl set resources <종류>/<이름> [-c <컨테이너>] --requests=... --limits=...`,
      options: [['<컨테이너>=<이미지>', '컨테이너 **이름**을 정확히 써야 함'], ['KEY-', '환경변수 삭제'], ['--list', '(env) 현재 환경변수 목록'], ['--from=secret/<s>', 'Secret 의 키를 환경변수로']],
      examples: [
        {
          title: '컨테이너 이름 확인 후 이미지 변경',
          cmd: `kubectl get deploy api -o jsonpath='{.spec.template.spec.containers[*].name}'
kubectl set image deploy/api api=ghcr.io/acme/api:2.5.0
kubectl rollout status deploy/api`,
        },
        {
          title: '현재 환경변수 목록',
          cmd: 'kubectl set env deploy/api --list',
        },
        {
          title: 'ConfigMap 전체를 환경변수로',
          cmd: 'kubectl set env deploy/api --from=configmap/app-config',
        },
      ],
      related: ['kubectl/rollout', 'kubectl/edit-patch', 'kubectl/configmap-secret'],
    },
  },
  {
    slug: 'scale',
    name: 'kubectl scale',
    category: '배포 관리',
    summary: '파드 개수 늘리기/줄이기',
    keywords: ['스케일', '복제', 'replicas', '0으로', '중지'],
    quick: [
      { note: '파드 5개로', cmd: 'kubectl scale deploy/web --replicas=5' },
      { note: '잠시 내리기 (0) → 다시 올리기', cmd: 'kubectl scale deploy/web --replicas=0\nkubectl scale deploy/web --replicas=2' },
    ],
    detail: {
      intro: '복제 수를 즉시 바꿉니다. HPA 가 걸려 있으면 HPA 가 다시 값을 조정합니다.',
      syntax: 'kubectl scale <종류>/<이름> --replicas=<N> [--current-replicas=<M>]',
      options: [['--replicas', '목표 개수'], ['--current-replicas', '현재 값이 이것일 때만 변경 (안전장치)'], ['-l', '라벨로 여러 개']],
      examples: [
        {
          title: '네임스페이스의 모든 Deployment 0 으로 (개발 환경 절약)',
          cmd: 'kubectl scale deploy --all --replicas=0 -n dev',
        },
        {
          title: 'StatefulSet 스케일',
          cmd: 'kubectl scale statefulset/redis --replicas=3',
          note: 'StatefulSet 은 순서대로(0,1,2…) 생성·삭제되고, 줄여도 PVC 는 남습니다.',
        },
      ],
      related: ['kubectl/autoscale', 'kubectl/rollout'],
    },
  },
  {
    slug: 'autoscale',
    name: 'kubectl autoscale',
    category: '배포 관리',
    summary: 'CPU 사용률 기반 자동 스케일(HPA) 설정',
    keywords: ['hpa', '오토스케일', '자동 확장'],
    quick: [
      { note: 'CPU 70% 기준 2~10개', cmd: 'kubectl autoscale deploy/web --cpu-percent=70 --min=2 --max=10' },
      { note: 'HPA 상태 보기', cmd: 'kubectl get hpa -w' },
    ],
    detail: {
      intro: 'HorizontalPodAutoscaler 를 만듭니다. 파드에 **CPU requests** 가 설정되어 있어야 하고 metrics-server 가 필요합니다.',
      syntax: 'kubectl autoscale <종류>/<이름> --min=<N> --max=<M> --cpu-percent=<P>',
      options: [['--cpu-percent', 'requests 대비 목표 CPU 사용률'], ['--min / --max', '최소/최대 복제 수']],
      examples: [
        {
          title: 'HPA 생성 후 상태 확인',
          cmd: `kubectl autoscale deploy/web --cpu-percent=70 --min=2 --max=10
kubectl get hpa web`,
          out: `NAME   REFERENCE        TARGETS       MINPODS   MAXPODS   REPLICAS   AGE
web    Deployment/web   cpu: 23%/70%  2         10        2          1m`,
          note: 'TARGETS 가 `<unknown>/70%` 이면 metrics-server 가 없거나 파드에 CPU requests 가 없습니다.',
        },
        {
          title: '부하를 줘서 동작 확인',
          cmd: 'kubectl run load --rm -it --image=busybox --restart=Never -- sh -c "while true; do wget -qO- http://web >/dev/null; done"',
        },
      ],
      related: ['kubectl/scale', 'kubectl/top'],
    },
  },

  // ───────────────────────── 네트워크·노출
  {
    slug: 'expose',
    name: 'kubectl expose',
    category: '네트워크·노출',
    summary: 'Deployment 를 Service 로 노출',
    keywords: ['서비스', 'service', 'nodeport', 'loadbalancer', 'clusterip', '외부 접속'],
    quick: [
      { note: '클러스터 내부용 Service', cmd: 'kubectl expose deploy/web --port=80 --target-port=8080' },
      { note: '외부 로드밸런서로 노출', cmd: 'kubectl expose deploy/web --type=LoadBalancer --port=80 --target-port=8080' },
      { note: '외부 IP 나올 때까지 지켜보기', cmd: 'kubectl get svc web -w' },
    ],
    detail: {
      intro: '파드 라벨을 셀렉터로 하는 Service 를 만듭니다. `--port` 는 Service 포트, `--target-port` 는 컨테이너가 실제로 듣는 포트입니다.',
      syntax: 'kubectl expose <종류>/<이름> --port=<포트> [--target-port=<포트>] [--type=ClusterIP|NodePort|LoadBalancer] [--name=<서비스이름>]',
      options: [['--type=ClusterIP', '기본. 클러스터 내부에서만'], ['--type=NodePort', '모든 노드의 30000~32767 포트로 노출'], ['--type=LoadBalancer', '클라우드 LB 생성 (EKS/GKE 등)'], ['--dry-run=client -o yaml', 'Service YAML 생성']],
      examples: [
        {
          title: 'Service 만들고 내부에서 접속 확인',
          cmd: `kubectl expose deploy/web --port=80 --target-port=80
kubectl run tmp --rm -it --image=curlimages/curl --restart=Never -- curl -s http://web`,
        },
        {
          title: '로컬 클러스터(minikube)에서 서비스 열기',
          cmd: `kubectl expose deploy/web --type=NodePort --port=80
minikube service web --url`,
        },
        {
          title: 'Ingress 로 도메인 연결',
          yamlLabel: 'ingress.yaml',
          yaml: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  ingressClassName: nginx
  rules:
    - host: web.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80`,
          cmd: `kubectl apply -f ingress.yaml
kubectl get ingress web`,
        },
      ],
      tips: ['Service 로 연결이 안 되면 `kubectl get endpoints web` 으로 파드 IP 가 잡혔는지 먼저 확인하세요.'],
      related: ['kubectl/port-forward', 'kubectl/describe', 'recipes/service-not-reachable'],
    },
  },

  // ───────────────────────── 노드·권한
  {
    slug: 'drain',
    name: 'kubectl cordon / drain / uncordon',
    category: '노드·권한',
    summary: '노드 점검 전 파드 비우기, 점검 후 복귀',
    keywords: ['노드', '점검', '유지보수', '업그레이드', 'evict'],
    quick: [
      { note: '새 파드 배치 금지', cmd: 'kubectl cordon <노드>' },
      { note: '파드를 다른 노드로 옮기기', cmd: 'kubectl drain <노드> --ignore-daemonsets --delete-emptydir-data' },
      { note: '점검 끝, 다시 스케줄 허용', cmd: 'kubectl uncordon <노드>' },
    ],
    detail: {
      intro: '노드 재부팅·업그레이드 전에 사용합니다. `drain` 은 cordon + 파드 퇴거(evict)를 함께 합니다. PodDisruptionBudget 을 지키며 순서대로 옮깁니다.',
      syntax: `kubectl cordon <노드>
kubectl drain <노드> [--ignore-daemonsets] [--delete-emptydir-data] [--force] [--timeout=<시간>]
kubectl uncordon <노드>`,
      options: [['--ignore-daemonsets', 'DaemonSet 파드는 무시 (거의 항상 필요)'], ['--delete-emptydir-data', 'emptyDir 데이터가 있는 파드도 퇴거'], ['--force', '컨트롤러 없는 단독 파드도 삭제'], ['--pod-selector', '특정 파드만']],
      examples: [
        {
          title: '노드 점검 전체 흐름',
          cmd: `kubectl get nodes
kubectl drain node-b --ignore-daemonsets --delete-emptydir-data --timeout=10m
# ... 노드 작업 (재부팅/업그레이드) ...
kubectl uncordon node-b
kubectl get nodes`,
          out: `NAME     STATUS                     ROLES    AGE   VERSION
node-a   Ready                      <none>   90d   v1.31.2
node-b   Ready,SchedulingDisabled   <none>   90d   v1.31.2`,
        },
        {
          title: 'drain 이 멈출 때',
          cmd: 'kubectl get pdb -A',
          note: '"Cannot evict pod as it would violate the pod\'s disruption budget" 이면 PDB 의 minAvailable 을 만족하지 못하는 것입니다. 복제 수를 늘리거나 PDB 를 확인하세요.',
        },
      ],
      related: ['kubectl/label-taint', 'kubectl/describe'],
    },
  },
  {
    slug: 'label-taint',
    name: 'kubectl label / annotate / taint',
    category: '노드·권한',
    summary: '라벨·어노테이션·테인트 붙이고 떼기',
    keywords: ['라벨', 'label', 'annotation', 'taint', 'toleration', 'nodeSelector'],
    quick: [
      { note: '노드에 라벨 (nodeSelector 용)', cmd: 'kubectl label node <노드> disktype=ssd' },
      { note: '라벨 제거 (끝에 -)', cmd: 'kubectl label node <노드> disktype-' },
      { note: 'GPU 노드 전용으로 테인트', cmd: 'kubectl taint node <노드> gpu=true:NoSchedule' },
    ],
    detail: {
      intro: '라벨은 선택(셀렉터)용, 어노테이션은 메타 정보용, 테인트는 "이 노드엔 허용(toleration)된 파드만 와라"는 표시입니다.',
      syntax: `kubectl label <종류> <이름> KEY=VAL [--overwrite] | KEY-
kubectl annotate <종류> <이름> KEY=VAL | KEY-
kubectl taint node <노드> KEY=VAL:<NoSchedule|PreferNoSchedule|NoExecute> | KEY-`,
      options: [['--overwrite', '기존 값 덮어쓰기'], ['-l', '셀렉터로 여러 리소스에 한 번에'], ['KEY-', '삭제']],
      examples: [
        {
          title: 'SSD 노드에만 배치',
          cmd: 'kubectl label node node-a disktype=ssd',
          yamlLabel: 'pod spec 일부',
          yaml: `nodeSelector:
  disktype: ssd`,
        },
        {
          title: '테인트 걸고, 허용할 파드에 toleration',
          cmd: `kubectl taint node gpu-1 gpu=true:NoSchedule
kubectl describe node gpu-1 | grep Taints`,
          yamlLabel: 'pod spec 일부',
          yaml: `tolerations:
  - key: gpu
    operator: Equal
    value: "true"
    effect: NoSchedule`,
        },
        {
          title: '노드 테인트 전체 보기',
          cmd: "kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints[*].key",
        },
        {
          title: '배포 사유 기록',
          cmd: 'kubectl annotate deploy/web kubernetes.io/change-cause="v1.5.0: 로그인 버그 수정" --overwrite',
        },
      ],
      related: ['kubectl/drain', 'kubectl/get', 'kubectl/rollout'],
    },
  },
  {
    slug: 'auth-wait',
    name: 'kubectl auth can-i / wait',
    category: '노드·권한',
    summary: '권한 확인, 조건 충족까지 대기 (스크립트용)',
    keywords: ['권한', 'rbac', 'forbidden', '대기', 'wait', 'ci'],
    quick: [
      { note: '내가 이 작업을 할 수 있나', cmd: 'kubectl auth can-i delete pods -n prod' },
      { note: '서비스어카운트 권한 확인', cmd: 'kubectl auth can-i list secrets --as=system:serviceaccount:<ns>:<sa>' },
      { note: '파드가 Ready 될 때까지 대기', cmd: 'kubectl wait --for=condition=Ready pod -l app=web --timeout=120s' },
    ],
    detail: {
      intro: '`Forbidden` 에러를 만나면 `auth can-i` 로 권한을 확인합니다. `wait` 는 CI/CD 스크립트에서 "준비될 때까지 기다리기"에 씁니다.',
      syntax: `kubectl auth can-i <동사> <리소스> [--as=<사용자>] [-n <ns>]
kubectl auth can-i --list
kubectl wait --for=<조건> <리소스> [--timeout=<시간>]`,
      options: [['--list', '현재 가진 권한 전체'], ['--as', '다른 사용자/SA 로 가정'], ['--for=condition=Ready|Available|Complete', '조건 대기'], ['--for=delete', '삭제될 때까지'], ["--for=jsonpath='{.status.phase}'=Running", '임의 필드 값']],
      examples: [
        {
          title: '내 권한 목록',
          cmd: 'kubectl auth can-i --list -n dev | head -20',
        },
        {
          title: 'Job 끝날 때까지 기다렸다 로그 출력 (DB 마이그레이션)',
          cmd: `kubectl apply -f migrate-job.yaml
kubectl wait --for=condition=Complete job/migrate --timeout=300s
kubectl logs job/migrate`,
        },
        {
          title: 'Deployment 사용 가능해질 때까지',
          cmd: 'kubectl wait --for=condition=Available deploy/web --timeout=180s',
        },
      ],
      related: ['kubectl/rollout', 'kubectl/config'],
    },
  },
];
