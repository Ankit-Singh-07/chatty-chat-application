import { create } from "zustand";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { useChatStore } from "./useChatStore";

const RTC_CONFIGURATION = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

const stopStreamTracks = (stream) => {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    track.stop();
  });
};

export const useCallStore = create((set, get) => ({
  callStatus: "idle", // idle | calling | incoming | in-call
  callType: null, // audio | video
  activeUser: null,
  incomingCall: null,
  localStream: null,
  remoteStream: null,
  peerConnection: null,
  isMuted: false,
  isCameraOff: false,
  isAcceptingCall: false,

  registerSocketHandlers: (socket) => {
    if (!socket) return;

    socket.off("call:incoming");
    socket.off("call:answer");
    socket.off("call:ice-candidate");
    socket.off("call:ended");
    socket.off("call:declined");
    socket.off("call:error");

    socket.on("call:incoming", ({ caller, offer, callType }) => {
      const { callStatus } = get();
      if (callStatus !== "idle") {
        socket.emit("call:decline", { receiverId: caller._id });
        return;
      }

      const incomingCallType = callType || "video";
      console.log("Incoming call received, type:", incomingCallType);

      set({
        callStatus: "incoming",
        incomingCall: { caller, offer },
        callType: incomingCallType,
        activeUser: caller,
      });
    });

    socket.on("call:answer", async ({ answer }) => {
      const { peerConnection } = get();
      if (peerConnection && answer) {
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
          set({ callStatus: "in-call" });
        } catch (error) {
          console.error("Error setting remote description from answer", error);
          toast.error("Unable to complete call");
          get().cleanupCall();
        }
      }
    });

    socket.on("call:ice-candidate", async ({ candidate }) => {
      const { peerConnection } = get();
      if (peerConnection && candidate) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
          console.error("Failed to add ICE candidate", error);
        }
      }
    });

    socket.on("call:ended", () => {
      toast("Call ended");
      get().cleanupCall();
    });

    socket.on("call:declined", () => {
      toast.error("Call declined");
      get().cleanupCall();
    });

    socket.on("call:error", ({ message }) => {
      toast.error(message || "Call failed");
      get().cleanupCall();
    });
  },

  createPeerConnection: (remoteUserId) => {
    const socket = useAuthStore.getState().socket;
    const peerConnection = new RTCPeerConnection(RTC_CONFIGURATION);
    const remoteStream = new MediaStream();

    peerConnection.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit("call:ice-candidate", {
          receiverId: remoteUserId,
          candidate: event.candidate,
        });
      }
    };

    peerConnection.ontrack = (event) => {
      console.log("Received track:", event.track.kind, event.streams);
      
      // Get current remote stream from state or use the one we created
      const currentRemoteStream = get().remoteStream || remoteStream;
      
      // Handle tracks from the event
      if (event.streams && event.streams.length > 0) {
        // Use the stream from the event
        const stream = event.streams[0];
        stream.getTracks().forEach((track) => {
          // Check if track is already added to avoid duplicates
          const existingTrack = currentRemoteStream.getTracks().find(
            (t) => t.id === track.id
          );
          if (!existingTrack) {
            currentRemoteStream.addTrack(track);
            console.log("Added track:", track.kind, track.id);
          }
        });
      } else if (event.track) {
        // Fallback: add track directly if no stream
        const existingTrack = currentRemoteStream.getTracks().find(
          (t) => t.id === event.track.id
        );
        if (!existingTrack) {
          currentRemoteStream.addTrack(event.track);
          console.log("Added track directly:", event.track.kind, event.track.id);
        }
      }
      
      // Create a new MediaStream to trigger React re-render
      const updatedStream = new MediaStream(currentRemoteStream.getTracks());
      set({ remoteStream: updatedStream });
      console.log("Remote stream updated. Tracks:", updatedStream.getTracks().map(t => `${t.kind}:${t.id}`));
    };

    peerConnection.onconnectionstatechange = () => {
      const state = peerConnection.connectionState;
      console.log("Peer connection state:", state);
      if (state === "failed") {
        toast.error("Connection failed");
        get().cleanupCall();
      } else if (state === "connected") {
        console.log("Peer connection established");
      }
    };

    set({ peerConnection, remoteStream });
    return peerConnection;
  },

  initiateCall: async (callType = "video") => {
    const { selectedUser } = useChatStore.getState();
    const socket = useAuthStore.getState().socket;

    if (!selectedUser) {
      toast.error("Select a contact first");
      return;
    }

    if (!socket) {
      toast.error("Unable to connect call. Socket not ready.");
      return;
    }

    if (get().callStatus !== "idle") {
      toast.error("You are already in a call");
      return;
    }

    try {
      const constraints = {
        audio: true,
        video: callType === "video",
      };

      const localStream = await navigator.mediaDevices.getUserMedia(constraints);
      const peerConnection = get().createPeerConnection(selectedUser._id);
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      socket.emit("call:offer", {
        receiverId: selectedUser._id,
        offer,
        callType,
      });

      set({
        callStatus: "calling",
        callType,
        activeUser: selectedUser,
        localStream,
        isMuted: false,
        isCameraOff: callType === "audio",
      });
    } catch (error) {
      console.error("Error starting call", error);
      toast.error("Unable to start call. Please check your media permissions.");
      get().cleanupCall();
    }
  },

  acceptCall: async () => {
    const { incomingCall, callType, isAcceptingCall } = get();
    const socket = useAuthStore.getState().socket;

    if (isAcceptingCall) {
      console.log("Already accepting call, ignoring duplicate request");
      return;
    }

    if (!incomingCall || !socket) {
      toast.error("Unable to accept call: Missing call information");
      return;
    }

    // Set accepting state to prevent double-clicks
    set({ isAcceptingCall: true });

    // Ensure callType is set correctly (fallback to video if not set)
    const actualCallType = callType || "video";
    console.log("Accepting call, type:", actualCallType);

    try {
      // Request media permissions
      const constraints = {
        audio: true,
        video: actualCallType === "video" ? true : false,
      };

      console.log("Requesting media with constraints:", constraints);
      const localStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log("Got local stream, tracks:", localStream.getTracks().map(t => t.kind));

      // Create peer connection before setting remote description
      const peerConnection = get().createPeerConnection(incomingCall.caller._id);
      
      if (!peerConnection) {
        throw new Error("Failed to create peer connection");
      }

      // Add local tracks to peer connection
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
        console.log("Added local track:", track.kind);
      });

      // Set remote description first
      console.log("Setting remote description...");
      await peerConnection.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));
      
      // Create and set local answer
      console.log("Creating answer...");
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      console.log("Answer created and set");

      // Send answer to caller
      socket.emit("call:answer", {
        receiverId: incomingCall.caller._id,
        answer,
      });
      console.log("Answer sent to caller");

      // Update state
      set({
        callStatus: "in-call",
        activeUser: incomingCall.caller,
        localStream,
        incomingCall: null,
        isMuted: false,
        isCameraOff: actualCallType === "audio",
        callType: actualCallType,
        isAcceptingCall: false,
      });
    } catch (error) {
      console.error("Error accepting call:", error);
      
      // Provide more specific error messages
      let errorMessage = "Unable to accept call";
      if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
        errorMessage = "Camera/microphone permission denied. Please allow access and try again.";
      } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
        errorMessage = "No camera/microphone found. Please check your devices.";
      } else if (error.name === "NotReadableError" || error.name === "TrackStartError") {
        errorMessage = "Camera/microphone is being used by another application.";
      } else if (error.message) {
        errorMessage = `Unable to accept call: ${error.message}`;
      }
      
      toast.error(errorMessage);
      set({ isAcceptingCall: false });
      get().cleanupCall();
    }
  },

  declineCall: () => {
    const { incomingCall } = get();
    const socket = useAuthStore.getState().socket;
    if (incomingCall && socket) {
      socket.emit("call:decline", { receiverId: incomingCall.caller._id });
    }
    set({ callStatus: "idle", incomingCall: null, activeUser: null, callType: null });
  },

  endCall: () => {
    const { activeUser } = get();
    const socket = useAuthStore.getState().socket;
    if (activeUser && socket) {
      socket.emit("call:hangup", { receiverId: activeUser._id });
    }
    get().cleanupCall();
  },

  toggleMute: () => {
    const { localStream, isMuted } = get();
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
      set({ isMuted: !isMuted });
    }
  },

  toggleCamera: () => {
    const { localStream, isCameraOff, callType } = get();
    if (callType !== "video") return;
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = isCameraOff;
      });
      set({ isCameraOff: !isCameraOff });
    }
  },

  cleanupCall: () => {
    const { peerConnection, localStream, remoteStream } = get();
    if (peerConnection) {
      peerConnection.ontrack = null;
      peerConnection.onicecandidate = null;
      peerConnection.close();
    }

    stopStreamTracks(localStream);
    stopStreamTracks(remoteStream);

    set({
      callStatus: "idle",
      callType: null,
      activeUser: null,
      incomingCall: null,
      localStream: null,
      remoteStream: null,
      peerConnection: null,
      isMuted: false,
      isCameraOff: false,
      isAcceptingCall: false,
    });
  },
}));

