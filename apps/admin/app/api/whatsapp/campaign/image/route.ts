import { defineAdminRoute } from "../../../_lib/defineAdminRoute";
import { uploadWhatsAppImage } from "../../../whatsapp/_image";

// Header image for a send from WhatsApp > New message.
export const POST = defineAdminRoute(
  { permission: "waitlist:manage" },
  async ({ request }) => uploadWhatsAppImage(request),
);
