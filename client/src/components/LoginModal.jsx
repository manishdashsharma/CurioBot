import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Mail } from 'lucide-react';
import api from '../api';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [consentText, setConsentText] = useState('I agree to the Terms and my parent says it\'s okay to use CurioBot!');

  React.useEffect(() => {
    if (isOpen) {
      fetchConsent();
    }
  }, [isOpen]);

  const fetchConsent = async () => {
    try {
      const res = await api.get('/consent');
      if (res.data.success) {
         // Construct a friendly message from the data
         const data = res.data.data;
         setConsentText(`I agree to the ${data.platform} Terms. ${data.data_usage}`);
      }
    } catch (err) {
      console.error('Failed to fetch consent:', err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!consent) {
      setError('Please ask your parent to check the box!');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/register', {
        email,
        consent_accepted: consent,
      });
      
      if (response.data.success) {
        onLoginSuccess(response.data.data);
      } else {
        setError(response.data.message || 'Something went wrong!');
      }
    } catch (err) {
      console.error(err);
      setError('Oops! Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, rotate: -5, y: 50 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0.8, rotate: 5, y: 50 }}
            className="bg-white w-full max-w-md p-8 rounded-[2rem] border-4 border-gray-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute -top-4 -right-4 bg-red-400 text-white p-2 rounded-full border-2 border-gray-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] hover:scale-110 transition-transform cursor-pointer"
            >
              <X size={24} strokeWidth={3} />
            </button>

            <h2 className="text-3xl font-display font-bold text-center mb-6 text-gray-800">
              Join the Adventure! 🚀
            </h2>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-lg font-bold text-gray-700 ml-2">
                  Parent's Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="hello@example.com"
                    className="w-full pl-12 pr-4 py-4 text-lg border-3 border-gray-900 rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-primary/30 transition-all font-body"
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-xl border-2 border-blue-100">
                <div className="relative flex items-center pt-1">
                  <input
                    type="checkbox"
                    id="consent"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="w-6 h-6 border-2 border-gray-900 rounded-md cursor-pointer accent-brand-primary"
                  />
                </div>
                <label htmlFor="consent" className="text-sm text-gray-600 leading-tight cursor-pointer font-medium">
                  {consentText}
                </label>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-100 text-red-600 p-3 rounded-xl text-center font-bold border-2 border-red-200"
                >
                  {error}
                </motion.div>
              )}

              <motion.button
                whileHover={{ scale: 1.02, translateY: -2 }}
                whileTap={{ scale: 0.98, translateY: 0 }}
                type="submit"
                disabled={loading}
                className="w-full bg-brand-primary text-white font-display font-bold text-xl py-4 rounded-2xl border-3 border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:shadow-none transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="animate-spin text-2xl">⏳</span>
                ) : (
                  <>
                    Let's Go! <Check strokeWidth={4} />
                  </>
                )}
              </motion.button>
            </form>
            
            <p className="mt-6 text-center text-sm text-gray-400 font-medium">
              Made with ❤️ for curious minds
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
