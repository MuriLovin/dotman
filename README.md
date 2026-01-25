# dotman

A simple dotfile manager using Bun.

## Installation

```bash
bun install
```

## Usage

Run the dotman directly via Bun:

```bash
bun run src/index.ts <command> [args]
```

## Commands

### Setup
Creates symlinks for all configured dotfiles.
```bash
bun run src/index.ts setup
```

### Add
Adds a new link to track.
```bash
bun run src/index.ts add <origin> <target> <type>
```
Example:
```bash
bun run src/index.ts add ~/.zshrc ~/.dotfiles/.zshrc file
```

### Remove
Removes a link from tracking and deletes the symlink.
```bash
bun run src/index.ts rm <path>
```
Example:
```bash
bun run src/index.ts rm ~/.zshrc
```

### List
Lists all tracked links and their status.
```bash
bun run src/index.ts ls
```

### Purge
Removes all created symlinks (but keeps them in config).
```bash
bun run src/index.ts purge
```

## Architecture

This project uses a command-based architecture:
- `src/core`: Core logic (filesystem, config)
- `src/commands`: Command implementations
- `src/utils`: Utilities like logger
