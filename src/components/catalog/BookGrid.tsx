import type { Book } from '../../types';
import { EmptyState } from '../ui/EmptyState';
import { BookCard } from './BookCard';

export function BookGrid({ books }: { books: Book[] }) {
  if (books.length === 0) {
    return <EmptyState title="No encontramos libros" description="Probá con otros términos, categorías o filtros." />;
  }
  return <div className="grid grid--3">{books.map((book) => <BookCard key={book.id} book={book} />)}</div>;
}
