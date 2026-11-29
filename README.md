# My Village

Головоломка «три в ряд» + строительство собственного посёлка. Работает как Telegram Mini App и в обычном браузере.

- `index.html` — готовая игра (публикуется через GitHub Pages).
- `src/` — исходники: `engine.js` (движок и генератор 1000 уровней), `app.js` (посёлок, экраны), `ui.html` (разметка и стили), `build.py` (сборка).

Сборка: `cd src && python3 build.py && cp dist/index.html ../index.html`
