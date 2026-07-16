// SPDX-License-Identifier: MIT
pragma solidity 0.8.27;

/// @notice Interface for the subset of ava-labs/EncryptedERC (Standalone mode) that
/// the escrow needs. Import the real contract from the EncryptedERC package instead
/// of this interface once it's added to the project (see docs/SETUP.md step 4).
interface IEncryptedERC {
    /// @dev amounts/proofs here are eERC ciphertext + zk-proof structs produced
    /// client-side by avalabs eerc-sdk. Replace `bytes calldata proof` with the
    /// real typed struct from the EncryptedERC ABI once imported.
    function transferFrom(
        address from,
        address to,
        bytes calldata encryptedAmount,
        bytes calldata proof
    ) external returns (bool);
}

/// @title FreelanceEscrow
/// @notice Public job metadata + state machine, private payment amounts via eERC.
contract FreelanceEscrow {
    enum Status {
        Created,
        Funded,
        MilestoneSubmitted,
        Released,
        Withdrawn,
        Refunded
    }

    struct Job {
        address client;
        address freelancer;
        uint8 milestoneCount;
        uint8 milestonesReleased;
        Status status;
        uint64 createdAt;
    }

    IEncryptedERC public immutable token;
    uint256 public jobCount;
    mapping(uint256 => Job) public jobs;

    event JobCreated(uint256 indexed jobId, address indexed client, address indexed freelancer, uint8 milestoneCount);
    event JobFunded(uint256 indexed jobId);
    event MilestoneSubmitted(uint256 indexed jobId, uint8 milestoneIndex);
    event MilestoneReleased(uint256 indexed jobId, uint8 milestoneIndex);
    event JobWithdrawn(uint256 indexed jobId);
    event JobRefunded(uint256 indexed jobId);

    error NotClient();
    error NotFreelancer();
    error BadStatus();

    modifier onlyClient(uint256 jobId) {
        if (msg.sender != jobs[jobId].client) revert NotClient();
        _;
    }

    modifier onlyFreelancer(uint256 jobId) {
        if (msg.sender != jobs[jobId].freelancer) revert NotFreelancer();
        _;
    }

    constructor(address eercToken) {
        token = IEncryptedERC(eercToken);
    }

    /// @notice Client posts a job. Title/description live off-chain (backend DB),
    /// only referenced here by jobId so the amount never has to touch plaintext.
    function createJob(address freelancer, uint8 milestoneCount) external returns (uint256 jobId) {
        jobId = jobCount++;
        jobs[jobId] = Job({
            client: msg.sender,
            freelancer: freelancer,
            milestoneCount: milestoneCount,
            milestonesReleased: 0,
            status: Status.Created,
            createdAt: uint64(block.timestamp)
        });
        emit JobCreated(jobId, msg.sender, freelancer, milestoneCount);
    }

    /// @notice Client funds the job with an encrypted eERC transfer to this contract.
    /// `encryptedAmount` + `proof` are generated client-side (see frontend/src/lib/eerc.ts).
    function fundJob(uint256 jobId, bytes calldata encryptedAmount, bytes calldata proof)
        external
        onlyClient(jobId)
    {
        Job storage job = jobs[jobId];
        if (job.status != Status.Created) revert BadStatus();
        token.transferFrom(msg.sender, address(this), encryptedAmount, proof);
        job.status = Status.Funded;
        emit JobFunded(jobId);
    }

    function submitMilestone(uint256 jobId) external onlyFreelancer(jobId) {
        Job storage job = jobs[jobId];
        if (job.status != Status.Funded) revert BadStatus();
        job.status = Status.MilestoneSubmitted;
        emit MilestoneSubmitted(jobId, job.milestonesReleased);
    }

    /// @notice Client approves and releases an encrypted payment straight to the freelancer.
    function releaseMilestone(uint256 jobId, bytes calldata encryptedAmount, bytes calldata proof)
        external
        onlyClient(jobId)
    {
        Job storage job = jobs[jobId];
        if (job.status != Status.MilestoneSubmitted) revert BadStatus();
        token.transferFrom(address(this), job.freelancer, encryptedAmount, proof);
        job.milestonesReleased += 1;
        job.status = job.milestonesReleased == job.milestoneCount ? Status.Released : Status.Funded;
        emit MilestoneReleased(jobId, job.milestonesReleased - 1);
    }

    /// @notice Client cancels before any milestone is released; funds go back encrypted.
    function refund(uint256 jobId, bytes calldata encryptedAmount, bytes calldata proof)
        external
        onlyClient(jobId)
    {
        Job storage job = jobs[jobId];
        if (job.status != Status.Funded) revert BadStatus();
        token.transferFrom(address(this), job.client, encryptedAmount, proof);
        job.status = Status.Refunded;
        emit JobRefunded(jobId);
    }
}
