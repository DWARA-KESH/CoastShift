'use strict';

// The simulation has no DOM or rendering dependencies. Coordinates are in
// road units, with positive distance ahead of the player and one lane = 3.6.
const Race = (() => {
  const laneWidth = 3.6;
  const startingSpeed = 110;
  const maximumSpeed = 230;
  const boostSpeed = 72;
  const boostSeconds = 3;
  const pointsPerPass = 10;
  const gap = 46;
  const colors = ['aqua', 'plum', 'gold', 'ice'];
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

  function create() {
    return {
      travel: 0, time: 0, speed: startingSpeed, score: 0, passes: 0,
      lane: 0, target: 0, turn: 0, cameraLane: 0, move: null,
      charge: 1, boost: 0, boosting: false, drained: false,
      traffic: [{lane: 0, distance: 78, color: 'aqua'}],
      nextWave: 20, crashed: false, award: 0, flash: 0
    };
  }

  function steer(race, step) {
    const target = clamp(race.target + step, -1, 1);
    if (race.crashed || race.target === target) return;
    // Start from the actual position, including when the driver changes
    // their mind halfway across. Two quick taps can cross both lanes.
    race.target = target;
    const width = Math.abs(target - race.lane);
    race.move = { from: race.lane, elapsed: 0, duration: .075 + width * .155 };
  }

  function slide(race, dt) {
    let turn = 0;
    if (race.move) {
      const move = race.move;
      move.elapsed += dt;
      const t = Math.min(1, move.elapsed / move.duration);
      const delta = race.target - move.from;
      // Smoothstep has zero lateral velocity at both ends. Its derivative
      // controls how far the chassis points into the lane change.
      race.lane = move.from + delta * t * t * (3 - 2 * t);
      turn = (delta / move.duration) * 6 * t * (1 - t) / 7;
      if (t === 1) race.move = null;
    }
    race.turn += (turn - race.turn) * (1 - Math.exp(-dt * 28));
    race.cameraLane += (race.lane * .36 - race.cameraLane) * (1 - Math.exp(-dt * 7));
  }

  function spawnWave(race) {
    const open = Math.floor(Math.random() * 3) - 1;
    const occupied = [-1, 0, 1].filter(lane => lane !== open);
    if (race.passes < 5 || Math.random() < .55) {
      occupied.splice(Math.floor(Math.random() * 2), 1);
    }
    for (const lane of occupied) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      race.traffic.push({lane, distance: 104 + race.nextWave, color});
    }
    race.nextWave += gap;
  }

  function advance(race, dt, held) {
    race.time += dt;
    race.flash = Math.max(0, race.flash - dt);
    slide(race, dt);

    if (!held) race.drained = false;
    race.boosting = held && !race.drained && race.charge > 0;
    if (race.boosting) {
      race.charge = Math.max(0, race.charge - dt / boostSeconds);
      if (race.charge < 1e-8) {
        race.charge = 0;
        race.drained = true;
        race.boosting = false;
      }
    } else {
      race.charge = Math.min(1, race.charge + dt / 14);
    }
    // Ramp up and coast down to avoid a sudden jump in camera or road speed.
    race.boost = clamp(race.boost + dt * (race.boosting ? 3.5 : -2.4), 0, 1);
    const cruise = Math.min(maximumSpeed, startingSpeed + race.time * 2);
    race.speed = cruise + race.boost * boostSpeed;
    const distance = dt * race.speed / 4.5;
    race.travel += distance;
    race.nextWave -= distance;

    for (const car of race.traffic) {
      car.distance -= distance;
      // Use world coordinates even when the camera moves or the window resizes.
      if (Math.abs(car.distance) < 3.95 && Math.abs(car.lane - race.lane) < .56) {
        race.crashed = true;
        return;
      }
      if (car.distance < -3.95 && !car.passed) {
        car.passed = true;
        race.passes++;
        race.award = pointsPerPass * (race.boosting ? 2 : 1);
        race.score += race.award;
        race.flash = .48;
        if (!race.boosting) race.charge = Math.min(1, race.charge + .09);
      }
    }
    if (race.nextWave <= 0) spawnWave(race);
    while (race.traffic.length && race.traffic[0].distance < -14) race.traffic.shift();
  }

  // Small steps prevent missed collisions even at full nitro on slow devices.
  function update(race, seconds, held) {
    while (seconds > 1e-9 && !race.crashed) {
      const step = Math.min(seconds, 1 / 120);
      advance(race, step, held);
      seconds -= step;
    }
  }
  return {create, steer, update, laneWidth};
})();
