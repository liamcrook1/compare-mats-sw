import Link from "next/link";
/** Shown in place of the log in and sign up forms until accounts are switched on. */
export function ComingSoon() {
  return <div className="narrow page"><h1>Accounts are coming soon</h1><p>You will be able to compare whole quotes, save your trade prices and ask several merchants at once. For now, you can search for a material and check it at each store.</p><Link className="btn" href="/prices">Find a material</Link></div>;
}
