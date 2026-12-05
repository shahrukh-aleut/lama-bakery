import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Phone, Mail, Calendar, Truck } from "lucide-react";
import { WHATSAPP_NUMBER } from "../data/content";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  mobile: z.string().min(10, "Valid mobile number required"),
  email: z.string().email("Valid email required"),
  eventType: z.string().min(1, "Please select event type"),
  quantity: z.string().min(1, "Please enter estimated quantity"),
  requiredDate: z.string().min(1, "Please select a date"),
  details: z.string().min(5, "Please provide more details"),
});

const eventTypes = ["Birthday Party", "Anniversary", "Wedding", "Corporate Event", "Bulk Order", "Other"];

export default function BulkOrderEnquiryForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = (data) => {
    const body = `Bulk Order Enquiry - Lama Bakery

Name: ${data.name}
Mobile: ${data.mobile}
Email: ${data.email}
Event Type: ${data.eventType}
Estimated Quantity: ${data.quantity}
Required Date: ${data.requiredDate}
Details: ${data.details}`;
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
        label="Event Type"
        icon={<span className="text-caramel font-bold">🎉</span>}
        {...register("eventType")}
        error={errors.eventType}
      >
        <option value="">Select event type</option>
        {eventTypes.map((e) => (
          <option key={e} value={e}>{e}</option>
        ))}
      </SelectField>
      <InputField
        label="Estimated Quantity"
        icon={<span className="text-caramel font-bold">📦</span>}
        {...register("quantity")}
        placeholder="e.g. 50 cakes, 100 pastries"
        error={errors.quantity}
      />
      <SelectField
        label="Home Delivery"
        icon={<Truck className="w-4 h-4 text-caramel" />}
        {...register("delivery")}
        error={errors.delivery}
      >
        <option value="yes">Yes, home delivery (Gwalior)</option>
        <option value="no">No, I will pick up</option>
      </SelectField>
      <InputField
        label="Additional Details"
        icon={<span className="text-caramel font-bold">✍️</span>}
        {...register("details")}
        placeholder="Tell us about your event and requirements..."
        as="textarea"
        rows={4}
        error={errors.details}
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-5 bg-caramel text-white font-nav font-bold text-lg rounded-2xl hover:bg-chocolate transition-all disabled:opacity-70 flex items-center justify-center gap-3 shadow-lg shadow-caramel/25"
      >
        {isSubmitting ? "Sending..." : "Send Bulk Order Enquiry via WhatsApp"}
      </button>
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
