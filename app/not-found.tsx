import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-6 text-center">
      <div className="space-y-4 max-w-md">
        <span className="text-rust text-sm font-mono font-bold tracking-widest uppercase">
          404 / Error
        </span>
        <h1 className="text-4xl font-serif font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-muted text-sm leading-relaxed">
          The page or case study you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="pt-4">
          <Link href="/" className="button button-dark inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
