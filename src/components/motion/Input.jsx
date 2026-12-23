import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Input({
  label,
  type = "text",
  placeholder,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  value,
  onChange,
  error,
  reserveErrorLine = false,
  name,
  autoComplete,
  required = false,
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = String(value ?? "").length > 0;

  const handleChange = (event) => {
    onChange?.(event?.target ? event.target.value : event);
  };

  return (
    <div className="w-full">
      <label className={`mb-1.5 block text-xs font-semibold transition-colors duration-200 ${focused ? "text-[#ccff00]" : "text-neutral-300"}`}>
        {label}
      </label>
      <div className="group flex items-center gap-3 rounded-xl border border-neutral-700 bg-[#09090B] px-3.5 transition-colors duration-200 focus-within:border-[#ccff00] focus-within:ring-2 focus-within:ring-[#ccff00]/20">
        {LeftIcon && <LeftIcon size={17} aria-hidden="true" className={`shrink-0 transition-colors ${focused ? "text-[#ccff00]" : "text-neutral-500"}`} />}
        <input
          name={name}
          type={type}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={focused || !hasValue ? placeholder : ""}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-neutral-500"
        />
        {RightIcon && <span className="shrink-0">{RightIcon}</span>}
      </div>
      <div className={reserveErrorLine ? "min-h-5" : ""}>
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              role="alert"
              className="pt-1 text-[11px] font-medium text-red-400"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
