# REA (Reverse Engineer Anything)

[REA](https://github.com/morluto/rea) is an external reverse-engineering tool by
[morluto](https://github.com/morluto). It inspects a website, JavaScript/Electron
app, .NET assembly, Android app, native binary, or firmware, and hands the
findings to a coding agent (or you, from a terminal) as evidence-backed results.

It is **not a dependency of LootVault Studio**. The app does not import it and
the production bundle does not include it. It lives beside the project as a
developer tool, so an agent can study a reference site and rebuild a feature here.

## What is installed

| Component | Version | Location |
| --- | --- | --- |
| Node.js runtime (REA's requirement) | 26.12.1 | `~/.local/rea-toolchain/node` |
| npm for that runtime | 11.11.0 | same tree, `bin/npm` |
| `rea-agents` | 7.1.0 | `~/.local/rea-toolchain/prefix` |
| `rea` launcher | — | `~/.local/rea-toolchain/bin/rea` |
| Agent skill (`SKILL.md` + references) | bundle v63 | `~/.claude/skills/reverse-engineer-anything` |
| MCP registration | `rea` | `~/.claude.json` → `mcpServers.rea` |

The toolchain is pinned to its own Node because REA requires
`^22.23.4 || ^24.22.1 || >=26.12.1`, and the container's system Node is 22.22.3,
which REA refuses to start on. The app itself builds fine on either runtime.

## Use it

```bash
export PATH="$HOME/.local/rea-toolchain/bin:$PATH"

rea doctor                            # readiness report
rea analyze /path/to/SomeApp.app      # overview + evidence
rea analyze-javascript-application dist   # static graph of a JS/Electron app
rea analyze-web-bundle https://example.com --json
rea decompile --help                  # needs a provider (see below)
rei mcp doctor                        # validate the MCP server (285 tools)
```

`rei` above is a typo guard — the command is `rea mcp doctor`.

### From an agent

Setup already registered REA as an MCP server named `rea`, and installed the
workflow skill, so an agent that has the skill loaded can ask questions like
"how does this site's pack-opening animation work?" and is expected to answer
with REA evidence.

To register a different client:

```bash
rea setup --client cursor --skill          # or codex, windsurf, cline, gemini_cli, zed, …
rea setup --all-detected --yes             # everything already installed on the machine
rea setup --help                           # full list of client ids
```

## Providers — what works here, what does not

REA needs a *provider* only for compiled/native code. Everything web and
JavaScript is built in and already works on this host.

| Target | Provider needed | Status in this sandbox |
| --- | --- | --- |
| Websites, JS bundles, Electron, source maps | none | ✅ working |
| .NET / PE managed assemblies | none (bundled) | ✅ working |
| Android APK (smali, manifest, resources) | optional jadx | ⚠️ no JRE/jadx installed |
| Native Mach-O / ELF / PE decompilation | Hopper, Ghidra, IDA or Kuna | ❌ none installed |

Installing a native provider is a large, separate download (Ghidra needs a JDK
25+; Hopper is proprietary macOS software). That was deliberately left out of
this install — ask and it can be added. `rea doctor` names the exact steps for
each one.

## Reinstall / repair

```bash
bash scripts/install-rea.sh            # idempotent; installs or repairs
bash scripts/install-rea.sh --check    # status only
REA_TOOLCHAIN_ROOT=/some/dir bash scripts/install-rea.sh
```

The script downloads the official Node.js linux-x64 build from the npm mirror
(`node-linux-x64`, published by the Node.js project) and verifies its
`sha512` integrity against the pinned value before use. It then installs
`rea-agents` at the pinned version. Nothing outside `REA_TOOLCHAIN_ROOT` is
modified.

## Verified on this machine

```
rea --version              → 7.1.0
rea mcp doctor             → healthy: 285/285 tools, 6/6 prompts, protocol 2025-11-25
rea analyze-javascript-application dist
                           → 3 files parsed, sealed Evidence ev_d562a051…5d7f66
rea doctor                 → node ✅, host ✅ (debian 12), providers ❌ (expected, see above)
```
