// src/components/Chat.js
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth  } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, doc, getDoc, setDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState(null);
  const [ticketInfo, setTicketInfo] = useState(null);
  const chatEndRef = useRef(null);
  
  const { userData } = useAuth();
  const [loading, setLoading] = useState(false);
  // 1. Parse IDs out of the URL room structure
  const [buyerId, sellerId, ticketId] = chatId.split('_');
  const currentUserId = auth.currentUser?.uid;

  useEffect(() => {
    if (!currentUserId) return;

    // Determine who the "other person" is in this conversation
    const otherUserId = currentUserId === buyerId ? sellerId : buyerId;

    // Fetch the other user's profile details (Username)
    const fetchOtherUser = async () => {
      const userDoc = await getDoc(doc(db, "users", otherUserId));
      if (userDoc.exists()) {
        setOtherUser(userDoc.data());
      }
    };

    // Fetch context details about the ticket being discussed
    const fetchTicketInfo = async () => {
      const ticketDoc = await getDoc(doc(db, "tickets", ticketId));
      if (ticketDoc.exists()) {
        setTicketInfo(ticketDoc.doc ? { id: ticketDoc.id, ...ticketDoc.data() } : ticketDoc.data());
      }
    };

    fetchOtherUser();
    fetchTicketInfo();

    // Listen to live message feeds
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => doc.data()));
    });

    return () => unsubscribe();
  }, [chatId, currentUserId, buyerId, sellerId, ticketId]);

  // Auto scroll to bottom when new texts arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

// Replace the handleSend function inside src/components/Chat.js
const handleSend = async (e) => {
  e.preventDefault();
  if (!newMessage.trim() || !currentUserId) return;

  const chatMessageText = newMessage.trim();
  setNewMessage(''); // Clear input instantly for snappy UI

  // Determine usernames for the directory metadata
  const currentUsername = userData?.username || auth.currentUser.email.split('@')[0];
  const buyerUsername = currentUserId === buyerId ? currentUsername : otherUser?.username || 'User';
  const sellerUsername = currentUserId === sellerId ? currentUsername : otherUser?.username || 'User';

  try {
    // 1. Update/Create the parent room tracking document
    await setDoc(doc(db, "chats", chatId), {
      participants: [buyerId, sellerId],
      buyerId,
      sellerId,
      buyerUsername,
      sellerUsername,
      ticketSchool: ticketInfo?.school || 'Graduation Ticket',
      lastMessage: chatMessageText,
      updatedAt: new Date()
    }, { merge: true });

    // 2. Push the message into the live subcollection log
    await addDoc(collection(db, "chats", chatId, "messages"), {
      text: chatMessageText,
      senderId: currentUserId,
      timestamp: new Date()
    });
  } catch (error) {
    console.error("Error sending message:", error);
  }
};

