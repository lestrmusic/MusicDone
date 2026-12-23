---
name: prepare-review
description: Готовит отчёт REVIEW.md для проверки внешним архитектором (Неоном) через перенаправление вывода терминала. Вызывается фразой «Собери отчёт».
---

# Скилл: Собери отчёт (`prepare-review`)

Выполняется, когда пользователь пишет `Собери отчёт` или после двух подряд неудачных попыток исправить одну и ту же ошибку.

## Правила
- **НЕ печатай код и diff своими токенами!** Весь код, статус Git, diff, логи и новые файлы дописываются в `REVIEW.md` **строго через перенаправление вывода команд терминала**.
- Используй команды Windows PowerShell 5.1 (без `&&`, через `;`).
- Работа строго внутри папки проекта.

## Действия
1. Сначала запиши в `REVIEW.md` короткий отчёт (3–5 пунктов на русском):
   - Что сделано.
   - Итог проверок (typecheck / test / build или почему не запускались).
   - Сомнения / открытые вопросы / на что обратить внимание Неону.
2. Затем через терминал допиши в `REVIEW.md`:
   ```powershell
   [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
   "`n## git status --short" | Add-Content REVIEW.md -Encoding UTF8
   git status --short | Add-Content REVIEW.md -Encoding UTF8

   "`n## git diff" | Add-Content REVIEW.md -Encoding UTF8
   git diff -- . ':(exclude)*lock*' ':(exclude)*.min.*' | Add-Content REVIEW.md -Encoding UTF8
   ```
3. Если в `project_context.md` указан лог ошибок (или найден `*.log` в проекте), допиши последние 40 строк:
   ```powershell
   "`n## Лог ошибок (последние 40 строк)" | Add-Content REVIEW.md -Encoding UTF8
   Get-Content "<ПУТЬ_К_ЛОГУ>" -Tail 40 | Add-Content REVIEW.md -Encoding UTF8
   ```
4. Новые (untracked) файлы допиши через терминал (не более 200 строк на файл, пропуская бинарные файлы, `*lock*`, `*.min.*`, `node_modules`, `dist`, `BRIEF.md`, `REVIEW.md`):
   ```powershell
   $newFiles = git ls-files --others --exclude-standard | Where-Object { $_ -notmatch '(lock|\.min\.|\.(png|jpg|jpeg|gif|webp|zip|tgz|ablx|db|sqlite)$)' }
   foreach ($f in $newFiles) {
     "`n## Новый файл: $f (до 200 строк)" | Add-Content REVIEW.md -Encoding UTF8
     Get-Content $f -TotalCount 200 | Add-Content REVIEW.md -Encoding UTF8
   }
   ```
5. Посчитай число строк в `REVIEW.md`:
   ```powershell
   (Get-Content REVIEW.md).Count
   ```
6. Сообщи пользователю простыми словами, что `REVIEW.md` готов и сколько в нём получилось строк.
   - **Если больше 1500 строк — обязательно предупреди пользователя**, что файл слишком большой для экономичной проверки и его стоит сократить.
