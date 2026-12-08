import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found | coopperia.art',
};

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-playfair text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-playfair text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <a
        href="/en"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Back to home
      </a>
    </div>
  );
}