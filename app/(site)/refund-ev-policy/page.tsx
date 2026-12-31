import type { Metadata } from "next";
import { ReturnPolicySection } from "@/components/ReturnPolicySection";
import { PolicyPage, PolicySection } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Refund EV Policy",
  description: "Refund EV Policy for Greenpal EV charging stations.",
  alternates: { canonical: "https://thegreenpal.ca/refund-ev-policy" },
};

export default function RefundEvPolicyPage() {
  return (
    <PolicyPage title="Refund EV Policy" updated="December 31, 2026">
      <PolicySection title="Order Cancellation">
        <p>
          You may cancel an order, including a pre-order, without charge through your customer account while the
          order has the &ldquo;Not Fulfilled&rdquo; status and fulfillment has not started. During this period, the
          &ldquo;Cancel&rdquo; button will be available in your account. An order successfully cancelled before
          fulfillment starts will not be shipped, and you will receive a full refund of all amounts paid for that
          order, including applicable taxes and any shipping, handling and delivery charges paid.
        </p>
        <p>
          For purposes of this cancellation and return policy, fulfillment starts when our warehouse selects
          &ldquo;Fulfill item&rdquo; in our order-management system. At that point, the order is deemed shipped, the
          &ldquo;Cancel&rdquo; button will no longer be available, and the order cannot be cancelled, even if it has
          not yet been physically handed to the carrier.
        </p>
        <p>
          Once an order has been fulfilled, you must accept delivery of the package. Nothing in this policy limits
          any cancellation, return, refund or other right that cannot lawfully be excluded.
        </p>
      </PolicySection>

      <ReturnPolicySection />
    </PolicyPage>
  );
}
