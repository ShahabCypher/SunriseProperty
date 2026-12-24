"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { cn } from "cn";
import { FiEye, FiHome, FiKey, FiMail, FiTag } from "react-icons/fi";
import { capitalize, formatDate, formatDateTime, formatPrice, primaryImage } from "@/lib/format";
import { useAdminProperties, usePropertyStats } from "@/queries/properties";
import { useInquiries, useNewInquiryCount } from "@/queries/inquiries";
import { LoadError } from "@/components/admin/LoadError";
import { PropertyPhoto } from "@/components/PropertyPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const panel = "surface p-4 sm:p-6";
const RECENT = { limit: 5, status: "all", sortBy: "createdAt", sortOrder: "desc" };
const MOST_VIEWED = { ...RECENT, sortBy: "views" };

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
      className="block rounded-2xl transition-shadow hover:shadow-card-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

function Panel({
  title,
  href,
  className,
  children,
}: {
  title: string;
  href?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn(panel, className)}>
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
        <h2 className="text-lg font-semibold text-primary-dark sm:text-xl">{title}</h2>
        {href && (
          <Link
            href={href}
            aria-label={`See all: ${title}`}
            className="py-1 text-sm font-medium text-gold-text hover:underline"
          >
            See all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const ListSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 5 }, (_, i) => (
      <Skeleton key={i} className="h-10 w-full" />
    ))}
  </div>
);

export default function AdminDashboard() {
  const stats = usePropertyStats();
  const recent = useAdminProperties(RECENT);
  const mostViewed = useAdminProperties(MOST_VIEWED);
  const inquiries = useInquiries({ status: "all", limit: 5 });
  const newInquiries = useNewInquiryCount();

  const overall = stats.data?.overall;
  const value = (n?: number) => (stats.isPending ? undefined : (n ?? 0));
  const recentProperties = recent.data?.properties ?? [];

  const heading = (
    <div>
      <h1 className="text-2xl font-bold text-primary-dark">Dashboard</h1>
      <p className="mt-1 text-medium-gray">Your listings and inquiries at a glance</p>
    </div>
  );

  // Zeros and empty lists would be wrong numbers, not missing ones
  const failed = [stats, recent, mostViewed, inquiries].filter((query) => query.isError);
  if (failed.length > 0) {
    return (
      <div className="space-y-6">
        {heading}
        <LoadError
          title="Couldn't load the dashboard"
          error={failed[0].error}
          retry={() => failed.forEach((query) => query.refetch())}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {heading}

      {newInquiries > 0 && (
        <Link
          href="/admin/inquiries"
          className="flex items-center justify-between gap-3 rounded-2xl border border-main-gold/40 bg-main-gold/10 p-4 text-primary-dark transition-colors hover:bg-main-gold/20"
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

      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2 2xl:grid-cols-3">
        <Panel title="Latest Inquiries" href="/admin/inquiries?status=all">
          {inquiries.isPending ? (
            <ListSkeleton />
          ) : inquiries.data?.inquiries.length ? (
            <ul className="divide-y divide-gray-200">
              {inquiries.data.inquiries.map((inquiry) => (
                <li key={inquiry._id} className="py-3 first:pt-0 last:pb-0">
                  <p className="flex items-center gap-2 font-semibold text-primary-dark">
                    <span className="truncate">{inquiry.subject}</span>
                    {inquiry.status === "new" && <Badge className="rounded-full">New</Badge>}
                  </p>
                  <p className="truncate text-sm text-medium-gray">
                    {inquiry.name} · {formatDateTime(inquiry.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-medium-gray">No inquiries yet.</p>
          )}
        </Panel>

        <Panel title="Most Viewed Homes" href="/admin/properties?sortBy=views">
          {mostViewed.isPending ? (
            <ListSkeleton />
          ) : mostViewed.data?.properties.length ? (
            <ul className="space-y-3">
              {mostViewed.data.properties.map((property) => (
                <li key={property._id}>
                  <Link
                    href={`/admin/properties/${property._id}/view`}
                    className="group flex items-center gap-3"
                  >
                    <PropertyPhoto
                      url={primaryImage(property)?.url}
                      loading="lazy"
                      className="h-12 w-16 shrink-0 rounded-md object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-primary-dark group-hover:underline">
                        {property.name}
                      </span>
                      <span className="block text-sm text-medium-gray">
                        {property.location?.city}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-medium-gray tabular-nums">
                      {property.views || 0} {property.views === 1 ? "view" : "views"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-medium-gray">No properties yet.</p>
          )}
        </Panel>

        <Panel title="Property Types" className="lg:col-span-2 2xl:col-span-1">
          {stats.isPending ? (
            <ListSkeleton />
          ) : (
            <dl className="grid gap-x-12 gap-y-3 sm:gap-y-4 lg:grid-cols-2 2xl:grid-cols-1">
              {stats.data?.byType.map((type) => (
                <div
                  key={type._id}
                  className="flex items-center justify-between text-sm sm:text-base"
                >
                  <dt className="text-medium-gray">{capitalize(type._id)}</dt>
                  <dd className="font-semibold text-primary-dark">{type.count}</dd>
                </div>
              ))}
            </dl>
          )}
        </Panel>
      </div>

      <div className={panel}>
        <h2 className="mb-4 text-lg font-semibold text-primary-dark sm:mb-6 sm:text-xl">
          Recent Properties
        </h2>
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
            No properties yet
          </p>
        )}
      </div>
    </div>
  );
}
