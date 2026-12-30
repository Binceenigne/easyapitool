---
name: mirra
description: 使用 Windows 本机 Mirra（DJYX_APITOOL）批量生图、编辑或续作，组合视觉风格、恢复像素网格、拆装 PBR 贴图，或通过指定的兼容接口执行图片工作区任务。用户提到 Mirra、调用其客户端或本机图片工具时使用。
---

# Mirra 本机图片工具

## 默认调用方式

用户要求用 Mirra 生图或编辑时，直接沿用客户端当前选中的密钥，省略 `--key` 和 `keyId`。无需列出账号，也不必请用户再次选密钥。需要核对模型权限时只查 `& $m current`。用户明确要求查看账号、比较权限或指定其他密钥时才用 `& $m keys` 和 `--key ID`。遇到失效、限额或权限错误时说明具体原因，保留当前选择。

## 连接和启动

在与用户相同的 Windows 账户中使用 PowerShell。客户端首次运行时会安装独立 CLI 和这份说明。后续命令沿用变量 `$m`。

```powershell
$m = "$HOME\.mirra\agent\mirra.exe"
& $m status
```

- 已连接就直接使用。客户端打开但接口未启用时，请用户在「设置 → 本机 AI 接口」点击「开启」。设置会保留。开启后，本机当前账户的程序可以用已保存的密钥提交计费任务。
- 客户端已退出时，运行 `& $m start`。无窗口服务会在 Windows 通知区域显示托盘图标，双击即可打开主界面。再次启动会复用已运行的服务。`& $m stop` 只关闭空闲的无窗口服务。用户打开窗口后，保留客户端运行。
- 找不到 CLI 或启动记录已失效时，请用户从 Windows 文件资源管理器打开一次新版 `API_TOOLS.exe`。仅使用用户目录中的 `.mirra` 入口，避免读取打包应用的旧缓存。`& $m skill` 优先读取运行中服务的说明，离线时读取随客户端安装的副本。无需自行安装 Python、Go 或其他运行时。
- 除 `skill`、`help` 外，标准输出为 UTF-8 JSON。Windows PowerShell 读取中文时，可先设 `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`。用 `ConvertFrom-Json` 解析返回值。错误写入标准错误，检查 `$LASTEXITCODE`。

## 安装到 Codex

仅在用户要安装或更新时执行。已有 `mirra` 时在原位置更新，避免出现两个同名条目。新安装使用 Codex 识别的个人技能目录，如 `$HOME\.agents\skills\mirra`。保留用户自定义的改动。

从 `$HOME\.mirra\agent` 只复制 `SKILL.md`、`agents/openai.yaml` 和 `assets/mirra.png` 三个文件，保持相对目录。不要复制整个运行目录，里面有本机连接凭据和任务记录。检查名称为 `mirra`，图标和入口存在后，告诉用户可在输入框键入 `$mirra`，从候选中选择「Mirra 图片工具」。如果未出现，可重新打开 Codex。安装和验证无需列出密钥或发起生图。

## 选择执行方式

先按用户意图决定是只借用风格、处理本地文件，还是调用图片接口。`styles`、`compose`、`plan`、`inspect`、`pixel` 和 ORM 拆装均不调用上游。`generate`、`pbr`、`polish`、续作、Agent 规划和联网搜索可能收费。仅在用户授权的渠道、数量和用途内发送素材。检查配置文件中的目标地址、参考图路径及任务数。不要打印或复制用户密钥和连接令牌。

### 只使用风格

```powershell
& $m styles
& $m styles pixel-art
& $m compose --prompt '旧港口的灯塔' --style pixel-art:style=flat,palette=lcd
```

`styles` 列出风格 ID、标签、是否适合编辑、是否用 Agent 及步骤。`styles ID` 返回完整配方。先读步骤，再按 `when` 和 `exclude` 选择有效分支，省略的步骤采用第一个可用选项。重复 `--style` 组合不同风格。`compose` 返回 `prompt`、`choices`、`needsAgent` 和 `instructions`。可交给另一套生成框架，不触发生图。对不兼容的 API，也可以只用这里的文本，再把对方的输出交给本地工具。

### 单任务、批量和结果

```powershell
& $m init .\samples
& $m plan --file .\samples
& $m run --file .\samples
```

