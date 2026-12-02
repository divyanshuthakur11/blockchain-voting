// Minimal Express backend: off-chain voter authentication + one-time authorization.
// Demo uses an in-memory voter list; swap for MongoDB in a full deployment.
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Off-chain voter registry (personal data never goes on-chain)
const voters = [
  { rollNo: "101", name: "Voter One", password: "pass101", tokenIssued: false },
  { rollNo: "102", name: "Voter Two", password: "pass102", tokenIssued: false },
  { rollNo: "103", name: "Voter Three", password: "pass103", tokenIssued: false },
];

app.get("/api/config", (req, res) => {
  const file = path.join(__dirname, "contract.json");
  if (!fs.existsSync(file)) return res.status(404).json({ error: "Deploy the contract first (npm run deploy:local)" });
  res.json(JSON.parse(fs.readFileSync(file)));
});

// Authenticate voter, check eligibility, issue ONE-TIME authorization hash
app.post("/api/login", (req, res) => {
  const { rollNo, password } = req.body || {};
  const voter = voters.find((v) => v.rollNo === rollNo && v.password === password);
  if (!voter) return res.status(401).json({ error: "Not an eligible voter" });
  if (voter.tokenIssued) return res.status(403).json({ error: "Authorization already issued" });

  voter.tokenIssued = true;
  const authHash = "0x" + crypto.randomBytes(32).toString("hex");
  res.json({ name: voter.name, authHash });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
