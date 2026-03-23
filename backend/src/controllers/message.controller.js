import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const userWithContacts = await User.findById(loggedInUserId)
      .populate({
        path: "contacts",
        select: "fullName email profilePic contacts",
      })
      .select("contacts");

    if (!userWithContacts) {
      return res.status(404).json({ message: "User not found" });
    }

    const mutualContacts =
      userWithContacts.contacts
        ?.filter((contact) =>
          contact.contacts?.some((id) => id.toString() === loggedInUserId.toString())
        )
        .map((contact) => ({
          _id: contact._id,
          fullName: contact.fullName,
          email: contact.email,
          profilePic: contact.profilePic,
        })) || [];

    res.status(200).json(mutualContacts);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const isContact = (req.user.contacts || []).some(
      (contactId) => contactId.toString() === userToChatId
    );

    if (!isContact) {
      return res.status(403).json({ message: "Add this user to your contacts first" });
    }

    const contactUser = await User.findById(userToChatId).select("contacts");
    if (!contactUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMutual = (contactUser.contacts || []).some(
      (contactId) => contactId.toString() === myId.toString()
    );

    if (!isMutual) {
      return res.status(403).json({ message: "Add this user to your contacts first" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    const isContact = (req.user.contacts || []).some(
      (contactId) => contactId.toString() === receiverId
    );

    if (!isContact) {
      return res.status(403).json({ message: "Add this user to your contacts first" });
    }

    const receiver = await User.findById(receiverId).select("contacts");
    if (!receiver) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMutual = (receiver.contacts || []).some(
      (contactId) => contactId.toString() === senderId.toString()
    );

    if (!isMutual) {
      return res.status(403).json({ message: "Add this user to your contacts first" });
    }

    let imageUrl;
    if (image) {
      // Upload base64 image to cloudinary
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    await newMessage.save();

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const { id: messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Only allow sender to delete their own messages
    if (message.senderId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You can only delete your own messages" });
    }

    // Check if message is already deleted
    if (message.deleted) {
      return res.status(400).json({ message: "Message already deleted" });
    }

    // Store image URL before clearing it (for cloudinary deletion)
    const imageUrl = message.image;

    // Mark message as deleted (WhatsApp-style: delete for everyone)
    message.deleted = true;
    message.deletedAt = new Date();
    // Clear the content
    message.text = null;
    message.image = null;
    await message.save();

    // Delete image from cloudinary if exists
    if (imageUrl) {
      try {
        const publicId = imageUrl.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
      } catch (cloudinaryError) {
        console.log("Error deleting image from cloudinary:", cloudinaryError);
        // Continue even if image deletion fails
      }
    }

    // Notify both sender and receiver that message was deleted
    const senderSocketId = getReceiverSocketId(message.senderId.toString());
    const receiverSocketId = getReceiverSocketId(message.receiverId.toString());
    
    if (senderSocketId) {
      io.to(senderSocketId).emit("messageDeleted", { messageId });
    }
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("messageDeleted", { messageId });
    }

    res.status(200).json({ message: "Message deleted successfully", deletedMessage: message });
  } catch (error) {
    console.log("Error in deleteMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
