#!/bin/sh
# Regenerasi src/dark.css setelah mengubah CSS/kelas warna. Jalankan dari folder frontend.
set -e
npx vite build --outDir /tmp/serasa-darkcss --emptyOutDir >/dev/null
python3 scripts/generate-dark-css.py /tmp/serasa-darkcss/assets/*.css src/dark.css
