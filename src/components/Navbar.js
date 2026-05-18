// src/components/Navbar.js
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Navbar() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <nav style={styles.nav}>
      <div style={styles.logoContainer} onClick={() => navigate('/')}>
        <img src="/logo192.png" alt="GraduationPass Logo" style={styles.logoImg} />
        <span style={styles.logoText}>GraduationPass</span>
      </div>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Browse</Link>
        {currentUser ? (
          <>
            <button onClick={() => navigate('/create-listing')} style={styles.sellBtn}>
              + List a Ticket
            </button>
            <Link to="/inbox" style={styles.link}>Inbox</Link> 
            <Link to="/profile" style={styles.link}>Profile</Link>
            <button onClick={() => signOut(auth)} style={styles.logoutBtn}>Sign Out</button>
          </>
        ) : (
          <Link to="/auth" style={styles.loginBtn}>Sign In</Link>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 40px', background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 100 },
  logoContainer: { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' },
  logoImg: { width: '40px', height: '40px' },
  logoText: { fontSize: '22px', fontWeight: 'bold', color: '#4F46E5' },
  links: { display: 'flex', alignItems: 'center', gap: '20px' },
  link: { textDecoration: 'none', color: '#4B5563', fontWeight: '500', fontSize: '15px' },
  loginBtn: { textDecoration: 'none', background: '#4F46E5', color: '#fff', padding: '8px 18px', borderRadius: '8px', fontWeight: '500' },
  logoutBtn: { background: 'none', border: '1px solid #E5E7EB', color: '#4B5563', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' },
  sellBtn: { background: '#EEF2F6', color: '#4F46E5', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }
};