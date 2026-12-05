import { isAxiosError } from "axios";

export async function inviteDelivery(request: Promise<unknown>) {
  try {
    await request;
    return "sent" as const;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 503 &&
        error.response.data?.code === "INVITE_EMAIL_UNCONFIRMED") return "saved" as const;
    throw error;
  }
}
