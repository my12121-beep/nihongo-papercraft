# 日语纸雕之旅

![日语纸雕之旅春日封面](papercraft-lab/spring.webp)

一款面向中文使用者的日语学习 RPG。牵着柴犬走过纸雕街巷，在车站问路、到茶铺点单、和行人聊天。汉字上方有平假名，遇到的词可以在词汇表中逐个复习。

从东京出发，自由往返京都、大阪、奈良、广岛、福冈、札幌和冲绳。八个地区共有 16 张地图、16 首原创配乐。支持横屏触控、游客自动存档、手动存档和可自托管的多用户同步服务。部分日语教材仍待校对，欢迎提交带场景和原句的勘误。

## 本地试玩

安装 Node.js 24 和 npm，在终端执行以下命令。

```sh
git clone https://github.com/my12121-beep/nihongo-papercraft.git
cd nihongo-papercraft
npm ci
npm run dev
```

打开 [本地游戏](http://127.0.0.1:4173/)，点击封面进入。左侧摇杆移动，靠近人物或物品后按互动键。浏览器不支持全屏时可直接在窗口内玩。

- 修改源码后重新运行 `npm run dev`。已有构建可用 `npm start` 启动。
- 游客记录保存在当前浏览器。本地账号数据写入 `.local/accounts.sqlite`，请勿公开或提交。此副本不会连接原游戏的存档服务。
- 公开版使用设备的日语合成语音，不附带第三方配音包。若没有日语声音，可在系统中安装日语语音或使用字幕。依赖录音的听力题会切换为词义题。

## 构建与托管

`npm run build` 将静态站点写入 `dist/site/`，校验清单位于 `dist/SHA256SUMS`。也可从 [Releases](https://github.com/my12121-beep/nihongo-papercraft/releases) 下载预构建的 ZIP，在解压目录执行 `python3 -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/ 游客试玩。请通过 HTTP 服务打开，避免直接双击 HTML。

单独托管静态目录只支持本机存档。需要多用户同步时，在独立的 HTTPS 域名下托管站点，将同源的 `/paper8/api/` 原样反向代理到服务监听地址。使用 Node.js 24 启动服务，按实际环境设置下列变量。

```sh
mkdir -p .local
DB_FILE="$PWD/.local/accounts.sqlite" APP_ORIGIN=https://game.example.org PORT=43931 node cloud/server.mjs
```

APP_ORIGIN 填网站源地址，末尾不加斜线。数据库放在站点目录外，单独备份。公开运营前请自行评估访问控制、限流、隐私告知及备份恢复。请勿把开发预览服务直接暴露到公网。

## 开发与验证

| 目录 | 用途 |
| --- | --- |
| src | 游戏流程、中文与日语内容、注音、词汇和存档。编辑源数据后由构建脚本生成 runtime |
| papercraft-lab | 纸雕渲染、场景组件、角色和横屏适配 |
| public/audio | 各地图的背景音乐。生成脚本为 scripts/compose_map_music.py |
| cloud | 可选的 Node.js 与 SQLite 同步服务及本地集成测试 |
| tests | 游戏规则、教学数据、地图和存档测试 |

```sh
npm run build
npm test
npx playwright install chromium webkit
npm run test:browser
```

浏览器测试会启动本地服务并使用临时账号，截图写入被忽略的 papercraft-lab/review 目录。可通过 CHROME_PATH 指定本机 Chrome 可执行文件。浏览器模拟无法验证真机的键盘、语音音色和帧率。

## 许可

- 本项目代码采用 [MIT](LICENSE)。
- 原创教学内容、美术及音乐采用 [CC BY 4.0](CONTENT-LICENSE.md)，署名 my12121-beep。
- 第三方 [Papercraft](https://github.com/xikhar/papercraft/tree/0419b9c66057f4aa0a2a6e32846393755433b123/skills/papercraft) 和 [Three.js](https://threejs.org/) 分别保留 [Papercraft 许可](papercraft-lab/vendor/LICENSE-papercraft) 和 [Three.js 许可](papercraft-lab/vendor/LICENSE-three)。构建产物附有 NOTICE.txt。
