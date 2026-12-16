import type { CategoriaAporte } from "@/lib/dominio";

/**
 * Trazos sueltos para cada categoría de la mesa. Van delineados y en
 * `currentColor` para que acompañen al texto sin competir con él.
 */
const TRAZOS: Record<CategoriaAporte, React.ReactNode> = {
  bebida: (
    <>
      <path d="M7 3.5h10l-1.2 16a1.5 1.5 0 0 1-1.5 1.4H9.7a1.5 1.5 0 0 1-1.5-1.4Z" />
      <path d="M7.6 9.5h8.8" />
    </>
  ),
  fruta: (
    <>
      <path d="M12 7.6c-3.4-2.4-7.4.2-7.4 4.8 0 4.1 3.3 8 5.7 8 .7 0 1.1-.4 1.7-.4s1 .4 1.7.4c2.4 0 5.7-3.9 5.7-8 0-4.6-4-7.2-7.4-4.8Z" />
      <path d="M12 7.3V4.2M12 4.2c1.4-.3 2.5-1 2.9-2.1-1.5-.2-2.6.6-2.9 2.1Z" />
    </>
  ),
  botana_salada: (
    <>
      <path d="M4.4 9.3h15.2l-1.6 10.1a1.6 1.6 0 0 1-1.6 1.3H7.6A1.6 1.6 0 0 1 6 19.4Z" />
      <path d="M8.2 9.3V6.1a3.8 3.8 0 0 1 7.6 0v3.2" />
    </>
  ),
  botana_dulce: (
    <>
      <circle cx="12" cy="13.5" r="6.3" />
      <path d="M12 7.2V3.4M9.3 5.1 12 3.4l2.7 1.7" />
    </>
  ),
  ensalada: (
    <>
      <path d="M3.6 11.3h16.8c0 4.6-3.8 8.3-8.4 8.3s-8.4-3.7-8.4-8.3Z" />
      <path d="M7.9 11.3c.6-2.2 2.3-3.6 4.6-3.6M13.7 7.9c1.4.4 2.4 1.4 2.9 2.6" />
    </>
  ),
  pan: (
    <>
      <path d="M4.6 10.8c0-2.4 2-4.3 4.4-4.3h6c2.4 0 4.4 1.9 4.4 4.3 0 1.3-1 2.3-2.3 2.3v4.6a1.9 1.9 0 0 1-1.9 1.8H8.8a1.9 1.9 0 0 1-1.9-1.8v-4.6a2.3 2.3 0 0 1-2.3-2.3Z" />
    </>
  ),
  otro: <circle cx="12" cy="12" r="8" />,
};

export function IconoAporte({ categoria }: { categoria: CategoriaAporte }) {
  return (
    <svg
      aria-hidden="true"
      className="bring-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.4"
      viewBox="0 0 24 24"
    >
      {TRAZOS[categoria]}
    </svg>
  );
}
