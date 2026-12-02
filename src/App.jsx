import { useEffect, useRef, useState } from "react";
import { connectFarm, completeHabit, seeds } from "./game.js";
import { playerId } from "./player.js";
import FarmCanvas from "./farm/FarmCanvas.jsx";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [status, setStatus] = useState("connecting"); // connecting | ready | error
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const [habit, setHabit] = useState("Beber água");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const mwRef = useRef(null);
  const startedRef = useRef(false);

  async function refresh() {
    if (!mwRef.current) return null;
    const now = await seeds(mwRef.current);
    setBalance(now);
    return now;
  }

  async function start() {
    setStatus("connecting");
    setError("");
    try {
      mwRef.current = await connectFarm(import.meta.env, playerId());
      await refresh();
      setStatus("ready");
    } catch (e) {
      setError(e?.message ?? String(e));
      setStatus("error");
    }
  }

  async function onCompleteHabit(e) {
    e.preventDefault();
    const name = habit.trim();
    if (!name || sending) return;
    setSending(true);
    setNotice("Enviando…");
    try {
      const before = balance ?? 0;
      await completeHabit(mwRef.current, name);
      // Magicweave's rules decide the payout, and it usually lands a moment
      // after the report, so read the wallet again until it moves.
      for (let i = 0; i < 20; i++) {
        const now = await refresh();
        if (now > before) {
          setNotice(`+${now - before} Seeds por "${name}" 🌱`);
          return;
        }
        await sleep(500);
      }
      setNotice("Hábito registrado, mas nenhum Seed chegou (limite diário atingido?).");
    } catch (err) {
      setNotice(`Não foi possível registrar: ${err?.message ?? err}`);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    // StrictMode runs effects twice in dev; connect only once.
    if (startedRef.current) return;
    startedRef.current = true;
    start();
  }, []);

  return (
    <main className="screen">
      <h1>🌾 Habit Farm</h1>

      {status === "connecting" && <p className="muted">Conectando o jogador…</p>}

      {status === "error" && (
        <div className="card">
          <p className="error">Não foi possível conectar: {error}</p>
          <button onClick={start}>Tentar de novo</button>
        </div>
      )}

      {status === "ready" && (
        <div className="card">
          <p className="muted">Seu saldo</p>
          <p className="balance" data-testid="seeds">
            🌱 {balance} <span>Seeds</span>
          </p>
          <form className="habit-form" onSubmit={onCompleteHabit}>
            <input
              value={habit}
              onChange={(e) => setHabit(e.target.value)}
              placeholder="Qual hábito?"
              aria-label="Nome do hábito"
              maxLength={60}
            />
            <button type="submit" disabled={sending || !habit.trim()}>
              {sending ? "Enviando…" : "Completei um hábito"}
            </button>
          </form>
          {notice && (
            <p className="notice" role="status" data-testid="notice">
              {notice}
            </p>
          )}
          <button className="link" onClick={refresh} disabled={sending}>
            Atualizar saldo
          </button>
        </div>
      )}

      <FarmCanvas />
    </main>
  );
}
