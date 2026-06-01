import { apiClient, unwrap } from './apiClient';
import type { AdminUser, ApiResponse, Author, Book, BookCopy, Category, CulturalEvent, Loan, Location, PaginatedResponse, Publisher, Reader, Reservation } from '../types';

type Params = Record<string, string | number | boolean | undefined>;
type Payload = Record<string, unknown>;

async function getPaginated<T>(url: string, params: Params = {}) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<T>>>(url, { params });
  return unwrap(data);
}

async function getItems<T>(url: string) {
  const { data } = await apiClient.get<ApiResponse<{ items: T[] }>>(url);
  return unwrap(data).items;
}

async function create<T>(url: string, payload: Payload, key: string) {
  const { data } = await apiClient.post<ApiResponse<Record<string, T>>>(url, payload);
  return unwrap(data)[key] as T;
}

async function update<T>(url: string, payload: Payload, key: string) {
  const { data } = await apiClient.put<ApiResponse<Record<string, T>>>(url, payload);
  return unwrap(data)[key] as T;
}

export const dashboardService = {
  async summary() {
    const { data } = await apiClient.get<ApiResponse<{
      metrics: Record<string, number>;
      latest_loans: Loan[];
      pending_reservations: Reservation[];
      inventory_alerts: BookCopy[];
    }>>('/api/admin/dashboard');
    return unwrap(data);
  },
};

export const bookService = {
  list: (params: Params = {}) => getPaginated<Book>('/api/admin/books', params),
  get: async (id: number) => unwrap((await apiClient.get<ApiResponse<{ book: Book }>>(`/api/admin/books/${id}`)).data).book,
  create: (payload: Payload) => create<Book>('/api/admin/books', payload, 'book'),
  update: (id: number, payload: Payload) => update<Book>(`/api/admin/books/${id}`, payload, 'book'),
  remove: async (id: number) => apiClient.delete(`/api/admin/books/${id}`),
};

export const authorService = {
  list: () => getItems<Author>('/api/admin/authors'),
  create: (payload: Payload) => create<Author>('/api/admin/authors', payload, 'author'),
};

export const categoryService = {
  list: () => getItems<Category>('/api/admin/categories'),
  create: (payload: Payload) => create<Category>('/api/admin/categories', payload, 'category'),
};

export const publisherService = {
  list: () => getItems<Publisher>('/api/admin/publishers'),
  create: (payload: Payload) => create<Publisher>('/api/admin/publishers', payload, 'publisher'),
};

export const bookCopyService = {
  list: (params: Params = {}) => getPaginated<BookCopy>('/api/admin/book-copies', params),
  create: (payload: Payload) => create<BookCopy>('/api/admin/book-copies', payload, 'book_copy'),
  update: (id: number, payload: Payload) => update<BookCopy>(`/api/admin/book-copies/${id}`, payload, 'book_copy'),
  remove: async (id: number) => apiClient.delete(`/api/admin/book-copies/${id}`),
};

export const locationService = {
  list: async () => getItems<Location>('/api/admin/locations'),
  create: (payload: Payload) => create<Location>('/api/admin/locations', payload, 'location'),
  update: (id: number, payload: Payload) => update<Location>(`/api/admin/locations/${id}`, payload, 'location'),
  remove: async (id: number) => apiClient.delete(`/api/admin/locations/${id}`),
};

export const readerService = {
  list: (params: Params = {}) => getPaginated<Reader>('/api/admin/readers', params),
  create: (payload: Payload) => create<Reader>('/api/admin/readers', payload, 'reader'),
  update: (id: number, payload: Payload) => update<Reader>(`/api/admin/readers/${id}`, payload, 'reader'),
  remove: async (id: number) => apiClient.delete(`/api/admin/readers/${id}`),
};

export const loanService = {
  list: (params: Params = {}) => getPaginated<Loan>('/api/admin/loans', params),
  create: (payload: Payload) => create<Loan>('/api/admin/loans', payload, 'loan'),
  approve: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ loan: Loan }>>(`/api/admin/loans/${id}/approve`)).data).loan,
  returnLoan: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ loan: Loan }>>(`/api/admin/loans/${id}/return`)).data).loan,
  renew: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ loan: Loan }>>(`/api/admin/loans/${id}/renew`)).data).loan,
  reject: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ loan: Loan }>>(`/api/admin/loans/${id}/reject`)).data).loan,
};

export const reservationService = {
  list: (params: Params = {}) => getPaginated<Reservation>('/api/admin/reservations', params),
  create: (payload: Payload) => create<Reservation>('/api/admin/reservations', payload, 'reservation'),
  approve: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ reservation: Reservation }>>(`/api/admin/reservations/${id}/approve`)).data).reservation,
  cancel: async (id: number) => unwrap((await apiClient.patch<ApiResponse<{ reservation: Reservation }>>(`/api/admin/reservations/${id}/cancel`)).data).reservation,
};

export const eventService = {
  list: (params: Params = {}) => getPaginated<CulturalEvent>('/api/admin/events', params),
  create: (payload: Payload) => create<CulturalEvent>('/api/admin/events', payload, 'event'),
  update: (id: number, payload: Payload) => update<CulturalEvent>(`/api/admin/events/${id}`, payload, 'event'),
  remove: async (id: number) => apiClient.delete(`/api/admin/events/${id}`),
};

export const adminUserService = {
  list: () => getItems<AdminUser>('/api/admin/users'),
};