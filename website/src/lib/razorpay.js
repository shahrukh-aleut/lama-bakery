const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

let loading;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  loading ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.onload = resolve;
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("Could not open the payment window. Check your connection."));
    };
    document.body.appendChild(script);
  });
  return loading;
}

/* Resolves with Razorpay's result, or null if the customer closes the window */
function openCheckout(options) {
  return new Promise((resolve) => {
    const checkout = new window.Razorpay({
      ...options,
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.open();
  });
}

/*
 * Takes payment for an existing order. `request` is the signed-in API call.
 * Returns true once the backend has verified the payment, false if abandoned.
 */
export async function payForOrder(orderId, request, user) {
  await loadCheckout();
  const { data } = await request("/customer/payments/razorpay/create-order", {
    method: "POST",
    body: { orderId },
  });
  const result = await openCheckout({
    key: data.keyId,
    amount: data.amount,
    currency: data.currency,
    order_id: data.razorpayOrderId,
    name: "Lama Bakery",
    description: `Order ${data.orderNumber}`,
    prefill: { name: user?.name, email: user?.email, contact: user?.phone || "" },
    theme: { color: "#6B3012" },
  });
  if (!result) return false;

  await request("/customer/payments/razorpay/verify", {
    method: "POST",
    body: {
      razorpayOrderId: result.razorpay_order_id,
      razorpayPaymentId: result.razorpay_payment_id,
      razorpaySignature: result.razorpay_signature,
    },
  });
  return true;
}
