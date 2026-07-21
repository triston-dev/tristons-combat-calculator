<!-- Empty ledger skeleton, per Foundry Module Master's own .superpowers/sdd/progress.md convention
     and cited by docs/release-and-deploy.md (transformations' own ledger entry format,
     ".superpowers/sdd/progress.md:12", Task 9 entry). -->

# Triston's Combat Calculator — SDD progress ledger

Plan: task briefs `.superpowers/sdd/task-1-brief.md` through `task-8-brief.md` (no separate standalone build-plan document for this module).

<!-- Append one line per completed task: "Task N: complete (commit <sha>, review clean/approved). <notes>." -->
Task 1: complete (commits 2076c92..7d792f0, review clean)
Task 2: complete (commit 7cf0a8b, review clean; minor noted: extra systemId test case optional)
Task 3: complete (commit cd8029c, review clean; minor noted: parseCr(-0) SameValueZero nit)
Task 4: complete (commit b9fb4b8, review clean)
Task 5: complete (commit 57b95e9, review clean)
Task 6: complete (commit 6ef45c3, review clean; minors noted: unused title context field, _onRender rebinding comment)
Task 7: complete (commit 17c22fb, review clean)
Task 8: complete (commits 578cec2..3313136, review clean after controller resolved tooling-clobbered gitignore; minor noted: README scaffold-provenance comment visible publicly)
Task 9: final whole-branch review complete (range 6509f61..3313136) — verdict: ready to merge; minors shipped as-is (unknown-CR rows count toward multiplier by design; registerMenu singleton bypass to watch in live verify; dead title context field)
Release 0.1.0: published https://github.com/triston-dev/tristons-combat-calculator/releases/tag/v0.1.0 (zip + module.json assets; manifest URL live-checked 200) — 2026-07-20
