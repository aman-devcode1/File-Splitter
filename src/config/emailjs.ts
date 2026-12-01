export const EMAILJS = {
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '',
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '',
};

export const EMAILJS_READY = Boolean(
  EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId,
);