export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function toSlug(value) {
  return String(value || "item")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function pick(object, allowed) {
  return Object.fromEntries(Object.entries(object || {}).filter(([key]) => allowed.includes(key)));
}
