// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Voting
 * @dev Decentralized voting system on Ethereum blockchain
 */
contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        string party;
        string imageUrl;
        uint256 voteCount;
    }

    struct Election {
        uint256 id;
        string title;
        string description;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        uint256 totalVotes;
    }

    address public admin;
    uint256 public electionCount;
    uint256 public candidateCount;

    mapping(uint256 => Election) public elections;
    mapping(uint256 => Candidate[]) public electionCandidates;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => mapping(address => uint256)) public voterChoice;

    event ElectionCreated(uint256 indexed electionId, string title, uint256 startTime, uint256 endTime);
    event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name);
    event VoteCast(uint256 indexed electionId, address indexed voter, uint256 candidateId);
    event ElectionEnded(uint256 indexed electionId, uint256 winnerId, string winnerName);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier electionExists(uint256 _electionId) {
        require(_electionId > 0 && _electionId <= electionCount, "Election does not exist");
        _;
    }

    modifier electionActive(uint256 _electionId) {
        Election storage election = elections[_electionId];
        require(election.isActive, "Election is not active");
        require(block.timestamp >= election.startTime, "Election has not started yet");
        require(block.timestamp <= election.endTime, "Election has ended");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Create a new election
     */
    function createElection(
        string memory _title,
        string memory _description,
        uint256 _startTime,
        uint256 _endTime
    ) public onlyAdmin returns (uint256) {
        require(_startTime < _endTime, "Start time must be before end time");
        require(_endTime > block.timestamp, "End time must be in the future");

        electionCount++;
        elections[electionCount] = Election({
            id: electionCount,
            title: _title,
            description: _description,
            startTime: _startTime,
            endTime: _endTime,
            isActive: true,
            totalVotes: 0
        });

        emit ElectionCreated(electionCount, _title, _startTime, _endTime);
        return electionCount;
    }

    /**
     * @dev Add a candidate to an election
     */
    function addCandidate(
        uint256 _electionId,
        string memory _name,
        string memory _party,
        string memory _imageUrl
    ) public onlyAdmin electionExists(_electionId) {
        candidateCount++;
        electionCandidates[_electionId].push(Candidate({
            id: candidateCount,
            name: _name,
            party: _party,
            imageUrl: _imageUrl,
            voteCount: 0
        }));

        emit CandidateAdded(_electionId, candidateCount, _name);
    }

    /**
     * @dev Cast a vote for a candidate
     */
    function castVote(uint256 _electionId, uint256 _candidateIndex)
        public
        electionExists(_electionId)
        electionActive(_electionId)
    {
        require(!hasVoted[_electionId][msg.sender], "You have already voted in this election");
        require(
            _candidateIndex < electionCandidates[_electionId].length,
            "Invalid candidate index"
        );

        hasVoted[_electionId][msg.sender] = true;
        voterChoice[_electionId][msg.sender] = _candidateIndex;
        electionCandidates[_electionId][_candidateIndex].voteCount++;
        elections[_electionId].totalVotes++;

        emit VoteCast(_electionId, msg.sender, _candidateIndex);
    }

    /**
     * @dev Get all candidates for an election
     */
    function getCandidates(uint256 _electionId)
        public
        view
        electionExists(_electionId)
        returns (Candidate[] memory)
    {
        return electionCandidates[_electionId];
    }

    /**
     * @dev Get election results (winner)
     */
    function getWinner(uint256 _electionId)
        public
        view
        electionExists(_electionId)
        returns (Candidate memory winner, uint256 winnerIndex)
    {
        require(
            block.timestamp > elections[_electionId].endTime || !elections[_electionId].isActive,
            "Election is still ongoing"
        );
        require(electionCandidates[_electionId].length > 0, "No candidates in this election");

        uint256 maxVotes = 0;
        winnerIndex = 0;

        for (uint256 i = 0; i < electionCandidates[_electionId].length; i++) {
            if (electionCandidates[_electionId][i].voteCount > maxVotes) {
                maxVotes = electionCandidates[_electionId][i].voteCount;
                winnerIndex = i;
            }
        }

        winner = electionCandidates[_electionId][winnerIndex];
    }

    /**
     * @dev Check if an address has voted in an election
     */
    function checkVoted(uint256 _electionId, address _voter)
        public
        view
        electionExists(_electionId)
        returns (bool)
    {
        return hasVoted[_electionId][_voter];
    }

    /**
     * @dev End an election manually (admin only)
     */
    function endElection(uint256 _electionId)
        public
        onlyAdmin
        electionExists(_electionId)
    {
        require(elections[_electionId].isActive, "Election is already inactive");
        elections[_electionId].isActive = false;
    }

    /**
     * @dev Get election details
     */
    function getElection(uint256 _electionId)
        public
        view
        electionExists(_electionId)
        returns (Election memory)
    {
        return elections[_electionId];
    }

    /**
     * @dev Get total number of elections
     */
    function getElectionCount() public view returns (uint256) {
        return electionCount;
    }

    /**
     * @dev Transfer admin role
     */
    function transferAdmin(address _newAdmin) public onlyAdmin {
        require(_newAdmin != address(0), "Invalid address");
        admin = _newAdmin;
    }
}
