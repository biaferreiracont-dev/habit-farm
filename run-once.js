// Sends one habit.completed event and waits for the Seeds payout.
import { connectFarm, completeHabit, seeds } from "./src/game.js";

process.loadEnvFile(".env");
const playerId = process.argv[2] ?? `test-farmer-${Date.now()}`;
const mw = await connectFarm(process.env, playerId);

const before = await seeds(mw);
console.log(`player ${playerId}: seeds before = ${before}`);

const result = await completeHabit(mw, "drink water");
console.log("report result:", JSON.stringify(result));

for (let i = 0; i < 20; i++) {
  const now = await seeds(mw);
  if (now > before) {
    console.log(`payout arrived: seeds ${before} -> ${now} (+${now - before})`);
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 500));
}
console.log("no payout seen after 10s");
process.exit(1);
