import { CountryInfo, PaymentRegionPreset } from '../types/loveora';

export const AFRICAN_COUNTRIES: CountryInfo[] = [
  { code: 'ZA', nameFr: 'Afrique du Sud', flag: '🇿🇦', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Le Cap', 'Johannesburg'], primaryLanguage: 'Anglais / Zoulou', paymentPreset: 'east_south_africa' },
  { code: 'DZ', nameFr: 'Algérie', flag: '🇩🇿', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Alger', 'Oran'], primaryLanguage: 'Arabe / Français', paymentPreset: 'north_africa' },
  { code: 'AO', nameFr: 'Angola', flag: '🇦🇴', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Luanda', 'Benguela'], primaryLanguage: 'Portugais', paymentPreset: 'east_south_africa' },
  { code: 'BJ', nameFr: 'Bénin', flag: '🇧🇯', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Cotonou', 'Porto-Novo'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'BW', nameFr: 'Botswana', flag: '🇧🇼', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Gaborone', 'Francistown'], primaryLanguage: 'Anglais / Tswana', paymentPreset: 'east_south_africa' },
  { code: 'BF', nameFr: 'Burkina Faso', flag: '🇧🇫', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Ouagadougou', 'Bobo-Dioulasso'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'BI', nameFr: 'Burundi', flag: '🇧🇮', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Bujumbura', 'Gitega'], primaryLanguage: 'Kirundi / Français', paymentPreset: 'east_south_africa' },
  { code: 'CV', nameFr: 'Cap-Vert', flag: '🇨🇻', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Praia', 'Mindelo'], primaryLanguage: 'Portugais', paymentPreset: 'west_central_africa' },
  { code: 'CM', nameFr: 'Cameroun', flag: '🇨🇲', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Douala', 'Yaoundé'], primaryLanguage: 'Français / Anglais', paymentPreset: 'west_central_africa' },
  { code: 'KM', nameFr: 'Comores', flag: '🇰🇲', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Moroni', 'Mutsamudu'], primaryLanguage: 'Comorien / Français', paymentPreset: 'east_south_africa' },
  { code: 'CG', nameFr: 'Congo (Brazzaville)', flag: '🇨🇬', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Brazzaville', 'Pointe-Noire'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'CD', nameFr: 'Congo (RDC)', flag: '🇨🇩', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Kinshasa', 'Lubumbashi'], primaryLanguage: 'Français / Lingala', paymentPreset: 'west_central_africa' },
  { code: 'CI', nameFr: "Côte d'Ivoire", flag: '🇨🇮', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Abidjan', 'Yamoussoukro'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'DJ', nameFr: 'Djibouti', flag: '🇩🇯', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Djibouti', 'Ali Sabieh'], primaryLanguage: 'Français / Arabe', paymentPreset: 'east_south_africa' },
  { code: 'EG', nameFr: 'Égypte', flag: '🇪🇬', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Le Caire', 'Alexandrie'], primaryLanguage: 'Arabe', paymentPreset: 'north_africa' },
  { code: 'ER', nameFr: 'Érythrée', flag: '🇪🇷', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Asmara', 'Massawa'], primaryLanguage: 'Tigrigna / Arabe', paymentPreset: 'east_south_africa' },
  { code: 'SZ', nameFr: 'Eswatini', flag: '🇸🇿', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Mbabane', 'Manzini'], primaryLanguage: 'Swazi / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'ET', nameFr: 'Éthiopie', flag: '🇪🇹', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Addis-Abeba', 'Dire Dawa'], primaryLanguage: 'Amharique', paymentPreset: 'east_south_africa' },
  { code: 'GA', nameFr: 'Gabon', flag: '🇬🇦', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Libreville', 'Port-Gentil'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'GM', nameFr: 'Gambie', flag: '🇬🇲', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Banjul', 'Serekunda'], primaryLanguage: 'Anglais', paymentPreset: 'west_central_africa' },
  { code: 'GH', nameFr: 'Ghana', flag: '🇬🇭', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Accra', 'Kumasi'], primaryLanguage: 'Anglais', paymentPreset: 'east_south_africa' },
  { code: 'GN', nameFr: 'Guinée', flag: '🇬🇳', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Conakry', 'Kankan'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'GW', nameFr: 'Guinée-Bissau', flag: '🇬🇼', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Bissau', 'Bafatá'], primaryLanguage: 'Portugais', paymentPreset: 'west_central_africa' },
  { code: 'GQ', nameFr: 'Guinée équatoriale', flag: '🇬🇶', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Malabo', 'Bata'], primaryLanguage: 'Espagnol / Français', paymentPreset: 'west_central_africa' },
  { code: 'KE', nameFr: 'Kenya', flag: '🇰🇪', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Nairobi', 'Mombasa'], primaryLanguage: 'Swahili / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'LS', nameFr: 'Lesotho', flag: '🇱🇸', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Maseru', 'Teyateyaneng'], primaryLanguage: 'Sesotho / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'LR', nameFr: 'Liberia', flag: '🇱🇷', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Monrovia', 'Gbarnga'], primaryLanguage: 'Anglais', paymentPreset: 'west_central_africa' },
  { code: 'LY', nameFr: 'Libye', flag: '🇱🇾', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Tripoli', 'Benghazi'], primaryLanguage: 'Arabe', paymentPreset: 'north_africa' },
  { code: 'MG', nameFr: 'Madagascar', flag: '🇲🇬', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Antananarivo', 'Toamasina'], primaryLanguage: 'Malgache / Français', paymentPreset: 'west_central_africa' },
  { code: 'MW', nameFr: 'Malawi', flag: '🇲🇼', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Lilongwe', 'Blantyre'], primaryLanguage: 'Anglais / Chichewa', paymentPreset: 'east_south_africa' },
  { code: 'ML', nameFr: 'Mali', flag: '🇲🇱', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Bamako', 'Sikasso'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'MA', nameFr: 'Maroc', flag: '🇲🇦', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Casablanca', 'Marrakech', 'Rabat'], primaryLanguage: 'Arabe / Français', paymentPreset: 'north_africa' },
  { code: 'MU', nameFr: 'Maurice', flag: '🇲🇺', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Port-Louis', 'Grand Baie'], primaryLanguage: 'Anglais / Français', paymentPreset: 'east_south_africa' },
  { code: 'MR', nameFr: 'Mauritanie', flag: '🇲🇷', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Nouakchott', 'Nouadhibou'], primaryLanguage: 'Arabe / Français', paymentPreset: 'north_africa' },
  { code: 'MZ', nameFr: 'Mozambique', flag: '🇲🇿', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Maputo', 'Beira'], primaryLanguage: 'Portugais', paymentPreset: 'east_south_africa' },
  { code: 'NA', nameFr: 'Namibie', flag: '🇳🇦', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Windhoek', 'Swakopmund'], primaryLanguage: 'Anglais', paymentPreset: 'east_south_africa' },
  { code: 'NE', nameFr: 'Niger', flag: '🇳🇪', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Niamey', 'Zinder'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'NG', nameFr: 'Nigeria', flag: '🇳🇬', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Lagos', 'Abuja'], primaryLanguage: 'Anglais', paymentPreset: 'east_south_africa' },
  { code: 'UG', nameFr: 'Ouganda', flag: '🇺🇬', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Kampala', 'Entebbe'], primaryLanguage: 'Anglais / Swahili', paymentPreset: 'east_south_africa' },
  { code: 'CF', nameFr: 'République centrafricaine', flag: '🇨🇫', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['Bangui', 'Bimbo'], primaryLanguage: 'Français / Sango', paymentPreset: 'west_central_africa' },
  { code: 'RW', nameFr: 'Rwanda', flag: '🇷🇼', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Kigali', 'Gisenyi'], primaryLanguage: 'Kinyarwanda / Français / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'ST', nameFr: 'Sao Tomé-et-Principe', flag: '🇸🇹', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ['São Tomé', 'Santo António'], primaryLanguage: 'Portugais', paymentPreset: 'west_central_africa' },
  { code: 'SN', nameFr: 'Sénégal', flag: '🇸🇳', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Dakar', 'Saint-Louis'], primaryLanguage: 'Français / Wolof', paymentPreset: 'west_central_africa' },
  { code: 'SC', nameFr: 'Seychelles', flag: '🇸🇨', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Victoria', 'Beau Vallon'], primaryLanguage: 'Créole / Français / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'SL', nameFr: 'Sierra Leone', flag: '🇸🇱', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Freetown', 'Bo'], primaryLanguage: 'Anglais', paymentPreset: 'west_central_africa' },
  { code: 'SO', nameFr: 'Somalie', flag: '🇸🇴', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Mogadiscio', 'Hargeisa'], primaryLanguage: 'Somali / Arabe', paymentPreset: 'east_south_africa' },
  { code: 'SD', nameFr: 'Soudan', flag: '🇸🇩', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Khartoum', 'Omdourman'], primaryLanguage: 'Arabe / Anglais', paymentPreset: 'north_africa' },
  { code: 'SS', nameFr: 'Soudan du Sud', flag: '🇸🇸', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Djouba', 'Wau'], primaryLanguage: 'Anglais', paymentPreset: 'east_south_africa' },
  { code: 'TZ', nameFr: 'Tanzanie', flag: '🇹🇿', continent: 'Africa', subRegion: "Afrique de l'Est", cities: ['Dar es Salam', 'Zanzibar'], primaryLanguage: 'Swahili / Anglais', paymentPreset: 'east_south_africa' },
  { code: 'TD', nameFr: 'Tchad', flag: '🇹🇩', continent: 'Africa', subRegion: 'Afrique Centrale', cities: ["N'Djaména", 'Moundou'], primaryLanguage: 'Français / Arabe', paymentPreset: 'west_central_africa' },
  { code: 'TG', nameFr: 'Togo', flag: '🇹🇬', continent: 'Africa', subRegion: "Afrique de l'Ouest", cities: ['Lomé', 'Kara'], primaryLanguage: 'Français', paymentPreset: 'west_central_africa' },
  { code: 'TN', nameFr: 'Tunisie', flag: '🇹🇳', continent: 'Africa', subRegion: 'Afrique du Nord', cities: ['Tunis', 'Sousse'], primaryLanguage: 'Arabe / Français', paymentPreset: 'north_africa' },
  { code: 'ZM', nameFr: 'Zambie', flag: '🇿🇲', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Lusaka', 'Livingstone'], primaryLanguage: 'Anglais', paymentPreset: 'east_south_africa' },
  { code: 'ZW', nameFr: 'Zimbabwe', flag: '🇿🇼', continent: 'Africa', subRegion: 'Afrique Australe', cities: ['Harare', 'Bulawayo'], primaryLanguage: 'Anglais / Shona', paymentPreset: 'east_south_africa' },
];

export const EUROPEAN_COUNTRIES: CountryInfo[] = [
  { code: 'AL', nameFr: 'Albanie', flag: '🇦🇱', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Tirana', 'Durrës'], primaryLanguage: 'Albanais', paymentPreset: 'europe' },
  { code: 'DE', nameFr: 'Allemagne', flag: '🇩🇪', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Berlin', 'Munich', 'Hambourg'], primaryLanguage: 'Allemand', paymentPreset: 'europe' },
  { code: 'AD', nameFr: 'Andorre', flag: '🇦🇩', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Andorre-la-Vieille'], primaryLanguage: 'Catalan / Français', paymentPreset: 'europe' },
  { code: 'AT', nameFr: 'Autriche', flag: '🇦🇹', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Vienne', 'Salzbourg'], primaryLanguage: 'Allemand', paymentPreset: 'europe' },
  { code: 'BE', nameFr: 'Belgique', flag: '🇧🇪', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Bruxelles', 'Anvers', 'Liège'], primaryLanguage: 'Français / Néerlandais', paymentPreset: 'europe' },
  { code: 'BY', nameFr: 'Biélorussie', flag: '🇧🇾', continent: 'Europe', subRegion: "Europe de l'Est", cities: ['Minsk', 'Brest'], primaryLanguage: 'Biélorusse / Russe', paymentPreset: 'europe' },
  { code: 'BA', nameFr: 'Bosnie-Herzégovine', flag: '🇧🇦', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Sarajevo', 'Mostar'], primaryLanguage: 'Bosnien / Croate', paymentPreset: 'europe' },
  { code: 'BG', nameFr: 'Bulgarie', flag: '🇧🇬', continent: 'Europe', subRegion: "Europe de l'Est", cities: ['Sofia', 'Plovdiv'], primaryLanguage: 'Bulgare', paymentPreset: 'europe' },
  { code: 'CY', nameFr: 'Chypre', flag: '🇨🇾', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Nicosie', 'Limassol'], primaryLanguage: 'Grec / Anglais', paymentPreset: 'europe' },
  { code: 'HR', nameFr: 'Croatie', flag: '🇭🇷', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Zagreb', 'Split', 'Dubrovnik'], primaryLanguage: 'Croate', paymentPreset: 'europe' },
  { code: 'DK', nameFr: 'Danemark', flag: '🇩🇰', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Copenhague', 'Aarhus'], primaryLanguage: 'Danois', paymentPreset: 'europe' },
  { code: 'ES', nameFr: 'Espagne', flag: '🇪🇸', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Madrid', 'Barcelone', 'Séville'], primaryLanguage: 'Espagnol', paymentPreset: 'europe' },
  { code: 'EE', nameFr: 'Estonie', flag: '🇪🇪', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Tallinn', 'Tartu'], primaryLanguage: 'Estonien', paymentPreset: 'europe' },
  { code: 'FI', nameFr: 'Finlande', flag: '🇫🇮', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Helsinki', 'Tampere'], primaryLanguage: 'Finnois / Suédois', paymentPreset: 'europe' },
  { code: 'FR', nameFr: 'France', flag: '🇫🇷', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Paris', 'Lyon', 'Marseille'], primaryLanguage: 'Français', paymentPreset: 'europe' },
  { code: 'GR', nameFr: 'Grèce', flag: '🇬🇷', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Athènes', 'Thessalonique'], primaryLanguage: 'Grec', paymentPreset: 'europe' },
  { code: 'HU', nameFr: 'Hongrie', flag: '🇭🇺', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Budapest', 'Debrecen'], primaryLanguage: 'Hongrois', paymentPreset: 'europe' },
  { code: 'IE', nameFr: 'Irlande', flag: '🇮🇪', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Dublin', 'Cork'], primaryLanguage: 'Anglais / Irlandais', paymentPreset: 'europe' },
  { code: 'IS', nameFr: 'Islande', flag: '🇮🇸', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Reykjavik', 'Akureyri'], primaryLanguage: 'Islandais', paymentPreset: 'europe' },
  { code: 'IT', nameFr: 'Italie', flag: '🇮🇹', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Milan', 'Rome', 'Florence'], primaryLanguage: 'Italien', paymentPreset: 'europe' },
  { code: 'XK', nameFr: 'Kosovo', flag: '🇽🇰', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Pristina', 'Prizren'], primaryLanguage: 'Albanais / Serbe', paymentPreset: 'europe' },
  { code: 'LV', nameFr: 'Lettonie', flag: '🇱🇻', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Riga', 'Jurmala'], primaryLanguage: 'Letton', paymentPreset: 'europe' },
  { code: 'LI', nameFr: 'Liechtenstein', flag: '🇱🇮', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Vaduz'], primaryLanguage: 'Allemand', paymentPreset: 'europe' },
  { code: 'LT', nameFr: 'Lituanie', flag: '🇱🇹', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Vilnius', 'Kaunas'], primaryLanguage: 'Lituanien', paymentPreset: 'europe' },
  { code: 'LU', nameFr: 'Luxembourg', flag: '🇱🇺', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Luxembourg', 'Esch-sur-Alzette'], primaryLanguage: 'Français / Luxembourgeois', paymentPreset: 'europe' },
  { code: 'MK', nameFr: 'Macédoine du Nord', flag: '🇲🇰', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Skopje', 'Ohrid'], primaryLanguage: 'Macédonien', paymentPreset: 'europe' },
  { code: 'MT', nameFr: 'Malte', flag: '🇲🇹', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['La Valette', 'Sliema'], primaryLanguage: 'Maltais / Anglais', paymentPreset: 'europe' },
  { code: 'MD', nameFr: 'Moldavie', flag: '🇲🇩', continent: 'Europe', subRegion: "Europe de l'Est", cities: ['Chișinău', 'Bălți'], primaryLanguage: 'Roumain', paymentPreset: 'europe' },
  { code: 'MC', nameFr: 'Monaco', flag: '🇲🇨', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Monte-Carlo', 'Monaco'], primaryLanguage: 'Français', paymentPreset: 'europe' },
  { code: 'ME', nameFr: 'Monténégro', flag: '🇲🇪', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Podgorica', 'Kotor'], primaryLanguage: 'Monténégrin', paymentPreset: 'europe' },
  { code: 'NO', nameFr: 'Norvège', flag: '🇳🇴', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Oslo', 'Bergen'], primaryLanguage: 'Norvégien', paymentPreset: 'europe' },
  { code: 'NL', nameFr: 'Pays-Bas', flag: '🇳🇱', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Amsterdam', 'Rotterdam'], primaryLanguage: 'Néerlandais', paymentPreset: 'europe' },
  { code: 'PL', nameFr: 'Pologne', flag: '🇵🇱', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Varsovie', 'Cracovie'], primaryLanguage: 'Polonais', paymentPreset: 'europe' },
  { code: 'PT', nameFr: 'Portugal', flag: '🇵🇹', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Lisbonne', 'Porto'], primaryLanguage: 'Portugais', paymentPreset: 'europe' },
  { code: 'CZ', nameFr: 'République tchèque', flag: '🇨🇿', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Prague', 'Brno'], primaryLanguage: 'Tchèque', paymentPreset: 'europe' },
  { code: 'RO', nameFr: 'Roumanie', flag: '🇷🇴', continent: 'Europe', subRegion: "Europe de l'Est", cities: ['Bucarest', 'Cluj-Napoca'], primaryLanguage: 'Roumain', paymentPreset: 'europe' },
  { code: 'GB', nameFr: 'Royaume-Uni', flag: '🇬🇧', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Londres', 'Manchester', 'Édimbourg'], primaryLanguage: 'Anglais', paymentPreset: 'europe' },
  { code: 'SM', nameFr: 'Saint-Marin', flag: '🇸🇲', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Saint-Marin'], primaryLanguage: 'Italien', paymentPreset: 'europe' },
  { code: 'RS', nameFr: 'Serbie', flag: '🇷🇸', continent: 'Europe', subRegion: 'Europe du Sud', cities: ['Belgrade', 'Novi Sad'], primaryLanguage: 'Serbe', paymentPreset: 'europe' },
  { code: 'SK', nameFr: 'Slovaquie', flag: '🇸🇰', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Bratislava', 'Košice'], primaryLanguage: 'Slovaque', paymentPreset: 'europe' },
  { code: 'SI', nameFr: 'Slovénie', flag: '🇸🇮', continent: 'Europe', subRegion: 'Europe Centrale', cities: ['Ljubljana', 'Maribor'], primaryLanguage: 'Slovène', paymentPreset: 'europe' },
  { code: 'SE', nameFr: 'Suède', flag: '🇸🇪', continent: 'Europe', subRegion: 'Europe du Nord', cities: ['Stockholm', 'Göteborg'], primaryLanguage: 'Suédois', paymentPreset: 'europe' },
  { code: 'CH', nameFr: 'Suisse', flag: '🇨🇭', continent: 'Europe', subRegion: "Europe de l'Ouest", cities: ['Genève', 'Zurich', 'Lausanne'], primaryLanguage: 'Français / Allemand / Italien', paymentPreset: 'europe' },
  { code: 'UA', nameFr: 'Ukraine', flag: '🇺🇦', continent: 'Europe', subRegion: "Europe de l'Est", cities: ['Kyiv', 'Lviv'], primaryLanguage: 'Ukrainien', paymentPreset: 'europe' },
];

export const DIASPORA_PARTNER_COUNTRIES: CountryInfo[] = [
  { code: 'CA', nameFr: 'Canada', flag: '🇨🇦', continent: 'NorthAmerica', subRegion: 'Amérique du Nord', cities: ['Montréal', 'Toronto'], primaryLanguage: 'Français / Anglais', paymentPreset: 'europe' },
];

export const ALL_COUNTRIES: CountryInfo[] = [
  ...AFRICAN_COUNTRIES,
  ...EUROPEAN_COUNTRIES,
  ...DIASPORA_PARTNER_COUNTRIES,
].sort((a, b) => a.nameFr.localeCompare(b.nameFr, 'fr'));

export const COUNTRY_BY_CODE: Record<string, CountryInfo> = Object.fromEntries(
  ALL_COUNTRIES.map((c) => [c.code, c])
);

export interface TargetCityInfo {
  code: string;
  city: string;
  countryCode: string;
  flag: string;
  regionLabel: string;
}

export const TARGET_CITIES: TargetCityInfo[] = [
  { code: 'CITY:Paris', city: 'Paris', countryCode: 'FR', flag: '🇫🇷', regionLabel: 'France · Europe' },
  { code: 'CITY:Douala', city: 'Douala', countryCode: 'CM', flag: '🇨🇲', regionLabel: 'Cameroun · Afrique' },
  { code: 'CITY:Abidjan', city: 'Abidjan', countryCode: 'CI', flag: '🇨🇮', regionLabel: "Côte d'Ivoire · Afrique" },
  { code: 'CITY:Dakar', city: 'Dakar', countryCode: 'SN', flag: '🇸🇳', regionLabel: 'Sénégal · Afrique' },
  { code: 'CITY:Montréal', city: 'Montréal', countryCode: 'CA', flag: '🇨🇦', regionLabel: 'Canada · Amérique' },
];

export function getCountryByCode(code: string): CountryInfo | undefined {
  return COUNTRY_BY_CODE[code];
}

export function getTargetCityByScope(scope: string): TargetCityInfo | undefined {
  if (!scope || !scope.startsWith('CITY:')) return undefined;
  const cityName = scope.slice(5).trim().toLowerCase();
  return TARGET_CITIES.find((t) => t.city.toLowerCase() === cityName);
}

export function resolveCountryCodeFromScope(scope: string, fallback = 'FR'): string {
  if (COUNTRY_BY_CODE[scope]) return scope;
  const targetCity = getTargetCityByScope(scope);
  if (targetCity) return targetCity.countryCode;
  if (scope === 'CONTINENT:Africa') return 'CM';
  if (scope === 'CONTINENT:Europe') return 'FR';
  return fallback;
}

export function matchesCountryScope(countryCode: string, scope: string, cityName?: string): boolean {
  if (!scope || scope === 'ALL') return true;
  if (scope === 'CONTINENT:Africa') {
    return COUNTRY_BY_CODE[countryCode]?.continent === 'Africa';
  }
  if (scope === 'CONTINENT:Europe') {
    return COUNTRY_BY_CODE[countryCode]?.continent === 'Europe';
  }
  const targetCity = getTargetCityByScope(scope);
  if (targetCity) {
    if (cityName !== undefined) {
      return (
        cityName.toLowerCase().includes(targetCity.city.toLowerCase()) ||
        (countryCode === targetCity.countryCode && cityName.trim() === '')
      );
    }
    return countryCode === targetCity.countryCode;
  }
  return countryCode === scope;
}

export function getScopeLabel(scope: string): { flag: string; label: string } {
  if (!scope || scope === 'ALL') return { flag: '🌍', label: 'Toutes les régions' };
  if (scope === 'CONTINENT:Africa') return { flag: '🌍', label: 'Afrique (54 pays)' };
  if (scope === 'CONTINENT:Europe') return { flag: '🌍', label: 'Europe (44 pays)' };
  const targetCity = getTargetCityByScope(scope);
  if (targetCity) return { flag: targetCity.flag, label: targetCity.city };
  const country = COUNTRY_BY_CODE[scope];
  return country ? { flag: country.flag, label: country.nameFr } : { flag: '🌍', label: scope };
}

export interface RegionalPaymentOption {
  id: 'card' | 'paypal' | 'mobile_money' | 'wave_orange' | 'mpesa' | 'sepa' | 'apple_google_pay' | 'cmi_cash';
  label: string;
  icon: string;
  hint: string;
  defaultDetail: string;
}

export const REGIONAL_PAYMENT_METHODS: Record<PaymentRegionPreset, RegionalPaymentOption[]> = {
  west_central_africa: [
    { id: 'mobile_money', label: 'Mobile Money', icon: 'phone_iphone', hint: 'MTN MoMo, Moov Africa', defaultDetail: 'MTN Mobile Money' },
    { id: 'wave_orange', label: 'Wave / Orange', icon: 'waves', hint: 'Orange Money, Wave', defaultDetail: 'Orange Money / Wave' },
    { id: 'card', label: 'Carte Bancaire', icon: 'credit_card', hint: 'Visa, Mastercard', defaultDetail: 'Visa •••• 4242' },
    { id: 'paypal', label: 'PayPal', icon: 'account_balance_wallet', hint: 'Compte PayPal international', defaultDetail: 'PayPal (alexandre.m@example.com)' },
  ],
  east_south_africa: [
    { id: 'mpesa', label: 'M-Pesa / Airtel', icon: 'phone_iphone', hint: 'M-Pesa, Airtel Money, Vodacom', defaultDetail: 'M-Pesa Mobile' },
    { id: 'mobile_money', label: 'Mobile Pay Local', icon: 'smartphone', hint: 'EFT / Ozow / SnapScan / MoMo', defaultDetail: 'Mobile Pay Régional' },
    { id: 'card', label: 'Carte Bancaire', icon: 'credit_card', hint: 'Visa, Mastercard', defaultDetail: 'Visa •••• 4242' },
    { id: 'paypal', label: 'PayPal', icon: 'account_balance_wallet', hint: 'Compte PayPal', defaultDetail: 'PayPal (alexandre.m@example.com)' },
  ],
  north_africa: [
    { id: 'cmi_cash', label: 'CMI / Carte Locale', icon: 'credit_card', hint: 'CMI, CIB, Edinar, Visa', defaultDetail: 'Carte CMI / Bancaire' },
    { id: 'mobile_money', label: 'Paiement Mobile', icon: 'phone_iphone', hint: 'Cash Plus, BaridPay, D17', defaultDetail: 'Wallet Mobile Maghreb' },
    { id: 'card', label: 'Visa / Mastercard', icon: 'payments', hint: 'Carte internationale', defaultDetail: 'Visa •••• 4242' },
    { id: 'paypal', label: 'PayPal', icon: 'account_balance_wallet', hint: 'Compte PayPal', defaultDetail: 'PayPal (alexandre.m@example.com)' },
  ],
  europe: [
    { id: 'card', label: 'Carte Bancaire', icon: 'credit_card', hint: 'Visa, Mastercard, AMEX', defaultDetail: 'Visa •••• 4242' },
    { id: 'sepa', label: 'Virement SEPA', icon: 'account_balance', hint: 'Prélèvement & SEPA Instantané', defaultDetail: 'IBAN FR76 •••• 9012' },
    { id: 'paypal', label: 'PayPal', icon: 'account_balance_wallet', hint: 'Compte PayPal vérifié', defaultDetail: 'PayPal (alexandre.m@example.com)' },
    { id: 'apple_google_pay', label: 'Apple / Google Pay', icon: 'contactless', hint: 'Paiement mobile sans contact', defaultDetail: 'Wallet Express' },
  ],
};
