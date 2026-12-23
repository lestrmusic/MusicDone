# Паспорт проекта: MusicDone

## Пути на Windows
- Папка проекта: `C:\Development\Extensions Project\MusicDone`
- Репозиторий GitHub: `https://github.com/lestrmusic/MusicDone` (ветка `main`)
- Файлы конфигурации ИИ: `AGENTS.md`, `.agents/skills/` (включая `prepare-review/scripts/make_review.ps1`)
- Рабочие отчёты (не в Git): `BRIEF.md`, `REVIEW.md`
- Файлы логов: не заданы

## Цель проекта
MusicDone — это расширение для Ableton Live (на базе `@ableton-extensions/sdk`, автор `LESTR`, версия `1.0.0`), которое генерирует и записывает MIDI-партии ударных в Live.
Исходный код написан на TypeScript, собирается через `esbuild` в `dist/extension.js` и упаковывается в `MusicDone.ablx` (в том числе автоматически через GitHub Actions).

## Главные папки
- `src/` — основной код расширения (`extension.ts`, `drumsEngine.ts`, `liveWriter.ts`, `musicCore.ts`, `storage.ts`, `types.ts`, `ui.ts`)
- `src/modules/` — функциональные модули (`drumsModule.ts`)
- `src/patterns/` — шаблоны ударных по жанрам (`afro.ts`, `dnb.ts`, `edm.ts`, `house.ts`, `live.ts`, `other.ts`, `pop.ts`, `rap.ts`, `rock.ts`, `shared.ts`, `index.ts`)
- `tests/` — тесты (`run-tests.mjs`, запуск через `npm test`)
- `vendor/` — локальные пакеты Ableton Extensions CLI и SDK (`.tgz`, нужны для CI-сборки)
- `.github/workflows/` — автосборка и публикация релиза `.ablx` (`build.yml`)
- `dist/` — результат сборки (в `.gitignore`)
- `node_modules/` — зависимости (в `.gitignore`)

## Текущее состояние и ограничения
- Папка не пустая: содержит рабочую кодовую базу MusicDone v1.0.0 (`package.json`, `manifest.json`, `tsconfig.json`).
- Команды проверки из `package.json`: `npm run typecheck`, `npm test`, `npm run build`, `npm run package`.
- `MusicDone.ablx` и локальные артефакты сборки (`dist/`, `node_modules/`) исключены из Git через `.gitignore`.
- Постоянный лог-файл не используется; при проблемах проверяем вывод команд сборки/тестов и хвост ошибок.
- Работа ведётся строго внутри `C:\Development\Extensions Project\MusicDone` на Windows PowerShell 5.1.