const handleDeleteChat = async () => {
  if (!window.confirm("Are you sure you want to delete this entire conversation? This cannot be undone.")) {
    return;
  }

  setLoading(true);
  try {
    // Delete all messages in the subcollection
    const messagesQuery = query(collection(db, "chats", chatId, "messages"));
    const messagesSnapshot = await getDocs(messagesQuery);
    
    for (const doc of messagesSnapshot.docs) {
      await deleteDoc(doc.ref);
    }

    // Delete the chat room document
    await deleteDoc(doc(db, "chats", chatId));

    alert("Conversation deleted successfully!");
    navigate('/');
  } catch (error) {
    console.error("Error deleting chat:", error);
    alert("Failed to delete conversation.");
    setLoading(false);
  }
};

  return (
    <div style={styles.chatWrapper}>
      <div style={styles.window}>
        
        {/* UPGRADED INTERACTIVE HEADER */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <button onClick={() => navigate('/')} style={styles.backBtn}>←</button>
            <div>
              <div style={styles.chattingWith}>
                Chat with {otherUser ? `@${otherUser.username}` : 'Loading user...'}
              </div>
              <div style={styles.ticketContext}>
                {ticketInfo ? `Regarding: ${ticketInfo.school} Ticket` : 'Loading context...'}
              </div>
            </div>
          </div>
          <div style={styles.headerRight}>
            {ticketInfo && <span style={styles.headerPrice}>${ticketInfo.price}</span>}
            <button 
              onClick={handleDeleteChat}
              disabled={loading}
              style={styles.deleteBtn}
              title="Delete conversation"
            >
              🗑️
            </button>
          </div>
        </div>

        {/* MESSAGING LOG ENTRIES */}
        <div style={styles.body}>
          {messages.length === 0 ? (
            <p style={styles.emptyNotice}>No messages yet. Send a text to start negotiating!</p>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.senderId === currentUserId;
              const timeString = msg.timestamp?.toDate()
                ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '';

              return (
                <div key={idx} style={{ ...styles.msgRow, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                  <div style={styles.messageContainer}>
                    {/* Identity Metadata text string */}
                    <span style={{ ...styles.senderLabel, textAlign: isMe ? 'right' : 'left' }}>
                      {isMe ? 'You' : `@${otherUser?.username || 'User'}`}
                    </span>
                    
                    <div style={{ ...styles.bubble, background: isMe ? '#4F46E5' : '#F3F4F6', color: isMe ? '#fff' : '#1F2937' }}>
                      {msg.text}
                    </div>
                    
                    {/* Tiny visual timestamp identifier */}
                    <span style={{ ...styles.timestamp, textAlign: isMe ? 'right' : 'left' }}>
                      {timeString}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* INPUT SUBMISSION CONSOLE */}
        <form onSubmit={handleSend} style={styles.inputArea}>
          <input 
            value={newMessage} 
            onChange={e => setNewMessage(e.target.value)} 
            placeholder={`Message @${otherUser?.username || 'user'}...`} 
            style={styles.chatInput}
          />
          <button type="submit" style={styles.sendBtn}>Send</button>
        </form>

      </div>
    </div>
  );
}

const styles = {
  chatWrapper: { background: '#F3F4F6', height: 'calc(100vh - 73px)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' },
  window: { width: '100%', maxWidth: '650px', height: '82vh', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #E5E7EB' },
  header: { padding: '16px 24px', borderBottom: '1px solid #E5E7EB', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '15px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  backBtn: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#4B5563', padding: '0 5px' },
  chattingWith: { fontWeight: '700', fontSize: '16px', color: '#1F2937' },
  ticketContext: { fontSize: '13px', color: '#6B7280', marginTop: '2px' },
  headerPrice: { background: '#ECFDF5', color: '#10B981', padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', fontSize: '15px' },
  deleteBtn: { background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600', transition: 'all 0.2s' },
  body: { flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', background: '#FAFAFA' },
  emptyNotice: { textAlign: 'center', color: '#9CA3AF', marginTop: '40px', fontSize: '14px' },
  msgRow: { display: 'flex', width: '100%' },
  messageContainer: { display: 'flex', flexDirection: 'column', maxWidth: '70%' },
  senderLabel: { fontSize: '11px', color: '#9CA3AF', fontWeight: '600', marginBottom: '4px', display: 'block', padding: '0 4px' },
  bubble: { padding: '12px 16px', borderRadius: '16px', fontSize: '15px', lineHeight: '1.4', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' },
  timestamp: { fontSize: '10px', color: '#9CA3AF', marginTop: '4px', padding: '0 4px' },
  inputArea: { display: 'flex', padding: '16px 24px', borderTop: '1px solid #E5E7EB', background: '#fff', gap: '12px' },
  chatInput: { flex: 1, border: '1px solid #E5E7EB', padding: '14px', fontSize: '15px', outline: 'none', background: '#F9FAFB', borderRadius: '10px', transition: 'border 0.2s' },
  sendBtn: { background: '#4F46E5', color: '#fff', border: 'none', padding: '0 24px', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', fontSize: '15px' }
};