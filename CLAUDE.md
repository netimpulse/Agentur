# CLAUDE.md – Kontur (Shopify Agentur-Theme)

> Diese Datei wird bei jeder Claude-Code-Session automatisch geladen.
> Sie ist das Gedächtnis des Projekts: Architektur, Konventionen und vor allem
> der Abhängigkeits-Log, damit Claude beim Bauen eines Teils weiß, was später
> daran hängt.

---

## ⚠️ MEMORY-PFLEGE – IMMER BEFOLGEN

Diese Regel hat hohe Priorität. Befolge sie bei JEDER Code-Änderung.

**Nach jedem implementierten oder geänderten Feature gilt:**

1. Prüfe, ob das Feature mit anderen Theme-Teilen zusammenhängt
   (Kundenkonto, Metafields, Header, Cart, Checkout, Routes, globale JS/CSS).
2. Falls ja: trage es SOFORT unter `## Architektur & Abhängigkeiten` ein –
   bevor du die Aufgabe als erledigt meldest.
3. Aktualisiere bestehende Einträge, wenn sich eine Abhängigkeit ändert.
   Lösche nichts, was noch im Code aktiv ist.
4. Pro Eintrag dokumentierst du AUSFÜHRLICH:
   - **Feature** – Name
   - **Dateien** – betroffene Sections/Snippets/Assets (mit Pfad)
   - **Hängt an** – Objekte, Metafields, Routes, globale Funktionen
   - **Wird genutzt von** – welche anderen Teile darauf zugreifen (müssen)
   - **Offen / To-do** – noch fehlende Anbindungen oder Risiken
   - **Stand** – Datum der letzten Änderung
5. Wenn etwas eine spätere Anbindung erfordert, die noch nicht existiert,
   notiere sie unter `## Offene Abhängigkeiten (To-do)`, damit sie nicht
   vergessen wird.

Bei Unsicherheit, ob etwas eingetragen werden soll: lieber eintragen.

---

## Projekt-Überblick

- **Plattform:** Shopify (Online Store 2.0 / Liquid, Theme-Blocks-Architektur)
- **Theme-Name:** Kontur (v1.0.0, Autor: NetImpulse)
- **Theme-Basis:** Shopify Skeleton → komplett ausgebautes Agentur-Theme
- **Zweck:** Verkaufsfertiges Theme für Agenturen (Webdesign-, Marketing-,
  Branding-, Kreativ-Agenturen). Theme-Store-Qualität angestrebt.
- **Designrichtung:** „Editorial Brutalism" – Off-White/Ink/Acid-Palette,
  Anton-Display-Typo + Space-Mono-Akzent, Hairline-Borders, Marquees,
  Cursor-Hover-Previews, Grain-Overlay, nummerierte Section-Labels.

## Konventionen

- CSS wird pro Section/Block gescoped über `{% stylesheet %}`-Tags
  (BEM, Klassenpräfix `block-*`, `main-*`, `site-*`). Geteilte Primitives
  (Buttons, Forms, .band-Grid, .hover-preview, .quantity-stepper, Marquee,
  Reveal) liegen in `assets/critical.css`.
- Keine Inline-Styles außer CSS-Custom-Properties via `style="--var: …"`.
- **Theme-Blocks** (`blocks/*.liquid`) für alle Inhaltskomponenten; private
  Child-Blocks mit Unterstrich-Präfix (`_service`, `_logo`, …).
- Komponenten-Blocks rendern als „Band": Root
  `<div class="band color-{{ scheme.id }}" style="--band-pt/--band-pb">`,
  volle Breite via Grid `1/-1`, Inhalt in der Content-Spalte.
- Farbschemata über `color_scheme_group` (`scheme-1` Paper … `scheme-5` White);
  jede Band-/Main-Section hat `color_scheme`-Setting. Keine separaten
  bg/text-Color-Settings daneben.
