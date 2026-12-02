// Habit Farm: the game's link to Magicweave.
// The game only reports what happened; Magicweave's rules decide the payout.
import { connect } from "@magicweave/sdk";

// `env` holds VITE_MW_BASE_URL, VITE_MW_CLIENT_ID and VITE_MW_CLIENT_SECRET
// (import.meta.env in the browser, process.env in Node).
export async function connectFarm(env, playerId) {
  return connect({
    baseUrl: env.VITE_MW_BASE_URL,
    clientId: env.VITE_MW_CLIENT_ID,
    clientSecret: env.VITE_MW_CLIENT_SECRET,
    signIn: { provider: "guest", identifier: playerId },
  });
}

export async function completeHabit(mw, habit) {
  // One id per check-off. Reuse it only to retry this same check-off.
  return mw.report({
    event_id: crypto.randomUUID(),
    type: "habit.completed",
    data: { habit },
  });
}

export async function seeds(mw) {
  const balances = await mw.wallet();
  return balances.find((b) => b.currency_key === "seeds")?.balance ?? 0;
}
