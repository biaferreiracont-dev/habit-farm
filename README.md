# Habit Farm

Jogo de hábitos em Vite + React, conectado ao Magicweave.

## Rodar

1. Copie `.env.example` para `.env` e preencha `VITE_MW_CLIENT_ID` e `VITE_MW_CLIENT_SECRET` (chave de **cliente** do ambiente development).
2. Instale e rode:

```bash
npm install
npm run dev
```

Abra http://localhost:5173 — esse é o endereço liberado no Magicweave. Outra porta ou domínio precisa ser liberado no Magicweave antes.

- Setas ou WASD movem o fazendeiro.
- "Completei um hábito" envia o evento `habit.completed`; as regras do Magicweave pagam os Seeds.
- `npm run send-event` envia um evento pelo Node (teste rápido).
