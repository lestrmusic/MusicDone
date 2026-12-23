---
name: collect-brief
description: Собирает разведку проекта в BRIEF.md без изменения кода. Вызывается фразой «Собери разведку».
---

# Скилл: Собери разведку (`collect-brief`)

Выполняется, когда пользователь пишет `Собери разведку`.

## Правила
- **НЕ меняй код проекта** и не трогай файлы вне `C:\Development\Extensions Project\MusicDone`.
- Прочитай `project_context.md`, чтобы проверить, указан ли путь к файлу логов.
- Используй команды Windows PowerShell 5.1 (без `&&`, через `;`).
- Установи UTF-8 вывод: `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8`.

## Действия
1. Сформируй `BRIEF.md` через команды терминала, записав в него:
   - Список ключевых папок и файлов (исключая `node_modules`, `dist`, `.git`).
   - Вывод `git status --short`.
   - Последние 30 строк лога (только если путь к логу указан в `project_context.md` и файл существует).
   - Пример шаблона команды:
     ```powershell
     [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
     "# BRIEF`n`n## Ключевые файлы и папки" | Set-Content BRIEF.md -Encoding UTF8
     Get-ChildItem -Recurse -Depth 3 | Where-Object { $_.FullName -notmatch '\\(node_modules|dist|\.git)(\\|$)' } | ForEach-Object { $_.FullName.Replace((Get-Location).Path + '\', '') } | Add-Content BRIEF.md -Encoding UTF8
     "`n## git status --short" | Add-Content BRIEF.md -Encoding UTF8
     git status --short | Add-Content BRIEF.md -Encoding UTF8
     ```
2. Если в `project_context.md` указан файл лога и он существует, допиши последние 30 строк командой:
   ```powershell
   "`n## Лог (последние 30 строк)" | Add-Content BRIEF.md -Encoding UTF8
   Get-Content "<ПУТЬ_К_ЛОГУ>" -Tail 30 | Add-Content BRIEF.md -Encoding UTF8
   ```
3. В конце `BRIEF.md` добавь краткую сводку (не более 10 строк) на русском языке: текущее состояние проекта, ветка Git, наличие незакоммиченных изменений и заметные факты.
4. Сообщи пользователю простыми словами, что `BRIEF.md` готов (укажи путь и сколько в нём строк).
