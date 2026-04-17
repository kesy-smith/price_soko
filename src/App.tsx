/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
// import { ErrorBoundary } from './components/ErrorBoundary';
import { Auth } from './components/Auth';
import { Navbar } from './components/Navbar';
import { PriceList } from './components/PriceList';
import { AddPrice } from './components/AddPrice';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'view' | 'add'>('view');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data() as UserProfile);
          } else {
            // User exists in Auth but not in Firestore yet (handling edge cases)
            setUser(null);
          }
        } catch (error) {
          console.error('Error fetching user profile', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-app">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [1, 0.7, 1]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-2xl font-black text-primary tracking-widest uppercase"
        >
          Soko Price
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-app text-text-main selection:bg-primary/10 selection:text-primary pb-10">
        {!user ? (

          <div className="pt-20 px-6">
            <Auth onAuthSuccess={(profile) => setUser(profile)} />
          </div>
        ) : (
          <>
            <Navbar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
            
            <main className="max-w-4xl mx-auto px-6 pt-10 md:pt-24">
              <AnimatePresence mode="wait">
                {activeTab === 'view' ? (
                  <PriceList key="list" />
                ) : (
                  <AddPrice 
                    key="add" 
                    user={user} 
                    onSuccess={() => setActiveTab('view')} 
                  />
                )}
              </AnimatePresence>
            </main>
          </>
        )}
      </div>
  );
}

