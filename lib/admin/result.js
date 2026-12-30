// turns database errors into messages an owner can act on
export function friendly(error) {
  if (error.code === "23505") return "That slug, SKU or path is already in use.";
  if (error.code === "23514") return "One of the values is not allowed.";
  if (error.code === "42501") return "Your role does not permit this.";
  return error.message || "Something went wrong.";
}
export const must = ({ data, error }) => { if (error) throw error; return data; };
export async function attempt(work, message = "Saved") {
  try { await work(); return { ok: true, message }; }
  catch (error) { console.error(error); return { ok: false, message: friendly(error) }; }
}
