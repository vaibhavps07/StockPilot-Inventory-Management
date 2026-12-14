const API_ROOT = "/api/products";

export function fromApiProduct(product) {
  return {
    ...product,
    id: product._id,
    stock: Number(product.quantity ?? product.stock ?? 0),
    reorderLevel: Number(product.reorderLevel ?? 10),
  };
}

export async function requestProducts(path = "", options = {}) {
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Can’t reach the inventory server. Start the backend and MongoDB, then try again.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `Request failed (${response.status}).`);
  return result;
}
