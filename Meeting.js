// client/src/pages/Meeting.js
import React, { useEffect, useRef } from "react";
import io from "socket.io-client";
import Peer from "simple-peer";

const socket = io("http://localhost:5000");

export default function Meeting() {
  const myVideo = useRef();
  const peersRef = useRef([]); // store all peers
  const userVideoContainer = useRef(); // container for remote videos
  const myStreamRef = useRef();

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      myStreamRef.current = stream;
      myVideo.current.srcObject = stream;

      const roomId = "room123";
      socket.emit("join-room", roomId, socket.id);

      // When I get the list of existing users
      socket.on("all-users", (users) => {
        users.forEach((userId) => {
          const peer = createPeer(userId, socket.id, stream);
          peersRef.current.push({ peerId: userId, peer });
        });
      });

      // When a new user joins
      socket.on("user-joined", (userId) => {
        const peer = addPeer(userId, stream);
        peersRef.current.push({ peerId: userId, peer });
      });

      socket.on("offer", ({ from, signal }) => {
        const peer = addPeer(from, stream, signal);
        peersRef.current.push({ peerId: from, peer });
      });

      socket.on("answer", ({ signal }) => {
        const item = peersRef.current.find((p) => p.peerId);
        if (item) item.peer.signal(signal);
      });
    });
  }, []);

  function createPeer(userToSignal, callerId, stream) {
    const peer = new Peer({ initiator: true, trickle: false, stream });

    peer.on("signal", (signal) => {
      socket.emit("offer", { userToSignal, from: callerId, signal });
    });

    peer.on("stream", (remoteStream) => {
      addVideo(remoteStream);
    });

    return peer;
  }

  function addPeer(from, stream, incomingSignal) {
    const peer = new Peer({ initiator: false, trickle: false, stream });

    peer.on("signal", (signal) => {
      socket.emit("answer", { to: from, signal });
    });

    peer.on("stream", (remoteStream) => {
      addVideo(remoteStream);
    });

    if (incomingSignal) peer.signal(incomingSignal);
    return peer;
  }

  function addVideo(remoteStream) {
    const video = document.createElement("video");
    video.srcObject = remoteStream;
    video.autoplay = true;
    video.playsInline = true;
    video.style.width = "300px";
    userVideoContainer.current.appendChild(video);
  }

  return (
    <div>
      <h2>Meeting Room</h2>
      <video ref={myVideo} muted autoPlay playsInline style={{ width: "300px", border: "2px solid blue" }} />
      <div ref={userVideoContainer}></div>
    </div>
  );
}
