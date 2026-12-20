export const meta = {
  name: 'task-readiness-audit',
  description: 'Read-only readiness audit of game-play tasks: audit → verify with tie-breaks → one report file',
  whenToUse: 'args: {date: "YYYY-MM-DD" (required), tasks?: [{id: "T3", file: "t03-clock-spike.md"}, ...]}. Without tasks, audits every task file in docs/features/game-play/tasks/ with status "todo" (deferred/ excluded).',
  phases: [
    { title: 'Discover', detail: 'find todo tasks when args.tasks is not given', model: 'sonnet' },
    { title: 'Audit', detail: 'one sonnet auditor per task', model: 'sonnet' },
    { title: 'Verify', detail: 'fresh sonnet verifier per task + ≤2 tie-break rounds', model: 'sonnet' },
    { title: 'Report', detail: 'one opus agent writes the report', model: 'opus' },
  ],
}

const DATE = args && args.date
if (!DATE || !/^\d{4}-\d{2}-\d{2}$/.test(DATE)) throw new Error('args.date is required, format YYYY-MM-DD')

const REPORT_PATH = `docs/features/game-play/_audit/task-readiness-${DATE}.md`
const MAX_AGENTS = 70
const stats = { discover: 0, audit: 0, verify: 0, tiebreak: 0, report: 0 }
let used = 0
const take = (kind) => {
  if (kind !== 'report' && used >= MAX_AGENTS - 1) return false
  used++; stats[kind]++; return true
}

const READ_ONLY = `STRICTLY READ-ONLY: do not create, edit or delete any file; do not run pnpm, npm, npx, make, docker, git commit or any installer. Read/Grep/Glob and read-only shell (cat, grep, ls, sed -n) only.`

const TASK_LIST = {
  type: 'object',
  properties: { tasks: { type: 'array', items: { type: 'object', properties: {
    id: { type: 'string' }, file: { type: 'string' },
  }, required: ['id', 'file'] } } },
  required: ['tasks'],
}

let TASKS = args.tasks
if (!TASKS || !TASKS.length) {
  phase('Discover')
  take('discover')
  const found = await agent(`List every task file directly in docs/features/game-play/tasks/ (NOT in deferred/ or any subfolder) whose YAML frontmatter has status: "todo". For each, return id (the frontmatter "id" field, e.g. "T3") and file (the bare file name, e.g. "t03-clock-spike.md"). Sort by the numeric part of id. Report what the files say; do not guess.
${READ_ONLY}`, { label: 'discover-todo', phase: 'Discover', model: 'sonnet', effort: 'low', schema: TASK_LIST, agentType: 'sdlc:reviewer' })
  if (!found) throw new Error('task discovery agent failed')
  TASKS = found.tasks
}
if (!TASKS.length) { log('No todo tasks found — nothing to audit.'); return { report: null, stats } }
const worstFixed = used + TASKS.length * 2 + 1
if (worstFixed > MAX_AGENTS) throw new Error(`${TASKS.length} tasks need at least ${worstFixed} agents, over the ${MAX_AGENTS}-agent cap — split the task list via args.tasks`)
log(`Auditing ${TASKS.length} task(s): ${TASKS.map((t) => t.id).join(', ')}`)

const CATS = ['deps-tools', 'dod-not-verifiable', 'architecture', 'dependency-graph']
const AUDIT = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, category: { type: 'string', enum: CATS },
      severity: { type: 'string', enum: ['high', 'medium', 'low'] },
      claim: { type: 'string' }, evidence: { type: 'string' },
    }, required: ['id', 'category', 'severity', 'claim', 'evidence'] } },
    files_touched: { type: 'array', items: { type: 'string' } },
  },
  required: ['findings', 'files_touched'],
}
const VERDICTS = {
  type: 'object',
  properties: { verdicts: { type: 'array', items: { type: 'object', properties: {
    id: { type: 'string' }, verdict: { type: 'string', enum: ['confirmed', 'rejected'] }, reason: { type: 'string' },
  }, required: ['id', 'verdict', 'reason'] } } },
  required: ['verdicts'],
}

