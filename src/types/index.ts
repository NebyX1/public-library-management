export type AdminRole = 'super_admin' | 'admin' | 'user';
export type AvailabilityFilter = 'all' | 'available' | 'unavailable';
export type CopyStatus = 'disponible' | 'prestado' | 'reservado' | 'consulta_sala' | 'reparacion' | 'perdido' | 'baja';
export type PhysicalState = 'nuevo' | 'bueno' | 'regular' | 'deteriorado' | 'reparacion';
export type ReaderStatus = 'activo' | 'suspendido' | 'bloqueado';
export type LoanStatus = 'solicitado' | 'aprobado' | 'retirado' | 'devuelto' | 'vencido' | 'cancelado' | 'rechazado';
export type ReservationStatus = 'pendiente' | 'aprobada' | 'cancelada' | 'vencida';
export type LocationType = 'sede' | 'sala' | 'deposito' | 'estanteria' | 'sector' | 'biblioteca_movil' | 'archivo';
export type EventAudience = 'ninos' | 'jovenes' | 'adultos' | 'adultos_mayores' | 'todos';
export type EventType = 'taller' | 'lectura' | 'presentacion' | 'charla' | 'club_lectura' | 'exposicion';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  errors: Record<string, unknown> | string[] | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  unit_id?: number | null;
  unit_name?: string | null;
  created_at?: string;
  last_login?: string | null;
}

export type User = AdminUser;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginData {
  requires_2fa: boolean;
  pending_token?: string;
  access_token?: string;
  user?: AdminUser;
}

export type LoginResponse = LoginData;

export interface Verify2FARequest {
  code: string;
}

export interface Verify2FAResponse {
  access_token: string;
  user: AdminUser;
}

export interface Author {
  id: number;
  name: string;
  biography?: string | null;
  country?: string | null;
  books_count?: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
  books_count?: number;
}

export interface Publisher {
  id: number;
  name: string;
  city?: string | null;
  country?: string | null;
}

export interface Location {
  id: number;
  parent_id?: number | null;
  name: string;
  type: LocationType;
  address?: string | null;
  city?: string | null;
  department?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  hours?: string | null;
  phone?: string | null;
  email?: string | null;
  description?: string | null;
  is_active: boolean;
  available_copies_count?: number;
  copies_count?: number;
  events_count?: number;
}

export interface BookCopy {
  id: number;
  internal_id: string;
  inventory_code: string;
  barcode?: string | null;
  book_id: number;
  book?: Book;
  location_id?: number | null;
  location?: Location | null;
  physical_state: PhysicalState;
  availability_status: CopyStatus;
  site?: string | null;
  room?: string | null;
  sector?: string | null;
  shelf?: string | null;
  notes?: string | null;
  acquired_at?: string | null;
  source?: string | null;
  is_loanable?: boolean;
}

export interface Book {
  id: number;
  title: string;
  subtitle?: string | null;
  authors?: Author[];
  author_names?: string[];
  author: string;
  isbn: string | null;
  publisher?: string | null;
  publisher_name?: string | null;
  year: number | null;
  publication_year?: number | null;
  language?: string | null;
  category?: Category | null;
  category_name?: string | null;
  genre: string | null;
  total_copies: number;
  available_copies: number;
  is_available: boolean;
  description: string | null;
  cover_url?: string | null;
  keywords?: string | null;
  location?: string | null;
  copies?: BookCopy[];
  is_public?: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookFormData {
  title: string;
  subtitle?: string;
  author?: string;
  author_names?: string;
  authors?: string[];
  isbn?: string;
  genre?: string;
  category_name?: string;
  year?: number;
  publication_year?: number;
  publisher?: string;
  publisher_name?: string;
  total_copies?: number;
  available_copies?: number;
  description?: string;
  location?: string;
  language?: string;
  cover_url?: string;
  keywords?: string;
  is_public?: boolean;
}

export type BooksListResponse = PaginatedResponse<Book>;

export interface Reader {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  document: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  locality?: string | null;
  birth_date?: string | null;
  status: ReaderStatus;
  notes?: string | null;
}

export interface Loan {
  id: number;
  reader_id: number;
  reader?: Reader;
  book_copy_id: number;
  book_copy?: BookCopy;
  requested_at: string;
  approved_at?: string | null;
  picked_up_at?: string | null;
  due_at?: string | null;
  returned_at?: string | null;
  status: LoanStatus;
  renewals: number;
  notes?: string | null;
}

export interface Reservation {
  id: number;
  reader_id: number;
  reader?: Reader;
  book_id?: number | null;
  book?: Book | null;
  book_copy_id?: number | null;
  book_copy?: BookCopy | null;
  reserved_at: string;
  status: ReservationStatus;
  priority: number;
  pickup_deadline?: string | null;
  notes?: string | null;
}

export interface CulturalEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  time?: string | null;
  location_id?: number | null;
  location?: Location | null;
  audience: EventAudience;
  event_type: EventType;
  capacity?: number | null;
  requires_registration: boolean;
  image_url?: string | null;
  is_published: boolean;
  status?: 'proximo' | 'finalizado';
}
