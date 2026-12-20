export type ListingKind = 'buy' | 'rent';
export type PropertyType = 'Villa' | 'House' | 'Apartment' | 'Penthouse' | 'Townhouse';
export type LeadStatus = 'New' | 'Contacted' | 'Visit Scheduled' | 'Closed';

export interface Agent {
  id: string;
  name: string;
  title: string;
  email: string;
  phone: string;
  listings: number;
  years: number;
}

export interface Property {
  id: string;
  title: string;
  kind: ListingKind;
  type: PropertyType;
  price: number; // PKR; monthly rent when kind === 'rent'
  city: string;
  area: string; // neighbourhood
  address: string;
  beds: number;
  baths: number;
  areaSqft: number;
  images: string[];
  description: string;
  amenities: string[];
  agentId: string;
  featured?: boolean;
  isNew?: boolean;
  sold?: boolean;
  views: number;
  listedDaysAgo: number;
  yearBuilt: number;
  parking: number;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  propertyTitle: string;
  message: string;
  status: LeadStatus;
  createdAt: string; // ISO date
}

export const CITIES = ['Islamabad', 'Lahore', 'Karachi', 'Peshawar'] as const;
export const PROPERTY_TYPES: PropertyType[] = ['Villa', 'House', 'Apartment', 'Penthouse', 'Townhouse'];
export const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Visit Scheduled', 'Closed'];

/** Images bundled in public/images so a local deploy works fully offline. */
export const IMAGE_CHOICES = [
  'images/p1.jpg', 'images/p2.jpg', 'images/p3.jpg', 'images/p4.jpg', 'images/p5.jpg',
  'images/p6.jpg', 'images/p7.jpg', 'images/p8.jpg', 'images/p9.jpg', 'images/hero.jpg',
];

/** Rs 4.85 Crore · Rs 85 Lakh · Rs 1,85,000 */
export function formatPrice(price: number, kind: ListingKind): string {
  if (kind === 'rent') return `Rs ${price.toLocaleString('en-IN')}`;
  if (price >= 10_000_000) {
    const crore = price / 10_000_000;
    return `Rs ${crore.toFixed(crore % 1 === 0 ? 0 : 2)} Crore`;
  }
  if (price >= 100_000) {
    const lakh = price / 100_000;
    return `Rs ${lakh.toFixed(lakh % 1 === 0 ? 0 : 1)} Lakh`;
  }
  return `Rs ${price.toLocaleString('en-IN')}`;
}

export function formatFull(price: number): string {
  return `Rs ${price.toLocaleString('en-IN')}`;
}

