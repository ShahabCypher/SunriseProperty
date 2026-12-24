import { STATS } from "@/lib/site";

const FACTS = [
  { value: `$${STATS.soldBillions}B+`, label: "Luxury Properties Sold" },
  { value: `${STATS.clients.toLocaleString("en-US")}+`, label: "Elite Clients Served" },
  { value: `${STATS.specialists}+`, label: "Luxury Specialists" },
  { value: `${STATS.years}+`, label: "Years of Excellence" },
];

export function CounterSection() {
  return (
    <section aria-label="Sunrise Property in numbers" className="bg-pure-white py-12 sm:py-16">
      <dl className="container mx-auto grid grid-cols-2 gap-x-4 gap-y-8 px-4 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
        {FACTS.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse gap-1">
            <dt className="text-sm text-medium-gray sm:text-base">{label}</dt>
            <dd className="font-display text-3xl font-bold text-gold-text sm:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
