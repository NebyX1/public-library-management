import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Button, Field, Input, Textarea } from '@fluentui/react-components';
import { AddRegular, DeleteRegular, EditRegular } from '@fluentui/react-icons';
import { DataTable } from '../../components/admin/DataTable';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { queryClient } from '../../api/queryClient';
import { bookSchema } from '../../schemas/librarySchemas';
import { bookService } from '../../services/adminService';
import type { Book } from '../../types';

type BookForm = z.infer<typeof bookSchema>;

const defaults: BookForm = {
  title: '',
  subtitle: '',
  author_names: '',
  isbn: '',
  category_name: '',
  publisher_name: '',
  publication_year: null,
  language: 'Español',
  description: '',
  cover_url: '',
  keywords: '',
  is_public: true,
};

export function AdminBooksPage() {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Book | null>(null);
  const booksQuery = useQuery({ queryKey: ['admin-books', search], queryFn: () => bookService.list({ search, per_page: 50 }) });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<BookForm>({ resolver: zodResolver(bookSchema), defaultValues: defaults });

  useEffect(() => {
    if (editing) {
      reset({
        title: editing.title,
        subtitle: editing.subtitle ?? '',
        author_names: editing.author_names?.join(', ') || editing.author,
        isbn: editing.isbn ?? '',
        category_name: editing.category_name ?? '',
        publisher_name: editing.publisher_name ?? '',
        publication_year: editing.publication_year ?? editing.year,
        language: editing.language ?? 'Español',
        description: editing.description ?? '',
        cover_url: editing.cover_url ?? '',
        keywords: editing.keywords ?? '',
        is_public: editing.is_public ?? true,
      });
    } else {
      reset(defaults);
    }
  }, [editing, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: BookForm) => editing ? bookService.update(editing.id, values) : bookService.create(values),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-books'] }); setEditing(null); reset(defaults); },
  });
  const deleteMutation = useMutation({ mutationFn: bookService.remove, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-books'] }) });

  return (
    <>
      <header className="admin-page-header">
        <div>
          <span className="section-heading__kicker" style={{ color: 'var(--accent-lime)' }}>
            Catálogo
          </span>
          <h1 style={{ marginTop: 4 }}>Libros</h1>
          <p>Catalogación general de obras, autores, categorías y visibilidad pública.</p>
        </div>
      </header>
      <form className="form-card form-grid" onSubmit={handleSubmit((values) => saveMutation.mutate(values))}>
        <div className="full"><h2>{editing ? 'Editar libro' : 'Crear libro'}</h2></div>
        <Field className="full" label="Título" validationMessage={errors.title?.message} validationState={errors.title ? 'error' : 'none'}><Input {...register('title')} /></Field>
        <Field label="Autor/es" validationMessage={errors.author_names?.message} validationState={errors.author_names ? 'error' : 'none'}><Input placeholder="Separados por coma" {...register('author_names')} /></Field>
        <Field label="Categoría"><Input {...register('category_name')} /></Field>
        <Field label="Editorial"><Input {...register('publisher_name')} /></Field>
        <Field label="ISBN"><Input {...register('isbn')} /></Field>
        <Field label="Año"><Input type="number" {...register('publication_year', { setValueAs: (value) => value === '' ? null : Number(value) })} /></Field>
        <Field label="Idioma"><Input {...register('language')} /></Field>
        <Field className="full" label="Descripción"><Textarea rows={3} {...register('description')} /></Field>
        <Field className="full" label="Palabras clave"><Input {...register('keywords')} /></Field>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}><input type="checkbox" {...register('is_public')} /> Visible en catálogo público</label>
        <div className="full" style={{ display: 'flex', gap: 8 }}>
          <Button type="submit" appearance="primary" icon={<AddRegular />} disabled={saveMutation.isPending}>{editing ? 'Guardar cambios' : 'Crear libro'}</Button>
          {editing ? <Button type="button" appearance="secondary" onClick={() => setEditing(null)}>Cancelar edición</Button> : null}
        </div>
      </form>
      <section className="card" style={{ marginTop: 24, border: '1px solid var(--bk-hairline)', background: 'var(--bk-surface)' }}>
        <header className="admin-page-header">
          <h2 style={{ fontSize: 22 }}>Catálogo administrativo</h2>
          <Input placeholder="Buscar libros" value={search} onChange={(_, data) => setSearch(data.value)} />
        </header>
        {booksQuery.isLoading ? <LoadingState /> : booksQuery.isError ? <ErrorState onRetry={() => booksQuery.refetch()} /> : <DataTable items={booksQuery.data?.items ?? []} getRowKey={(book) => book.id} columns={[
          { key: 'title', header: 'Libro', render: (book) => <><strong>{book.title}</strong><p style={{ color: 'var(--bk-text-3)', fontSize: 12, marginTop: 4 }}>{book.author}</p></> },
          { key: 'category', header: 'Categoría', render: (book) => book.category_name ?? '-' },
          { key: 'copies', header: 'Ejemplares', render: (book) => `${book.available_copies}/${book.total_copies}` },
          { key: 'status', header: 'Disponibilidad', render: (book) => <AvailabilityBadge status={book.is_available ? 'disponible' : 'no_disponible'} /> },
          { key: 'actions', header: 'Acciones', render: (book) => <div className="table-actions"><Button size="small" icon={<EditRegular />} onClick={() => setEditing(book)}>Editar</Button><Button size="small" icon={<DeleteRegular />} onClick={() => { if (window.confirm('¿Desactivar este libro del catálogo público?')) deleteMutation.mutate(book.id); }}>Desactivar</Button></div> },
        ]} />}
      </section>
    </>
  );
}