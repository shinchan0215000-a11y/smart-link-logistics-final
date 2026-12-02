export const COMPANY_INFO = {
  name: 'SMART LINK LOGISTICS',
  tagline: 'One World | One Solution',
  brandMessage: 'Connecting Businesses. Delivering Trust.',
  slogan: 'Shorten, Track, Succeed',
  headOffice: {
    label: 'Head Office',
    building: '3rd Floor, WAVOO MANSION ANNEX',
    street: 'No.58/39, Rajaji Salai',
    locality: 'George Town, Chennai – 600001',
    stateCountry: 'Tamil Nadu, India',
    phone: '044 46398603',
    telHref: 'tel:+914446398603',
    email: 'enquiry@smartlinklogistics.in',
  },
  partners: [
    {
      name: 'Martin Jackson D',
      role: 'Partner',
      phone: '+91 7358312327',
      telHref: 'tel:+917358312327',
    },
    {
      name: 'Siva Kumar',
      role: 'Partner',
      phone: '+91 6385134676',
      telHref: 'tel:+916385134676',
    },
  ],
} as const;

export const MEDIA_ASSETS = {
  heroPort: '/src/assets/images/port_cranes_horizon_1795517878673.jpg',
  aboutPort: '/src/assets/images/aerial_port_terminal_1795516343904.jpg',
  cardImports: '/src/assets/images/customs_container_yard_1795516346087.jpg',
  cardExports: '/src/assets/images/hero_ocean_vessel_1795516343498.jpg',
  cardValueAdded: '/src/assets/images/cargo_freighter_flight_1795516344707.jpg',
  cardDocuments: '/src/assets/images/chennai_maritime_gateway_1795516347321.jpg',
  sectionImports: '/src/assets/images/customs_import_inspection_1795517879240.jpg',
  sectionExports: '/src/assets/images/export_vessel_loading_1795517880164.jpg',
  sectionDocuments: '/src/assets/images/shipping_documents_desk_1795517879655.jpg',
  sectionValueAdded: '/src/assets/images/automated_warehouse_1795516346249.jpg',
} as const;

export interface ServiceCardItem {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  targetHref: string;
}

export const SERVICE_CARDS: ServiceCardItem[] = [
  {
    id: 'customs-imports',
    number: '01',
    title: 'Customs Clearance Imports',
    description:
      'Dedicated import customs clearance coordination supporting timely port and cargo release.',
    image: MEDIA_ASSETS.cardImports,
    imageAlt: 'Automated crane lifting an international shipping container at port',
    targetHref: '#customs-imports',
  },
  {
    id: 'customs-exports',
    number: '02',
    title: 'Customs Clearance Exports & Re-exports',
    description:
      'Structured export and re-export customs handling aligned with international shipping schedules.',
    image: MEDIA_ASSETS.cardExports,
    imageAlt: 'Container vessel navigating deep ocean shipping lanes at twilight',
    targetHref: '#customs-exports',
  },
  {
    id: 'value-added',
    number: '03',
    title: 'Other Value-added Services',
    description:
      'Supplementary logistics support tailored around client cargo and transit requirements.',
    image: MEDIA_ASSETS.cardValueAdded,
    imageAlt: 'Wide-body cargo freighter cruising above evening clouds',
    targetHref: '#value-added',
  },
  {
    id: 'documents',
    number: '04',
    title: 'Documents Required for Customs Clearance',
    description:
      'Guidance and verification support for commercial and shipping documentation prior to clearance.',
    image: MEDIA_ASSETS.cardDocuments,
    imageAlt: 'Commercial maritime port gateway and container terminal at dusk',
    targetHref: '#documents',
  },
];

export const SALIENT_FEATURES_LIST = [
  {
    id: 'partner-oversight',
    title: 'Direct Partner Accessibility',
    description:
      'Direct communication with managing partners at our Chennai Head Office for shipment coordination and queries.',
  },
  {
    id: 'single-solution',
    title: 'One World | One Solution Approach',
    description:
      'Unified handling across import clearance, export and re-export customs processes, and value-added logistics support.',
  },
  {
    id: 'clarity',
    title: 'Structured Documentation Review',
    description:
      'Focused attention to shipping paperwork and consignment details ahead of port and terminal milestones.',
  },
  {
    id: 'shorten-track-succeed',
    title: 'Shorten, Track, Succeed',
    description:
      'Clear communication from initial documentation through cargo movement and final handoff.',
  },
] as const;

export const CLIENTELE_SLOTS = [
  { slot: '01', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
  { slot: '02', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
  { slot: '03', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
  { slot: '04', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
  { slot: '05', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
  { slot: '06', label: 'Client Logo & Name Placeholder — Verified Details Pending' },
] as const;
