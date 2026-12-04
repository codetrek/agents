# Clear recording motion

<!-- Local copy: references outside the sample are rendered as text. -->

Author: Societas contributors
Status: draft
Issue: #11535
Upstream: Composer dictation; streaming transcription;
consumer delivery #10360

## Intent and exclusions

Make an active dictation recording immediately recognizable at the existing
composer button. The current whole-icon opacity pulse is too subtle. Use distinct
vertical movement rather than making the entire icon fade in and out.

This is one visual refinement for the shared web/Electron composer. It does not
change microphone acquisition, connection startup, recognition latency, consent,
Space or visit ownership, transcription, draft persistence, clipboard or Send.
It adds no separate stop/cancel button and no visible explanation. Native mobile
continues its existing operating-system dictation path.

## Presentation contract

Keep the same button, position, hit target, accessible name, focus behavior and
click-to-stop action. Only the existing `recording` phase renders the recording
indicator. The phase still begins on the actual recording callback, never on a
click, consent acceptance, provider readiness alone or a speculative timer.
Starting and finishing retain their current distinct feedback. Cancel, failure,
completion, backgrounding and unmount remove the recording indicator through the
existing state transitions.

Replace the uniform icon pulse with five rounded vertical bars in a fixed icon
box. Vary their heights out of phase with short, smooth repeating transforms;
keep them opaque, bounded inside the box and visually distinct throughout the
cycle. The button and adjacent controls must not move. Use existing semantic
foreground and active-background tokens, without a new status color or glow.
The icon is decorative: the existing button supplies its accessible name, and
individual bars must not create announcements or focus targets.

This is a recording-state animation, not an audio-level meter. Do not sample
audio, add an analyser, claim the bars respond to volume, or infer microphone
health from their movement. Actual microphone state remains authoritative.

Under `prefers-reduced-motion: reduce`, render a stationary unequal-height bar
symbol with the same active button treatment. Motion preferences apply when
changed during the session as well as at startup. Use CSS transforms and media
queries, not a JavaScript timer, animation loop or new dependency.

## Acceptance scenarios

1. **Delayed start.** Begin with an eligible idle composer and delay the existing
   recording callback. Activate dictation: no recording bars appear while
   starting. Deliver the callback: the existing control shows the moving bars.
   Offline component coverage proves the phase boundary; browser evidence proves
   the rendered transition without using a physical microphone.
2. **Visible motion.** With recording active, inspect multiple instants of the
   animation at normal composer size in light and dark themes. At least two bars
   have independently changing heights; the icon stays opaque, legible and
   contained, and button/adjacent-control bounds stay constant. Browser geometry
   checks and visually inspected frame captures qualify presentation, not audio
   recognition or the complete native product.
3. **Stop and cancel.** Activate the same button to stop; use Escape separately
   from the focused button and text field. Recording motion ends in the expected
   phase, finalization remains focusable as already specified, visible draft text
   remains, and no message is sent. Preserve existing late-result and cleanup
   regressions; this refinement must not change their contracts.
4. **Reduced motion.** Start recording with reduced motion and toggle the
   preference during recording. Bars remain recognizable and still whenever
   reduced motion is enabled, with no layout or accessible-name change. Verify
   in the browser in addition to checking the static component structure.
5. **Mac trial.** On the retained local trial, inspect the control at actual
   window scale and let the user operate the microphone. Preserve the current
   draft, login and configuration. Record the revision and the user's motion
   feedback separately from web fixture evidence and latency qualification.

## Side effects and telemetry

None: no schema, configuration, dependency, service, permission, persistent data,
new telemetry or audio processing is required. Existing content-free lifecycle
signals remain unchanged. Acceptance records contain revision, surface, theme,
motion preference and outcome, never audio, transcripts or account identifiers.

## Implementation unit and dependencies

Publish this compact design independently against main. One later implementation
PR contains the small recording indicator, its composer wiring, scoped styling
and regression coverage. Keep the existing component/AI presentation conventions;
do not introduce a generic animation framework or a capture-only product mode.

The implementation has a concrete source dependency on #10360's single-control
dictation phases and actions, which are absent from this design's main base. Use
that published source when needed, or main after it lands; do not copy the whole
consumer into this refinement. The design is a merge-order prerequisite, not a
reason to inherit unrelated source. Do not merge implementation before the design
and required consumer delivery. Preserve the consumer's unresolved review and
integration findings instead of duplicating its fixes.

Issue #11535 owns the visual, browser and Mac acceptance after delivery. Existing
composer unit coverage, the composer dictation browser scenario, and the retained
Mac trial are the acceptance destinations. Keep any environment limitation or
unexecuted scenario outstanding; a source review is not visual acceptance.
