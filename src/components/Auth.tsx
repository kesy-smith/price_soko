/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile } from '../types';
import { LogIn, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthProps {
  onAuthSuccess: (user: UserProfile) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'login' | 'complete-profile'>('login');
  const [tempUid, setTempUid] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists()) {
        onAuthSuccess(userDoc.data() as UserProfile);
      } else {
        setTempUid(user.uid);
        setName(user.displayName || '');
        setStep('complete-profile');
      }
    } catch (error) {
      console.error('Login failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    
    setLoading(true);
    const profile: UserProfile = {
      uid: tempUid,
      name,
      phone,
      createdAt: Date.now(),
      isTrusted: false,
    };

    try {
      await setDoc(doc(db, 'users', tempUid), profile);
      onAuthSuccess(profile);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${tempUid}`);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'complete-profile') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full mx-auto p-6 bg-surface rounded-card border border-border-theme shadow-sm mt-10"
      >
        <h2 className="text-2xl font-bold text-text-main mb-6 font-sans uppercase">Complétez votre profil</h2>
        <form onSubmit={handleCompleteProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Nom complet</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-theme border border-border-theme bg-bg-app focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition text-sm"
              placeholder="Ex: Jean Mukendi"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-muted mb-1 uppercase tracking-wider">Numéro de téléphone</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-theme border border-border-theme bg-bg-app focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition text-sm"
              placeholder="Ex: +243..."
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:opacity-90 text-white font-bold py-3 rounded-theme transition flex items-center justify-center gap-2"
          >
            {loading ? 'Chargement...' : (
              <>
                <UserPlus size={20} />
                Continuer
              </>
            )}
          </button>
        </form>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center space-y-8 mt-10">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-primary/10 p-8 rounded-full border-2 border-primary"
      >
        <LogIn size={64} className="text-primary" />
      </motion.div>
      <div className="space-y-4">
        <h1 className="text-4xl font-black text-primary font-sans tracking-tight uppercase">Soko Price</h1>
        <p className="text-text-muted max-w-xs mx-auto">
          Accédez aux prix des marchés du Sud-Kivu en un clic.
        </p>
      </div>
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full max-w-xs bg-surface border-2 border-border-theme hover:border-primary text-text-main font-bold py-4 px-6 rounded-theme flex items-center justify-center gap-4 transition-all shadow-sm active:scale-95"
      >
        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
        {loading ? 'Connexion...' : 'Se connecter avec Google'}
      </button>
    </div>
  );
};
