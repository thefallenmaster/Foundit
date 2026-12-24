import bottleImg from '../assets/images/item_bottle_1798097371988.jpg';
import calculatorImg from '../assets/images/item_calculator_1798097372826.jpg';
import earbudsImg from '../assets/images/item_earbuds_1798097372160.jpg';
import notebookImg from '../assets/images/item_notebook_1798097373361.jpg';
import umbrellaImg from '../assets/images/item_umbrella_1798097372855.jpg';
import type { ClaimRecord, LostFoundItem } from '../types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MIN = 60 * 1000;

/** Maps legacy root-relative sample image URLs to Vite-bundled asset URLs. */
export const SAMPLE_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/item_calculator_1798097372826.jpg': calculatorImg,
  '/src/assets/images/item_bottle_1798097371988.jpg': bottleImg,
  '/src/assets/images/item_earbuds_1798097372160.jpg': earbudsImg,
  '/src/assets/images/item_umbrella_1798097372855.jpg': umbrellaImg,
  '/src/assets/images/item_notebook_1798097373361.jpg': notebookImg,
};

export function createSampleItems(): LostFoundItem[] {
  const now = Date.now();

  return [
    {
      id: 'item-id-card',
      type: 'found',
      status: 'open',
      title: 'Student ID Card — CS Department',
      category: 'ID & Cards',
      location: 'Main Block',
      spotDetail: 'Corridor bench outside Room 204',
      occurredAt: new Date(now - 55 * MIN).toISOString(),
      createdAt: now - 45 * MIN,
      description:
        'Blue lanyard with a standard semester ID card inside a clear sleeve. Kept safely with me — answer the quick check below so I can verify and return it between classes.',
      verificationQuestion: 'What are the last 4 digits of the roll number on the card?',
      posterName: 'Meera',
      posterDepartment: 'CSE',
      contactPreference: 'in-app',
      isOwnPost: false,
    },
    {
      id: 'item-calculator',
      type: 'found',
      status: 'open',
      title: 'Casio fx-991EX Scientific Calculator',
      category: 'Electronics',
      location: 'Library',
      spotDetail: '2nd Floor Quiet Reading Room, Desk 14',
      occurredAt: new Date(now - 3 * HOUR).toISOString(),
      createdAt: now - 2 * HOUR,
      description:
        'Matte black ClassWiz calculator left beside a power outlet after the afternoon slot. Screen and keys are intact; slide-on cover is attached.',
      photoDataUrl: calculatorImg,
      verificationQuestion: 'What small sticker or initials are written inside the slide cover?',
      posterName: 'Aarav',
      posterDepartment: 'ECE',
      contactPreference: 'in-app',
      isOwnPost: false,
    },
    {
      id: 'item-bottle',
      type: 'lost',
      status: 'open',
      title: 'Brushed Steel Water Bottle (750ml)',
      category: 'Bottles & Bags',
      location: 'Canteen',
      spotDetail: 'East outdoor concrete seating near tea stall',
      occurredAt: new Date(now - 6 * HOUR).toISOString(),
      createdAt: now - 5 * HOUR,
      description:
        'Unbranded brushed stainless steel insulated bottle with a matte black loop cap. Small dent near the bottom rim and faint scratches on one side.',
      photoDataUrl: bottleImg,
      posterName: 'Rohan',
      posterDepartment: 'Mech',
      contactPreference: 'masked-contact',
      maskedContact: 'r***@campus.edu',
      isOwnPost: false,
    },
    {
      id: 'item-earbuds',
      type: 'found',
      status: 'open',
      title: 'Wireless Earbuds in Matte White Case',
      category: 'Electronics',
      location: 'Auditorium',
      spotDetail: 'Row F, Seat 14 after guest lecture',
      occurredAt: new Date(now - 9 * HOUR).toISOString(),
      createdAt: now - 8 * HOUR,
      description:
        'White charging case with both earbuds inside. Found tucked near the armrest after the morning seminar. I will bring it to the auditorium desk once verified.',
      photoDataUrl: earbudsImg,
      verificationQuestion: 'What Bluetooth device name appears when you pair these earbuds?',
      posterName: 'Priya',
      posterDepartment: 'Biotech',
      contactPreference: 'in-app',
      isOwnPost: false,
    },
    {
      id: 'item-umbrella',
      type: 'found',
      status: 'open',
      title: 'Black Compact Umbrella (Curved Handle)',
      category: 'Accessories',
      location: 'Bus Bay',
      spotDetail: 'Route 3 shelter bench',
      occurredAt: new Date(now - 26 * HOUR).toISOString(),
      createdAt: now - 1 * DAY,
      description:
        'Folded matte black umbrella with a dark wooden curved handle left on the bench after the 5:15 PM bus departed. Fabric is clean and fully working.',
      photoDataUrl: umbrellaImg,
      verificationQuestion: 'What is printed or stitched on the velcro fastener strap?',
      posterName: 'You',
      posterDepartment: 'CSE',
      contactPreference: 'in-app',
      isOwnPost: true,
    },
    {
      id: 'item-labcoat',
      type: 'lost',
      status: 'open',
      title: 'White Cotton Lab Coat (Size M)',
      category: 'Accessories',
      location: 'Main Block',
      spotDetail: 'Organic Chemistry Lab 3, coat rack by the door',
      occurredAt: new Date(now - 30 * HOUR).toISOString(),
      createdAt: now - 28 * HOUR,
      description:
        'Full-sleeve white cotton apron/lab coat, size M. Left pocket has a blue ballpoint pen and a folded graph sheet. Needed for Friday afternoon practicals.',
      posterName: 'Ananya',
      posterDepartment: 'Chem',
      contactPreference: 'masked-contact',
      maskedContact: 'CH24B0**',
      isOwnPost: false,
    },
    {
      id: 'item-bike-key',
      type: 'lost',
      status: 'open',
      title: 'Silver Bike Key on Round Metal Ring',
      category: 'Keys',
      location: 'Parking Lot',
      spotDetail: 'Two-wheeler Bay B, near the shade tree',
      occurredAt: new Date(now - 49 * HOUR).toISOString(),
      createdAt: now - 2 * DAY,
      description:
        'Single matte black-head motorcycle key with a small brushed brass tag attached to a split ring. Likely dropped while unlocking my helmet.',
      posterName: 'You',
      posterDepartment: 'CSE',
      contactPreference: 'in-app',
      isOwnPost: true,
    },
    {
      id: 'item-notebook',
      type: 'found',
      status: 'returned',
      title: 'Navy Spiral Notebook (Linear Algebra)',
      category: 'Books',
      location: 'Library',
      spotDetail: 'Ground floor locker desk area',
      occurredAt: new Date(now - 4 * DAY - 2 * HOUR).toISOString(),
      createdAt: now - 4 * DAY,
      description:
        'Navy blue spiral-bound A4 notebook with a black gel pen clipped to the side. Contains neat eigenvalue and vector space lecture notes.',
      photoDataUrl: notebookImg,
      verificationQuestion: 'Which textbook title is written on the top of page 1?',
      posterName: 'Karthik',
      posterDepartment: 'Math',
      contactPreference: 'in-app',
      isOwnPost: false,
      returnedAt: now - 2 * DAY - 4 * HOUR,
    },
  ];
}

export function createSampleClaims(): ClaimRecord[] {
  const now = Date.now();

  return [
    {
      id: 'claim-incoming-umbrella',
      itemId: 'item-umbrella',
      itemTitle: 'Black Compact Umbrella (Curved Handle)',
      itemType: 'found',
      kind: 'claim',
      senderName: 'Dev (Civil)',
      senderContact: 'd***@campus.edu',
      messageOrAnswer:
        'It has a tiny silver "M" stitched near the velcro tab. Left it waiting for the 5:15 Route 3 bus — can pick up near the Library tomorrow.',
      createdAt: now - 3 * HOUR,
      status: 'pending',
      isOwnSubmission: false,
    },
    {
      id: 'claim-sent-calculator',
      itemId: 'item-calculator',
      itemTitle: 'Casio fx-991EX Scientific Calculator',
      itemType: 'found',
      kind: 'claim',
      senderName: 'You',
      senderContact: 'CS23B0**',
      messageOrAnswer:
        'There is a small faded blue tape strip with "GB" written in fine liner inside the back cover.',
      createdAt: now - 35 * MIN,
      status: 'pending',
      isOwnSubmission: true,
    },
  ];
}
