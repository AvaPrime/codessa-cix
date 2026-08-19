# 0004 — Preserve existing implementation paths

Status: accepted

The suggested tree (`src/core`, `src/grants`, …) was not forced.

The existing implementation already lives at `src/lib/cix/` with a
clear internal split (adapters, ECL, MCGL, CRGF, contracts, types).

Restructuring would have been a destructive recreation. Documentation
and machine contracts were added around the existing paths instead.
