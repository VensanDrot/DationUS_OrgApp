# Local simulator checks

Run `maestro test e2e/keyboard-first-tap.yaml` against a disposable, signed-in local QA account with no default no-show fee and an English software keyboard. `inputText` can hide the iOS software keyboard, so the flow reopens the field and types an actual on-screen key before each action. It also repeats the URL-to-review transition three times with settling waits disabled. The test intentionally fails if the software keyboard is absent, and disables automatic tap retries for the actions being checked.

Use a fresh draft before running. The organization URL `qa-first-tap-checksx` must be available. The flow changes only unsaved QA drafts, stops at organization review and branch validation, and does not create an organization or branch. It may stop at a discard prompt if another dirty form is open; resolve that draft before running.

Physical-device keyboard and VoiceOver checks remain separate acceptance checks.
