import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Field, Input, MessageBar, MessageBarBody, Textarea } from '@fluentui/react-components';
import { requestSchema } from '../../schemas/librarySchemas';
import { catalogService } from '../../services/catalogService';

type RequestForm = {
  first_name: string;
  last_name: string;
  document: string;
  email: string;
  phone?: string;
  notes?: string;
};

export function LoansPage() {
  const [params] = useSearchParams();
  const bookId = params.get('book');
  const reserve = params.get('reserve') === 'true';
  const [success, setSuccess] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm<RequestForm>({ resolver: zodResolver(requestSchema) });
  const mutation = useMutation({
    mutationFn: (payload: RequestForm) => reserve
      ? catalogService.reserve({ ...payload, book_id: bookId ? Number(bookId) : undefined })
      : catalogService.requestLoan({ ...payload, book_id: bookId ? Number(bookId) : undefined }),
    onSuccess: (response) => setSuccess(response.message ?? 'Solicitud enviada correctamente.'),
  });

  return (
    <section className="section">
      <div className="container">
        <div className="page-title" style={{ marginBottom: 24 }}><h1>Préstamos</h1><p>Solicitá libros en línea y coordiná su retiro en la Casa de la Cultura.</p></div>
        <div className="detail-layout">
          <div className="panel-card">
            <h2>Cómo funciona</h2>
            <p>Registrate como lector, solicitá el préstamo o reserva y esperá la confirmación de un funcionario. Los plazos, renovaciones y devoluciones se coordinan con la biblioteca.</p>
            <h3 style={{ marginTop: 18 }}>Condiciones básicas</h3>
            <p>Presentá documento, mantené tus datos actualizados y devolvé los ejemplares en fecha para que otras personas también puedan acceder.</p>
          </div>
          <form className="form-card form-grid" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
            <div className="full"><h2>{reserve ? 'Reservar libro' : 'Solicitar préstamo'}</h2></div>
            {success ? <MessageBar className="full" intent="success"><MessageBarBody>{success}</MessageBarBody></MessageBar> : null}
            <Field label="Nombre" validationMessage={errors.first_name?.message} validationState={errors.first_name ? 'error' : 'none'}><Input {...register('first_name')} /></Field>
            <Field label="Apellido" validationMessage={errors.last_name?.message} validationState={errors.last_name ? 'error' : 'none'}><Input {...register('last_name')} /></Field>
            <Field label="Documento" validationMessage={errors.document?.message} validationState={errors.document ? 'error' : 'none'}><Input {...register('document')} /></Field>
            <Field label="Email" validationMessage={errors.email?.message} validationState={errors.email ? 'error' : 'none'}><Input type="email" {...register('email')} /></Field>
            <Field label="Teléfono"><Input {...register('phone')} /></Field>
            <Field className="full" label="Observaciones"><Textarea {...register('notes')} rows={4} /></Field>
            <Button className="full" appearance="primary" type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Enviando...' : reserve ? 'Enviar reserva' : 'Enviar solicitud'}</Button>
          </form>
        </div>
      </div>
    </section>
  );
}