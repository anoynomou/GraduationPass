// src/components/Home.js
import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const getTickets = async () => {
      const q = query(collection(db, "tickets"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    getTickets();
  }, []);

  const filteredTickets = tickets.filter(t => 
    t.school.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (ticketId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    
    try {
      await deleteDoc(doc(db, "tickets", ticketId));
      setTickets(tickets.filter(t => t.id !== ticketId));
      alert("Listing deleted successfully!");
    } catch (error) {
      console.error("Error deleting listing:", error);
      alert("Failed to delete listing.");
    }
  };

  return (
    <div style={{ background: '#F9FAFB', minHeight: '100vh', paddingBottom: '50px' }}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Buy & Sell Graduation Tickets Safely</h1>
        <p style={styles.heroSub}>Find verified tickets for your university's commencement ceremony.</p>
        <div style={styles.searchContainer}>
          <input 
            type="text" 
            placeholder="Search by university (e.g. UCLA, NYU)..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      <div style={styles.container}>
        <h2 style={styles.sectionTitle}>Available Listings ({filteredTickets.length})</h2>
        <div style={styles.grid}>
          {filteredTickets.map(ticket => (
            <div key={ticket.id} style={styles.card}>
              <div>
                <div style={styles.badge}>{ticket.school}</div>
                <div style={styles.price}>${ticket.price}</div>
                <p style={styles.desc}>{ticket.description}</p>
              </div>
              
              <div>
                {/* 👈 UPDATED SELLER DETAILS SECTION */}
                <div style={styles.sellerRow}>
                  <span style={styles.avatarMini}>
                    {(ticket.sellerUsername || 'U')[0].toUpperCase()}
                  </span>
                  <div style={styles.sellerDetails}>
                    <span style={styles.sellerLabel}>Seller</span>
                    <span style={styles.sellerUsernameText}>
                      @{ticket.sellerUsername || 'anonymous'}
                    </span>
                  </div>
                </div>

{auth.currentUser?.uid === ticket.sellerId ? (
  /* If the logged-in user owns this listing, show delete button */
  <button 
    onClick={() => handleDelete(ticket.id)}
    style={styles.deleteBtn}
  >
    Delete Listing
  </button>
) : (
  /* If someone else owns it, allow them to message the seller */
  <button 
    onClick={() => {
      if (!auth.currentUser) {
        navigate('/auth');
      } else {
        navigate(`/chat/${auth.currentUser.uid}_${ticket.sellerId}_${ticket.id}`);
      }
    }} 
    style={styles.cardBtn}
  >
    Message Seller
  </button>
)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  hero: { background: 'linear-gradient(135deg, #4F46E5 0%, #312E81 100%)', color: '#fff', padding: '60px 20px', textAlign: 'center' },
  heroTitle: { fontSize: '36px', marginBottom: '10px', fontWeight: '8px' },
  heroSub: { fontSize: '16px', color: '#E0E7FF', marginBottom: '30px' },
  searchContainer: { maxWidth: '500px', margin: '0 auto', background: '#fff', borderRadius: '12px', padding: '6px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' },
  searchInput: { width: '92%', border: 'none', padding: '12px', fontSize: '16px', outline: 'none' },
  container: { maxWidth: '1100px', margin: '40px auto', padding: '0 20px' },
  sectionTitle: { fontSize: '22px', color: '#1F2937', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' },
  card: { background: '#fff', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
  badge: { background: '#EEF2F6', color: '#4F46E5', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', alignSelf: 'flex-start' },
  price: { fontSize: '28px', fontWeight: 'bold', color: '#111827', margin: '15px 0 5px 0' },
  desc: { color: '#6B7280', fontSize: '14px', lineHeight: '1.5', marginBottom: '20px', height: '45px', overflow: 'hidden' },
  cardBtn: { width: '100%', background: '#4F46E5', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', cursor: 'pointer', fontWeight: '500' },
  sellerRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 0', borderTop: '1px solid #F3F4F6', marginBottom: '12px' },
  avatarMini: { width: '32px', height: '32px', background: '#EEF2F6', color: '#4F46E5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold' },
  sellerDetails: { display: 'flex', flexDirection: 'column' },
  sellerLabel: { fontSize: '11px', color: '#9CA3AF', fontWeight: '600', textTransform: 'uppercase', lineHeight: '1' },
  sellerUsernameText: { fontSize: '14px', color: '#1F2937', fontWeight: '600', marginTop: '3px' }, // 👈 RENDER USERNAME,
  disabledBtn: {
  width: '100%',
  background: '#F3F4F6', // Neutral, elegant gray
  color: '#9CA3AF',      // Muted text color
  border: '1px solid #E5E7EB',
  padding: '12px',
  borderRadius: '10px',
  fontWeight: '500',
  cursor: 'not-allowed', // Changes user's mouse cursor to a slash circle
  textAlign: 'center'
},
  deleteBtn: {
  width: '100%',
  background: '#EF4444', // Red for delete action
  color: '#fff',
  border: 'none',
  padding: '12px',
  borderRadius: '10px',
  fontWeight: '500',
  cursor: 'pointer',
  textAlign: 'center'
},
};