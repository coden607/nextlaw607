# Local-first verification and low-cost CI

## Normal development: Kali local CI

From the repository root, the first-time bootstrap safely fetches the PR branch, cancels old queued/running Actions on that branch (when GitHub CLI is authenticated), installs dependencies and runs the suite:

```bash
bash scripts/bootstrap-kali-ci.sh
```

For repeat runs after setup:

```bash
bash scripts/local-ci.sh
```

The runner installs locked Node dependencies, creates an isolated Python virtual environment, and executes:
- Python compile and pytest suite
- Static-web TypeScript and tests
- JSON/production-stack contract checks
- ESLint and TypeScript checks for the main application
- Main Node test suite, including discovery-audit regression tests
- Authentication environment invariant
- npm high-severity dependency audit
- Production Vite build

After the first dependency setup, use `bash scripts/local-ci.sh` for repeat runs. Add `--docker` to include the local Docker image build. Add `--skip-audit` only when offline; record that the dependency audit was skipped. To stop old queued/running workflows on the current branch, run `bash scripts/stop-queued-actions.sh` (requires GitHub CLI authentication).

The script does not deploy, upload artifacts, or apply database migrations. It intentionally does not call `npm run build`, because this repository's build script also invokes the database migrator when `DATABASE_URL` is set. The local CI invokes the Vite build with `DATABASE_URL` removed.

Each run writes a timestamped log under ignored `.local-ci/`. Ctrl-C stops the current stage and leaves source files untouched.

## Optional GitHub check on the Kali machine

GitHub Actions workflow `Verify (Kali local)` is manual-only and targets the `kali-local` self-hosted runner label. It becomes dispatchable after that workflow is present on the repository's default branch.

After the workflow is on the default branch, authenticate GitHub CLI with repository runner-administration permission, then from the repository root run:

```bash
bash scripts/kali-runner.sh
```

The helper downloads the official Linux runner only after checking the release asset's SHA-256 digest, requests a short-lived registration token without printing it, and configures a one-job ephemeral runner. Keep the terminal open. Dispatch **Verify (Kali local)** from GitHub Actions while the runner is online. The runner unregisters on exit or Ctrl-C.

Do not use this runner for untrusted pull requests or arbitrary third-party repositories. It executes repository workflow code on the Kali host. Keep the runner ephemeral and do not run it as root.

## Cloud billing controls

- `.github/workflows/verify.yml` is manual-only and uses the Kali runner.
- The larger compatibility matrix in `.github/workflows/ci.yml` is retained but manual-only.
- The secret/dependency scan in `.github/workflows/security.yml` is retained but manual-only; its weekly schedule and push/PR triggers are removed.
- `vercel.json` disables automatic Git deployments for feat/feature, fix/hotfix, chore, docs, test, migration, refactor and Dependabot branches. The Vercel project-level ignored-build command is also configured to skip Git preview builds and preserve production builds. Manual Vercel deployments still consume deployment/build resources.

## Billing note (checked 2026-12-15)

GitHub's December 15, 2025 announcement says the planned private-repository self-hosted-runner charge was postponed. GitHub's current billing documentation also describes self-hosted runner usage as free. Re-check the official billing page before relying on this indefinitely; pricing policy can change.

Sources:
- https://github.com/resources/insights/2026-pricing-changes-for-github-actions
- https://docs.github.com/en/actions/concepts/billing-and-usage
- https://vercel.com/docs/project-configuration/git-configuration
