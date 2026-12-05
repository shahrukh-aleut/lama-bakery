import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Phone, Mail, Send } from "lucide-react";
import { WHATSAPP_NUMBER } from "../data/content";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  mobile: z.string().min(10, "Valid mobile number required"),
  email: z.string().email("Valid email required"),
  category: z.string().min(1, "Please select a category"),
  details: z.string().min(10, "Please provide more details"),
});

const categories = [
  "Cakes",
  "Chocolates",
  "Bakery Products",
  "Baking Ingredients",
  "Cake Accessories",
  "Pizzas",
  "Customized Cakes",
];

export default function EnquiryForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = (data) => {
    if (onSubmit) onSubmit(data);
    else {
      const body = `New Enquiry from Lama Bakery Website

Name: ${data.name}
Mobile: ${data.mobile}
Email: ${data.email}
Category: ${data.category}
Details: ${data.details}`;
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(body)}`;
      window.open(whatsappUrl, "_blank");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto max-w-xl space-y-4 sm:space-y-6">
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
      <SelectField
        label="Product Category"
        icon={<span className="text-caramel font-bold">🍰</span>}
        {...register("category")}
        error={errors.category}
      >
        <option value="">Select a category</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </SelectField>
      <InputField
        label="Enquiry Details"
        icon={<span className="text-caramel font-bold">✍️</span>}
        {...register("details")}
        placeholder="Tell us about your requirements..."
        as="textarea"
        rows={4}
        error={errors.details}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-caramel py-3.5 text-sm font-bold text-white shadow-lg shadow-caramel/25 transition-all hover:bg-chocolate disabled:opacity-70 sm:gap-3 sm:rounded-2xl sm:py-5 sm:text-lg font-nav"
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2"><Send className="w-5 h-5 animate-spin" /> Sending...</span>
        ) : (
          <span className="flex items-center gap-2"><Send className="w-5 h-5" /> Send Enquiry</span>
        )}
      </button>
    </form>
  );
}

function InputField({ label, icon, error, as = "input", ...props }) {
  const Tag = as;
  return (
    <div className="space-y-1.5 sm:space-y-2">
      <label className="flex items-center gap-2 text-xs font-medium text-cocoa sm:text-sm">
        {icon} {label}
      </label>
      <Tag
        {...props}
        className={`w-full rounded-xl border px-4 py-3 text-sm text-cocoa outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-caramel sm:rounded-2xl sm:px-5 sm:py-3.5 sm:text-base ${
          error ? "border-red-500" : "border-bakery"
        }`}
      />
      {error && <p className="text-[11px] text-red-600 sm:text-xs">{error.message}</p>}
    </div>
  );
}

function SelectField({ label, icon, error, children, ...props }) {
  return (
    <div className="space-y-1.5 sm:space-y-2">
      <label className="flex items-center gap-2 text-xs font-medium text-cocoa sm:text-sm">
        {icon} {label}
      </label>
      <select
        {...props}
        className="w-full appearance-none rounded-xl border border-bakery bg-white px-4 py-3 text-sm text-cocoa outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-caramel sm:rounded-2xl sm:px-5 sm:py-3.5 sm:text-base"
      >
        {children}
      </select>
      {error && <p className="text-[11px] text-red-600 sm:text-xs">{error.message}</p>}
    </div>
  );
}
