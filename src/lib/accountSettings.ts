export type EmailChallenge = {
    challenge: string;
    email: string;
    stage: "old" | "new";
};
export function emailChallenge(value: unknown, stage: EmailChallenge["stage"]): EmailChallenge {
    const data = value as EmailChallenge;
    if (!data || typeof data.challenge !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(data.challenge) ||
        typeof data.email !== "string" || !data.email || data.stage !== stage)
        throw new Error("Unable to verify the request. Start again.");
    return data;
}
// Accept a complete US country code, but never truncate invalid/overlong input.
export function normalizeUSPhoneInput(value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
    return value.trimStart().startsWith("+") ? `+${digits}` : digits;
}
export function formatPhoneDigits(value: string) {
    const digits = normalizeUSPhoneInput(value);
    if (!/^\d{0,10}$/.test(digits)) return digits;
    return digits.length <= 3 ? digits : digits.length <= 6 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}
export function phoneRequest(value: string) {
    const digits = normalizeUSPhoneInput(value);
    if (!/^\d{10}$/.test(digits)) throw new Error("Enter a 10-digit US phone number.");
    return { phone: `+1 ${formatPhoneDigits(digits)}` };
}
export function passwordRequirements(password: string) {
    let bytes = 0;
    for (const character of password) {
        const code = character.codePointAt(0)!;
        bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
    }
    return [
        { label: "At least 8 characters", ok: password.length >= 8 },
        { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
        { label: "One number", ok: /\d/.test(password) },
        { label: "At most 72 bytes", ok: bytes <= 72 },
    ];
}
export function accountWriteUncertain(error: unknown) {
    const status = (error as {
        response?: {
            status?: number;
        };
    } | null)?.response?.status;
    return status === undefined || status === 408 || status >= 500;
}
