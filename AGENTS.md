# Project Rules (Windows)
User is a non-programmer. Run all terminal, build, and Git commands yourself. Reply in simple Russian.

## Security & Sandbox
- Work STRICTLY inside this project folder under `C:\Development`. NEVER read, modify, or delete any files outside `C:\Development`.

## Invariants
1. Read `project_context.md` before starting a task. Verify real files on disk before editing; stop and warn if the spec conflicts with actual code.
2. Stay strictly within task scope. Never touch unrelated files.
3. Never read full log files — tail/grep recent errors only.
4. Never hang terminal on servers/bots — use build checks or 5–10s timeouts, then tell the user what to check visually.
5. Two-strike rule: if the same error fails twice, STOP and run the `prepare-review` skill.
6. Rollback safety: if user writes `Откати`, NEVER delete anything immediately — list what changes will be lost and wait for explicit "Да" before running git reset/checkout.

## End of Task Reminder (append after finishing a task)
> Этап завершён. Проверим у Неона?
> - На проверку → напиши: `Отчёт`
> - Всё ок → напиши: `Сохрани`
