// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CampaignFactory {
    address[] public deployedCampaigns;

    function createCampaign(uint minimum) public{
        Campaign newCampaign = new Campaign(minimum, msg.sender);
        deployedCampaigns.push(address(newCampaign));
    }

    function getDeployedCampaigns() public view returns (address[] memory){
        return  deployedCampaigns;
    }
}
contract Campaign {
    struct Request {
        string description;
        uint value;
        address payable recipient;
        bool complete;
        uint approvalCount;
        mapping(address => bool) approvals;
    }
    address public manager;
    uint public minimumContribution;
    mapping (address => bool) public approvers;
    Request[] public requests;
    uint public approversCount = 0;

    modifier restricted() {
        require(msg.sender == manager);
        _;
    }
    constructor(uint  minimum, address creator) {
        manager = creator;
        minimumContribution = minimum;
    }

    function contribute() public payable {
        require(msg.value > minimumContribution);
        if (!approvers[msg.sender]) {
            approversCount++;
        }
        approvers[msg.sender] = true;
     }

    function createRequest(string memory description, uint value, address payable recipient) public restricted {
       Request storage newRequest = requests.push();
       newRequest.description = description;
       newRequest.complete =false;
       newRequest.value = value;
       newRequest.recipient = recipient;
       newRequest.approvalCount = 0;
    }

    function getRequest(uint index) public view returns (
        string memory description,
        uint value,
        address recipient,
        bool complete,
        uint approvalCount
    ) {
        Request storage request = requests[index];

        return (
            request.description,
            request.value,
            request.recipient,
            request.complete,
            request.approvalCount
        );
    }

    function getRequestsCount() public view returns (uint) {
        return requests.length;
    }

    function approveRequest (uint index) public {
        Request storage request = requests[index];
        require(approvers[msg.sender]);
        require(!request.approvals[msg.sender]);

        request.approvals[msg.sender] = true;
        request.approvalCount++;
    }

    function finalizeRequest(uint index) public restricted {
        Request storage request = requests[index];
        require(!request.complete);
        require(request.approvalCount > (approversCount/2));
        (bool success, ) = request.recipient.call{value: request.value}("");
        require(success);
        request.complete = true;
    }
}
