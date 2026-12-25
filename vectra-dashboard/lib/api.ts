const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/api/dashboard/stats/computed`);
  if (!res.ok) throw new Error("Failed to fetch dashboard stats");
  return res.json();
}

export async function fetchTickets(params: {
  search?: string;
  priority?: string;
  category?: string;
  page?: number;
  page_size?: number;
}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.priority) query.set("priority", params.priority);
  if (params.category) query.set("category", params.category);
  if (params.page) query.set("page", String(params.page));
  if (params.page_size) query.set("page_size", String(params.page_size));

  const res = await fetch(`${API_BASE}/api/tickets?${query}`);
  if (!res.ok) throw new Error("Failed to fetch tickets");
  return res.json();
}

export async function fetchTicket(ticketId: number) {
  const res = await fetch(`${API_BASE}/api/tickets/${ticketId}`);
  if (!res.ok) throw new Error("Failed to fetch ticket");
  return res.json();
}

export async function analyzeTicket(ticketId: number) {
  const res = await fetch(`${API_BASE}/api/tickets/${ticketId}/analyze`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to analyze ticket");
  return res.json();
}

export async function fetchModelPerformance() {
  const res = await fetch(`${API_BASE}/api/model-performance`);
  if (!res.ok) throw new Error("Failed to fetch model performance");
  return res.json();
}

export async function fetchPredictions(params: {
  search?: string;
  category?: string;
  priority?: string;
  escalated?: boolean;
  page?: number;
  page_size?: number;
}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.priority) query.set("priority", params.priority);
  if (params.escalated !== undefined) query.set("escalated", String(params.escalated));
  if (params.page) query.set("page", String(params.page));
  if (params.page_size) query.set("page_size", String(params.page_size));

  const res = await fetch(`${API_BASE}/api/predictions?${query}`);
  if (!res.ok) throw new Error("Failed to fetch predictions");
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/api/tickets/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}
