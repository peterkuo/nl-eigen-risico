# NL Eigen Risico Break-Even (`nl-eigen-risico`)

**Live App** (pending GH publication): https://peterkuo.github.io/nl-eigen-risico/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable deductible break-even calculator for adults on Dutch mandatory health insurance (*Basisverzekering*, `NL` region only). Compares the €385 mandatory deductible (*verplicht eigen risico*) against raising your voluntary deductible (*vrijwillig eigen risico*, +€100 to +€500, up to €885 total) in exchange for a monthly premium discount (*premiekorting*).

> **Disclaimer**: For local personal estimation only — not official financial, tax, medical, or legal advice. Models Netherlands Basisverzekering 2025–2026 rules (€385 mandatory deductible; GP/*huisarts*, maternity care, and district nursing are exempt from eigen risico).

## Features

- **Exact Break-Even Care Threshold**: Instantly shows the annual qualifying care threshold (`€385 + annual discount`) where voluntary deductible stops saving money, alongside net gain/loss at your expected care cost, max upside, max downside risk, and payback years.
- **All 5 Official Dutch Tiers**: Switch between `+€100 (€485)` and `+€500 (€885)` voluntary deductible steps, adjust your insurer's monthly discount (`€/mo`), and test quick care scenarios (`€0 / €250 / €600 / €950`).
- **Interactive Break-Even Chart**: Pure inline SVG chart (`€0–€1,100` care) showing green savings vs. red loss zones and an interactive scrubber (`#inspectCare`) with per-tier breakdown.
- **100% Local & Offline**: Preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Dutch (`nl`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`NL`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nl-eigen-risico/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
