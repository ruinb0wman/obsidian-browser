# Obsidian Community Plugin - Agent Guidelines

## Build & Lint Commands

```bash
# Install dependencies
npm install

# Development build with watch mode
npm run dev

# Production build (includes type check)
npm run build

# Lint all files
npm run lint

# Lint specific file or directory
npx eslint src/main.ts
npx eslint src/
```

**Note**: This project has no test framework configured. To add tests, install a test runner like Jest or Vitest.

## Code Style Guidelines

### TypeScript Configuration
- Target: ES6, Module: ESNext
- Strict mode enabled: `noImplicitAny`, `strictNullChecks`, `strictBindCallApply`
- Additional checks: `noImplicitReturns`, `noUncheckedIndexedAccess`, `useUnknownInCatchVariables`
- Base URL: `src/` (use absolute imports from src)

### Imports
- Use ES modules (`import`/`export`)
- Prefer absolute imports from `src/` (e.g., `import { foo } from "utils/helpers"`)
- Group imports: 1) external libs, 2) obsidian, 3) internal modules
- Use single quotes for strings

### Formatting
- Indent with tabs (Obsidian convention)
- No semicolons required (follow existing code)
- Max line length: ~100 characters (soft limit)

### Naming Conventions
- Classes: PascalCase (e.g., `MyPlugin`, `SampleModal`)
- Interfaces: PascalCase with descriptive names (e.g., `MyPluginSettings`)
- Functions/variables: camelCase
- Constants: UPPER_SNAKE_CASE for true constants, camelCase otherwise
- Command IDs: kebab-case (e.g., `open-modal-simple`)
- File names: camelCase or kebab-case (be consistent)

### Types
- Always define return types for public methods
- Use interfaces for settings and data structures
- Use `Partial<Type>` when loading settings
- Prefer `unknown` over `any` in catch blocks
- Enable `noUncheckedIndexedAccess` for safer array/object access

### Error Handling
- Use `async/await` over promise chains
- Always await async operations (`loadData`, `saveData`)
- Handle errors gracefully; avoid unhandled promise rejections
- Use Obsidian's `Notice` for user-facing errors

### Plugin Structure
```
src/
  main.ts           # Plugin lifecycle only (keep minimal)
  settings.ts       # Settings interface, defaults, and settings tab
  commands/         # Command implementations
  ui/              # Modals, views, UI components
  utils/           # Helper functions
```

### Key Patterns

**Settings Management:**
```ts
export interface MySettings {
  enabled: boolean;
}

export const DEFAULT_SETTINGS: MySettings = {
  enabled: true,
};

// In plugin class:
async onload() {
  this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
}
```

**Command Registration:**
```ts
this.addCommand({
  id: 'unique-command-id',
  name: 'Command Name',
  callback: () => this.doSomething(),
});
```

**Safe Event Registration:**
```ts
this.registerEvent(this.app.workspace.on('file-open', callback));
this.registerDomEvent(window, 'resize', handler);
this.registerInterval(window.setInterval(callback, delay));
```

## Linting Rules

Uses `typescript-eslint` with `eslint-plugin-obsidianmd` for Obsidian-specific rules.

Key configurations:
- Type-aware linting enabled
- Browser globals available
- Ignored paths: `node_modules`, `dist`, `main.js`, config files

## Obsidian-Specific Guidelines

- Keep `main.ts` minimal; delegate to separate modules
- Use `this.register*` helpers for all listeners (auto-cleanup on unload)
- Never use Node/Electron APIs if mobile support needed
- Bundle all dependencies into `main.js` (no external runtime deps)
- Command IDs must be stable (don't rename after release)
- Use sentence case for UI text
- Settings require explicit opt-in for any network/telemetry features

## Release Checklist

1. Update `version` in `manifest.json` (SemVer)
2. Update `versions.json` with version → minAppVersion mapping
3. Run `npm run build` to generate `main.js`
4. Create GitHub release with tag matching version (no leading 'v')
5. Attach `manifest.json`, `main.js`, and `styles.css` (if exists)

## References

- Obsidian API: https://docs.obsidian.md
- Plugin guidelines: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines
- Developer policies: https://docs.obsidian.md/Developer+policies
