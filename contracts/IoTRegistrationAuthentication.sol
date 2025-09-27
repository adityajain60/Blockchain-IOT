// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract IoTRegistrationAuthentication {
    struct Gateway {
        bool isRegistered;
        bool isAuthenticated;
        int256 lat;
        int256 lon;
    }

    struct Device {
        bool isRegistered;
        bool isAuthenticated;
        address gateway;
        bytes32 registrationToken;
        string ipfsCID;
    }

    mapping(address => Gateway) public gateways;
    mapping(address => Device) public devices;

    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not contract owner");
        _;
    }

    function registerGateway(address gatewayAddr, int256 lat, int256 lon) public onlyOwner {
        gateways[gatewayAddr] = Gateway(true, false, lat, lon);
    }

    function registerDevice(
        address deviceAddr,
        address gatewayAddr,
        bytes32 registrationToken
    ) public {
        require(gateways[gatewayAddr].isRegistered, "Gateway not registered");
        devices[deviceAddr] = Device(true, false, gatewayAddr, registrationToken, "");
    }

    function authenticateDevice(address deviceAddr, bytes32 authToken) public returns (bool) {
        require(devices[deviceAddr].isRegistered, "Device not registered");
        if (devices[deviceAddr].registrationToken == authToken) {
            devices[deviceAddr].isAuthenticated = true;
            return true;
        }
        return false;
    }

    function storeCID(address deviceAddr, string memory cid) public {
        require(devices[deviceAddr].isAuthenticated, "Device not authenticated");
        devices[deviceAddr].ipfsCID = cid;
    }

    function getCID(address deviceAddr) public view returns (string memory) {
        return devices[deviceAddr].ipfsCID;
    }
}