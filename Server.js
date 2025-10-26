import express from "express";
import bodyParser from "body-parser";

const app = express();
const port = 5000;

app.use(bodyParser.json());
app.use(express.static("public"));

// نظام المحفظة المؤقت
const ledger = {};
const COMMISSION_RATE = 0.1; // 10% عمولة

// نقطة اللعب
app.post("/play", (req, res) => {
  const { playerId, amountCents } = req.body;

  if (!playerId || !amountCents || amountCents <= 0)
    return res.status(400).json({ error: "Invalid data" });

  const playerScore = Math.floor(Math.random() * 100) + 1;
  const botScore = Math.floor(Math.random() * 100) + 1;

  let result, payout = 0;
  if (playerScore > botScore) {
    payout = amountCents * (1 - COMMISSION_RATE);
    result = "player_wins";
  } else {
    result = "bot_wins";
  }

  ledger[playerId] = (ledger[playerId] || 0) + payout - amountCents * (result === "bot_wins" ? 1 : 0);

  res.json({
    result,
    playerScore,
    botScore,
    payout,
    commission: amountCents * COMMISSION_RATE,
    balance: ledger[playerId],
  });
});

// عرض الرصيد
app.get("/balance/:playerId", (req, res) => {
  const { playerId } = req.params;
  res.json({ playerId, balance: ledger[playerId] || 0 });
});

app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});