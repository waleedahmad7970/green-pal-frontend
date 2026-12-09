import { create } from "zustand";
import { createInquiry, fetchMyInquiries, Inquiry } from "@/lib/site/services/inquiryService";
import toast from "react-hot-toast";
import { useAdminAuth } from "@/lib/admin/auth";

interface UserInquiryState {
  inquiries: Inquiry[];
  isLoading: boolean;
  fetchInquiries: () => Promise<void>;
  createInquiry: (
    productId: string,
    message: string,
    guest?: { name?: string; email?: string; phone?: string },
  ) => Promise<void>;
}

export const useUserInquiryStore = create<UserInquiryState>((set, get) => ({
  inquiries: [],
  isLoading: false,

  fetchInquiries: async () => {
    set({ isLoading: true });
    try {
      const data = await fetchMyInquiries();
      set({ inquiries: Array.isArray(data) ? data : [] });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch inquiries");
      set({ inquiries: [] });
    } finally {
      set({ isLoading: false });
    }
  },

  createInquiry: async (productId, message, guest) => {
    try {
      await createInquiry(productId, message, guest);
      toast.success("Inquiry submitted successfully!");
      // Guests have no account, so there is no inquiry list to refresh
      if (useAdminAuth.getState().isAuthed) get().fetchInquiries();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to submit inquiry");
      throw error;
    }
  },
}));
