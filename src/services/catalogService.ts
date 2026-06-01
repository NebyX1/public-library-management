import { apiClient, unwrap } from './apiClient';
import type { ApiResponse, Author, Book, Category, CulturalEvent, Location, PaginatedResponse } from '../types';

export interface CatalogQuery {
  q?: string;
  page?: number;
  per_page?: number;
  category?: string;
  author?: string;
  availability?: 'available' | 'unavailable';
  location_id?: number;
  year?: number;
  language?: string;
  order?: string;
}

export const catalogService = {
  async books(params: CatalogQuery = {}) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Book>>>('/api/public/books', { params });
    return unwrap(data);
  },
  async search(params: CatalogQuery = {}) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Book>>>('/api/public/books/search', { params });
    return unwrap(data);
  },
  async book(id: number) {
    const { data } = await apiClient.get<ApiResponse<{ book: Book; related_books: Book[] }>>(`/api/public/books/${id}`);
    return unwrap(data);
  },
  async categories() {
    const { data } = await apiClient.get<ApiResponse<{ items: Category[] }>>('/api/public/categories');
    return unwrap(data).items;
  },
  async authors() {
    const { data } = await apiClient.get<ApiResponse<{ items: Author[] }>>('/api/public/authors');
    return unwrap(data).items;
  },
  async locations() {
    const { data } = await apiClient.get<ApiResponse<{ items: Location[] }>>('/api/public/locations');
    return unwrap(data).items;
  },
  async events(params: Record<string, string | number | boolean> = {}) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<CulturalEvent>>>('/api/public/events', { params });
    return unwrap(data);
  },
  async event(id: number) {
    const { data } = await apiClient.get<ApiResponse<{ event: CulturalEvent }>>(`/api/public/events/${id}`);
    return unwrap(data).event;
  },
  async requestLoan(payload: Record<string, unknown>) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/api/public/loan-requests', payload);
    return data;
  },
  async reserve(payload: Record<string, unknown>) {
    const { data } = await apiClient.post<ApiResponse<unknown>>('/api/public/reservations', payload);
    return data;
  },
};