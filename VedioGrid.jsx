// components/VideoGrid.jsx
import React, { useEffect, useRef } from "react";

export default function VideoGrid({ localStream, remoteStream }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div style={{ display: "flex", gap: "20px" }}>
      <div style={{ textAlign: "center" }}>
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          style={{ width: "300px", border: "2px solid green" }}
        />
        <p><strong>You</strong></p>
      </div>

      {remoteStream && (
        <div style={{ textAlign: "center" }}>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{ width: "300px", border: "2px solid blue" }}
          />
          <p><strong>Peer</strong></p>
        </div>
      )}
    </div>
  );
}
