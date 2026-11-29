import { COUNTRY_BY_CODE, getTargetCityByScope } from './countries';
import { CountryInfo, DiscoverProfile, FeedPost } from '../types/loveora';

const FEMALE_AVATARS = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuD1YWLNPxMdbhjqPa_pQxEz40PBcz0dc6czr41pjVvEzLE_f0C1B-KOuEb0oF8KXLEMqmfB4qL5xNyrCbNPJWzCh8Feb2x3jxif7sCrjcuVIXwcHd_S4eqQkopZIninuCSdnyvuLxKhUIG9IMRwcP_gGXCx-5VlEV1xFzL-sCV7um4v9uu79ysq9jC8VoZ7d-QoYcYAHwif2vR1v64aRnDoPYTfgYmGSP7-hFFpSEi8',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDAQ-cyZGfb-ZaZDj3XEdf4w8xCink_TP1TyQP-KjAeJ2wbkmDwWcisNLV-AfqofFz6UbPSM-hm6reLswqlmPL2TfqRuoVbICdEHyPTmaVxO8UVM_HTJ4t5uOC5AKabuJ_t0JQwHZ9v4DYNcfzb9sXmWZy7ck_siaQO8UCIG8Zn2hp41WFZYlWzVzLnxcBke0oHqoAWe51HXZsyNp3C99fO-w2ef1ihvmvFVIkrUGUn',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAnCU66-iC4sbV7fJV3Td7lA6Qras4zbrhGkuwFqep6mRGQpLC28QeVGJcEogN5Sjj_yacYtr71zNeSHi6UEYYU8dpBy2SRzBU0nctOH0q6MBp4OkAG_dV-5jpLSksPjxpAIorsj1jh6GWTXVJ642yRNa_URcsUQPbymVdzgh73sqxt3-vZ_LbnF27OIK7wSmUcuNPA9TgQK0xtwbJe_RLEjYuRdQPXwVyx06XEJmD6',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAsSuMuzh-WOSXsLWpKHrT0AjpjzQgn9qiFNiBN4ZLHPzHsaJ3fB2SBJfVZaKXzQXxzLO5Dpi-US-YFmWKI0jyLYl6LgyaxB-ca4KrtFJrKDr6GOdS1ZGbGYGUhSKGF02t8p1cpD62RvBBenlVdT2wVm-n8vRTXgSyZVWRQXR9IzoxjqMdG9r_vMnPNnBF7FaPf02c2vjU3MAGsmNSYCIB_CP18QZYG65h38G0waoWE',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAAPsWUAVbDZynZll4HQXDDfJR4G54q3LeF6JLhRhLNl-ygboukUk4Ns3deERG0eWSYBQe6OX9ApfKPE6QZx__gjC5B8X_6il1imbn-RP1RYbzSnpNd2VmoU9qPjMLcyCWDSb1LFMfhRefOg9EgA0DD6Lx-adD7IgG65eiMPHDf0e1LMhOvHLqEK37u-LnQ14aCBaXqWYGlvwJQLAXMGKjnSYHNSy1ZjlCYuxQXfcv0',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA03hfnSKrOtaTm-iouBoTnOD0hEAHL3RFtRTQStrWfMnsNl0ithIhLJt6yEc0A4RyYVXIHn9cu6tR02_5kBenRYZKcXbE38qG5O6s6aWNxCYnB4bk1DmVbmHX-hy4pop98lhaOJckLV-JgT9XloE85BFFZtDA9eUjyZXx98ULazzSR9wRTzDmDeoCTeBYGTcyuCvNiwEB3nb2aW41C1IgQVCrg3QC7UluHI_7ZoPlo',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDTU9YOyyaQ_kPZv22_KmA-xWR5ElZ3Fr5iEqu4RUxRGzPG1lgVbEpC71eLu8fCLA36_L9w4MRnXrOILpcB4X1R51JRyyLiF2jcBMtKh7Ad-XQaSHzfmSiZxVHTn-eNUu-l5JPNurNqmYOAUaIcriHlgraG_YZLt183Er7_L0QBrrOkDcfWEzBqr3TBvNV35gvRUD3Y11DrSsDY9DHG3i4eNdiENmm6134DJFPbvYMj',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB-WCyRw6XEJJ65s5pMj9bx8qpE-tvJpy92dKsD2MVhV8-lIOX7aJRcxv38mj5FnNbNVzQWGJ6wwbTivMWyBvP3AbF4tQOqEr5Z7P-1dHaxGYD3atICUym1jK3ozDqHyxkU__J27PS2T3n6VgcFEVbGx6AyXsQbUjQT-XhrTuewcw-mdqimMpHvETymg65eGAybCa8gpEm8L8fn7yXkGMbq7dY8d0dHI-8zu48nT8Mh',
];