`init` 创建本地双任务示例 `mirra.json`，不覆盖已有文件。`--file` 接收 UTF-8 JSON 文件、含 `mirra.json` 的目录或 `-` 标准输入。文件中相对路径以配置目录为准，命令行的 `--ref` 相对当前目录。也可用 `--json` 传入一个 JSON 对象。命令行给出的任务字段覆盖每一项的同名字段。

`status.activeKeyId` 对应主界面的当前密钥。没有绑定密钥时，仍可使用本地工具或显式指定外部接口。批量任务在提交时确定账号，运行中切换密钥不影响该批任务。

```powershell
& $m plan --prompt '海岸灯塔' --ratio 3:2 --resolution hd
& $m run --prompt '海岸灯塔' --ratio 3:2 --resolution hd --id coast-01
& $m run --prompt '改成深秋' --ref .\photo.png --id edit-01
```

批量文件 `batch.json` 的结构如下。`op` 省略时为 `generate`。传参考图会执行编辑。

```json
{
  "workspace": "coast",
  "requestId": "coast-batch-001",
  "parallel": 2,
  "defaults": {"quality":"medium","ratio":"16:9","resolution":"hd"},
  "tasks": [
    {"name":"day","prompt":"海湾灯塔，正午","count":2},
    {"name":"night","prompt":"保持构图，改成星空","refs":["harbor.png"]},
    {"name":"style","op":"compose","prompt":"海湾灯塔","styles":[{"id":"pixel-art","choices":{"style":"rpg","palette":"ega"}}]}
  ]
}
```

```powershell
& $m plan --file .\batch.json
$job = & $m submit --file .\batch.json | ConvertFrom-Json
& $m get $job.id
& $m wait $job.id --timeout 1800
& $m jobs --workspace coast
```

- `plan` 仅解析和校验，返回 `local`、`images`、`agentTasks` 及展开后的任务。可不提供凭据。张数是计划值，不包括重试或语言调用的费用。
- `submit` 立即返回任务 ID。`run` 等于提交再等待，默认等待 3600 秒。超时后用 `get` 或 `wait` 继续查询。`& $m cancel $job.id` 取消排队项并请求停止在途任务，已发往上游的请求仍可能计费。
- 每批 1–200 项，`parallel` 为 1–4，默认 2。单项 `count` 为 1–9。工作区、任务名及请求 ID 使用 1–72 个字母、数字、汉字、下划线或连字符。为每次有意生成指定唯一 `requestId` 或 `--id`。同一编号和同一请求返回已有记录，改动请求要换编号。连接中断后先查原编号，避免重复计费。
- 查看 `tasks[].status`、`step`、`event`、`error` 和 `result`。从 `result.outputs[].path` 获取绝对路径，按 `role` 识别成品。部分失败仍要检查成功项和已保存文件。生成结果进入 Mirra 图片集。续作用 `--session` 传 `result.session`，用 `--parent` 传 `result.setId`，再给新提示词。
- 终态为 `completed`、`failed`、`cancelled`、`interrupted`。只有 `completed` 表示整批成功。重启后未完成任务标为中断，不自动重发。按失败项新建批次，不重跑整批。

### 工作区和任务字段

`& $m config coast --file .\defaults.json` 以 `{"defaults":{"ratio":"3:2","quality":"high"}}` 这样的对象替换持久配置。`& $m config coast` 查询，`& $m workspaces` 列出工作区。工作区默认值、请求 `defaults`、单项参数按此顺序覆盖。可保存 `keyId`，不要写入密钥。`--workspace coast` 用于单任务或批量。工作区按名称分组保存任务记录和本地工具输出，无需切换桌面当前密钥。

| 任务参数 | 用法 |
| --- | --- |
| `op`、`name`、`prompt` | 操作、任务名、提示词。可用 `--op polish` 只润色，返回 `result.prompt` |
| `keyId`、`model` | 省略时使用当前密钥及其默认模型。`--key ID` 仅覆盖本次任务，`--model` 选择已开放的模型 |
| `refs`、`styles` | 参考图路径数组，最多 16 张，每张最多 50 MiB。风格数组接受 ID 或带 `choices` 的对象 |
| `ratio`、`resolution` | 默认 `ratio=auto`，交给模型决定宽高。需要指定长边时选择 9:16、2:3、3:4、1:1、4:3、3:2、16:9 或 21:9。sd（默认）、hd、uhd 的长边目标为 1536、2560、3840，受模型与档位上限影响。像素画另用此档位决定本地放大上限 |
| `size` | 可单独指定 `1536x1024` 等尺寸，勿同时设置比例或分辨率 |
| `quality`、`complexity` | 质量默认 medium，按模型选择 low、medium、high、xhigh、max。复杂度可省略或用 low、medium、high |
| `format`、`background`、`frames` | png、jpeg、webp、gif 或已开放的 svg。背景 auto、opaque、transparent。透明用 PNG 或 WebP。GIF 可选 4、9、12、16 帧 |
| `reasoning`、`search` | 默认 instant。需要 Agent 的风格默认 flash。其他档位 medium、high、extra、max。启用 `--search` 需使用思维模式。advanced 按客户端的高级设置运行 |
| `reasoningModel`、`effort` | 高级模式使用 `--reasoning-model` 传 sol、terra 或 luna，`--effort` 按模型选择允许的深度 |

