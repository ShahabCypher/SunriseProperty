import type { PropertyStatus } from "@sunrise/shared";
import { cn } from "cn";
import { statusLabel } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

const COLORS: Record<PropertyStatus, string> = {
  available: "bg-green-100 text-green-800",
  sold: "bg-red-100 text-red-800",
  rented: "bg-blue-100 text-blue-800",
  pending: "bg-yellow-100 text-yellow-800",
  "off-market": "bg-gray-100 text-gray-800",
};

export function StatusBadge({ status, className }: { status: PropertyStatus; className?: string }) {
  return (
    <Badge className={cn("rounded-full border-0", COLORS[status], className)}>
      {statusLabel(status)}
    </Badge>
  );
}
