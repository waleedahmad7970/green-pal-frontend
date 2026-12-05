import apiClient from "@/lib/apiClient";

const unwrap = (res: any) => res?.data?.data ?? res?.data ?? res;

/** One store filter from the managed list, e.g. "Charging speed" with its options */
export interface ProductFilter {
    _id: string;
    name: string;
    options: { _id?: string; value: string }[];
    sortOrder?: number;
}

type FilterBody = { name: string; options: { _id?: string; value: string }[] };

export async function fetchFilters(): Promise<ProductFilter[]> {
    const v = unwrap(await apiClient.get("/product-filters"));
    return Array.isArray(v) ? v : [];
}

export async function createFilter(body: FilterBody): Promise<ProductFilter> {
    return unwrap(await apiClient.post("/product-filters", body));
}

/** Renaming the filter or an option renames it on every product; removing an option removes that tag from products */
export async function updateFilter(id: string, body: FilterBody): Promise<{ filter: ProductFilter; productsChanged: number }> {
    return unwrap(await apiClient.put(`/product-filters/${id}`, body));
}

/** Also removes the filter's tags from every product */
export async function deleteFilter(id: string): Promise<{ productsChanged: number }> {
    return unwrap(await apiClient.delete(`/product-filters/${id}`));
}
