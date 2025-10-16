// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";

contract OnchainResumeNFT is ERC721, Ownable, Pausable {
    struct Profile {
        string displayName;
        string ens;
        string role;
        string github;
        string website;
        string summary;
        string skills;
        bool   unlocked; // if true, transfers allowed
    }

    // one token per address (tokenId = uint160(owner))
    mapping(uint256 => Profile) private _profiles;

    event Minted(address indexed to, uint256 indexed tokenId);
    event ProfileUpdated(uint256 indexed tokenId);
    event TransferLockToggled(uint256 indexed tokenId, bool unlocked);

    // ✅ Pass required args to ERC721 and Ownable (v5 needs initial owner)
    constructor()
        ERC721("OnchainResumeNFT", "RESUME")
        Ownable(msg.sender)
    {}

    // ------------ Mint ------------
    function mint(Profile calldata p) external whenNotPaused {
        uint256 tokenId = uint256(uint160(msg.sender));
        // ✅ _exists removed in OZ v5 → use _ownerOf(...) == address(0)
        require(_ownerOf(tokenId) == address(0), "Already minted");
        _safeMint(msg.sender, tokenId);
        _profiles[tokenId] = p;
        emit Minted(msg.sender, tokenId);
    }

    // ------------ Profile management ------------
    function updateProfile(Profile calldata p) external whenNotPaused {
        uint256 tokenId = uint256(uint160(msg.sender));
        // Ensure caller owns a tokenId (and it exists)
        _requireOwned(tokenId); // OZ v5 helper, reverts if not minted
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        _profiles[tokenId] = p;
        emit ProfileUpdated(tokenId);
    }

    function toggleTransferLock(bool unlocked) external {
        uint256 tokenId = uint256(uint160(msg.sender));
        _requireOwned(tokenId);
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        _profiles[tokenId].unlocked = unlocked;
        emit TransferLockToggled(tokenId, unlocked);
    }

    function getProfile(uint256 tokenId) external view returns (Profile memory) {
        _requireOwned(tokenId); // ✅ replaces _exists check
        return _profiles[tokenId];
    }

    // ------------ Soulbound-ish enforcement ------------
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        // ✅ only allow transfer if owner opted-in to unlock
        if (_ownerOf(tokenId) != address(0)) {
            require(_profiles[tokenId].unlocked, "Transfers locked");
        }
        return super._update(to, tokenId, auth);
    }

    // ------------ Pausable ------------
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    // ------------ Metadata ------------
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId); // ✅ existence guard
        Profile memory p = _profiles[tokenId];

        string memory svg = string(abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500">',
              '<rect width="100%" height="100%" fill="#0B0B0F"/>',
              '<text x="40" y="80" font-family="monospace" font-size="28" fill="#67E8F9">', p.displayName, '</text>',
              '<text x="40" y="120" font-family="monospace" font-size="18" fill="#A7F3D0">', p.role, '</text>',
              '<text x="40" y="160" font-family="monospace" font-size="14" fill="#E5E7EB">ENS: ', p.ens, '</text>',
              '<text x="40" y="185" font-family="monospace" font-size="14" fill="#E5E7EB">GitHub: ', p.github, '</text>',
              '<text x="40" y="210" font-family="monospace" font-size="14" fill="#E5E7EB">Website: ', p.website, '</text>',
              '<text x="40" y="250" font-family="monospace" font-size="16" fill="#93C5FD">Summary</text>',
              '<foreignObject x="40" y="260" width="820" height="120">',
                '<div xmlns="http://www.w3.org/1999/xhtml" style="color:#E5E7EB;font-family:monospace;font-size:14px;white-space:pre-wrap;">', p.summary, '</div>',
              '</foreignObject>',
              '<text x="40" y="410" font-family="monospace" font-size="16" fill="#93C5FD">Skills</text>',
              '<foreignObject x="40" y="420" width="820" height="60">',
                '<div xmlns="http://www.w3.org/1999/xhtml" style="color:#A7F3D0;font-family:monospace;font-size:14px;">', p.skills, '</div>',
              '</foreignObject>',
            '</svg>'
        ));

        string memory image = string(abi.encodePacked(
            "data:image/svg+xml;base64,", Base64.encode(bytes(svg))
        ));

        bytes memory json = abi.encodePacked(
            '{',
              '"name":"', p.displayName, ' - Onchain Resume",',
              '"description":"Resume NFT with on-chain SVG on Base.",',
              '"image":"', image, '",',
              '"attributes":[',
                '{"trait_type":"ENS","value":"', p.ens, '"},',
                '{"trait_type":"Role","value":"', p.role, '"},',
                '{"trait_type":"Skills","value":"', p.skills, '"},',
                '{"trait_type":"Unlocked Transfers","value":"', (_profiles[tokenId].unlocked ? "true" : "false"), '"}',
              ']',
            '}'
        );

        return string(abi.encodePacked(
            "data:application/json;base64,", Base64.encode(json)
        ));
    }
}
