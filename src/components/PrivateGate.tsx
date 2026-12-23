import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Language, WEDDING_CONFIG } from '../data/wedding';
import {
  InviteVerificationResult,
  registerInvitedGuest,
  signInWithEmailPassword,
  verifyInvitation,
} from '../lib/authApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { PasswordInput } from './PasswordInput';
import { SiteLegalBar } from './SiteLegalBar';

interface PrivateGateProps {
  lang: Language;
  onToggleLang: () => void;
  accessDeniedMessage?: string | null;
  onAuthSuccess: () => Promise<void>;
}

type GateTab = 'signin' | 'register';

export function PrivateGate({
  lang,
  onToggleLang,
  accessDeniedMessage,
  onAuthSuccess,
}: PrivateGateProps) {
  const [tab, setTab] = useState<GateTab>('signin');

  // Sign-In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Registration Step 1 (Verify Invite Code + Last Name or Email)
  const [inviteCode, setInviteCode] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedInvite, setVerifiedInvite] =
    useState<InviteVerificationResult | null>(null);

  // Registration Step 2 (Profile + Password)
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const t = (en: string, es: string) => (lang === 'en' ? en : es);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setSignInLoading(true);
    setSignInError(null);

    try {
      await signInWithEmailPassword(signInEmail, signInPassword);
      await onAuthSuccess();
    } catch (err) {
      setSignInError(
        err instanceof Error
          ? err.message
          : t(
              'Invalid email or password. Please try again.',
              'Correo o contraseña incorrectos. Inténtalo de nuevo.'
            )
      );
    } finally {
      setSignInLoading(false);
    }
  };

  const handleVerifyInvite = async (e: FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setVerifyError(null);

    try {
      const result = await verifyInvitation(inviteCode, identifier);
      if (!result.valid) {
        setVerifyError(
          result.reason ??
            t(
              'We could not match that invitation code with your last name or email.',
              'No pudimos encontrar esa invitación con tu apellido o correo.'
            )
        );
        if (result.already_registered) {
          setTab('signin');
          if (identifier.includes('@')) setSignInEmail(identifier.trim());
          setSignInError(
            t(
              'This invitation is already registered. Please sign in with your email and password.',
              'Esta invitación ya está registrada. Inicia sesión con tu correo y contraseña.'
            )
          );
        }
        return;
      }

      setVerifiedInvite(result);
      setFullName(result.full_name || '');
      setRegEmail(
        result.email || (identifier.includes('@') ? identifier.trim() : '')
      );
      setPhone(result.phone_optional || '');
      setAddress(result.address_optional || '');
    } catch (err) {
      setVerifyError(
        err instanceof Error
          ? err.message
          : t(
              'Could not verify invitation right now. Please try again.',
              'No se pudo verificar la invitación. Inténtalo de nuevo.'
            )
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleCompleteRegistration = async (e: FormEvent) => {
    e.preventDefault();
    setRegisterError(null);

    if (password.length < 8) {
      setRegisterError(
        t(
          'Please choose a password of at least 8 characters.',
          'Elige una contraseña de al menos 8 caracteres.'
        )
      );
      return;
    }

    if (password !== confirmPassword) {
      setRegisterError(
        t(
          'Passwords do not match. Please re-enter them.',
          'Las contraseñas no coinciden.'
        )
      );
      return;
    }

    setRegistering(true);
    try {
      await registerInvitedGuest({
        inviteCode,
        identifier,
        fullName,
        email: regEmail,
        password,
        phoneOptional: phone,
        addressOptional: address,
      });
      await onAuthSuccess();
    } catch (err) {
      setRegisterError(
        err instanceof Error
          ? err.message
          : t(
              'Could not finish registration. Please try again.',
              'No se pudo completar el registro. Inténtalo de nuevo.'
            )
      );
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-ocean-700 text-white">
      <img
        src="/images/hero-panama.jpg"
        alt="Sunset wedding terrace overlooking the ocean in Panama City"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-ocean-700/80 via-ocean-500/65 to-coral-600/75" />

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-serif text-xl tracking-[0.2em] uppercase text-ivory">
          {WEDDING_CONFIG.monogram}
        </span>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label="Toggle language"
          className="inline-flex items-center gap-1.5 rounded-full border border-ivory/30 bg-palm/40 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-ivory backdrop-blur-sm transition-colors hover:border-gold-light hover:text-gold-light"
        >
          <Globe className="h-3.5 w-3.5" />
          {lang === 'en' ? 'ES' : 'EN'}
        </button>
      </header>

      {/* Main Centered Split Layout */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-8 lg:grid-cols-12 lg:py-12">
        {/* Left: Warm Welcome Copy */}
        <div className="text-center lg:col-span-6 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-light/35 bg-ivory/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-light backdrop-blur-sm">
            <Lock className="h-3.5 w-3.5" />
            {t('Private Invitation Only', 'Solo Con Invitación Privada')}
          </span>

          <h1 className="mt-6 font-serif text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl md:text-7xl">
            {lang === 'en' ? (
              <>
                Welcome to{' '}
                <span className="block text-gold-light">
                  Allison <span className="italic font-normal">&amp;</span> Ryan’s
                </span>
                Panama Wedding
              </>
            ) : (
              <>
                Bienvenidos a la Boda de{' '}
                <span className="block text-gold-light">
                  Allison <span className="italic font-normal">&amp;</span> Ryan
                </span>
                en Panamá
              </>
            )}
          </h1>

          <div className="mx-auto my-7 h-px w-36 hairline-gold lg:mx-0" />

          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-ivory/90 lg:justify-start">
            <MapPin className="h-3.5 w-3.5 text-gold-light" />
            {WEDDING_CONFIG.weekendDisplay[lang]}
          </p>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ivory/85 sm:text-base lg:mx-0">
            {t(
              'We are so glad you are here! To keep our celebration details, Panama travel guide, guest blog, and photo gallery private for our loved ones, please sign in or register using the invitation code from your email.',
              '¡Qué alegría tenerte aquí! Para mantener en privado los detalles de nuestra boda, guía de Panamá, blog de invitados y galería de fotos, inicia sesión o regístrate con el código de tu invitación.'
            )}
          </p>

          <div className="mt-8 hidden items-center gap-6 text-xs text-ivory/75 lg:flex">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-light" />
              {t('Private for Friends & Family', 'Privado para Familia y Amigos')}
            </span>
            <span className="inline-flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-gold-light" />
              {t('One-Time Invite Registration', 'Registro Único con Invitación')}
            </span>
          </div>
        </div>

        {/* Right: Auth / Invite Card */}
        <div className="mx-auto w-full max-w-md lg:col-span-6 lg:ml-auto lg:mr-0">
          <div className="rounded-3xl border border-sand-dark/60 bg-ivory p-7 text-ink shadow-2xl sm:p-9">
            {!isSupabaseConfigured ? (
              <div className="py-6 text-center">
                <h2 className="font-serif text-3xl text-palm">
                  Supabase Not Configured
                </h2>
                <p className="mt-3 text-sm text-stone">
                  Add <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code> to unlock guest sign-in.
                </p>
              </div>
            ) : (
              <>
                {accessDeniedMessage && (
                  <div className="mb-5 rounded-xl border border-terracotta/30 bg-terracotta/10 px-4 py-3 text-xs leading-relaxed text-terracotta">
                    {accessDeniedMessage}
                  </div>
                )}

                {/* Mode Tabs */}
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-sand p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('signin');
                      setSignInError(null);
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                      tab === 'signin'
                        ? 'bg-palm text-ivory shadow-sm'
                        : 'text-stone hover:text-palm'
                    }`}
                  >
                    {t('Sign In', 'Iniciar Sesión')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('register');
                      setVerifyError(null);
                      setRegisterError(null);
                    }}
                    className={`rounded-xl py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                      tab === 'register'
                        ? 'bg-palm text-ivory shadow-sm'
                        : 'text-stone hover:text-palm'
                    }`}
                  >
                    {t('Register', 'Registrarse')}
                  </button>
                </div>

                {/* TAB 1: Returning Guest / Admin Sign In */}
                {tab === 'signin' && (
                  <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                    <div>
                      <h2 className="font-serif text-3xl text-palm">
                        {t('Welcome Back', 'Bienvenido de Nuevo')}
                      </h2>
                      <p className="mt-1 text-xs text-stone">
                        {t(
                          'Sign in with the email and password you created during registration.',
                          'Inicia sesión con el correo y contraseña que creaste al registrarte.'
                        )}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="gate-signin-email"
                        className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm"
                      >
                        {t('Email Address', 'Correo Electrónico')}
                      </label>
                      <input
                        id="gate-signin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gate-signin-password"
                        className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm"
                      >
                        {t('Password', 'Contraseña')}
                      </label>
                      <PasswordInput
                        id="gate-signin-password"
                        required
                        autoComplete="current-password"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="••••••••"
                        wrapperClassName="mt-1.5"
                        className="w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                      />
                    </div>

                    {signInError && (
                      <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs font-medium text-terracotta">
                        {signInError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={signInLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md transition-colors hover:bg-coral-600 disabled:opacity-60"
                    >
                      {signInLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-white/90" />
                      )}
                      {t('Enter Wedding Website', 'Entrar al Sitio')}
                    </button>

                    <p className="pt-2 text-center text-xs text-stone">
                      {t('First time visiting?', '¿Primera vez aquí?')}{' '}
                      <button
                        type="button"
                        onClick={() => setTab('register')}
                        className="font-semibold text-palm underline decoration-gold underline-offset-2 hover:text-gold"
                      >
                        {t(
                          'Register with your invitation code',
                          'Regístrate con tu código de invitación'
                        )}
                      </button>
                    </p>
                  </form>
                )}

                {/* TAB 2A: Step 1 — Verify Invitation Code + Last Name or Email */}
                {tab === 'register' && !verifiedInvite && (
                  <form onSubmit={handleVerifyInvite} className="mt-6 space-y-4">
                    <div>
                      <h2 className="font-serif text-3xl text-palm">
                        {t('Find Your Invitation', 'Verifica Tu Invitación')}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-stone">
                        {t(
                          'Enter your personal invitation code along with either your last name or email address to create your account.',
                          'Ingresa tu código de invitación junto con tu apellido o correo electrónico para crear tu cuenta.'
                        )}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="gate-invite-code"
                        className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm"
                      >
                        {t('Invitation Code', 'Código de Invitación')} *
                      </label>
                      <input
                        id="gate-invite-code"
                        type="text"
                        required
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="e.g. ALVAREZ28 or PW28-XXXXXX"
                        className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 font-mono text-sm uppercase text-ink outline-none transition-colors focus:border-palm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gate-identifier"
                        className="block text-xs font-semibold uppercase tracking-[0.15em] text-palm"
                      >
                        {t(
                          'Last Name or Email Address',
                          'Apellido o Correo Electrónico'
                        )}{' '}
                        *
                      </label>
                      <input
                        id="gate-identifier"
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={t(
                          'e.g. Miller or jordan@example.com',
                          'ej. Miller o jordan@example.com'
                        )}
                        className="mt-1.5 w-full rounded-xl border border-sand-dark bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-palm"
                      />
                    </div>

                    {verifyError && (
                      <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs font-medium text-terracotta">
                        {verifyError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={verifying}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md transition-colors hover:bg-coral-600 disabled:opacity-60"
                    >
                      {verifying ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <KeyRound className="h-3.5 w-3.5 text-white/90" />
                      )}
                      {t('Verify Invitation', 'Verificar Invitación')}
                      {!verifying && <ArrowRight className="h-3.5 w-3.5" />}
                    </button>
                  </form>
                )}

                {/* TAB 2B: Step 2 — Complete Profile & Create Password */}
                {tab === 'register' && verifiedInvite && (
                  <form
                    onSubmit={handleCompleteRegistration}
                    className="mt-5 space-y-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setVerifiedInvite(null);
                        setRegisterError(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-stone hover:text-palm"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      {t('Change invitation code', 'Cambiar código')}
                    </button>

                    <div className="flex items-start gap-2.5 rounded-xl border border-palm/20 bg-palm/5 px-3.5 py-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-palm" />
                      <div className="text-xs text-palm">
                        <span className="font-semibold">
                          {t('Invitation verified!', '¡Invitación verificada!')}
                        </span>{' '}
                        {verifiedInvite.household_name
                          ? `(${verifiedInvite.household_name})`
                          : ''}
                        <span className="block text-stone">
                          {t(
                            'Complete your details and create a password for future visits.',
                            'Completa tus datos y crea una contraseña para futuras visitas.'
                          )}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                        {t('Full Name', 'Nombre Completo')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Jordan Miller"
                        className="mt-1 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                        {t('Email Address (for Sign In)', 'Correo Electrónico')} *
                      </label>
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                          {t('Phone Number', 'Teléfono')}
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 (401) 555-0199"
                          className="mt-1 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                          {t('Mailing Address', 'Dirección Postal')}
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder={t(
                            'Street, City, State',
                            'Calle, Ciudad, Estado'
                          )}
                          className="mt-1 w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                          {t('Create Password', 'Crear Contraseña')} *
                        </label>
                        <PasswordInput
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 8 chars"
                          wrapperClassName="mt-1"
                          className="w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-palm">
                          {t('Confirm Password', 'Confirmar Contraseña')} *
                        </label>
                        <PasswordInput
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          wrapperClassName="mt-1"
                          className="w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
                        />
                      </div>
                    </div>

                    {registerError && (
                      <p className="rounded-xl bg-terracotta/10 px-4 py-2.5 text-xs font-medium text-terracotta">
                        {registerError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={registering}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-coral-500 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition-colors hover:bg-coral-600 disabled:opacity-60"
                    >
                      {registering && <Loader2 className="h-4 w-4 animate-spin" />}
                      {t('Create Account & Enter', 'Crear Cuenta y Entrar')}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 w-full">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-6 py-4 text-xs text-ivory/75 sm:flex-row">
          <span>{WEDDING_CONFIG.domain}</span>
          <a
            href={`mailto:${WEDDING_CONFIG.email}`}
            className="inline-flex items-center gap-1.5 hover:text-gold-light"
          >
            <Mail className="h-3.5 w-3.5" />
            {t('Need help with your code?', '¿Necesitas ayuda con tu código?')}{' '}
            {WEDDING_CONFIG.email}
          </a>
        </div>
        <SiteLegalBar lang={lang} variant="translucent" />
      </footer>
    </div>
  );
}