const MALE_AVATARS = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDIXkeCUDrpaeiw6s_tN2gtDEgK6BeGcMxMb3lDTY7R-e424NUHr4YvkBNKYUCQWMW5nOEMK4sk6BLF6gC_XA7pIPxrxbBkUDjr_TOQ-utGN2RHc4Q9lHVT1k1PGBq4qb8Ga_lHgSHWtJ4eVnydDczmkxaQGFolQM5LGfn-ZoVTZDUJC0U4A4bZvKcRFDegx69qOH1bkGCBKJ4oqUienA51hb3bSRbpoe4u2VnwmN8K',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDTbpNcl2HtKvwCp8z0U8Mx_XXgYcToWOa_f7HxJb_aXZei5rr_f345OxMkvapvCvbpG54i5NYiWJn3hbvHs_whLaT2Skk0IbMruvY9dPiua2FlKAqKPciUOtffIcFLJkjXnUNoX_3APm0aU2mngkB_aeQfOO8VvpjJgoFvg-RH-qDrohUOz2mBI2SUKTR6Pejyo2Sz2HoZyNLzqREr9IfyknWm2vBBljrgcon7E41U',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDmWbXvAHsNv7zk_mwlSRlwIE_olBT8mvwlJXH7Hx2eZhsXPoTzFFQXkiWk7g0oYQHl8rKuslcznTjc3_f-nIwtPlrkQIOsKrv6HAX04kXlogwsdXGdMT8pAmnolp1WHNtcSCZ8FqJASrPZGrz57UI-6aieqp_vBEvl_FlLBmwP7D4mSjS8FEQVGhF6ucosYXiMrjODFTWDl-kHKmAB2pZdOuTY5L5TP3k9BnowF81y',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuA2khDeE1SDnC_UPH3SBlrVE0E8XUfhsG9pwV-dhFQeHvFijGkkzRGjHtfwUUh7g_ZpkR4OrBP_-j70V5MZ2CnpiQfnlRu_Ruf4gC1Sp5PekLbC9o9I9B32WCWoQIkdWpPnLJ_dZ6C2nORxAkaE9FhvYMWxq7wr5B5_SgpAxpcZAF4jVmtKh65T2dA3DeuqmJwB8z-TMYITmTwNpCnq4zNZejvWPSpyrjrJlWHiAOsC',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCX3qj5EEgswsFt6qUvrl4uxm80R6lfwsnXzQyu4N5u_pnSTlK0mobWBSvZwu9o0CAkB0hmmd7s72r_WMLovLaPLRW92saqnKDEEu-DvdJvYCib8_ayjdDSas3ssAULFeIsv2-8QNtwVvxTqIuyeqsXRbKx82IKNZSosw8SoUZ-V1U8fqSkUW6CmhNUI2GtOng_o84i_Vq4u2W1W3K55CEgRqR0rZkEx7hb3HIHNZA9',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBYmopAsmRW9slB6r384B0rtfrVuSYK3ey9CuuDArQVuDiGqmNt2Yxr7NU-tdm9PJyNTdQSaqzzK2_2aF4J_or5RIYuAhbswGNklTipKQz9P5h87ORwx4g9NyiK-6WPbtFvPCWx_rOAGJXRSUFW3rjGhlicQNajsLu-qDA10PBz3f5ZcQgCx0KC0Q2Zi7GrdvUH5oN0TVUuzwOK7H3OxhhIdfCHiXw8RHVT7_tiV_mD',
];

