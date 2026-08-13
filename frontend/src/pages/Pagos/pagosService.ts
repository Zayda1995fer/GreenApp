const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token") ?? ""}`,
});

export const getPagos = async (params: {
  estado?:  string;
  metodo?:  string;
  page?:    number;
  limit?:   number;
}) => {
  const q = new URLSearchParams();
  if (params.estado) q.set("estado",  params.estado);
  if (params.metodo) q.set("metodo",  params.metodo);
  if (params.page)   q.set("page",    String(params.page));
  if (params.limit)  q.set("limit",   String(params.limit));

  const r = await fetch(`${API}/pagos?${q}`, { headers: headers() });
  return r.json();
};

export const actualizarPago = async (
  id: number,
  estado: string,
  referencia?: string
) => {
  const r = await fetch(`${API}/pagos/${id}`, {
    method:  "PATCH",
    headers: headers(),
    body:    JSON.stringify({ estado, referencia }),
  });
  return r.json();
};