// A stable guest id per browser, so the same player comes back each visit.
const KEY = "habit-farm.player-id";

export function playerId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = `farmer-${crypto.randomUUID()}`;
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Storage blocked (private mode etc.): play as a one-visit guest.
    return `farmer-${crypto.randomUUID()}`;
  }
}
