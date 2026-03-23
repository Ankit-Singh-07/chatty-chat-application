import { Server } from "socket.io";
import http from "http";
import express from "express";
import User from "../models/user.model.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
    ],
    methods: ["GET", "POST"], // Yeh line add karni hai
    credentials: true,        // Yeh line add karni hai
  },
});

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

// used to store online users
const userSocketMap = {}; // {userId: socketId}

const areMutualContacts = async (userAId, userBId) => {
  if (!userAId || !userBId) return false;

  const [userA, userB] = await Promise.all([
    User.findById(userAId).select("contacts"),
    User.findById(userBId).select("contacts"),
  ]);

  if (!userA || !userB) return false;

  const aHasB = userA.contacts?.some((id) => id.toString() === userBId.toString());
  const bHasA = userB.contacts?.some((id) => id.toString() === userAId.toString());

  return Boolean(aHasB && bHasA);
};

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) userSocketMap[userId] = socket.id;

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // Typing indicators
  socket.on("typing", ({ receiverId }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { userId });
    }
  });

  socket.on("stopTyping", ({ receiverId }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStopTyping", { userId });
    }
  });

  // Read receipts (UI-only relay)
  socket.on("messageSeen", ({ senderId, messageIds = [] }) => {
    const senderSocketId = userSocketMap[senderId];
    if (senderSocketId && Array.isArray(messageIds) && messageIds.length > 0) {
      io.to(senderSocketId).emit("messagesSeen", { messageIds });
    }
  });

  // Call signaling
  socket.on("call:offer", async ({ receiverId, offer, callType }) => {
    try {
      const receiverSocketId = userSocketMap[receiverId];
      if (!receiverSocketId) {
        return io.to(socket.id).emit("call:error", { message: "User is offline" });
      }

      const hasMutualAccess = await areMutualContacts(userId, receiverId);
      if (!hasMutualAccess) {
        return io
          .to(socket.id)
          .emit("call:error", { message: "You must both add each other before calling" });
      }

      const callerProfile = await User.findById(userId).select("_id fullName email profilePic");

      io.to(receiverSocketId).emit("call:incoming", {
        caller: callerProfile,
        offer,
        callType,
      });
    } catch (error) {
      console.error("Error handling call offer:", error.message);
      io.to(socket.id).emit("call:error", { message: "Unable to start call" });
    }
  });

  socket.on("call:answer", ({ receiverId, answer }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId && answer) {
      io.to(receiverSocketId).emit("call:answer", { answer });
    }
  });

  socket.on("call:ice-candidate", ({ receiverId, candidate }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId && candidate) {
      io.to(receiverSocketId).emit("call:ice-candidate", { candidate });
    }
  });

  socket.on("call:hangup", ({ receiverId }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("call:ended");
    }
  });

  socket.on("call:decline", ({ receiverId }) => {
    const receiverSocketId = userSocketMap[receiverId];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("call:declined");
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };