# Mohammad Elshaer

[View the portfolio](https://melshae2.github.io/) · [Explore the projects](https://melshae2.github.io/#work) · [Try Jarvis](https://melshae2.github.io/#building)

I build tools for investigating cloud incidents and controlling what AI agents can do. This site lets you try the ideas behind five of my projects in the browser.

## What to try

- **Aegis** walks through an investigation using AWS logs.
- **Warden** shows what happens when an AI agent requests a security check outside its permissions.
- **Hifz** shows how I practice Quran memorization by repetition. The text in its screenshot is from the [Tanzil Project](https://tanzil.net).
- **DevSecOps Pipeline** shows how I decide which findings should stop a release.
- **Cert Buddy** shows how missed practice-exam questions are grouped by topic.

## The Forge

Choose **Jarvis** in [The Forge](https://melshae2.github.io/#building). Type “Tell me about Aegis,” then “What tools does it use?” Try “Open the Warden demo” or “Switch to ring.”

This prototype uses the portfolio's project data and a small set of commands. It runs without an AI API key. You can rotate the model with a drag or the arrow keys. Tap it or press Enter to change its shape. Voice input is optional and depends on browser support. Your browser may send audio to its speech service.

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The site uses HTML, CSS, JavaScript and Canvas. There is no build step.

Project content lives in `projects.js`. The case studies and examples live in `site.js`. The Forge loads `forge.js` when it comes into view. GitHub Pages serves the root of `main`.
