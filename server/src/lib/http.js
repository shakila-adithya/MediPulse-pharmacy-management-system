export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Validates input with a zod schema, or throws a 400 with one message per field. */
export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) fields[issue.path[0] ?? "form"] ??= issue.message;
  throw new HttpError(400, "Please correct the highlighted fields.", fields);
}
