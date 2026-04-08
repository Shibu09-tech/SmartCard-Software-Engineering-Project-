import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, CreditCard, CheckCircle2, TrendingUp, Info, ExternalLink } from 'lucide-react';

const APP_LINKS = {
  'Shopping': [
    { name: 'Amazon', url: 'https://www.amazon.in', icon: '🛒' },
    { name: 'Flipkart', url: 'https://www.flipkart.com', icon: '🛍️' },
    { name: 'Myntra', url: 'https://www.myntra.com', icon: '👗' },
    { name: 'Nykaa', url: 'https://www.nykaa.com', icon: '💄' },
    { name: 'Ajio', url: 'https://www.ajio.com', icon: '👕' },
    { name: 'Croma', url: 'https://www.croma.com', icon: '💻' }
  ],
  'Dining': [
    { name: 'Zomato', url: 'https://www.zomato.com', icon: '🍽️' },
    { name: 'Swiggy', url: 'https://www.swiggy.com', icon: '🍔' },
    { name: 'EazyDiner', url: 'https://www.eazydiner.com', icon: '🍾' },
    { name: 'Domino\'s', url: 'https://www.dominos.co.in', icon: '🍕' }
  ],
  'Travel': [
    { name: 'MakeMyTrip', url: 'https://www.makemytrip.com', icon: '✈️' },
    { name: 'Agoda', url: 'https://www.agoda.com', icon: '🏨' },
    { name: 'Goibibo', url: 'https://www.goibibo.com', icon: '🏖️' },
    { name: 'IRCTC', url: 'https://www.irctc.co.in', icon: '🚆' },
    { name: 'Uber', url: 'https://www.uber.com', icon: '🚗' },
    { name: 'Ola', url: 'https://www.olacabs.com', icon: '🚖' }
  ],
  'Fuel': [
    { name: 'IndianOil ONE', url: 'https://iocl.com', icon: '⛽' },
    { name: 'HP Pay', url: 'https://www.hindustanpetroleum.com', icon: '⛽' },
    { name: 'BPCL SmartDrive', url: 'https://www.bharatpetroleum.in', icon: '⛽' },
    { name: 'Nearby Stations', url: 'https://www.google.com/maps/search/gas+station', icon: '📍' },
  ],
  'Online Payments': [
    { name: 'Paytm', url: 'https://paytm.com/', icon: '📱' },
    { name: 'Google Pay', url: 'https://pay.google.com', icon: '💳' },
    { name: 'PhonePe', url: 'https://www.phonepe.com', icon: '💸' },
    { name: 'CRED', url: 'https://cred.club', icon: '🌟' }
  ]
};

const Recommendation = ({ user }) => {
  const [form, setForm] = useState({ category: 'Shopping', amount: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const API_URL = 'http://localhost:5000/api';

  const getRecommendation = async (e) => {
    e.preventDefault();
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/recommendation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ category: form.category, amount: Number(form.amount) })
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Server error');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Card Recommender</h1>
        <p className="text-slate-500 text-sm">Find the best card to maximize your rewards for a specific transaction.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <form onSubmit={getRecommendation} className="flex flex-col md:flex-row items-end gap-6">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
            <select
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              value={form.category}
              onChange={(e) => setForm({...form, category: e.target.value})}
            >
              <option value="Fuel">Fuel</option>
              <option value="Shopping">Shopping</option>
              <option value="Dining">Dining</option>
              <option value="Travel">Travel</option>
              <option value="Online Payments">Online Payments</option>
            </select>
          </div>
          <div className="flex-1 w-full relative">
            <label className="block text-sm font-medium text-slate-700 mb-2">Amount Spent</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input
                type="number"
                placeholder="100.00"
                className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={form.amount}
                onChange={(e) => setForm({...form, amount: e.target.value})}
              />
            </div>
          </div>
          <div className="w-full md:w-auto mt-4 md:mt-0">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
            >
              <Search className="w-5 h-5" />
              {loading ? 'Analyzing...' : 'Find Best Card'}
            </button>
          </div>
        </form>
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
      </div>

      {result && result.recommended_card ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Winner Card Output */}
          <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-100/50 rounded-3xl border border-green-200/60 p-8 relative overflow-hidden shadow-[0_20px_60px_-15px_rgba(16,185,129,0.2)] hover:shadow-[0_20px_60px_-10px_rgba(16,185,129,0.3)] transition-all duration-500 group">
            <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
              <CheckCircle2 className="w-48 h-48 text-green-500" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
              <div className="w-24 h-24 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-500">
                <CreditCard className="w-10 h-10 text-green-600" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <span className="inline-block px-3 py-1 bg-green-200 text-green-800 text-xs font-bold uppercase tracking-wider rounded-full mb-3">
                  Highly Recommended
                </span>
                <h2 className="text-2xl font-black text-slate-800 mb-1">{result.recommended_card.card_name}</h2>
                <p className="text-slate-600 font-medium mb-4">{result.recommended_card.bank_name}</p>
                
                <div className="bg-white/80 backdrop-blur border border-white p-4 rounded-xl inline-flex flex-col md:flex-row gap-6">
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Estimated Value Return</span>
                    <div className="flex items-center gap-2 text-green-600">
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-2xl font-black">₹{result.recommended_card.totalEstimatedValue.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="w-px bg-slate-200 hidden md:block"></div>
                  <div className="flex flex-col">
                    <span className="text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Reasoning</span>
                    <span className="text-slate-800 font-medium">{result.recommended_card.explanation}</span>
                  </div>
                </div>

                {/* Direct App Integration Shortcuts */}
                <div className="mt-8 pt-6 border-t border-green-200/50 w-full">
                  <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-slate-500" /> Use your {result.recommended_card.bank_name} Card Now On:
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {APP_LINKS[form.category]?.map(app => (
                      <a
                        key={app.name}
                        href={app.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/90 backdrop-blur rounded-xl shadow-sm border border-slate-200 hover:border-green-400 hover:shadow-md hover:-translate-y-0.5 transition-all font-medium text-slate-700 text-sm group/link"
                      >
                        <span className="text-xl group-hover/link:scale-110 transition-transform">{app.icon}</span> Checkout on {app.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
              <Info className="w-5 h-5 text-slate-400" />
              <h3 className="font-semibold text-slate-700">Alternative Options (Comparison)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-100 border-t">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Card Name</th>
                    <th className="px-6 py-3 font-semibold">Benefit Details</th>
                    <th className="px-6 py-3 font-semibold text-right">Value Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.comparison.map((c, i) => (
                    <tr key={c.card_id} className={`hover:bg-slate-50 transition-colors ${i === 0 ? 'bg-green-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-800">{c.card_name}</p>
                        <p className="text-xs text-slate-500">{c.bank_name}</p>
                      </td>
                      <td className="px-6 py-4">{c.explanation}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-800">
                        ₹{c.totalEstimatedValue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </motion.div>
      ) : result?.message && (
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-slate-600 mt-6 mt">
          <Info className="w-8 h-8 mx-auto -text-slate-400 mb-3" />
          <p>{result.message}</p>
          <p className="text-sm mt-1">Try adding the appropriate benefits to your cards first.</p>
        </div>
      )}
    </div>
  );
};

export default Recommendation;