const POST_MEDIA = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAqxbUzzNyAelOkRnlpO7sBfKqVggofyqcu_0RFC_NghVb8F87DoNb3iK6KbzvwcWoz13I5a4WoI1LcVmhgzPwgDdPPDDvAojNkq9vP_1L_zho5R3FLf4ii6kb2NeImecNvD2jMrJEQ_iKBpiawBONBwcyyq1lmu25rX5S5syPvgyvD4xdWtymWNs1ENhhU79EYRdY7eX6mnA0fzSzMb-7ht-8Ed4C3I6DvaPQkIWET',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBhvQL0mjHm_ECFTn2eh-B0YY7DXvOdlp8fgwpoBdIH7x--KfTB8XjrNdoeC1CnutvzXDHkFgg5vUXVRAgk13umDl1JcqxLpPF17WGPe_ByPCux8C8KRfbfLUvT1hfdUAakp4Av7i6pQ6bXs2rBetf3qmBtkzhBrV_zVIvrTChMCiCx4kMzizUPBm4TqHZGUUmVrZ-9Gn9j7jt_shknOmQQBQMaawLjo0Uw09UFvqzb',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAjh2KVaJ5mfzphPlQaEJYSs_l5NL1jyIensJiFWC3PwponxxSbL4-jqgYXcba3mmiPlPJhBNH-6XupTIbzmAE93i2cOaIfv-KxBq3lHPG2MB_afoGR3uRN2eNi8nTDa1InqtoT18q4fgyWJrbSygdJ7KZfYZyycp01EdJBypjOimWvfcP0PfmLEJNkRql3tjNPgJOB3EBYAubcphXZ6MOx5Vd29FJktxrfUi3su10s',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAU4IVPbYA_0Eyk_xO79YjV_07valUn6ZKc-5KoQVm0bu1rGS_U5aCMwR3sl5Fx0-ROlOlWfjrXu8IAJJm9Ron7VlzyWMQQQGjG8bUV7FO26yJT4HE-ME9Rv3KT91qMsn3DKtNE-xmZ1UHkRQ2NEgEZFoSB9FXRfQqgPobpk5LYm9XBeD6hT2GulMg7iq6DCixOSPp1Uuq-0Ry7Qs55NygYTYJ54HS7y6MXrM289cHs',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDSZmXDk5qh0hjER-BPORWQjbfMBfrAF7JN-c9YGI1ZL7d6H44A95-HEOma5HnHbAWk9XWaXxvuBNoVw15c_ZC-aiPSAZxXk8gpD-w44sMOeocHvr8B8jw_-_aIYKja7woUlIBbz0dTWWQC4wDLK-s0Kx95LyGEE6Fwx1fNxLoWMPzOxb4i6gl5I8HKJeS57jwNQFeNAmlPqTxSa5YJVPoQIue59l5XO4P5p-IcnY5v',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC9uYoioGj7xXxTfXhzgMfujqtyAAX3ZpC2v76V0kfLUjEokzDBf91ipLsSoYGqOsHWSDhxqFYuXuoeV0qNA3SganX8CNmAvdRmlt1iND2ufLqwQE4WTckpIJ0s9p_sDEW6i7xMtrNiszJ9CnNEOGbqPpC0sG0pgH9_fwEvgpK0yUiyCLz_NN5MxuuObS6muZUjGr7EkI4hrjza_gGBvBn5o3zbPUBTwQ_2TonkTx8S',
];

const REGIONAL_NAMES: Record<
  CountryInfo['paymentPreset'],
  { female: string[]; male: string[] }
