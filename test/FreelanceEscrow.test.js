const { expect } = require("chai");
const { ethers } = require("hardhat");

// Uses a mock IEncryptedERC so the escrow state machine can be tested without
// running full zk proof generation. Swap in the real EncryptedERC contract for
// integration tests once it's added to the project.
describe("FreelanceEscrow", function () {
  async function deployFixture() {
    const [client, freelancer] = await ethers.getSigners();

    const MockToken = await ethers.getContractFactory("MockEncryptedERC");
    const token = await MockToken.deploy();
    await token.waitForDeployment();

    const Escrow = await ethers.getContractFactory("FreelanceEscrow");
    const escrow = await Escrow.deploy(await token.getAddress());
    await escrow.waitForDeployment();

    return { escrow, token, client, freelancer };
  }

  it("creates a job with Created status", async function () {
    const { escrow, client, freelancer } = await deployFixture();
    await expect(escrow.connect(client).createJob(freelancer.address, 1))
      .to.emit(escrow, "JobCreated")
      .withArgs(0, client.address, freelancer.address, 1);

    const job = await escrow.jobs(0);
    expect(job.status).to.equal(0); // Created
  });

  it("only the client can fund a job", async function () {
    const { escrow, freelancer } = await deployFixture();
    await escrow.createJob(freelancer.address, 1);
    await expect(
      escrow.connect(freelancer).fundJob(0, "0x", "0x")
    ).to.be.revertedWithCustomError(escrow, "NotClient");
  });
});
