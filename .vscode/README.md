# VSCode Configuration

## Keyboard Shortcut Setup

To trigger the "Take Screenshot" task with `Ctrl+Shift+Alt+.`, you need to add a keyboard shortcut:

1. Press `Ctrl+K Ctrl+S` (or `Cmd+K Cmd+S` on Mac) to open Keyboard Shortcuts
2. Click the "Open Keyboard Shortcuts (JSON)" icon in the top right
3. Add the following entry:

```json
{
  "key": "ctrl+shift+alt+.",
  "command": "workbench.action.tasks.runTask",
  "args": "Take Screenshot"
}
```

Alternatively, you can use the Command Palette:
- Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
- Type "Preferences: Open Keyboard Shortcuts (JSON)"
- Add the entry above

## Tasks

### Take Screenshot
Runs the screenshot script with the configured URL: `http://10.8.0.97:9900`

**Usage:**
- Press `Ctrl+Shift+P` → "Tasks: Run Task" → "Take Screenshot"
- Or use the keyboard shortcut after configuration

