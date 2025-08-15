const express = require("express");
const Message = require("../models/Message");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// 🔹 Get messages between two users
router.get("/:user1Id/:user2Id", authMiddleware, async (req, res) => {
    try {
        const { user1Id, user2Id } = req.params;

        const messages = await Message.find({ 
            $or: [
                { "sender": user1Id, "receiver": user2Id },
                { "sender": user2Id, "receiver": user1Id }
            ]
        }).sort({ createdAt: 1 })  // Sort messages in chronological order
          .populate("sender", "name") // Populate sender details
          .populate("receiver", "name"); // Populate receiver details

        res.json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ message: "Server Error" });
    }
});

// 🔹 Send a message
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { content, receiverId } = req.body;
        
        if (!receiverId || !content) {
            return res.status(400).json({ message: "Message content and receiver are required" });
        }

        const newMessage = new Message({
            sender: req.user.id,  // Sender is retrieved from the logged-in user
            receiver: receiverId, // Receiver ID comes from request body
            content
        });

        await newMessage.save();

        res.json(newMessage);
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ message: "Server Error" });
    }
});

module.exports = router;
