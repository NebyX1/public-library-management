import { Button, MessageBar, MessageBarBody } from '@fluentui/react-components';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'No pudimos cargar la información', description, onRetry }: ErrorStateProps) {
  return (
    <div className="state-box">
      <MessageBar intent="error">
        <MessageBarBody>
          <strong>{title}</strong>
          {description ? ` ${description}` : null}
          {onRetry ? <Button appearance="secondary" size="small" onClick={onRetry} style={{ marginLeft: 12 }}>Reintentar</Button> : null}
        </MessageBarBody>
      </MessageBar>
    </div>
  );
}