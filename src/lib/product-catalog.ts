export type ProductCatalogItem = {
  id: string;
  user_id: string;
  name: string;
  variants: string[];
  created_at: string;
  updated_at: string;
};

export const DEFAULT_PRODUCTS = [
  { name: 'PVC Door', variants: ['Normal', 'Pictured'] },
  { name: 'uPVC', variants: ['Normal', 'Heavy', 'Super Heavy'] },
  { name: 'uPVC Windows', variants: [] },
  { name: 'uPVC Doors', variants: [] },
  { name: 'Aluminium Windows', variants: [] },
  { name: 'Cupboards', variants: [] },
  { name: 'Wardrobes', variants: [] },
  { name: 'False Ceiling', variants: ['WPC', 'Thermacol'] },
  { name: 'Wall Panels', variants: [] },
  { name: 'Bedroom Door', variants: [] },
  { name: 'Wall Panel Sheets', variants: [] },
  { name: 'PVC Lock Set', variants: [] },
  { name: 'Wooden Door Lock Set', variants: [] },
  { name: 'Charcoal Panel', variants: [] },
  { name: 'UV Marble Stickers', variants: [] },
  { name: 'Glazzy Putty', variants: [] },
  { name: 'Mosquito Net', variants: [] },
  { name: 'Silicon', variants: [] },
  { name: 'Door Paste', variants: [] },
  { name: 'Reeper Stick', variants: [] },
  { name: 'Fluter Panel', variants: [] },
  { name: 'Aluminium Partition', variants: [] },
  { name: 'Installation', variants: [] },
  { name: 'Other', variants: [] },
] as const;
