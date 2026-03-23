import { useEffect, useRef } from "react";
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
} from "lucide-react";
import { useCallStore } from "../store/useCallStore";

const CallOverlay = () => {
  const {
    callStatus,
    callType,
    activeUser,
    incomingCall,
    localStream,
    remoteStream,
    isMuted,
    isCameraOff,
    isAcceptingCall,
    acceptCall,
    declineCall,
    endCall,
    toggleMute,
    toggleCamera,
  } = useCallStore();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
    return () => {
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    };
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      // Ensure video plays
      remoteVideoRef.current.play().catch((err) => {
        console.error("Error playing remote video:", err);
      });
    }
    return () => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
    };
  }, [remoteStream]);

  // Handle audio for both video and audio calls
  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      // Create a new stream with only audio tracks for the audio element
      const audioStream = new MediaStream(
        remoteStream.getAudioTracks()
      );
      remoteAudioRef.current.srcObject = audioStream;
      // Ensure audio plays
      remoteAudioRef.current.play().catch((err) => {
        console.error("Error playing remote audio:", err);
      });
    }
    return () => {
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = null;
      }
    };
  }, [remoteStream]);

  if (callStatus === "idle") return null;

  const renderIncoming = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="bg-base-100 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-primary font-semibold">
            Incoming {callType} call
          </p>
          <h3 className="text-2xl font-bold">{incomingCall?.caller?.fullName}</h3>
        </div>
        <div className="flex justify-center gap-4 pt-4">
          <button
            className="btn btn-error btn-circle text-white"
            onClick={declineCall}
          >
            <PhoneOff className="size-5" />
          </button>
          <button
            className="btn btn-success btn-circle text-white"
            onClick={acceptCall}
            disabled={isAcceptingCall}
            title={isAcceptingCall ? "Accepting call..." : `Accept ${callType} call`}
          >
            {isAcceptingCall ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : callType === "video" ? (
              <Video className="size-5" />
            ) : (
              <Phone className="size-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderActiveCall = () => (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 px-4">
      {/* Hidden audio element for remote audio - always present during calls */}
      <audio
        ref={remoteAudioRef}
        autoPlay
        playsInline
        style={{ display: 'none' }}
      />
      
      <div className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-base-300/50 shadow-2xl">
        {callType === "video" ? (
          <div className="aspect-video bg-black relative">
            {remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                muted={false}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-base-content/60">
                Waiting for video...
              </div>
            )}

            <div className="absolute bottom-4 right-4 w-48 h-32 rounded-lg overflow-hidden border border-white/20 bg-black/60">
              {localStream ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-base-content/60">
                  Camera off
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="aspect-video flex flex-col items-center justify-center gap-4 text-center">
            <div className="size-28 rounded-full bg-primary/20 flex items-center justify-center text-3xl font-bold uppercase">
              {activeUser?.fullName?.slice(0, 2)}
            </div>
            <div>
              <p className="text-sm uppercase tracking-wide text-base-content/70">
                In call with
              </p>
              <h3 className="text-2xl font-semibold">{activeUser?.fullName}</h3>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-4 py-6 bg-base-100/90">
          <button
            className={`btn btn-circle ${isMuted ? "btn-warning" : ""}`}
            onClick={toggleMute}
          >
            {isMuted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>

          {callType === "video" && (
            <button
              className={`btn btn-circle ${isCameraOff ? "btn-warning" : ""}`}
              onClick={toggleCamera}
            >
              {isCameraOff ? (
                <VideoOff className="size-5" />
              ) : (
                <Video className="size-5" />
              )}
            </button>
          )}

          <button className="btn btn-error btn-circle text-white" onClick={endCall}>
            <PhoneOff className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return callStatus === "incoming" ? renderIncoming() : renderActiveCall();
};

export default CallOverlay;

