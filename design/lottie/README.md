# GenValue Labs mascots (Lottie)

NOVA, FORGE and SENTRY are authored as RML in `design/rive/genvalue-mascots/*.rml`
and converted to Lottie JSON by `build-mascots.mjs`:

```bash
node design/lottie/build-mascots.mjs
# -> public/animations/mascots/{nova,forge,sentry}.json
```

Edit the RML, then rerun the script. No Rive account or runtime is required.

## Segments

Each file is one timeline with markers:

| Marker      | Playback                                       |
| ----------- | ---------------------------------------------- |
| `idle`      | loops while not hovered                        |
| `hoverIn`   | plays once on hover, then chains to hoverLoop  |
| `hoverLoop` | loops while hovered                            |
| `hoverOut`  | eases back to the idle pose, then chains idle  |

`LabsMascotAnimation` (`src/components/layout/LabsMascots.tsx`) reads the markers
and drives them with `lottie-web`'s light canvas player. With
`prefers-reduced-motion` it shows frame 0 only. The current segment is exposed as
`data-phase` on the container for tests.

## Tuning

Glow strength: `GLOW_RINGS` / `GLOW_RING_OPACITY` in `build-mascots.mjs`.
