# Retrolinear

A retro parody landing page — that reimagines a modern
product site as if it had shipped in **1997**: Netscape window chrome, a scrolling
marquee, a dithered hero logo, a hit counter, a webring, and a floating paperclip
assistant. It’s a joke with no backend, every button is set dressing.

> **Parody / disclaimer.** Not affiliated with, sponsored by, or endorsed by
> Linear, Netscape, Microsoft, or any other company, product, or person
> referenced. All quotes and testimonials are fictional. All product names,
> logos, and brands belong to their respective owners and are used here for
> parody only.

## Project structure

```
index.html    markup and inline SVG art
styles.css    all styling
app.js        the paperclip assistant: idle lines, the "wizard", scroll triggers, hit counter
robots.txt    asks crawlers to stay away
```

Plain static HTML/CSS/JS — no build step and no dependencies.

## Accessibility & performance

- Aims for WCAG 2.1 AA: semantic landmarks, a skip link, sequential headings,
  keyboard support (arrow keys + `Escape` to dismiss the assistant), visible
  focus styles, and all text meeting AA contrast.
- Respects `prefers-reduced-motion` (marquee, blinking, and sway turn off).
- No web fonts or runtime dependencies; images are inline data URIs/SVG with
  set dimensions, and `app.js` is deferred.

> A low Lighthouse **SEO** score (~60s) is expected and intentional: the page
> ships `robots: noindex` and a `Disallow: /` robots.txt to keep crawlers away
> from the parody, and Lighthouse counts that against SEO by design. A high SEO
> score is fundamentally incompatible with blocking crawlers, so Performance,
> Accessibility, and Best Practices are the real targets. Tap targets are
> enlarged on touch/small screens for accessibility.

## License

Shared as a non-commercial parody and design experiment. If you reuse it, please
keep it non-commercial, keep the parody spirit, and leave the disclaimer in place.
