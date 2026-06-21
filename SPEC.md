# SPEC — Simple Web Timer

## 1. Goal
A single-screen web timer that counts elapsed time in `mm:ss` and can be started, paused, and reset — built clean, with no extra features, and usable on mobile.

## 2. Screens

### Screen: Timer
- **Purpose**: Show elapsed time and let the user control it.
- **Layout**: Single full-viewport screen, content vertically and horizontally centered. Time display on top, button row directly below. The whole composition sits as one centered block; no header, no footer, no navigation.
- **Elements**:
  - **Time display** — large `mm:ss` text, monospaced digits (so digits don't shift width as they tick), centered.
  - **Button row** — three buttons in this order, left to right: `Start`, `Pause`, `Reset`. Equal sizing, horizontal row on all viewports.

## 3. States

### Screen-level states (the timer itself)
- **idle** — initial load. Display shows `00:00`. `Start` is enabled. `Pause` is disabled. `Reset` is disabled.
- **running** — timer is actively counting up. Display ticks once per second. `Start` is disabled. `Pause` is enabled. `Reset` is enabled.
- **paused** — timer stopped at a non-zero value, value frozen on display. `Start` is enabled (resumes from frozen value). `Pause` is disabled. `Reset` is enabled.

### Button visual states (apply to every button)
- **enabled / default** — full opacity, interactive.
- **hover** — subtle visual change (e.g. background tint) on devices that support hover.
- **active / pressed** — momentary pressed feedback on tap/click.
- **disabled** — reduced opacity, not interactive, no hover/active feedback, cursor indicates non-interactive.
- **focused** — visible keyboard focus ring on all buttons (accessibility baseline).

### Display states
- The time display has only one visual style across all screen states. It never shows a loading, error, or empty state — `00:00` IS the idle representation.

## 4. Behavior

### `Start` button
- **Trigger**: click / tap.
- **Outcome**:
  - From **idle** → screen state becomes **running**. Counting begins from `00:00`.
  - From **paused** → screen state becomes **running**. Counting resumes from the frozen value (does NOT reset to zero).
  - From **running** → no-op (button is disabled; see §5 for the underlying behavior decision).

### `Pause` button
- **Trigger**: click / tap.
- **Outcome**:
  - From **running** → screen state becomes **paused**. The current elapsed value freezes on display.
  - From **idle** or **paused** → button is disabled, no action.

### `Reset` button
- **Trigger**: click / tap.
- **Outcome**:
  - From **running** → screen state becomes **idle**. Display returns to `00:00`. Counting stops. (See §5.)
  - From **paused** → screen state becomes **idle**. Display returns to `00:00`.
  - From **idle** → button is disabled, no action.

### Display update
- **Trigger**: each tick while in **running** state.
- **Outcome**: display re-renders to show the current `mm:ss` value.

### Responsive behavior
- **Trigger**: viewport width change.
- **Outcome**: time display and buttons scale fluidly. On narrow viewports (phones, ~360px and up), the time text remains the dominant element and the three-button row stays horizontal, filling available width with comfortable tap targets (minimum 44×44px). On wider viewports the layout stays centered and does not stretch edge-to-edge.

## 5. Edge cases

- **Reset pressed while running** — Reset immediately stops the timer AND zeroes the display in a single action. State transitions directly from **running** to **idle**. No intermediate paused state, no confirmation prompt. The running tick is cancelled.
- **Start pressed while already running** — No-op. The `Start` button is disabled in the **running** state, so the click cannot fire. The underlying behavior contract is also no-op: a double-Start never restarts the counter and never adds extra ticks. (Decision: not "restart from zero", because reset is the explicit way to zero the timer; a stray double-tap on Start must never destroy the user's elapsed time.)
- **Timer accuracy and drift** — The visible display ticks once per second. Accuracy is wall-clock based: on each tick, elapsed time is computed as `(now - startTimestamp) + previouslyAccumulatedTime`, NOT by incrementing a counter. This means drift from `setInterval` jitter does not accumulate, and the displayed seconds always match real elapsed seconds within ~1 second.
- **Backgrounded tab / inactive tab** — Because elapsed time is computed from wall-clock timestamps (not from tick counts), when the user returns to the tab the display jumps to the correct current `mm:ss` on the next tick. The timer does not "lose" time while backgrounded.
- **Value exceeds 99:59 (mm:ss overflow)** — The display continues to count up past `99:59` into `100:00`, `101:00`, etc. The `mm` portion is allowed to grow beyond two digits; the layout accommodates this by being centered and scaling, not by clipping. The format remains `mm:ss` (no hours segment is introduced). The user is responsible for resetting; the timer does not auto-stop.
- **Rapid clicking of any button** — All button handlers are idempotent against their own state. Repeated clicks on an enabled button while it remains enabled produce only the single defined outcome (e.g. tapping Pause twice in quick succession still results in one transition to **paused**).

## 6. Out of scope

The following are explicitly NOT built:
- Persistence across page reload (refreshing the page returns to **idle** at `00:00`).
- Multiple simultaneous timers (exactly one timer per page).
- Hours segment / `hh:mm:ss` format (display is `mm:ss` and grows the `mm` digits past two when needed; see §5).
- Sound or audio cues.
- Browser notifications, system notifications, or any alerting.
- Keyboard shortcuts (Space to start/pause, etc.) — interaction is buttons only.
- Countdown / timer-to-zero mode — this is a count-UP timer only.
- Lap / split times.
- Saving, history, or sharing of past sessions.
- Dark mode toggle, theming, or settings of any kind.
- User accounts, login, or any backend.
