"use client";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage, FieldArray } from "formik";
import * as Yup from "yup";
import { PageHeader } from "@/components/admin/ui";
import { useProductStore } from "@/lib/admin/slices/useProductStore";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/admin/services/upload";
import { fetchFilters, type ProductFilter } from "@/lib/admin/services/productFilters";
import FilterManager from "@/components/admin/FilterManager";
import { fetchCategories, type ProductCategory } from "@/lib/admin/services/productCategories";
import CategoryManager from "@/components/admin/CategoryManager";

const emptyProduct = {
  model: "",
  productName: "",
  category: "",
  image: "",
  colors: "",
  capacity: "",
  inputOutput: "",
  shellMaterial: "",
  outputInterface: "",
  inputInterface: "",
  protection: "",
  converterEfficiency: "",
  chargeTime: "",
  batteryCycleTimes: "",
  batteryMaterial: "",
  maxChargeDischargeCurrent: "",
  certification: "",
  safetyPerformance: "",
  functionalCharacteristics: "",
  description: "",
  size: "",
  weight: "",
  packageSize: "",
  grossWeight: "",
  purchaseType: "inquiry",
  productLine: "power",
  badge: "",
  compareAtPrice: "",
  attributes: [] as { group: string; value: string }[],
  price: "",
  slots: "",
  stationsCount: 1,
  installation: { available: false, price: "", priceType: "per_unit", required: false, description: "" },
};

const ProductSchema = Yup.object().shape({
  model: Yup.string().required("Model is required"),
  productName: Yup.string().required("Product name is required"),
  category: Yup.string().trim().required("Choose a category"),
  image: Yup.string().required("You must upload an image to S3 first"),
  colors: Yup.string().required("Colors are required"),
  capacity: Yup.string().required("Capacity is required"),
  purchaseType: Yup.string().oneOf(["buy", "inquiry"]).required(),
  // A price is a must only when the product is sold online
  price: Yup.number()
    .transform((value, original) => (original === "" || original === null ? undefined : value))
    .typeError("Must be a number")
    .when("purchaseType", {
      is: "buy",
      then: (s) => s.required("Price is required to sell online").moreThan(0, "Price must be above 0"),
      otherwise: (s) => s.min(0, "Price cannot be negative").notRequired(),
    }),
  slots: Yup.number().typeError("Must be a number").min(0, "Slots cannot be negative").required("Slots is required"),
  stationsCount: Yup.number()
    .transform((value, original) => (original === "" || original === null ? undefined : value))
    .typeError("Must be a number")
    .integer("Whole number only")
    .min(1, "At least 1")
    .max(100, "At most 100"),
  productLine: Yup.string().oneOf(["power", "ev"]),
  badge: Yup.string().max(40, "Keep it under 40 characters"),
  compareAtPrice: Yup.number()
    .transform((value, original) => (original === "" || original === null ? undefined : value))
    .typeError("Must be a number")
    .min(0, "Cannot be negative")
    .notRequired(),
  attributes: Yup.array().of(
    Yup.object({
      group: Yup.string().trim().required("Choose a filter").max(40),
      value: Yup.string().trim().required("Choose an option").max(60),
    }),
  ),
  installation: Yup.object({
    available: Yup.boolean(),
    // An installation price is a must only when the service is switched on
    price: Yup.number()
      .transform((value, original) => (original === "" || original === null ? undefined : value))
      .typeError("Must be a number")
      .test("needed-when-on", "Installation price must be above 0", function (value) {
        // Only checked while the section is visible: a product sold online with installation switched on
        const product = (this as any).from?.[1]?.value;
        if (product?.purchaseType !== "buy" || !this.parent?.available) return true;
        return typeof value === "number" && value > 0;
      }),
    priceType: Yup.string().oneOf(["per_unit", "per_order"]),
    required: Yup.boolean(),
    description: Yup.string().max(300, "Keep it under 300 characters"),
  }),
  // pricing: Yup.array()
  //   .of(
  //     Yup.object().shape({
  //       qty: Yup.string().required("Required"),
  //       price: Yup.number().typeError("Must be a number").required("Required"),
  //     })
  //   )
  //   .min(1, "At least one pricing tier is required")
  //   .required("Pricing is required"),
});

