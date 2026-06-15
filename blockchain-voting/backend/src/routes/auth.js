const express = require("express");
const jwt     = require("jsonwebtoken");
const { ethers } = require("ethers");
const router  = express.Router();

router.post("/nonce", (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: "Address required" });
  const nonce = `Sign to verify wallet ownership.\nNonce: ${Math.random().toString(36).slice(2)}`;
  res.json({ nonce });
});

router.post("/verify", async (req, res) => {
  const { address, signature, nonce } = req.body;
  if (!address || !signature || !nonce) return res.status(400).json({ error: "Missing fields" });
  try {
    const recovered = ethers.verifyMessage(nonce, signature);
    if (recovered.toLowerCase() !== address.toLowerCase())
      return res.status(401).json({ error: "Signature mismatch" });
    const token = jwt.sign({ address }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "24h" });
    res.json({ token, address });
  } catch {
    res.status(401).json({ error: "Verification failed" });
  }
});

module.exports = router;
