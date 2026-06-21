import dotenv from 'dotenv';
dotenv.config();

const AVIATIONSTACK_API_KEY = process.env.AVIATIONSTACK_API_KEY;
const AVIATIONSTACK_BASE_URL = 'http://api.aviationstack.com/v1/flights';

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  adults: number;
}

export interface RealFlight {
  id: string;
  price: {
    total: string;
    currency: string;
  };
  itineraries: Array<{
    duration: string;
    segments: Array<{
      departure: {
        iataCode: string;
        at: string;
      };
      arrival: {
        iataCode: string;
        at: string;
      };
      carrierCode: string;
      flightNumber: string;
      duration: string;
      cabinClass: string;
    }>;
  }>;
  numberOfBookableSeats: number;
}

// Type pour la réponse Aviationstack
interface AviationstackResponse {
  data: any[];
  pagination?: {
    limit: number;
    offset: number;
    count: number;
    total: number;
  };
}

export const FlightServiceReal = {
  searchFlights: async (params: FlightSearchParams): Promise<RealFlight[]> => {
    try {
      console.log('🔍 [AVIATIONSTACK] Recherche de vols:', params);

      const response = await fetch(
        `${AVIATIONSTACK_BASE_URL}?access_key=${AVIATIONSTACK_API_KEY}&dep_iata=${params.origin}&arr_iata=${params.destination}&limit=100`,
      );

      if (!response.ok) {
        throw new Error(`Aviationstack API error: ${response.status}`);
      }

      const data = (await response.json()) as AviationstackResponse;
      
      if (!data.data || data.data.length === 0) {
        console.log('⚠️ [AVIATIONSTACK] Aucun vol trouvé, fallback sur données simulées');
        return generateRealisticFlights(params);
      }

      console.log(`✅ [AVIATIONSTACK] ${data.data.length} vols trouvés`);

      return data.data.slice(0, 10).map((flight: any, index: number) => ({
        id: `flight_${index}`,
        price: {
          total: generateRealisticPrice(params.origin, params.destination).toString(),
          currency: 'XOF',
        },
        itineraries: [
          {
            duration: calculateDuration(flight.departure?.estimated, flight.arrival?.estimated),
            segments: [
              {
                departure: {
                  iataCode: flight.departure?.iata || params.origin,
                  at: flight.departure?.estimated || flight.departure?.scheduled || new Date().toISOString(),
                },
                arrival: {
                  iataCode: flight.arrival?.iata || params.destination,
                  at: flight.arrival?.estimated || flight.arrival?.scheduled || new Date().toISOString(),
                },
                carrierCode: flight.airline?.iata || 'XX',
                flightNumber: flight.flight?.iata || 'XX000',
                duration: calculateDuration(flight.departure?.estimated, flight.arrival?.estimated),
                cabinClass: 'economy',
              },
            ],
          },
        ],
        numberOfBookableSeats: Math.floor(Math.random() * 20) + 5,
      }));
    } catch (error: any) {
      console.error('❌ [AVIATIONSTACK] Erreur:', error.message);
      console.log('⚠️ Fallback sur données simulées');
      return generateRealisticFlights(params);
    }
  },
};

function generateRealisticPrice(origin: string, destination: string): number {
  const basePrices: { [key: string]: number } = {
    'DSS-CDG': 250000,
    'DSS-JFK': 450000,
    'DSS-DUB': 350000,
    'DSS-CMN': 180000,
    'DSS-ADD': 220000,
  };
  
  const route = `${origin}-${destination}`;
  const basePrice = basePrices[route] || 300000;
  const variation = basePrice * 0.2;
  return Math.round(basePrice + (Math.random() * variation * 2 - variation));
}

function calculateDuration(departure: string, arrival: string): string {
  if (!departure || !arrival) return 'PT5H30M0S';
  
  const dep = new Date(departure);
  const arr = new Date(arrival);
  const diffMs = arr.getTime() - dep.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `PT${hours}H${minutes}M0S`;
}

function generateRealisticFlights(params: FlightSearchParams): RealFlight[] {
  const airlines = [
    { code: 'AF', name: 'Air France', flightPrefix: 'AF' },
    { code: 'AS', name: 'Air Sénégal', flightPrefix: 'HC' },
    { code: 'BR', name: 'Brussels Airlines', flightPrefix: 'SN' },
    { code: 'TP', name: 'TAP Air Portugal', flightPrefix: 'TP' },
    { code: 'MS', name: 'EgyptAir', flightPrefix: 'MS' },
  ];

  const flights: RealFlight[] = [];
  const baseDate = new Date(params.departureDate);

  for (let i = 0; i < 5; i++) {
    const airline = airlines[i % airlines.length];
    const departureHour = 6 + i * 3;
    const departureTime = new Date(baseDate);
    departureTime.setHours(departureHour, 0, 0, 0);
    
    const arrivalTime = new Date(departureTime);
    arrivalTime.setHours(departureHour + 5, 30, 0, 0);

    flights.push({
      id: `flight_${i}`,
      price: {
        total: generateRealisticPrice(params.origin, params.destination).toString(),
        currency: 'XOF',
      },
      itineraries: [
        {
          duration: 'PT5H30M0S',
          segments: [
            {
              departure: {
                iataCode: params.origin,
                at: departureTime.toISOString(),
              },
              arrival: {
                iataCode: params.destination,
                at: arrivalTime.toISOString(),
              },
              carrierCode: airline.code,
              flightNumber: `${airline.flightPrefix}${700 + i}`,
              duration: 'PT5H30M0S',
              cabinClass: 'economy',
            },
          ],
        },
      ],
      numberOfBookableSeats: Math.floor(Math.random() * 20) + 5,
    });
  }

  return flights;
}