const renderField = (name: string, label: string, type = "text", placeholder = "") => (
  <div className="space-y-1">
    <label className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
      {label}
    </label>
    <Field
      name={name}
      type={type}
      placeholder={placeholder}
      className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
    />
    <ErrorMessage name={name} component="div" className="text-red-400 text-xs mt-1" />
  </div>
);

export default function AdminProductsPage() {
  const { products, isLoading, fetchProducts, createProduct, updateProduct, deleteProduct } = useProductStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  // list filter: everything, products sold online, or inquiry-only products
  const [kindFilter, setKindFilter] = useState<"all" | "buy" | "inquiry">("all");
  // "Add" first asks which kind to create
  const [isChoosingKind, setIsChoosingKind] = useState(false);
  const [newKind, setNewKind] = useState<"buy" | "inquiry">("inquiry");
  const [formKey, setFormKey] = useState(0);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // products saved before this setting existed: a price meant "can be bought"
  const kindOf = (p: any): "buy" | "inquiry" =>
    p?.purchaseType === "buy" || p?.purchaseType === "inquiry"
      ? p.purchaseType
      : Number(p?.price) > 0
        ? "buy"
        : "inquiry";

  const searchedProducts = Array.isArray(products)
    ? products.filter(
      (p: any) =>
        p.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.model?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];
  const buyCount = searchedProducts.filter((p: any) => kindOf(p) === "buy").length;
  const kindCounts = { all: searchedProducts.length, buy: buyCount, inquiry: searchedProducts.length - buyCount };
  const filteredProducts =
    kindFilter === "all" ? searchedProducts : searchedProducts.filter((p: any) => kindOf(p) === kindFilter);

  // The managed filter list: the product form picks filter tags from it
  const [filterList, setFilterList] = useState<ProductFilter[]>([]);
  const [isManagingFilters, setIsManagingFilters] = useState(false);
  const loadFilters = async () => {
    try {
      setFilterList(await fetchFilters());
    } catch {
      toast.error("Could not load the filter list");
    }
  };
  // The managed category list: the product form picks the category from it
  const [categoryList, setCategoryList] = useState<ProductCategory[]>([]);
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const loadCategories = async () => {
    try {
      setCategoryList(await fetchCategories());
    } catch {
      toast.error("Could not load the category list");
    }
  };
  useEffect(() => {
    loadFilters();
    loadCategories();
  }, []);
  const sameText = (a: string, b: string) => (a || "").trim().toLowerCase() === (b || "").trim().toLowerCase();
  const filterByName = (name: string) => filterList.find((f) => sameText(f.name, name));

  // step 1 of adding: ask which kind
  const handleOpenAdd = () => {
    setIsFormOpen(false);
    setIsChoosingKind(true);
  };

  // step 2: open the form for the chosen kind
  const handleChooseKind = (kind: "buy" | "inquiry") => {
    setEditingProduct(null);
    setSelectedFile(null);
    setNewKind(kind);
    setFormKey((k) => k + 1);
    setIsChoosingKind(false);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product: any) => {
    setIsChoosingKind(false);
    setFormKey((k) => k + 1);
    setEditingProduct({
      ...product,
      purchaseType: kindOf(product),
      colors: product.colors?.join(", ") || "",
      protection: product.protection?.join(", ") || "",
      productLine: product.productLine || "power",
      badge: product.badge || "",
      description: product.description || "",
      compareAtPrice: product.compareAtPrice || "",
      stationsCount: product.stationsCount || 1,
      attributes: Array.isArray(product.attributes) ? product.attributes.map((x: any) => ({ group: x.group || "", value: x.value || "" })) : [],
      installation: {
        ...emptyProduct.installation,
        ...(product.installation || {}),
        price: product.installation?.price || "",
      },
    });
    setSelectedFile(null);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await deleteProduct(id);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleUploadToS3 = async (setFieldValue: any) => {
    if (!selectedFile) return toast.error("Please select a file to upload");

    setIsUploading(true);
    try {
      const { url } = await uploadImage(selectedFile, "products");

      if (typeof url !== "string" || !url.startsWith("http")) {
        toast.error("Upload succeeded but no valid image URL was returned");
        return;
      }

      setFieldValue("image", url);
      toast.success("Image successfully uploaded to S3!");
    } catch (error) {
      toast.error("Upload failed. Check your backend.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (values: any, { resetForm }: any) => {
    const formattedValues = {
      ...values,
      price: values.price === "" || values.price == null ? 0 : Number(values.price),
      compareAtPrice: Number(values.compareAtPrice) || 0,
      // stations in one unit, for the delivery fee ($50 per station)
      stationsCount: Math.max(1, Math.floor(Number(values.stationsCount) || 1)),
      badge: (values.badge || "").trim(),
      description: (values.description || "").trim(),
      attributes: (values.attributes || [])
        .map((x: any) => ({ group: (x.group || "").trim(), value: (x.value || "").trim() }))
        .filter((x: any) => x.group && x.value),
      // Installation only makes sense for products sold online
      installation: {
        available: values.purchaseType === "buy" && !!values.installation?.available,
        price: Number(values.installation?.price) || 0,
        priceType: values.installation?.priceType === "per_order" ? "per_order" : "per_unit",
        required: !!values.installation?.required,
        description: (values.installation?.description || "").trim(),
      },
      colors: typeof values.colors === "string"
        ? values.colors.split(",").map((s: string) => s.trim()).filter(Boolean)
        : values.colors,
      protection: typeof values.protection === "string"
        ? values.protection.split(",").map((s: string) => s.trim()).filter(Boolean)
        : values.protection,
    };

    // A new product with 1 station leaves the field out: the backend's default is 1 anyway
    if (!editingProduct && formattedValues.stationsCount === 1) delete formattedValues.stationsCount;

    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id || editingProduct.id, formattedValues);
      } else {
        await createProduct(formattedValues);
      }
      setIsFormOpen(false);
      resetForm();
    } catch (error) {
      console.error("Failed to save product:", error);
    }
  };

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage hardware specifications, power bank details, and tiered volume pricing."
      />

      <div className="grid gap-6 max-w-[1400px]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <input
            type="text"
            placeholder="Search by name or model..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-96 bg-sand/[0.04] border border-sand/10 rounded-xl px-4 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
          />
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsManagingCategories(true)}
              className="border border-sand/15 text-sand px-5 py-2 rounded-xl font-display font-semibold hover:border-sand/40 transition-colors whitespace-nowrap"
            >
              Manage categories
            </button>
            <button
              onClick={() => setIsManagingFilters(true)}
              className="border border-sand/15 text-sand px-5 py-2 rounded-xl font-display font-semibold hover:border-sand/40 transition-colors whitespace-nowrap"
            >
              Manage filters
            </button>
            <button
              onClick={handleOpenAdd}
              className="bg-sand text-black px-5 py-2 rounded-xl font-display font-semibold hover:bg-white transition-colors whitespace-nowrap"
            >
              + Add New
            </button>
          </div>
        </div>

        <CategoryManager
          open={isManagingCategories}
          onClose={() => setIsManagingCategories(false)}
          categories={categoryList}
          onChanged={async () => {
            // a rename also changed the category saved on products
            await Promise.all([loadCategories(), fetchProducts()]);
          }}
        />

        <FilterManager
          open={isManagingFilters}
          onClose={() => setIsManagingFilters(false)}
          filters={filterList}
          onChanged={async () => {
            // a rename or removal also changed the tags saved on products
            await Promise.all([loadFilters(), fetchProducts()]);
          }}
        />

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Show">
          {([
            ["all", "All"],
            ["buy", "Products"],
            ["inquiry", "Inquiries"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={kindFilter === key}
              onClick={() => setKindFilter(key)}
              className={`px-4 py-1.5 rounded-full text-sm font-body border transition-colors ${
                kindFilter === key
                  ? "bg-signal text-black border-signal font-semibold"
                  : "border-sand/15 text-sand/70 hover:text-sand hover:border-sand/40"
              }`}
            >
              {label} <span className={kindFilter === key ? "text-black/60" : "text-sand/40"}>{kindCounts[key]}</span>
            </button>
          ))}
        </div>

        {isChoosingKind && (
          <section className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-display text-xl font-semibold text-sand">What do you want to add?</h3>
              <button
                onClick={() => setIsChoosingKind(false)}
                className="text-sand/50 hover:text-sand text-sm font-body"
              >
                Cancel
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 max-w-3xl">
              <button
                type="button"
                onClick={() => handleChooseKind("buy")}
                className="text-left rounded-xl border border-sand/15 bg-black/20 p-5 hover:border-signal transition-colors"
              >
                <div className="font-display text-lg font-semibold text-sand">Product</div>
                <p className="text-sm text-sand/60 font-body mt-1">
                  Sold online. Customers add it to the cart and pay. Needs a price, and can offer installation.
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleChooseKind("inquiry")}
                className="text-left rounded-xl border border-sand/15 bg-black/20 p-5 hover:border-signal transition-colors"
              >
                <div className="font-display text-lg font-semibold text-sand">Inquiry</div>
                <p className="text-sm text-sand/60 font-body mt-1">
                  Not sold online. Customers send an inquiry and your team replies. Price is optional.
                </p>
              </button>
            </div>
          </section>
        )}

        {isFormOpen && (
          <section className="bg-sand/[0.04] border border-sand/10 rounded-xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6 border-b border-sand/10 pb-4">
              <h3 className="font-display text-xl font-semibold text-sand">
                {editingProduct
                  ? kindOf(editingProduct) === "buy"
                    ? "Edit Product"
                    : "Edit Inquiry"
                  : newKind === "buy"
                    ? "New Product"
                    : "New Inquiry"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-sand/50 hover:text-sand text-sm font-body"
              >
                Close
              </button>
            </div>

            <Formik
              key={formKey}
              initialValues={editingProduct || { ...emptyProduct, purchaseType: newKind }}
              validationSchema={ProductSchema}
              onSubmit={handleSubmit}
            >
              {({ values, isSubmitting, errors, setFieldValue }) => (
                <Form className="space-y-8">
                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Basic Info
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {renderField("model", "Model *", "text", "e.g. PS886")}
                      {renderField("productName", "Product Name *", "text", "Shared Power Bank")}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="product-category" className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                            Category *
                          </label>
                          <button
                            type="button"
                            onClick={() => setIsManagingCategories(true)}
                            className="text-[10px] text-signal font-body hover:underline"
                          >
                            Manage
                          </button>
                        </div>
                        {(() => {
                          const picked = categoryList.find((c) => sameText(c.name, values.category));
                          const missing = !!values.category?.trim() && !picked;
                          return (
                            <>
                              <select
                                id="product-category"
                                aria-label="Category"
                                value={picked ? picked.name : values.category || ""}
                                onChange={(e) => setFieldValue("category", e.target.value)}
                                className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
                              >
                                <option value="" className="text-black">Choose a category</option>
                                {missing && (
                                  <option value={values.category} className="text-black">{values.category} (not in the list)</option>
                                )}
                                {categoryList.map((c) => (
                                  <option key={c._id} value={c.name} className="text-black">{c.name}</option>
                                ))}
                              </select>
                              <ErrorMessage name="category" component="div" className="text-red-400 text-xs mt-1" />
                              {missing && (
                                <div className="text-amber-400 text-xs mt-1">Not in the category list any more. Pick another.</div>
                              )}
                            </>
                          );
                        })()}
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                          Product Image *
                        </label>

                        {values.image ? (
                          <div className="flex items-center gap-3 bg-black/20 border border-sand/10 rounded-lg p-2">
                            <img
                              src={values.image}
                              alt="Product preview"
                              className="h-14 w-14 object-contain rounded border border-sand/10 bg-black/20 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs text-signal font-body">Image attached</p>
                              <p className="text-[10px] text-sand/40 font-body truncate" title={values.image}>
                                {values.image}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-black/20 border border-dashed border-sand/20 rounded-lg p-3 text-center">
                            <p className="text-xs text-sand/40 font-body">No image uploaded yet</p>
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-1.5 text-sand text-sm font-body focus:border-signal outline-none transition-colors file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-signal file:text-black cursor-pointer"
                          />

                          <button
                            type="button"
                            onClick={() => handleUploadToS3(setFieldValue)}
                            disabled={!selectedFile || isUploading}
                            className="bg-signal text-black px-4 py-2 rounded-lg text-sm font-body font-semibold hover:bg-signal/80 transition-colors disabled:bg-sand/10 disabled:text-sand/40 disabled:cursor-not-allowed"
                          >
                            {isUploading ? "Uploading to S3..." : values.image ? "Upload New Image" : "Upload Selected File"}
                          </button>
                        </div>

                        <Field type="hidden" name="image" />
                        <ErrorMessage name="image" component="div" className="text-red-400 text-xs mt-1" />
                      </div>
                    </div>

                    <div className="space-y-1 mt-4">
                      <label htmlFor="product-description" className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                        Description (shown in the Description tab on the product page)
                      </label>
                      <Field
                        as="textarea"
                        id="product-description"
                        name="description"
                        rows={6}
                        maxLength={5000}
                        placeholder={"What the product is, who it is for and what makes it good.\nLeave an empty line to start a new paragraph."}
                        className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors resize-y"
                      />
                      <p className="text-[11px] text-sand/40 font-body text-right">{(values.description || "").length} / 5000</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Technical Specs
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {renderField("colors", "Colors customers can pick (comma separated) *", "text", "Black, Red, Silver")}
                      {renderField("capacity", "Capacity *", "text", "6000mAh")}
                      {renderField("inputOutput", "Input/Output", "text", "5V/2A (Max)")}
                      {renderField("shellMaterial", "Shell Material", "text", "V0 Fireproof")}
                      {renderField("outputInterface", "Output Interface", "text", "Lightning/Micro/Type-C")}
                      {renderField("inputInterface", "Input Interface", "text", "Type-C / Contact PIN")}
                      {renderField("converterEfficiency", "Converter Efficiency", "text", "≥80%")}
                      {renderField("chargeTime", "Charge Time", "text", "3.5 Hours")}
                      {renderField("batteryCycleTimes", "Battery Cycle Times", "text", "300 Times")}
                      {renderField("batteryMaterial", "Battery Material", "text", "Polymer")}
                      {renderField("maxChargeDischargeCurrent", "Max Current", "text", "0.5C")}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Protection & Compliance
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {renderField("protection", "Protections (Comma separated)", "text", "Overcharge, Short-circuit")}
                      {renderField("certification", "Certification", "text", "CE/FCC/RoHS/MSDS")}
                      {renderField("safetyPerformance", "Safety Performance", "text", "Crash test/Free fall")}
                    </div>
                    <div className="mt-4">
                      {renderField("functionalCharacteristics", "Functional Characteristics", "text", "BMS, Ambient light logo customization")}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Dimensions & Packaging
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {renderField("size", "Size", "text", "14.1*6.8*1.7cm")}
                      {renderField("weight", "Weight", "text", "0.18kg (1pcs)")}
                      {renderField("packageSize", "Package Size", "text", "34*16.5*21cm (50pcs)")}
                      {renderField("grossWeight", "Gross Weight", "text", "9.68kg (50pcs)")}
                    </div>
                  </div>

                  {/* <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Volume Pricing Tiers *
                    </h4>
                    {typeof errors.price === "string" && (
                      <div className="text-red-400 text-xs mb-2">{errors.price}</div>
                    )}
                    <FieldArray name="price">
                      {({ remove, push }) => (
                        <div className="space-y-3 max-w-2xl">
                          {values.price.length > 0 &&
                            values.price.map((tier: any, index: number) => (
                              <div key={index} className="flex gap-4 items-start">
                                <div className="flex-1">
                                  {renderField(`price.${index}.qty`, `Quantity Range *`, "text", "1-999 PCS")}
                                </div>
                                <div className="flex-1">
                                  {renderField(`price.${index}.price`, `Price ($) *`, "number", "9.6")}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => remove(index)}
                                  className="mt-6 text-red-400 hover:text-red-300 text-sm font-body px-2"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                          <button
                            type="button"
                            onClick={() => push({ qty: "", price: "" })}
                            className="bg-black/20 border border-sand/10 text-sand/80 px-4 py-2 rounded-lg text-sm font-body hover:bg-sand/10 transition-colors"
                          >
                            + Add price Tier
                          </button>
                        </div>
                      )}
                    </FieldArray>
                  </div> */}
                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Product Price &amp; Slots
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                          Type *
                        </label>
                        <Field
                          as="select"
                          name="purchaseType"
                          className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
                        >
                          <option value="buy" className="text-black">Product (buy online)</option>
                          <option value="inquiry" className="text-black">Inquiry</option>
                        </Field>
                        <p className="text-[10px] text-sand/40 font-body">
                          {values.purchaseType === "buy"
                            ? "Customers can add it to the cart and pay."
                            : "No cart. Customers send an inquiry."}
                        </p>
                      </div>
                      {renderField(
                        "price",
                        values.purchaseType === "buy" ? "Total Price *" : "Total Price (optional)",
                        "number",
                      )}
                      {renderField("slots", "Slots *", "number", "e.g. 8")}
                      {values.purchaseType === "buy" &&
                        renderField("stationsCount", "Stations in this product (delivery $50 each)", "number", "1, or 2 for a two-station offer")}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                      Store Page &amp; Filters
                    </h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* which store page lists the product (productLine) is no longer chosen here; an edited product keeps the value it has */}
                      {renderField("badge", "Card label (optional)", "text", "Most Popular")}
                      {values.purchaseType === "buy" &&
                        renderField("compareAtPrice", "Old price (optional)", "number", "Shown crossed out")}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-5 mb-2 max-w-2xl">
                      <p className="text-xs text-sand/50 font-body">
                        Filter tags. Pick a filter and one of its options. Customers use these on the store page.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsManagingFilters(true)}
                        className="text-xs text-signal font-body hover:underline"
                      >
                        Manage filters
                      </button>
                    </div>
                    <FieldArray name="attributes">
                      {({ remove, push }) => (
                        <div className="space-y-3 max-w-2xl">
                          {(values.attributes || []).map((tag: any, index: number) => {
                            const chosen = filterByName(tag.group);
                            const options = chosen?.options || [];
                            const groupMissing = !!tag.group && !chosen;
                            const valueMissing = !!tag.value && !options.some((o) => sameText(o.value, tag.value));
                            return (
                              <div key={index} className="flex gap-3 items-start">
                                <div className="flex-1">
                                  <select
                                    aria-label="Filter"
                                    value={chosen ? chosen.name : tag.group}
                                    onChange={(e) => {
                                      setFieldValue(`attributes.${index}.group`, e.target.value);
                                      setFieldValue(`attributes.${index}.value`, "");
                                    }}
                                    className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
                                  >
                                    <option value="" className="text-black">Choose a filter</option>
                                    {groupMissing && (
                                      <option value={tag.group} className="text-black">{tag.group} (not in the list)</option>
                                    )}
                                    {filterList.map((f) => (
                                      <option key={f._id} value={f.name} className="text-black">{f.name}</option>
                                    ))}
                                  </select>
                                  <ErrorMessage name={`attributes.${index}.group`} component="div" className="text-red-400 text-xs mt-1" />
                                </div>
                                <div className="flex-1">
                                  <select
                                    aria-label="Option"
                                    value={options.find((o) => sameText(o.value, tag.value))?.value ?? tag.value}
                                    disabled={!chosen}
                                    onChange={(e) => setFieldValue(`attributes.${index}.value`, e.target.value)}
                                    className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors disabled:opacity-40"
                                  >
                                    <option value="" className="text-black">{chosen ? "Choose an option" : "Choose a filter first"}</option>
                                    {valueMissing && (
                                      <option value={tag.value} className="text-black">{tag.value} (not in the list)</option>
                                    )}
                                    {options.map((o) => (
                                      <option key={o._id || o.value} value={o.value} className="text-black">{o.value}</option>
                                    ))}
                                  </select>
                                  <ErrorMessage name={`attributes.${index}.value`} component="div" className="text-red-400 text-xs mt-1" />
                                  {(groupMissing || valueMissing) && (
                                    <div className="text-amber-400 text-xs mt-1">Not in the filter list any more. Pick another or remove this tag.</div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => remove(index)}
                                  className="mt-2 text-red-400 hover:text-red-300 text-sm font-body px-2"
                                >
                                  Remove
                                </button>
                              </div>
                            );
                          })}
                          {filterList.length === 0 ? (
                            <p className="text-xs text-sand/50 font-body">
                              There are no filters yet. Use &quot;Manage filters&quot; to add the first one.
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={() => push({ group: "", value: "" })}
                              className="bg-black/20 border border-sand/10 text-sand/80 px-4 py-2 rounded-lg text-sm font-body hover:bg-sand/10 transition-colors"
                            >
                              + Add filter tag
                            </button>
                          )}
                        </div>
                      )}
                    </FieldArray>
                  </div>

                  {values.purchaseType === "buy" && (
                    <div>
                      <h4 className="text-sand font-display font-medium mb-3 border-l-2 border-signal pl-2">
                        Installation Service
                      </h4>
                      <label className="inline-flex items-center gap-2 text-sm text-sand font-body cursor-pointer mb-4">
                        <Field type="checkbox" name="installation.available" className="h-4 w-4 accent-[#02d683]" />
                        Offer installation with this product
                      </label>

                      {values.installation?.available && (
                        <>
                          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {renderField("installation.price", "Installation Price (CAD) *", "number", "e.g. 150")}
                            <div className="space-y-1">
                              <label className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                                Charged
                              </label>
                              <Field
                                as="select"
                                name="installation.priceType"
                                className="w-full bg-black/20 border border-sand/10 rounded-lg px-3 py-2 text-sand text-sm font-body focus:border-signal outline-none transition-colors"
                              >
                                <option value="per_unit" className="text-black">Per unit (price × quantity)</option>
                                <option value="per_order" className="text-black">Per order (one fixed price)</option>
                              </Field>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] text-sand/60 font-body uppercase tracking-wider">
                                Customer choice
                              </label>
                              <label className="flex items-center gap-2 text-sm text-sand font-body cursor-pointer py-2">
                                <Field type="checkbox" name="installation.required" className="h-4 w-4 accent-[#02d683]" />
                                Always included (cannot skip)
                              </label>
                            </div>
                          </div>
                          <div className="mt-4">
                            {renderField(
                              "installation.description",
                              "Short text for the customer",
                              "text",
                              "Our team installs and tests the station at your site",
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <div className="pt-4 border-t border-sand/10 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting || isUploading || !values.image}
                      className="bg-signal text-black px-8 py-3 rounded-lg font-body font-medium hover:bg-signal/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {editingProduct ? "Save Changes" : values.purchaseType === "buy" ? "Create Product" : "Create Inquiry"}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </section>
        )}

        <section className="bg-sand/[0.04] border border-sand/10 rounded-xl overflow-x-auto">
          {isLoading && !products.length ? (
            <div className="p-8 text-center text-sand/50 font-body text-sm">Loading products...</div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-sand/10 bg-black/20">
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Model</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Product</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Capacity</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Slots</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Base Price</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider">Type</th>
                  <th className="p-4 text-xs font-body text-sand/50 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="font-body text-sm divide-y divide-sand/10">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product._id || product.id} className="hover:bg-sand/[0.02] transition-colors">
                      <td className="p-4 text-signal font-medium whitespace-nowrap">{product.model}</td>
                      <td className="p-4 text-sand">
                        <div className="flex items-center gap-3">
                          {product.image && (
                            <img src={product.image} alt={product.model} className="h-10 w-10 object-contain bg-black/20 rounded border border-sand/10" />
                          )}
                          <div>
                            <div className="font-medium">{product.productName}</div>
                            <div className="text-sand/50 text-xs mt-1">
                              {product.category}
                              {(product as any).productLine === "ev" && <span className="ml-2 text-signal">EV</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sand/80">{product.capacity}</td>
                      <td className="p-4 text-sand/80">{(product as any).slots ?? "—"}</td>
                      <td className="p-4 text-sand/80">
                        {/* {product.pricing?.length > 0 ? `$${product.pricing[0].price}` : "N/A"} */}
                        {product?.price || "N/A"}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {kindOf(product) === "buy" ? (
                          <span className="text-signal">Product</span>
                        ) : (
                          <span className="text-sand/60">Inquiry</span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="text-sand/60 hover:text-signal transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product._id as string)} className="text-sand/60 hover:text-red-400 transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-sand/50">
                      {searchQuery
                        ? `Nothing found matching "${searchQuery}"`
                        : kindFilter === "buy"
                          ? "No products yet"
                          : kindFilter === "inquiry"
                            ? "No inquiries yet"
                            : "Nothing here yet"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}