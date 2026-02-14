import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MessageCircle, BookOpen, Brain, ArrowRight, Check } from 'lucide-react';
import LoginModal from '../components/LoginModal';
import { useNavigate } from 'react-router-dom';

const CheckIcon = () => (
    <div className="bg-green-100 p-0.5 rounded-full border border-green-300 text-green-600 flex items-center justify-center w-5 h-5">
        <Check size={12} strokeWidth={4} />
    </div>
);

const LandingPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleLoginSuccess = (data) => {
    localStorage.setItem('curio_session', JSON.stringify(data));
    setIsModalOpen(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-brand-bg overflow-hidden relative font-body text-brand-text">
      {/* Decorative Background Elements */}
      <div className="absolute top-20 left-10 text-brand-secondary opacity-20 -rotate-12 transform pointer-events-none">
        <Sparkles size={120} />
      </div>
      <div className="absolute bottom-20 right-10 text-brand-accent opacity-20 rotate-12 transform pointer-events-none">
        <Brain size={140} />
      </div>

      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3 select-none">
          <img src="/logo.png" alt="CurioBot Logo" className="w-16 h-16 object-cover rounded-full" />
          <span className="text-3xl font-display font-bold text-brand-primary">CurioBot</span>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="font-bold text-gray-700 hover:text-brand-primary transition-colors cursor-pointer text-lg"
        >
          Login
        </button>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 md:py-20 flex flex-col md:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight text-gray-900 mb-6">
              Wait, <span className="text-brand-primary relative inline-block">
                Why?
                <svg className="absolute w-full h-3 -bottom-1 left-0" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="#FFB347" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 font-medium leading-relaxed max-w-lg">
              The smartest AI friend for curious kids! Ask anything, explore everything, and learn something new every day.
            </p>
          </motion.div>

          <div className="flex flex-col sm:flex-row items-start gap-4">
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsModalOpen(true)}
              className="group bg-brand-accent text-white font-display font-bold text-2xl py-4 px-8 rounded-full border-3 border-gray-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] hover:translate-y-1 transition-all flex items-center gap-3 cursor-pointer"
            >
              Start Adventure
              <ArrowRight className="group-hover:translate-x-1 transition-transform" strokeWidth={3} />
            </motion.button>
          </div>
          
          <div className="flex gap-6 pt-2 text-base font-bold text-gray-500">
             <span className="flex items-center gap-2"><CheckIcon /> Safe & Secure</span>
             <span className="flex items-center gap-2"><CheckIcon /> Parent Approved</span>
          </div>
        </div>

        <motion.div 
          className="flex-1 relative w-full"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Hero Image / Illustration Placeholder using CSS shapes and icons */}
          <div className="relative w-full aspect-square max-w-[500px] mx-auto">
             <div className="absolute inset-0 bg-brand-secondary/20 rounded-full blur-3xl animate-pulse"></div>
             
             <motion.div 
                whileHover={{ rotate: 0, scale: 1.02 }}
                className="relative bg-white border-4 border-gray-900 rounded-[3rem] p-8 shadow-[12px_12px_0px_0px_var(--color-secondary)] transform rotate-2 transition-all duration-300"
             >
                <div className="space-y-6 mt-6">
                   {/* User Message */}
                   <div className="flex justify-end">
                       <div className="bg-blue-100 p-4 rounded-2xl rounded-tr-none border-2 border-blue-200 max-w-[80%]">
                          <p className="font-bold text-gray-800 text-lg">Why is the sky blue? 🌍</p>
                       </div>
                   </div>
                   
                   {/* Bot Message */}
                   <div className="flex justify-start">
                       <div className="bg-brand-primary/10 p-5 rounded-2xl rounded-tl-none border-2 border-brand-primary/20 max-w-[90%]">
                          <p className="font-medium text-gray-800 text-lg leading-relaxed">
                            Great question! 🌤️ Imagine sunlight is like a rainbow falling from the sky. When it bumps into air particles, the blue color scatters everywhere!
                          </p>
                       </div>
                   </div>
                </div>
             </motion.div>
             
             {/* Floating badges */}
             <motion.div 
               animate={{ y: [0, -10, 0] }}
               transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
               className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl border-3 border-gray-900 shadow-comic rotate-12 z-20"
             >
                <BookOpen className="text-brand-accent" size={32} />
             </motion.div>
             
             <motion.div 
               animate={{ y: [0, -15, 0] }}
               transition={{ repeat: Infinity, duration: 4, delay: 1, ease: "easeInOut" }}
               className="absolute -bottom-10 -left-6 bg-white p-4 rounded-2xl border-3 border-gray-900 shadow-comic -rotate-6 z-20"
             >
                <MessageCircle className="text-brand-primary" size={32} />
             </motion.div>
          </div>
        </motion.div>
      </main>

      <LoginModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default LandingPage;
