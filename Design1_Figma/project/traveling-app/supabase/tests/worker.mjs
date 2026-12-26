/** The database in a process of its own, for the tests of the app. */
import { parentPort } from 'node:worker_threads';

import { newWorld } from './world.mjs';

const world = await newWorld();
parentPort.on('message', async ({ id, user, sql, params }) => {
  try {
    const rows = user ? await world.as(user)(sql, params) : (await world.db.query(sql, params)).rows;
    // The same way as over the network: only what JSON can hold.
    parentPort.postMessage({ id, answer: JSON.stringify({ data: rows, error: null, status: 200 }) });
  } catch (e) {
    parentPort.postMessage({ id, answer: JSON.stringify({ data: null, error: { code: e.code, message: e.message }, status: 400 }) });
  }
});
parentPort.postMessage({ ready: true });
