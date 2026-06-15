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

router.get("/", async (req, res) => {
  try {
    const c     = getContract();
    const count = Number(await c.getElectionCount());
    const list  = await Promise.all(Array.from({ length: count }, (_, i) => c.getElection(i + 1)));
    res.json(list.map(e => ({
      id: Number(e.id), title: e.title, description: e.description,
      startTime: Number(e.startTime), endTime: Number(e.endTime),
      isActive: e.isActive, totalVotes: Number(e.totalVotes),
    })));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch elections", detail: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const c          = getContract();
    const [e, cands] = await Promise.all([c.getElection(req.params.id), c.getCandidates(req.params.id)]);
    res.json({
      election: {
        id: Number(e.id), title: e.title, description: e.description,
        startTime: Number(e.startTime), endTime: Number(e.endTime),
        isActive: e.isActive, totalVotes: Number(e.totalVotes),
      },
      candidates: cands.map(cd => ({
        id: Number(cd.id), name: cd.name, party: cd.party,
        imageUrl: cd.imageUrl, voteCount: Number(cd.voteCount),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch election", detail: err.message });
  }
});

module.exports = router;
