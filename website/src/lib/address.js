export const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  addressLine: "",
  landmark: "",
  city: "Gwalior",
  state: "Madhya Pradesh",
  pincode: "",
};

/* The limits match the backend, so the browser points at a problem field first */
export const ADDRESS_FIELDS = [
  { name: "fullName", label: "Full name", autoComplete: "name", minLength: 2 },
  { name: "phone", label: "Phone number (10 digits)", autoComplete: "tel", pattern: "[0-9]{10,15}", inputMode: "numeric", digits: 15 },
  { name: "addressLine", label: "House, street, area", autoComplete: "street-address", minLength: 5, wide: true },
  { name: "landmark", label: "Landmark (optional)", optional: true, wide: true },
  { name: "city", label: "City", minLength: 2 },
  { name: "state", label: "State", minLength: 2 },
  { name: "pincode", label: "Pincode (6 digits)", pattern: "[0-9]{6}", inputMode: "numeric", autoComplete: "postal-code", digits: 6 },
];

export const onlyDigits = (value, max) => value.replace(/\D/g, "").slice(0, max);

export const addressText = (a) =>
  [a.addressLine, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ");
