const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();
const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log(err));


// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // Allow all origins, change this in production
        methods: ["GET", "POST"]
    }
});

// Handle Socket.IO Events
io.on("connection", (socket) => {
    console.log(`⚡ User connected: ${socket.id}`);


    socket.on("joinRoom", (userId) => {
        socket.join(userId); // User joins their own room
        console.log(`✅ User ${userId} joined room`);
    });
    socket.on("sendMessage", (data) => {
        console.log("Message received:", data);
       io.to(data.receiverId).emit("receiveMessage", data);
        io.to(data.sender.id).emit("receiveMessage", data);
    });
    socket.on("disconnect", () => {
        console.log(`❌ User disconnected: ${socket.id}`);
    });
});

// Routes
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
