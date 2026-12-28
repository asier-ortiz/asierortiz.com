import type { ImageMetadata } from 'astro';
// The gallery's sources are lossless PNG on purpose: sharp shrinks a WebP source while decoding it
// (libwebp's own scaler, not Lanczos), which served these screenshots up to 15% softer. Visitors
// still get the WebP that Astro generates; only the copy in the repo is PNG.
import ArabaMarket from '@images/projects/araba-market.png';
import AlconFoldable from '@images/projects/alcon-foldable.png';
import AlconPhones from '@images/projects/alcon-phones.png';
import AlconTablet from '@images/projects/alcon-tablet.png';
import BideanData from '@images/projects/bidean-data.png';
import BideanHome from '@images/projects/bidean-home.png';
import BideanLandscape from '@images/projects/bidean-landscape.png';
import BideanRoad from '@images/projects/bidean-road.png';
import Nieves from '@images/projects/nieves.png';
import NievesMap from '@images/projects/nieves-map.png';
import VGarbi from '@images/projects/vgarbi.png';

export interface GalleryFrame {
  /** Shown in a 4:3 box that the image covers: export at 4:3, or keep background on the long sides. */
  src: ImageMetadata;
  /** What the screenshot shows; the project name is already the heading next to it. */
  alt: string;
}

export interface ProjectItem {
  /** Gallery frames; the first one is shown on load and a single frame means no carousel. */
  images: GalleryFrame[];
  title: string;
  description: string;
  /** A same-site path such as /blog/<slug>/, or an absolute URL, which opens in a new tab. */
  href?: string;
  /** The public repository, where there is one: a second button beside the main one. */
  repo?: string;
  languages: Language[];
  buttonText: string;
  buttonIcon?: string;
}

export interface Language {
  language: string;
  color: string;
}

