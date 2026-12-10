import { expect, type Locator, type Page } from "@playwright/test";

// One helper per assertion of the web keyboard contract
// (docs/design/accessibility-web.md, checked as docs/design/enforcement.md#keyboard-contract-tests-on-web).
// keyboard.e2e.ts runs them on one representative route per screen family.

/** Fails when focus sits on `<body>` (or nowhere), where the next Tab restarts at the top. */
export async function expectFocusNotOnBody(page: Page) {
  const onBody = await page.evaluate(
    () => document.activeElement === null || document.activeElement === document.body,
  );
  expect(onBody, "focus fell to <body>").toBe(false);
}

/**
 * From a freshly loaded page: the first Tab stop is the "Skip to content" link, and
 * following it puts focus on `main`.
 */
export async function expectSkipLink(page: Page) {
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
}

/**
 * Following `link` with Enter changes the route, moves focus to the new page's `h1`
 * and sets the title ("Page · Competition · Urban Legends").
 */
export async function expectRouteChange(page: Page, link: Locator, title: string) {
  const before = page.url();
  await link.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL((url) => url.toString() !== before);
  await expect(page.locator("h1")).toBeFocused();
  await expect(page).toHaveTitle(title);
}

/**
 * Keyboard-focuses `target` and checks its ring: a solid 2px outline, offset 2px,
 * whose colour reaches 3:1 against the surface behind it. axe does not check this.
 */
export async function expectFocusRing(page: Page, target: Locator) {
  // A key press first, so the browser treats the focus that follows as keyboard focus.
  await page.keyboard.press("Shift");
  await target.focus();
  const ring = await target.evaluate((element) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    // The canvas resolves any CSS colour (oklch included) to sRGB, alpha kept.
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return [r!, g!, b!, a! / 255] as const;
    };
    const over = (top: readonly number[], bottom: readonly number[]) =>
      [0, 1, 2].map((i) => top[i]! * top[3]! + bottom[i]! * (1 - top[3]!));
    // The outline sits outside the element, on its ancestors' backgrounds, stacked
    // from the page's own (white when none is set) upwards.
    const layers: string[] = [];
    for (let node = element.parentElement; node !== null; node = node.parentElement) {
      layers.push(getComputedStyle(node).backgroundColor);
    }
    let surface = [255, 255, 255];
    for (const layer of layers.reverse()) surface = over(rgba(layer), surface);
    const style = getComputedStyle(element);
    const outline = over(rgba(style.outlineColor), surface);
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const [hi, lo] = [luminance(outline), luminance(surface)].sort((a, b) => b - a);
    return {
      style: style.outlineStyle,
      width: style.outlineWidth,
      offset: style.outlineOffset,
      contrast: (hi! + 0.05) / (lo! + 0.05),
    };
  });
  expect({ style: ring.style, width: ring.width, offset: ring.offset }).toEqual({
    style: "solid",
    width: "2px",
    offset: "2px",
  });
  expect(ring.contrast, "focus ring contrast against its surface").toBeGreaterThanOrEqual(3);
}

/**
 * With a Menu, Select or Combobox popup open, ArrowDown highlights an item, and the
 * highlighted item shows the 2px ring inset (offset -2px).
 */
export async function expectInsetHighlight(page: Page, popup: Locator) {
  await page.keyboard.press("ArrowDown");
  const item = popup.locator("[data-highlighted]").first();
  await expect(item).toBeVisible();
  const ring = await item.evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: style.outlineWidth, offset: style.outlineOffset };
  });
  expect(ring).toEqual({ style: "solid", width: "2px", offset: "-2px" });
}

/**
 * Submitting `form` with errors: Submit is enabled (never disabled for validation),
 * and focus lands on the first invalid field.
 */
export async function expectFirstInvalidFocused(form: Locator, submit: Locator) {
  await expect(submit).toBeEnabled();
  await expect(submit).not.toHaveAttribute("aria-disabled", "true");
  await submit.click();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeFocused();
}

/** Pressing `key` (an Alt or Ctrl combination) moves no focus: the app has no global shortcuts. */
export async function expectNoShortcut(page: Page, key: string) {
  const before = await page.evaluateHandle(() => document.activeElement);
  await page.keyboard.press(key);
  const same = await page.evaluate((element) => document.activeElement === element, before);
  expect(same, `${key} moved focus`).toBe(true);
}
