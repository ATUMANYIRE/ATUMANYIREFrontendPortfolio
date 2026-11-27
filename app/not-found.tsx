import Link from "next/link";

export default function NotFound() {
  return (
    <section className="missing">
      <div className="wrap">
        <h1 className="display">404</h1>
        <p className="mt-6 text-2xl font-bold">This page doesn&apos;t exist.</p>
        <Link href="/" className="btn btn-solid mt-8">
          Back to the front page →
        </Link>
      </div>
    </section>
  );
}
