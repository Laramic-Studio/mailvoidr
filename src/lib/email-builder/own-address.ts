const ADDRESS = /^((xlink:)?href|src|srcset|action|formaction|background|poster|data|to|from|values|by)$/i;
const UNSAFE = /^(javascript|vbscript|data:texthtml)/i;
const VARIABLE = /\{{2,3}[^{}]*\}{2,3}/g;
/** More variables with a fallback than any real address has. Each one doubles what has to be tried. */
const MAX_FALLBACKS = 6;

/** What `{{name|fallback}}` becomes when it has no value. */
const fallbackOf = (variable: string) => variable.replace(/[{}]|<[^<>]*>/g, '').split('|').slice(1).join('');

/** Every way the address can read once its variables are blank or use their fallback. */
function readings(value: string): string[] {
  const plain = value.split(VARIABLE);
  return (value.match(VARIABLE) ?? []).map(fallbackOf).reduce(
    (all, fallback, i) => all.flatMap((start) => (fallback ? [start, start + fallback] : [start]).map((text) => text + plain[i + 1])),
    [plain[0]],
  );
}

/** An attribute that runs code, or that could become a script address when the email is sent. */
export function isUnsafeAttribute(name: string, value: string): boolean {
  if (/^on/i.test(name)) return true;
  if (!ADDRESS.test(name)) return false;
  if ((value.match(VARIABLE) ?? []).filter(fallbackOf).length > MAX_FALLBACKS) return true;
  // Spaces and signs can hide the start of an address.
  return readings(value).some((address) => UNSAFE.test(address.replace(/[^a-z:]/gi, '')));
}