const auditPrompt = (t) => `Audit the execution readiness of task ${t.id} of feature game-play (docs/features/game-play/tasks/${t.file}).
${READ_ONLY}

Read: the task file; the "${t.id}" entry in docs/features/game-play/tasks/tasks.json; every PRD acceptance criterion it links (docs/features/game-play/PRD.md) and every ADR it links (docs/features/game-play/adr/ or docs/adr/); .claude/rules/game.md; .claude/rules/server-architecture.md; apps/server/package.json; apps/web/package.json; packages/contracts/package.json; Makefile; apps/server/.dependency-cruiser.cjs. Open other repo files when a claim needs it.
Tasks whose task file says status "done" are done (their output is in the repo). Every other task is NOT done: if a task listed in ${t.id}'s deps promises to add a package/script/file, that is not a gap — read that dep's task file to check.

Report findings in exactly these categories:
- deps-tools — a package, script or make target the task's DoD needs is not installed and not named in the task (example: T2 needed typescript in its own package);
- dod-not-verifiable — a DoD item that no existing command can prove (example: "lint clean" while the repo has no lint target);
- architecture — files_hint or "What" conflicts with the layer rules or the dependency-cruiser config;
- dependency-graph — deps missing or wrong versus what the task actually uses.
Each finding needs evidence as "path:line — exact quote". For an absence, quote the nearest line that shows it (e.g. the dependencies block) and say what is absent. Ids F1, F2, ... No finding without evidence; an empty list is a valid answer.

files_touched: every repo-relative file the task will create or modify (from files_hint, What, DoD), including the relevant package.json and pnpm-lock.yaml when it adds a package. EXCLUDE SDLC bookkeeping: docs/features/game-play/tasks/tracker.md, tasks.json and the task's own .md file.`

const verifyPrompt = (t, findings) => `Independently verify claims about the readiness of task ${t.id} (docs/features/game-play/tasks/${t.file}, entry "${t.id}" in docs/features/game-play/tasks/tasks.json).
${READ_ONLY}

You get only the claims, not how they were reached. For each one: open the cited file at the cited line and check the quote exists and says what the claim says; then check whether the claim actually holds in the repo. Common ways a claim is wrong: the package/target exists after all; the task itself names it; a task in ${t.id}'s deps promises to deliver it (tasks with status "done" are done, others are not); a make target or script does prove the DoD item; the layer rule or .dependency-cruiser.cjs does not forbid what is claimed.
Return exactly one verdict per id: "confirmed" or "rejected", with a one-line reason.

Findings:
${JSON.stringify(findings, null, 2)}`

const strip = ({ id, category, severity, claim, evidence }) => ({ id, category, severity, claim, evidence })
const statusOf = (f) => {
  const verifierConfirms = f.confirms - 1
  if (verifierConfirms >= 1 && f.confirms > f.rejects) return 'confirmed'
  if (f.rejects > f.confirms) return 'rejected'
  return 'open'
}

