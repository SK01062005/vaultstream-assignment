import { useState } from 'react';
import { motion } from 'framer-motion';

export default function Login({ onLogin }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const handleAuth = (e) => {
    e.preventDefault();
    if (code === 'admin') {
      onLogin(true); // "Log in" the user
    } else {
      setError(true);
      setTimeout(() => setError(false), 1000); // Reset error animation
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#000' }}>
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={{ border: '2px solid #00ff41', padding: '40px', borderRadius: '10px', textAlign: 'center' }}
      >
        <h1 style={{ color: '#00ff41', fontFamily: 'Courier New' }}>ACCESS CONTROL</h1>
        <p style={{ color: '#003b00' }}>ENTER CLEARANCE CODE</p>
        
        <form onSubmit={handleAuth}>
          <input 
            type="password" 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ 
              background: '#0d0d0d', border: error ? '2px solid red' : '1px solid #00ff41', 
              color: '#00ff41', padding: '10px', width: '200px', textAlign: 'center', fontSize: '1.2rem'
            }}
            placeholder="TYPE 'admin'"
          />
          <br /><br />
          <button type="submit" style={{ width: '100%' }}>AUTHENTICATE</button>
        </form>
        
        {error && <p style={{ color: 'red', marginTop: '10px' }}>ACCESS DENIED</p>}
      </motion.div>
    </div>
  );
}