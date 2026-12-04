import { Spinner } from '@/components/ui/spinner';

export function LoadingState({
  children,
  fullPage = false,
}: {
  children: React.ReactNode;
  fullPage?: boolean;
}) {
  return (
    <div
      role="status"
      className={
        fullPage
          ? 'state-page'
          : 'flex min-h-40 items-center justify-center gap-3 text-sm text-muted-foreground'
      }
    >
      <Spinner aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
