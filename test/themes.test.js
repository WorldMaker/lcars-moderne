import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const css = await readFile(
  new URL("../dist/lcars-moderne.css", import.meta.url),
  "utf8",
)

const palettes = {
  padd: "#88ffff",
  tngprimary: "#99ccff",
  tngsecondary: "#99ccff",
  tngancillary: "#adacd8",
  tngdatabase: "#99ccff",
  redalert: "#ff0000",
}

test("LCARS palettes configure Bulma semantic colors", () => {
  for (const [name, primary] of Object.entries(palettes)) {
    const rule = css.match(
      new RegExp(`\\.${name},\\[data-lcars-theme=${name}\\]\\{([^}]*)\\}`),
    )

    assert.ok(rule, `${name} has a class and data attribute theme selector`)
    assert.match(rule[1], new RegExp(`--lcars-primary:\\s*${primary}`))

    for (const semantic of ["primary", "link", "info", "success", "warning", "danger"]) {
      assert.match(rule[1], new RegExp(`--bulma-${semantic}-h:`))
      assert.match(rule[1], new RegExp(`--bulma-${semantic}-s:`))
      assert.match(rule[1], new RegExp(`--bulma-${semantic}-l:`))
    }
  }
})

test("palette themes retain independent Bulma dark mode support", () => {
  for (const name of Object.keys(palettes)) {
    assert.ok(
      css.includes(`.theme-dark .${name}:not(.theme-light)`),
      `${name} supports an inherited dark theme`,
    )
    assert.ok(
      css.includes(`.${name}.theme-dark`),
      `${name} supports a colocated dark theme`,
    )
  }
})

test("Bulma buttons consume the themed semantic variables", () => {
  const primaryButton = css.match(/\.button\.is-primary\{([^}]*)\}/)
  assert.ok(primaryButton)
  assert.match(primaryButton[1], /--bulma-button-h:\s*var\(--bulma-primary-h\)/)
  assert.match(primaryButton[1], /--bulma-button-s:\s*var\(--bulma-primary-s\)/)
  assert.match(primaryButton[1], /--bulma-button-l:\s*var\(--bulma-primary-l\)/)
})
