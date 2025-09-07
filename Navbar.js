import React from 'react';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  // Check if user is logged in by checking token
  const isLoggedIn = !!localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token'); // Clear the token
    navigate('/login'); // Redirect to login page
  };

  return (
    <nav style={{ padding: '15px', background: '#f0f0f0', marginBottom: '20px' }}>
      <button onClick={() => navigate('/')} style={{ marginRight: '10px' }}>Home</button>

      {isLoggedIn ? (
        <>
          <button onClick={() => navigate('/meeting/test-room')} style={{ marginRight: '10px' }}>
            Join Meeting
          </button>
          <button onClick={handleLogout} style={{ marginRight: '10px' }}>
            Logout
          </button>
        </>
      ) : (
        <>
          <button onClick={() => navigate('/login')} style={{ marginRight: '10px' }}>
            Login
          </button>
          <button onClick={() => navigate('/register')} style={{ marginRight: '10px' }}>
            Register
          </button>
        </>
      )}
    </nav>
  );
}

export default Navbar;
