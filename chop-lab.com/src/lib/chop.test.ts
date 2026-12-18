import assert from "node:assert/strict";
import { test } from "node:test";
import { CHOP_DIAMETER, clampDiameter, layerPitchFor } from "./chop.ts";

test("the offered chop diameters are ordered around the default", () => {
  assert.ok(CHOP_DIAMETER.min < CHOP_DIAMETER.initial);
  assert.ok(CHOP_DIAMETER.initial < CHOP_DIAMETER.max);
});

test("clampDiameter keeps a request inside the offered range", () => {
  assert.equal(clampDiameter(5), CHOP_DIAMETER.min);
  assert.equal(clampDiameter(100), CHOP_DIAMETER.max);
  assert.equal(clampDiameter(Number.NaN), CHOP_DIAMETER.initial);
  assert.equal(clampDiameter(32.4), 32);
});

test("layer pitch gets finer as the face grows", () => {
  assert.ok(layerPitchFor(CHOP_DIAMETER.min) > layerPitchFor(CHOP_DIAMETER.initial));
  assert.ok(layerPitchFor(CHOP_DIAMETER.initial) > layerPitchFor(CHOP_DIAMETER.max));
  assert.equal(layerPitchFor(CHOP_DIAMETER.initial), 2.4);
});
