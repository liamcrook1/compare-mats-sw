import Link from "next/link";
export default function NotFound() { return <div className="narrow page"><h1>Page not found</h1><p>It may have been deleted, or the link may be wrong.</p><Link className="btn" href="/">Go to the home page</Link></div>; }
