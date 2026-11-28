import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="page-frame">
      <Header />
      <main className="main-workspace">
        <div className="card-2010" style={{ maxWidth: "560px", margin: "24px auto" }}>
          <div className="card-2010-header">
            <h3>404 &mdash; Page Not Found</h3>
          </div>
          <div style={{ padding: "18px" }}>
            <p style={{ margin: "0 0 14px" }}>
              The page or project writeup you requested could not be found.
            </p>
            <Link href="/" className="btn-2010-primary">
              &laquo; Return to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