const results = await pipeline(
  TASKS,
  async (t) => {
    take('audit')
    return agent(auditPrompt(t), { label: `audit:${t.id}`, phase: 'Audit', model: 'sonnet', schema: AUDIT, agentType: 'sdlc:reviewer' })
  },
  async (r, t) => {
    if (!r) return { task: t.id, auditFailed: true, findings: [], files_touched: [] }
    const fs = r.findings.map((f, i) => ({ ...f, id: `${t.id}-F${i + 1}`, task: t.id, confirms: 1, rejects: 0, votes: [] }))
    const runVerifier = async (subset, label) => {
      const v = await agent(verifyPrompt(t, subset.map(strip)), { label, phase: 'Verify', model: 'sonnet', schema: VERDICTS, agentType: 'sdlc:reviewer' })
      if (!v) return
      for (const f of subset) {
        const vd = v.verdicts.find((x) => x.id === f.id)
        if (!vd) continue
        vd.verdict === 'confirmed' ? f.confirms++ : f.rejects++
        f.votes.push({ by: label, verdict: vd.verdict, reason: vd.reason })
      }
    }
    if (fs.length) {
      take('verify')
      await runVerifier(fs, `verify:${t.id}`)
      let round = 0
      while (round < 2 && fs.some((f) => statusOf(f) === 'open')) {
        if (!take('tiebreak')) { log(`${t.id}: agent cap reached, ${fs.filter((f) => statusOf(f) === 'open').length} finding(s) left unresolved`); break }
        round++
        await runVerifier(fs.filter((f) => statusOf(f) === 'open'), `tiebreak${round}:${t.id}`)
      }
    }
    const findings = fs.map((f) => {
      const s = statusOf(f)
      return { ...f, status: s === 'open' ? 'unresolved (agent cap or missing verdicts)' : s }
    })
    log(`${t.id}: ${findings.filter((f) => f.status === 'confirmed').length} confirmed / ${findings.length} raised`)
    return { task: t.id, findings, files_touched: r.files_touched }
  },
)

const norm = (p) => p.trim().replace(/^\.\//, '')
const touched = {}
for (const r of results.filter(Boolean)) touched[r.task] = [...new Set(r.files_touched.map(norm))]
const ids = TASKS.map((t) => t.id)
const shared = (a, b) => (touched[a] || []).filter((f) => (touched[b] || []).includes(f))
const pairs = []
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
  const s = shared(ids[i], ids[j]); if (s.length) pairs.push({ a: ids[i], b: ids[j], files: s })
}
const groups = []
for (const id of ids) {
  const g = groups.find((grp) => grp.every((o) => shared(id, o).length === 0))
  g ? g.push(id) : groups.push([id])
}

const tokensThroughVerify = budget.spent()

phase('Report')
take('report')
const report = await agent(`Write ONE markdown file: ${REPORT_PATH}. Create or modify no other file; run no pnpm/make/git commands. You may read docs/features/game-play/tasks/tasks.json (for deps) and the task files for context. Everything else comes from the data below; do not re-audit.

Title: "Task readiness audit — game-play (${DATE})". Audited tasks: ${ids.join(', ')}.

Sections, in order:
1) Summary table — one row per audited task: confirmed findings counted by category (deps-tools, dod-not-verifiable, architecture, dependency-graph) and by severity (high/medium/low); flag tasks whose audit failed.
2) Confirmed findings — grouped by task: id, category, severity, claim, evidence (verbatim), and the verifier reason(s).
3) Files-touched overlap — a ${ids.length}×${ids.length} matrix (cell = number of shared files, blank for 0), then the shared files per pair, then the parallel-safe groups below (zero shared files within a group). For each group, note any pair that is still ordered by tasks.json deps (no shared files does not mean they can run before their deps). State that tracker.md, tasks.json and the task's own .md were excluded from files_touched.
4) "Filtered out by verification" — every rejected finding: claim, evidence, and every verifier's reason. Then a separate list of unresolved findings, if any.
5) Run stats — agents per stage: ${JSON.stringify(stats)} (report = 1), total ${used}, cap ${MAX_AGENTS}; output tokens through Stage 2: ${tokensThroughVerify} (includes the orchestrating session's turn; Stage 3 not counted; input tokens not available to the workflow).

Return the path you wrote.

DATA (results per task):
${JSON.stringify(results.filter(Boolean), null, 1)}

OVERLAP PAIRS:
${JSON.stringify(pairs, null, 1)}

PARALLEL-SAFE GROUPS:
${JSON.stringify(groups)}`, { label: 'report', phase: 'Report', model: 'opus' })

return { report, stats: { ...stats, total: used, tokensThroughVerify }, groups }
