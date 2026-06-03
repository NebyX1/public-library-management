import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Field,
  Input,
  MessageBar,
  MessageBarBody,
  Textarea,
} from '@fluentui/react-components';
import { requestSchema } from '../../schemas/librarySchemas';
import { catalogService } from '../../services/catalogService';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { libraryAccents } from '../../styles/theme';

type RequestForm = {
  first_name: string;
  last_name: string;
  document: string;
  email: string;
  phone?: string;
  notes?: string;
};

const howItWorks = [
  { title: 'Solicitud', text: 'Completá el formulario con tus datos y los del libro que querés retirar o reservar.', accent: 'lime' as const, index: '01' },
  { title: 'Confirmación', text: 'Un funcionario de la biblioteca confirma tu solicitud y coordina la entrega.', accent: 'cyan' as const, index: '02' },
  { title: 'Retiro y lectura', text: 'Retirás el libro en la Casa de la Cultura y comenzás tu próxima lectura.', accent: 'magenta' as const, index: '03' },
  { title: 'Devolución', text: 'Devolvé en la fecha indicada para que otra persona también pueda acceder.', accent: 'orange' as const, index: '04' },
];

const conditions = [
  'Presentá documento de identidad al retirar.',
  'Mantené tus datos de contacto actualizados.',
  'Respetá los plazos de devolución y renovación.',
  'Cuidá los ejemplares para que sigan circulando.',
];

export function LoansPage() {
  const [params] = useSearchParams();
  const bookId = params.get('book');
  const reserve = params.get('reserve') === 'true';
  const [success, setSuccess] = useState('');
  const { register, handleSubmit, formState: { errors } } = useForm<RequestForm>({ resolver: zodResolver(requestSchema) });
  const mutation = useMutation({
    mutationFn: (payload: RequestForm) =>
      reserve
        ? catalogService.reserve({ ...payload, book_id: bookId ? Number(bookId) : undefined })
        : catalogService.requestLoan({ ...payload, book_id: bookId ? Number(bookId) : undefined }),
    onSuccess: (response) => setSuccess(response.message ?? 'Solicitud enviada correctamente.'),
  });

  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Préstamos y reservas"
          accent="yellow"
          as="h1"
          title={reserve ? 'Reservar un libro' : 'Solicitar un préstamo'}
          description="Solicitá libros en línea y coordiná su retiro en la Casa de la Cultura de Minas. La biblioteca confirma cada solicitud."
        />

        <div className="detail-layout" style={{ marginTop: 32 }}>
          <div>
            <article
              className="card card--bordered"
              style={{ ['--card-accent' as string]: libraryAccents.lime, marginBottom: 24 }}
            >
              <h2 className="text-display" style={{ fontSize: 22, marginBottom: 12 }}>
                ¿Cómo funciona?
              </h2>
              <p style={{ color: 'var(--bk-text-2)', lineHeight: 1.6 }}>
                Registrate como lector, solicitá el préstamo o reserva y esperá la confirmación
                de un funcionario. Los plazos, renovaciones y devoluciones se coordinan con la
                biblioteca.
              </p>
            </article>

            <div className="grid grid--2">
              {howItWorks.map((step) => (
                <article
                  key={step.title}
                  className="feature-card"
                  style={{ ['--card-accent' as string]: libraryAccents[step.accent] }}
                >
                  <span className="service-card__icon">{step.index}</span>
                  <h3 className="feature-card__title">{step.title}</h3>
                  <p className="feature-card__text">{step.text}</p>
                </article>
              ))}
            </div>

            <article
              className="card"
              style={{
                marginTop: 24,
                border: '1px solid var(--bk-hairline-strong)',
                background: 'var(--bk-coal-2)',
              }}
            >
              <h2 className="text-display" style={{ fontSize: 22, marginBottom: 12 }}>
                Condiciones básicas
              </h2>
              <ul style={{ listStyle: 'none', display: 'grid', gap: 8 }}>
                {conditions.map((condition, index) => (
                  <li
                    key={index}
                    style={{
                      color: 'var(--bk-text-2)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        background: 'var(--accent-lime)',
                        marginTop: 8,
                        flex: '0 0 auto',
                      }}
                      aria-hidden
                    />
                    {condition}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <form className="form-card form-grid" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
            <h2 className="full text-display" style={{ fontSize: 22 }}>
              {reserve ? 'Reservar libro' : 'Solicitar préstamo'}
            </h2>
            {success ? (
              <div className="full">
                <MessageBar intent="success" style={{ borderRadius: 0 }}>
                  <MessageBarBody>{success}</MessageBarBody>
                </MessageBar>
              </div>
            ) : null}
            <Field
              label="Nombre"
              validationMessage={errors.first_name?.message}
              validationState={errors.first_name ? 'error' : 'none'}
            >
              <Input {...register('first_name')} />
            </Field>
            <Field
              label="Apellido"
              validationMessage={errors.last_name?.message}
              validationState={errors.last_name ? 'error' : 'none'}
            >
              <Input {...register('last_name')} />
            </Field>
            <Field
              label="Documento"
              validationMessage={errors.document?.message}
              validationState={errors.document ? 'error' : 'none'}
            >
              <Input {...register('document')} />
            </Field>
            <Field
              label="Email"
              validationMessage={errors.email?.message}
              validationState={errors.email ? 'error' : 'none'}
            >
              <Input type="email" {...register('email')} />
            </Field>
            <Field label="Teléfono"><Input {...register('phone')} /></Field>
            <Field className="full" label="Observaciones">
              <Textarea {...register('notes')} rows={4} />
            </Field>
            <Button
              className="full"
              appearance="primary"
              type="submit"
              disabled={mutation.isPending}
              style={{
                borderRadius: 0,
                background: 'var(--accent-lime)',
                color: 'var(--bk-text-invert)',
                border: '1px solid var(--accent-lime)',
                marginTop: 8,
              }}
            >
              {mutation.isPending ? 'Enviando...' : reserve ? 'Enviar reserva' : 'Enviar solicitud'}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
