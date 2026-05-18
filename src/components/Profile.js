// src/components/Profile.js
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function Profile() {
  const { currentUser, userData } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: userData?.username || '',
    school: userData?.school || ''
  });
  const [loading, setLoading] = useState(false);

  if (!currentUser) return <p style={{ textAlign: 'center', marginTop: '50px' }}>Please sign in to view your profile.</p>;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.username.trim() || !formData.school.trim()) {
      alert("Both fields are required!");
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "users", currentUser.uid), {
        username: formData.username.trim(),
        school: formData.school.trim()
      });
      alert("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: userData?.username || '',
      school: userData?.school || ''
    });
    setIsEditing(false);
  };

  return (
    <div style={styles.bg}>
      <div style={styles.card}>
        <div style={styles.avatar}>{userData?.email?.[0].toUpperCase()}</div>
        <h2 style={{ marginBottom: '5px' }}>Account Profile</h2>
        <p style={{ color: '#6B7280', marginBottom: '25px' }}>Manage your account details and information.</p>
        
        <div style={styles.infoGroup}>
          <label style={styles.label}>Email Address</label>
          <div style={styles.value}>{userData?.email}</div>
        </div>

        {!isEditing ? (
          <>
            <div style={styles.infoGroup}>
              <label style={styles.label}>Username</label>
              <div style={styles.value}>{userData?.username || 'Not specified'}</div>
            </div>

            <div style={styles.infoGroup}>
              <label style={styles.label}>Registered University</label>
              <div style={styles.value}>{userData?.school || 'Not specified'}</div>
            </div>

            <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
              Edit Profile
            </button>
          </>
        ) : (
          <>
            <div style={styles.infoGroup}>
              <label style={styles.label}>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter your username"
                style={styles.input}
              />
            </div>

            <div style={styles.infoGroup}>
              <label style={styles.label}>University</label>
              <input
                type="text"
                name="school"
                value={formData.school}
                onChange={handleInputChange}
                placeholder="Enter your university"
                style={styles.input}
              />
            </div>

            <div style={styles.buttonGroup}>
              <button 
                onClick={handleSave} 
                disabled={loading}
                style={styles.saveBtn}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button 
                onClick={handleCancel}
                disabled={loading}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  bg: { background: '#F9FAFB', minHeight: '90vh', padding: '50px 20px' },
  card: { maxWidth: '550px', margin: '0 auto', background: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #E5E7EB', textAlign: 'center' },
  avatar: { width: '70px', height: '70px', background: '#EEF2F6', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontSize: '24px', fontWeight: 'bold', margin: '0 auto 20px auto' },
  infoGroup: { textAlign: 'left', marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', marginBottom: '5px' },
  value: { background: '#F3F4F6', padding: '14px', borderRadius: '8px', color: '#1F2937', fontSize: '15px', border: '1px solid #E5E7EB' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '15px', outline: 'none', boxSizing: 'border-box' },
  editBtn: { width: '100%', background: '#4F46E5', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '15px', marginTop: '20px' },
  saveBtn: { flex: 1, background: '#10B981', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '15px' },
  cancelBtn: { flex: 1, background: '#EF4444', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '15px', marginLeft: '10px' },
  buttonGroup: { display: 'flex', gap: '10px', marginTop: '20px' }
};