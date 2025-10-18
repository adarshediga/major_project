// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

struct Hospital { 
    string name; 
    string location; 
    address wallet; 
}

contract HospitalRegistry {
    mapping(address => Hospital) public hospitals;
    address[] private hospitalAddresses;

    function registerHospital(string memory _name, string memory _location) public {
        require(hospitals[msg.sender].wallet == address(0), "Already registered");
        hospitals[msg.sender] = Hospital(_name, _location, msg.sender);
        hospitalAddresses.push(msg.sender);
    }

    function isHospital(address _addr) public view returns (bool) {
        return hospitals[_addr].wallet != address(0);
    }

    function getHospital(address _addr) public view returns (string memory, string memory, address) {
        Hospital memory h = hospitals[_addr];
        return (h.name, h.location, h.wallet);
    }

    // ✅ NEW FUNCTION
    function getAllHospitals() public view returns (Hospital[] memory) {
        Hospital[] memory list = new Hospital[](hospitalAddresses.length);
        for (uint i = 0; i < hospitalAddresses.length; i++) {
            list[i] = hospitals[hospitalAddresses[i]];
        }
        return list;
    }
}
