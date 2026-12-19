"use client";

import Link from "next/link";
import type { IconType } from "react-icons";
import { FiEye, FiHome, FiKey, FiMail, FiTag } from "react-icons/fi";
import { formatDate, formatPrice } from "@/lib/format";
import { useAdminProperties, usePropertyStats } from "@/queries/properties";
import { useInquiries } from "@/queries/inquiries";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const panel = "bg-pure-white rounded-xl shadow-md border border-gray-200 p-4 sm:p-6";
const RECENT = { limit: 5, status: "all", sortBy: "createdAt", sortOrder: "desc" };

// A count on the dashboard; with href it opens the property list filtered to match
function StatCard({
  title,
  value,
  Icon,
  href,
}: {
  title: string;
  value?: number;
  Icon: IconType;
  href?: string;
}) {
  const body = (
    <div className={`${panel} h-full`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-medium-gray sm:text-sm">{title}</p>
          {value === undefined ? (
            <Skeleton className="mt-2 h-8 w-16" />
          ) : (
            <p className="mt-1 text-xl font-bold text-primary-dark sm:text-2xl lg:text-3xl">
              {value}
            </p>
          )}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-main-gold/15 sm:h-12 sm:w-12">
          <Icon className="h-5 w-5 text-gold-text sm:h-6 sm:w-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
  return href ? (
    <Link
      href={href}
      className="block rounded-xl transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

export default function AdminDashboard() {
  const stats = usePropertyStats();
  const recent = useAdminProperties(RECENT);
  const newInquiries = useInquiries({ status: "new", limit: 1 }).data?.newCount ?? 0;

  const overall = stats.data?.overall;
  const value = (n?: number) => (stats.isPending ? undefined : (n ?? 0));
  const recentProperties = recent.data?.properties ?? [];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-bold text-primary-dark sm:text-3xl lg:text-4xl">Dashboard</h1>
        <p className="mt-1 text-sm text-medium-gray sm:mt-2 sm:text-base">
          Overview of your property management system
        </p>
      </div>

      {newInquiries > 0 && (
        <Link
          href="/admin/inquiries"
          className="flex items-center justify-between gap-3 rounded-xl border border-main-gold/40 bg-main-gold/10 p-4 text-primary-dark transition-colors hover:bg-main-gold/20"
        >
          <span className="flex items-center gap-3 font-medium">
            <FiMail className="h-5 w-5 text-dark-gold" />
            {newInquiries} new {newInquiries === 1 ? "inquiry" : "inquiries"} waiting for a reply
          </span>
          <span className="text-sm font-semibold text-gold-text">Open inbox →</span>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        <StatCard
          title="Total Properties"
          value={value(overall?.totalProperties)}
          Icon={FiHome}
          href="/admin/properties"
        />
        <StatCard
          title="Available Properties"
          value={value(overall?.availableProperties)}
          Icon={FiKey}
          href="/admin/properties?status=available"
        />
        <StatCard
          title="Sold Properties"
          value={value(overall?.soldProperties)}
          Icon={FiTag}
          href="/admin/properties?status=sold"
        />
        <StatCard title="Total Views" value={value(overall?.totalViews)} Icon={FiEye} />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 xl:grid-cols-2">
        <div className={panel}>
          <h3 className="mb-4 text-lg font-semibold text-primary-dark sm:mb-6 sm:text-xl">
            Property Types
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {stats.isPending
              ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)
              : stats.data?.byType.map((type) => (
                  <div
                    key={type._id}
                    className="flex items-center justify-between text-sm sm:text-base"
                  >
                    <span className="text-medium-gray capitalize">{type._id}</span>
                    <span className="font-semibold text-primary-dark">{type.count}</span>
                  </div>
                ))}
          </div>
        </div>

        <div className={panel}>
          <h3 className="mb-4 text-lg font-semibold text-primary-dark sm:mb-6 sm:text-xl">
            Quick Stats
          </h3>
          <div className="space-y-3 text-sm sm:space-y-4 sm:text-base">
            <div className="flex items-center justify-between">
              <span className="text-medium-gray">Average Price</span>
              {stats.isPending ? (
                <Skeleton className="h-5 w-24" />
              ) : (
                <span className="font-semibold text-primary-dark">
                  {formatPrice({ amount: Math.round(overall?.averagePrice ?? 0) })}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-medium-gray">Rented Properties</span>
              {stats.isPending ? (
                <Skeleton className="h-5 w-10" />
              ) : (
                <span className="font-semibold text-primary-dark">
                  {overall?.rentedProperties ?? 0}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={panel}>
        <h3 className="mb-4 text-lg font-semibold text-primary-dark sm:mb-6 sm:text-xl">
          Recent Properties
        </h3>
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Property</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.isPending
              ? Array.from({ length: 5 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}>
                      <Skeleton className="h-10 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              : recentProperties.map((property) => (
                  <TableRow key={property._id}>
                    <TableCell>
                      <Link href={`/admin/properties/${property._id}/view`} className="group block">
                        <p className="line-clamp-1 font-semibold text-primary-dark group-hover:underline">
                          {property.name}
                        </p>
                        <p className="text-xs text-medium-gray sm:text-sm">
                          {property.location?.city}, {property.location?.country}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell className="font-semibold text-primary-dark">
                      {formatPrice(property.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={property.status} />
                    </TableCell>
                    <TableCell className="text-medium-gray">{property.views || 0}</TableCell>
                    <TableCell className="text-medium-gray">
                      {formatDate(property.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {!recent.isPending && recentProperties.length === 0 && (
          <p className="py-8 text-center text-sm text-medium-gray sm:text-base">
            No properties found
          </p>
        )}
      </div>
    </div>
  );
}
