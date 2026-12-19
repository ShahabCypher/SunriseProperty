"use client";

import CountUp from "react-countup";

export function CounterSection() {
  // Jump straight to the final numbers when the OS asks for reduced motion (only timing changes, so SSR markup matches)
  const reduceMotion =
    typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stats = [
    {
      end: 2.8,
      suffix: "B+",
      prefix: "$",
      decimals: 1,
      label: "Luxury Properties Sold",
    },
    {
      end: 1200,
      suffix: "+",
      label: "Elite Clients Served",
    },
    {
      end: 150,
      suffix: "+",
      label: "Luxury Specialists",
    },
    {
      end: 15,
      suffix: "+",
      label: "Years Excellence",
    },
  ];

  return (
    <section className="bg-gradient-to-r from-light-gold/5 to-main-gold/5 py-12 sm:py-16 lg:py-20 xl:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-12">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-pure-white/50 p-6 text-center shadow-lg backdrop-blur-sm sm:p-8 lg:p-10"
            >
              <div className="mb-4 sm:mb-6 lg:mb-8">
                <CountUp
                  end={stat.end}
                  duration={reduceMotion ? 0 : 2}
                  decimals={stat.decimals || 0}
                  decimal="."
                  prefix={stat.prefix || ""}
                  suffix={stat.suffix}
                  enableScrollSpy={true}
                  scrollSpyOnce={true}
                  className="inline-block text-3xl font-bold text-gold-text sm:text-4xl lg:text-5xl xl:text-6xl"
                />
              </div>
              <p className="text-sm leading-relaxed font-medium text-medium-gray sm:text-base lg:text-lg xl:text-xl">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
