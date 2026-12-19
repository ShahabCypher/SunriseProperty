import { useEffect, useState } from "react";
import HeroSection from "components/templates/HeroSection";
import HandpickedSection from "components/templates/HandpickedSection";
import LocationsSection from "components/templates/LocationsSection";
import CounterSection from "components/templates/CounterSection";
import PropertyService from "services/propertyService";

const HomePage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const topPriced = (extra) =>
      PropertyService.getAllProperties({
        sortBy: "price.amount",
        sortOrder: "desc",
        limit: 3,
        ...extra,
      }).then((res) => res.data.properties || []);

    // Listings the admin marked as featured first, topped up with the priciest ones
    topPriced({ isFeatured: true })
      .then(async (featured) => {
        if (featured.length >= 3) return featured;
        const ids = new Set(featured.map((p) => p._id));
        const rest = (await topPriced()).filter((p) => !ids.has(p._id));
        return [...featured, ...rest].slice(0, 3);
      })
      .then((list) => {
        if (!cancelled) setProperties(list);
      })
      .catch((error) => {
        console.error("Failed to load properties:", error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <HandpickedSection properties={properties} loading={loading} />
      <LocationsSection />
      <CounterSection />
    </>
  );
};

export default HomePage;
