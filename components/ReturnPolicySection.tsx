import { PolicySection, PolicyEmail } from "@/components/PolicyPage";

/**
 * The one 30-day return rule, shown on both the Refund EV and Return EV policy pages
 * so the two pages can never say different things. Change the rule here only.
 */
export function ReturnPolicySection() {
  return (
    <PolicySection title="30-Day Product Return Policy">
      <p>
        Greenpal will accept returns within 30 days from purchase in the original box only. In order to return the
        product, email <PolicyEmail />. Greenpal does not accept returns of units that have been opened, installed,
        or used.
      </p>
      <p>
        To receive a refund for an unused unit, the customer must contact Greenpal and send the charger to our
        facilities at their expense. A restocking fee of 25% of the original purchase price will be applied to
        products that are returned within the 30-day return policy.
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
  );
}
