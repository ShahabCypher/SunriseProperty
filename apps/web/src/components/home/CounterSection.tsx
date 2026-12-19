"use client";

import CountUp from "react-countup";
import { motion } from "motion/react";

export function CounterSection() {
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
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="bg-gradient-to-r from-light-gold/5 to-main-gold/5 py-12 sm:py-16 lg:py-20 xl:py-24"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-12">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group rounded-2xl bg-pure-white/50 p-6 text-center shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:transform hover:shadow-xl sm:p-8 lg:p-10"
            >
              <div className="mb-4 sm:mb-6 lg:mb-8">
                <CountUp
                  end={stat.end}
                  duration={3.5}
                  decimals={stat.decimals || 0}
                  decimal="."
                  prefix={stat.prefix || ""}
                  suffix={stat.suffix}
                  enableScrollSpy={true}
                  scrollSpyOnce={true}
                  className="inline-block text-3xl font-bold text-gold-text transition-transform duration-300 group-hover:scale-110 sm:text-4xl lg:text-5xl xl:text-6xl"
                />
              </div>
              <p className="text-sm leading-relaxed font-medium text-medium-gray sm:text-base lg:text-lg xl:text-xl">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
