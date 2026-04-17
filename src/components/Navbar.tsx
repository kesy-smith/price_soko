/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LayoutDashboard, PlusCircle, LogOut, User } from 'lucide-react';
import { auth } from '../firebase';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: 'view' | 'add';
  setActiveTab: (tab: 'view' | 'add') => void;
  user: UserProfile | null;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, user }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t-2 border-primary px-6 py-4 flex items-center justify-between z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b-2">
      <div className="flex items-center gap-8">
        <button
          onClick={() => setActiveTab('view')}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition ${activeTab === 'view' ? 'text-primary' : 'text-text-muted'}`}
        >
          <LayoutDashboard size={24} />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider">Prix</span>
        </button>
        <button
          onClick={() => setActiveTab('add')}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition ${activeTab === 'add' ? 'text-primary' : 'text-text-muted'}`}
        >
          <PlusCircle size={24} />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider">Ajouter</span>
        </button>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="hidden md:flex flex-col items-end mr-2">
            <span className="text-sm font-bold text-text-main">{user.name}</span>
            {user.isTrusted && (
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold border border-primary">Contributeur de Confiance</span>
            )}
          </div>
        )}
        <button
          onClick={() => auth.signOut()}
          className="text-text-muted hover:text-accent transition"
          title="Déconnexion"
        >
          <LogOut size={24} />
        </button>
      </div>
    </nav>
  );
};
