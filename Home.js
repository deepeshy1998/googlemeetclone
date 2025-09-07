import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidV4 } from 'uuid';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState('');

  const handleCreateMeeting = () => {
    const newRoomId = uuidV4(); // create unique meeting ID
    navigate(`/meeting/${newRoomId}`);
  };

  const handleJoinMeeting = (e) => {
    e.preventDefault();
    if (roomId.trim()) {
      navigate(`/meeting/${roomId.trim()}`);
    } else {
      alert('Please enter a meeting ID');
    }
  };

  return (
    <div className="home-container">
      <h1>Welcome to My Meet App</h1>

      <button onClick={handleCreateMeeting} className="btn create-btn">
        Create New Meeting
      </button>

      <form onSubmit={handleJoinMeeting}  className="join-form">
        <input
          type="text"
          placeholder="Enter Meeting ID"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="input"
        />
        <br /><br />
        <button type="submit" className="btn join-btn">Join Meeting</button>
      </form>
    </div>
  );
}

export default Home;
