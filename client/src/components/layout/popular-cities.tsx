import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Contractor } from '@shared/schema';

const PopularCities = () => {
  const [cities, setCities] = useState<{ city: string; state: string; count: number }[]>([]);
  
  // Get all contractors
  const { data: contractors } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
  
  useEffect(() => {
    if (contractors) {
      // Count contractors by city and state
      const cityMap = new Map<string, { city: string; state: string; count: number }>();
      
      contractors.forEach(contractor => {
        if (contractor.city && contractor.state) {
          const key = `${contractor.city.toLowerCase()}-${contractor.state.toLowerCase()}`;
          
          if (cityMap.has(key)) {
            const existing = cityMap.get(key)!;
            existing.count += 1;
            cityMap.set(key, existing);
          } else {
            cityMap.set(key, {
              city: contractor.city,
              state: contractor.state,
              count: 1
            });
          }
        }
      });
      
      // Convert to array and sort by count (descending)
      const sortedCities = Array.from(cityMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 20); // Take top 20 cities
      
      setCities(sortedCities);
    }
  }, [contractors]);
  
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
        Popular Cities
      </h3>
      
      <ul className="space-y-2">
        {cities.slice(0, 12).map((city) => (
          <li key={`${city.city}-${city.state}`}>
            <Link href={`/category-near-me/all-contractors/${city.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${city.state.toLowerCase()}`}>
              <a className="text-gray-400 hover:text-white transition-colors">
                {city.city}, {city.state}
              </a>
            </Link>
          </li>
        ))}
        
        <li className="pt-2">
          <Link href="/locations">
            <a className="text-primary hover:text-primary-dark transition-colors font-medium">
              View All Locations
            </a>
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default PopularCities;