- Alle Texte über `{{ '…' | t }}` bzw. `t:`-Keys; Basissprache EN
  (`en.default.json` / `en.default.schema.json`), DE vollständig gepflegt
  (`de.json` / `de.schema.json`). Demo-Inhalte stecken als `t:defaults.*`
  in den Schema-Locales.
- **WICHTIG (gelernt):** `t:`-Keys werden in `templates/*.json` NICHT
  aufgelöst – dort nur Literale (EN). In Schema-`default`s und `presets`
  funktionieren `t:`-Keys. `{% content_for 'blocks' %}` darf pro Datei nur
  EINMAL vorkommen. `visible_if` ist auf Resource-Settings (blog, collection)
  nicht erlaubt.
- JS: ein Bundle `assets/theme.js` (defer), Custom Elements
  (`count-up`, `sticky-header`, `hover-reveal`, `logo-marquee`, `local-time`,
  `quantity-input`, `variant-picker`), `prefers-reduced-motion` überall
  respektiert, Theme-Editor-Events behandelt.
- Validierung vor jedem Push: `shopify theme check` (muss 0 Offenses sein)
  + Visual QA (Playwright) via shopify-visual-qa Skill.

---

## Architektur & Abhängigkeiten

### Design-System / Foundation
- **Dateien:** `assets/critical.css`, `snippets/css-variables.liquid`,
  `config/settings_schema.json`, `config/settings_data.json`,
  `layout/theme.liquid`, `layout/password.liquid`
- **Hängt an:** `settings.color_schemes` (5 Schemata geseedet),
  3 Font-Picker (`type_primary_font` archivo_n4, `type_display_font` anton_n4,
  `type_accent_font` space_mono_n4), Layout-/Button-/Effekt-Settings.
- **Wird genutzt von:** ALLEN Sections/Blocks (Tokens `--color-*`, `--font-*`,
  `--band-*`, `--content-grid`, `.band`, `.eyebrow`, `.btn`, `.pill`,
  `.hover-preview`, `.quantity-stepper`, `.reveal`, Marquee-Keyframes).
- **Offen / To-do:** –
- **Stand:** 2026-06-11

### Theme-Blocks (Komponenten-Bibliothek)
- **Dateien:** `blocks/hero|marquee|cta|heading|text|button|image|video|spacer|
  divider|group|services|portfolio|team|testimonials|process|stats|faq|
  logo-list|media-text|contact-form|blog-posts|featured-products|newsletter.liquid`
  + private Children `_service|_project|_team-member|_testimonial|
  _process-step|_stat|_faq-item|_logo.liquid`
- **Hängt an:** Snippets `block-heading`, `button`, `icon`, `case-card`,
  `article-card`, `product-card`, `price`, `social-icons`; JS-Custom-Elements
  in `theme.js`; CSS-Counter für Nummerierung (services/process).
- **Wird genutzt von:** Canvas-Section `sections/section.liquid` (@theme) und
  allen Page-Compositions; `index.json` + `page.*.json`-Templates.
- **Offen / To-do:** –
- **Stand:** 2026-06-11

### Page-Compositions (fertige Seiten als Section-Presets)
- **Dateien:** `sections/landing-page|about-page|services-page|work-page|
  case-study-page|contact-page|team-page.liquid` (Body = nur
  `{% content_for 'blocks' %}`, kompletter Block-Baum im Preset),
  Kategorie „Komplette Seiten" im Section-Picker.
- **Hängt an:** allen Theme-Blocks; `t:defaults.*` in Schema-Locales.
- **Wird genutzt von:** Templates `index.json`, `page.about.json`,
  `page.services.json`, `page.work.json`, `page.contact.json`,
  `page.team.json`, `page.case-study.json`, `blog.case-studies.json`.
- **Offen / To-do:** Pages im Admin anlegen und Templates zuweisen (s. unten).
- **Stand:** 2026-06-11

### Portfolio / Case Studies
- **Dateien:** `blocks/portfolio.liquid` (+ `_project`),
  `snippets/case-card.liquid`, `sections/case-study.liquid`,
  `templates/article.case-study.json`, `templates/blog.case-studies.json`,
  `templates/page.work.json`
