import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const manifest = readJson("orca-plugin.json");
const app = readJson(manifest.contributes.themes[0].path);
const terminal = readJson(manifest.contributes.terminalThemes[0].path);

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i, `Expected opaque hex color, got ${hex}`);
  const [r, g, b] = hex.slice(1).match(/../g).map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function readable(foreground, background, minimum = 4.5) {
  const a = luminance(foreground);
  const b = luminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(ratio >= minimum, `${foreground} on ${background}: ${ratio.toFixed(3)}:1 is below ${minimum}:1`);
}

test("app surfaces preserve Zinc instead of the scaffold palette", () => {
  const channels = app.tokens["--background"].slice(1).match(/../g).map((value) => Math.round(parseInt(value, 16) * 0.95 + 250 * 0.05));
  assert.deepEqual(channels, [24, 24, 27], "Stock Orca's 5% foreground mix must render the Paseo chat background #18181b");
  assert.equal(app.tokens["--foreground"], "#fafafa", "Zinc body text must be #fafafa");
  assert.equal(app.tokens["--sidebar"], "#131316", "Zinc sidebar must be #131316");
  assert.equal(app.tokens["--primary"], "#e4e4e7", "Primary action must use Zinc's near-white accent");
  assert.equal(app.tokens["--primary-foreground"], "#18181b", "Near-white actions need dark text");
  assert.equal(app.tokens["--accent"], "#27272a", "Orca hover fills must stay dark");
});

test("manifest contributes only one app and one terminal theme without runtime access", () => {
  assert.equal(manifest.execution, "data");
  assert.equal(manifest.manifestVersion, 2);
  assert.equal(manifest.main, undefined);
  assert.equal(manifest.capabilities, undefined);
  assert.deepEqual(Object.keys(manifest.contributes).sort(), ["terminalThemes", "themes"]);
  assert.deepEqual(manifest.contributes.themes, [{ id: "zinc-dark", title: "Zinc", path: "themes/zinc.json" }]);
  assert.deepEqual(manifest.contributes.terminalThemes, [{ id: "zinc-terminal", title: "Zinc", path: "themes/zinc-terminal.json" }]);
  assert.equal(app.base, "dark");
  assert.equal(terminal.mode, "dark");
});

test("terminal preserves the complete Paseo Zinc palette with an opaque selection", () => {
  assert.deepEqual(terminal.terminal, {
    background: "#18181b", foreground: "#fafafa", cursor: "#fafafa", cursorAccent: "#18181b",
    selectionBackground: "#464649", selectionForeground: "#fafafa",
    black: "#131316", red: "#e07070", green: "#5dba80", yellow: "#d4a44a",
    blue: "#6a9de0", magenta: "#b07ad0", cyan: "#4aabb8", white: "#d4d4d8",
    brightBlack: "#3f3f46", brightRed: "#e89090", brightGreen: "#7ecf9a", brightYellow: "#e0be6e",
    brightBlue: "#8ab4e8", brightMagenta: "#c49ae0", brightCyan: "#6ec2cc", brightWhite: "#f0f0f2"
  });
});

test("code scopes retain Paseo syntax colors", () => {
  assert.deepEqual(app.tokenColors.map((rule) => rule.settings.foreground), [
    "#8b949e", "#ff7b72", "#a5d6ff", "#79c0ff", "#d2a8ff", "#ffa657", "#ff7b72", "#7ee787",
    "#79c0ff", "#c9d1d9", "#79c0ff", "#a5d6ff", "#79c0ff", "#8b949e", "#79c0ff", "#a5d6ff"
  ]);
});

test("diff and Git decorations retain distinct source status colors", () => {
  assert.equal(app.tokens["--diff-added"], "#4ade80");
  assert.equal(app.tokens["--diff-removed"], "#ef4444");
  assert.equal(app.tokens["--git-decoration-added"], "#6cb17b");
  assert.equal(app.tokens["--git-decoration-modified"], "#c09664");
  assert.equal(app.tokens["--git-decoration-deleted"], "#d8847b");
  assert.equal(app.tokens["--git-decoration-renamed"], "#a890d5");
});

test("normal text on supplied surfaces meets 4.5 to 1 contrast", () => {
  readable(app.tokens["--foreground"], app.tokens["--background"]);
  readable(app.tokens["--card-foreground"], app.tokens["--card"]);
  readable(app.tokens["--popover-foreground"], app.tokens["--popover"]);
  readable(app.tokens["--primary-foreground"], app.tokens["--primary"]);
  readable(app.tokens["--secondary-foreground"], app.tokens["--secondary"]);
  readable(app.tokens["--accent-foreground"], app.tokens["--accent"]);
  readable(app.tokens["--muted-foreground"], app.tokens["--muted"]);
  readable(app.tokens["--sidebar-foreground"], app.tokens["--sidebar"]);
  readable(app.tokens["--tab-inactive-foreground"], app.tokens["--tab-inactive"]);
  readable(app.tokens["--chat-muted-foreground"], app.tokens["--chat-code-block"]);
  readable(app.tokens["--chat-inline-code-foreground"], app.tokens["--chat-inline-code"]);
  readable(app.tokens["--text-link"], app.tokens["--chat-inline-code"]);
  readable(terminal.terminal.selectionForeground, terminal.terminal.selectionBackground);
});

test("contrast calculation rejects unreadable and invalid colors", () => {
  assert.throws(() => readable("#18181b", "#18181b"), /below 4.5:1/);
  assert.throws(() => readable("", "#18181b"), /Expected opaque hex/);
  assert.throws(() => readable("#ffffff33", "#18181b"), /Expected opaque hex/);
  assert.equal(luminance("#000000"), 0);
  assert.equal(luminance("#ffffff"), 1);
});

test("syntax colors meet normal text contrast on the editor canvas", () => {
  app.tokenColors.forEach((rule) => readable(rule.settings.foreground, app.tokens["--editor-surface"]));
});

test("selection remains translucent in app and editor but opaque in the terminal", () => {
  assert.equal(app.tokens["--editor-selection"], "#ffffff33");
  assert.equal(app.tokens["--chat-selection"], "#ffffff33");
  assert.match(terminal.terminal.selectionBackground, /^#[0-9a-f]{6}$/);
});

test("theme documents stay inside Orca's 16 KiB file limit", () => {
  assert.ok(readFileSync(new URL("themes/zinc.json", root)).length <= 16384);
  assert.ok(readFileSync(new URL("themes/zinc-terminal.json", root)).length <= 16384);
});
