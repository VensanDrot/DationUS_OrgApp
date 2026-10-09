/** Only use for validation that happens before a request is sent. */
export class LocalValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalValidationError";
  }
}