- **Hängt an:**
  - Global-Setting `settings.case_study_blog` (Blog-Picker, Fallback für
    Portfolio-Block im Blog-Modus)
  - Artikel-Metafields Namespace `custom`: `client`, `industry`, `year`,
    `services`, `website` (alle optional; Fallbacks: Tags = Leistungen,
    Publish-Jahr = Jahr)
  - `blog.next_article` für „Nächstes Projekt"-Teaser
- **Wird genutzt von:** Landing Page (Portfolio-Band), Work-Page,
  blog.case-studies-Template.
- **Offen / To-do:** Blog + Metafield-Definitionen im Admin anlegen (s. unten).
- **Stand:** 2026-06-11

### Header
- **Dateien:** `sections/header.liquid`, `sections/header-group.json`,
  `sections/announcement-bar.liquid`, JS `sticky-header` + Drawer-Handling
  in `theme.js`
- **Hängt an:** Menü `main-menu` (Default), `settings.logo`/`logo_width`,
  Routes (`root_url`, `search_url`, `cart_url`), `cart.item_count`,
  `<shopify-account>`-Web-Component (Kundenkonto, Toggle `show_account`),
  CSS-Var `--header-height` (critical.css, von Hero/FAQ/Product-Sticky genutzt).
- **Wird genutzt von:** Sticky-Offsets in product/faq/cart-Summary;
  Hero `full_height` rechnet mit `--header-height`.
- **Offen / To-do:** Kontakt-CTA-Link (`button_link`) im Customizer auf die
  Kontakt-Page setzen, sobald sie existiert.
- **Stand:** 2026-06-11

