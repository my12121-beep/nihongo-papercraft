[![Nihongo Paper Journey](docs/images/journey.jpg)](https://nihongo.my12121.online/)

[Play online](https://nihongo.my12121.online/) · [Play on itch.io](https://my12121.itch.io/nihongo-papercraft) · [30-second trailer](https://nihongo.my12121.online/home/assets/travel.mp4) · [简体中文](README.md)

# Nihongo Paper Journey

A free browser RPG for **Chinese speakers learning Japanese**. The menus and translations are in Simplified Chinese. Knowing hiragana and katakana will help you get started.

Take a Shiba Inu on a trip through 16 papercraft maps across eight regions of Japan. Ask for directions in Tokyo, order tea in Kyoto or head straight to Nara to see the deer. Each map has its own music. You can leave a quest unfinished and come back later.

| Listen to a conversation | Review words in context |
| --- | --- |
| ![Japanese dialogue with furigana](docs/images/dialog.webp) | ![A flashcard for お茶, tea](docs/images/study.webp) |

Replay a line, read the furigana above the kanji, then hide the translation and try again. Flip through the words in your notebook to revisit the sentences you heard.

**Controls** — Use the arrow keys or WASD to move, Space or Enter to interact. On itch.io, press M for the map and N for notes. On mobile, turn your phone sideways and use the joystick and interaction button.

## Saves and voices

The official site offers optional cloud saves. The itch.io edition saves in your browser. Export a JSON backup in Settings before changing devices. Progress does not sync across editions.

Both hosted editions include synthesized Japanese dialogue. The open-source build uses your device’s Japanese speech synthesis and excludes the third-party voice pack.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/my12121-beep/nihongo-papercraft.git
cd nihongo-papercraft
npm ci
npm run dev
```

Open [the local game](http://127.0.0.1:4173/). See [Releases](https://github.com/my12121-beep/nihongo-papercraft/releases) for prebuilt files and the [developer guide in Chinese](docs/DEVELOPMENT.md) for hosting, optional account sync and tests.

## Contributing and licenses

Japanese text and readings are still being reviewed. Please [report corrections](https://github.com/my12121-beep/nihongo-papercraft/issues) with the edition, location, speaker, original line and suggested wording.

Code is licensed under [MIT](LICENSE). Original lessons, artwork and music are available under [CC BY 4.0](CONTENT-LICENSE.md) with credit to my12121-beep. [Papercraft](papercraft-lab/vendor/LICENSE-papercraft) and [Three.js](papercraft-lab/vendor/LICENSE-three) retain their own licenses.