> = {
  west_central_africa: {
    female: ['Mariama Bah', 'Nadia Bongo', 'Clarisse Mensah', 'Awa Traoré', 'Kadiatou Keïta', 'Yasmine Nguema', 'Solange Eto’o', 'Bintou Cissé'],
    male: ['Yannick Mbarga', 'Tidiane Koné', 'Sékou Touré', 'Aristide Zongo', 'Hervé Kaboré', 'Modibo Diarra', 'Cédric Nkoum', 'Ousmane Barry'],
  },
  east_south_africa: {
    female: ['Wanjiku Kamau', 'Thandiwe Ndlovu', 'Amina Hassan', 'Mutesi Uwimana', 'Zuri Mwangi', 'Selamawit Bekele', 'Tinashe Moyo', 'Neema Juma'],
    male: ['Baraka Ochieng', 'Sipho Dlamini', 'Dawit Tesfaye', 'Kagiso Molefe', 'Juma Bakari', 'Jean-Claude Habimana', 'Tariro Chikwanda', 'Lunga Khumalo'],
  },
  north_africa: {
    female: ['Salma Benali', 'Yasmine Mansouri', 'Nour El-Hoda', 'Ines Trabelsi', 'Lina Khelifi', 'Meriem Tazi', 'Amina Haddad', 'Kenza Berrada'],
    male: ['Youssef El-Fassi', 'Karim Bouzid', 'Mehdi Gharbi', 'Omar Mansour', 'Sami Belkacem', 'Tarek Benjelloun', 'Amine Cherif', 'Nabil Ziani'],
  },
  europe: {
    female: ['Sofia Rossi', 'Elena Petrova', 'Clara Lindqvist', 'Hannah Weber', 'Inês Ferreira', 'Maja Nowak', 'Chiara Conti', 'Aoife Murphy'],
    male: ['Lukas Meyer', 'Matteo Bianchi', 'Hugo Silva', 'Jan Kovář', 'Niklas Berg', 'Tomasz Kowalski', 'Marco Moretti', 'Liam Byrne'],
  },
};

const PROFESSIONS = [
  'Architecte urbain',
  'Product Designer',
  'Médecin interniste',
  'Ingénieure Cloud',
  'Directrice culturelle',
  'Chef de projet international',
  'Journaliste & Photographe',
  'Entrepreneur FinTech',
  'Musicienne & Compositrice',
  'Juriste international',
];

const INTEREST_SETS = [
  ['Art & Design', 'Café de spécialité', 'Voyage'],
  ['Tech & Startups', 'Entrepreneuriat', 'Jazz'],
  ['Exploration', 'Cinéma', 'Gastronomie'],
  ['Musique', 'Architecture', 'Sport & Bien-être'],
];

