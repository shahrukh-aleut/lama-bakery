// Sends one test email to the shop's inbox, to check the SMTP settings.
require("../src/config/env");
const email = require("../src/services/email.service");

(async () => {
  if (!email.isConfigured) {
    console.log("Fill SMTP_HOST, SMTP_USER and SMTP_PASSWORD in backend/.env first.");
    process.exit(1);
  }
  await email.sendMail({
    to: email.shopEmail,
    subject: "Lama Bakery test email",
    text: "Your email settings work. New orders will arrive at this address.",
  });
  console.log(`Test email sent to ${email.shopEmail}. Check the inbox (and spam folder).`);
})().catch((err) => {
  console.log(`Could not send the email: ${err.message}`);
  process.exit(1);
});
