/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PriceSubmission, Category } from '../types';
import { CATEGORIES, LOCATIONS } from '../constants';
import { Search, Filter, MapPin, Calendar, CreditCard, ChevronRight, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PriceList: React.FC = () => {
  const [prices, setPrices] = useState<PriceSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [filterLocation, setFilterLocation] = useState<string | 'All'>('All');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'prices'), orderBy('createdAt', 'desc'), limit(50));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PriceSubmission));
      setPrices(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'prices');
    });

    return () => unsubscribe();
  }, []);

  const filteredPrices = prices.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || p.category === filterCategory;
    const matchesLocation = filterLocation === 'All' || p.location === filterLocation;
    return matchesSearch && matchesCategory && matchesLocation;
  });

  const getPriceColor = (category: Category) => {
    switch (category) {
      case 'Food': return 'text-primary';
      case 'Fuel': return 'text-accent';
      case 'Transport': return 'text-primary';
      default: return 'text-text-muted';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="pb-24 md:pb-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-text-main tracking-tight uppercase">Marché local</h2>
          <p className="text-text-muted text-sm">Derniers prix mis à jour au Sud-Kivu.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-200 border-none rounded-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm placeholder:text-text-muted/50"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-theme transition ${showFilters ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-text-muted hover:bg-gray-300'}`}
          >
            <Filter size={18} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6 grid grid-cols-2 gap-4 bg-surface p-4 rounded-card border border-border-theme"
          >
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-text-muted tracking-widest pl-1">Catégorie</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="w-full px-4 py-2 bg-bg-app rounded-theme border border-border-theme text-xs outline-none"
              >
                <option value="All">Toutes</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black text-text-muted tracking-widest pl-1">Lieu</label>
              <select
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                className="w-full px-4 py-2 bg-bg-app rounded-theme border border-border-theme text-xs outline-none"
              >
                <option value="All">Tout le Sud-Kivu</option>
                {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-muted font-bold uppercase tracking-widest text-[10px]">Chargement des données...</p>
        </div>
      ) : filteredPrices.length === 0 ? (
        <div className="bg-surface rounded-card p-12 text-center border-2 border-dashed border-border-theme">
          <p className="text-text-muted font-medium italic text-sm">Aucun prix ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredPrices.map((p, idx) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={p.id}
              className="group bg-surface p-4 rounded-card border border-border-theme hover:border-primary transition duration-200 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-bg-app rounded-theme flex items-center justify-center text-xl shrink-0 border border-border-theme">
                  {p.category === 'Food' ? '🌾' : p.category === 'Fuel' ? '⛽' : p.category === 'Transport' ? '🏍️' : '📦'}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-text-main truncate uppercase tracking-tight">
                    {p.productName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-0.5 text-[11px] text-text-muted">
                    <span className="flex items-center gap-1">
                      <MapPin size={10} /> {p.location}
                    </span>
                    <span>1 {p.unit}</span>
                    <span className="flex items-center gap-1 opacity-60">
                      <Calendar size={10} /> {new Date(p.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className={`text-lg font-bold font-mono ${getPriceColor(p.category)}`}>
                    {p.price.toLocaleString()} FC
                  </div>
                  {p.comment && (
                    <div className="text-[9px] font-bold text-accent uppercase tracking-tighter opacity-80">
                      {p.comment.substring(0, 15)}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
