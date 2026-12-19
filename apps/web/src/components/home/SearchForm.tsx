"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PROPERTY_TYPES } from "@sunrise/shared";
import { capitalize } from "@/lib/format";
import { BUDGETS, CITIES, budgetParams } from "@/lib/site";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Radix Select has no empty value, so "any" stands for "no filter"
const ANY = "any";
const triggerClass = "h-12! w-full bg-white text-base";
const labelClass = "block text-sm font-medium text-secondary-dark sm:text-base";

export function SearchForm() {
  const [city, setCity] = useState(ANY);
  const [propertyType, setPropertyType] = useState(ANY);
  const [budget, setBudget] = useState(ANY);
  const router = useRouter();
  // Keeps the button busy while the results page loads on the server
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams({
      ...Object.fromEntries(Object.entries({ city, propertyType }).filter(([, v]) => v !== ANY)),
      ...(budget !== ANY && budgetParams(budget)),
    });
    startTransition(() => router.push(`/properties?${params}`));
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="rounded-2xl border border-white/20 bg-pure-white/90 p-4 shadow-2xl backdrop-blur-md sm:bg-off-white/75 sm:p-6 lg:rounded-3xl lg:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="space-y-2">
            <label htmlFor="location" className={labelClass}>
              Luxury Location
            </label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger id="location" className={triggerClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All Cities</SelectItem>
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="propertyType" className={labelClass}>
              Property Type
            </label>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger id="propertyType" className={triggerClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All Luxury Types</SelectItem>
                {PROPERTY_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {capitalize(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 sm:col-span-2 lg:col-span-1">
            <label htmlFor="priceRange" className={labelClass}>
              Price Range
            </label>
            <Select value={budget} onValueChange={setBudget}>
              <SelectTrigger id="priceRange" className={triggerClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Any Budget</SelectItem>
                {BUDGETS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-6 flex justify-center sm:mt-8">
          <Button
            type="submit"
            size="xl"
            disabled={isPending}
            className="w-full sm:w-auto sm:min-w-60"
          >
            {isPending ? "Searching..." : "Explore Properties"}
          </Button>
        </div>
      </form>
    </div>
  );
}
