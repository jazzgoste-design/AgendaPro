import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_PHONE_NUMBER;

let client: ReturnType<typeof twilio> | null = null;

function getTwilioClient() {
  if (!accountSid || !authToken || !fromPhone) {
    throw new Error("Twilio credentials not configured");
  }
  if (!client) {
    client = twilio(accountSid, authToken);
  }
  return client;
}

export async function sendAppointmentConfirmationSMS(
  toPhone: string,
  appointmentDetails: {
    serviceName: string;
    dateTime: string;
    businessName: string;
  }
) {
  // serviceName can be a single service or multiple services joined with " + "
  const message = `Olá! Sua consulta para ${appointmentDetails.serviceName} está confirmada para ${appointmentDetails.dateTime} em ${appointmentDetails.businessName}. Obrigado!`;

  await getTwilioClient().messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });
}

export async function sendAppointmentReminderSMS(
  toPhone: string,
  appointmentDetails: {
    serviceName: string;
    dateTime: string;
    businessName: string;
  }
) {
  // serviceName can be a single service or multiple services joined with " + "
  const message = `Lembrete: Sua consulta para ${appointmentDetails.serviceName} é em breve (${appointmentDetails.dateTime}) em ${appointmentDetails.businessName}. Confirme sua presença ou cancele se necessário.`;

  await getTwilioClient().messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });
}

export async function sendCancellationSMS(
  toPhone: string,
  appointmentDetails: {
    serviceName: string;
    businessName: string;
  }
) {
  // serviceName can be a single service or multiple services joined with " + "
  const message = `Sua consulta para ${appointmentDetails.serviceName} em ${appointmentDetails.businessName} foi cancelada. Obrigado!`;

  await getTwilioClient().messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });
}

export async function sendGenericSMS(toPhone: string, message: string) {
  await getTwilioClient().messages.create({
    body: message,
    from: fromPhone,
    to: toPhone,
  });
}
