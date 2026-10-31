# Kalpravah Studio recreation

A standalone, responsive static recreation of the supplied interior-studio reference.

Open `index.html` in a browser, or serve this directory with any static server:

```sh
python3 -m http.server 4173 --directory /path/to/kalpravah-studio
```

Then visit `http://localhost:4173`.

Included interactions:

- Original percentage loading introduction
- Architectural page passages, native cross-document transitions where available, and a plaster-wall fallback
- Photograph-to-case-study transitions in supporting browsers
- Sticky navigation, mobile menu, and smooth anchor scrolling
- Selected-work project grid and a working portfolio carousel
- Responsive desktop/mobile layouts and scroll-reveal motion
- Placeholder feedback for WhatsApp and enquiry calls to action

The optional page-transition layer lives in `motion.css` and `motion.js`. It adds no animation dependencies, respects reduced-motion settings, and preserves normal links, page content, and enquiry forms. The experimental gate-opening home entrance is removed; the original percentage loading introduction is restored. Open the site through a local HTTP server to review page transitions; native cross-document transitions require same-origin pages.

The photographs and logo intentionally reference the supplied public site so the visual match can be assessed. Replace the image URLs in `script.js` and `index.html` with licensed project assets before production deployment.
