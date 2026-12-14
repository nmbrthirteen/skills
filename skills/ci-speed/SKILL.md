---
name: ci-speed
description: Measure and optimize GitHub Actions and CI pipelines to cut wall-clock duration and billed runner minutes. Use when asked to speed up CI, fix slow GitHub Actions workflows, shard tests, fix cold caches, or lower CI cost.
metadata:
  category: Shipping
  icon: gauge
  title: "ci-speed: Speed Up GitHub Actions with an AI Agent"
---

# CI speed and cost

Measure before editing any workflow. Pull per-job and per-step timings from the last 5 green runs and fix the longest critical-path step first.

```bash
for id in $(gh run list --status success --limit 5 --json databaseId --jq '.[].databaseId'); do
  gh run view "$id" --json databaseId,jobs --jq '
    .databaseId as $run | .jobs[] | {
      run: $run,
      job: .name,
      sec: ((.completedAt | fromdateiso8601) - (.startedAt | fromdateiso8601)),
      slow_steps: ([.steps[] | {name, sec: ((.completedAt | fromdateiso8601) - (.startedAt | fromdateiso8601))}] | sort_by(-.sec)[:3])
    }'
done
```

## Check in order

1. **Cache hits.** A `cache:` line in YAML proves nothing; read install logs for "cache is not found" or "reused 0". Pull requests read caches only from their own branch, their base branch, and the default branch. When CI runs on pull requests alone, nothing seeds the default branch and every new PR installs cold. Add a default-branch job that saves the cache whenever the lockfile changes.
2. **Worker count.** Hosted runner core counts differ between private and public repos and change over time, so print `nproc` in a step before tuning. Test runners size their default worker pool from the core count, and a 2-core runner can end up with one serial worker. Compare job wall time with summed per-file test time; matching totals prove serial execution. Set the CI worker count explicitly.
3. **One long test step.** Split long suites across a job matrix using the runner's `--shard` flag. Merge shard reports in one final gate job that keeps the original job's exact name. Keeping the old name preserves branch-protection status checks and downstream workflow triggers.
4. **Wasted runs.** Skip jobs that a diff cannot affect and cap test failures (`--bail` or `--maxFailures`) for fast feedback. Cancel superseded workflow runs on the same pull request with a `concurrency` group.
5. **Small wins last.** Defer parallel steps, runner swaps, and build caches while one bottleneck dominates wall time.

## Recipes

### Seed default-branch dependency cache and cancel superseded PR runs

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

on:
  pull_request:
  push:
    branches: [main]
    paths: ['pnpm-lock.yaml', 'package-lock.json', 'bun.lock', '.github/workflows/ci.yml']
```

### Shard a long suite while preserving the required status-check name

```yaml
jobs:
  test-shard:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shard: [1/4, 2/4, 3/4, 4/4]
    steps:
      - uses: actions/checkout@v4
      - run: npx vitest run --shard=${{ matrix.shard }}

  test: # Keeps the original required check name
    name: test
    needs: [test-shard]
    if: always()
    runs-on: ubuntu-latest
    steps:
      # Skipped shards must fail the gate too, or the required check passes with no tests run
      - if: ${{ needs.test-shard.result != 'success' }}
        run: exit 1
      - run: echo "All shards passed"
```

## Reporting and verification

- Report wall-clock minutes and billed minutes as two separate numbers for every change.
- Remember that sharding lowers wall clock while raising billed minutes on private repos (jobs round up to whole minutes).
- Test risky runner or shard flags locally on one spec first; drop failed ideas and state why.
