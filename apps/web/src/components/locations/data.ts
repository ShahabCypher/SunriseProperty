export type Location = {
  id: number;
  name: string;
  country: string;
  tagline: string;
  image: string;
  description: string;
  stats: { averagePrice: string; properties: string; appreciation: string; roi: string };
  features: string[];
  whyChoose: string[];
};

// highlights were never shown, so they are not carried over
export const LOCATIONS: Location[] = [
  {
    id: 1,
    name: "Los Angeles",
    country: "United States",
    tagline: "Where Dreams Meet the Pacific",
    image: "/images/los-angeles.webp",
    description:
      "Experience the glamour of Hollywood and the serenity of Malibu beaches. Los Angeles offers year-round perfect weather, world-class entertainment, and stunning oceanfront properties.",
    stats: {
      averagePrice: "$2.8M",
      properties: "150+",
      appreciation: "+12%",
      roi: "8.5%",
    },
    features: [
      "Beverly Hills luxury estates",
      "Malibu beachfront homes",
      "Hollywood Hills modern villas",
      "Santa Monica coastal condos",
      "Venice Beach lofts",
    ],
    whyChoose: [
      "Consistent property value appreciation",
      "Strong rental market demand",
      "World-class dining and entertainment",
      "Premier educational institutions",
      "Diverse cultural attractions",
    ],
  },
  {
    id: 2,
    name: "Dubai",
    country: "United Arab Emirates",
    tagline: "The Future of Luxury Living",
    image: "/images/dubai.webp",
    description:
      "Dubai represents the pinnacle of modern luxury and innovation. With its iconic skyline, pristine beaches, and world-class infrastructure, it's the ultimate destination for discerning property investors.",
    stats: {
      averagePrice: "$1.5M",
      properties: "200+",
      appreciation: "+15%",
      roi: "12%",
    },
    features: [
      "Dubai Marina waterfront towers",
      "Palm Jumeirah exclusive villas",
      "Downtown Dubai luxury apartments",
      "Business Bay modern high-rises",
      "Jumeirah Beach residences",
    ],
    whyChoose: [
      "Zero property taxes and capital gains",
      "Booming tourism and business hub",
      "World-class infrastructure",
      "High rental yields",
      "Strategic investment location",
    ],
  },
  {
    id: 3,
    name: "Miami",
    country: "United States",
    tagline: "Tropical Paradise Redefined",
    image: "/images/miami.webp",
    description:
      "Miami combines Latin vibrancy with American sophistication. From South Beach art deco to Brickell's modern skyline, Miami offers diverse luxury properties in a tropical paradise.",
    stats: {
      averagePrice: "$1.8M",
      properties: "180+",
      appreciation: "+10%",
      roi: "9.5%",
    },
    features: [
      "South Beach oceanfront condos",
      "Brickell luxury high-rises",
      "Coral Gables historic estates",
      "Key Biscayne island homes",
      "Coconut Grove waterfront properties",
    ],
    whyChoose: [
      "Gateway to Latin America",
      "Strong international investment",
      "Year-round tropical climate",
      "Vibrant nightlife and culture",
      "Excellent dining and shopping",
    ],
  },
];
