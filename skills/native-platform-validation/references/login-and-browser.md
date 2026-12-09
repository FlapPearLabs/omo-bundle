# Login and browser reference

This file supports `native-platform-validation`. It covers real login, browser isolation, post-login proof and secret handling.

## 1. Preconditions

- The owner approved the account and the environment.
- The login uses a temporary independent profile, not the owner's daily browser profile.
- The profile directory is outside the repository and is removed or isolated after the run.
- The agent never receives or records the password, the one-time code or the cookie value.
- The real service is not a production account unless the owner approved field acceptance.

## 2. Login handoff

1. Open the real login page in the isolated browser with `browser` or `ego-browser`.
2. Ask the owner to complete the scan, the password, the one-time code or the captcha. The owner completes the secret step. The agent does not type a password, one-time code or recovery code.
3. Record the account label, the login start and end in UTC, the browser build and the profile label. Do not record the secret.
4. Close the browser after the login.
5. Start a new process and call the API or the product command that needs the session. This proves the session persisted without the browser.
6. Record the new-process command, the exit code and the decisive output. If the call fails, record the failure and do not claim a login.

## 3. Native app

- Use `huashu-mac-use` to capture the window, click, type and read the UI state.
- Use `visual-qa` to review a screenshot when the claim is visual.
- If the native app has no automation surface, use the CLI path and mark the GUI claim `UNVERIFIED`.
- Do not take a screenshot that contains a secret, a cookie, a token or a private message. Redact or crop before storing.

## 4. Browser evidence

- Screenshot the page or the result after the action, not only the login form.
- Record the URL origin, not the full URL with a query token.
- Record the browser version and the profile label.
- If the login requires 2FA, record the handoff time and the owner's completion, not the code.
- If the browser closes or the session expires, record the failure and mark the claim `UNVERIFIED`.

## 5. Secret handling

- Never write a cookie, token, session id, authorization header, password or recovery code in the record.
- Never paste a cookie jar or a profile archive into the repository.
- Never store a screenshot with a visible secret.
- Use `<redacted>` and `<account-label>` in the record.
- If a secret was exposed, stop, report the exposure, and ask the owner to rotate the credential through the approved process.

## 6. Field acceptance

- The owner performs the real login or the real device action.
- The agent prepares the command, the environment and the record.
- The agent records only what the owner confirms or what the artifact shows.
- The owner's acceptance is not the agent's `PROVEN`. Label it `field` and name the owner.
