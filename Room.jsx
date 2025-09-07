import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import VideoGrid from "../components/VedioGrid";

const socket = io("http://localhost:5000"); // signaling server

export default function Room() {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const pcRef = useRef(null);
  const otherUserRef = useRef(null);
  const pendingCandidatesRef = useRef([]);
  const startedRef = useRef(false);

  const roomId = "room123"; // for testing, static room

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    pcRef.current = pc;

    // handle remote stream
    pc.ontrack = (e) => {
      setRemoteStream(e.streams[0]);
    };

    // handle ICE candidates
    pc.onicecandidate = (e) => {
      if (!e.candidate) return;
      const target = otherUserRef.current;
      if (target) {
        socket.emit("ice-candidate", { to: target, candidate: e.candidate });
      } else {
        pendingCandidatesRef.current.push(e.candidate);
      }
    };

    // --- SOCKET HANDLERS (setup before join-room) ---
    socket.off("created").on("created", () => {
      console.log("[socket] created -> you are first in the room");
    });

    socket.off("other-user").on("other-user", async (otherId) => {
      console.log("[socket] other-user:", otherId);
      otherUserRef.current = otherId;

      // flush any ICE
      while (pendingCandidatesRef.current.length) {
        socket.emit("ice-candidate", {
          to: otherId,
          candidate: pendingCandidatesRef.current.shift(),
        });
      }

      // create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit("offer", { to: otherId, sdp: pc.localDescription });
    });

    socket.off("user-joined").on("user-joined", (userId) => {
      console.log("[socket] user-joined:", userId);
      otherUserRef.current = userId;
    });

    socket.off("offer").on("offer", async ({ from, sdp }) => {
      console.log("[socket] offer from", from);
      otherUserRef.current = from;

      await pc.setRemoteDescription(sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("answer", { to: from, sdp: pc.localDescription });
    });

    socket.off("answer").on("answer", async ({ from, sdp }) => {
      console.log("[socket] answer from", from);
      const pc = pcRef.current;

      if (!pc.currentRemoteDescription) {
        await pc.setRemoteDescription(sdp);
      }
    });

    socket.off("ice-candidate").on("ice-candidate", async ({ candidate }) => {
      try {
        await pc.addIceCandidate(candidate);
      } catch (err) {
        console.error("Error adding ICE candidate", err);
      }
    });

    socket.off("user-left").on("user-left", () => {
      console.log("[socket] user-left");
      setRemoteStream(null);
    });

    // --- Get local media then join room ---
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setLocalStream(stream);
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));

        socket.emit("join-room", roomId);
      } catch (err) {
        console.error("Error accessing camera/mic:", err);
      }
    })();

    return () => {
      socket.off("created");
      socket.off("other-user");
      socket.off("user-joined");
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");
      socket.off("user-left");

      if (pcRef.current) {
        pcRef.current.close();
      }
    };
  }, [roomId]);

  return (
    <div>
      <h2>Room: {roomId}</h2>
      <VideoGrid localStream={localStream} remoteStream={remoteStream} />
    </div>
  );
}
