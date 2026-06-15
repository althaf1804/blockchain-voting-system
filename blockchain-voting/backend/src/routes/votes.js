const express    = require("express");
const { ethers } = require("ethers");
const VotingABI  = require("../../abi/VotingABI.json");
const router     = express.Router();

function getContract() {
  const provider = new ethers.JsonRpcProvider(
    process.env.SEPOLIA_RPC_URL || "http://127.0.0.1:8545"
  );
  return new ethers.Contract(process.env.CONTRACT_ADDRESS || "", VotingABI, provider);
}

router.get("/check/:electionId/:address", async (req, res) => {
  try {
    const voted = await getContract().checkVoted(req.params.electionId, req.params.address);
    res.json({ voted });
  } catch (err) {
    res.status(500).json({ error: "Check failed", detail: err.message });
  }
});

router.get("/results/:electionId", async (req, res) => {
  try {
    const c      = getContract();
    const [e, cands] = await Promise.all([c.getElection(req.params.electionId), c.getCandidates(req.params.electionId)]);
    const total  = Number(e.totalVotes);
    res.json({
      totalVotes: total,
      candidates: cands.map(cd => ({
        name: cd.name, party: cd.party, imageUrl: cd.imageUrl,
        voteCount: Number(cd.voteCount),
        percentage: total > 0 ? Math.round((Number(cd.voteCount) / total) * 100) : 0,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Results fetch failed", detail: err.message });
  }
});

module.exports = router;
