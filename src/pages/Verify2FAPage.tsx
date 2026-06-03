import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Card,
  Field,
  Input,
  Button,
  Text,
  MessageBar,
  MessageBarBody,
} from '@fluentui/react-components';
import { ShieldKeyholeRegular } from '@fluentui/react-icons';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { libraryAccents } from '../styles/theme';
import axios from 'axios';

const verifySchema = z.object({
  code: z
    .string()
    .length(6, 'El código debe tener exactamente 6 dígitos')
    .regex(/^\d+$/, 'Solo números'),
});

type VerifyFormValues = z.infer<typeof verifySchema>;

export function Verify2FAPage() {
  const navigate = useNavigate();
  const { pendingToken, setToken, token } = useAuthStore();

  useEffect(() => {
    if (token) { navigate('/admin/dashboard', { replace: true }); return; }
    if (!pendingToken) navigate('/login', { replace: true });
  }, [pendingToken, token, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
  } = useForm<VerifyFormValues>({ resolver: zodResolver(verifySchema) });

  useEffect(() => { setFocus('code'); }, [setFocus]);

  const mutation = useMutation({
    mutationFn: ({ code }: VerifyFormValues) =>
      authService.verify2FA(code, pendingToken!),
    onSuccess: (res) => {
      setToken(res.access_token, res.user);
      navigate('/admin/dashboard', { replace: true });
    },
  });

  const errorMsg = mutation.error
    ? axios.isAxiosError(mutation.error)
      ? mutation.error.response?.data?.message ?? mutation.error.response?.data?.error ?? 'Código inválido'
      : 'Error inesperado'
    : null;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--bk-ink)',
        position: 'relative',
        overflow: 'hidden',
        padding: 24,
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, var(--bk-hairline-soft) 1px, transparent 1px), linear-gradient(to bottom, var(--bk-hairline-soft) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000, transparent 80%)',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(800px 400px at 50% 30%, rgba(0, 224, 255, 0.08), transparent 60%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}
      >
        <Card
          style={{
            padding: '40px 32px',
            background: 'var(--bk-surface)',
            border: '1px solid var(--bk-hairline-strong)',
            borderRadius: 0,
            position: 'relative',
            boxShadow: 'var(--bk-shadow-3)',
          }}
        >
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 16,
              height: 16,
              background: libraryAccents.cyan,
            }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: 28,
              gap: 12,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                background: libraryAccents.cyan,
                color: libraryAccents.ink,
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  inset: 4,
                  border: '1px solid currentColor',
                }}
              />
              <ShieldKeyholeRegular style={{ fontSize: 24, color: libraryAccents.ink }} />
            </div>
            <div>
              <Text
                weight="bold"
                size={500}
                block
                style={{
                  fontFamily: 'var(--bk-font-display)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Verificación 2FA
              </Text>
              <Text
                block
                style={{
                  color: 'var(--bk-text-3)',
                  fontSize: 13,
                  marginTop: 4,
                }}
              >
                Ingresá el código de 6 dígitos que enviamos a tu email
              </Text>
            </div>
          </div>

          {errorMsg ? (
            <MessageBar intent="error" style={{ marginBottom: 16, borderRadius: 0 }}>
              <MessageBarBody>{errorMsg}</MessageBarBody>
            </MessageBar>
          ) : null}

          <form
            onSubmit={handleSubmit((d) => mutation.mutate(d))}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <Field
              label="Código de verificación"
              validationMessage={errors.code?.message}
              validationState={errors.code ? 'error' : 'none'}
            >
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                style={{
                  fontSize: 22,
                  letterSpacing: '0.4em',
                  textAlign: 'center',
                  fontVariantNumeric: 'tabular-nums',
                }}
                {...register('code')}
              />
            </Field>

            <Button
              appearance="primary"
              type="submit"
              disabled={mutation.isPending}
              style={{
                height: 44,
                borderRadius: 0,
                background: libraryAccents.lime,
                color: libraryAccents.ink,
                border: `1px solid ${libraryAccents.lime}`,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              {mutation.isPending ? 'Verificando...' : 'Verificar'}
            </Button>

            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <Button
                appearance="transparent"
                size="small"
                onClick={() => navigate('/login')}
                style={{ color: 'var(--bk-text-3)' }}
              >
                ← Volver al inicio de sesión
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