### 外部模型

兼容接口使用独立的 `--base-url` 和 `--model`。远程接口使用 HTTPS，密钥由调用方放入环境变量，`--api-key-env` 只接收变量名，并且必须在同一命令显式给出目标地址。不要与已存的 `keyId` 混用。可只在本机回环地址使用免密 HTTP。

```powershell
& $m plan --base-url http://127.0.0.1:8188/v1 --model my-model --minimal --prompt '海岸'
& $m run --base-url https://example.com/v1 --api-key-env MY_IMAGE_KEY --model my-model --prompt '海岸'
```

将示例地址和模型替换为用户指定的值。常规模式发送 Mirra 的图片参数，要求兼容 `/images/generations` 和编辑用的 `/images/edits`，返回 Base64 图片。`--minimal` 仅发模型、提示词、可选尺寸和参考图，省略质量等扩展参数。规划和润色需支持 Responses，可用 `--agent-model` 指定语言模型。仅支持图片的服务可先用 `compose`，再以 instant 提交纯文本。

### 只使用本地图片工具

```powershell
& $m run --op inspect --ref .\source.png
& $m run --op pixel --ref .\source.png --palette ega --resolution sd
& $m run --op split-orm --ref .\orm.png
& $m run --op pack-orm --ref .\ao.png --ref .\rough.png --ref .\metal.png
```

- `pixel` 使用客户端网格恢复器。任务字段 `style` 可选 auto、close、flat、perspective、rpg，`palette` 可选 auto、lcd、ega、mono、true-color。读取 `matched` 和实际输出列表，存在时交付标准图及原生尺寸图。
- `pack-orm` 依次将等尺寸的遮蔽、粗糙度和金属度图写入 R、G、B。`split-orm` 反向拆分。
- 要从文字或参考图生成完整资产，改用计费操作 `--op pbr` 或风格 `pbr-material`。一套先生成参考图，再基于同一张图生成底色、法线、深度和一张 ORM。若 ORM 近灰度，任务报错并保留文件。

## 直接使用本机 HTTP

CLI 自动处理连接。自行编写调用器时，每次启动后从 `%USERPROFILE%\.mirra\agent\connection.json` 读取 `port` 和 `token`，只向 `http://127.0.0.1:<port>/v1` 直连，禁用代理和重定向。携带 `Authorization: Bearer <token>`。不要把连接文件或请求头加入日志。接口不接受网页跨域请求。POST 和 PUT 使用 UTF-8 JSON 对象，最大 2 MiB，空操作传 `{}`。参考图传本机绝对路径。

| 方法 | 路径 | 结果或输入 |
| --- | --- | --- |
| GET | `/status`、`/skill`、`/current`、`/keys` | 运行状态、`skill` 字段内的完整 Markdown、当前账号、账号列表（`active` 标识当前项） |
| GET | `/styles`、`/styles/{id}` | 风格列表、完整配方 |
| POST | `/compose` | `{"prompt":"主题","styles":["pixel-art"]}` |
| GET / PUT | `/workspaces/{name}` | 查询或替换 `defaults`，GET `/workspaces` 列表 |
| POST | `/plan`、`/jobs` | 单项对象或批量对象。提交返回 HTTP 202 |
| GET | `/jobs?workspace=名称`、`/jobs/{id}` | 最近 100 批摘要、完整进度与结果 |
| POST | `/jobs/{id}/cancel`、`/stop` | 取消、停止空闲无窗口服务 |

外部接口在请求顶层给 `provider` 对象，字段为 `baseUrl`、可选 `minimal` 和 `agentModel`。临时密钥单独放在 `X-Mirra-Provider-Key` 请求头。凭据不写进任务配置。
