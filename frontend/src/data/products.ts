import type { Product } from '../types/product'

/*
  THE SHOP
  To add a piece: copy one block below, give it a new unique id, change the values.
  To remove a piece: delete its block.
  Pictures: put files in public/products/ and add
    images: ['/products/dawn-tee-1.jpg', '/products/dawn-tee-2.jpg']
  (the first is the card cover). Without images the view shows sample sun frames.
*/

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const

export const products: readonly Product[] = [
  {
    id: 'dawn-tee',
    name: 'Dawn Tee',
    price: 25000,
    hour: '05:40',
    type: 'tee',
    sunk: 85,
    description: '300gsm heavy cotton. Boxy fit.',
    sizes: SIZES,
    colors: [
      { name: 'First Light', hex: '#F4F4F2' },
      { name: 'Morning Mist', hex: '#D3D6DB' },
      { name: 'Nautical Dawn', hex: '#2B3E50' },
    ],
  },
  {
    id: 'blue-hour-hoodie',
    name: 'Blue Hour Hoodie',
    price: 55000,
    hour: '06:30',
    type: 'hoodie',
    sunk: 62,
    description: 'Heavy loopback cotton. Relaxed fit.',
    sizes: SIZES,
    colors: [
      { name: 'Blue hour', hex: '#8DA2BC' },
      { name: 'Nuit', hex: '#1B2A41' },
    ],
  },
  {
    id: 'horizon-cap',
    name: 'Horizon Cap',
    price: 18000,
    hour: '08:15',
    type: 'cap',
    sunk: 40,
    description: 'Six panels, adjustable strap.',
    sizes: [],
    colors: [
      { name: 'Saffron Ray', hex: '#E1AF74' },
      { name: 'Nuit', hex: '#1B2A41' },
      { name: 'Stone', hex: '#D6D0C4' },
    ],
  },
  {
    id: 'kigali-tote',
    name: 'Kigali Tote',
    price: 15000,
    hour: '12:00',
    type: 'tote',
    sunk: 0,
    description: 'Heavy canvas with an inside pocket.',
    sizes: [],
    colors: [
      { name: 'Aube', hex: '#F5F1EA' },
      { name: 'Stone', hex: '#D6D0C4' },
    ],
  },
  {
    id: 'twilight-print',
    name: 'Twilight Print',
    price: 30000,
    hour: '17:50',
    type: 'print, a3',
    sunk: 22,
    description: 'A3 print on heavy uncoated paper.',
    sizes: [],
    colors: [],
  },
  {
    id: 'last-light-tee',
    name: 'Last Light Tee',
    price: 25000,
    hour: '18:20',
    type: 'tee',
    sunk: 130,
    soldOut: true,
    description: '300gsm heavy cotton. Boxy fit.',
    sizes: SIZES,
    colors: [
      { name: 'Absolute Dusk', hex: '#12131C' },
      { name: 'Vesper Violet', hex: '#4A3B4E' },
    ],
  },
]
