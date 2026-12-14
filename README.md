# LatheLab — HCI edition

An AI-enhanced educational CNC lathe backplotter for TSM 2400, extending the original Lathe G-code Visualizer for an HCI design project. Version 3 validates modal spindle and feed state before cutting; version 2 added a separate full-source recovery review. Strict playback remains limited to the valid prefix of the program. This is an educational preview, not a CNC controller or safety validator.

## Run or deploy

- To try the rule-based version locally, extract the ZIP and double-click `index.html`. Keep all JavaScript/CSS/HTML source files alongside each other (see the file map below).
- Alternatively, run `python -m http.server 8000` from this folder and open `http://localhost:8000`.
- For GitHub Pages, use the separate HCI repository [JerseyVT/Lathe_AI_Visualizer](https://github.com/JerseyVT/Lathe_AI_Visualizer), upload or replace all files from the extracted folder to its root (not inside an additional nested folder), commit to `main`, then open **Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save**. Open [the HCI site](https://jerseyvt.github.io/Lathe_AI_Visualizer/) after GitHub deploys the update. Do not overwrite the original class repository.
- No npm installation, build step, server, or API key is required for the offline tutor. GitHub Pages provides HTTPS for supported browser AI.

## What is genuinely AI?

The default Explain, Review, Practice and offline Ask AI responses are deterministic: a glossary and deterministic parser diagnostics. They do **not** use a trained model. The optional **Ask AI → Enable browser AI** path invokes the browser's actual on-device `LanguageModel` Prompt API (Gemini Nano in supported desktop Chrome). It uses a real generative model, not scripted responses. Availability depends on Chrome version, browser policies, supported hardware, language, and model download. Try a current supported desktop Chrome over HTTPS; Firefox and many other browsers do not implement this API. The first setup may download a large model. If unavailable or a request fails, the UI identifies the rule-based fallback. The application has no remote AI endpoint. See [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) and [hardware requirements](https://developer.chrome.com/docs/ai/get-started).

The model receives the selected source line, nearby source, up to five parser findings, selected state, explanation preferences and question. It does not edit code or operate equipment. The app makes no external AI requests, has no analytics, and does not persist chat or feedback. Chrome manages model installation and its browser services independently. The feedback buttons record only the current UI selection, not a dataset or training signal. The practice quiz is selected from commands in current source; explanations are self-selected levels, not automatic learner modeling.

## Features

- Original X/Z backplot, stock/chuck schematic, input, playback, line highlighting, readouts, zoom and NC export.
- Explain: follows the simulated source block or inspects a manually chosen source line, with modal motion context, three explanation levels, and hints-first/reveal controls.
- Review: scans the complete source, marks errors/warnings/notes in the editor, links to the exact source line without changing playback, and shows a blocking-line notice. Recovery skips invalid blocks and continues using the last recoverable state; later findings are labeled review-only, not executed or verified. The multiple-error example demonstrates missing F, missing arc geometry, integer coordinate notation and negative feed. The original sample also reports a schematic rapid-path check; neither sample is a verified machining program.
- Practice: multiple-choice questions selected from the current source, instant feedback and session score.
- Ask AI: offline glossary chat and optional on-device generative chat, source labels, cancellation, clear chat and graceful fallback.
- Hide tutor: returns to two-panel simulator. No automatic code changes or machine actions.

## HCI demonstration (3–5 minutes)

1. Introduce the original student tool and the problem: novice learners may see a path without understanding the code or the meaning of a warning.
2. Step through the sample to the first G01, show linked explanations, choose Hints first and reveal the explanation. Demonstrate learner control and reduced cognitive effort.
3. Open Review and load the multiple-error example (after saving any work). Show how the original parser stops and how the tutor explains the source line; distinguish deterministic findings from AI suggestions.
4. Open Practice and answer one question. Show feedback rather than automatic correction.
5. Open Ask AI, enable browser AI on a compatible device beforehand, and ask a conceptual question. Show the generated label and safety caveat. If unsupported, honestly demonstrate the offline mode and explain that real model inference is optional and untested on that device.
6. Hide the tutor to illustrate user agency. Discuss the limitations and a possible future evaluation using student comprehension, task time, usability ratings and trust calibration; do not claim those outcomes have been measured.

## Modal cutting rules (V3)

Positive S and F values can be inherited from previous valid blocks. M03/M04 must establish a running spindle, and M05 clears that state; G50 S only sets a limit. The parser checks these prerequisites before actual G01/G02/G03 feed moves, including inherited motion. A missing prerequisite blocks playback but full-source review continues using the last recoverable state. No default feed or spindle speed is invented. These are preview rules, not a claim about every Haas control setting.

## Safety and limitations

The underlying parser is deliberately limited to a subset of Haas-style two-axis lathe G-code and classroom rules. Unsupported commands can halt interpretation; coordinate systems, offsets, real tool geometry, actual machine home, controller settings, removed stock, cutting physics and collision envelopes are incomplete or unavailable. Neither absence of parser errors nor a model response makes a program safe to run. The model can hallucinate. Verify with course material, instructor, controller graphics and physical setup before machining. Hints do not constitute corrected machining instructions. No model output is automatically applied.

## File map

- `index.html`, `style.css`: original application layout with tutor interface and responsive additions.
- `parser.js`: modal cutting prerequisites and strict playback plus separate recovery review with first-block tracking.
- `app.js`: original simulator plus a small event/read interface for tutor synchronization and line inspection.
- `tutor-core.js`: deterministic command glossary, contextual explanations, warning hints and quiz selection.
- `tutor.js`: tutor UI and optional browser model integration.
- `test-tutor.cjs`: Node-based core assertions (`node test-tutor.cjs`).

## Verification

Version 3 adds Node assertions for inherited S/F, same-block setup, missing feed, missing or stopped spindle, G50 limits and recovery. Version 2 adds Node recovery assertions and Chromium checks for multiple errors, editor markers, inspection without advancing playback, editing/reset and mobile width. Earlier version: JavaScript syntax checks and Node core assertions; Chromium browser smoke test of the page with assets inlined because the test environment blocked localhost navigation; playback, hints/reveal, diagnostic demo, quiz, offline chat, hide/show, empty code and mobile width checked. A stubbed browser model verified enable/prompt/disable wiring; no live model download or real inference was tested. GitHub Pages deployment has not been performed. No classroom usability study was conducted.
