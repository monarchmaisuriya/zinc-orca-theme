# zinc-orca-theme

Paseo's Zinc dark palette adapted for [Orca](https://orca.dev). Includes an app/editor theme and a matching 16-color terminal palette. Requires Orca 1.4.281 or later.

This is a theme-only plugin: no application modifications, runtime code, permissions, dependencies, or build step. It changes colors, not layout or typography.

## Install

```sh
orca plugin install monarchmaisuriya/zinc-orca-theme --json
```

In **Settings > Appearance**, select **Zinc** as the dark app theme and use dark appearance. Select **Zinc** separately in the terminal theme picker if you want the matching terminal palette.

Alternatively, clone this repository and install the local directory:

```sh
orca plugin install . --json
```

## Colors

| Role | Color |
| --- | --- |
| Rendered chat background | `#18181b` |
| Sidebar | `#131316` |
| Editor and terminal background | `#18181b` |
| Raised surfaces | `#1f1f22` |
| Selected surfaces | `#27272a` |
| Primary actions | `#e4e4e7` with dark text |
| Body text | `#fafafa` |
| Secondary text | `#a1a1aa` |

### Chat background adjustment

Stock Orca 1.4.281 mixes 5% foreground into the app background when painting dark chat. This theme supplies `--background: #0c0c0f` so that the rendered chat matches Paseo Zinc's `#18181b`. The result was checked using the installed Orca stylesheet and a browser pixel probe.

Orca does not expose a chat-only background token in this version. Other surfaces inheriting the app background may also darken; the explicitly defined sidebar, tab, editor, and terminal colors stay independent. Future Orca releases may change the derivation.

Syntax hues come from Paseo's shared dark highlighting palette. Git decorations use its status colors, while diff additions and deletions use its brighter diff colors. Terminal selection uses opaque `#464649`, the equivalent of 20% white over `#18181b`, for Orca compatibility.

## Limitations

- Dark theme only. Layout, fonts, spacing, composer geometry, and controls remain Orca's.
- Chat set to match the terminal can override app-theme chat colors. Sidebar appearance modes can also override theme colors.
- Terminal black and bright-black preserve the dark upstream palette; terminal applications may choose low-contrast color combinations.
- Contrast tests are not a full application accessibility audit.

## Verify

Node 24 or later is needed only for tests. No package installation is required.

```sh
npm test
orca plugin validate . --json
orca plugin inspect . --json
```

Tests cover the rendered chat-background calculation, palette mappings, terminal completeness, syntax hues, contrast, data-only packaging, and theme file limits.

## Undo

Select your previous app, editor, and terminal themes in Settings. To disable the Git-installed plugin:

```sh
orca plugin disable monarchmaisuriya.zinc --json
```

A local-folder installation uses `local.zinc` instead. Restore the previous terminal theme separately because Orca saves a copy of the selected terminal palette.

## Attribution

Adapted from [Paseo](https://github.com/getpaseo/paseo), copyright (c) 2025-present Mohamed Boudra, under Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

Palette inputs: `packages/app/src/styles/theme.ts` and `packages/highlight/src/colors.ts`. The port maps their semantic colors to Orca's native theme roles and adjusts the app background for Orca's chat derivation. No Paseo runtime code is included. This is not an official Paseo or Orca release.

Format references: [Orca themes](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-themes.md) and [public tokens](https://github.com/stablyai/orca/blob/main/docs/reference/plugin-theme-tokens.md).
