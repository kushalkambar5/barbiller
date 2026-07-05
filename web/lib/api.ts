const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export async function apiRequest(
  path: string,
  method = "GET",
  body?: any,
  token?: string | null
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const api = {
  getUserAndShops: (token: string) => apiRequest("/shops/user", "GET", undefined, token),
  createShop: (data: any, token: string) => apiRequest("/shops", "POST", data, token),
  getShop: (shopId: string, token: string) => apiRequest(`/shops/${shopId}`, "GET", undefined, token),
  updateShop: (shopId: string, data: any, token: string) => apiRequest(`/shops/${shopId}`, "PUT", data, token),
  
  // Products
  getShopProducts: (shopId: string, token: string) => apiRequest(`/shops/${shopId}/products`, "GET", undefined, token),
  createProduct: (shopId: string, data: any, token: string) => apiRequest(`/shops/${shopId}/products`, "POST", data, token),
  updateProduct: (shopId: string, productId: string, data: any, token: string) => apiRequest(`/shops/${shopId}/products/${productId}`, "PUT", data, token),
  deleteProduct: (shopId: string, productId: string, token: string) => apiRequest(`/shops/${shopId}/products/${productId}`, "DELETE", undefined, token),
  
  // Bills
  getShopBills: (shopId: string, token: string) => apiRequest(`/shops/${shopId}/bills`, "GET", undefined, token),
  createBill: (shopId: string, data: any, token: string) => apiRequest(`/shops/${shopId}/bills`, "POST", data, token),
  
  // Analytics
  getRevenueAnalytics: (shopId: string, token: string) => apiRequest(`/shops/${shopId}/analytics/revenue`, "GET", undefined, token),
  getTopProductsAnalytics: (shopId: string, token: string) => apiRequest(`/shops/${shopId}/analytics/top-products`, "GET", undefined, token),
  getGstAnalytics: (shopId: string, token: string) => apiRequest(`/shops/${shopId}/analytics/gst`, "GET", undefined, token),
  
  // Admin
  getAdminUsers: (token: string) => apiRequest("/admin/users", "GET", undefined, token),
  toggleUserPremium: (userId: string, isPremium: boolean, token: string) => apiRequest(`/admin/users/${userId}/premium`, "PUT", { isPremium }, token),
  toggleUserBan: (userId: string, isBanned: boolean, token: string) => apiRequest(`/admin/users/${userId}/ban`, "PUT", { isBanned }, token),
  getPendingProducts: (token: string) => apiRequest("/pending-products/admin/pending-products", "GET", undefined, token),
  approveProduct: (productId: string, token: string) => apiRequest(`/pending-products/admin/pending-products/${productId}/approve`, "PUT", {}, token),
  rejectProduct: (productId: string, notes: string, token: string) => apiRequest(`/pending-products/admin/pending-products/${productId}/reject`, "PUT", { adminNotes: notes }, token),
};
