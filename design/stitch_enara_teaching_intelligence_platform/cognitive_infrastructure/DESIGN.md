---
name: Cognitive Infrastructure
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1b1b1b'
  on-surface-variant: '#424752'
  inverse-surface: '#303030'
  inverse-on-surface: '#f1f1f1'
  outline: '#727783'
  outline-variant: '#c2c6d4'
  surface-tint: '#175db3'
  primary: '#003d7f'
  on-primary: '#ffffff'
  primary-container: '#0054aa'
  on-primary-container: '#b2ccff'
  inverse-primary: '#aac7ff'
  secondary: '#005ac3'
  on-secondary: '#ffffff'
  secondary-container: '#5391ff'
  on-secondary-container: '#002a62'
  tertiary: '#705d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#c8a900'
  on-tertiary-container: '#4b3e00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d7e3ff'
  primary-fixed-dim: '#aac7ff'
  on-primary-fixed: '#001b3e'
  on-primary-fixed-variant: '#00458e'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#aec6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#ffe16d'
  tertiary-fixed-dim: '#e8c404'
  on-tertiary-fixed: '#221b00'
  on-tertiary-fixed-variant: '#544600'
  background: '#f9f9f9'
  on-background: '#1b1b1b'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-technical:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
  arabic-headline:
    fontFamily: Cairo
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.4'
  arabic-body:
    fontFamily: Cairo
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  section-gap-desktop: 120px
  section-gap-mobile: 64px
  grid-gutter: 24px
  container-max: 1280px
---

## Brand & Style
The design system is engineered for "Infrastructure-grade UI," communicating the robustness of a B2B platform with the intelligence of an AI-first educator. The aesthetic balances **Corporate Modernism** with **Editorial Precision**. It aims to evoke a sense of high-level security, academic authority, and technological sophistication.

The visual narrative is driven by "The Aperture"—a motif derived from the 4-petal logo—representing focus and clarity. This is manifested through subtle grid-line overlays, large-scale typography, and a "Glass-on-Grid" layer logic where functional elements sit on top of a disciplined structural framework.

**Key Visual Principles:**
- **Controlled Radiance:** Use light blue and yellow as "signals" or "highlights" against a primary deep blue and white canvas.
- **Architectural Layouts:** Heavy use of whitespace and alignment to a strict 12-column grid to imply stability.
- **Bi-Directional First:** Design with RTL (Arabic) as a primary consideration, ensuring visual weight is balanced when flipped.

## Colors
The palette is rooted in "Ink Black" and "Primary Blue" to establish institutional trust. 

- **Primary Blue (#0054AA):** Used for structural elements, headers, and primary actions.
- **Accent Blue (#216BD8):** Used for interactive states and focus indicators.
- **Highlight Yellow (#F0CB15):** Reserved strictly for "Intelligence Signals"—AI insights, new notifications, or key conversion CTAs. Use sparingly to maintain a premium feel.
- **Light Blue (#D4E7FB):** Utilized for large surface backgrounds or subtle section dividers to reduce visual fatigue.
- **Ink Black (#000000):** Applied to typography and high-contrast borders for a crisp, editorial finish.

## Typography
The typography system is multi-layered to handle technical data and marketing prose simultaneously.

- **Inter:** The workhorse for all English text. High-scale display weights should use negative letter-spacing for a "tight" editorial look.
- **Cairo:** Carefully paired with Inter to ensure similar X-heights. Used for all Arabic localization.
- **JetBrains Mono:** Used for "Metadata Layers"—timestamps, version numbers, API status, and technical labels. This adds a layer of "engineered precision" to the UI.

## Layout & Spacing
This design system utilizes a **12-column fixed grid** for desktop and a **4-column fluid grid** for mobile.

- **Vertical Rhythm:** Built on an 8px base unit. Component heights should always be multiples of 8.
- **The "Technical Margin":** Dashboard previews and comparison tables should use a 1px "Ink Black" border with 24px internal padding.
- **RTL Readiness:** All layouts must be built using logical properties (padding-inline, margin-inline) to ensure seamless transition between English and Arabic.

## Elevation & Depth
Depth is created through **Layered Flatness** rather than heavy shadows.

- **Surface 0 (Base):** White or Light Blue (#D4E7FB).
- **Surface 1 (Cards):** White background with a 1px #000000 border at 10% opacity.
- **Surface 2 (Active/Floating):** Subtle, large-radius shadow (Blur: 40px, Y: 20px, Color: #0054AA at 5% opacity).
- **Glass Effect:** Used for the primary navigation bar. A 20px backdrop blur with a 70% opacity White background and a 1px bottom border.

## Shapes
In line with the "Infrastructure" theme, the design system favors sharp and professional corners. 

- **Standard Radius:** 4px (Soft) for buttons and inputs.
- **Container Radius:** 8px for cards and dashboard panels.
- **Iconography:** Use a 2px stroke weight. Icons should be geometric and avoid overly rounded terminals.
- **Geometric Motifs:** Use the 4-petal "Aperture" shape as a masking tool for imagery or as a subtle watermark in the background of hero sections.

## Components

### Navigation
- **Top Bar:** Fixed height 80px. Features the logo on start, links centered.
- **CTAs:** "Ask ENARA" is a secondary button (Ghost style); "Request a Demo" is a Primary Blue filled button.

### Interactive AI Avatar
- A central hero element. The avatar should be framed within a "four-petal" geometric mask. Use a subtle gradient glow (#D4E7FB to #FFFFFF) behind the avatar to signify "Intelligence activity."

### Comparison Tables
- Use "Ink Black" for header rows with White text.
- Alternate row colors with Light Blue (#D4E7FB) at 30% opacity.
- Use Highlight Yellow for the "ENARA Advantage" column to draw the eye.

### Input Fields
- 1px #000000 borders. Focus state transitions to Primary Blue (#0054AA) with a 2px outer glow.
- Labels use JetBrains Mono for a technical, precise feel.

### Dashboard Previews
- Use "skeletal" representations of data.
- High-contrast line charts using Primary and Accent Blues.
- Yellow is used only for "Critical Insights" or "AI Predictions."