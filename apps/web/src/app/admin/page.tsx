"use client";

import Link from "next/link";
import type { IconType } from "react-icons";
import { FiDollarSign, FiEye, FiHome, FiMail, FiStar } from "react-icons/fi";
import { formatPrice } from "@/lib/format";
import { useAdminProperties, usePropertyStats } from "@/queries/properties";
import { useInquiries } from "@/queries/inquiries";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const panel = "bg-pure-white rounded-xl shadow-md border border-gray-200 p-4 sm:p-6";
const RECENT = { limit: 5, status: "all", sortBy: "createdAt", sortOrder: "desc" };

function StatCard({ title, value, Icon, color }: { title: string; value?: number; Icon: IconType; color: string }) {
  return (
    <div className={`${panel} hover:shadow-lg transition-shadow duration-300`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs sm:text-sm font-medium text-medium-gray">{title}</p>
          {value === undefined ? (
            <Skeleton className="h-8 w-16 mt-2" />
          ) : (
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary-dark mt-1">{value}</p>
          )}
        </div>
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-pure-white" />
        </div>
      </div>
    </div>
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
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-dark">Dashboard</h1>
        <p className="text-medium-gray mt-1 sm:mt-2 text-sm sm:text-base">
          Overview of your property management system
        </p>
      </div>

      {newInquiries > 0 && (
        <Link
          href="/admin/inquiries"
          className="flex items-center justify-between gap-3 bg-main-gold/10 border border-main-gold/40 rounded-xl p-4 text-primary-dark hover:bg-main-gold/20 transition-colors"
        >
          <span className="flex items-center gap-3 font-medium">
            <FiMail className="w-5 h-5 text-dark-gold" />
            {newInquiries} new {newInquiries === 1 ? "inquiry" : "inquiries"} waiting for a reply
          </span>
          <span className="text-dark-gold text-sm font-semibold">Open inbox →</span>
        </Link>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard title="Total Properties" value={value(overall?.totalProperties)} Icon={FiHome} color="bg-blue-500" />
        <StatCard
          title="Available Properties"
          value={value(overall?.availableProperties)}
          Icon={FiDollarSign}
          color="bg-green-500"
        />
        <StatCard title="Sold Properties" value={value(overall?.soldProperties)} Icon={FiStar} color="bg-main-gold" />
        <StatCard title="Total Views" value={value(overall?.totalViews)} Icon={FiEye} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
        <div className={panel}>
          <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-4 sm:mb-6">Property Types</h3>
          <div className="space-y-3 sm:space-y-4">
            {stats.isPending
              ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)
              : stats.data?.byType.map((type) => (
                  <div key={type._id} className="flex items-center justify-between text-sm sm:text-base">
                    <span className="text-medium-gray capitalize">{type._id}</span>
                    <span className="font-semibold text-primary-dark">{type.count}</span>
                  </div>
                ))}
          </div>
        </div>

        <div className={panel}>
          <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-4 sm:mb-6">Quick Stats</h3>
          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base">
            <div className="flex items-center justify-between">
              <span className="text-medium-gray">Average Price</span>
              <span className="font-semibold text-primary-dark">
                {formatPrice({ amount: Math.round(overall?.averagePrice ?? 0) })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-medium-gray">Rented Properties</span>
              <span className="font-semibold text-primary-dark">{overall?.rentedProperties ?? 0}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={panel}>
        <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-4 sm:mb-6">Recent Properties</h3>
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
                        <p className="font-semibold text-primary-dark group-hover:text-dark-gold line-clamp-1">
                          {property.name}
                        </p>
                        <p className="text-medium-gray text-xs sm:text-sm">
                          {property.location?.city}, {property.location?.country}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell className="font-semibold text-primary-dark">{formatPrice(property.price)}</TableCell>
                    <TableCell>
                      <StatusBadge status={property.status} />
                    </TableCell>
                    <TableCell className="text-medium-gray">{property.views || 0}</TableCell>
                    <TableCell className="text-medium-gray">
                      {new Date(property.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {!recent.isPending && recentProperties.length === 0 && (
          <p className="text-center py-8 text-medium-gray text-sm sm:text-base">No properties found</p>
        )}
      </div>
    </div>
  );
}
