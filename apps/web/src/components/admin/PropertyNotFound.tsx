import Link from "next/link";

export function PropertyNotFound() {
  return (
    <div className="text-center py-12">
      <h3 className="text-lg font-semibold text-primary-dark mb-2">Property Not Found</h3>
      <Link href="/admin/properties" className="text-main-gold hover:text-dark-gold">
        Back to Properties
      </Link>
    </div>
  );
}
