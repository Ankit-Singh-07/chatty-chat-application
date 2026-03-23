import { Phone, Video, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useCallStore } from "../store/useCallStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser, isTyping } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const { initiateCall, callStatus } = useCallStore();

  return (
    <div className="p-2.5 border-b border-base-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="avatar">
            <div className="size-10 rounded-full relative">
              <img src={selectedUser.profilePic || "/avatar.png"} alt={selectedUser.fullName} />
            </div>
          </div>

          {/* User info */}
          <div>
            <h3 className="font-medium">{selectedUser.fullName}</h3>
            <p className="text-sm text-base-content/70">
              {isTyping
                ? "typing..."
                : onlineUsers.includes(selectedUser._id)
                ? "Online"
                : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="btn btn-sm btn-ghost gap-2"
            onClick={() => initiateCall("audio")}
            disabled={callStatus !== "idle"}
            title="Start voice call"
            type="button"
          >
            <Phone className="size-4" />
            <span className="hidden sm:inline">Audio</span>
          </button>
          <button
            className="btn btn-sm btn-ghost gap-2"
            onClick={() => initiateCall("video")}
            disabled={callStatus !== "idle"}
            title="Start video call"
            type="button"
          >
            <Video className="size-4" />
            <span className="hidden sm:inline">Video</span>
          </button>

          <button onClick={() => setSelectedUser(null)} type="button">
            <X />
          </button>
        </div>
      </div>
    </div>
  );
};
export default ChatHeader;
