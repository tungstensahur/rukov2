#!/bin/sh
# Builds the in-game movement core and embeds it into public/js/44-ingame-rust.js.
# Needs only a Rust toolchain with the wasm32-unknown-unknown target:
#   rustup target add wasm32-unknown-unknown
set -e
cd "$(dirname "$0")"
export PATH="$HOME/.cargo/bin:$PATH"
cargo build --release --target wasm32-unknown-unknown
python3 - <<'PY'
import base64, io, re
b = base64.b64encode(open('target/wasm32-unknown-unknown/release/ruko_ingame.wasm', 'rb').read()).decode()
p = '../ruko-online/public/js/44-ingame-rust.js'
s = io.open(p, encoding='utf-8').read()
# The base64 is wrapped over several lines in the page file, so a same-line pattern never matched
# and every build silently kept the previous module. [^;]*? spans the line breaks.
pat = re.compile(r"const WASM_B64 =\s*'[^;]*?';", re.S)
# Short lines: a 2.3 kB single line is unreadable in a diff and gets clipped by editors.
chunks = [b[i:i + 96] for i in range(0, len(b), 96)]
body = '\n'.join("  '" + c + "'" + (' +' if i < len(chunks) - 1 else ';') for i, c in enumerate(chunks))
block = 'const WASM_B64 =\n' + body + '\n'
s2, n = pat.subn(lambda m: block, s, count=1)
if n != 1:
    raise SystemExit('could not find the WASM_B64 block to replace')
io.open(p, 'w', encoding='utf-8').write(s2)
print('embedded %d base64 chars in %d lines' % (len(b), len(chunks)))
PY
echo "built ruko_ingame.wasm and embedded it into public/js/44-ingame-rust.js"
