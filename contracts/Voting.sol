// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Blockchain-Based Secure Voting System (academic prototype)
contract Voting {
    address public admin;
    uint256 public electionCount;

    struct Election {
        string title;
        uint256 startTime;
        uint256 endTime;
        bool active;
        string[] candidates;
        uint256[] tallies;
    }

    mapping(uint256 => Election) private elections;
    // electionId => authHash => used?
    mapping(uint256 => mapping(bytes32 => bool)) public spentAuthorization;

    event ElectionCreated(uint256 indexed electionId, string title);
    event VoteRecorded(uint256 indexed electionId, uint256 candidateId, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function createElection(
        string calldata title,
        string[] calldata names,
        uint256 startTime,
        uint256 endTime
    ) external onlyAdmin returns (uint256 id) {
        require(names.length >= 2, "Need 2+ candidates");
        require(endTime > startTime, "Bad time window");
        id = ++electionCount;
        Election storage e = elections[id];
        e.title = title;
        e.startTime = startTime;
        e.endTime = endTime;
        e.active = true;
        for (uint256 i = 0; i < names.length; i++) {
            e.candidates.push(names[i]);
            e.tallies.push(0);
        }
        emit ElectionCreated(id, title);
    }

    function setActive(uint256 electionId, bool status) external onlyAdmin {
        require(electionId > 0 && electionId <= electionCount, "No election");
        elections[electionId].active = status;
    }

    /// Algorithm CastBallot from the report (Section 3.4)
    function castBallot(uint256 electionId, uint256 candidateId, bytes32 authHash) external {
        require(electionId > 0 && electionId <= electionCount, "No election");
        Election storage e = elections[electionId];
        require(block.timestamp >= e.startTime && block.timestamp <= e.endTime, "Outside voting window");
        require(e.active, "Election not active");
        require(candidateId < e.tallies.length, "Invalid candidate");
        require(!spentAuthorization[electionId][authHash], "Authorization already used");

        spentAuthorization[electionId][authHash] = true;
        e.tallies[candidateId] += 1;
        emit VoteRecorded(electionId, candidateId, block.timestamp);
    }

    function getElection(uint256 electionId)
        external
        view
        returns (string memory title, uint256 startTime, uint256 endTime, bool active, string[] memory candidates)
    {
        Election storage e = elections[electionId];
        return (e.title, e.startTime, e.endTime, e.active, e.candidates);
    }

    function getTally(uint256 electionId) external view returns (uint256[] memory) {
        return elections[electionId].tallies;
    }
}
