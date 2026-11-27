// Turns a failed form request into a message for the visitor. Validation
// errors (422) show what the API rejected; anything else shows `fallback`.
export function formErrorMessage(error: unknown, fallback: string): string {
  // mixins/Http and useHttp throw the API's message as a plain string
  if (typeof error === 'string') return error || fallback;

  const e = error as any;
  const status = e?.status ?? e?.statusCode ?? e?.response?.status;
  const errors: Record<string, string[]> | undefined = (e?.data ?? e?.response?.data)?.errors;
  if (status !== 422 || !errors) return fallback;

  return Object.values(errors).slice(0, 3).map((messages) => messages[0]).join(' ') || fallback;
}
