[![日语纸雕之旅 · Nihongo Paper Journey，两位旅人和柴犬踏上春日旅途](docs/images/journey.jpg)](https://nihongo.my12121.online/)

<p align="center">
  <strong><a href="https://nihongo.my12121.online/">开始游戏</a></strong>　·　<a href="https://my12121.itch.io/nihongo-papercraft">itch.io 试玩</a>　·　<a href="README.en.md">English</a><br>
  <a href="https://nihongo.my12121.online/home/assets/travel.mp4">30 秒宣传片</a>　·　<a href="https://nihongo.my12121.online/home/">游戏官网</a>
</p>

# 日语纸雕之旅

带着柴犬逛日本，在纸雕街巷里练习日语。这款免费网页 RPG 适合学过五十音、想用日语试着问路和点单的中文玩家。

**第一站，东京。** 在车站广场找人问路。如果你听到「出口は右ですよ。」，试着先找出口，再打开中文看自己有没有听懂。没听清时可以重听，汉字上方也有平假名提示。

| 在街头听一句 | 在手账里复习 |
| :--- | :--- |
| [![京都茶屋的日语对话，汉字上方有平假名](docs/images/dialog.webp)](docs/images/dialog.webp) | [![词卡显示「お茶」的读音、中文和例句](docs/images/study.webp)](docs/images/study.webp) |
| 「お茶は好きですか。」点「重听」，跟着读一遍。 | 用「上一个」「下一个」反复翻卡，藏起中文，读一遍原句。 |

## 下一站由你选

打开旅行地图就能出发，未完成的任务可以回来再做。东京、京都、大阪、奈良、广岛、福冈、札幌和冲绳共 **16 张地图**，每张都有独立配乐。

| 奈良 · 公园里的鹿 | 札幌 · 雪中的大通公园 |
| :--- | :--- |
| [![奈良公园的鹿、石灯笼和路边行人](docs/images/nara.jpg)](docs/images/nara.jpg) | [![札幌大通公园的雪人、钟楼和积雪的树](docs/images/sapporo.jpg)](docs/images/sapporo.jpg) |

手机横屏，用左侧摇杆移动，靠近人物、摊位或路牌后点「互动」。电脑用方向键或 WASD 移动，按空格或 Enter 互动。itch.io 版还可用 M 打开地图、N 打开笔记。

## 选择版本

| 入口 | 进度保存在哪里 | 日语语音 |
| --- | --- | --- |
| [官网游戏](https://nihongo.my12121.online/) | 游客保存在浏览器，注册后可同步云存档 | 预生成配音 |
| [itch.io](https://my12121.itch.io/nihongo-papercraft) | 当前浏览器，可在设置里导出 JSON 备份 | 预生成配音 |
| [开源版下载](https://github.com/my12121-beep/nihongo-papercraft/releases) | 默认保存在本机，可自行部署同步服务 | 设备自带的日语语音 |

各版本不会自动共享进度。使用 itch.io 时，换设备或清理浏览器数据前请先导出存档。

## 本地运行

使用 Node.js 24 和 npm。

```sh
git clone https://github.com/my12121-beep/nihongo-papercraft.git
cd nihongo-papercraft
npm ci
npm run dev
```

打开 [本地游戏](http://127.0.0.1:4173/)。[开发指南](docs/DEVELOPMENT.md) 包含静态部署、云存档配置、目录说明和测试命令。

## 一起校对日语

部分教材和读音仍待校对。如果发现不自然的表达或错误的注音，请在 [Issues](https://github.com/my12121-beep/nihongo-papercraft/issues) 中写明版本、地图、说话人、日语原句和建议改法。遇到语音问题时，请一并说明设备和浏览器。

## 许可

- 本项目代码采用 [MIT](LICENSE)。
- 原创教学内容、美术及音乐采用 [CC BY 4.0](CONTENT-LICENSE.md)，署名 my12121-beep。
- 第三方 [Papercraft](https://github.com/xikhar/papercraft/tree/0419b9c66057f4aa0a2a6e32846393755433b123/skills/papercraft) 和 [Three.js](https://threejs.org/) 分别保留 [Papercraft 许可](papercraft-lab/vendor/LICENSE-papercraft) 和 [Three.js 许可](papercraft-lab/vendor/LICENSE-three)。构建产物附有 NOTICE.txt。
