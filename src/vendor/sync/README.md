# Vendored: the gelopard-sync client

Copied unchanged from gelopard/tools `sync/scripts/` at commit `08f9d5a`.
Never edit these files here. A fix goes upstream, then the files are
copied again and this commit id is updated.

`build.py` inlines them, each in its own function with `export` removed,
as `TORRELD.vendor.sync`. The rules they follow: Torreld's
`docs/superpowers/specs/2026-12-21-sync-design.md`.
