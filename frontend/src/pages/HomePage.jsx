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
    PropertyService.getAllProperties({
      sortBy: "price.amount",
      sortOrder: "desc",
      page: 1,
      limit: 3,
    })
      .then((res) => {
        if (!cancelled) setProperties(res.data.properties || []);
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
