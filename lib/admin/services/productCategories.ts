import apiClient from "@/lib/apiClient";

const unwrap = (res: any) => res?.data?.data ?? res?.data ?? res;

/** One product category from the managed list */
export interface ProductCategory {
    _id: string;
    name: string;
    sortOrder?: number;
    /** how many products use it */
    productCount?: number;
}

export async function fetchCategories(): Promise<ProductCategory[]> {
    const v = unwrap(await apiClient.get("/product-categories"));
    return Array.isArray(v) ? v : [];
}

export async function createCategory(name: string): Promise<ProductCategory> {
    return unwrap(await apiClient.post("/product-categories", { name }));
}

/** Renaming a category renames it on every product that uses it */
export async function updateCategory(id: string, name: string): Promise<{ category: ProductCategory; productsChanged: number }> {
    return unwrap(await apiClient.put(`/product-categories/${id}`, { name }));
}

/** Refused by the server while products still use the category */
export async function deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/product-categories/${id}`);
}
