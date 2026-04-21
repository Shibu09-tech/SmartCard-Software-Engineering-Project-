import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CreditCard, Trash2, X, Info, Wallet, TrendingUp, Sparkles, Search, Check } from 'lucide-react';

const Dashboard = ({ user }) => {
  const [cards, setCards] = useState([]);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [benefitsModal, setBenefitsModal] = useState({ isOpen: false, cardId: null, Action: 'view' });
  const [benefits, setBenefits] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculator, setCalculator] = useState({ isOpen: false, points: 0, valuePerPoint: 0.25, totalAmount: '' });

  // Form states
  const [cardForm, setCardForm] = useState({ bank_name: '', card_name: '', card_type: 'Credit', master_card_id: null });
  const [benefitForm, setBenefitForm] = useState({ category: 'Fuel', cashback_percent: '', reward_points: '', description: '' });
  const [masterCards, setMasterCards] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPredefined, setShowPredefined] = useState(true);

  const token = localStorage.getItem('token');
  const API_URL = 'http://localhost:5001/api';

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

  const fetchOffers = async () => {
    try {
      const res = await fetch(`${API_URL}/offers`);
      const data = await res.json();
      if (res.ok) setOffers(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMasterCards = async () => {
    try {
      const res = await fetch(`${API_URL}/cards/master`);
      const data = await res.json();
      if (res.ok) setMasterCards(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCards();
    fetchMasterCards();
    fetchOffers();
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
        setCardForm({ bank_name: '', card_name: '', card_type: 'Credit', master_card_id: null });
        setIsAddingCard(false);
        setSearchTerm('');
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
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Welcome {user?.name?.split(' ')[0] || 'User'}! 👋</h1>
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

      {/* Exclusive Daily Offers Section */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Exclusive Daily Offers</h2>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-6 -mx-2 px-2 custom-scrollbar">
          {offers.map((offer, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -5, shadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }}
              className="min-w-[320px] bg-white border border-slate-100 p-6 rounded-3xl shadow-sm relative overflow-hidden flex-shrink-0 group"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/50 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest leading-none">
                  {offer.category}
                </span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{offer.bank_name}</span>
              </div>
              
              <h4 className="font-black text-slate-800 text-lg mb-1 relative z-10 leading-snug">{offer.title}</h4>
              <p className="text-sm text-slate-500 mb-6 line-clamp-2 relative z-10">{offer.description}</p>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50 relative z-10">
                <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Ends {new Date(offer.expiry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                </div>
                <button className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest transition-colors">Claim Now</button>
              </div>
            </motion.div>
          ))}
          {offers.length === 0 && (
            <div className="w-full py-10 bg-slate-50 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
               <Info className="w-8 h-8 mb-2" />
               <p className="font-bold">No new offers for today</p>
            </div>
          )}
        </div>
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
              
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full mb-4">
                {card.card_type}
              </div>

              {card.reward_balance > 0 && (
                <div className="mb-6 bg-blue-50/50 rounded-2xl p-4 border border-blue-100/30">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Rewards Balance</p>
                      <h4 className="text-2xl font-black text-slate-800">{card.reward_balance.toLocaleString()}<span className="text-xs ml-1 text-slate-500 font-medium">pts</span></h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Est. Value</p>
                      <p className="text-lg font-bold text-emerald-600">₹{(card.reward_balance * (masterCards.find(m => m.bank_name === card.bank_name && m.card_name === card.card_name)?.points_value_in_inr || 0.25)).toLocaleString()}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      const m = masterCards.find(m => m.bank_name === card.bank_name && m.card_name === card.card_name);
                      setCalculator({
                        isOpen: true,
                        points: card.reward_balance,
                        valuePerPoint: m ? m.points_value_in_inr : 0.25,
                        totalAmount: ''
                      });
                    }}
                    className="w-full mt-3 py-1.5 bg-white border border-blue-200 text-blue-600 text-[10px] font-black rounded-lg hover:bg-blue-50 transition-colors uppercase tracking-tight"
                  >
                    Redemption Calculator
                  </button>
                </div>
              )}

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
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Add New Card</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Select a predefined card to auto-add benefits!</p>
                </div>
                <button onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:bg-slate-100 p-2 rounded-lg cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
                  <button 
                    onClick={() => setShowPredefined(true)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${showPredefined ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    PREDEFINED
                  </button>
                  <button 
                    onClick={() => setShowPredefined(false)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${!showPredefined ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    CUSTOM
                  </button>
                </div>

                {showPredefined ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search cards (e.g. HDFC, Amex...)"
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="max-height-[200px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                      {masterCards
                        .filter(m => 
                          m.bank_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.card_name.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map(m => (
                          <button
                            key={m.id}
                            onClick={() => {
                              setCardForm({
                                bank_name: m.bank_name,
                                card_name: m.card_name,
                                card_type: m.card_type,
                                master_card_id: m.id
                              });
                              setShowPredefined(false);
                            }}
                            className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group flex justify-between items-center"
                          >
                            <div>
                              <p className="text-xs font-bold text-blue-600 uppercase tracking-tight">{m.bank_name}</p>
                              <p className="text-sm font-bold text-slate-800">{m.card_name}</p>
                            </div>
                            <Plus className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                          </button>
                        ))}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleAddCard} className="space-y-4">
                    {cardForm.master_card_id && (
                      <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                               <Sparkles className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                               <p className="text-xs font-bold text-blue-800 leading-none">Smart Mode Active</p>
                               <p className="text-[10px] text-blue-600 font-medium">Benefits will be auto-added</p>
                            </div>
                         </div>
                         <button 
                           type="button"
                           onClick={() => setCardForm({...cardForm, master_card_id: null})}
                           className="text-[10px] font-bold text-blue-700 bg-white px-2 py-1 rounded-md shadow-sm hover:bg-blue-50"
                         >
                           RESET
                         </button>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        placeholder="e.g. Chase"
                        value={cardForm.bank_name}
                        onChange={(e) => setCardForm({...cardForm, bank_name: e.target.value, master_card_id: null})}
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
                        onChange={(e) => setCardForm({...cardForm, card_name: e.target.value, master_card_id: null})}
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
                      <button type="submit" className="w-full cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2">
                        {cardForm.master_card_id ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {cardForm.master_card_id ? 'Add Predefined Card' : 'Save Custom Card'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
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

      {/* Rewards Calculator Modal */}
      <AnimatePresence>
        {calculator.isOpen && (
          <div className="fixed flex items-center justify-center p-4 inset-0 bg-slate-900/40 backdrop-blur-sm z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-100"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Redemption Calculator</h2>
                <button onClick={() => setCalculator({ ...calculator, isOpen: false })} className="text-slate-400 hover:bg-slate-100 p-2 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Your Balance</p>
                    <p className="text-xl font-black text-slate-800">{calculator.points.toLocaleString()} <span className="text-xs font-medium text-slate-500">pts</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-500 uppercase">Point Value</p>
                    <p className="text-xl font-black text-blue-600">₹{calculator.valuePerPoint}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Total Purchase Amount (₹)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 bg-slate-100 border-none rounded-2xl text-lg font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Enter amount (e.g. 1000)"
                    value={calculator.totalAmount}
                    onChange={(e) => setCalculator({ ...calculator, totalAmount: e.target.value })}
                  />
                </div>

                {calculator.totalAmount && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex justify-between items-center py-2 border-b border-slate-100 border-dashed">
                      <span className="text-slate-500 font-medium text-sm">Points Redeemable</span>
                      <span className="font-bold text-slate-800">
                        {Math.min(calculator.points, Math.floor(calculator.totalAmount / calculator.valuePerPoint)).toLocaleString()} pts
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100 border-dashed">
                      <span className="text-slate-500 font-medium text-sm">Value from Points</span>
                      <span className="font-bold text-emerald-600">
                        - ₹{Math.min(calculator.points * calculator.valuePerPoint, calculator.totalAmount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-4">
                      <span className="text-slate-800 font-black text-lg">Balance to Pay</span>
                      <span className="font-black text-3xl text-blue-600">
                        ₹{Math.max(0, calculator.totalAmount - (calculator.points * calculator.valuePerPoint)).toLocaleString()}
                      </span>
                    </div>
                  </motion.div>
                )}
                
                <button 
                   onClick={() => setCalculator({ ...calculator, isOpen: false })}
                   className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-4 rounded-2xl transition-all shadow-lg"
                >
                  GOT IT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
