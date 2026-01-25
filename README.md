# dotman

A simple dotfile manager using Bun.

> [!WARNING]
> This project is in early development (v0.0.1) and is currently **unstable**. Use with caution.

## Installation

```bash
bun install
bun link
```

## Usage

Run the dotman using the `dtm` alias:

```bash
dtm <command> [args]
```

## Commands

### Setup
Creates symlinks for all configured dotfiles.
```bash
dtm setup
```

### Add
Adds a new link to track.
```bash
dtm add <origin> <target> <type>
```
Example:
```bash
dtm add ~/.zshrc ~/.dotfiles/.zshrc file
```

### Remove
Removes a link from tracking and deletes the symlink.
```bash
dtm rm <path>
```
Example:
```bash
dtm rm ~/.zshrc
```

### List
Lists all tracked links and their status.
```bash
dtm ls
```

### Purge
Removes all created symlinks (but keeps them in config).
```bash
dtm purge
```

## Architecture

This project uses a command-based architecture:
- `src/core`: Core logic (filesystem, config)
- `src/commands`: Command implementations
- `src/utils`: Utilities like logger
