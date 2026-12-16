# GameClaw

GameClaw 是面向 Windows 玩家的本地 AI 游戏管家项目。当前提供五个独立的 MCP 入口，Agent 和 Web 控制台仍在规划中。可查看 [市场调研与交互原型](docs/prototype/README.md)，下载后双击 docs/prototype/index.html 离线体验。参见 [产品需求文档（v0.1）](docs/PRD.md)。

各服务按需启动，互不转发请求。以下命令从本目录执行。

## Windows 下的 stdio 服务

使用 Node.js 22 或更高版本，无需 npm install。每个服务在 MCP 客户端里单独注册，command 填 node.exe 的完整路径，args 只填对应 .mjs 的绝对路径，包含空格的路径作为一个参数传入。

| 游戏 | 入口 | 外部依赖及安装目录变量 |
| --- | --- | --- |
| 原神 | [bettergi](tools/bettergi-mcp/bettergi-mcp.mjs) | BetterGI，BETTERGI_ROOT |
| 星穹铁道 | [m7a](tools/m7a-mcp/m7a-mcp.mjs) | 三月七小助手，DSH_GAME_DAILY_M7A_ROOT |
| 崩坏3 | [maa-bbb](tools/maa-bbb-mcp/maa-bbb-mcp.mjs) | Maa_bbb，MAA_BBB_ROOT |
| 绝区零 | [zzz-od](tools/zzz-od-mcp/zzz-od-mcp.mjs) | 一条龙，ZZZ_OD_ROOT，后端默认 http://127.0.0.1:23001 |

~~~powershell
# 每次选一行。启动后等待客户端通过标准输入发送 JSON-RPC。
node .\tools\bettergi-mcp\bettergi-mcp.mjs
node .\tools\m7a-mcp\m7a-mcp.mjs
node .\tools\maa-bbb-mcp\maa-bbb-mcp.mjs
node .\tools\zzz-od-mcp\zzz-od-mcp.mjs

# 仅测试四个服务的握手及工具列表，不执行游戏任务
node .\smoke.mjs
~~~

BetterGI 默认使用 tools/bettergi-control/scripts，可通过 BETTERGI_SKILL_DIR 覆盖。绝区零后端管理脚本位于 automation/zzz-server.ps1。保留目录结构。服务沿用上游的状态目录，可用 DSH_GAME_DAILY_STATE_DIR 指定独立目录。

## 鸣潮 Streamable HTTP

[启动脚本](tools/ok-ww-mcp/start.ps1) 调用外部 [ok-wuthering-waves](https://github.com/ok-oldking/ok-wuthering-waves) 环境中的 ok-script。默认与 GameClaw 同级，并使用鸣潮项目自己的 .venv。先按上游说明准备 Python 环境及依赖。可用 -Root 指定源码目录、-Python 指定解释器完整路径、-Port 指定端口。

~~~powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tools\ok-ww-mcp\start.ps1
~~~

若已在桌面端开启 MCP，直接连接该实例。默认地址为 http://127.0.0.1:8765/mcp，以鸣潮目录 logs/mcp/connections 下当前进程的 JSON 为准。客户端使用 Bearer Token。服务能执行本机 Python 代码，仅连接可信客户端，不要公开端口或提交连接文件。

## 来源

四个 stdio 服务、控制脚本和绝区零后端管理脚本来自 [dsh-game-daily](https://github.com/gychen-NJU/dsh-game-daily/tree/bb5fc3768daa79b6337cb2ab010dbf3a9397753a)，保留 [MIT 许可及版权声明](LICENSE)。本目录修改了 BetterGI 的脚本定位和含空格路径处理。鸣潮仅提供启动脚本，未包含上游应用或框架源码。

