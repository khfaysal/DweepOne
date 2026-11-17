import stayImage from './assets/contact-directory/stay-illustration.png'
import diningImage from './assets/contact-directory/dining-illustration.png'
import vendorImage from './assets/contact-directory/vendor-illustration.png'
import scubaImage from './assets/contact-directory/scuba-illustration.png'

export const providerDirectory = {
  stay: {
    image: stayImage,
    imageAlt: 'Illustrative island resort accommodation scene',
    note: 'Public directory contacts compiled 17 November 2026. Confirm current operation, room availability and payment details directly.',
    providers: [
      { name: 'Blue Marine Resort', contact: '01713 399001; 01841 399250; 01841 399251', location: 'Near jetty / resort restaurants', status: 'Official source', source: 'Business website; government list also records 01817 060065' },
      { name: 'Coral Haze', contact: '01675 606060', location: 'Saint Martin Island / beachfront villas', status: 'Official source', source: 'Business website' },
      { name: 'Sun & Sand Twin Beach Resort', contact: '01880 088905; 01880 088903', location: 'Golachipa / Marine Park', status: 'Official source', source: 'Island and Dhaka contacts from business website' },
      { name: 'Coral View Resort', contact: '01980 004777; 01980 004778; 01796 446653', location: 'East beach / Navy Forward Base area', status: 'Directory source', source: 'Government and tourism directories' },
      { name: 'Praasad Paradise Resort', contact: '01556 347711; 01995 539248; 01883 626003', location: 'North beach', status: 'Directory source', source: 'Government and tourism directories' },
      { name: 'Prince Heaven Resort', contact: '01601 222456; 01995 539246; 01883 626002', location: 'North beach', status: 'Directory source', source: 'Government and tourism directories' },
      { name: 'Neel Digante Resort', contact: '01730 051005; 01730 051009', location: 'Konapara / southern beach', status: 'Directory source', source: 'Tourism directory' },
      { name: 'The Atlantic Resort', contact: '01700 969212; 01834 267922', location: 'West beach', status: 'Directory source', source: 'Tourism directory' },
      { name: 'Dream Night Resort', contact: '01703 285607; 01671 606964', location: 'West beach', status: 'Directory source', source: 'Tourism directory' },
      { name: 'Sayari / Shayari Eco Resort', contact: '01711 232917; 01610 555500', location: 'Nazrul Para / south beach', status: 'Directory source', source: 'Tourism directory' },
      { name: 'Music Eco Resort', contact: '01304 122788; 01761 775155–159; 01613 339696', location: 'Dokkhin Diyar Matha', status: 'Directory source', source: 'Tourism directory; includes older alternatives' },
      { name: 'Coral Blue Resort', contact: '01713 190013; 01713 190007', location: 'South end / Dakhinmatha', status: 'Older listing', source: 'Older directory—reconfirm before use' },
      { name: 'Shemana Pereye Resort', contact: '01819 018027', location: 'Konapara / west side', status: 'Older listing', source: 'Older directory—reconfirm before use' },
      { name: 'St. Martin’s Resort', contact: '01819 490129', location: 'Northwestern end of main road', status: 'Older listing', source: 'Older directory—reconfirm before use' },
      { name: 'Somudro Bilash Resort', contact: '01911 920666', location: 'Island / beachfront', status: 'Directory source', source: 'Tourism directory' },
      { name: 'Pacific Resort', contact: '01732 434264; 01712 643694; 01720 939090', location: 'Island; some numbers may be Dhaka contacts', status: 'Older listing', source: 'Older directory—reconfirm before use' },
    ],
  },
  eat: {
    image: diningImage,
    secondaryImage: vendorImage,
    imageAlt: 'Illustrative seafood restaurant dining scene',
    note: 'Resort numbers are general property contacts, not guaranteed direct restaurant lines. Confirm prices, seafood weight and non-guest access before ordering.',
    providers: [
      { name: 'Narikel Jinjira Restaurant', contact: 'No publicly verified phone', location: 'Near main pier / jetty', status: 'Listing only', source: 'Tourism directory restaurant listing' },
      { name: 'St. Martin Village Restaurant', contact: 'No publicly verified phone', location: 'Saint Martin Island', status: 'Listing only', source: 'Tourism directory restaurant listing' },
      { name: 'Hasan Restaurant', contact: 'No publicly verified phone', location: 'Saint Martin Island', status: 'Listing only', source: 'Tourism directory restaurant listing' },
      { name: 'Blue Marine Resort Restaurant', contact: '01713 399001', location: 'Blue Marine Resort / jetty area', status: 'Property contact', source: 'Official resort contact; confirm restaurant access' },
      { name: 'Coral Haze Dining', contact: '01675 606060', location: 'Coral Haze villas', status: 'Property contact', source: 'Official resort contact; confirm outside diners' },
      { name: 'Sun & Sand Twin Beach Dining', contact: '01880 088905', location: 'Golachipa', status: 'Property contact', source: 'Official resort contact; confirm outside diners' },
      { name: 'Prince Heaven Restaurant', contact: '01601 222456', location: 'North beach', status: 'Property contact', source: 'Tourism directory; restaurant on property' },
      { name: 'Music Eco Resort Restaurant', contact: '01304 122788', location: 'Dokkhin Diyar Matha', status: 'Property contact', source: 'Tourism directory; restaurant on property' },
      { name: 'West Beach Seafood & BBQ Stalls', contact: 'Ask locally', location: 'West beach', status: 'Seasonal vendors', source: 'Individual vendor contacts not verified' },
      { name: 'Main Market Food Stalls', contact: 'Ask locally', location: 'Main bazaar / pier area', status: 'Local vendors', source: 'Individual vendor contacts not verified' },
    ],
  },
  ride: {
    image: null,
    imageAlt: '',
    note: 'No independently verified island bicycle or scooter-rental phone was found. Agree on fares, safety gear and permitted routes before travel.',
    providers: [
      { name: 'Bicycle rentals near jetty', contact: 'No verified phone', location: 'Jetty / bazaar area', status: 'Arrange locally', source: 'Ask hotel reception or a local stand on arrival' },
      { name: 'Auto-van local transport', contact: 'No verified phone', location: 'Near jetty', status: 'Arrange locally', source: 'Agree on fare before travel' },
      { name: 'bBike', contact: '01618 888901', location: 'Cox’s Bazar-based regional business', status: 'Verify service', source: 'Saint Martin delivery is not confirmed; verify legality and availability directly' },
      { name: 'Beach motorcycles / scooters', contact: 'Not available for booking', location: 'Island beaches', status: 'Prohibited', source: 'Motorized vehicles and sea bikes are prohibited on beaches under reported conservation rules' },
    ],
  },
  water: {
    image: scubaImage,
    imageAlt: 'Illustrative recreational scuba instruction scene',
    note: 'Confirm season, instructor credentials, equipment, medical screening, emergency plan, cancellation policy and permitted dive site before payment.',
    providers: [
      { name: 'Scuba Tech BD', contact: '01318 374003', location: 'East Beach, Coast Guard Road, near tourist police station', status: 'Official source', source: 'Official site lists snorkeling, try-diving and PADI-supervised services', email: 'contact@scubatechbd.com' },
      { name: 'Nishi Salvage & Diving', contact: 'Use official website form', location: 'Services advertised for Saint Martin, Cox’s Bazar and Kaptai', status: 'Official web lead', source: 'Recreational scuba advertised; no public phone verified' },
      { name: 'Oceanic Scuba Dive Center', contact: '02 955 9751', location: 'Older Saint Martin dive-center listing', status: 'Historical contact', source: 'Current operation and certification not verified' },
      { name: 'Dhaka Diving Club / Mujibur Bhai', contact: '01711 671130', location: 'Saint Martin trip reference', status: 'Historical contact', source: 'Number appeared in a 2022 travel-video description; reconfirm' },
    ],
  },
}
