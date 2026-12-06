"use client";

import { useEffect, useState } from "react";
import { RIDE_STATES, SEED_DRIVERS, advanceRide, estimateFare, nearestDriver, requestRide, summary, surgeFor } from "@/lib/logic";

export default function Page() {
  const [drivers, setDrivers] = useState(SEED_DRIVERS);
  const [rides, setRides] = useState([]);
  const [form, setForm] = useState({ pickup: "Kimironko", dropoff: "Kacyiru", distance: 7, hour: 8 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedRides = localStorage.getItem("rides");
    const savedDrivers = localStorage.getItem("drivers");
    if (savedRides) setRides(JSON.parse(savedRides));
    if (savedDrivers) setDrivers(JSON.parse(savedDrivers));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("rides", JSON.stringify(rides));
  }, [rides, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem("drivers", JSON.stringify(drivers));
  }, [drivers, ready]);

  const surge = surgeFor(form.hour);
  const quote = estimateFare(form.distance, surge);
  const match = nearestDriver(drivers);
  const stats = summary(rides);

  function book(event) {
    event.preventDefault();
    const result = requestRide(drivers, form.distance, form.hour);
    if (result.error) return;
    const ride = {
      id: rides.reduce((max, item) => Math.max(max, item.id), 0) + 1,
      pickup: form.pickup, dropoff: form.dropoff, distance: Number(form.distance),
      fare: result.fare, surge: result.surge, driver: result.driver,
      state: "requested", hour: Number(form.hour)
    };
    setRides([ride, ...rides]);
    setDrivers(drivers.map((driver) => driver.id === result.driver.id ? { ...driver, available: false } : driver));
  }

  function move(id) {
    setRides(rides.map((ride) => {
      if (ride.id !== id) return ride;
      const state = advanceRide(ride.state);
      if (state === "completed") {
        setDrivers((items) => items.map((driver) => driver.id === ride.driver.id ? { ...driver, available: true, distance: Math.round((driver.distance + 1) * 10) / 10 } : driver));
      }
      return { ...ride, state };
    }));
  }

  return (
    <div>
      <header className="top"><span className="brand">Ride Kigali</span><nav><a href="#book">Book</a><a href="#rides">Rides</a></nav></header>
      <main className="wrap">
        <h1>Request a ride</h1>
        <p className="muted">Fares use a 1,000 RWF base, 350 RWF per km and time-of-day surge.</p>
        <div className="grid">
          <div className="card stat"><span className="muted">Rides</span><div className="n">{stats.total}</div></div>
          <div className="card stat"><span className="muted">Completed</span><div className="n">{stats.completed}</div></div>
          <div className="card stat"><span className="muted">Revenue</span><div className="n">{stats.revenue.toLocaleString()}</div></div>
          <div className="card stat"><span className="muted">Drivers online</span><div className="n">{drivers.filter((driver) => driver.available).length}</div></div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(330px,1fr))" }}>
          <form className="card" id="book" onSubmit={book}>
            <h2>Book a ride</h2>
            <div className="row">
              <div><label>Pickup</label><input value={form.pickup} onChange={(event) => setForm({ ...form, pickup: event.target.value })} required /></div>
              <div><label>Drop-off</label><input value={form.dropoff} onChange={(event) => setForm({ ...form, dropoff: event.target.value })} required /></div>
            </div>
            <div className="row">
              <div><label>Distance (km)</label><input type="number" min="1" value={form.distance} onChange={(event) => setForm({ ...form, distance: event.target.value })} /></div>
              <div><label>Hour of day</label><input type="number" min="0" max="23" value={form.hour} onChange={(event) => setForm({ ...form, hour: event.target.value })} /></div>
            </div>
            <p className="muted">Surge x{surge} - quoted fare {quote.toLocaleString()} RWF</p>
            <p className="muted">Closest driver: {match ? match.name + " (" + match.car + ", " + match.distance + " km away)" : "none available"}</p>
            <button type="submit" disabled={!match}>Request ride</button>
          </form>

          <div className="card">
            <h2>Drivers</h2>
            <table><thead><tr><th>Driver</th><th>Car</th><th>Distance</th><th>Status</th></tr></thead><tbody>
              {drivers.map((driver) => (
                <tr key={driver.id}><td>{driver.name}</td><td>{driver.car}<br /><span className="muted">{driver.plate}</span></td>
                  <td>{driver.distance} km</td>
                  <td><span className={"badge " + (driver.available ? "ok" : "warn")}>{driver.available ? "available" : "on a ride"}</span></td></tr>
              ))}
            </tbody></table>
          </div>
        </div>

        <h2 style={{ marginTop: 28 }} id="rides">Rides</h2>
        {!rides.length ? <div className="card muted">No rides yet.</div> : null}
        {rides.map((ride) => (
          <div className="card" key={ride.id}>
            <div className="toolbar"><h3>{ride.pickup} to {ride.dropoff}</h3><span className={"badge " + (ride.state === "completed" ? "ok" : "warn")}>{ride.state}</span></div>
            <p className="muted">{ride.driver.name} - {ride.driver.car} ({ride.driver.plate}) - {ride.fare.toLocaleString()} RWF - surge x{ride.surge}</p>
            <div className="timeline">{RIDE_STATES.map((state) => <div className="event" key={state} style={{ opacity: RIDE_STATES.indexOf(state) <= RIDE_STATES.indexOf(ride.state) ? 1 : 0.35 }}>{state}</div>)}</div>
            {ride.state !== "completed" ? <button className="btn soft" onClick={() => move(ride.id)}>Mark {advanceRide(ride.state)}</button> : null}
          </div>
        ))}
      </main>
      <footer>Project #90 - Built by Manzi</footer>
    </div>
  );
}