export const projectData: ProjectItem[] = [
  {
    images: [
      {
        src: BideanHome,
        alt: 'Bidean on a laptop and a phone: the live map of the Basque Country in dark mode with incidents and roadworks, and the home page with the main roads and the roads the visitor follows.',
      },
      {
        src: BideanRoad,
        alt: "The A-8's page on three phones: its incidents along a strip of kilometer points, the road's course through Bilbao on a map with its history, and its traffic cameras.",
      },
      {
        src: BideanLandscape,
        alt: "The Near you page on an open foldable phone held sideways: the incidents within 10 km and how far away each one is, beside a map of Bilbao with a 10 km circle around the visitor's location.",
      },
      {
        src: BideanData,
        alt: 'The data page on a desktop display: incidents day by day over the last year, a hexagon map of where they happen, and the roads with the most incidents.',
      },
    ],
    title: 'Bidean',
    description: `A mobile-first web app that shows how the roads of the Basque Country are right now, built on official open data.
    Features a live map and a page per road, town and province, incidents placed by kilometer point and updated in real time,
    traffic cameras, mountain passes and weather warnings, years of incident history, and optional push alerts for the roads you follow,
    with no accounts, in Spanish, Basque and English.
    `,
    href: 'https://bidean.eus/',
    repo: 'https://github.com/asier-ortiz/bidean',
    languages: [
      { language: 'Java', color: '#F89820' },
      { language: 'Spring Boot', color: '#6DB33F' },
      { language: 'Spring Modulith', color: '#6DB33F' },
      { language: 'Spring Batch', color: '#6DB33F' },
      { language: 'Angular', color: '#DD0031' },
      { language: 'TypeScript', color: '#3178C6' },
      { language: 'PostgreSQL', color: '#336791' },
      { language: 'PostGIS', color: '#65974A' },
      { language: 'MapLibre', color: '#396CB2' },
      { language: 'ECharts', color: '#AA344D' },
      { language: 'Docker', color: '#2496ED' },
      { language: 'Grafana', color: '#F46800' },
    ],
    buttonText: 'Visit Website',
    buttonIcon: 'tdesign:internet',
  },
  {
    images: [
      {
        src: AlconFoldable,
        alt: 'ALCON on a foldable: live patrol tracking on the N-622 with speed and distance, and a finished surveillance with its route and the roads covered.',
      },
      {
        src: AlconPhones,
        alt: 'ALCON on three phones: the home screen with surveillances, incidents and emergencies, the list of past patrols, and the settings menu.',
      },
      {
        src: AlconTablet,
        alt: 'ALCON on a tablet: patrol tracking on the A-1 with speed, distance, kilometre point, and pause and stop controls.',
      },
    ],
    title: 'ALCON',
    description: `An offline-first Android app for road surveillance teams at the Provincial Council of Álava.
    Features real-time GPS tracking with automatic road and kilometer-point detection, incident and emergency reporting with photos,
    voice commands for hands-free operation, biometric authentication, and automatic sync when connectivity is restored.
    `,
    href: '/blog/building-offline-first-android-field-ops/',
    languages: [
      { language: 'Kotlin', color: '#A97BFF' },
      { language: 'Jetpack Compose', color: '#4285F4' },
      { language: 'Material 3', color: '#757575' },
      { language: 'Room', color: '#003B57' },
      { language: 'Node.js', color: '#339933' },
      { language: 'PostgreSQL', color: '#336791' },
      { language: 'GeoPackage', color: '#2E7D32' },
      { language: 'MapLibre', color: '#396CB2' },
      { language: 'Firebase', color: '#DD2C00' },
      { language: 'VOSK', color: '#FF6F00' },
    ],
    buttonText: 'Read Blog Post',
  },
  {
    images: [
      {
        src: Nieves,
        alt: 'The winter road operations platform on a desktop, a tablet and a phone: the shift schedule, weather station readings and road status.',
      },
      {
        src: NievesMap,
        alt: 'The map viewer on a desktop: Álava labelled with mountain pass status, weather station readings and silo stock, next to the layer list and a silo stock table.',
      },
    ],
    title: 'Nieves',
    description: `A web platform for coordinating critical winter road operations at the Provincial Council of Álava.
    Modernizes a 15-year-old legacy desktop system with an interactive map viewer, real-time GPS vehicle tracking, IoT weather sensor integration,
    a complex shift coordination calendar, automated weather alerts via WebSockets, document generation,
    multi-factor authentication with role-based access, and a responsive UI.
    `,
    href: '/blog/schema-only-existed-in-production/',
    languages: [
      { language: 'Angular', color: '#DD0031' },
      { language: 'TypeScript', color: '#3178C6' },
      { language: 'Node.js', color: '#339933' },
      { language: 'Express', color: '#259dff' },
      { language: 'PostgreSQL', color: '#336791' },
      { language: 'PostGIS', color: '#65974A' },
      { language: 'Socket.io', color: '#25C2A0' },
      { language: 'OpenLayers', color: '#1F6B75' },
      { language: 'GeoServer', color: '#0092C8' },
      { language: 'Docker', color: '#2496ED' },
      { language: 'JWT', color: '#FB015B' },
    ],
    buttonText: 'Read Blog Post',
  },
  {
    images: [
      {
        src: VGarbi,
        alt: 'The WhatsApp bot on two phones: a chat asking for the location of a problem, and the report form with type, details and a photo.',
      },
    ],
    title: 'VGarbi',
    description: `A WhatsApp bot for reporting street-cleaning and waste-collection problems in Vitoria-Gasteiz.
    Features a bilingual Spanish and Basque conversation, a native WhatsApp form with the full incident taxonomy and a photo,
    address geocoding with service-area validation, tracking references for every report,
    and automatic forwarding to the cleaning contractor's incident platform.
    `,
    href: '/blog/whatsapp-as-the-front-end/',
    languages: [
      { language: 'Python', color: '#3776AB' },
      { language: 'FastAPI', color: '#009688' },
      { language: 'PostgreSQL', color: '#336791' },
      { language: 'PostGIS', color: '#65974A' },
      { language: 'WhatsApp Cloud API', color: '#25D366' },
      { language: 'WhatsApp Flows', color: '#128C7E' },
      { language: 'Docker', color: '#2496ED' },
    ],
    buttonText: 'Read Blog Post',
  },
  {
    images: [
      {
        src: ArabaMarket,
        alt: "Araba Market on three phones: a map of nearby shops, a producer's profile, and the list of local businesses.",
      },
    ],
    title: 'Araba Market',
    description: `A platform for discovering local shops, producers, and services across the province of Álava,
    built as a hybrid mobile app and a public website on a shared backend.
    Features an interactive map, a business directory organized by districts, and a promotional voucher system to boost local commerce.
    `,
    // The site stopped answering in October 2026, so the card links the Wayback Machine's last
    // capture of it.
    href: 'https://web.archive.org/web/20260816170112/https://www.arabamarket.eus/',
    languages: [
      { language: 'Ionic', color: '#3880FF' },
      { language: 'Vue', color: '#41B883' },
      { language: 'Vuex', color: '#35495E' },
      { language: 'Symfony', color: '#333333' },
      { language: 'API Platform', color: '#38A9B4' },
      { language: 'MySQL', color: '#4479A1' },
      { language: 'Leaflet', color: '#76B041' },
    ],
    buttonText: 'View Archived Site',
    buttonIcon: 'tdesign:internet',
  },
];

export default projectData;
