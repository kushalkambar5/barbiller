"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, AlertCircle, CheckCircle, Package, Loader2, X } from "lucide-react";
import { useShop } from "../../../lib/ShopContext";
import { api } from "../../../lib/api";

type Product = {
  id: string;
  barcode: string;
  name: string;
  category: string | null;
  sellingPrice: string;
  purchasePrice: string | null;
  taxRate: string;
  stockQuantity: number;
  minStockAlert: number | null;
  unit: string;
  isActive: boolean;
};

export default function InventoryPage() {
  const { activeShop, token } = useShop();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal visibility states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    barcode: "",
    category: "",
    sellingPrice: "",
    purchasePrice: "",
    taxRate: "18.00",
    stockQuantity: "0",
    minStockAlert: "5",
    unit: "piece",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchProducts = async () => {
    if (!activeShop || !token) return;
    setLoading(true);
    try {
      const data = await api.getShopProducts(activeShop.id, token);
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [activeShop, token]);

  const resetForm = () => {
    setFormData({
      name: "",
      barcode: "",
      category: "",
      sellingPrice: "",
      purchasePrice: "",
      taxRate: "18.00",
      stockQuantity: "0",
      minStockAlert: "5",
      unit: "piece",
    });
    setErrorMsg("");
  };

  const handleOpenAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setSelectedProduct(p);
    setFormData({
      name: p.name,
      barcode: p.barcode,
      category: p.category || "",
      sellingPrice: parseFloat(p.sellingPrice).toString(),
      purchasePrice: p.purchasePrice ? parseFloat(p.purchasePrice).toString() : "",
      taxRate: parseFloat(p.taxRate).toString(),
      stockQuantity: p.stockQuantity.toString(),
      minStockAlert: p.minStockAlert ? p.minStockAlert.toString() : "5",
      unit: p.unit,
    });
    setErrorMsg("");
    setShowEditModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShop || !token) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      await api.createProduct(
        activeShop.id,
        {
          name: formData.name,
          barcode: formData.barcode,
          category: formData.category || null,
          sellingPrice: formData.sellingPrice,
          purchasePrice: formData.purchasePrice || null,
          taxRate: formData.taxRate,
          stockQuantity: parseInt(formData.stockQuantity) || 0,
          minStockAlert: parseInt(formData.minStockAlert) || null,
          unit: formData.unit,
        },
        token
      );
      setShowAddModal(false);
      fetchProducts();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to add product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShop || !token || !selectedProduct) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      await api.updateProduct(
        activeShop.id,
        selectedProduct.id,
        {
          name: formData.name,
          barcode: formData.barcode,
          category: formData.category || null,
          sellingPrice: formData.sellingPrice,
          purchasePrice: formData.purchasePrice || null,
          taxRate: formData.taxRate,
          stockQuantity: parseInt(formData.stockQuantity) || 0,
          minStockAlert: parseInt(formData.minStockAlert) || null,
          unit: formData.unit,
        },
        token
      );
      setShowEditModal(false);
      fetchProducts();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!activeShop || !token) return;
    if (!confirm("Are you sure you want to delete this product from your inventory?")) return;

    try {
      await api.deleteProduct(activeShop.id, productId, token);
      fetchProducts();
    } catch (err) {
      alert("Failed to delete product.");
      console.error(err);
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search)
  );

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <span className="text-sm font-medium text-slate-500">Loading catalog inventory...</span>
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col gap-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-pretty">Shop Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage products catalog, stock levels, and alert thresholds.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by name or barcode…"
              value={search}
              aria-label="Search by name or barcode"
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 bg-white rounded-xl pl-9 pr-4 py-2 text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-[border-color,box-shadow] duration-200"
            />
          </div>
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-sm font-semibold px-5 h-10 rounded-xl shadow-md shadow-emerald-500/10 transition-[color,transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      </header>

      {/* Inventory table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <th className="p-4 pl-6">Product Name</th>
                <th className="p-4">Barcode</th>
                <th className="p-4">Category</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Stock Level</th>
                <th className="p-4">Alert Threshold</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filtered.map((p) => {
                const isLowStock = p.stockQuantity <= (p.minStockAlert || 5);
                const isOutOfStock = p.stockQuantity === 0;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                    <td className="p-4 pl-6 font-bold text-slate-900">{p.name}</td>
                    <td className="p-4 text-slate-500 font-mono text-xs tracking-tight tabular-nums">{p.barcode}</td>
                    <td className="p-4 text-slate-600 font-medium">{p.category || "General"}</td>
                    <td className="p-4 font-semibold text-slate-800 font-mono tabular-nums">
                      ₹{parseFloat(p.sellingPrice).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 font-semibold font-mono tabular-nums">
                      <span className={isOutOfStock ? "text-rose-600" : isLowStock ? "text-amber-600" : "text-emerald-600"}>
                        {p.stockQuantity} {p.unit}s
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 font-mono tabular-nums">{p.minStockAlert || 5} {p.unit}s</td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isOutOfStock
                            ? "bg-rose-50 text-rose-700 border-rose-100"
                            : isLowStock
                            ? "bg-amber-50 text-amber-700 border-amber-100"
                            : "bg-emerald-50 text-emerald-700 border-emerald-100"
                        }`}
                      >
                        {isOutOfStock ? (
                          <>
                            <AlertCircle className="w-3 h-3 text-rose-500" aria-hidden="true" />
                            <span>Out of Stock</span>
                          </>
                        ) : isLowStock ? (
                          <>
                            <AlertCircle className="w-3 h-3 text-amber-500" aria-hidden="true" />
                            <span>Low Stock</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-500" aria-hidden="true" />
                            <span>In Stock</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="inline-flex justify-end gap-3">
                        <button 
                          onClick={() => handleOpenEditModal(p)}
                          className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-600 font-semibold text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 rounded px-1.5 py-0.5 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button 
                          onClick={() => handleDelete(p.id)}
                          className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600 font-semibold text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 rounded px-1.5 py-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold">No products found matching "{search}"</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD PRODUCT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-3xl p-8 max-w-xl w-full shadow-2xl relative flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Add New Product</h2>
              <p className="text-sm text-slate-400 mt-1">Configure stock quantities and catalog info.</p>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xs px-4 py-3 rounded-xl">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Red Label Tea 250g"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Barcode (EAN-13) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8901030702883"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Selling Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 110.00"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Purchase Price (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 95.00"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alert Level</label>
                  <input
                    type="number"
                    required
                    value={formData.minStockAlert}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <input
                    type="text"
                    placeholder="e.g. Beverages"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unit</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="piece">Piece</option>
                    <option value="packet">Packet</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="litre">Litre (L)</option>
                    <option value="box">Box</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:scale-100 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Adding Product...</span>
                  </>
                ) : (
                  <span>Add Product</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {showEditModal && selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white border border-slate-100 rounded-3xl p-8 max-w-xl w-full shadow-2xl relative flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Edit Product</h2>
              <p className="text-sm text-slate-400 mt-1">Modify prices and stocks for "{selectedProduct.name}".</p>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xs px-4 py-3 rounded-xl">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Red Label Tea 250g"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Barcode *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 8901030702883"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Selling Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 110.00"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Purchase Price (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 95.00"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.taxRate}
                    onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alert Level</label>
                  <input
                    type="number"
                    required
                    value={formData.minStockAlert}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                  <input
                    type="text"
                    placeholder="e.g. Beverages"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unit</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="piece">Piece</option>
                    <option value="packet">Packet</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="litre">Litre (L)</option>
                    <option value="box">Box</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:scale-100 disabled:bg-emerald-400 text-white font-bold py-2.5 px-6 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
