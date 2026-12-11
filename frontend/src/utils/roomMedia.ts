// Curated architectural warm-lit interior photographs (verified Pexels CDN URLs)
export const HERO_ROOM_PHOTO =
  'https://images.pexels.com/photos/15683265/pexels-photo-15683265.jpeg?auto=compress&cs=tinysrgb&w=1200';

export const LOGIN_ARCHITECTURAL_PHOTO =
  'https://images.pexels.com/photos/7045996/pexels-photo-7045996.jpeg?auto=compress&cs=tinysrgb&w=1200';

// Distinct card pool excluding HERO_ROOM_PHOTO so Hero and Room cards never repeat on /katalog
const ROOM_PHOTO_POOL = [
  'https://images.pexels.com/photos/6903157/pexels-photo-6903157.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/7045996/pexels-photo-7045996.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/14465275/pexels-photo-14465275.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/19239905/pexels-photo-19239905.jpeg?auto=compress&cs=tinysrgb&w=900',
];

// Local bespoke architectural detail photographs served from frontend/public/images/rooms/
export const DETAIL_PHOTOS = {
  workspace: '/images/rooms/detail-workspace.jpg',
  bathroom: '/images/rooms/detail-bathroom.jpg',
  balcony: '/images/rooms/detail-balcony.jpg',
  pantry: '/images/rooms/detail-pantry.jpg',
} as const;

export interface RoomGalleryPhoto {
  url: string;
  label: string;
  caption: string;
}

export function getRoomPhoto(
  roomNumber?: string | null,
  type?: string | null,
  index?: number
): string {
  if (typeof index === 'number') {
    return ROOM_PHOTO_POOL[index % ROOM_PHOTO_POOL.length];
  }
  const key = `${roomNumber || ''}-${type || ''}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return ROOM_PHOTO_POOL[hash % ROOM_PHOTO_POOL.length];
}

export function inferRoomFloor(roomNumber?: string | null): string {
  if (!roomNumber) return 'Unit Hunian';
  const match = roomNumber.match(/\d/);
  if (match && match[0] >= '1' && match[0] <= '9') {
    return `Lantai ${match[0]}`;
  }
  return 'Unit Hunian';
}

export function getRoomGallery(
  room: {
    roomNumber?: string | null;
    type?: string | null;
    photoUrl?: string | null;
    gallery?: { url: string; label: string; caption?: string }[] | null;
    facilities?: string | null;
  },
  cardIndex?: number
): RoomGalleryPhoto[] {
  const mainPhoto =
    room.photoUrl && room.photoUrl.trim().length > 0
      ? room.photoUrl
      : getRoomPhoto(room.roomNumber, room.type, cardIndex);

  const primaryEntry: RoomGalleryPhoto = {
    url: mainPhoto,
    label: 'Area Tidur Utama',
    caption: `Tampilan utama interior Kamar ${room.roomNumber || ''} (${room.type || 'Unit Hunian'}).`,
  };

  // If Admin uploaded custom detail gallery photos, display those real uploaded angles
  if (room.gallery && room.gallery.length > 0) {
    const customAngles: RoomGalleryPhoto[] = room.gallery.map((g) => ({
      url: g.url,
      label: g.label || 'Detail Kamar',
      caption: g.caption || `${g.label || 'Detail sudut kamar'} — Kamar ${room.roomNumber || ''}.`,
    }));
    return [primaryEntry, ...customAngles];
  }

  const normalizedType = (room.type || '').toLowerCase();
  const normalizedFac = (room.facilities || '').toLowerCase();

  const hasBalcony =
    normalizedType.includes('vip') || normalizedFac.includes('balkon');
  const hasEnsuite =
    normalizedType.includes('deluxe') ||
    normalizedType.includes('vip') ||
    normalizedFac.includes('kamar mandi dalam') ||
    normalizedFac.includes('water heater');

  const photos: RoomGalleryPhoto[] = [
    primaryEntry,
    {
      url: DETAIL_PHOTOS.workspace,
      label: 'Meja Belajar, Lemari & AC',
      caption: 'Sudut kerja minimalis lengkap dengan meja belajar, lemari pakaian, dan unit AC.',
    },
  ];

  if (hasBalcony) {
    photos.push(
      {
        url: DETAIL_PHOTOS.balcony,
        label: 'Balkon Pribadi & Sudut Santai',
        caption: 'Pintu kaca geser menuju balkon pribadi dengan pencahayaan pagi dan sirkulasi udara lega.',
      },
      {
        url: DETAIL_PHOTOS.bathroom,
        label: 'Kamar Mandi Dalam & Water Heater',
        caption: 'Kamar mandi dalam bersih dengan shower modern, wastafel, cermin, dan pemanas air.',
      }
    );
  } else if (hasEnsuite) {
    photos.push(
      {
        url: DETAIL_PHOTOS.bathroom,
        label: 'Kamar Mandi Dalam & Water Heater',
        caption: 'Kamar mandi dalam pribadi dengan shower, pemanas air, dan ventilasi bersih.',
      },
      {
        url: DETAIL_PHOTOS.pantry,
        label: 'Akses Pantry & Dapur Bersama',
        caption: 'Area dapur bersama yang bersih dan terawat, lengkap dengan kompor dan dispenser air.',
      }
    );
  } else {
    photos.push(
      {
        url: DETAIL_PHOTOS.pantry,
        label: 'Dapur & Pantry Bersama',
        caption: 'Akses dekat menuju area pantry bersama yang rapi untuk kebutuhan memasak harian.',
      },
      {
        url: DETAIL_PHOTOS.bathroom,
        label: 'Fasilitas Kamar Mandi Bersih',
        caption: 'Area kamar mandi modern yang rutin dibersihkan oleh pengelola kos.',
      }
    );
  }

  return photos;
}

export function formatIDR(val: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
}