const GOALS: DiscoverProfile['relationshipGoal'][] = [
  'Relation sérieuse',
  'Échange culturel',
  'Amitié & Réseau',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateCountryProfiles(country: CountryInfo): DiscoverProfile[] {
  const seed = hashString(country.code);
  const names = REGIONAL_NAMES[country.paymentPreset];
  const city1 = country.cities[0] || country.nameFr;
  const city2 = country.cities[1] || city1;

  const femaleName = names.female[seed % names.female.length];
  const maleName = names.male[(seed + 3) % names.male.length];

  const femaleProf = PROFESSIONS[seed % PROFESSIONS.length];
  const maleProf = PROFESSIONS[(seed + 4) % PROFESSIONS.length];

  const profile1: DiscoverProfile = {
    id: `prof-gen-${country.code}-1`,
    name: femaleName,
    age: 24 + (seed % 8),
    countryCode: country.code,
    countryFlag: country.flag,
    city: city1,
    profession: femaleProf,
    relationshipGoal: GOALS[seed % GOALS.length],
    compatibility: 88 + (seed % 11),
    bio: `Basée à ${city1} (${country.nameFr}). Passionnée de culture locale, de découvertes culinaires et de belles rencontres entre l'Afrique et l'Europe.`,
    interests: INTEREST_SETS[seed % INTEREST_SETS.length],
    avatarUrl: FEMALE_AVATARS[seed % FEMALE_AVATARS.length],
    verified: true,
    vip: seed % 2 === 0,
    online: seed % 3 !== 0,
  };

  const profile2: DiscoverProfile = {
    id: `prof-gen-${country.code}-2`,
    name: maleName,
    age: 26 + ((seed + 2) % 9),
    countryCode: country.code,
    countryFlag: country.flag,
    city: city2,
    profession: maleProf,
    relationshipGoal: GOALS[(seed + 1) % GOALS.length],
    compatibility: 86 + ((seed + 5) % 12),
    bio: `Entre ${city2} et mes déplacements internationaux, j'aime échanger autour du design, de la musique et de projets inspirants.`,
    interests: INTEREST_SETS[(seed + 1) % INTEREST_SETS.length],
    avatarUrl: MALE_AVATARS[(seed + 1) % MALE_AVATARS.length],
    verified: seed % 3 !== 1,
    vip: seed % 2 === 1,
    online: seed % 2 === 0,
  };

  return [profile1, profile2];
}

export function generateCountryPosts(country: CountryInfo): FeedPost[] {
  const seed = hashString(country.code);
  const profiles = generateCountryProfiles(country);
  const p1 = profiles[0];
  const p2 = profiles[1];
  const city1 = country.cities[0] || country.nameFr;
  const city2 = country.cities[1] || city1;
  const cleanTag = `#${country.nameFr.replace(/[^a-zA-ZÀ-ÿ]/g, '')}`;
  const cityTag = `#${city1.replace(/[^a-zA-ZÀ-ÿ]/g, '')}`;
  const isNonFrench = !country.primaryLanguage.toLowerCase().startsWith('français');

  const post1: FeedPost = {
    id: `post-gen-${country.code}-1`,
    authorId: p1.id,
    authorName: p1.name,
    authorCity: city1,
    countryCode: country.code,
    countryFlag: country.flag,
    authorAvatar: p1.avatarUrl,
    timestamp: `Il y a ${1 + (seed % 5)} heures`,
    content: `Fin d'après-midi lumineuse à ${city1} ! Qui souhaite échanger autour d'un café ou découvrir les adresses artistiques de ${country.nameFr} ? ✨☕ ${cityTag} ${cleanTag} #Rencontre`,
    translatedContent: isNonFrench
      ? `Bright late afternoon in ${city1}! Anyone around for coffee or exploring the art spots of ${country.nameFr}? (${country.primaryLanguage}) ✨☕ ${cityTag}`
      : undefined,
    imageUrl: POST_MEDIA[seed % POST_MEDIA.length],
    hashtags: [cityTag, cleanTag, '#Rencontre'],
    audience: 'public',
    likes: 48 + (seed % 140),
    likedByMe: false,
    comments: [],
  };

  const post2: FeedPost = {
    id: `post-gen-${country.code}-2`,
    authorId: p2.id,
    authorName: p2.name,
    authorCity: city2,
    countryCode: country.code,
    countryFlag: country.flag,
    authorAvatar: p2.avatarUrl,
    timestamp: `Il y a ${4 + (seed % 6)} heures`,
    content: `Ambiance inspirante aujourd'hui à ${city2} (${country.subRegion}). Toujours ravi de connecter avec la communauté Loveora entre l'Afrique et l'Europe ! 🌍✨ ${cleanTag} #Loveora`,
    translatedContent: isNonFrench
      ? `Inspiring vibe today in ${city2} (${country.subRegion}). Always happy to connect across Africa and Europe on Loveora! 🌍✨`
      : undefined,
    hashtags: [cleanTag, '#Loveora'],
    audience: 'public',
    likes: 34 + ((seed + 7) % 95),
    likedByMe: false,
    comments: [],
  };

  return [post1, post2];
}

const REPRESENTATIVE_AFRICA_CODES = ['MA', 'NG', 'KE', 'ZA', 'GH', 'ET', 'CD', 'TN', 'EG', 'RW'];
const REPRESENTATIVE_EUROPE_CODES = ['DE', 'ES', 'IT', 'GB', 'PT', 'BE', 'CH', 'NL', 'SE', 'PL'];

export function getGeneratedContentForScope(scope: string): {
  profiles: DiscoverProfile[];
  posts: FeedPost[];
} {
  let targetCodes: string[] = [];

  if (!scope || scope === 'ALL') {
    targetCodes = ['MA', 'KE', 'NG', 'ZA', 'DE', 'ES', 'IT', 'GB', 'CM', 'CA'];
  } else if (scope === 'CONTINENT:Africa') {
    targetCodes = ['CM', 'CI', 'SN', ...REPRESENTATIVE_AFRICA_CODES];
  } else if (scope === 'CONTINENT:Europe') {
    targetCodes = ['FR', ...REPRESENTATIVE_EUROPE_CODES];
  } else if (scope.startsWith('CITY:')) {
    const cityMeta = getTargetCityByScope(scope);
    if (cityMeta) targetCodes = [cityMeta.countryCode];
  } else if (COUNTRY_BY_CODE[scope]) {
    targetCodes = [scope];
  }

  const profiles: DiscoverProfile[] = [];
  const posts: FeedPost[] = [];

  for (const code of targetCodes) {
    const info = COUNTRY_BY_CODE[code];
    if (!info) continue;
    profiles.push(...generateCountryProfiles(info));
    posts.push(...generateCountryPosts(info));
  }

  return { profiles, posts };
}
