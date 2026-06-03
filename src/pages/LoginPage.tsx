import { useEffect, useState } from 'react';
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
import { BookRegular, MailRegular, LockClosedRegular } from '@fluentui/react-icons';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import type { LoginRequest } from '../types';
import { MathCaptcha } from '../components/ui/MathCaptcha';
import { libraryAccents } from '../styles/theme';
import axios from 'axios';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { setPendingToken, token } = useAuthStore();
  const [captchaValid, setCaptchaValid] = useState(false);
  const [captchaSubmitted, setCaptchaSubmitted] = useState(false);

  useEffect(() => {
    if (token) navigate('/admin/dashboard', { replace: true });
  }, [token, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (res) => {
      if (res.requires_2fa && res.pending_token) {
        setPendingToken(res.pending_token);
        navigate('/verify-2fa');
        return;
      }
      if (res.access_token && res.user) {
        useAuthStore.getState().setToken(res.access_token, res.user);
        navigate('/admin/dashboard');
      }
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setCaptchaSubmitted(true);
    if (!captchaValid) return;
    mutation.mutate(data);
  };

  const errorMsg = mutation.error
    ? axios.isAxiosError(mutation.error)
      ? mutation.error.response?.data?.message ?? mutation.error.response?.data?.error ?? 'Error de conexión'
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
            'radial-gradient(800px 400px at 20% 30%, rgba(198, 255, 61, 0.08), transparent 60%), radial-gradient(700px 400px at 80% 70%, rgba(0, 224, 255, 0.06), transparent 60%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}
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
              background: libraryAccents.lime,
            }}
          />
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: 16,
              height: 16,
              borderTop: '1px solid var(--bk-hairline-strong)',
              borderRight: '1px solid var(--bk-hairline-strong)',
            }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: 32,
              gap: 12,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                background: libraryAccents.lime,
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
              <BookRegular style={{ fontSize: 24, color: libraryAccents.ink }} />
            </div>
            <div>
              <Text
                weight="bold"
                size={500}
                block
                style={{ fontFamily: 'var(--bk-font-display)', letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Biblioteca Casa de la Cultura
              </Text>
              <Text
                block
                style={{
                  color: 'var(--bk-text-3)',
                  fontSize: 11,
                  fontFamily: 'var(--bk-font-mono)',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  marginTop: 6,
                }}
              >
                Panel · Intendencia de Lavalleja
              </Text>
            </div>
          </div>

          {errorMsg ? (
            <MessageBar intent="error" style={{ marginBottom: 16, borderRadius: 0 }}>
              <MessageBarBody>{errorMsg}</MessageBarBody>
            </MessageBar>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <Field
              label="Email"
              validationMessage={errors.email?.message}
              validationState={errors.email ? 'error' : 'none'}
            >
              <Input
                type="email"
                contentBefore={<MailRegular />}
                placeholder="usuario@ejemplo.com"
                {...register('email')}
              />
            </Field>

            <Field
              label="Contraseña"
              validationMessage={errors.password?.message}
              validationState={errors.password ? 'error' : 'none'}
            >
              <Input
                type="password"
                contentBefore={<LockClosedRegular />}
                placeholder="••••••••"
                {...register('password')}
              />
            </Field>

            <MathCaptcha
              onValidChange={setCaptchaValid}
              showError={captchaSubmitted}
            />

            <Button
              appearance="primary"
              type="submit"
              disabled={mutation.isPending}
              style={{
                marginTop: 8,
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
              {mutation.isPending ? 'Verificando...' : 'Iniciar sesión'}
            </Button>
          </form>
        </Card>

        <Text
          block
          align="center"
          style={{
            color: 'var(--bk-text-3)',
            fontSize: 11,
            fontFamily: 'var(--bk-font-mono)',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            marginTop: 24,
          }}
        >
          Acceso restringido · personal autorizado
        </Text>
      </motion.div>
    </div>
  );
}
