import type { InputHTMLAttributes } from "react";
import { InputContrasena } from "@/components/ui/InputContrasena";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
  ayuda?: string;
};

export function Campo({ etiqueta, ayuda, id, type, ...props }: Props) {
  const idCampo = id ?? props.name;
  const idAyuda = ayuda ? `${idCampo}-ayuda` : undefined;
  const clase =
    "w-full rounded-[var(--radius-suave)] border border-[var(--color-linea)] bg-white px-4 py-3 text-[16px] text-[var(--color-tinta)] placeholder:text-[var(--color-tinta-suave)]/60 focus:border-[var(--color-tinta)] focus:outline-none";

  return (
    <div className="space-y-1.5">
      <label htmlFor={idCampo} className="block text-[15px] font-medium text-[var(--color-tinta)]">
        {etiqueta}
      </label>
      {type === "password" ? (
        <InputContrasena id={idCampo} aria-describedby={idAyuda} {...props} className={clase} />
      ) : (
        <input id={idCampo} aria-describedby={idAyuda} {...props} className={clase} type={type} />
      )}
      {ayuda && (
        <p id={idAyuda} className="text-[14px] text-[var(--color-tinta-suave)]">
          {ayuda}
        </p>
      )}
    </div>
  );
}
