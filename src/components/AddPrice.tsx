/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CATEGORIES, LOCATIONS, UNITS } from '../constants';
import { Category, UserProfile, PriceSubmission } from '../types';
import { Send, MapPin, Tag, Package, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface AddPriceProps {
  user: UserProfile;
  onSuccess: () => void;
}

export const AddPrice: React.FC<AddPriceProps> = ({ user, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [category, setCategory] = useState<Category>('Food');
  const [comment, setComment] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !price) return;

    setLoading(true);
    const id = crypto.randomUUID();
    const submission: PriceSubmission = {
      id,
      productId: productName.toLowerCase().trim(),
      productName,
      price: parseFloat(price),
      unit,
      location,
      category,
      comment,
      userId: user.uid,
      userName: user.name,
      createdAt: Date.now(),
    };

    try {
      await addDoc(collection(db, 'prices'), submission);
      onSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'prices');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="pb-24 md:pb-8 max-w-2xl mx-auto"
    >
      <div className="mb-8 p-6 bg-primary text-white rounded-card">
        <h2 className="text-3xl font-black tracking-tight uppercase">Ajouter un prix</h2>
        <p className="opacity-80 text-sm">Contribuez à la communauté en partageant les prix actuels.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-surface p-6 rounded-card border border-border-theme shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Name */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              <Package size={14} /> Produit
            </label>
            <input
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Ex: Riz, Haricots, Carburant"
              className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              <Tag size={14} /> Catégorie
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              Prix (FC)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm pr-12 font-mono"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-text-muted text-xs">FC</span>
            </div>
          </div>

          {/* Unit */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              Unité
            </label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm"
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
              <MapPin size={14} /> Marché / Ville
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none text-sm"
            >
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        {/* Comment */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">
            <Info size={14} /> Commentaire (optionnel)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Précisez la qualité ou une observation..."
            rows={3}
            className="w-full px-4 py-3 rounded-theme bg-bg-app border border-border-theme focus:ring-1 focus:ring-primary focus:bg-white transition outline-none resize-none text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent text-white py-4 rounded-theme font-black text-sm uppercase tracking-widest hover:opacity-90 transition active:scale-95 flex items-center justify-center gap-3 shadow-md"
        >
          {loading ? 'Publication...' : (
            <>
              <Send size={18} />
              Publier le prix
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};
