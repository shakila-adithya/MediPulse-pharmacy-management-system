export default function FormError({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700">{children}</p>;
}
