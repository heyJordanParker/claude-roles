# Contributing

## Set up

You need [Bun](https://bun.sh) 1.2.21 or later, Claude Code 2.1.292 or later, and the cmod command 18.0.0 or later (`npm i -g @cmodjs/cli`).

```sh
git clone https://github.com/heyJordanParker/claude-roles.git
cd claude-roles
bun install
bun install --cwd cli
cmod sessions start "Try Roles" --plugin-dir .
```

`cmod sessions start --plugin-dir .` starts one Claude Code session that loads this checkout Every other session keeps the installed Roles. Never use `cmod link` to try a build: it loads the checkout in every session, running ones too, and Claude Code asks each open session to turn it on.

## Check your change

```sh
bun test                      # the mod
cmod check                    # layout, imports, the bundle, Claude Code's validator, types, lint, and tests
```

The type check needs `.claude-plugin/types/`, which `cmod check` writes when it is missing.

## Where things go

- The role file's shape and its types: `src/protocol.ts`.
- Anything that needs Claude Code: the permission check, the rules Claude reads, commands, drawing, and other mods: `src/`.
- A new kind of call the mod makes, such as to a new host: a row in the README's "What Roles asks for".
- A new example: `examples/`. The last test in `tests/mod.test.ts` loads it, so it must have no problem.

Write a failing test first, then the change that passes it.

## Release

Bump `version` in `.claude-plugin/plugin.json`, add the release to `CHANGELOG.md`, commit, and push to `main`. The Release workflow sees a version with no tag yet and runs `cmod publish`, which:

- builds the release from the files `package.json` lists, with the hooks module bundled
- tags the GitHub release `v<version>`
- writes and commits `.claude-plugin/marketplace.json`, which `/plugin marketplace add` reads

`cmod publish --dry-run` builds all of it locally and pushes nothing.
