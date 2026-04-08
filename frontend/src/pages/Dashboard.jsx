import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CreditCard, Trash2, X, Info, Wallet, TrendingUp, Sparkles } from 'lucide-react';

const Dashboard = ({ user }) => {
  const [cards, setCards] = useState([]);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [benefitsModal, setBenefitsModal] = useState({ isOpen: false, cardId: null, Action: 'view' });
  const [benefits, setBenefits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [cardForm, setCardForm] = useState({ bank_name: '', card_name: '', card_type: 'Credit' });
  const [benefitForm, setBenefitForm] = useState({ category: 'Fuel', cashback_percent: '', reward_points: '', description: '' });

  const token = localStorage.getItem('token');
  const API_URL = 'http://localhost:5000/api';

  const fetchCards = async () => {
    try {
      const res = await fetch(`${API_URL}/cards`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setCards(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const handleAddCard = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(cardForm)
      });
      if (res.ok) {
        setCardForm({ bank_name: '', card_name: '', card_type: 'Credit' });
        setIsAddingCard(false);
        fetchCards();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCard = async (id) => {
    if (!window.confirm("Are you sure you want to delete this card?")) return;
    try {
      await fetch(`${API_URL}/cards/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      fetchCards();
    } catch (e) {
      console.error(e);
    }
  };

  const openBenefits = async (cardId) => {
    setBenefitsModal({ isOpen: true, cardId, Action: 'view' });
    try {
      const res = await fetch(`${API_URL}/benefits/${cardId}`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setBenefits(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddBenefit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/benefits/${benefitsModal.cardId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          ...benefitForm,
          cashback_percent: Number(benefitForm.cashback_percent) || 0,
          reward_points: Number(benefitForm.reward_points) || 0
        })
      });
      if (res.ok) {
        setBenefitForm({ category: 'Fuel', cashback_percent: '', reward_points: '', description: '' });
        openBenefits(benefitsModal.cardId); // refresh benefits
        setBenefitsModal((prev) => ({ ...prev, Action: 'view' }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBenefit = async (id) => {
    try {
      await fetch(`${API_URL}/benefits/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
      openBenefits(benefitsModal.cardId);
    } catch (e) {
      console.error(e);
    }
  }

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋</h1>
          <p className="text-slate-500 mt-1">Here is your financial command center. Manage your cards and maximize your rewards.</p>
        </div>
      </div>

      {/* Quick Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <button 
          onClick={() => setIsAddingCard(true)}
          className="text-left w-full cursor-pointer bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(59,130,246,0.2)] hover:shadow-[0_20px_40px_rgba(59,130,246,0.4)] hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
            <Wallet className="w-24 h-24 rotate-12 -mr-6 -mt-6" />
          </div>
          <div className="relative z-10">
            <CreditCard className="w-8 h-8 mb-4 text-blue-100" />
            <h3 className="text-4xl font-black mb-1">{cards.length}</h3>
            <p className="text-blue-100 font-medium">Active Cards</p>
          </div>
        </button>

        <button 
          onClick={() => { if(cards.length > 0) openBenefits(cards[0].id); else setIsAddingCard(true); }}
          className="text-left w-full cursor-pointer bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(16,185,129,0.2)] hover:shadow-[0_20px_40px_rgba(16,185,129,0.4)] hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
            <TrendingUp className="w-24 h-24 rotate-12 -mr-6 -mt-6" />
          </div>
          <div className="relative z-10">
            <Sparkles className="w-8 h-8 mb-4 text-emerald-100" />
            <h3 className="text-4xl font-black mb-1">
              {cards.reduce((acc, card) => acc + (benefits.length ? 1 : 0), 0) + 1}
            </h3>
            <p className="text-emerald-100 font-medium">Benefits Tracking</p>
          </div>
        </button>

        <Link 
           to="/recommendation"
           className="cursor-pointer bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center items-center text-center group"
        >
           <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-fuchsia-100 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
             <Plus className="w-8 h-8 text-purple-600" />
           </div>
           <p className="text-slate-800 font-bold mb-1">Maximize ROI</p>
           <p className="text-slate-500 text-sm px-2">Use the Recommendation tool!</p>
        </Link>
      </div>

      <div id="wallet-section" className="flex justify-between items-center mt-8 mb-4">
        <h2 className="text-xl font-bold text-slate-800 scroll-mt-6">Your Wallet</h2>
        <button
          onClick={() => setIsAddingCard(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Card
        </button>
      </div>

      {cards.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-2">No cards yet</h3>
          <p className="text-slate-500 mb-6">Add your first card to start tracking benefits and getting recommendations.</p>
          <button
            onClick={() => setIsAddingCard(true)}
            className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
          >
            Add your first card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              key={card.id}
              className="bg-white/70 backdrop-blur-md p-6 rounded-3xl border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleDeleteCard(card.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${card.card_type === 'Credit' ? 'bg-gradient-to-br from-purple-500 to-indigo-600' : 'bg-gradient-to-br from-blue-400 to-cyan-500'} shadow-sm`}>
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight">{card.card_name}</h3>
                  <p className="text-sm text-slate-500">{card.bank_name}</p>
                </div>
              </div>
              
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full mb-6">
                {card.card_type}
              </div>

              <div className="border-t border-slate-100 pt-4">
                <button
                  onClick={() => openBenefits(card.id)}
                  className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Manage Benefits
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Card Modal */}
      <AnimatePresence>
        {isAddingCard && (
          <div className="fixed flex items-center justify-center p-4 inset-0 bg-slate-900/40 backdrop-blur-sm z-50">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-slate-200"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Add New Card</h2>
                <button onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:bg-slate-100 p-2 rounded-lg cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCard} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g. Chase"
                    value={cardForm.bank_name}
                    onChange={(e) => setCardForm({...cardForm, bank_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Card Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g. Sapphire Preferred"
                    value={cardForm.card_name}
                    onChange={(e) => setCardForm({...cardForm, card_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Card Type</label>
                  <select
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    value={cardForm.card_type}
                    onChange={(e) => setCardForm({...cardForm, card_type: e.target.value})}
                  >
                    <option value="Credit">Credit</option>
                    <option value="Debit">Debit</option>
                  </select>
                </div>
                <div className="pt-4">
                  <button type="submit" className="w-full cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors">
                    Save Card
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Benefits Modal */}
        {benefitsModal.isOpen && (
          <div className="fixed flex justify-center p-4 pt-10 inset-0 bg-slate-900/40 backdrop-blur-sm z-50">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-xl h-[85vh] flex flex-col border border-slate-200"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-800">
                  {benefitsModal.Action === 'view' ? 'Card Benefits' : 'Add New Benefit'}
                </h2>
                <button onClick={() => setBenefitsModal({ isOpen: false, cardId: null, Action: 'view' })} className="text-slate-400 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex-1 overflow-y-auto">
                {benefitsModal.Action === 'view' ? (
                  <div>
                    <div className="flex justify-between mb-4">
                      <p className="text-slate-500">Active benefits mapped to this card.</p>
                      <button
                        onClick={() => setBenefitsModal(p => ({ ...p, Action: 'add' }))}
                        className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Add Benefit
                      </button>
                    </div>

                    {benefits.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                        <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-slate-500">No benefits added yet for this card.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {benefits.map(b => (
                          <div key={b.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                              <span className="inline-block mb-1 px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider">
                                {b.category}
                              </span>
                              <div className="text-slate-800 font-medium">
                                {b.cashback_percent > 0 && <span>{b.cashback_percent}% Cashback </span>}
                                {b.reward_points > 0 && <span>{b.reward_points} pts/100 </span>}
                              </div>
                              {b.description && <div className="text-sm text-slate-500 mt-1">{b.description}</div>}
                            </div>
                            <button onClick={() => handleDeleteBenefit(b.id)} className="text-slate-400 hover:text-red-500 p-2 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleAddBenefit} className="space-y-4 max-w-md mx-auto">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                      <select
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                        value={benefitForm.category}
                        onChange={(e) => setBenefitForm({...benefitForm, category: e.target.value})}
                      >
                        <option value="Fuel">Fuel</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Dining">Dining</option>
                        <option value="Travel">Travel</option>
                        <option value="Online Payments">Online Payments</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Cashback %</label>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="0"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          value={benefitForm.cashback_percent}
                          onChange={(e) => setBenefitForm({...benefitForm, cashback_percent: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Reward Points per 100</label>
                        <input
                          type="number"
                          placeholder="0"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                          value={benefitForm.reward_points}
                          onChange={(e) => setBenefitForm({...benefitForm, reward_points: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                      <textarea
                        rows="3"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        value={benefitForm.description}
                        onChange={(e) => setBenefitForm({...benefitForm, description: e.target.value})}
                        placeholder="e.g. 5x points on weekend dining"
                      ></textarea>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button type="button" onClick={() => setBenefitsModal(p => ({ ...p, Action: 'view' }))} className="flex-1 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer rounded-lg font-medium transition-colors">
                        Cancel
                      </button>
                      <button type="submit" className="flex-1 py-2 text-white bg-blue-600 cursor-pointer hover:bg-blue-700 rounded-lg font-medium transition-colors">
                        Add Benefit
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
