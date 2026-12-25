/* 分类、作品集与 16 个开源项目详述数据。
   开源项目说明与本地化图片全部依据 2026-12-24 实读的 GitHub 完整 README 整理；
   作品集项目严格执行公开脱敏口径，不包含任何学校/个人隐私信息。 */
(function () {
  var S = window.SITE;

  window.CATS = [
    { id: 'essays', t: '日常随笔', tab: '随笔', c: '#5B6A58', mark: '#7C8D78', fg: '#F7F1E6', line: '近期的长文与反思记录。往年旧文收在文章归档里。' },
    { id: 'sys', t: 'Agent · 项目', tab: 'Agent', c: '#1E201F', mark: '#3B3F3D', fg: '#F2ECE1', line: '脱敏作品集与开源项目。' },
    { id: 'keep', t: '文章归档', tab: '归档', c: '#18424D', mark: '#2F6A79', fg: '#F2ECE1', line: '按年份收好的全部 12 篇文章与旧站记录。' },
    { id: 'fun', t: '好玩 · 工具', tab: '好玩', c: '#A9421F', mark: '#C0502A', fg: '#FBF6EC', line: '先做给自己用，顺便放出来给同样需要的人。' },
    { id: 'about', t: '关于我', tab: '关于我', c: '#DFAC46', fg: '#1E201F' },
    { id: 'links', t: '友链', tab: '友链', c: '#B84B2A', mark: '#C96A45', fg: '#FBF6EC', pale: true, line: '常去串门的站，都记在这本册子里。' }
  ];

  var WORKS = [
    // ---------- Agent · 项目：精选作品集（5 项，公开脱敏） ----------
    {
      id: 'note4', g: 'sys', kind: 'portfolio', featured: true,
      n: 'note4-eink-studio', cn: 'NOTE4 E-Ink Studio',
      r: 'note4-eink-studio', l: 'TypeScript / C++', y: '2026.10—12', stars: 6, badge: '开源 · 作品集',
      d: '面向 ZECTRIX NOTE4（4.2 寸 400×300 黑白 16 灰阶墨水屏 · ESP32-S3）的端云一体对话创作台。浏览器里跑着与固件同源的 WASM 真机模拟器，说一句话就能生成或修改常显小应用。',
      m: '内置 48 款开箱即用模板、两套 6,917 字符抗锯齿全字库（现代黑体 / 书卷粗宋）、无头 voice() 端侧语音组件与免穿透 JSON 数据推送通道。项目已入选 ZECTRIX 极趣实验室官方社区固件专区，MIT 协议开源。',
      sections: [
        { h: '为什么做它', p: '以前给小墨水屏改界面，得搭编译环境、算文字坐标、来回刷机看效果，每改一次字号都要等很久。把固件同源的 MicroQuickJS + 绘图引擎编成 note4_vm.wasm 放到浏览器右边后，所见即所得，没有硬件也能玩；左侧对话框还把「问答咨询」和「改写代码」严格分流，问玩法不会误动调好的代码。' },
        { h: '核心能力与硬件契约', p: 'v2.1 封装了无头 voice() 标准组件：任意画风的应用只需声明 role / state / tools（单轮工具调用熔断上限 4 次），就能接入按住确认键短录或插话打断、双击免提长录（最长 60 分钟分段流式上传），上下键与超声波隔空挥手保持原应用交互零冲突。每次改码后由服务端 Finish Gate 用同源 WASM 自动校验语法、按键响应与 400×300 零像素越界。' },
        { h: '免穿透推送与凭证隔离', p: '在支持推送的应用里点「获取推送文档」即可生成独立令牌接口和 Markdown 说明文档，交给本地 AI 写十几行脚本就能往桌角墨水屏推任务进度，也能按键/挥手回传回执。个人 DeepSeek 凭证严格仅保存在浏览器 localStorage 与设备 NVS 分区，服务端零落盘。支持 Chrome/Edge WebSerial USB 或 Wi-Fi 同步，仅适配黑白版 NOTE4（不支持四色版 NOTE4C）。' }
      ],
      links: [
        { t: '在线试玩（免硬件）', u: 'https://msp.syal.site' },
        { t: 'ZECTRIX 官方收录页', u: 'https://www.zectrix.com/developer/projects/note4-eink-studio.html' }
      ],
      shots: [
        'assets/projects/note4-voice.webp',
        'assets/projects/gh-note4-hero.webp',
        'assets/projects/gh-note4-templates.webp',
        'assets/projects/note4-sim4.webp',
        'assets/projects/gh-note4-pushdoc.webp',
        'assets/projects/gh-note4-relay.webp',
        'img/eink1.webp'
      ],
      shotAlts: [
        'NOTE4 v2.1 语音与视觉工作台（对话改码 + 1:1 机身模拟）',
        'NOTE4 创作台即开即玩双栏首页',
        '内置 48 款墨水屏应用模板库（早期版本截图显示 37 款）',
        '同源 WASM 引擎渲染的 400×300 四款应用画面',
        '一键生成带独立令牌的 AI 推送接入 Markdown 文档',
        '工作台数据推送（Relay）与双向回执界面',
        'NOTE4 实体黑白墨水屏显示效果'
      ]
    },
    {
      id: 'campus', g: 'sys', kind: 'portfolio', featured: true,
      n: 'Campus Roaming & Digital Twin', cn: '校园漫游',
      l: 'Three.js / WebGL / Rapier', y: '2026.12', badge: '作品集 · 数字孪生',
      d: '把三维校园建筑、往年问答记录和开车漫游放进同一个空间里。点一下建筑就能看大家留下的问答，点「带我过去」就能顺着刚才的视角开车逛，还能把整个校园卷成一颗「小地球」。',
      m: '在校园漫游 RC5 之上进一步推进了双校区三维数字孪生与 8 层图书馆室内精模，支持第一人称漫游、楼层展开、中庭剖切、四季光影切换与实时水波树冠（地理配准与外部视频流仅预留接口，当前为本地演示版）。',
      sections: [
        { h: '「小地球」视角与带年份的地点问答', p: 'RC5 引入了可旋转的「小地球」视图，切回普通地图时车仍停在原来的位置。每个地点绑定的问答支持按分区与类别筛选，并明确标出年份，方便读者判断往年留下的经验现在还适不适用。' },
        { h: '室内精模与 AI 建模工程复盘台', p: '图书馆 8 层室内精模支持分层拉展、剖开看中庭与按坐标测距模拟安防布点。针对云端 AI 辅助建模反复返工耗资源的问题，把建模日志与多版三维模型做成复盘台，支持时间线、版本谱系与双版并排对比，据此确立了「先渲染一小块核对再跑整片」的约束。' }
      ],
      links: [
        { t: '在线体验', u: 'https://henu.site' }
      ],
      shots: [
        'assets/projects/campus-globe.webp',
        'assets/projects/twin-library.webp',
        'assets/projects/twin-review.webp'
      ],
      shotAlts: [
        '校园漫游 RC5 小地球视角与右侧地点问答（已脱敏）',
        '双校区数字孪生图书馆三层剖切与本地模拟助手',
        'AI 建模工程复盘台总览（时间线、版本谱系与并排对比）'
      ]
    },
    {
      id: 'bid', g: 'sys', kind: 'portfolio',
      n: 'Bid Assistant', cn: 'Bid Assistant 投标助手',
      l: 'PostgreSQL / Drizzle / MinIO', y: '2026.08—至今', badge: '私有仓库 · 源码不公开', privateRepo: true,
      d: '面向招投标前期资料整理、解读、审标、报价与标书编制的一体化工作台。团队获 2026「贵客松」全国三等奖，我负责多源公告接入、原件归档与原文核对链路。',
      m: '公开站仅展示脱敏演示版说明，源码仓库为私有状态，不提供仓库外链。',
      sections: [
        { h: '解决什么痛点', p: '投标前期最耗时的是从各处收集公告、正文和附件：页面分散、有的需要登录、有的动态加载，人工逐个下载效率低且容易漏项；后续分析又容易把「报名截止」和「材料提交截止」混在一起。' },
        { h: '三级采集与原件归档', p: '公告接入结合 API、HTTP 直抓与浏览器自动化三级工具：有公开接口优先调接口，否则抓网页，必要时拉起浏览器点击。文件下载后校验可打开性与完整性，连同来源链接一并归档至对象存储（MinIO）。' },
        { h: '原文核对与多版本对比', p: '提取出的字段、对应原文片段与分析版本号一并存入 PostgreSQL（Drizzle）。点开任意截止时间即可回溯公告原句；同一份材料多次分析时支持并排对比版本差异，写标书初稿时用到的关键变量也能追溯核对，未披露项明确留为「待补充」。' }
      ],
      shots: ['assets/projects/bid-demo.webp'],
      shotAlts: ['Bid Assistant 比赛公开演示版标书编制页面']
    },
    {
      id: 'biz-platform', g: 'sys', kind: 'portfolio',
      n: 'AI Scenario Platform (Browser Foundry)', cn: 'AI 业务场景应用平台（含 Browser Foundry）',
      l: 'DeepSeek Harness / Playwright', y: '2026.07—12', badge: '脱敏概述 · 阶段交付',
      d: '从 Browser Foundry 演进而来的三层业务场景平台：让 Agent 在没有接口的老系统里操作一遍并沉淀成可复用 Skill，再把取数、规则计算与页面呈现解耦。',
      m: '以下为公开脱敏后的设计说明，示意图使用虚构「社区读书会」示例重制，不含企业内部界面、数据或地址。',
      sections: [
        { h: '设计思路（README 风格简述）', p: '数据层只管采集与读取，逻辑层放确定性规则与计算，呈现层管业务驾驶舱与通知页面。改样式不影响上游取数，同一批数据也可以复用给不同场景。' },
        { h: '确定性兜底与人工确认', p: '有明确规则的步骤（分流、去重、金额与时间校验）写成确定性代码；模型只负责理解要求、编排步骤与起草草稿。涉及外发通知等不可逆动作前弹出确认卡，核对收件人与正文后再放行。' },
        { h: '左对话右预览与执行闭环', p: '制作阶段左侧用对话提修改、右侧实时看结果，改动支持前后对照与回退；运行阶段在驾驶舱列出待办与卡点步骤，不以成功文案掩盖阻塞。验收时把交付包放进干净环境重跑，明确区分真实接入与离线模拟。' }
      ],
      shots: ['assets/projects/platform-flow.webp', 'assets/projects/platform-confirm.webp'],
      shotAlts: ['脱敏重制的场景编排工作台（社区读书会虚构示例）', '脱敏重制的左对话右预览与外发确认卡片']
    },
    {
      id: 'kaifengfu', g: 'sys', kind: 'portfolio',
      n: 'Kaifengfu AI Guide', cn: '开封府智慧景区 AI 导览',
      l: '微信小程序 / FastAPI / LBS / RAG', y: '2025.03—10', badge: '脱敏概述 · 已上线项目',
      d: '面向景区的微信小程序导览，我负责小程序界面、FastAPI 后端与 Agent 联动：结合游客实时位置与景区知识库回答问题，并能从问答直接拉起地图导航。',
      m: '根据外审脱敏口径记录，项目服务期覆盖日均 100+、节假日峰值 500+ 游客使用（图中问路举例为示意，不含真实访客记录，当前线上状态未在本轮复核）。',
      sections: [
        { h: '位置讲解链路', p: '游客走到不认识的建筑前可直接问「附近有什么值得看的」。小程序先按 LBS 坐标筛选附近景点，再经 RAG 检索对应知识库条目，围绕眼前建筑实时讲解。' },
        { h: '问答拉起地图导航', p: '回答协议把「给游客看的讲解文字」和「结构化导航动作」拆开。追问「怎么过去」时，地图直接标出目的地并规划路线，同时通过上下文裁剪、预请求与流式输出降低等待感。' }
      ],
      shots: ['assets/projects/kff-map.webp', 'assets/projects/kff-route.webp'],
      shotAlts: ['开封府导览小程序景区地图界面', '问答拉起地图导航与路线规划示意']
    }
  ];

  window.STAGE1_PROJECTS = WORKS;
})();

