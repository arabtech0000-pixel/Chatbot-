import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Database,
  LogIn,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { firebaseProjectInfo } from '../services/firebaseClient';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassInput } from '../components/ui/GlassInput';

export const ProfilePage: React.FC = () => {
  const {
    user,
    updateUser,
    navigate,
    signOut,
    firebaseUser,
    rtdbConnected,
    firebaseError,
    clearFirebaseError,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user.name, user.email]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSaving(true);
    try {
      await updateUser({ name: name.trim(), email: email.trim() });
    } finally {
      setSaving(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    clearFirebaseError();
    if (!authEmail.trim() || !authPassword) return;
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        await registerWithEmail(authName.trim(), authEmail, authPassword);
      } else {
        await signInWithEmail(authEmail, authPassword);
      }
      setAuthPassword('');
    } catch (err) {
      setLocalAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalAuthError(null);
    clearFirebaseError();
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLocalAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const displayedError = localAuthError || firebaseError;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <GlassCard className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#5AB0FF] to-[#1252B3] border border-white/25 flex items-center justify-center text-xl font-semibold text-white shadow-[0_8px_24px_rgba(38,138,255,0.35)]">
              {user.avatarInitials}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--kimi-text-primary)]">{user.name}</h3>
              <p className="text-xs text-[var(--kimi-text-secondary)] flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{user.email}</span>
              </p>
              <p className="text-xs text-[#268AFF] mt-1">{user.subscriptionStatus}</p>
            </div>
          </div>

          <GlassButton variant="glass" size="sm" onClick={() => navigate('upgrade')}>
            <Crown className="w-3.5 h-3.5 text-[#268AFF]" />
            <span>View Plans</span>
          </GlassButton>
        </GlassCard>

        {/* Firebase Authentication & Realtime Database Sync Card */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl kimi-glass-subcard flex items-center justify-center">
                <Database className="w-4 h-4 text-[#268AFF]" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">
                  Firebase Auth &amp; Realtime Database
                </h3>
                <p className="text-xs text-[var(--kimi-text-secondary)]">
                  Project: {firebaseProjectInfo.projectId}
                </p>
              </div>
            </div>

            {firebaseUser ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{rtdbConnected ? 'Synced' : 'Authenticated'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full kimi-glass-subcard px-3 py-1 text-xs font-medium text-[var(--kimi-text-secondary)]">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Local session</span>
              </span>
            )}
          </div>

          {displayedError && (
            <div
              role="alert"
              className="rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-400 leading-relaxed"
            >
              {displayedError}
            </div>
          )}

          {firebaseUser ? (
            <div className="rounded-2xl kimi-glass-subcard p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--kimi-text-primary)] truncate">
                  Signed in as {firebaseUser.email || firebaseUser.displayName || firebaseUser.uid}
                </p>
                <p className="text-[11px] text-[var(--kimi-text-muted)] mt-0.5 truncate">
                  Sync path: users/{firebaseUser.uid}/workspace
                </p>
              </div>
              <GlassButton variant="danger" size="sm" onClick={signOut}>
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </GlassButton>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <GlassButton
                  type="button"
                  variant="glass"
                  size="sm"
                  disabled={authLoading}
                  onClick={() => void handleGoogleSignIn()}
                >
                  <LogIn className="w-4 h-4 text-[#268AFF]" />
                  <span>Continue with Google</span>
                </GlassButton>

                <div className="flex items-center rounded-full kimi-glass-subcard p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setLocalAuthError(null);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                      authMode === 'signin'
                        ? 'bg-[#268AFF] text-white'
                        : 'text-[var(--kimi-text-secondary)]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setLocalAuthError(null);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                      authMode === 'signup'
                        ? 'bg-[#268AFF] text-white'
                        : 'text-[var(--kimi-text-secondary)]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              </div>

              <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-3">
                {authMode === 'signup' && (
                  <GlassInput
                    label="Full Name"
                    placeholder="Ashiraf Ashes"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                  />
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <GlassInput
                    label="Email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                  />
                  <GlassInput
                    label="Password"
                    type="password"
                    required
                    placeholder="Minimum 6 characters"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                  />
                </div>
                <div className="flex justify-end">
                  <GlassButton type="submit" variant="primary" size="sm" disabled={authLoading}>
                    {authMode === 'signup' ? (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>{authLoading ? 'Creating...' : 'Create Account'}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>{authLoading ? 'Signing in...' : 'Sign In with Email'}</span>
                      </>
                    )}
                  </GlassButton>
                </div>
              </form>
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)] mb-4">
            Account Details
          </h3>
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <GlassInput
              label="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <GlassInput
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="flex items-center justify-between pt-2">
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={() => navigate('settings')}
              >
                <Settings className="w-4 h-4" />
                <span>Account Preferences</span>
              </GlassButton>
              <GlassButton type="submit" variant="primary" size="sm" disabled={saving}>
                <UserCheck className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </GlassButton>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="p-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--kimi-text-primary)]">Session Control</p>
            <p className="text-xs text-[var(--kimi-text-secondary)]">
              Sign out of this workspace session
            </p>
          </div>
          <GlassButton variant="danger" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </GlassButton>
        </GlassCard>
      </div>
    </div>
  );
};
