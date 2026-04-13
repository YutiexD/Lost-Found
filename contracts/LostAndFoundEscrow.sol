// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LostAndFoundEscrow
 * @dev Escrow contract for Lost & Found reward system
 * @notice Deployed on Polygon Amoy Testnet
 */
contract LostAndFoundEscrow {
    address public owner;

    struct Reward {
        address payable depositor;
        uint256 amount;
        bool released;
    }

    mapping(string => Reward) public rewards;

    event RewardLocked(string itemId, address depositor, uint256 amount);
    event RewardReleased(string itemId, address finder, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Lock a reward for a lost item
     * @param itemId The MongoDB ObjectId of the lost item (as string)
     */
    function lockReward(string memory itemId) external payable {
        require(msg.value > 0, "Reward must be greater than 0");
        require(rewards[itemId].amount == 0, "Reward already locked for this item");

        rewards[itemId] = Reward({
            depositor: payable(msg.sender),
            amount: msg.value,
            released: false
        });

        emit RewardLocked(itemId, msg.sender, msg.value);
    }

    /**
     * @dev Release the reward to the finder (only owner/backend can call)
     * @param itemId The lost item ID
     * @param finder The wallet address of the finder
     */
    function releaseReward(string memory itemId, address payable finder) external onlyOwner {
        Reward storage reward = rewards[itemId];
        require(reward.amount > 0, "No reward locked for this item");
        require(!reward.released, "Reward already released");

        reward.released = true;
        uint256 amount = reward.amount;

        (bool sent, ) = finder.call{value: amount}("");
        require(sent, "Failed to send reward");

        emit RewardReleased(itemId, finder, amount);
    }

    /**
     * @dev Get the locked reward amount for an item
     */
    function getReward(string memory itemId) external view returns (uint256) {
        return rewards[itemId].amount;
    }

    /**
     * @dev Get the depositor address for an item's reward
     */
    function getItemOwner(string memory itemId) external view returns (address) {
        return rewards[itemId].depositor;
    }

    /**
     * @dev Check if reward has been released
     */
    function isReleased(string memory itemId) external view returns (bool) {
        return rewards[itemId].released;
    }
}