(function () {
  var PART2 = [
    // ---------- Agent · 项目：开源仓库（4 项；note4-eink-studio 已在精选作品集中详述） ----------
    {
      id: 'ssh', g: 'sys', kind: 'opensource',
      n: 'ssh-connector-mcp', cn: 'SSH Connector MCP',
      r: 'ssh-connector-mcp', l: 'Rust', y: '2026.07', stars: 2, badge: '开源仓库 · MIT',
      d: '面向 Codex、Claude Code、OpenClaw 与任意 MCP 客户端的 AI 安全 SSH 守护进程。人类在本地加密保险库管理凭据，Agent 只拿得到稳定的 host_id 和脱敏主机摘要，永远读不到密码或私钥。',
      m: '仅绑定 127.0.0.1 回环地址，把短命令、长交互 PTY、大文件 SFTP 与审计日志收进同一个轻量 Rust daemon 和连接池（适合 MacBook 常驻，不阻止系统睡眠）。',
      sections: [
        { h: '为什么做它', p: '直接让编程代理在本地 shell 里敲 ssh 问题很多：凭据容易漏进命令历史、提示词、截图和日志；一次性命令与交互式终端混在一起；传文件全靠临时 scp / here-doc，既没有主机注册表也没有审计记录。SSH Connector MCP 把「人类管凭据」和「AI 跑类型化工具」彻底拆开。' },
        { h: '核心能力与安全边界', p: '支持密码、带 passphrase 私钥、keyboard-interactive 与每跳独立认证的跳板机链，首次连接记录 TOFU host key。exec 支持 argv 自动转义、多行 script 和显式 raw；PTY 支持打开、发送文本/按键、读取结构化屏幕与调整尺寸；大体积二进制 SFTP 走本地路径分块流式传输，支持同目录临时文件提交、覆盖回滚、失败清理与两端 SHA-256 校验，绝不把文件字节塞进模型上下文。' },
        { h: '使用方式', p: '一条命令 cargo install --git https://github.com/LCYLYM/ssh-connector-mcp ssh-connector --locked 即可安装。启动后在 http://127.0.0.1:7600/ 管理主机与审计日志，将 http://127.0.0.1:7600/mcp 接入 Codex / Claude Code / OpenClaw。查看明文凭据必须重新输入主密码，且只限人类侧 Web UI 调用。' }
      ],
      shots: [
        'assets/projects/gh-ssh-dashboard.webp',
        'assets/projects/gh-ssh-addhost.webp',
        'assets/projects/gh-ssh-terminal.webp',
        'img/ssh1.webp'
      ],
      shotAlts: [
        'SSH Connector MCP 主机列表与连接池管理面板',
        '添加主机对话框（支持密码、私钥与跳板链）',
        '持久交互式 PTY 终端工作流截图',
        'SSH Connector MCP 早期界面总览'
      ]
    },
    {
      id: 'attach', g: 'sys', kind: 'opensource',
      n: 'dsh-attachments', cn: 'Better Attach (dsh-attachments)',
      r: 'dsh-attachments', l: 'JavaScript', y: '2026.09', stars: 2, badge: '开源仓库 · MIT',
      d: 'DeepSeek Harness 的多媒体输入与拖放附件插件（npm 包名 dsh-multimedia-webui-input，当前预发布 0.3.0-rc.6）。核心心智就一句话：同一个文件夹，落点决定用途。',
      m: '拖到对话区成为当前对话的文件或文件夹附件（保留目录层级、添加前可检查筛选和预览）；拖到侧边栏直接把原目录注册为工作区（macOS 附带原生拖拽桥接自动取绝对路径）。',
      sections: [
        { h: '两个落点，两种用途', p: '对话附件可在设置里切换「复制副本（默认，发送时存快照）」或「引用路径（读取当前内容）」；独立图片走 DSH 原生视觉附件。侧栏拖拽则始终注册主机原目录（一次拖一个文件夹，多文件夹会提示分开拖入）。macOS 原生桥接随插件启停，仅在页面侧栏收到真实拖拽时取路径，切换标签页或取消拖拽立即撤销请求。' },
        { h: '检查预览与传输恢复', p: '文件夹显示为单张卡片，添加前可做目录筛选、文本与代码预览（前 128 KiB）和栅格图片预览（上限 20 MiB）；HTML/SVG 安全按文本显示，PDF/Office/音视频/压缩包提供下载。支持上传进度、暂停、文件级重试（已完成文件复用，失败保留草稿），也能从历史记录一键再次附加。' },
        { h: '使用边界与外观', p: '仅支持同机回环访问，默认排除常见依赖、缓存与敏感文件名。外观提供原生无图、蓝色渐变与角色图片三种风格，适配宿主颜色、窄屏、键盘操作与减少动态效果设置。Windows 自动路径桥接仍待完成。' }
      ],
      shots: [
        'assets/projects/gh-attach-review.webp',
        'assets/projects/gh-attach-workspace.webp',
        'assets/projects/gh-attach-walk.webp',
        'assets/projects/gh-attach-settings.webp'
      ],
      shotAlts: [
        '拖入文件夹后的「检查导入内容」预览与筛选窗口',
        '文件夹拖入侧边栏直接以原目录添加为工作区',
        'Better Attach 真实 DSH 录屏演示关键帧',
        '深色模式下的附件设置面板'
      ]
    },
    {
      id: 'lite', g: 'sys', kind: 'opensource',
      n: 'dsh-lite-kernel', cn: 'DSH Lite Kernel',
      r: 'dsh-lite-kernel', l: 'Go', y: '2026.11', stars: 0, badge: '开源 · 测试版',
      d: '参考 DeepSeek Harness 公开仓库用 Go 重写的精简版 Agent 内核（测试版）。目标是用几 MB 常驻内存撑起大量空闲会话与高并发回合，并在架构层修掉社区确认的内核级缺陷。',
      m: '注意：该仓库 GitHub 页面本身无配图，右侧以可交互纸感线稿示意。',
      sections: [
        { h: '实测数据与内存边界', p: '静态 Go 二进制、无 VM 运行时、每条事件日志索引约 8 字节。本机基准测试（go test ./bench -bench=.）：单会话堆内存约 0.18 KiB（1 万会话约 1.8 MiB），1,000 并发回合约 1 秒，5 万事件长会话靠尾部扫描在 byte 上限内组装上下文（约 9 ms / 4 MiB），不随历史无限膨胀。' },
        { h: '架构层修掉的常见坑', p: '支持带 after_seq 的可断点续传 SSE 事件流与写入超时踢除死连接；对 429 与瞬时网络/5xx 分类重试，预算耗尽明确进入 waiting 状态可恢复；内置 n-gram 重复与零工具连续步数熔断，防止死循环假完成；无删除工具且所有文件操作严格限定在工作区（解析真实路径防软链逃逸）；shell 工具跑在 user/mount/net 隔离命名空间（默认断网、擦除凭据环境变量）；单条工具输出截断在 64 KiB，并支持 token 预算熔断与优雅停机。' },
        { h: '模块与运行方式', p: '按 kernel / llm / session / agent / mcp / server / tools / bench 分包，编译出单一二进制 dshk，内置无 API Key 可跑的 EchoProvider 调试模式，支持挂载多个 stdio MCP server 并为所有 HTTP 端点提供 CLI 子命令。' }
      ]
    },
    {
      id: 'board', g: 'sys', kind: 'opensource',
      n: 'workshop-board', cn: '工坊 · 小团队项目看板',
      r: 'workshop-board', l: 'Python', y: '2026.12', stars: 0, badge: '开源仓库 · MIT',
      d: '一个链接回答三件事：今天有什么要我处理、各项目走到哪了、之前定过什么。数据由脚本增量采集、由后台 AI 定时维护（Claude Code / Hermes / DeepSeek 等），人只管看和干活。',
      m: 'Python 3.9+ 标准库零依赖 + 零构建静态前端，数据全是 JSON 文件（备份等于打包 var/）。自带一分钟交互式虚构数据「演示」模式。',
      sections: [
        { h: '为什么做得很薄', p: '人少项目多的时候，需求靠口头、进度靠问、经验散在群里，最怕搭一套重系统没人维护。讨论后的取舍很明确：不用数据库、消息队列和前端框架，不搞多 Agent 互相调度，也不用每次都让 AI 全量扫仓库。crontab 每 30 分钟用纯脚本带 ETag 增量采集 GitHub/Gitea，queue --quiet 确认有新 PR 或收件箱新材料时才唤醒一次 AI 写摘要、拆待办、更新「现在 / 下一步 / 卡点」，没活一个 token 都不花。' },
        { h: '核心页面与 AI 接入', p: '涵盖总览（按身份算好「要我处理」与未来两周截止）、项目全景里程碑、任务看板、只读 PR 列表、提交与分支领先落后、知识库（纪要/教程/规范/往届项目经历）以及材料上传收件箱。成员可将自己的 Claude Code / Codex 连进 /mcp 令牌领活汇报；管理员可通过网页 AI 助手建项目整理材料，所有 AI 工具能建能改、严格不能删除。' },
        { h: '现状与安全边界', p: '每人一把 32 位密钥登录（重置即失效），写请求校验自定义头与 Origin，平台令牌仅留 var/secrets.env 且子进程自动剥离敏感环境变量。本机已自动化验证采集、页面、MCP 与收件箱流程；网页 AI 助手的三种接法目前仅在本地模拟接口上验证过请求格式。' }
      ],
      shots: [
        'assets/projects/gh-board-overview.webp',
        'assets/projects/gh-board-tour.webp',
        'assets/projects/gh-board-upload.webp',
        'assets/projects/gh-board-ai.webp',
        'assets/projects/gh-board-login.webp'
      ],
      shotAlts: [
        '工坊看板总览：按身份聚合并突出「要我处理」与未来两周截止',
        '项目全景里程碑：直观呈现现在、下一步与卡点',
        '材料上传到收件箱，由 AI 自动归类整理成纪要与任务',
        '管理员网页 AI 助手（每处改动列卡片，严禁删除）',
        '工坊登录入口页（内置虚构数据演示模式）'
      ]
    },

    // ---------- 好玩 · 工具（11 项开源仓库，QuotaBar 置顶重点展示） ----------
    {
      id: 'quota', g: 'fun', kind: 'tool', featured: true,
      n: 'QuotaBar', cn: 'QuotaBar · 菜单栏与 Touch Bar 额度',
      r: 'QuotaBar', l: 'Swift', y: '2026.12', stars: 0, badge: '重点开源 · MIT',
      d: '原生 Swift + AppKit 实验：让真实的 AI 使用额度、当日用量和实时路由状态安静地待在 macOS 菜单栏与物理 Touch Bar 上，工作时抬头或低头一眼可见，不用反复切网页看计费后台。',
      m: '坚持无假数据产品路径：刷新失败时保留上一份真实快照并原样显示错误。凭据只留在本地配置或环境文件（支持集中式 token 与路径脱敏、2 MB 日志轮转），绝无遥测后端。',
      sections: [
        { h: '三页 Touch Bar 与六种呈现形式', p: '左侧页签在「额度 / 今日 / 路由」三页间点击或左右滑动切换。额度页支持原版、细条、圆环、胶囊、看板、极简 6 种风格与自动/1–5 多通道；今日页同步 Magpie 当天输入/输出/缓存读写/请求数与费用，按住柱状图可逐小时拖看；路由页在 514×30 pt 内同时放双路线、跟随/固定、缓存命中率与上下文构成块，并附 60Hz 流畅可选本地宠物叠加层（避让/覆盖可切）。' },
        { h: '统一多 Provider 适配层', p: 'UI 不直接猜原始响应语义，所有数据源经 adapter 归一化：默认自动接入本地 Magpie（cached quotas / usage / concurrency / trace），并支持 Codex 本地 app-server stdio JSON-RPC、Sub2API、New API（区分有限 key 与明确无限 key）、OpenAI/Claude 兼容计费接口，以及可选 BetterTouchTool 无密钥 latest.json 快照桥接。' },
        { h: '隔离演示与坦诚边界', p: '菜单面板提供多渠道、额度告急、今日用量、并发路由、请求失败 5 组完全隔离的演示场景，绝不污染真实统计，重启自动回实时数据。常驻 system-modal Touch Bar 使用了 AppKit 私有 selector，README 已明确说明边界：选择器不可用时会报错而非静默假装正常。' }
      ],
      shots: [
        'assets/projects/quotabar-route.webp',
        'assets/projects/gh-quota-scenes.webp',
        'assets/projects/gh-quota-preview.webp',
        'assets/projects/gh-quota-feedback.gif',
        'img/quota.webp'
      ],
      shotAlts: [
        'QuotaBar Touch Bar 路由、缓存命中率与上下文占用演示',
        'QuotaBar v0.5.0 六种额度样式与多场景演示渲染图',
        '菜单栏控制面板与 Touch Bar 实时同源预览',
        '上下文方块等待与到达反馈动图',
        'QuotaBar 早期实拍效果'
      ]
    },
    {
      id: 'cat', g: 'fun', kind: 'tool',
      n: 'CatCursor', cn: 'CatCursor · 鼠标变成一只猫',
      r: 'CatCursor', l: 'Objective-C', y: '2026.12', stars: 1, badge: '开源 · macOS',
      d: '把 happycatdogt《普通的鼠标指针 V1.7》带到 macOS，补齐双斜向动态调整指针与修正精确点击热点，全量收录 17 种角色、1,128 帧原始画面。',
      m: '提供「完整全帧（30 fps 默认）」与「稳定原生（系统硬件指针 29 槽位）」双引擎，附 20 秒试用自动还原、原子备份与 ⌃⌥⌘R 全局恢复。',
      sections: [
        { h: '双引擎怎么选', p: '完整全帧模式用最高窗口层级以 30 fps 播放全部 1,128 帧，支持「固定单只猫」桌面常驻，并带任务栏/切应用防掉线与截图自动让位；稳定原生模式直接注册到 macOS 原生光标系统（受接口 24 帧上限约束，内置运动感知清晰 24 帧采样），零悬浮窗，适合远程控制（UU 远程/ToDesk/屏幕共享）与特殊截图场景。' },
        { h: '安全事务与已验证范围', p: '启用后 20 秒内确认手感再保留；关闭面板留在菜单栏，随时可暂停让位或用 ⌃⌥⌘R 还原系统原指针并彻底退出。发行包使用本地 ad-hoc 签名提供 Apple Silicon / Intel / Universal 三种 DMG。Apple Silicon 已实机验证原生与皮肤路径及回读恢复，Intel 与旧系统仍待对应设备验证。' }
      ],
      shots: [
        'assets/projects/gh-cat-cover.webp',
        'assets/projects/gh-cat-gallery.webp',
        'img/cat2.webp',
        'img/cat1.webp'
      ],
      shotAlts: [
        'CatCursor 封面：把那只猫带到 Mac 屏幕上',
        'V1.7 全量 17 种猫猫指针角色与动画帧数一览',
        'CatCursor 运行效果与设置面板',
        'CatCursor 细节展示'
      ]
    },
    {
      id: 'fold', g: 'fun', kind: 'tool',
      n: 'fold-flow', cn: 'Fold Flow · 会起雾的折叠屏',
      r: 'fold-flow', l: 'Java / GLSL', y: '2026.09', stars: 0, badge: '开源 · MIT',
      d: '一个跟着真实铰链角度变化的 Android 全屏小玩具：打开一点桌面开始倾斜，再打开一点雾气从右边漫过画面，合上又清晰起来。就是好玩。',
      m: '提供 Glass（整屏雾面）、Classic（页面雾化）与 Projection（玻璃内投影）三个可并排安装的预览版 APK，无网络权限，图片只存本机应用目录。',
      sections: [
        { h: '三种视觉风格', p: 'Glass 让桌面、黑边与背景一起蒙上连贯雾面；Classic 只在透视平面内部混合模糊，保留清楚黑色背景与立体边界；Projection 参考屏幕内部投影结构，在固定外屏表面下让内容在玻璃下偏转，展开后回归清晰。长按屏幕可换自己的桌面截图、显示角度或切轻柔模式。' },
        { h: '实现原理与验证边界', p: '用 Java + OpenGL ES 3.0 跟随真实铰链角度做有界短时预测、整页 3D 透视、多级预滤波与连续模糊半径。外屏锁定由电脑端 ADB 脚本完成（普通 APK 无系统选屏权限，退出时自动恢复）。早期渲染核心已在华为 Mate X2（TET-AN00，外屏 1160×2700，90Hz）实测；Projection 版本已完成共用 GLSL WebGL2 渲染检查与 APK 签名，尚未安装到真机验收。' }
      ],
      shots: [
        'assets/projects/gh-fold-cover.svg',
        'assets/projects/gh-fold-projection.webp',
        'img/fold.webp'
      ],
      shotAlts: [
        'Fold Flow 原创概念示意',
        'Projection 玻璃内投影 WebGL2 共用 GLSL 渲染预览（0° / 40° / 90°）',
        'Fold Flow 早期实机试玩效果'
      ]
    },
    {
      id: 'song', g: 'fun', kind: 'tool',
      n: 'guess-song', cn: 'Guess Song · 和朋友猜歌',
      r: 'guess-song', l: 'TypeScript', y: '2026.07', stars: 1, badge: '开源 · MIT',
      d: '把歌单藏进盲盒，让朋友用耳朵认人。运行在 Cloudflare Workers + SQLite Durable Objects 上的实时多人猜歌游戏：匿名投歌、同步试听、投票猜主人，揭晓后直接生成 1080×1350 PNG 战报。',
      m: '核心问题不是画界面，而是「当每个人看到的真相不同，实时状态该由谁裁剪」。',
      sections: [
        { h: '两种模式与服务端保密', p: '支持「房主当 MC（看顺序不参猜）」与「房主也玩（连房主也看不到未揭晓提交者）」。所有状态严格由 RoomDO 在服务端按当前 viewer 裁剪下发，绝不把答案先发给浏览器再靠 CSS 隐藏；服务端广播时间戳实现软同步播放，断线重连可自动回到当前播放进度。' },
        { h: '架构与来源边界', p: '单个 Worker 同时承载 React/Vite 静态资源、HTTP/WebSocket 与 RoomDO/AdminDO 两个持久化对象。内置 B站、网易云、Spotify 可选解析路径，同时诚实标明：公开接口和地区策略可能变动，默认部署不保证所有来源都能返回可播放音频（不可播放时仍可显示元信息），密钥一律走 Wrangler secret。' }
      ],
      shots: [
        'assets/projects/gh-song-home.webp',
        'assets/projects/gh-song-room.webp',
        'assets/projects/gh-song-share.webp'
      ],
      shotAlts: [
        'Guess Song 首页：建房或输入房间号加入',
        '真实本地房间匿名投歌与同步播放界面',
        '结束时根据真实游戏状态生成的 1080×1350 PNG 活动战报'
      ]
    }
  ];

  window.STAGE2_PART2 = PART2;
})();

