export interface LatLngPoint {
  lat: number;
  lng: number;
  zoom?: number;
}

export const COUNTRY_COORDINATES: Record<string, LatLngPoint> = {
  // Africa (54)
  ZA: { lat: -33.9249, lng: 18.4241 }, // Le Cap
  DZ: { lat: 36.7538, lng: 3.0588 }, // Alger
  AO: { lat: -8.839, lng: 13.2894 }, // Luanda
  BJ: { lat: 6.3703, lng: 2.3912 }, // Cotonou
  BW: { lat: -24.6282, lng: 25.9231 }, // Gaborone
  BF: { lat: 12.3714, lng: -1.5197 }, // Ouagadougou
  BI: { lat: -3.3614, lng: 29.3599 }, // Bujumbura
  CV: { lat: 14.933, lng: -23.5133 }, // Praia
  CM: { lat: 4.0511, lng: 9.7679 }, // Douala
  KM: { lat: -11.7172, lng: 43.2473 }, // Moroni
  CG: { lat: -4.2634, lng: 15.2429 }, // Brazzaville
  CD: { lat: -4.4419, lng: 15.2663 }, // Kinshasa
  CI: { lat: 5.3599, lng: -4.0083 }, // Abidjan
  DJ: { lat: 11.5721, lng: 43.1456 }, // Djibouti
  EG: { lat: 30.0444, lng: 31.2357 }, // Le Caire
  ER: { lat: 15.3229, lng: 38.9251 }, // Asmara
  SZ: { lat: -26.3054, lng: 31.1367 }, // Mbabane
  ET: { lat: 9.032, lng: 38.7469 }, // Addis-Abeba
  GA: { lat: 0.4162, lng: 9.4673 }, // Libreville
  GM: { lat: 13.4549, lng: -16.579 }, // Banjul
  GH: { lat: 5.6037, lng: -0.187 }, // Accra
  GN: { lat: 9.6412, lng: -13.5784 }, // Conakry
  GW: { lat: 11.8817, lng: -15.6178 }, // Bissau
  GQ: { lat: 3.7504, lng: 8.7371 }, // Malabo
  KE: { lat: -1.2921, lng: 36.8219 }, // Nairobi
  LS: { lat: -29.3151, lng: 27.4869 }, // Maseru
  LR: { lat: 6.3156, lng: -10.8074 }, // Monrovia
  LY: { lat: 32.8872, lng: 13.1913 }, // Tripoli
  MG: { lat: -18.8792, lng: 47.5079 }, // Antananarivo
  MW: { lat: -13.9626, lng: 33.7741 }, // Lilongwe
  ML: { lat: 12.6392, lng: -8.0029 }, // Bamako
  MA: { lat: 33.5731, lng: -7.5898 }, // Casablanca
  MU: { lat: -20.1609, lng: 57.5012 }, // Port-Louis
  MR: { lat: 18.0735, lng: -15.9582 }, // Nouakchott
  MZ: { lat: -25.9692, lng: 32.5732 }, // Maputo
  NA: { lat: -22.5609, lng: 17.0658 }, // Windhoek
  NE: { lat: 13.5116, lng: 2.1254 }, // Niamey
  NG: { lat: 6.5244, lng: 3.3792 }, // Lagos
  UG: { lat: 0.3476, lng: 32.5825 }, // Kampala
  CF: { lat: 4.3947, lng: 18.5582 }, // Bangui
  RW: { lat: -1.9403, lng: 29.8739 }, // Kigali
  ST: { lat: 0.3365, lng: 6.7273 }, // São Tomé
  SN: { lat: 14.7167, lng: -17.4677 }, // Dakar
  SC: { lat: -4.6191, lng: 55.4513 }, // Victoria
  SL: { lat: 8.4657, lng: -13.2317 }, // Freetown
  SO: { lat: 2.0469, lng: 45.3182 }, // Mogadiscio
  SD: { lat: 15.5007, lng: 32.5599 }, // Khartoum
  SS: { lat: 4.8594, lng: 31.5713 }, // Djouba
  TZ: { lat: -6.7924, lng: 39.2083 }, // Dar es Salam
  TD: { lat: 12.1348, lng: 15.0557 }, // N'Djaména
  TG: { lat: 6.1725, lng: 1.2314 }, // Lomé
  TN: { lat: 36.8065, lng: 10.1815 }, // Tunis
  ZM: { lat: -15.3875, lng: 28.3228 }, // Lusaka
  ZW: { lat: -17.8252, lng: 31.0335 }, // Harare

  // Europe (44)
  AL: { lat: 41.3275, lng: 19.8187 }, // Tirana
  DE: { lat: 52.52, lng: 13.405 }, // Berlin
  AD: { lat: 42.5063, lng: 1.5218 }, // Andorre-la-Vieille
  AT: { lat: 48.2082, lng: 16.3738 }, // Vienne
  BE: { lat: 50.8503, lng: 4.3517 }, // Bruxelles
  BY: { lat: 53.9006, lng: 27.559 }, // Minsk
  BA: { lat: 43.8563, lng: 18.4131 }, // Sarajevo
  BG: { lat: 42.6977, lng: 23.3219 }, // Sofia
  CY: { lat: 35.1856, lng: 33.3823 }, // Nicosie
  HR: { lat: 45.815, lng: 15.9819 }, // Zagreb
  DK: { lat: 55.6761, lng: 12.5683 }, // Copenhague
  ES: { lat: 40.4168, lng: -3.7038 }, // Madrid
  EE: { lat: 59.437, lng: 24.7536 }, // Tallinn
  FI: { lat: 60.1699, lng: 24.9384 }, // Helsinki
  FR: { lat: 48.8566, lng: 2.3522 }, // Paris
  GR: { lat: 37.9838, lng: 23.7275 }, // Athènes
  HU: { lat: 47.4979, lng: 19.0402 }, // Budapest
  IE: { lat: 53.3498, lng: -6.2603 }, // Dublin
  IS: { lat: 64.1466, lng: -21.9426 }, // Reykjavik
  IT: { lat: 45.4642, lng: 9.19 }, // Milan
  XK: { lat: 42.6629, lng: 21.1655 }, // Pristina
  LV: { lat: 56.9496, lng: 24.1052 }, // Riga
  LI: { lat: 47.141, lng: 9.5209 }, // Vaduz
  LT: { lat: 54.6872, lng: 25.2797 }, // Vilnius
  LU: { lat: 49.6116, lng: 6.1319 }, // Luxembourg
  MK: { lat: 41.9973, lng: 21.428 }, // Skopje
  MT: { lat: 35.8989, lng: 14.5146 }, // La Valette
  MD: { lat: 47.0105, lng: 28.8638 }, // Chișinău
  MC: { lat: 43.7384, lng: 7.4246 }, // Monaco
  ME: { lat: 42.4304, lng: 19.2594 }, // Podgorica
  NO: { lat: 59.9139, lng: 10.7522 }, // Oslo
  NL: { lat: 52.3676, lng: 4.9041 }, // Amsterdam
  PL: { lat: 52.2297, lng: 21.0122 }, // Varsovie
  PT: { lat: 38.7223, lng: -9.1393 }, // Lisbonne
  CZ: { lat: 50.0755, lng: 14.4378 }, // Prague
  RO: { lat: 44.4268, lng: 26.1025 }, // Bucarest
  GB: { lat: 51.5072, lng: -0.1276 }, // Londres
  SM: { lat: 43.9424, lng: 12.4578 }, // Saint-Marin
  RS: { lat: 44.7866, lng: 20.4489 }, // Belgrade
  SK: { lat: 48.1486, lng: 17.1077 }, // Bratislava
  SI: { lat: 46.0569, lng: 14.5058 }, // Ljubljana
  SE: { lat: 59.3293, lng: 18.0686 }, // Stockholm
  CH: { lat: 46.2044, lng: 6.1432 }, // Genève
  UA: { lat: 50.4501, lng: 30.5234 }, // Kyiv

  // Diaspora partner
  CA: { lat: 45.5017, lng: -73.5673 }, // Montréal
};

