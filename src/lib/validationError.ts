/** Only use when it is known that no mutation request was sent. */
export class LocalValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalValidationError";
  }
}
