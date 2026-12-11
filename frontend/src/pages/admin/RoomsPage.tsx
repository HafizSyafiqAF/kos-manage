import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  LayoutGrid,
  List,
  User,
  Upload,
  Images,
  Eye,
  X,
  MapPin,
  Maximize2,
} from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { EmptyState } from '../../components/EmptyState';
import { Pagination } from '../../components/Pagination';
import { RoomDetailModal } from '../../components/RoomDetailModal';
import { useToast } from '../../context/ToastContext';
import {
  formatIDR,
  getRoomGallery,
  getRoomPhoto,
  inferRoomFloor,
} from '../../utils/roomMedia';
import { Room, RoomGalleryItem } from '../../types';

interface PendingGalleryFile {
  id: string;
  file: File;
  previewUrl: string;
  label: string;
}

const FACILITY_PRESETS = [
  'Kasur Springbed',
  'AC',
  'Kamar Mandi Dalam',
  'Water Heater',
  'Lemari 2 Pintu',
  'Meja Belajar',
  'WiFi',
  'Balkon Pribadi',
  'Kulkas Mini',
  'Smart TV',
];

const DEFAULT_GALLERY_LABELS = [
  'Meja Belajar & Lemari',
  'Kamar Mandi Dalam',
  'Balkon / Jendela',
  'Sudut Penyimpanan',
  'Area Fasilitas Tambahan',
];

