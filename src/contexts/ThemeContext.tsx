import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

type Theme = 'light' | 'dark' | 'system';
type Language = 'en' | 'fr';

interface ThemeContextType {
  theme: Theme;
  language: Language;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.browse': 'Browse',
    'nav.messages': 'Messages',
    'nav.notifications': 'Notifications',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.about': 'About',
    'nav.help': 'Help',
    'nav.logout': 'Logout',
    
    // Common
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.back': 'Back',
    
    // Auth
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.fullName': 'Full Name',
    'auth.pendingApproval': 'Waiting for admin approval',
    'auth.blocked': 'Account blocked',
    
    // Profile
    'profile.title': 'Profile',
    'profile.companyInfo': 'Company Information',
    'profile.companyName': 'Company Name',
    'profile.companyDescription': 'Company Description',
    'profile.yearsExperience': 'Years of Experience',
    'profile.location': 'Location',
    'profile.memberSince': 'Member Since',
    
    // Settings
    'settings.title': 'Settings',
    'settings.theme': 'Theme',
    'settings.language': 'Language',
    'settings.light': 'Light',
    'settings.dark': 'Dark',
    'settings.system': 'System',
    'settings.changePassword': 'Change Password',
    
    // About
    'about.title': 'About TRADELINK',
    'about.mission': 'Our Mission',
    'about.founder': 'Founder',
    
    // Help
    'help.title': 'Help Center',
    'help.howItWorks': 'How It Works',
    'help.faq': 'FAQ',
  },
  fr: {
    // Navigation
    'nav.dashboard': 'Tableau de bord',
    'nav.browse': 'Parcourir',
    'nav.messages': 'Messages',
    'nav.notifications': 'Notifications',
    'nav.profile': 'Profil',
    'nav.settings': 'Paramètres',
    'nav.about': 'À propos',
    'nav.help': 'Aide',
    'nav.logout': 'Déconnexion',
    
    // Common
    'common.save': 'Enregistrer',
    'common.cancel': 'Annuler',
    'common.edit': 'Modifier',
    'common.delete': 'Supprimer',
    'common.search': 'Rechercher',
    'common.filter': 'Filtrer',
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.success': 'Succès',
    'common.back': 'Retour',
    
    // Auth
    'auth.login': 'Connexion',
    'auth.register': 'Inscription',
    'auth.email': 'E-mail',
    'auth.password': 'Mot de passe',
    'auth.fullName': 'Nom complet',
    'auth.pendingApproval': 'En attente d\'approbation',
    'auth.blocked': 'Compte bloqué',
    
    // Profile
    'profile.title': 'Profil',
    'profile.companyInfo': 'Informations sur l\'entreprise',
    'profile.companyName': 'Nom de l\'entreprise',
    'profile.companyDescription': 'Description de l\'entreprise',
    'profile.yearsExperience': 'Années d\'expérience',
    'profile.location': 'Localisation',
    'profile.memberSince': 'Membre depuis',
    
    // Settings
    'settings.title': 'Paramètres',
    'settings.theme': 'Thème',
    'settings.language': 'Langue',
    'settings.light': 'Clair',
    'settings.dark': 'Sombre',
    'settings.system': 'Système',
    'settings.changePassword': 'Changer le mot de passe',
    
    // About
    'about.title': 'À propos de TRADELINK',
    'about.mission': 'Notre Mission',
    'about.founder': 'Fondateur',
    
    // Help
    'help.title': 'Centre d\'aide',
    'help.howItWorks': 'Comment ça marche',
    'help.faq': 'FAQ',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<Theme>('light');
  const [language, setLanguageState] = useState<Language>('fr');

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('tradelink-theme') as Theme;
    const savedLang = localStorage.getItem('tradelink-language') as Language;
    
    if (savedTheme) setThemeState(savedTheme);
    if (savedLang) setLanguageState(savedLang);
  }, []);

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      root.classList.remove('light', 'dark');
      root.classList.add(theme === 'system' ? (media.matches ? 'dark' : 'light') : theme);
    };
    apply();
    if (theme === 'system') {
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Sync with database when user is logged in
  useEffect(() => {
    if (!user) return;

    const loadPreferences = async () => {
      const { data } = await supabase
        .from('user_preferences')
        .select('theme, language')
        .eq('user_id', user.id)
        .single();

      if (data) {
        if (data.theme) setThemeState(data.theme as Theme);
        if (data.language) setLanguageState(data.language as Language);
      }
    };

    loadPreferences();
  }, [user]);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('tradelink-theme', newTheme);

    if (user) {
      await supabase
        .from('user_preferences')
        .upsert({ user_id: user.id, theme: newTheme }, { onConflict: 'user_id' });
    }
  };

  const setLanguage = async (newLang: Language) => {
    setLanguageState(newLang);
    localStorage.setItem('tradelink-language', newLang);

    if (user) {
      await supabase
        .from('user_preferences')
        .upsert({ user_id: user.id, language: newLang }, { onConflict: 'user_id' });
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <ThemeContext.Provider value={{ theme, language, setTheme, setLanguage, t }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
