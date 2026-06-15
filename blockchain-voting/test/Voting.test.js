const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Voting Contract", function () {
  let voting, admin, voter1, voter2, voter3;
  let startTime, endTime;

  beforeEach(async () => {
    [admin, voter1, voter2, voter3] = await ethers.getSigners();
    const Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy();
    await voting.waitForDeployment();
    const now = await time.latest();
    startTime = now + 100;
    endTime   = now + 86400;
  });

  describe("Deployment", () => {
    it("sets deployer as admin", async () => {
      expect(await voting.admin()).to.equal(admin.address);
    });
    it("starts with 0 elections", async () => {
      expect(await voting.getElectionCount()).to.equal(0);
    });
  });

  describe("Elections", () => {
    it("admin can create election", async () => {
      await expect(voting.createElection("Test", "Desc", startTime, endTime))
        .to.emit(voting, "ElectionCreated").withArgs(1, "Test", startTime, endTime);
    });
    it("non-admin cannot create election", async () => {
      await expect(voting.connect(voter1).createElection("Test", "Desc", startTime, endTime))
        .to.be.revertedWith("Only admin can perform this action");
    });
    it("rejects invalid time range", async () => {
      await expect(voting.createElection("Test", "Desc", endTime, startTime))
        .to.be.revertedWith("Start must be before end");
    });
    it("admin can add candidates", async () => {
      await voting.createElection("Test", "Desc", startTime, endTime);
      await expect(voting.addCandidate(1, "Alice", "Party A", "img.jpg"))
        .to.emit(voting, "CandidateAdded").withArgs(1, 1, "Alice");
      const candidates = await voting.getCandidates(1);
      expect(candidates.length).to.equal(1);
    });
  });

  describe("Voting", () => {
    beforeEach(async () => {
      await voting.createElection("Test", "Desc", startTime, endTime);
      await voting.addCandidate(1, "Alice", "Party A", "img1.jpg");
      await voting.addCandidate(1, "Bob",   "Party B", "img2.jpg");
      await time.increaseTo(startTime + 1);
    });

    it("voter can cast a vote", async () => {
      await expect(voting.connect(voter1).castVote(1, 0))
        .to.emit(voting, "VoteCast").withArgs(1, voter1.address, 0);
      expect(await voting.checkVoted(1, voter1.address)).to.be.true;
    });
    it("prevents double voting", async () => {
      await voting.connect(voter1).castVote(1, 0);
      await expect(voting.connect(voter1).castVote(1, 1))
        .to.be.revertedWith("Already voted in this election");
    });
    it("tallies votes correctly", async () => {
      await voting.connect(voter1).castVote(1, 0);
      await voting.connect(voter2).castVote(1, 0);
      await voting.connect(voter3).castVote(1, 1);
      const candidates = await voting.getCandidates(1);
      expect(candidates[0].voteCount).to.equal(2);
      expect(candidates[1].voteCount).to.equal(1);
      const election = await voting.getElection(1);
      expect(election.totalVotes).to.equal(3);
    });
    it("rejects invalid candidate index", async () => {
      await expect(voting.connect(voter1).castVote(1, 99))
        .to.be.revertedWith("Invalid candidate index");
    });
    it("rejects votes after end", async () => {
      await time.increaseTo(endTime + 1);
      await expect(voting.connect(voter1).castVote(1, 0))
        .to.be.revertedWith("Election has ended");
    });
  });

  describe("Results", () => {
    beforeEach(async () => {
      await voting.createElection("Test", "Desc", startTime, endTime);
      await voting.addCandidate(1, "Alice", "Party A", "img1.jpg");
      await voting.addCandidate(1, "Bob",   "Party B", "img2.jpg");
      await time.increaseTo(startTime + 1);
      await voting.connect(voter1).castVote(1, 0);
      await voting.connect(voter2).castVote(1, 0);
      await voting.connect(voter3).castVote(1, 1);
    });

    it("returns correct winner after election ends", async () => {
      await time.increaseTo(endTime + 1);
      const [winner] = await voting.getWinner(1);
      expect(winner.name).to.equal("Alice");
      expect(winner.voteCount).to.equal(2);
    });
    it("blocks winner query during active election", async () => {
      await expect(voting.getWinner(1)).to.be.revertedWith("Election is still ongoing");
    });
  });

  describe("Admin", () => {
    it("admin can end election early", async () => {
      await voting.createElection("Test", "Desc", startTime, endTime);
      await voting.endElection(1);
      expect((await voting.getElection(1)).isActive).to.be.false;
    });
    it("admin can transfer role", async () => {
      await voting.transferAdmin(voter1.address);
      expect(await voting.admin()).to.equal(voter1.address);
    });
  });
});