export function monthlyPayment(principal: number, annualRatePct: number, years: number): number {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (principal <= 0) return 0;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export function initials(name: string): string {
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

export function timeAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const daysAgoIso = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

/* ------------------------------------------------------------------ */
/* Seed data — fictional sample agency, properties, agents and leads. */
/* ------------------------------------------------------------------ */

export const SEED_AGENTS: Agent[] = [
  { id: 'agent-1', name: 'Ayesha Rahman', title: 'Senior Property Consultant', email: 'ayesha@nestlyn.example', phone: '+92 300 000 0001', listings: 14, years: 8 },
  { id: 'agent-2', name: 'Bilal Chaudhry', title: 'Luxury Homes Specialist', email: 'bilal@nestlyn.example', phone: '+92 300 000 0002', listings: 11, years: 6 },
  { id: 'agent-3', name: 'Sara Malik', title: 'Residential Advisor', email: 'sara@nestlyn.example', phone: '+92 300 000 0003', listings: 9, years: 5 },
  { id: 'agent-4', name: 'Omar Farooq', title: 'Investment Consultant', email: 'omar@nestlyn.example', phone: '+92 300 000 0004', listings: 17, years: 10 },
];

export const SEED_PROPERTIES: Property[] = [
  {
    id: 'prop-1', title: 'The Margalla View Villa', kind: 'buy', type: 'Villa',
    price: 148_500_000, city: 'Islamabad', area: 'F-7', address: 'Street 12, F-7/2',
    beds: 5, baths: 6, areaSqft: 7200,
    images: ['images/p1.jpg', 'images/i1.jpg', 'images/k1.jpg', 'images/b1.jpg'],
    description: 'A contemporary villa arranged around a private pool terrace, with double-height living spaces, a chef-grade kitchen and a principal suite that opens to the Margalla Hills. Built for entertaining, finished for quiet family life.',
    amenities: ['Private pool', 'Home theatre', 'Smart home system', 'Servant quarter', 'Solar backup', 'Landscaped garden', 'Double garage', 'CCTV security'],
    agentId: 'agent-2', featured: true, views: 2841, listedDaysAgo: 6, yearBuilt: 2023, parking: 4,
  },
  {
    id: 'prop-2', title: 'Palm Court Residence', kind: 'buy', type: 'House',
    price: 96_000_000, city: 'Karachi', area: 'DHA Phase 6', address: 'Khayaban-e-Shahbaz, DHA Phase 6',
    beds: 5, baths: 5, areaSqft: 5400,
    images: ['images/p2.jpg', 'images/i2.jpg', 'images/i8.jpg', 'images/b2.jpg'],
    description: 'A light-filled family house a short walk from the sea breeze of DHA Phase 6. Open-plan living flows to a shaded courtyard, with five en-suite bedrooms and a rooftop terrace made for Karachi evenings.',
    amenities: ['Rooftop terrace', 'Courtyard', 'En-suite bedrooms', 'Generator backup', 'Water filtration', 'Study room', 'Two-car garage'],
    agentId: 'agent-1', featured: true, views: 1975, listedDaysAgo: 11, yearBuilt: 2021, parking: 2,
  },
  {
    id: 'prop-3', title: 'Cedar Lane Family House', kind: 'buy', type: 'House',
    price: 57_500_000, city: 'Lahore', area: 'DHA Phase 5', address: 'Block C, DHA Phase 5',
    beds: 4, baths: 4, areaSqft: 4050,
    images: ['images/p3.jpg', 'images/i7.jpg', 'images/i3.jpg', 'images/k1.jpg'],
    description: 'A calm, tree-lined street in DHA Phase 5 and a house that has been maintained to an exacting standard. Warm timber floors, a proper family kitchen and a garden that gets afternoon sun.',
    amenities: ['Mature garden', 'Timber floors', 'Family kitchen', 'Powder room', 'Store room', 'Gated community', 'Park-facing'],
    agentId: 'agent-3', views: 1204, listedDaysAgo: 18, yearBuilt: 2019, parking: 2,
  },
  {
    id: 'prop-4', title: 'The Atrium Penthouse', kind: 'buy', type: 'Penthouse',
    price: 82_000_000, city: 'Islamabad', area: 'E-11', address: 'The Atrium, E-11/3',
    beds: 3, baths: 4, areaSqft: 3800,
    images: ['images/i9.jpg', 'images/i1.jpg', 'images/b1.jpg', 'images/i6.jpg'],
    description: 'Top-floor living with wraparound views from the Margallas to the city lights. Private lift lobby, a double-height lounge and a terrace large enough to host properly.',
    amenities: ['Private lift lobby', 'Wraparound terrace', 'Concierge', 'Residents gym', 'Two parking bays', 'Backup power', 'Floor-to-ceiling glass'],
    agentId: 'agent-2', isNew: true, views: 863, listedDaysAgo: 3, yearBuilt: 2024, parking: 2,
  },
  {
    id: 'prop-5', title: 'Highland Retreat House', kind: 'buy', type: 'House',
    price: 44_900_000, city: 'Peshawar', area: 'Hayatabad', address: 'Phase 3, Hayatabad',
    beds: 4, baths: 3, areaSqft: 3600,
    images: ['images/p5.jpg', 'images/i3.jpg', 'images/i8.jpg', 'images/b2.jpg'],
    description: 'A characterful house at the quieter edge of Hayatabad, with pitched ceilings, a wood-panelled lounge and mountain air on the doorstep. Ideal for a family that wants space without leaving the city.',
    amenities: ['Pitched ceilings', 'Fireplace lounge', 'Large lawn', 'Guest room', 'Boundary wall', 'Near parks & schools'],
    agentId: 'agent-4', views: 742, listedDaysAgo: 24, yearBuilt: 2017, parking: 2,
  },
  {
    id: 'prop-6', title: 'Marina Sky Apartment', kind: 'rent', type: 'Apartment',
    price: 285_000, city: 'Karachi', area: 'Clifton', address: 'Marine Drive, Clifton Block 4',
    beds: 3, baths: 3, areaSqft: 2100,
    images: ['images/i4.jpg', 'images/i6.jpg', 'images/k1.jpg', 'images/b2.jpg'],
    description: 'A furnished three-bedroom apartment facing the Arabian Sea. Floor-to-ceiling windows, a serviced building with pool and gym, and Clifton’s restaurants a lift ride away.',
    amenities: ['Sea view', 'Fully furnished', 'Pool & gym', 'Serviced building', 'One parking bay', '24/7 security'],
    agentId: 'agent-1', isNew: true, views: 1518, listedDaysAgo: 4, yearBuilt: 2022, parking: 1,
  },
  {
    id: 'prop-7', title: 'Gulberg Garden Townhouse', kind: 'rent', type: 'Townhouse',
    price: 175_000, city: 'Lahore', area: 'Gulberg III', address: 'Main Boulevard, Gulberg III',
    beds: 3, baths: 3, areaSqft: 2400,
    images: ['images/p9.jpg', 'images/i5.jpg', 'images/i7.jpg', 'images/b1.jpg'],
    description: 'A neat three-storey townhouse in the heart of Gulberg with a private garden court. Walk to MM Alam Road, park at your door, and let the agency handle maintenance.',
    amenities: ['Private garden', 'Maintenance included', 'Near MM Alam Road', 'Laundry room', 'One parking bay'],
    agentId: 'agent-3', views: 689, listedDaysAgo: 9, yearBuilt: 2020, parking: 1,
  },
  {
    id: 'prop-8', title: 'Bahria Enclave Modern Villa', kind: 'buy', type: 'Villa',
    price: 68_500_000, city: 'Islamabad', area: 'Bahria Enclave', address: 'Sector C, Bahria Enclave',
    beds: 4, baths: 5, areaSqft: 4500,
    images: ['images/p7.jpg', 'images/i2.jpg', 'images/i9.jpg', 'images/k1.jpg'],
    description: 'Sharp modern lines, a plunge pool and interiors in warm stone and oak. A turnkey villa in Bahria Enclave’s most established sector, sold with fitted wardrobes throughout.',
    amenities: ['Plunge pool', 'Fitted wardrobes', 'Home office', 'Smart locks', 'Solar panels', 'Double garage'],
    agentId: 'agent-4', views: 1107, listedDaysAgo: 14, yearBuilt: 2023, parking: 2,
  },
  {
    id: 'prop-9', title: 'University Town Residence', kind: 'rent', type: 'House',
    price: 120_000, city: 'Peshawar', area: 'University Town', address: 'Park Avenue, University Town',
    beds: 4, baths: 3, areaSqft: 3200,
    images: ['images/p8.jpg', 'images/i8.jpg', 'images/i5.jpg', 'images/b2.jpg'],
    description: 'A generous family house on a leafy University Town avenue, minutes from the university and teaching hospitals. Big rooms, a proper veranda and a garden children can actually play in.',
    amenities: ['Large garden', 'Veranda', 'Servant quarter', 'Near university', 'Two parking bays'],
    agentId: 'agent-4', views: 534, listedDaysAgo: 21, yearBuilt: 2016, parking: 2,
  },
  {
    id: 'prop-10', title: 'Canal View Apartment', kind: 'buy', type: 'Apartment',
    price: 21_500_000, city: 'Lahore', area: 'Canal Road', address: 'Canal View Towers, Canal Road',
    beds: 2, baths: 2, areaSqft: 1250,
    images: ['images/i6.jpg', 'images/i4.jpg', 'images/k1.jpg', 'images/b2.jpg'],
    description: 'A smart first step onto the ladder or a low-maintenance rental investment. Canal-facing balcony, residents’ gym and a management company that actually answers the phone.',
    amenities: ['Canal view balcony', 'Residents gym', 'Lift building', 'One parking bay', 'Rental demand area'],
    agentId: 'agent-3', views: 927, listedDaysAgo: 16, yearBuilt: 2021, parking: 1,
  },
];

export const SEED_LEADS: Lead[] = [
  { id: 'lead-1', name: 'Hamza Sheikh', email: 'hamza.sheikh@example.com', phone: '+92 321 000 0001', propertyId: 'prop-1', propertyTitle: 'The Margalla View Villa', message: 'We would like to arrange a viewing this weekend, ideally Saturday morning.', status: 'New', createdAt: daysAgoIso(0) },
  { id: 'lead-2', name: 'Fatima Noor', email: 'fatima.noor@example.com', phone: '+92 333 000 0002', propertyId: 'prop-6', propertyTitle: 'Marina Sky Apartment', message: 'Is the apartment available for a 12-month lease from next month? We are a family of four.', status: 'New', createdAt: daysAgoIso(1) },
  { id: 'lead-3', name: 'Usman Tariq', email: 'usman.tariq@example.com', phone: '+92 345 000 0003', propertyId: 'prop-3', propertyTitle: 'Cedar Lane Family House', message: 'Could you share the exact location and whether the price is negotiable for a cash buyer?', status: 'Contacted', createdAt: daysAgoIso(3) },
  { id: 'lead-4', name: 'Maryam Aslam', email: 'maryam.aslam@example.com', phone: '+92 300 000 0004', propertyId: 'prop-4', propertyTitle: 'The Atrium Penthouse', message: 'Interested in a private tour. What are the monthly maintenance charges?', status: 'Visit Scheduled', createdAt: daysAgoIso(5) },
  { id: 'lead-5', name: 'Ali Raza', email: 'ali.raza@example.com', phone: '+92 312 000 0005', propertyId: 'prop-10', propertyTitle: 'Canal View Apartment', message: 'Buying as an investment. What rent does a similar unit achieve in this tower?', status: 'Contacted', createdAt: daysAgoIso(7) },
  { id: 'lead-6', name: 'Zainab Khalid', email: 'zainab.khalid@example.com', phone: '+92 334 000 0006', propertyId: 'prop-7', propertyTitle: 'Gulberg Garden Townhouse', message: 'We viewed on Tuesday and would like to proceed. Please send the rental agreement draft.', status: 'Closed', createdAt: daysAgoIso(12) },
];
