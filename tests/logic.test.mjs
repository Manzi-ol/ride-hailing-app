import test from "node:test";
import assert from "node:assert/strict";
import { BASE_FARE, MIN_FARE, PER_KM, RIDE_STATES, SEED_DRIVERS, advanceRide, estimateFare, nearestDriver, requestRide, summary, surgeFor } from "../lib/logic.mjs";

test("surge is higher in the morning and evening", () => {
  assert.equal(surgeFor(8), 1.5);
  assert.equal(surgeFor(18), 1.5);
  assert.equal(surgeFor(23), 1.25);
  assert.equal(surgeFor(13), 1);
});

test("fare uses base plus distance", () => {
  assert.equal(estimateFare(10, 1), BASE_FARE + 10 * PER_KM);
});

test("fare is rounded to fifty and respects the minimum", () => {
  assert.equal(estimateFare(0, 1), MIN_FARE);
  assert.equal(estimateFare(3.33, 1) % 50, 0);
});

test("surge multiplies the fare", () => {
  assert.ok(estimateFare(10, 1.5) > estimateFare(10, 1));
});

test("nearest available driver wins", () => {
  const driver = nearestDriver(SEED_DRIVERS);
  assert.equal(driver.id, 1);
});

test("nearest driver ignores busy drivers", () => {
  const busy = SEED_DRIVERS.map((driver) => ({ ...driver, available: false }));
  assert.equal(nearestDriver(busy), null);
});

test("ride state machine stops at completed", () => {
  assert.equal(advanceRide("requested"), "driver assigned");
  assert.equal(advanceRide(RIDE_STATES[RIDE_STATES.length - 1]), "completed");
});

test("requestRide returns a quote and driver", () => {
  const result = requestRide(SEED_DRIVERS, 12, 8);
  assert.equal(result.driver.id, 1);
  assert.equal(result.surge, 1.5);
  assert.equal(result.fare, estimateFare(12, 1.5));
});

test("requestRide reports when nobody is available", () => {
  const result = requestRide(SEED_DRIVERS.map((driver) => ({ ...driver, available: false })), 5, 12);
  assert.match(result.error, /No drivers/);
});

test("summary counts completed rides", () => {
  const stats = summary([{ state: "completed", fare: 5000 }, { state: "requested", fare: 2000 }]);
  assert.deepEqual(stats, { total: 2, completed: 1, revenue: 5000 });
});
