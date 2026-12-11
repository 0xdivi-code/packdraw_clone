#!/usr/bin/env bash
# Install REA (Reverse Engineer Anything) — https://github.com/morluto/rea
#
# REA is a reverse-engineering CLI + MCP server published as `rea-agents` on
# npm. It is an external developer tool, not a dependency of this app: nothing
# here ships in the bundle and no source file imports it.
#
# Why a script at all? REA requires Node.js ^22.23.4 || ^24.22.1 || >=26.12.1 and
# this project's Vite toolchain does not care which Node you run. The script
# vendors a supported Node runtime plus npm, then installs REA against it, so the
# tool keeps working even when the system Node is older (it is here: v22.22.3).
#
# Usage:
#   bash scripts/install-rea.sh                 # install / repair
#   bash scripts/install-rea.sh --check         # status only
#   REA_TOOLCHAIN_ROOT=/opt/rea bash scripts/install-rea.sh
#
# Layout (all outside the repository by default so it is never committed):
#   $ROOT/node       Node.js runtime
#   $ROOT/prefix     npm global prefix holding rea-agents
#   $ROOT/bin/rea    launcher pinned to that runtime
set -euo pipefail

ROOT="${REA_TOOLCHAIN_ROOT:-$HOME/.local/rea-toolchain}"
NODE_VERSION="26.12.1"   # first release admitted by REA's >=26.12.1 floor
NODE_INTEGRITY="sha512-jk5LMAmgHlPlPMWpsUrSOqNaEZG+11UNd35hWQ+p5/XGaelWuTqJ69IcAy/5xtPPN4d5ZRBNOGB6gLMCh2kL9A=="
NPM_VERSION="11.11.0"
REA_VERSION="7.1.0"
NODE_TARBALL="https://registry.npmjs.org/node-linux-x64/-/node-linux-x64-${NODE_VERSION}.tgz"
NPM_TARBALL="https://registry.npmjs.org/npm/-/npm-${NPM_VERSION}.tgz"

BIN="$ROOT/bin"
NODE_ROOT="$ROOT/node"

say() { printf '%s\n' "$*"; }
die() { printf 'rea-install: %s\n' "$*" >&2; exit 1; }

check() {
  if [ -x "$BIN/rea" ] && "$BIN/rea" --version >/dev/null 2>&1; then
    say "REA $("$BIN/rea" --version) — $BIN/rea"
    return 0
  fi
  say "REA is not installed under $ROOT"
  return 1
}

case "${1:-}" in
  --check) check; exit $? ;;
  --help|-h) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
  "") ;;
  *) die "unknown option: $1 (use --check or --help)" ;;
esac

for c in curl tar sha512sum; do
  command -v "$c" >/dev/null 2>&1 || die "$c is required but was not found on PATH."
done

mkdir -p "$ROOT" "$BIN"

# --------------------------------------------------------------------- Node.js
node_ok() {
  [ -x "$NODE_ROOT/bin/node" ] &&
    "$NODE_ROOT/bin/node" -e 'const [M,m,p]=process.versions.node.split(".").map(Number);process.exit(M===26?(m>12||(m===12&&p>=1)):0)' 2>/dev/null
}
if node_ok; then
  say "node $("$NODE_ROOT/bin/node" --version) already present"
else
  say "downloading Node.js ${NODE_VERSION} (official linux-x64 build, npm mirror)…"
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 -o "$tmp/node.tgz" "$NODE_TARBALL"
  actual="sha512-$(openssl dgst -sha512 -binary "$tmp/node.tgz" | base64 -w0)"
  [ "$actual" = "$NODE_INTEGRITY" ] || die "checksum mismatch for $NODE_TARBALL; refusing to install."
  rm -rf "$NODE_ROOT"; mkdir -p "$NODE_ROOT"
  tar -xzf "$tmp/node.tgz" -C "$NODE_ROOT" --strip-components=1
  chmod +x "$NODE_ROOT/bin/node"
  say "node $("$NODE_ROOT/bin/node" --version) installed"
fi

# ------------------------------------------------------------------------- npm
if [ ! -f "$NODE_ROOT/lib/node_modules/npm/bin/npm-cli.js" ]; then
  say "downloading npm ${NPM_VERSION}…"
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  curl -fsSL --retry 3 -o "$tmp/npm.tgz" "$NPM_TARBALL"
  tar -xzf "$tmp/npm.tgz" -C "$tmp"
  mkdir -p "$NODE_ROOT/lib/node_modules"
  rm -rf "$NODE_ROOT/lib/node_modules/npm"
  mv "$tmp/package" "$NODE_ROOT/lib/node_modules/npm"
  chmod -R a+rX "$NODE_ROOT/lib/node_modules/npm"
  chmod +x "$NODE_ROOT/lib/node_modules/npm/bin/"*.js
fi
ln -sfn ../lib/node_modules/npm/bin/npm-cli.js "$NODE_ROOT/bin/npm"
ln -sfn ../lib/node_modules/npm/bin/npx-cli.js "$NODE_ROOT/bin/npx"

export PATH="$NODE_ROOT/bin:$PATH"
say "using node $(node --version) / npm $(npm --version)"

# ------------------------------------------------------------------------- REA
installed=""
if [ -f "$ROOT/prefix/lib/node_modules/rea-agents/package.json" ]; then
  installed="$(node -p "require('$ROOT/prefix/lib/node_modules/rea-agents/package.json').version")"
fi
if [ "$installed" = "$REA_VERSION" ]; then
  say "rea-agents ${REA_VERSION} already installed"
else
  say "installing rea-agents@${REA_VERSION} (~230 MB unpacked)…"
  npm install --global --prefix "$ROOT/prefix" --no-audit --no-fund "rea-agents@${REA_VERSION}"
fi

cat > "$BIN/rea" <<EOF
#!/usr/bin/env bash
# REA launcher — pinned to the vendored runtime this install was verified with.
exec "$NODE_ROOT/bin/node" "$ROOT/prefix/lib/node_modules/rea-agents/scripts/rea.mjs" "\$@"
EOF
chmod +x "$BIN/rea"
ln -sfn "$BIN/rea" "$BIN/rea-agents"
ln -sfn "$BIN/rea" "$BIN/rea-mcp"   # same binary; `rea-mcp` reads better in MCP client configs

say ""
check || die "installed, but the launcher does not run — inspect $BIN/rea"
say ""
say "Add it to PATH for this shell:  export PATH=\"$BIN:\$PATH\""
say "Check readiness:                $BIN/rea doctor"
say "Register with an agent:         $BIN/rea setup --client <agent-id>   (see $BIN/rea setup --help)"
