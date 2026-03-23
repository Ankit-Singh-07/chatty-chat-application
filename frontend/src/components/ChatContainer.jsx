import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { useThemeStore } from "../store/useThemeStore";
import { formatMessageTime } from "../lib/utils";
import { playMessageSoundHTML5 } from "../lib/sounds";
import { Trash2 } from "lucide-react";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
    deleteMessage,
  } = useChatStore();
  const { authUser, socket } = useAuthStore();
  const { messageSounds } = useThemeStore();
  const messageEndRef = useRef(null);
  const previousMessageCount = useRef(0);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);

  useEffect(() => {
    getMessages(selectedUser._id);

    subscribeToMessages();

    // Listen for message deletion events
    if (socket) {
      socket.on("messageDeleted", async ({ messageId }) => {
        // Fetch the updated message from server to get deleted status
        try {
          const { messages, messageCache, selectedUser } = useChatStore.getState();
          // Update the message to show as deleted (WhatsApp-style)
          const updatedMessages = messages.map((msg) => 
            msg._id === messageId 
              ? { ...msg, deleted: true, text: null, image: null, deletedAt: new Date() }
              : msg
          );
          
          useChatStore.setState({
            messages: updatedMessages,
            messageCache: {
              ...messageCache,
              [selectedUser._id]: updatedMessages,
            },
          });
        } catch (error) {
          console.error("Error handling message deletion:", error);
        }
      });
    }

    return () => {
      unsubscribeFromMessages();
      if (socket) {
        socket.off("messageDeleted");
      }
    };
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages, socket]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Play sound when new messages are received
  useEffect(() => {
    if (messages && messages.length > previousMessageCount.current && previousMessageCount.current > 0) {
      const latestMessage = messages[messages.length - 1];
      // Only play sound for received messages (not sent by current user)
      if (latestMessage.senderId !== authUser._id && messageSounds) {
        playMessageSoundHTML5('receive');
      }
    }
    previousMessageCount.current = messages ? messages.length : 0;
  }, [messages, authUser._id, messageSounds]);

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isOwnMessage = message.senderId === authUser._id;
          return (
            <div
              key={message._id}
              className={`chat ${isOwnMessage ? "chat-end" : "chat-start"} relative group`}
              ref={messageEndRef}
              onMouseEnter={() => setHoveredMessageId(message._id)}
              onMouseLeave={() => setHoveredMessageId(null)}
            >
              <div className=" chat-image avatar">
                <div className="size-10 rounded-full border">
                  <img
                    src={
                      isOwnMessage
                        ? authUser.profilePic || "/avatar.png"
                        : selectedUser.profilePic || "/avatar.png"
                    }
                    alt="profile pic"
                  />
                </div>
              </div>
              <div className="chat-header mb-1">
                <time className="text-xs opacity-50 ml-1">
                  {formatMessageTime(message.createdAt)}
                </time>
              </div>
              <div className="chat-bubble flex flex-col relative">
                {message.deleted ? (
                  <div className="flex items-center gap-2 text-base-content/50 italic">
                    <Trash2 className="size-3.5" />
                    <p className="text-xs">This message was deleted</p>
                  </div>
                ) : (
                  <>
                    {message.image && (
                      <img
                        src={message.image}
                        alt="Attachment"
                        className="sm:max-w-[200px] rounded-md mb-2"
                      />
                    )}
                    {message.text && <p>{message.text}</p>}
                    
                    {/* Delete button - only show for own messages on hover, not if deleted */}
                    {isOwnMessage && !message.deleted && hoveredMessageId === message._id && (
                      <button
                        onClick={() => deleteMessage(message._id)}
                        className="absolute -top-2 -right-2 btn btn-sm btn-circle btn-error opacity-90 hover:opacity-100 z-10"
                        title="Delete message"
                        type="button"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <MessageInput />
    </div>
  );
};
export default ChatContainer;
