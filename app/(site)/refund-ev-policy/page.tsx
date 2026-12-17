import type { Metadata } from "next";
import { PolicyPage, PolicySection } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Refund EV Policy",
  description: "Refund EV Policy for Greenpal EV charging stations.",
  alternates: { canonical: "https://thegreenpal.ca/refund-ev-policy" },
};

export default function RefundEvPolicyPage() {
  return (
    <PolicyPage title="Refund EV Policy" updated="December 15, 2026">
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
          Once an order has been fulfilled, you must accept delivery of the package. If you wish to return the
          charger, you must, after receiving it, follow the Greenpal Club Return Merchandise Authorization (RMA)
          process and arrange return shipping in accordance with the instructions provided through that process.
          Returns remain subject to the applicable Club return eligibility requirements and procedures.
        </p>
        <p>
          The 25% retail restocking fee does not apply to Greenpal Club orders. Any security-deposit refund remains
          governed by the applicable Club deposit and return terms. Nothing in this policy limits any cancellation,
          return, refund or other right that cannot lawfully be excluded.
        </p>
      </PolicySection>

      <PolicySection title="30-Day Product Return Policy">
        <p>
          To receive a refund for an unused unit, the customer must contact Greenpal and send the
          charger to our facilities at their expense. A restocking fee of 25% of the original purchase price will be
          applied to products that are returned within the 30-day return policy.
        </p>
        <p>
          The refund will be the MSRP of the charging station minus the 25% Restocking fee. The refund will be
          processed after the unit has been received and inspected. The refund process may take up to 2 weeks to
          finalize after receiving the unit. The 25% restocking fee will also be charged if the customer does not
          accept the delivery and the order is returned.
        </p>
        <p>
          The Return policy only applies to Level 2 EVSE. Accessories and merchandise are non-returnable and
          non-refundable. Only orders placed on thegreenpal.ca are eligible for a refund. Chargers purchased from
          Amazon or any 3rd party reseller are not eligible for refunds. Contact the 3rd party reseller for their
          refund policies.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
