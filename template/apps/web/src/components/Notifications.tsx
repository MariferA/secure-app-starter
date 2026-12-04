import { lazy, Suspense } from 'react';

const Toaster = lazy(async () => ({ default: (await import('./ui/sonner')).Toaster }));

export function Notifications() {
  return (
    <Suspense fallback={null}>
      <Toaster richColors closeButton position="bottom-right" />
    </Suspense>
  );
}
