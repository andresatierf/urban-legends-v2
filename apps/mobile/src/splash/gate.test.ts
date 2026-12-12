/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { createSplashGate } from "./gate";

function counter() {
  const calls = { hide: 0 };
  return {
    calls,
    hide: () => {
      calls.hide++;
    },
  };
}

describe("createSplashGate", () => {
  test("one hold released → hide once", () => {
    const { calls, hide } = counter();
    const release = createSplashGate(hide).hold();
    expect(calls.hide).toBe(0);
    release();
    expect(calls.hide).toBe(1);
  });

  test("hide is not called while any hold is outstanding", () => {
    const { calls, hide } = counter();
    const gate = createSplashGate(hide);
    const theme = gate.hold();
    const i18n = gate.hold();
    theme();
    expect(calls.hide).toBe(0);
    i18n();
    expect(calls.hide).toBe(1);
  });

  test("hide is called exactly once when the last hold is released, in any order", () => {
    const { calls, hide } = counter();
    const gate = createSplashGate(hide);
    const first = gate.hold();
    const second = gate.hold();
    const third = gate.hold();
    second();
    third();
    expect(calls.hide).toBe(0);
    first();
    expect(calls.hide).toBe(1);
  });

  test("releasing the same hold twice counts once", () => {
    const { calls, hide } = counter();
    const gate = createSplashGate(hide);
    const theme = gate.hold();
    const i18n = gate.hold();
    theme();
    theme();
    expect(calls.hide).toBe(0);
    i18n();
    i18n();
    expect(calls.hide).toBe(1);
  });
});
