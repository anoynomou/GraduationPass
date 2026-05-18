// src/components/Inbox.js
import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function Inbox() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const currentUserId = auth.currentUser?.uid;

  useEffect(() => {
    if (!currentUserId) return;

    // Listen for any chat room where the logged-in user is a participant
    const q = query(
      collection(db, "chats"), 
      where("participants", "array-contains", currentUserId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const activeChats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Sort in JavaScript by newest message timestamp to avoid complex Firestore indexes
      activeChats.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
      
      setChats(activeChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUserId]);

  if (loading) return <p style={{ textAlign: 'center', marginTop: '50px' }}>Loading conversations...</p>;

  return (
    <div style={styles.bg}>
      <div style={styles.container}>
        <h2 style={styles.title}>Your Conversations</h2>
        
        {chats.length === 0 ? (
          <div style={styles.emptyCard}>
            <p style={{ color: '#6B7280', margin: 0 }}>No active messages found. Interested buyers will appear here.</p>
          </div>
        ) : (
          <div style={styles.list}>
            {chats.map(chat => {
              const isBuyer = currentUserId === chat.buyerId;
              const talkingWith = isBuyer ? chat.sellerUsername : chat.buyerUsername;

              return (
                <div 
                  key={chat.id} 
                  onClick={() => navigate(`/chat/${chat.id}`)} 
                  style={styles.chatCard}
                >
                  <div style={styles.avatar}>
                    {(talkingWith || 'U')[0].toUpperCase()}
                  </div>
                  
                  <div style={styles.meta}>
                    <div style={styles.upperRow}>
                      <span style={styles.username}>@{talkingWith}</span>
                      <span style={styles.ticketBadge}>{chat.ticketSchool}</span>
                    </div>
                    <p style={styles.previewText}>{chat.lastMessage}</p>
                  </div>
                  
                  <div style={styles.arrow}>→</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  bg: { background: '#F9FAFB', minHeight: '90vh', padding: '40px 20px' },
  container: { maxWidth: '700px', margin: '0 auto' },
  title: { fontSize: '24px', fontWeight: '700', color: '#1F2937', marginBottom: '25px' },
  emptyCard: { background: '#fff', padding: '30px', borderRadius: '12px', textAlign: 'center', border: '1px solid #E5E7EB', boxShadow: '0 2px 4px rgba(0,0,0,0.01)' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  chatCard: { background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
  avatar: { width: '45px', height: '45px', background: '#EEF2F6', color: '#4F46E5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' },
  meta: { flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
  upperRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  username: { fontWeight: '600', color: '#1F2937', fontSize: '15px' },
  ticketBadge: { background: '#F3F4F6', color: '#6B7280', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: '500' },
  previewText: { color: '#6B7280', fontSize: '13px', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '450px' },
  arrow: { color: '#9CA3AF', fontWeight: 'bold', fontSize: '18px' }
};