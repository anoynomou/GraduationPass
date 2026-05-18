// src/components/CreateListing.js
import { useState } from 'react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function CreateListing() {
  const { currentUser, userData } = useAuth(); // 👈 BROUGHT IN userData
  const [school, setSchool] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("You must be signed in to create a listing.");
    
    setLoading(true);
    try {
      await addDoc(collection(db, "tickets"), {
        school: school.trim(),
        price: Number(price), 
        description: description.trim(),
        sellerId: currentUser.uid,
        sellerUsername: userData?.username || currentUser.email.split('@')[0], // 👈 ATTACH USERNAME (or fallback to email prefix)
        createdAt: new Date() 
      });

      alert("Ticket listed successfully!");
      navigate('/'); 
    } catch (error) {
      console.error("Error creating listing:", error);
      alert("Failed to create listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={{ marginBottom: '10px' }}>Sell a Ticket</h2>
        <p style={{ color: '#6B7280', marginBottom: '25px', fontSize: '14px' }}>Fill out the details below to list your graduation ticket.</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.group}>
            <label style={styles.label}>University Name</label>
            <input type="text" placeholder="e.g., UCLA" value={school} onChange={e => setSchool(e.target.value)} style={styles.input} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Ticket Price ($)</label>
            <input type="number" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} style={styles.input} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Additional Details</label>
            <textarea placeholder="Specify section, row..." value={description} onChange={e => setDescription(e.target.value)} style={{ ...styles.input, height: '100px', resize: 'none' }} required />
          </div>
          <button type="submit" disabled={loading} style={styles.btn}>{loading ? 'Publishing...' : 'Publish Listing'}</button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { background: '#F9FAFB', minHeight: '90vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' },
  card: { background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', width: '100%', maxWidth: '500px', border: '1px solid #E5E7EB' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  group: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#4B5563' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '15px', outline: 'none' },
  btn: { background: '#4F46E5', color: '#fff', padding: '14px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '16px', marginTop: '10px' }
};