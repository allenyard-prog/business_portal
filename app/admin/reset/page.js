import Link from 'next/link';
import { resetPassword } from '../auth-actions';
import AuthPanel from '../auth-panel';
import { PasswordField, SubmitButton } from '../form-controls';

export default async function ResetPage({ searchParams }) {
  const { token_hash: token, code, message } = await searchParams;
  const hasLink = (typeof token === 'string' && token) || (typeof code === 'string' && code);
  return <AuthPanel title="Set a new password" description={hasLink
    ? 'Choose a new password for your Wonderhow admin account.'
    : 'Open the link in your reset email or request a new one.'}>
    {message === 'password' && <p role="alert" className="admin-notice admin-notice-error">Use at least 12 characters and at most 72 bytes. Both passwords must match.</p>}
    {hasLink ? <form action={resetPassword} className="admin-form">
      {typeof token === 'string' && <input name="token" type="hidden" value={token} />}
      {typeof code === 'string' && <input name="code" type="hidden" value={code} />}
      <PasswordField label="New password" minLength={12} autoComplete="new-password" hint="Use at least 12 characters." />
      <PasswordField label="Confirm password" name="confirmation" minLength={12} autoComplete="new-password" />
      <SubmitButton pendingLabel="Updating password…">Update password</SubmitButton>
    </form> : <Link className="admin-inline-link" href="/admin?mode=forgot">Request a password reset</Link>}
  </AuthPanel>;
}
