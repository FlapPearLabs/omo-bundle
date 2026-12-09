# Acceptance assets

## 17-point matrix

The 17-point acceptance matrix for v0.1.0 is `evidence/ACCEPTANCE-REPORT.md`. It records the
command, artifact and verdict for each item at the tested SHA. The latest run at `00d7706`
reports 16 PASS, 1 FAIL (memory seed import), 0 UNVERIFIED; the report is updated after each fix,
and a PASS is bound to the SHA named in that report.

## Cross-runtime skill probe

The cross-runtime skill probe described in the README is not shipped in v0.1.0. The research
matrix records the native discovery and load probes; a standalone-versus-desktop behavioral probe
remains a post-v0.1.0 item. Do not read the matrix rows as a probe result that was never run.
