import Link from 'next/link';
import { confirmEmail } from '../auth-actions';
import AuthPanel from '../auth-panel';
import { SubmitButton } from '../form-controls';

export default async function ConfirmPage({ searchParams }) {
  const { token_hash: token, code } = await searchParams;
  const hasLink = (typeof token === 'string' && token) || (typeof code === 'string' && code);
  return <AuthPanel title="Verify your email" showSteps description={hasLink
    ? 'Confirm your email to send your access request to a Wonderhow administrator.'
    : 'Open the verification link from your email to continue.'}>
    {hasLink ? <form action={confirmEmail} className="admin-form">
      {typeof token === 'string' && <input name="token" type="hidden" value={token} />}
      {typeof code === 'string' && <input name="code" type="hidden" value={code} />}
      <SubmitButton pendingLabel="Verifying email…">Verify and request access</SubmitButton>
    </form> : <Link className="admin-inline-link" href="/admin">Back to sign-in</Link>}
  </AuthPanel>;
}
