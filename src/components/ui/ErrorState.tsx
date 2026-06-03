import { Button, MessageBar, MessageBarBody } from '@fluentui/react-components';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'No pudimos cargar la información', description, onRetry }: ErrorStateProps) {
  return (
    <div className="state-box">
      <div>
        <MessageBar intent="error" style={{ borderRadius: 0 }}>
          <MessageBarBody>
            <strong>{title}</strong>
            {description ? ` ${description}` : null}
            {onRetry ? (
              <Button
                appearance="subtle"
                size="small"
                onClick={onRetry}
                style={{
                  marginLeft: 12,
                  borderRadius: 0,
                  border: '1px solid var(--bk-hairline-strong)',
                }}
              >
                Reintentar
              </Button>
            ) : null}
          </MessageBarBody>
        </MessageBar>
      </div>
    </div>
  );
}
