import Link from "next/link";

export function PropertyNotFound() {
  return (
    <div className="py-12 text-center">
      <h3 className="mb-2 text-lg font-semibold text-primary-dark">Property Not Found</h3>
      <Link href="/admin/properties" className="text-gold-text hover:text-primary-dark">
        Back to Properties
      </Link>
    </div>
  );
}
