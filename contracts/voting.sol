// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {

    struct Candidate {
        string name;
        uint voteCount;
    }

    address public admin;
    string public electionName;
    uint public endTime;

    Candidate[] public candidates;

    mapping(address => bool) public hasVoted;
    mapping(address => bool) public registered;

    address[] public voters;

    // 🔧 Constructor
    constructor() {
        admin = msg.sender;
    }

    // 🗳 Create Election (Admin only)
    function createElection(string memory _name, uint durationInSeconds) public {
        require(msg.sender == admin, "Only admin");

        electionName = _name;

        // reset old data
        delete candidates;
        delete voters;

        endTime = block.timestamp + durationInSeconds;
    }

    // ➕ Add Candidate (Admin only)
    function addCandidate(string memory name) public {
        require(msg.sender == admin, "Only admin");

        candidates.push(Candidate(name, 0));
    }

    // 🪪 Register voter
    function registerVoter() public {
        require(!registered[msg.sender], "Already registered");

        registered[msg.sender] = true;
        voters.push(msg.sender);
    }

    // 🗳 Vote
    function vote(uint candidateIndex) public {
        require(block.timestamp < endTime, "Election ended");
        require(registered[msg.sender], "Not registered");
        require(!hasVoted[msg.sender], "Already voted");
        require(candidateIndex < candidates.length, "Invalid candidate");

        candidates[candidateIndex].voteCount += 1;
        hasVoted[msg.sender] = true;
    }

    // 📊 Get all candidates
    function getCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    // ⏳ Get remaining time
    function getRemainingTime() public view returns (uint) {
        if (block.timestamp >= endTime) {
            return 0;
        }
        return endTime - block.timestamp;
    }

    // 🏆 Get winner
    function getWinner() public view returns (string memory) {
        require(candidates.length > 0, "No candidates");

        uint maxVotes = 0;
        string memory winnerName = "";

        for (uint i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                winnerName = candidates[i].name;
            }
        }

        return winnerName;
    }

    // 👥 Get all voters
    function getVoters() public view returns (address[] memory) {
        return voters;
    }
}