export const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'room_asc' | 'price_asc' | 'price_desc'>('room_asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deleteConfirmRoom, setDeleteConfirmRoom] = useState<Room | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{ room: Room; index: number } | null>(null);

  // Form State
  const [roomNumber, setRoomNumber] = useState('');
  const [type, setType] = useState('Standard Single');
  const [floor, setFloor] = useState('Lantai 1');
  const [size, setSize] = useState('3 × 4 m');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState<'TERSEDIA' | 'TERISI' | 'DALAM_PERBAIKAN'>('TERSEDIA');
  const [facilities, setFacilities] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  // Photo Upload State
  const [existingMainPhoto, setExistingMainPhoto] = useState<string | null>(null);
  const [removeMainPhoto, setRemoveMainPhoto] = useState(false);
  const [newMainPhotoFile, setNewMainPhotoFile] = useState<File | null>(null);
  const [newMainPhotoPreview, setNewMainPhotoPreview] = useState<string | null>(null);
  const [existingGallery, setExistingGallery] = useState<RoomGalleryItem[]>([]);
  const [pendingGalleryFiles, setPendingGalleryFiles] = useState<PendingGalleryFile[]>([]);

  const [formSubmitting, setFormSubmitting] = useState(false);

  const mainPhotoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const { success, error } = useToast();

  const revokePhotoPreviews = () => {
    if (newMainPhotoPreview) {
      URL.revokeObjectURL(newMainPhotoPreview);
    }
    for (const item of pendingGalleryFiles) {
      URL.revokeObjectURL(item.previewUrl);
    }
  };

  useEffect(() => {
    return () => {
      revokePhotoPreviews();
    };
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await api.getRooms({
        search,
        status: statusFilter,
        type: typeFilter,
        sortBy,
        page,
        limit: 12,
      });
      setRooms(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err: any) {
      error(err.message || 'Gagal memuat data kamar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, [search, statusFilter, typeFilter, sortBy, page]);

  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const summary = useMemo(() => {
    const terisi = rooms.filter((r) => r.status === 'TERISI').length;
    const tersedia = rooms.filter((r) => r.status === 'TERSEDIA').length;
    const perbaikan = rooms.filter((r) => r.status === 'DALAM_PERBAIKAN').length;
    return { total: rooms.length, terisi, tersedia, perbaikan };
  }, [rooms]);

  const closeFormModal = () => {
    revokePhotoPreviews();
    setNewMainPhotoFile(null);
    setNewMainPhotoPreview(null);
    setPendingGalleryFiles([]);
    setIsModalOpen(false);
  };

  const openCreateModal = () => {
    revokePhotoPreviews();
    setEditingRoom(null);
    setRoomNumber('');
    setType('Standard Single');
    setFloor('Lantai 1');
    setSize('3 × 4 m');
    setPrice('1200000');
    setStatus('TERSEDIA');
    setFacilities('Kasur Springbed, AC, Lemari 2 Pintu, Meja Belajar, WiFi');
    setDescription('');
    setNotes('');
    setExistingMainPhoto(null);
    setRemoveMainPhoto(false);
    setNewMainPhotoFile(null);
    setNewMainPhotoPreview(null);
    setExistingGallery([]);
    setPendingGalleryFiles([]);
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    revokePhotoPreviews();
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setType(room.type);
    setFloor(room.floor || inferRoomFloor(room.roomNumber));
    setSize(room.size || '');
    setPrice(String(room.price));
    setStatus(room.status);
    setFacilities(room.facilities);
    setDescription(room.description || '');
    setNotes(room.notes || '');
    setExistingMainPhoto(room.photoUrl || null);
    setRemoveMainPhoto(false);
    setNewMainPhotoFile(null);
    setNewMainPhotoPreview(null);
    setExistingGallery(room.gallery || []);
    setPendingGalleryFiles([]);
    setIsModalOpen(true);
  };

  const handleToggleFacilityPreset = (facilityName: string) => {
    const list = facilities
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
    const exists = list.some((f) => f.toLowerCase() === facilityName.toLowerCase());
    if (exists) {
      setFacilities(
        list.filter((f) => f.toLowerCase() !== facilityName.toLowerCase()).join(', ')
      );
    } else {
      setFacilities([...list, facilityName].join(', '));
    }
  };

  const handleMainPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      error('Ukuran foto utama maksimal 5 MB.');
      e.target.value = '';
      return;
    }
    if (newMainPhotoPreview) URL.revokeObjectURL(newMainPhotoPreview);
    setNewMainPhotoFile(file);
    setNewMainPhotoPreview(URL.createObjectURL(file));
    setRemoveMainPhoto(false);
    e.target.value = '';
  };

  const handleRemoveMainPhoto = () => {
    if (newMainPhotoPreview) {
      URL.revokeObjectURL(newMainPhotoPreview);
      setNewMainPhotoPreview(null);
      setNewMainPhotoFile(null);
    } else if (existingMainPhoto) {
      setExistingMainPhoto(null);
      setRemoveMainPhoto(true);
    }
  };

  const handleGalleryPhotosSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - (existingGallery.length + pendingGalleryFiles.length);
    if (remainingSlots <= 0) {
      error('Maksimal 5 foto detail sudut kamar per unit.');
      e.target.value = '';
      return;
    }

    const validFiles = files.slice(0, remainingSlots).filter((f) => {
      if (f.size > 5 * 1024 * 1024) {
        error(`File "${f.name}" melebihi batas 5 MB dan dilewati.`);
        return false;
      }
      return true;
    });

    const startIdx = existingGallery.length + pendingGalleryFiles.length;
    const added: PendingGalleryFile[] = validFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      label:
        DEFAULT_GALLERY_LABELS[(startIdx + idx) % DEFAULT_GALLERY_LABELS.length] ||
        `Detail Kamar ${startIdx + idx + 1}`,
    }));

    setPendingGalleryFiles((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const handleRemoveExistingGalleryItem = (index: number) => {
    setExistingGallery((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateExistingGalleryLabel = (index: number, label: string) => {
    setExistingGallery((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, label } : item))
    );
  };

  const handleRemovePendingGalleryItem = (id: string) => {
    setPendingGalleryFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleUpdatePendingGalleryLabel = (id: string, label: string) => {
    setPendingGalleryFiles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('roomNumber', roomNumber.trim());
      formData.append('type', type);
      formData.append('floor', floor.trim());
      formData.append('size', size.trim());
      formData.append('price', String(parseFloat(price)));
      formData.append('status', status);
      formData.append('facilities', facilities.trim());
      formData.append('description', description.trim());
      formData.append('notes', notes.trim());

      if (newMainPhotoFile) {
        formData.append('mainPhoto', newMainPhotoFile);
      } else if (removeMainPhoto) {
        formData.append('removeMainPhoto', 'true');
      }

      formData.append('existingGallery', JSON.stringify(existingGallery));

      if (pendingGalleryFiles.length > 0) {
        formData.append(
          'newGalleryLabels',
          JSON.stringify(pendingGalleryFiles.map((item) => item.label.trim() || 'Detail Kamar'))
        );
        for (const item of pendingGalleryFiles) {
          formData.append('galleryPhotos', item.file);
        }
      }

      if (editingRoom) {
        await api.updateRoom(editingRoom.id, formData);
        success(`Kamar ${roomNumber} beserta detail & fotonya berhasil diperbarui.`);
      } else {
        await api.createRoom(formData);
        success(`Kamar baru ${roomNumber} berhasil ditambahkan ke katalog.`);
      }

      closeFormModal();
      loadRooms();
    } catch (err: any) {
      error(err.message || 'Gagal menyimpan data kamar.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!deleteConfirmRoom) return;
    try {
      await api.deleteRoom(deleteConfirmRoom.id);
      success(`Kamar ${deleteConfirmRoom.roomNumber} berhasil dihapus.`);
      setDeleteConfirmRoom(null);
      loadRooms();
    } catch (err: any) {
      error(err.message || 'Gagal menghapus kamar.');
    }
  };

  const activeMainPhotoPreview = newMainPhotoPreview || existingMainPhoto;
  const totalDetailPhotos = existingGallery.length + pendingGalleryFiles.length;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-[22px] font-bold text-ink tracking-tight">
            Manajemen kamar kos
          </h2>
          <p className="text-xs sm:text-[13px] text-ink-muted mt-1">
            Kelola unit kamar, foto katalog &amp; galeri detail, spesifikasi luas/lantai, fasilitas,
            dan tarif sewa.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Grid / Table Toggle */}
          <div className="inline-flex items-center p-1 rounded-[10px] bg-ivory border border-hairline">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-[7px] transition-colors ${
                viewMode === 'grid'
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:text-ink'
              }`}
              title="Tampilan Grid"
              aria-label="Tampilan Grid"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-[7px] transition-colors ${
                viewMode === 'table'
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:text-ink'
              }`}
              title="Tampilan Tabel"
              aria-label="Tampilan Tabel"
            >
              <List className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          <button type="button" onClick={openCreateModal} className="btn-primary text-xs px-4 py-2.5">
            <Plus className="w-4 h-4" strokeWidth={1.8} />
            Tambah Kamar
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="surface-card p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kode kamar, lantai, atau fasilitas..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="ALL">Semua Status</option>
          <option value="TERSEDIA">Tersedia</option>
          <option value="TERISI">Terisi</option>
          <option value="DALAM_PERBAIKAN">Dalam Perbaikan</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="ALL">Semua Tipe</option>
          <option value="Standard Single">Standard Single</option>
          <option value="Deluxe Ensuite">Deluxe Ensuite</option>
          <option value="VIP Executive">VIP Executive</option>
        </select>

        <select
          value={sortBy}
          onChange={(e: any) => setSortBy(e.target.value)}
          className="input-field w-auto py-2 text-xs"
        >
          <option value="room_asc">Nomor Kamar (A–Z)</option>
          <option value="price_asc">Harga Terendah</option>
          <option value="price_desc">Harga Tertinggi</option>
        </select>

        {!loading && (
          <span className="hidden xl:inline-block ml-auto font-mono text-[11px] text-ink-muted tabular-num pr-1">
            {summary.total} Unit &middot; {summary.terisi} Terisi &middot; {summary.tersedia}{' '}
            Tersedia &middot; {summary.perbaikan} Perbaikan
          </span>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-64 rounded-2xl border border-hairline skeleton-warm" />
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="Tidak ada kamar ditemukan"
          description="Coba ubah kata kunci pencarian atau filter status untuk melihat unit lainnya."
          actionLabel="Tambah Kamar Baru"
          onAction={openCreateModal}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room, idx) => {
            const activeTenant = room.tenants && room.tenants[0];
            const galleryCount = getRoomGallery(room, idx).length;
            const coverSrc = room.photoUrl || getRoomPhoto(room.roomNumber, room.type, idx);
            const floorText = room.floor || inferRoomFloor(room.roomNumber);

            return (
              <div
                key={room.id}
                className="surface-card surface-card-hover overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Room Cover Preview */}
                  <div
                    onClick={() => setPreviewTarget({ room, index: idx })}
                    className="relative aspect-[16/10] w-full bg-linen border-b border-hairline overflow-hidden cursor-pointer group"
                  >
                    <img
                      src={coverSrc}
                      alt={`Kamar ${room.roomNumber}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-spring group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-canvas/90 backdrop-blur-sm border border-hairline font-mono text-[10px] font-semibold text-ink">
                      <Images className="w-3 h-3 text-accent" strokeWidth={1.7} />
                      {galleryCount} Foto
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-lg font-bold text-ink tracking-tight">
                          {room.roomNumber}
                        </span>
                        <p className="text-xs text-ink-muted mt-0.5">{room.type}</p>
                        <p className="text-[11px] text-ink-faint font-mono mt-0.5">
                          {floorText}
                          {room.size ? ` · ${room.size}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={room.status} />
                    </div>

                    <div className="pt-2.5 border-t border-sand">
                      <span className="text-[11px] text-ink-muted block">Tarif sewa / bulan</span>
                      <p className="font-mono tabular-num text-base font-bold text-ink mt-0.5">
                        {formatIDR(room.price)}
                      </p>
                    </div>

                    {activeTenant ? (
                      <div className="px-2.5 py-2 rounded-[8px] bg-linen border border-hairline text-xs text-ink-secondary flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.6} />
                        <span className="truncate font-medium">{activeTenant.name}</span>
                      </div>
                    ) : (
                      <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                        {room.facilities}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-sand flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTarget({ room, index: idx })}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-linen transition-colors"
                    title="Pratinjau Detail Katalog"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Pratinjau
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(room)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-linen transition-colors"
                      title="Edit Kamar & Foto"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmRoom(room)}
                      disabled={room.status === 'TERISI'}
                      className={`p-1.5 rounded-lg transition-colors ${
                        room.status === 'TERISI'
                          ? 'text-hairline-strong cursor-not-allowed'
                          : 'text-ink-muted hover:text-crimson hover:bg-crimson-soft'
                      }`}
                      title={
                        room.status === 'TERISI'
                          ? 'Kamar terisi tidak dapat dihapus'
                          : 'Hapus Kamar'
                      }
                      aria-label="Hapus Kamar"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-linen text-ink-muted border-b border-hairline">
                <tr>
                  <th className="py-3 px-5 font-semibold">Nomor &amp; Spesifikasi</th>
                  <th className="py-3 px-4 font-semibold">Tipe Kamar</th>
                  <th className="py-3 px-4 font-semibold">Tarif / Bulan</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Penghuni Saat Ini</th>
                  <th className="py-3 px-5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {rooms.map((room, idx) => {
                  const activeTenant = room.tenants && room.tenants[0];
                  return (
                    <tr key={room.id} className="hover:bg-hoverbg transition-colors">
                      <td className="py-3.5 px-5">
                        <span className="font-mono font-bold text-ink block">
                          {room.roomNumber}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted">
                          {room.floor || inferRoomFloor(room.roomNumber)}
                          {room.size ? ` · ${room.size}` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-ink-secondary font-medium">{room.type}</td>
                      <td className="py-3.5 px-4 font-mono tabular-num font-semibold text-ink">
                        {formatIDR(room.price)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={room.status} />
                      </td>
                      <td className="py-3.5 px-4 text-ink-secondary">
                        {activeTenant ? activeTenant.name : <span className="text-ink-faint">—</span>}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPreviewTarget({ room, index: idx })}
                            className="text-xs font-medium text-ink-secondary hover:text-ink hover:underline underline-offset-4"
                          >
                            Pratinjau
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(room)}
                            className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline underline-offset-4"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmRoom(room)}
                            disabled={room.status === 'TERISI'}
                            className={`p-1 rounded transition-colors ${
                              room.status === 'TERISI'
                                ? 'text-hairline-strong cursor-not-allowed'
                                : 'text-ink-muted hover:text-crimson'
                            }`}
                            title="Hapus Kamar"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemLabel="kamar"
            onPageChange={setPage}
          />
        </div>
      )}

      {!loading && rooms.length > 0 && viewMode === 'grid' && totalPages > 1 && (
        <div className="surface-card overflow-hidden">
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemLabel="kamar"
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Add / Edit Room Modal (Structured Specs + Main Photo + Multi-Photo Detail Gallery) */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeFormModal}
        title={editingRoom ? `Edit kamar ${editingRoom.roomNumber}` : 'Tambah kamar baru'}
        description="Lengkapi spesifikasi kamar, fasilitas, foto utama, dan foto detail sudut kamar untuk ditampilkan di katalog."
        maxWidth="2xl"
      >
        <form onSubmit={handleSaveRoom} className="space-y-5">
          {/* Section 1: Unit Identity & Physical Specs */}
          <div className="space-y-3.5">
            <span className="eyebrow-mono text-ink-muted block">SPESIFIKASI UNIT</span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="field-label">Nomor / kode kamar *</label>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="Contoh: A104"
                  className="input-field font-mono"
                  required
                />
              </div>

              <div>
                <label className="field-label">Tipe kamar *</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="input-field"
                >
                  <option value="Standard Single">Standard Single</option>
                  <option value="Deluxe Ensuite">Deluxe Ensuite</option>
                  <option value="VIP Executive">VIP Executive</option>
                </select>
              </div>

              <div>
                <label className="field-label">Harga sewa / bulan (Rp) *</label>
                <input
                  type="number"
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1200000"
                  className="input-field font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="field-label inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-ink-muted" strokeWidth={1.7} />
                  Lokasi lantai
                </label>
                <input
                  type="text"
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  placeholder="Contoh: Lantai 1"
                  className="input-field"
                />
              </div>

              <div>
                <label className="field-label inline-flex items-center gap-1">
                  <Maximize2 className="w-3 h-3 text-ink-muted" strokeWidth={1.7} />
                  Ukuran / luas kamar
                </label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="Contoh: 3 × 4 m"
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="field-label">Status kamar</label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="TERSEDIA">Tersedia</option>
                  <option value="DALAM_PERBAIKAN">Dalam Perbaikan</option>
                  {editingRoom?.status === 'TERISI' && <option value="TERISI">Terisi</option>}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Facilities & Detailed Description */}
          <div className="space-y-3.5 pt-4 border-t border-sand">
            <span className="eyebrow-mono text-ink-muted block">FASILITAS &amp; DESKRIPSI DETAIL</span>

            <div>
              <label className="field-label">Fasilitas kamar (pisahkan dengan koma) *</label>
              <input
                type="text"
                value={facilities}
                onChange={(e) => setFacilities(e.target.value)}
                placeholder="Kasur Springbed, AC, Meja Belajar, Lemari, WiFi..."
                className="input-field"
                required
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {FACILITY_PRESETS.map((preset) => {
                  const selected = facilities
                    .split(',')
                    .map((f) => f.trim().toLowerCase())
                    .includes(preset.toLowerCase());
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleToggleFacilityPreset(preset)}
                      className={`px-2 py-1 rounded-[6px] text-[11px] font-medium border transition-colors ${
                        selected
                          ? 'bg-accent-soft text-accent border-accent-border'
                          : 'bg-canvas text-ink-muted border-hairline hover:text-ink hover:bg-linen'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="field-label">Deskripsi lengkap kamar (tampil di katalog publik)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Jelaskan posisi kamar, pencahayaan alami, sirkulasi udara, akses dapur/parkir, atau keunggulan unit ini..."
                className="input-field"
              />
            </div>

            <div>
              <label className="field-label">
                Catatan internal pengelola{' '}
                <span className="text-ink-faint font-normal">(tidak tampil di katalog publik)</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Jadwal servis AC berikutnya, nomor meteran listrik, kunci cadangan..."
                className="input-field"
              />
            </div>
          </div>

          {/* Section 3: Main Photo & Multi-Photo Detail Gallery Upload */}
          <div className="space-y-4 pt-4 border-t border-sand">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow-mono text-ink-muted">FOTO KATALOG &amp; GALERI DETAIL</span>
              <span className="text-[11px] text-ink-muted">JPG / PNG / WebP &middot; maks. 5 MB</span>
            </div>

            {/* Main Cover Photo */}
            <div className="p-4 rounded-xl bg-linen/70 border border-hairline space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-semibold text-ink block">
                    Foto Utama (Sampul Katalog)
                  </label>
                  <p className="text-[11px] text-ink-muted">
                    Ditampilkan sebagai foto pertama di kartu katalog dan header detail kamar.
                  </p>
                </div>
                <input
                  ref={mainPhotoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMainPhotoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => mainPhotoInputRef.current?.click()}
                  className="btn-secondary text-xs px-3 py-1.5 shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  {activeMainPhotoPreview ? 'Ganti Foto' : 'Unggah Foto Utama'}
                </button>
              </div>

              {activeMainPhotoPreview ? (
                <div className="relative aspect-[16/9] max-h-48 w-full rounded-lg overflow-hidden border border-hairline bg-canvas">
                  <img
                    src={activeMainPhotoPreview}
                    alt="Pratinjau foto utama kamar"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveMainPhoto}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-canvas/90 hover:bg-crimson text-ink hover:text-ivory border border-hairline transition-colors"
                    title="Hapus foto utama"
                    aria-label="Hapus foto utama"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => mainPhotoInputRef.current?.click()}
                  className="w-full py-6 px-4 rounded-lg border border-dashed border-hairline-strong bg-canvas hover:bg-hoverbg text-center transition-colors"
                >
                  <Upload className="w-5 h-5 text-ink-muted mx-auto mb-1.5" strokeWidth={1.6} />
                  <span className="text-xs font-medium text-ink block">
                    Klik untuk memilih foto utama kamar
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    Opsional — jika kosong, katalog memakai foto ilustrasi standar sesuai tipe unit
                  </span>
                </button>
              )}
            </div>

            {/* Detail Gallery Photos (Up to 5) */}
            <div className="p-4 rounded-xl bg-linen/70 border border-hairline space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-semibold text-ink block">
                    Foto Detail Sudut Kamar ({totalDetailPhotos} / 5)
                  </label>
                  <p className="text-[11px] text-ink-muted">
                    Tambahkan foto kamar mandi, meja belajar, lemari, atau balkon agar calon penghuni
                    bisa meninjau detail kamar langsung di website.
                  </p>
                </div>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleGalleryPhotosSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={totalDetailPhotos >= 5}
                  onClick={() => galleryInputRef.current?.click()}
                  className="btn-secondary text-xs px-3 py-1.5 shrink-0 disabled:opacity-50"
                >
                  <Images className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.7} />
                  + Foto Detail
                </button>
              </div>

              {totalDetailPhotos > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {existingGallery.map((item, idx) => (
                    <div
                      key={`${item.url}-${idx}`}
                      className="p-2.5 rounded-lg bg-ivory border border-hairline flex items-center gap-3"
                    >
                      <img
                        src={item.url}
                        alt={item.label}
                        className="w-20 h-14 rounded-md object-cover border border-hairline shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => handleUpdateExistingGalleryLabel(idx, e.target.value)}
                          placeholder="Label sudut foto..."
                          className="input-field py-1 px-2 text-xs"
                        />
                        <span className="text-[10.5px] text-ink-muted block">Tersimpan</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingGalleryItem(idx)}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-crimson hover:bg-crimson-soft transition-colors shrink-0"
                        title="Hapus foto detail"
                        aria-label="Hapus foto detail"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.9} />
                      </button>
                    </div>
                  ))}

                  {pendingGalleryFiles.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg bg-ivory border border-accent-border flex items-center gap-3"
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.label}
                        className="w-20 h-14 rounded-md object-cover border border-hairline shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => handleUpdatePendingGalleryLabel(item.id, e.target.value)}
                          placeholder="Contoh: Kamar Mandi Dalam"
                          className="input-field py-1 px-2 text-xs"
                        />
                        <span className="text-[10.5px] text-accent font-medium block truncate">
                          Siap diunggah · {item.file.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePendingGalleryItem(item.id)}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-crimson hover:bg-crimson-soft transition-colors shrink-0"
                        title="Batalkan foto ini"
                        aria-label="Batalkan foto ini"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.9} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11.5px] text-ink-muted italic">
                  Belum ada foto detail khusus yang diunggah. Anda bisa menambahkan hingga 5 foto
                  sudut kamar sekaligus.
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-hairline">
            <button
              type="button"
              onClick={closeFormModal}
              disabled={formSubmitting}
              className="btn-secondary text-xs px-4 py-2"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="btn-primary text-xs px-5 py-2"
            >
              {formSubmitting ? 'Mengunggah & Menyimpan...' : 'Simpan Kamar'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Live Catalog Preview Modal */}
      <RoomDetailModal
        isOpen={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        room={previewTarget?.room || null}
        cardIndex={previewTarget?.index}
        isAdmin={true}
        onManageRoom={() => {
          if (previewTarget) {
            const target = previewTarget.room;
            setPreviewTarget(null);
            openEditModal(target);
          }
        }}
      />

      <ConfirmationDialog
        isOpen={!!deleteConfirmRoom}
        onClose={() => setDeleteConfirmRoom(null)}
        onConfirm={handleDeleteRoom}
        title="Hapus kamar"
        message={`Apakah Anda yakin ingin menghapus kamar ${deleteConfirmRoom?.roomNumber}? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus Kamar"
        variant="danger"
      />
    </div>
  );
};