### Footer
- **Dateien:** `sections/footer.liquid`, `sections/footer-group.json`
- **Hängt an:** Blocks (menu/text/contact/newsletter/@app), `legal_menu`
  (Link-List für Impressum/Datenschutz/AGB – DE-Pflicht), Newsletter über
  `{% form 'customer' %}` (Tag „newsletter"), `<local-time>`-JS-Uhr
  (`timezone`-Setting), Social-Links aus Theme-Settings,
  `shop.enabled_payment_types`.
- **Wird genutzt von:** jeder Seite (footer-group).
- **Offen / To-do:** Menüs `footer` + Legal-Menü im Admin anlegen (s. unten).
- **Stand:** 2026-06-11

### Commerce-Kern (produktisierte Agentur-Leistungen)
- **Dateien:** `sections/product|collection|collections|cart|search.liquid`,
  `blocks/featured-products.liquid`, `snippets/product-card|price.liquid`,
  `variant-picker`/`quantity-input`-JS
- **Hängt an:** Produkt nil-safe (Editor-Preview), `product.media`
  (Video/3D via media_type-Switch), Cart-Form `updates[]` mit Auto-Submit
  bei Mengenänderung, Sort-Select Auto-Submit.
- **Wird genutzt von:** Services-Page (featured-products-Band), Header-Cart.
- **Offen / To-do:** Demo-Produkte („Brand Audit", „Workshop", …) im
  Zielshop anlegen, Collection zuweisen.
- **Stand:** 2026-06-11

### Rechtsseiten / Legal (DE-Pflicht)
- **Dateien:** `sections/page.liquid` (width: narrow), `templates/page.legal.json`
- **Hängt an:** Footer-`legal_menu`; Pages im Admin.
- **Wird genutzt von:** Impressum, Datenschutz, AGB, Widerruf.
- **Offen / To-do:** Pages anlegen + Template `page.legal` zuweisen (s. unten).
- **Stand:** 2026-06-11

### Visual-QA-Infrastruktur
- **Dateien:** `tests/_base.spec.ts` (vervollständigt – war im Repo
  abgeschnitten), `tests/blocks/agency-theme.spec.ts`,
  `playwright.config.ts` (ignoreHTTPSErrors für Sandbox-Proxy, mobile =
  Pixel 7/Chromium), `tests/global-setup.ts` (ignoreHTTPSErrors),
  `shopify.theme.toml` (QA-Theme 162869444844 im Handwerker-Store)
- **Stand:** 2026-06-11 – 21/21 Tests grün, `shopify theme check` 0 Offenses.

---

## Offene Abhängigkeiten (To-do)

> Geplante Verbindungen, die noch nicht im Code existieren.

- [ ] Hero-/Portfolio-/Team-Demo-BILDER: Templates und Presets nutzen bewusst
      Platzhalter (`placeholder_svg_tag`). Für den Verkauf: Demo-Bilder in den
      Customizer-Presets des Zielshops setzen.
- [ ] Cart aktuell mit Full-Page-Reload (Form-Submit). Optionaler Ausbau:
      AJAX-Line-Updates über `/cart/change.js` + Section Rendering API.
- [ ] Blog-Pagination im Portfolio-Block (Blog-Modus zeigt max. 12 über
      `limit`; echte Pagination nur im blog-Template).

## ⚠️ ADMIN-SETUP IM ZIELSHOP (sobald MCP-Verbindung zum richtigen Shop steht)

> Im aktuell verbundenen Handwerker-Store NICHTS davon ausführen –
> der dient nur als QA-Sandbox (Test-Theme #162869444844).

1. **Pages anlegen** (Online Store → Pages) und Template zuweisen:
   - „Über uns" → Template `page.about`
   - „Leistungen" → `page.services`
   - „Arbeiten"/„Portfolio" → `page.work`
   - „Team" → `page.team`
   - „Kontakt" → `page.contact`
   - „Impressum", „Datenschutz", „AGB", „Widerruf" → `page.legal`
   - Optional Demo-Case-Study als Page → `page.case-study`
2. **Menüs anlegen** (Navigation):
   - `main-menu`: Leistungen, Arbeiten, Über uns, Insights, Kontakt
   - `footer`: Hauptseiten-Links
   - Legal-Menü (z. B. Handle `legal`): Impressum, Datenschutz, AGB, Widerruf
     → im Footer-Setting `legal_menu` auswählen
3. **Blogs anlegen:**
   - Blog „Projekte" (Case Studies) → in Theme-Settings → „Case Studies"
     als `case_study_blog` wählen; Beiträgen Template `article.case-study`
     zuweisen; Blog selbst Template `blog.case-studies`
   - Blog „News"/„Insights" für den Blog-Posts-Block (Landing Page erwartet
     Handle `news` oder im Block umstellen)
4. **Metafield-Definitionen** (Einstellungen → Benutzerdefinierte Daten →
   Blog-Beiträge), Namespace `custom`:
   - `client` (einzeiliger Text), `industry` (einzeiliger Text),
     `year` (einzeiliger Text), `services` (Liste einzeiliger Text),
     `website` (URL)
5. **Demo-Produkte** für produktisierte Leistungen + Collection anlegen,
   in `featured-products`-Block der Services-Page verknüpfen.
6. **Theme-Settings füllen:** Logo, Favicon, Social-Links, Kontaktdaten im
   Kontaktformular-Block, Footer-CTA-E-Mail, Standort/Zeitzone.
7. **Customizer-Feinschliff:** Header-CTA auf /pages/kontakt verlinken,
   Announcement-Bar-Section bei Bedarf in der Header-Gruppe ergänzen.

---

## Metafields & Namespaces (Referenz)

| Namespace.Key | Typ | Verwendung |
|---|---|---|
| `custom.client` (article) | single_line_text | Case Study: Kundenname (Karten + Detail-Faktentabelle) |
| `custom.industry` (article) | single_line_text | Case Study: Branche |
| `custom.year` (article) | single_line_text | Case Study: Jahr (Fallback: Publish-Datum) |
| `custom.services` (article) | list.single_line_text | Case Study: Leistungen (Fallback: Artikel-Tags) |
| `custom.website` (article) | url | Case Study: Live-URL |
