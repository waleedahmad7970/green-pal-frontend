// services/productService.ts
import apiClient from "@/lib/apiClient";
import type { InstallationOffer } from "@/lib/site/useCartStore";

export interface Product {
    _id?: string;
    id?: string;
    model: string;
    productName: string;
    category: string;
    image: string;
    colors: string[];
    capacity: string;
    inputOutput: string;
    shellMaterial: string;
    outputInterface: string;
    inputInterface: string;
    protection: string[];
    converterEfficiency: string;
    chargeTime: string;
    batteryCycleTimes: string;
    batteryMaterial: string;
    maxChargeDischargeCurrent: string;
    certification: string;
    safetyPerformance: string;
    functionalCharacteristics: string;
    /** Long text for the Description tab on the product page */
    description?: string;
    size: string;
    weight: string;
    packageSize: string;
    grossWeight: string;
    price: number;
    /** "buy" = can be added to the cart and paid online; "inquiry" = customers send an inquiry */
    purchaseType?: "buy" | "inquiry";
    /** Which store page shows it: "power" = /products, "ev" = /ev-products */
    productLine?: "power" | "ev";
    /** Small label on the product card, e.g. "Most Popular" */
    badge?: string;
    /** Old price; shown crossed out when higher than price */
    compareAtPrice?: number;
    /** Filter tags, e.g. { group: "Charging speed", value: "48A Fast" } */
    attributes?: { group: string; value: string }[];
    /** Installation service settings */
    installation?: {
        available: boolean;
        price: number;
        priceType: "per_unit" | "per_order";
        required: boolean;
        description: string;
    };
    // pricing: { qty: string; price: number }[];
}

type StoreFields = Pick<Product, "price" | "purchaseType" | "installation" | "compareAtPrice">;

const priceOf = (p: StoreFields) => Number(p.price) || 0;

/** True when the product goes to the cart. "inquiry" products are ordered through an inquiry.
 *  (Products saved before the setting existed: a price meant "can be bought".) */
export const canBuyProduct = (p: StoreFields) =>
    (p.purchaseType ?? (priceOf(p) > 0 ? "buy" : "inquiry")) === "buy" && priceOf(p) > 0;

/** The installation service a buyable product offers, in the shape the cart keeps; null when none */
export function installOfferOf(p: StoreFields): InstallationOffer | null {
    const ins = p.installation;
    if (!canBuyProduct(p) || !ins?.available || !(Number(ins.price) > 0)) return null;
    return {
        price: Number(ins.price),
        priceType: ins.priceType === "per_order" ? "per_order" : "per_unit",
        required: !!ins.required,
        description: ins.description || "",
    };
}

/** Colours the customer can choose from (blank and repeated names removed); same rule as the server */
export function colorChoicesOf(p: { colors?: string[] | string }): string[] {
    const list = Array.isArray(p.colors) ? p.colors : typeof p.colors === "string" ? p.colors.split(",") : [];
    const seen = new Set<string>();
    return list
        .map((c) => String(c || "").trim())
        .filter((c) => c && !seen.has(c.toLowerCase()) && !!seen.add(c.toLowerCase()));
}

/** The colour used when the customer hasn't picked one: Black when offered, else the first colour, else "" */
export function defaultColorOf(p: { colors?: string[] | string }): string {
    const colors = colorChoicesOf(p);
    return colors.find((c) => c.toLowerCase() === "black") || colors[0] || "";
}

/** Percent off when an old price higher than the price is set, else 0 (shown on every priced product) */
export function discountOf(p: StoreFields): number {
    const old = Number(p.compareAtPrice) || 0;
    return priceOf(p) > 0 && old > priceOf(p) ? Math.round((1 - priceOf(p) / old) * 100) : 0;
}

export async function fetchProducts() {
    const response = await apiClient.get("/products");

    // Universal extractor: handles both wrapped Axios responses and auto-unwrapped interceptors
    const body = response?.data || response;
    const target = body?.data || body;

    return Array.isArray(target) ? target : [];
}

export async function createProduct(data: Product) {
    const response = await apiClient.post("/products", data);
    const body = response?.data || response;
    return body?.data || body;
}

export async function updateProduct(id: string, data: Partial<Product>) {
    const response = await apiClient.put(`/products/${id}`, data);
    const body = response?.data || response;
    return body?.data || body;
}

export async function deleteProduct(id: string) {
    const response = await apiClient.delete(`/products/${id}`);
    return response?.data || response;
}