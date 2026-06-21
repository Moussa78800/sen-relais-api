// Données de test (mock) pour développer l'interface
const MOCK_FLIGHTS = [
  {
    id: '1',
    source: 'MOCK',
    price: {
      total: '450.00',
      currency: 'EUR',
      base: '420.00',
      grandTotal: '480.00',
    },
    itineraries: [
      {
        duration: 'PT5H45M',
        segments: [
          {
            departure: {
              iataCode: 'DSS',
              terminal: '1',
              at: '2026-08-15T23:30:00',
            },
            arrival: {
              iataCode: 'CDG',
              terminal: '2E',
              at: '2026-08-16T06:15:00',
            },
            carrierCode: 'AF',
            flightNumber: '715',
            aircraft: { code: '359' },
            duration: 'PT5H45M',
            numberOfStops: 0,
            cabinClass: 'ECONOMY',
          },
        ],
      },
    ],
    numberOfBookableSeats: 9,
  },
  {
    id: '2',
    source: 'MOCK',
    price: {
      total: '520.00',
      currency: 'EUR',
      base: '490.00',
      grandTotal: '550.00',
    },
    itineraries: [
      {
        duration: 'PT6H30M',
        segments: [
          {
            departure: {
              iataCode: 'DSS',
              terminal: '1',
              at: '2026-08-15T14:00:00',
            },
            arrival: {
              iataCode: 'CDG',
              terminal: '2B',
              at: '2026-08-15T21:30:00',
            },
            carrierCode: 'SN',
            flightNumber: '208',
            aircraft: { code: '320' },
            duration: 'PT6H30M',
            numberOfStops: 1,
            cabinClass: 'ECONOMY',
          },
        ],
      },
    ],
    numberOfBookableSeats: 5,
  },
  {
    id: '3',
    source: 'MOCK',
    price: {
      total: '680.00',
      currency: 'EUR',
      base: '650.00',
      grandTotal: '710.00',
    },
    itineraries: [
      {
        duration: 'PT5H30M',
        segments: [
          {
            departure: {
              iataCode: 'DSS',
              terminal: '1',
              at: '2026-08-15T10:00:00',
            },
            arrival: {
              iataCode: 'CDG',
              terminal: '2C',
              at: '2026-08-15T16:30:00',
            },
            carrierCode: 'BA',
            flightNumber: '502',
            aircraft: { code: '789' },
            duration: 'PT5H30M',
            numberOfStops: 0,
            cabinClass: 'BUSINESS',
          },
        ],
      },
    ],
    numberOfBookableSeats: 3,
  },
];

const MOCK_AIRPORTS = [
  {
    type: 'airport',
    subType: 'AIRPORT',
    name: 'BLAISE DIALAIGNE INTL',
    detailedName: 'Dakar',
    id: 'DSS',
    iataCode: 'DSS',
    geoCode: { latitude: 14.7397, longitude: -17.4902 },
    address: { cityName: 'Dakar', cityCode: 'DKR', countryCode: 'SN' },
  },
  {
    type: 'airport',
    subType: 'AIRPORT',
    name: 'CHARLES DE GAULLE',
    detailedName: 'Paris',
    id: 'CDG',
    iataCode: 'CDG',
    geoCode: { latitude: 49.0097, longitude: 2.5479 },
    address: { cityName: 'Paris', cityCode: 'PAR', countryCode: 'FR' },
  },
];

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children?: number;
  infants?: number;
  cabinClass?: string;
  currency?: string;
  maxPrice?: number;
  nonStop?: boolean;
}

export interface FlightResult {
  id: string;
  source: string;
  price: {
    total: string;
    currency: string;
    base: string;
    grandTotal: string;
  };
  itineraries: Itinerary[];
  numberOfBookableSeats: number;
}

export interface Itinerary {
  duration: string;
  segments: FlightSegment[];
}

export interface FlightSegment {
  departure: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  arrival: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  carrierCode: string;
  flightNumber: string;
  aircraft: {
    code: string;
  };
  duration: string;
  numberOfStops: number;
  cabinClass: string;
}

export const FlightService = {
  searchFlights: async (params: FlightSearchParams): Promise<FlightResult[]> => {
    console.log('🔍 [MOCK] Recherche de vols:', {
      from: params.origin,
      to: params.destination,
      date: params.departureDate,
      passengers: params.adults,
    });

    // Simuler un délai réseau
    await new Promise((resolve) => setTimeout(resolve, 800));

    let results = [...MOCK_FLIGHTS];

    // Filtrer par classe si spécifié
    if (params.cabinClass) {
      results = results.filter((flight) =>
        flight.itineraries[0].segments[0].cabinClass === params.cabinClass!.toUpperCase()
      );
    }

    // Filtrer par prix maximum
    if (params.maxPrice) {
      results = results.filter(
        (flight) => parseFloat(flight.price.total) <= params.maxPrice!
      );
    }

    // Filtrer vols directs
    if (params.nonStop) {
      results = results.filter(
        (flight) => flight.itineraries[0].segments[0].numberOfStops === 0
      );
    }

    console.log(`✅ [MOCK] ${results.length} vols trouvés`);
    return results;
  },

  searchAirports: async (keyword: string) => {
    console.log('🔍 [MOCK] Recherche aéroport:', keyword);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const filtered = MOCK_AIRPORTS.filter(
      (airport) =>
        airport.name.toLowerCase().includes(keyword.toLowerCase()) ||
        airport.detailedName.toLowerCase().includes(keyword.toLowerCase()) ||
        airport.iataCode.toLowerCase().includes(keyword.toLowerCase())
    );

    return filtered;
  },

  confirmPrice: async (flightOffer: any) => {
    console.log('✅ [MOCK] Prix confirmé');
    return { data: flightOffer };
  },
};