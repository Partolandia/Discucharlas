"use client";

import { useState, type InputHTMLAttributes } from "react";

/**
 * Campo de contraseña reutilizable. El valor nunca sale del input: el botón
 * solo alterna cómo lo pinta el navegador para que se pueda revisar antes de
 * enviar cualquier formulario.
 */
export function InputContrasena({
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="password-input">
      <input {...props} className={className} type={visible ? "text" : "password"} />
      <button
        aria-label={visible ? "Ocultar contraseña" : "Ver contraseña"}
        aria-pressed={visible}
        className="password-visibility"
        onClick={() => setVisible((actual) => !actual)}
        type="button"
      >
        {visible ? "Ocultar" : "Ver"}
      </button>
    </span>
  );
}
