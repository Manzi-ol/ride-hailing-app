export const BASE_FARE = 1000;
export const PER_KM = 350;
export const MIN_FARE = 1500;

export const RIDE_STATES = ["requested", "driver assigned", "arriving", "in progress", "completed"];

export const SEED_DRIVERS = [
  { id: 1, name: "Eric Niyonzima", car: "Toyota Aqua", plate: "RAB 220A", distance: 1.2, available: true },
  { id: 2, name: "Aline Uwase", car: "Suzuki Swift", plate: "RAC 331B", distance: 2.6, available: true },
  { id: 3, name: "Claudine Mukamana", car: "Toyota RAV4", plate: "RAD 442C", distance: 4.1, available: true },
  { id: 4, name: "Jean Bosco", car: "Honda Fit", plate: "RAE 553D", distance: 0.8, available: false }
];

export function surgeFor(hour) {
  const h = Number(hour);
  if (h >= 7 && h < 10) return 1.5;
  if (h >= 17 && h < 20) return 1.5;
  if (h >= 22 || h < 5) return 1.25;
  return 1;
}

export function estimateFare(distanceKm, surge = 1) {
  const distance = Math.max(0, Number(distanceKm) || 0);
  const raw = (BASE_FARE + distance * PER_KM) * Number(surge || 1);
  return Math.max(MIN_FARE, Math.round(raw / 50) * 50);
}

export function nearestDriver(drivers) {
  const available = drivers.filter((driver) => driver.available);
  if (!available.length) return null;
  return [...available].sort((a, b) => a.distance - b.distance)[0];
}

export function advanceRide(state) {
  const index = RIDE_STATES.indexOf(state);
  if (index < 0 || index === RIDE_STATES.length - 1) return state;
  return RIDE_STATES[index + 1];
}

export function requestRide(drivers, distanceKm, hour) {
  const driver = nearestDriver(drivers);
  if (!driver) return { error: "No drivers available right now." };
  const surge = surgeFor(hour);
  return {
    driver,
    surge,
    fare: estimateFare(distanceKm, surge),
    state: "driver assigned"
  };
}

export function summary(rides) {
  const completed = rides.filter((ride) => ride.state === "completed");
  const revenue = completed.reduce((total, ride) => total + ride.fare, 0);
  return { total: rides.length, completed: completed.length, revenue };
}
