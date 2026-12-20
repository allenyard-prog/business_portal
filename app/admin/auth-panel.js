export default function AuthPanel({ title, description, showSteps = false, children }) {
  return <div className="admin-auth-layout">
    <section className="admin-auth" aria-labelledby="admin-auth-title">
      <div className="admin-auth-heading">
        <h1 id="admin-auth-title">{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </section>
    <aside className="admin-auth-aside" aria-labelledby="admin-auth-aside-title">
      <p className="admin-kicker">Wonderhow Admin</p>
      {showSteps ? <>
        <h2 id="admin-auth-aside-title">How access works</h2>
        <ol className="admin-auth-steps" role="list">
          <li>Create an account with your work email.</li>
          <li>Verify your email in the same browser.</li>
          <li>Wait for an administrator to approve your request.</li>
        </ol>
      </> : <>
        <h2 id="admin-auth-aside-title">Careers workspace</h2>
        <p>Manage job listings, review applications, and approve access requests.</p>
      </>}
    </aside>
  </div>;
}
