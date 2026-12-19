// The server's reason a sign-in or sign-up failed, kept on screen next to the form
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-destructive"
    >
      {message}
    </p>
  );
}