(function () {
  var S = window.SITE;
  var PART3 = [
    {
      id: 'md', g: 'fun', kind: 'tool',
      n: 'mac-markdown-pad', cn: 'Mac Markdown Pad',
      r: 'mac-markdown-pad', l: 'Swift', y: '2026.03', stars: 1, badge: '开源 · MIT',
      d: '原生 AppKit 的 macOS Markdown 编辑器（非 Electron 套壳），左源码高亮、右实时预览，按 Markdown 源码行号建立锚点做结构化联动滚动，而不是简单按高度比例硬拉。',
      m: '纯本地优先，不需要账号、不内置统计、不上传文档，MIT 协议开源（v1.0.0 DMG 可直接下载）。',
      sections: [
        { h: '为什么值得装', p: '普通双栏编辑器滚到含大图片或长代码块的文章时经常左右脱节。这里在预览区按源码行号建立锚点，左边写到哪一行，右边就对齐到对应段落。' },
        { h: '功能细节与技术栈', p: '基于 macOS 14+ / Swift 6.2 原生开发，支持标题/列表/引用/强调/链接/行内代码与围栏代码块高亮、行号、当前行高亮、撤销重做、查找栏、文件统计；预览支持「标准渲染 / 主题渲染」双风格切换；中英双语界面、拖放打开与系统级 Open With 集成。' }
      ],
      shots: [
        'assets/projects/gh-md-poster.webp',
        'assets/projects/gh-md-themed.webp',
        'assets/projects/gh-md-std.webp',
        'assets/projects/gh-md-dnd.webp'
      ],
      shotAlts: [
        'Mac Markdown Pad 介绍海报',
        '主题渲染预览与源码分栏',
        '标准渲染预览模式',
        '拖放文件打开与系统 Open With 演示'
      ]
    },
    {
      id: 'power', g: 'fun', kind: 'tool',
      n: 'MacoPowerMonitor', cn: 'Maco Power Monitor · 真实功耗监测',
      r: 'MacoPowerMonitor', l: 'Swift', y: '2026.12', stars: 4, badge: '开源 · MIT',
      d: '面向 Apple Silicon 的原生 macOS 状态栏电源监控工具（SwiftUI + AppKit + IOKit，v0.4.0），点一下菜单栏电池即可看真实功率、电量、充放电电流与续航分析，不造模拟数据。',
      m: '把「适配器额定功率」「系统实际输入」「电池输出 / 回充」严格拆开显示；拿不到或需要管理员权限的指标坦白标注，绝不编造精度。',
      sections: [
        { h: '真实数据源与排查续航', p: '全部数据来自 IOPowerSources、AppleSmartBattery、IOPSCopyExternalPowerAdapterDetails、proc_pid_rusage、system_profiler 与 top；按需授权后才调用 powermetrics 采样 CPU/GPU/ANE 分项功耗。续航分析页支持按 1 小时 / 24 小时 / 10 天回看电池掉电时段与同时活跃的应用活动，并可导出 CSV。' },
        { h: '轻量常驻与隐私边界', p: '常驻时约每 5 分钟通过 IOKit 采样一次，睡眠时停采且不申请防休眠断言；新记录不保存路径、命令行参数与设备序列号，无遥测上传与第三方分析 SDK。' }
      ],
      shots: [
        'assets/projects/gh-power-overview.webp',
        'assets/projects/gh-power-analysis.webp',
        'assets/projects/gh-power-charts.webp',
        'img/power1.webp'
      ],
      shotAlts: [
        'Maco Power Monitor 紧凑液态玻璃总览面板',
        '续航分析：按时段查看掉电与应用活跃情况',
        '功耗 / 电量 / 电流多选叠加曲线图',
        'Maco Power Monitor 菜单栏实时读数'
      ]
    },
    {
      id: 'fire', g: 'fun', kind: 'tool',
      n: 'pass-the-fire', cn: '传火 pass-the-fire',
      r: 'pass-the-fire', l: 'JavaScript', y: '2026.11', stars: 0, badge: '开源 · MIT',
      d: '分享一个作品或想法，别人可以接着完善，也能拿去改成自己的。每接一棒，星图上亮一颗，并留一封三段交接信：我走到这里了 / 这个坑别踩 / 剩下的，交给你。聚是一团火，散作满天星。',
      m: '不只是代码——网页、文章、PPT、表格、视频、设计稿都能传，也能跨媒介接力。配套 AI 技能只用 Python 标准库（13 个文件不到 200 KB）。',
      sections: [
        { h: '三种星图画法与出片', p: '同一条传承链支持切换三种画法：「灯阵」（默认，夜里一片灯，一棒一盏）、「工业」（平面工艺流程图）与「手稿」（暖白纸上一圈一代传承图），并支持 3:4 竖图和 9:16 竖屏录卡点视频，一键生成封面与口令。' },
        { h: '双平台登记与不断链存档', p: '同时在 GitCode（国内推荐）与 GitHub 同步登记处和火种 Issue；每日脚本将所有登记抄进 registry/ 并附带哈希链，编号永不变。原 Issue 关了，任何人也能开一个「接着记」的新 Issue 往下长。' }
      ],
      links: [
        { t: '打开星图', u: 'https://github.syal.site/' },
        { t: 'GitCode 镜像（国内快）', u: 'https://gitcode.com/2401_88785264/pass-the-fire' }
      ],
      shots: [
        'assets/projects/gh-fire-cover.webp',
        'assets/projects/gh-fire-lamp.webp',
        'assets/projects/gh-fire-industrial.webp',
        'assets/projects/gh-fire-draft.webp',
        'assets/projects/gh-fire-draft916.webp'
      ],
      shotAlts: [
        '传火封面：灯阵、工业、手稿三种画法一览',
        '灯阵视图：夜里的一片灯，一棒一盏',
        '工业视图：平面工艺流程图，一棒一个工位',
        '手稿视图：暖白纸上的传承图，红章标记回应需求的一棒',
        '竖屏 9:16 结尾画面：下一棒，你来吗？'
      ]
    },
    {
      id: 'ziranji', g: 'fun', kind: 'tool',
      n: 'ziranji', cn: '自然急 Peeclock',
      r: 'ziranji', l: 'HTML / Node.js', y: '2026.11', stars: 0, badge: '开源 · 手机网页',
      d: '白天记吃喝拉撒，睡前倒一杯水，第二天早上看身体和闹钟谁先到。三秒极简健康记录 + 随个人夜晚数据进化的双参数模型 + 早晨「身体 vs 闹钟」对决卡。',
      m: '零依赖 Node.js 后端 + 单文件 Canvas 液态杯前端（倾斜手机水会跟着晃），内置不写库的自动演示模式。',
      sections: [
        { h: '几个刻意的产品设计', p: '主界面只有「喝一杯」「去了一趟」「其他」三个动作，任何一笔记录控制在 3 秒内。睡前上下拖杯子决定水量，预测由个人模型（首段睡眠时长 ≈ a − b × 睡前饮水ml）从文献先验出发随每晚反馈重拟合，大模型只在 ±20 分钟内做微调。早上只问一句「谁叫醒了你」，生成可发给朋友的对决分享卡。' },
        { h: '安全边界与科学依据', p: '仓库梳理了 8 篇相关研究并坦诚说明它们只支持方向和机制、不保证对每个人都准。睡前两小时饮水硬上限 800 ml，始终反复提醒保留备用系统闹钟；常起夜、孕期及特定慢病/服药人群默认关闭夜间挑战。不做医学判断，AI 连不上时如实报错绝不编造结果。' }
      ],
      links: [{ t: '在线体验', u: 'https://cx.syal.site' }],
      shots: [
        'assets/projects/gh-ziranji-hero.webp',
        'assets/projects/gh-ziranji-home.webp',
        'assets/projects/gh-ziranji-tonight.webp',
        'assets/projects/gh-ziranji-review.webp',
        'assets/projects/gh-ziranji-share.webp'
      ],
      shotAlts: [
        '自然急 Peeclock 首页与自动演示入口',
        '今天视图：倾斜手机杯子里的水会跟着晃',
        '今晚视图：拖动杯子看预计被身体叫醒的区间',
        '回顾视图：误差曲线、21 夜校准与排行榜',
        '早晨「身体 vs 闹钟」对决分享卡'
      ]
    },
    {
      id: 'lqreader', g: 'fun', kind: 'tool',
      n: 'lqreadervideosync', cn: 'Reader Sync · 剧集联动播放器',
      r: 'lqreadervideosync', l: 'TypeScript', y: '2026.05', stars: 6, badge: '开源 · Chrome 扩展',
      d: '面向英语剧集精读的 Chrome Manifest V3 扩展：把本地剧集视频、外挂字幕（.ass/.ssa/.srt/.vtt）和已登录的 aim-read.top 阅读页双向联动起来。',
      m: '原生浏览器 video 播放不依赖桌面程序，内置 FFmpeg WASM 在本地做兼容检测与预处理，支持阅读页与播放器双向控制。采用 PolyForm Noncommercial 1.0.0 许可。',
      sections: [
        { h: '怎么用起来', p: '打开已登录的 aim-read 剧集阅读页，在扩展里拖入本地视频（mp4 / mkv / mov / webm / avi）和字幕，从「阅读页绑定」下拉框手动选择目标页面，扩展就会自动抓取真实全文、基于字幕做运行时对齐和平滑补段。首次进入自带 Spotlight 新手引导，也可随时重新打开。' },
        { h: '核心能力与隐私边界', p: '支持浅色 / 深色 / 跟随系统主题、播放倍速与快捷键联动（在阅读页控播放器、点击阅读页段落反向跳转视频）。遇到无法直接播放的 mkv 或音频编码组合，可在扩展内走 FFmpeg WASM 预处理。视频和字幕全程仅在本地浏览器处理，公开仓库已去除测试档案与登录态。' }
      ],
      shots: [
        'assets/projects/lqreader-light.webp',
        'assets/projects/lqreader-dark.webp',
        'assets/projects/lqreader-wizard.webp',
        'assets/projects/lqreader-controls.webp'
      ],
      shotAlts: [
        'Reader Sync 浅色主题主界面（视频/字幕拖入、页面绑定与预处理）',
        'Reader Sync 深色主题主界面',
        '首次使用引导：字幕来源识别与自动匹配',
        '极简播放器控制条（倍速、还原与画中画）'
      ]
    },
    {
      id: 'aitabs', g: 'fun', kind: 'tool',
      n: 'ai-tabs-organizer', cn: 'AI 标签页自动分类',
      r: 'ai-tabs-organizer', l: 'TypeScript', y: '2026.03', stars: 0, badge: '开源 · Chrome 扩展',
      d: '中文 Chrome Manifest V3 扩展：标签页失去焦点且尚未打标时，自动归入你定义的分类，并通过 tabGroups 打上带颜色和折叠策略的可视化分组标签。',
      m: '分类目标完全由用户自己定，模型只能在给定分类里选择；证据不足时宁可不打标也不强行归类。',
      sections: [
        { h: '双 AI 通道与优先级', p: '支持自定义 OpenAI 兼容接口（baseUrl / apiKey / model）与 Chrome 内置 AI（基于 offscreen 文档运行 Prompt API / Gemini Nano 本地语义解析）。分类信号严格按「页面标题 > 域名 > 页面正文」排序，遇到 CSP/跨域导致正文提取失败时优雅退回标题与域名。' },
        { h: '实用细节与本地安全', p: '提供中英文/跟随浏览器界面、Provider 测试与模型预热、按分类配置分组颜色与默认折叠、分类结果历史面板。API Key 仅保存在扩展本地 chrome.storage.local，并通过 setAccessLevel(TRUSTED_CONTEXTS) 限制受信上下文访问；自动跳过 chrome:// 等非 http/https 页面。' }
      ],
      shots: [
        'assets/projects/gh-aitabs-1.webp',
        'assets/projects/gh-aitabs-2.webp',
        'assets/projects/gh-aitabs-3.webp',
        'assets/projects/gh-aitabs-4.webp'
      ],
      shotAlts: [
        'AI 标签页自动分类设置与诊断面板',
        '分组颜色规则与分类历史界面',
        'Chrome tabGroups 自动打标与分组效果',
        '扩展弹窗摘要与手动扫描控制'
      ]
    },
    {
      id: 'gesture', g: 'fun', kind: 'tool',
      n: 'zectrix-note4-ultrasonic-gesture-lab', cn: 'NOTE4 超声波手势实验',
      r: 'zectrix-note4-ultrasonic-gesture-lab', l: 'C++ / ESP-IDF', y: '2026.09', stars: 0, badge: '开源 · MIT',
      d: '面向 ZECTRIX NOTE4（ESP32-S3）的开源 ESP-IDF 非接触手势实验工程：用单扬声器发射低输出 21.5 kHz 连续导频，用单麦克风 48 kHz/16-bit 采样捕捉手部靠近、远离与短时挥手的侧带频移。',
      m: '专注做小而透明的一件事：一个手势固件、一套独立 UGL1 串口协议、一个可测试检测器；不含 NAS、Wi-Fi 或账号服务。',
      sections: [
        { h: '诚实的设计与响应上界', p: '定义 approach / retreat / wave / idle / invalid 五种状态，并明确写明单扬声器+单麦方案不承诺可靠区分「左挥」与「右挥」（wave 只代表时间上的频移符号翻转）。2048 点窗口为 42.7 ms，两个稳定方向窗口检测上界约 85 ms；而实测墨水屏黑白全刷约 1.3 秒，因此屏幕只作持久状态展示，快反馈走串口事件。' },
        { h: '安全保护与实测快照', p: '固件启动默认关闭音频、功放与屏电源；USB 断开、主机心跳超时、音频异常或过温会立即切断功放电源。基于 ESP-IDF 5.5.2 在真机上验证：25 项主机测试全部通过，192 秒探索性 WAV 无 PCM 断档与 DMA 丢帧，独立 FFT 核对确认存在稳定 21.5 kHz 导频及对应侧带；因未做带标签 10 轮准确率研究与电流分流测量，不虚报准确率或功耗数值。' }
      ],
      shots: [
        'assets/projects/gh-gesture-comic.svg'
      ],
      shotAlts: [
        '靠近、远离与短时挥手检测原理图示（来自仓库 docs/gesture-comic.svg）'
      ]
    }
  ];

  var ALL = window.STAGE1_PROJECTS.concat(window.STAGE2_PART2).concat(PART3);
  S.projects = ALL;

  window.SHOTS = {};
  ALL.forEach(function (p) {
    if (p.shots && p.shots.length) window.SHOTS[p.id] = p.shots;
  });

  window.LINKS = S.links; // 「关于我」里那排按钮，在 assets/content.js 里改

  // 在线工具桌：摆在「好玩 · 工具」最上面，搜索和中转页也认这一份
  window.DESK = {
    t: '工具桌', full: '在线工具桌', host: 'tool.syal.site', u: 'https://tool.syal.site/', c: '#B84B2A', d: '小工具，随手用。算算收入，读读文档。约好时间，再和朋友围一桌。',
    tools: [
      { id: 'xd', t: '薪动', k: '收入计算', host: 'xd.syal.site', u: 'https://xd.syal.site/', c: '#B9822A', d: '把工作时间换算成收入。看今天赚了多少，也算算加班的时薪。' },
      { id: 'md', t: '墨阅', k: 'Markdown 阅读', host: 'md.syal.site', u: 'https://md.syal.site/', c: '#8E5A33', d: '打开本地文档，专心读内容。目录、公式和 Mermaid 图表，一起看。' },
      { id: 'ju', t: '聚时', k: '聚会约时间', host: 'ju.syal.site', u: 'https://ju.syal.site/', c: '#C4633A', d: '选几个日子，发给朋友投票。看看哪天都有空，再把相聚定下来。' },
      { id: 'zy', t: '围桌', k: '朋友局游戏站', host: 'zy.syal.site', u: 'https://zy.syal.site/', c: '#A03A22', d: '约上朋友，挑一款游戏。发个房间号，点开就能一起玩。' }
    ]
  };
})();
