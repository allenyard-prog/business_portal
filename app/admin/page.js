import Link from 'next/link';
import { redirect } from 'next/navigation';
import { adminSession, authConfigured } from '../lib/supabase';
import { forgotPassword, signIn, signOut, signUp } from './auth-actions';
import AuthPanel from './auth-panel';
import { PasswordField, SubmitButton } from './form-controls';

const errors = {
  signin: 'Check your email and password. If you just signed up, verify your email first.',
  expired: 'That link is invalid or expired. Sign in or request a new password reset link.',
  access: 'We couldn’t register your access request. Try signing in again.',
  'reset-failed': 'We couldn’t update your password. Request a new reset link and try again.',
  password: 'Use a password of at least 12 characters and at most 72 bytes.',
};

const accessStates = {
  rejected: ['Access request declined', 'Contact a Wonderhow admin if you need access again.'],
  revoked: ['Access revoked', 'Contact a Wonderhow admin if you need access again.'],
  pending: ['Awaiting approval', 'A Wonderhow admin will review your request. Sign in again later to check its status.'],
};

const modes = {
  signin: {
    title: 'Admin sign-in',
    description: 'Use your Wonderhow admin account to open the careers workspace.',
    action: signIn, label: 'Sign in', pending: 'Signing in…',
  },
  signup: {
    title: 'Request admin access',
    description: 'Create an account with your work email to get started.',
    action: signUp, label: 'Create account', pending: 'Creating account…',
  },
  forgot: {
    title: 'Reset your password',
    description: 'Enter the email address you use for Wonderhow Admin.',
    action: forgotPassword, label: 'Send reset link', pending: 'Sending link…',
  },
};

export default async function AdminPage({ searchParams }) {
  const { mode, message } = await searchParams;
  const { user, access } = await adminSession();
  if (access === 'approved') redirect('/admin/applications');

  if (user) {
    const [title, description] = accessStates[access] ??
      ['Finish your access request', 'Sign out and sign back in to register your access request.'];
    return <AuthPanel title={title} description={description}>
      <form action={signOut} className="admin-form">
        <SubmitButton className="button button-outline" pendingLabel="Signing out…">Sign out</SubmitButton>
      </form>
    </AuthPanel>;
  }

  if (message === 'signup' || message === 'recovery') {
    const verify = message === 'signup';
    const description = verify
      ? 'If your address can register, you’ll receive a verification link. Open it in this browser to finish requesting access.'
      : 'If your address has an account, you’ll receive a reset link. Open it in this browser to choose a new password.';
    return <AuthPanel title="Check your inbox" description={description} showSteps={verify}>
      <Link className="button button-primary" href="/admin">Back to sign-in</Link>
      <Link className="admin-inline-link" href={verify ? '/admin?mode=signup' : '/admin?mode=forgot'}>Use a different email</Link>
    </AuthPanel>;
  }

  const modeName = mode === 'signup' || mode === 'forgot' ? mode : 'signin';
  const { title, description, action, label, pending } = modes[modeName];
  const signup = modeName === 'signup';
  return <AuthPanel title={title} description={description} showSteps={signup}>
    {typeof message === 'string' && Object.hasOwn(errors, message) && <p role="alert" className="admin-notice admin-notice-error">{errors[message]}</p>}
    {message === 'reset' && <p role="status" className="admin-notice admin-notice-success">Password updated. Sign in with your new password.</p>}
    {!authConfigured() ? <p className="admin-notice">Admin sign-in is temporarily unavailable.</p> :
      <form key={modeName} action={action} className="admin-form">
        <label>Email address<input required name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" /></label>
        {modeName !== 'forgot' && <PasswordField autoComplete={signup ? 'new-password' : 'current-password'}
          minLength={signup ? 12 : undefined} hint={signup ? 'Use at least 12 characters.' : undefined} />}
        {modeName === 'signin' && <Link className="admin-inline-link admin-forgot-link" href="/admin?mode=forgot">Forgot password?</Link>}
        <SubmitButton pendingLabel={pending}>{label}</SubmitButton>
      </form>}
    <p className="admin-auth-footer">
      {modeName === 'signin'
        ? <>Need an account? <Link className="admin-inline-link" href="/admin?mode=signup">Request access</Link></>
        : <>Already have an account? <Link className="admin-inline-link" href="/admin">Sign in</Link></>}
    </p>
  </AuthPanel>;
}
