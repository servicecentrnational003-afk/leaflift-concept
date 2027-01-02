# one picture at a time, each checked against its original; up to three tries
for n in "$@"; do for t in 1 2 3; do [ -f ref/up/$n.png ] && break; node tools/up.mjs $n | tail -1; node tools/ok.mjs fix | grep "^$n"; done; done
