# Obsidian Customizer

Personal UI enhancements for [Obsidian](https://obsidian.md), packaged as a plugin.

## Features

### Daily Note Header

Injects a subtle info bar below the title of every daily note showing:

- **Day of the week** — e.g. *Monday*
- **Backlink count** — clickable; opens the Backlinks panel in the sidebar

The header respects your Daily Notes settings (folder and date format) to detect daily notes correctly.

## Installation

This plugin is for personal use and is not listed in the Obsidian community plugins directory.

**Manual install:**

1. Run `npm run build` to compile.
2. Copy `main.js`, `manifest.json`, and `styles.css` into your vault's `.obsidian/plugins/binnyva-customizer/` folder.
3. Reload Obsidian and enable the plugin under **Settings → Community plugins**.

Or use the deploy scripts:

```bash
npm run deploy      # production vault
npm run dev-deploy  # dev vault
```

## Development

```bash
npm install        # install dependencies
npm run dev        # watch mode (rebuilds on change)
npm run build      # type-check + production build
npm run lint       # run ESLint
```

## Requirements

- Obsidian 0.15.0 or later
- Desktop only

## License

MIT
