// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "./DoctorRegistry.sol";
import "./HospitalRegistry.sol";

contract PatientRegistry {
    struct Patient {
        string name;
        uint age;
        address patientAddress;
        address hospital;
        bool exists;
    }

    struct MedicalRecord {
        string ipfsHash;
        uint timestamp;
        address uploadedBy;
    }

    mapping(address => Patient) public patients;
    mapping(address => MedicalRecord[]) private patientRecords;
    uint public patientCount; // ✅ New variable

    DoctorRegistry private doctorRegistry;
    HospitalRegistry private hospitalRegistry;

    event PatientRegistered(address patient, string name, uint age, address hospital);
    event RecordUploaded(address patient, string ipfsHash, address doctor, uint timestamp);

    constructor(address _doctorRegistry, address _hospitalRegistry) {
        doctorRegistry = DoctorRegistry(_doctorRegistry);
        hospitalRegistry = HospitalRegistry(_hospitalRegistry);
        patientCount = 0;
    }

    modifier onlyDoctor() {
        require(doctorRegistry.isDoctor(msg.sender), "Only registered doctors can upload");
        _;
    }

    modifier onlyPatientOrDoctor(address patient) {
        require(
            msg.sender == patient || doctorRegistry.isDoctor(msg.sender),
            "Not authorized"
        );
        _;
    }

    // ✅ Register new patient
    function registerPatient(
        address _patientAddress,
        string memory _name,
        uint _age,
        address _hospital
    ) public {
        require(!patients[_patientAddress].exists, "Already registered");
        require(hospitalRegistry.isHospital(_hospital), "Invalid hospital");

        patients[_patientAddress] = Patient(_name, _age, _patientAddress, _hospital, true);
        patientCount++; // ✅ Increment count
        emit PatientRegistered(_patientAddress, _name, _age, _hospital);
    }

    // ✅ Upload encrypted IPFS record (only doctor)
    function uploadRecord(address patient, string memory ipfsHash) public onlyDoctor {
        require(patients[patient].exists, "Patient not registered");

        patientRecords[patient].push(MedicalRecord({
            ipfsHash: ipfsHash,
            timestamp: block.timestamp,
            uploadedBy: msg.sender
        }));

        emit RecordUploaded(patient, ipfsHash, msg.sender, block.timestamp);
    }

    // ✅ Return arrays (ethers.js v6 friendly)
    function getRecords(address patient)
        public
        view
        onlyPatientOrDoctor(patient)
        returns (string[] memory ipfsHashes, uint[] memory timestamps, address[] memory uploadedBys)
    {
        uint len = patientRecords[patient].length;
        ipfsHashes = new string[](len);
        timestamps = new uint[](len);
        uploadedBys = new address[](len);

        for (uint i = 0; i < len; i++) {
            MedicalRecord storage rec = patientRecords[patient][i];
            ipfsHashes[i] = rec.ipfsHash;
            timestamps[i] = rec.timestamp;
            uploadedBys[i] = rec.uploadedBy;
        }
    }

    // ✅ New function to get count
    function getPatientCount() public view returns (uint) {
        return patientCount;
    }
}
