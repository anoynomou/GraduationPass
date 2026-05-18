// src/components/Auth.js
import { useState } from 'react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [school, setSchool] = useState('');
  const [username, setUsername] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // Save email, school, AND username to Firestore
        await setDoc(doc(db, "users", cred.user.uid), { 
          email, 
          school, 
          username: username.trim(), // 👈 SAVE USERNAME
          createdAt: new Date() 
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!email) {
      alert('Please enter your email address');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setResetMessage('Password reset email sent! Check your inbox.');
      setTimeout(() => {
        setResetMessage('');
        setIsForgotPassword(false);
        setEmail('');
      }, 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={{ textAlign: 'center', marginBottom: '25px' }}>
          {isForgotPassword ? 'Reset Password' : (isSignUp ? 'Create Account' : 'Welcome Back')}
        </h2>
        
        {isForgotPassword ? (
          <form onSubmit={handlePasswordReset} style={styles.form}>
            <input 
              type="email" 
              placeholder="Enter your email address" 
              value={email}
              onChange={e => setEmail(e.target.value)} 
              style={styles.input} 
              required 
            />
            <button type="submit" style={styles.btn}>Send Reset Email</button>
            {resetMessage && <p style={styles.successMessage}>{resetMessage}</p>}
          </form>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            {isSignUp && (
              <input type="text" placeholder="Username (e.g., AlexG)" onChange={e => setUsername(e.target.value)} style={styles.input} required />
            )}
            <input type="email" placeholder="Email Address" onChange={e => setEmail(e.target.value)} style={styles.input} required />
            <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} style={styles.input} required />
            {isSignUp && (
              <input type="text" placeholder="Your University" onChange={e => setSchool(e.target.value)} style={styles.input} required />
            )}
            <button type="submit" style={styles.btn}>{isSignUp ? 'Sign Up' : 'Sign In'}</button>
          </form>
        )}
        
        {!isForgotPassword && !isSignUp && (
          <p style={styles.forgotPassword} onClick={() => setIsForgotPassword(true)}>
            Forgot your password?
          </p>
        )}
        
        <p style={styles.toggleText} onClick={() => {
          setIsSignUp(!isSignUp);
          setIsForgotPassword(false);
          setResetMessage('');
          setEmail('');
        }}>
          {isForgotPassword ? 'Back to Sign In' : (isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up")}
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { background: '#F3F4F6', minHeight: '90vh', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: { background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', width: '100%', maxWidth: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '14px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '15px', outline: 'none' },
  btn: { background: '#4F46E5', color: '#fff', padding: '14px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '16px' },
  toggleText: { textAlign: 'center', color: '#4F46E5', marginTop: '20px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
  forgotPassword: { textAlign: 'right', color: '#4F46E5', marginTop: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', textDecoration: 'underline' },
  successMessage: { color: '#10B981', textAlign: 'center', fontSize: '14px', fontWeight: '500', padding: '10px', background: '#F0FDF4', borderRadius: '6px' }
};