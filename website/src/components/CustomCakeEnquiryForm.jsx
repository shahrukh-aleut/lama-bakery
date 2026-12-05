import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Phone, Mail, Calendar } from "lucide-react";
import { BUSINESS, WHATSAPP_NUMBER } from "../data/content";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  mobile: z.string().min(10, "Valid mobile number required"),
  email: z.string().email("Valid email required"),
  cakeType: z.string().min(1, "Please select cake type"),
  flavour: z.string().min(1, "Please select flavour"),
  size: z.string().min(1, "Please select size"),
  occasion: z.string().min(1, "Please select occasion"),
  requiredDate: z.string().min(1, "Please select a date"),
});

const cakeTypes = ["Birthday Cake", "Anniversary Cake", "Wedding Cake", "Designer Cake", "Customized Cake"];
const flavours = ["Chocolate", "Vanilla", "Strawberry", "Butterscotch", "Pineapple", "Red Velvet", "Black Forest"];
const sizes = ["0.5 kg", "1 kg", "1.5 kg", "2 kg", "2.5 kg", "3 kg", "5 kg", "10 kg"];
const occasions = ["Birthday", "Anniversary", "Wedding", "Engagement", "Baby Shower", "Graduation", "Other"];

export default function CustomCakeEnquiryForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = (data) => {
    const body = `Custom Cake Enquiry - Lama Bakery

Name: ${data.name}
Mobile: ${data.mobile}
Email: ${data.email}
Cake Type: ${data.cakeType}
Flavour: ${data.flavour}
Size: ${data.size}
Occasion: ${data.occasion}
Required Date: ${data.requiredDate}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto w-full max-w-xl space-y-4 sm:space-y-6">
      <InputField
        label="Full Name"
        icon={<User className="w-4 h-4 text-caramel" />}
        {...register("name")}
        placeholder="Enter your name"
        error={errors.name}
      />
      <InputField
        label="Mobile Number"
        icon={<Phone className="w-4 h-4 text-caramel" />}
        type="tel"
        {...register("mobile")}
        placeholder="Enter mobile number"
        error={errors.mobile}
      />
      <InputField
        label="Email Address"
        icon={<Mail className="w-4 h-4 text-caramel" />}
        type="email"
        {...register("email")}
        placeholder="you@example.com"
        error={errors.email}
      />
      <InputField
        label="Required Date"
        icon={<Calendar className="w-4 h-4 text-caramel" />}
        type="date"
        {...register("requiredDate")}
        error={errors.requiredDate}
      />
      <SelectField
        label="Cake Type"
        icon={<span className="text-caramel font-bold">🍰</span>}
        {...register("cakeType")}
        error={errors.cakeType}
      >
        <option value="">Select cake type</option>
        {cakeTypes.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </SelectField>
      <SelectField
        label="Flavour"
        icon={<span className="text-caramel font-bold">🍫</span>}
        {...register("flavour")}
        error={errors.flavour}
      >
        <option value="">Select flavour</option>
        {flavours.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </SelectField>
      <SelectField
        label="Size"
        icon={<span className="text-caramel font-bold">⚖️</span>}
        {...register("size")}
        error={errors.size}
      >
        <option value="">Select size</option>
        {sizes.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </SelectField>
      <SelectField
        label="Occasion"
        icon={<span className="text-caramel font-bold">🎉</span>}
        {...register("occasion")}
        error={errors.occasion}
      >
        <option value="">Select occasion</option>
        {occasions.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </SelectField>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 bg-chocolate text-white font-nav font-bold text-lg rounded-2xl hover:bg-cocoa transition-all disabled:opacity-70 flex items-center justify-center gap-3 shadow-lg shadow-chocolate/20"
      >
        {isSubmitting ? "Sending..." : "Send Cake Enquiry via WhatsApp"}
      </button>
      <p className="text-center text-text-light text-sm">
        Or call us directly at <a href={`tel:${BUSINESS.phone1.replace(/\s/g, "")}`} className="text-caramel font-medium hover:underline">{BUSINESS.phone1}</a>
      </p>
    </form>
  );
}

function InputField({ label, icon, error, as = "input", ...props }) {
  const Tag = as;
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 block text-sm font-medium text-cocoa">
        {icon} {label}
      </label>
      <Tag
        {...props}
        className={`w-full px-5 py-3.5 rounded-2xl border ${error ? "border-red-500" : "border-bakery"} text-cocoa focus:ring-2 focus:ring-caramel focus:border-transparent outline-none transition-all`}
      />
      {error && <p className="text-xs text-red-600">{error.message}</p>}
    </div>
  );
}

function SelectField({ label, icon, error, children, ...props }) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 block text-sm font-medium text-cocoa">
        {icon} {label}
      </label>
      <select
        {...props}
        className="w-full px-5 py-3.5 rounded-2xl border border-bakery text-cocoa focus:ring-2 focus:ring-caramel focus:border-transparent outline-none transition-all appearance-none bg-white"
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error.message}</p>}
    </div>
  );
}
