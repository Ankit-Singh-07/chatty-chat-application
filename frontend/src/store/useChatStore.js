import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  messageCache: {}, // Cache messages per user
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  isTyping: false,
  isAddingContact: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/contacts");
      set({ users: res.data });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch contacts");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    const { messageCache } = get();
    
    // If messages are already cached for this user, use them
    if (messageCache[userId]) {
      set({ messages: messageCache[userId] });
      return;
    }

    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      const messages = res.data;
      
      // Cache the messages for this user
      set({ 
        messages: messages,
        messageCache: { ...messageCache, [userId]: messages }
      });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },
  sendMessage: async (messageData) => {
    const { selectedUser, messages, messageCache } = get();
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      const newMessage = res.data;
      const updatedMessages = [...messages, newMessage];
      
      // Update both current messages and cache
      set({ 
        messages: updatedMessages,
        messageCache: { 
          ...messageCache, 
          [selectedUser._id]: updatedMessages 
        }
      });
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  subscribeToMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;

    socket.on("newMessage", (newMessage) => {
      const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
      const isMessageSentToCurrentUser = newMessage.receiverId === useAuthStore.getState().authUser._id;
      
      // Only add message if it's from the selected user and sent to current user
      if (!isMessageSentFromSelectedUser || !isMessageSentToCurrentUser) return;

      const { messages, messageCache } = get();
      const updatedMessages = [...messages, newMessage];
      
      // Update both current messages and cache
      set({
        messages: updatedMessages,
        messageCache: { 
          ...messageCache, 
          [selectedUser._id]: updatedMessages 
        }
      });
    });

    // typing indicators
    socket.on("userTyping", ({ userId }) => {
      if (userId === selectedUser._id) set({ isTyping: true });
    });
    socket.on("userStopTyping", ({ userId }) => {
      if (userId === selectedUser._id) set({ isTyping: false });
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newMessage");
    socket.off("userTyping");
    socket.off("userStopTyping");
  },

  setSelectedUser: (selectedUser) => set({ selectedUser }),
  
  // Clear all cached data (useful when user logs out)
  clearCache: () => set({ 
    messages: [], 
    messageCache: {}, 
    selectedUser: null,
    isTyping: false,
    users: [],
  }),
  
  // Force refresh messages for a specific user (bypass cache)
  refreshMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      const messages = res.data;
      
      // Update both current messages and cache
      set({ 
        messages: messages,
        messageCache: { 
          ...get().messageCache, 
          [userId]: messages 
        }
      });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  addContact: async (email) => {
    if (!email) {
      toast.error("Email is required");
      return false;
    }

    set({ isAddingContact: true });
    try {
      await axiosInstance.post("/contacts", { email });
      toast.success("Contact request sent. Ask them to add you back.");
      await get().getUsers();
      return true;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to add contact");
      return false;
    } finally {
      set({ isAddingContact: false });
    }
  },

  deleteMessage: async (messageId) => {
    const { messages, messageCache, selectedUser } = get();
    try {
      const res = await axiosInstance.delete(`/messages/${messageId}`);
      const deletedMessage = res.data.deletedMessage;
      
      // Update the message in the list to show as deleted (WhatsApp-style)
      const updatedMessages = messages.map((msg) => 
        msg._id === messageId 
          ? { ...msg, deleted: true, text: null, image: null, deletedAt: deletedMessage.deletedAt }
          : msg
      );
      
      set({
        messages: updatedMessages,
        messageCache: {
          ...messageCache,
          [selectedUser._id]: updatedMessages,
        },
      });
      
      toast.success("Message deleted");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete message");
    }
  },
}));
