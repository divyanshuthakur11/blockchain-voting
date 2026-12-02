const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Voting", function () {
  let voting, admin, voter, start, end;
  const auth = (s) => ethers.id(s); // bytes32 hash

  beforeEach(async () => {
    [admin, voter] = await ethers.getSigners();
    voting = await (await ethers.getContractFactory("Voting")).deploy();
    const now = await time.latest();
    start = now + 100;
    end = now + 1000;
    await voting.createElection("Test", ["A", "B"], start, end);
  });

  it("TC-01 accepts a valid ballot and increments tally", async () => {
    await time.increaseTo(start + 1);
    await expect(voting.connect(voter).castBallot(1, 0, auth("v1"))).to.emit(voting, "VoteRecorded");
    expect((await voting.getTally(1))[0]).to.equal(1n);
  });

  it("TC-02 rejects duplicate authorization", async () => {
    await time.increaseTo(start + 1);
    await voting.castBallot(1, 0, auth("v1"));
    await expect(voting.castBallot(1, 1, auth("v1"))).to.be.revertedWith("Authorization already used");
  });

  it("TC-03 rejects voting outside window", async () => {
    await expect(voting.castBallot(1, 0, auth("v1"))).to.be.revertedWith("Outside voting window");
    await time.increaseTo(end + 1);
    await expect(voting.castBallot(1, 0, auth("v2"))).to.be.revertedWith("Outside voting window");
  });

  it("TC-04 rejects invalid candidate", async () => {
    await time.increaseTo(start + 1);
    await expect(voting.castBallot(1, 9, auth("v1"))).to.be.revertedWith("Invalid candidate");
  });

  it("TC-06 rejects ballot when election is inactive", async () => {
    await time.increaseTo(start + 1);
    await voting.setActive(1, false);
    await expect(voting.castBallot(1, 0, auth("v1"))).to.be.revertedWith("Election not active");
  });

  it("TC-07 returns tally state", async () => {
    const tally = await voting.getTally(1);
    expect(tally.length).to.equal(2);
  });

  it("only admin can create elections", async () => {
    await expect(voting.connect(voter).createElection("X", ["A", "B"], start, end)).to.be.revertedWith("Only admin");
  });
});
