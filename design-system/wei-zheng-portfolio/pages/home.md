# Home page override (Wei Zheng portfolio)

Overrides MASTER.md for the single-page portfolio. MASTER (Swiss / industrial grey + safety orange, Archivo + Space Grotesk) was generated
from the query "developer portfolio immersive 3D engineering hardware". A retry with "personal portfolio developer dark immersive 3D" returned
Brutalism + Caveat/Quicksand, a poor fit for a senior hardware/software engineer, so it was not adopted. This file records the deliberate deviations.

## Keep from MASTER
- Typography: Space Grotesk (display/headings) + Archivo (body), self-hosted via @fontsource-variable.
- Industrial, functional, high-contrast; sharp shadows if any; 200-250ms hover; GSAP hover magnetism (motion 8/10), with reduced-motion neutral state.
- Pre-delivery checklist items.

## Override: soft clay pastel palette (v2, 2026-12-07, after Wei shared clay-style references and his avatar)
Light theme, close to MASTER's light base + bold orange accent, tuned to the avatar's periwinkle backdrop.
| Role | Hex | Token |
|---|---|---|
| Page / stage background (periwinkle) | #B3BFE9 | --color-sky |
| Panel surface (cream) | #FBF6EC | --color-paper |
| Tag surface | #F1EADC | --color-paper-2 |
| Border on cream | #D8CDB8 | --color-line |
| Foreground (navy) | #18213F | --color-ink |
| Muted foreground (passes 4.5:1 on periwinkle and cream) | #3A4570 | --color-muted |
| Accent / CTA background (bold orange) | #F26B1D | --color-accent |
| Text on accent | #18213F | --color-on-accent |
| Orange text on cream | #B4410A | --color-accent-ink |
| Signal glow green (3D only) | #1FAE55 | (scene only) |

Lighting: hemisphere white/periwinkle + warm key + cool fill, no tone mapping (true pastel), matte (roughness ~0.7-0.9, metalness 0) clay materials, rounded boxes.
Hero (v3): apps-on-Android diorama. A clay smartphone with a simple app UI stands on a stack of five cream slabs (Apps, Framework, System services / HAL, Linux kernel, Bootloader) with green pulses rising through them; floating app cards react to the pointer; Wei's laptop-holding avatar stands beside the stack as a camera-facing billboard with pointer tilt and a soft contact shadow; a green dashed bezier runs from his laptop screen to the phone; the satellite overhead keeps its orange dashed downlink to the phone.

## Override: pattern
Scroll-triggered storytelling over one fixed WebGL scene (camera travels from the stack up to the orbit as you scroll). Narrative must read fully without the scene;
scroll-scrub and auto-motion are off under prefers-reduced-motion.