const CITY_SCOPE_COORDINATES: Record<string, LatLngPoint> = {
  'CITY:Paris': { lat: 48.8566, lng: 2.3522, zoom: 12 },
  'CITY:Douala': { lat: 4.0511, lng: 9.7679, zoom: 12 },
  'CITY:Abidjan': { lat: 5.3599, lng: -4.0083, zoom: 12 },
  'CITY:Dakar': { lat: 14.7167, lng: -17.4677, zoom: 12 },
  'CITY:Montréal': { lat: 45.5017, lng: -73.5673, zoom: 12 },
};

export function getScopeCenter(scope: string): { lat: number; lng: number; zoom: number } {
  if (!scope || scope === 'ALL') {
    return { lat: 24.5, lng: 8.5, zoom: 3 }; // Afro-European vista
  }
  if (scope === 'CONTINENT:Africa') {
    return { lat: 4.5, lng: 18.0, zoom: 3 };
  }
  if (scope === 'CONTINENT:Europe') {
    return { lat: 48.8, lng: 11.0, zoom: 4 };
  }
  const cityCoords = CITY_SCOPE_COORDINATES[scope];
  if (cityCoords) {
    return { lat: cityCoords.lat, lng: cityCoords.lng, zoom: cityCoords.zoom ?? 12 };
  }
  const coords = COUNTRY_COORDINATES[scope];
  if (coords) {
    return { lat: coords.lat, lng: coords.lng, zoom: 12 };
  }
  return { lat: 48.8566, lng: 2.3522, zoom: 11 };
}
