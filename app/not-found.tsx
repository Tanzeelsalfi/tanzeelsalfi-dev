import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="page-frame">
      <Header />
      <main className="case-content">
        <div className="intro-note" style={{ marginBottom: 0 }}>
          <h1>404 &mdash; Page Not Found</h1>
          <p>The page or project writeup you requested could not be found.</p>
          <p>
            <Link href="/" className="btn-2008">
              &laquo; Return to Home
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
