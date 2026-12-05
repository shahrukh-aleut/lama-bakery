import { ADDRESS_FIELDS, onlyDigits } from "../lib/address";
import { input } from "../lib/ui";

/* The inputs of a delivery address; put them inside a <form> */
export default function AddressFields({ value, onChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ADDRESS_FIELDS.map(({ name, label, optional, wide, digits, ...rest }) => (
        <label key={name} className={`block text-sm font-semibold text-cocoa ${wide ? "sm:col-span-2" : ""}`}>
          {label}
          <input
            {...rest}
            required={!optional}
            value={value[name] || ""}
            onChange={(e) => {
              const next = digits ? onlyDigits(e.target.value, digits) : e.target.value;
              onChange((current) => ({ ...current, [name]: next }));
            }}
            aria-label={label}
            className={`${input} mt-1 font-normal`}
          />
        </label>
      ))}
    </div>
  );
}
