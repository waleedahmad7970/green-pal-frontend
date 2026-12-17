import type { Metadata } from "next";
import { PolicyPage, PolicySection, PolicySub, PolicyList, PolicyEmail } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Return EV Policy",
  description: "Return EV Policy for Greenpal EV charging stations.",
  alternates: { canonical: "https://thegreenpal.ca/return-ev-policy" },
};

const POST_WARRANTY_FEES = [
  { model: "Classic/Smart", fee: "$200" },
  { model: "Mini (Original/Connect)", fee: "$200" },
  { model: "Duo", fee: "$400" },
  { model: "Ultimate 48A", fee: "$300" },
  { model: "Ultimate 80A", fee: "J1772 $350/ NACS $400" },
];

export default function ReturnEvPolicyPage() {
  return (
    <PolicyPage title="Return EV Policy" updated="December 15, 2026">
      <PolicySection title="30-Day Product Return Policy">
        <p>
          Greenpal will accept returns within 30 days from purchase in the original box only. In order to return the
          product, email <PolicyEmail />. Greenpal does not accept returns of units that have been opened, installed,
          or used.
        </p>
        <p>The Return policy only applies to Level 2 EVSE.</p>
      </PolicySection>

      <PolicySection title="Warranty and Product Replacement Policy">
        <PolicySub title="Firmware and OCPP Status of Replacement Chargers" />
        <p>
          Greenpal ships every replacement charger, whether new or refurbished, with the latest firmware available for
          that model at the time of shipment. Every replacement charger ships with its Open Charge Point Protocol
          (OCPP) settings locked, regardless of whether the charger being replaced was OCPP-locked or unlocked.
        </p>
        <p>
          These terms apply to standard warranty replacements, advance replacements purchased through the Greenpal Web
          Store, and refurbished chargers purchased as an alternative to post-warranty repair.
        </p>

        <PolicySub title="Warranty Terms and Conditions" />
        <p>
          Greenpal EVSE products come with either a 1-year, 3-year, or 5-year manufacturer&rsquo;s warranty. This
          warranty is extended by Greenpal to original purchasers of Greenpal EV Charging Stations. Greenpal warrants
          that this product is free from defects in materials and workmanship for the period specified in the warranty
          from the date of purchase. If during the Warranty Period, under normal operating conditions, your charging
          station becomes defective, Greenpal will, upon written notice of the defect that occurred during the
          Warranty Period, replace the charging station until the defect is resolved.
        </p>
        <p>
          No agent, employee, or representative of Greenpal has any authority to affirm, represent, or warrant
          anything concerning Greenpal EV Charging Stations except for the affirmation and representation that are
          specifically included within this warranty. This warranty will not apply if the product has been misused,
          abused, or altered. The warranty does not cover cosmetic damage such as scratches, dents, or normal aging.
          The warranty does not cover damage as a result of an extreme power surge, extreme electromagnetic field, or
          any acts of nature. This warranty will not apply if the product is used with any third-party extension cords
          or electrical adapters. The waterproof rating of the enclosure cannot be guaranteed if the charger is
          mounted upside down. The warranty will apply only if the product is defective. Greenpal does not warrant
          that any software services for Wi-Fi-connected Smart Units will be error-free or operate without
          interruption.
        </p>
        <p>
          The warranty for the charging cable is 1 year. Cables that are damaged after this period are eligible for
          repair services for a fee. The warranty for the cable does not include normal wear and tear. This warranty
          does not cover plugs exposed to snow or water for an extended time. The warranty for the cable does not
          include cables that have been run over, pulled, or otherwise damaged by the vehicle. Greenpal shall make the
          final determination as to whether the Charging Station or the Charging Output Cable causes the fault.
        </p>
        <p>
          The warranty claimant must produce the original purchase invoice, including the date of purchase. For all
          products that are under warranty, Greenpal will issue a replacement unit. The Warranty covers the total cost
          of the replacement charging station, including shipping and handling for both the replacement unit and the
          return shipping for the defective unit. The cumulative liability of Greenpal for warranty claims will not
          exceed the original price of the charging station. Warranty claims submitted within 60 days from purchase
          will be replaced with a new unit. Warranty claims submitted after 60 days will be replaced with a
          refurbished unit.
        </p>
        <p>
          Greenpal assumes no liability for any dismantling, removal, installation, re-installation, or labor costs or
          any consequential damages associated with this warranty. Greenpal is not responsible or liable for any costs
          associated with faulty installations. Greenpal shall make the final decision, in fairness to all concerned,
          as to the legitimacy of any such claim on this warranty.
        </p>
        <p>
          Replacement units will only be shipped in Canada, Mexico, and the contiguous United States. For shipping
          replacements to another country or Hawaii, Alaska, and Puerto Rico, the shipping fees will be paid by the
          customer.
        </p>
        <p>
          Upon discovering any defective EVSE, please contact our Technical Support Department for further
          instructions on how to replace the defective unit or email <PolicyEmail />.
        </p>

        <PolicySub title="Claim Warranty Service" />
        <p className="font-semibold text-ink [html[data-theme=dark]_&]:text-sand">To Obtain Warranty Service</p>
        <p>
          Click on the Technical Support link on the bottom menu or email <PolicyEmail />. Fill out and submit the
          Technical Support form.
        </p>
        <p>Ensure the following information is on the ticket before submitting:</p>
        <PolicyList
          items={[
            "Email Address",
            "Full Name",
            "Charger Type",
            "Charger Model Number",
            "Charger Plug Type",
            "Serial Number",
            "Customer Phone Number",
            "Customer Shipping Address",
          ]}
        />
        <p>
          Write a detailed description of the problems you are experiencing with the charging station. Include photos
          or videos to help us determine the cause of the problem.
        </p>
        <p>
          The warranty claimant must produce the original purchase invoice, including the date of purchase, from
          Greenpal or an authorized reseller. Only the original purchaser of the charging station is eligible to
          receive warranty services.
        </p>
        <p>
          If Greenpal determines that the unit is defective, the defect is covered under the Warranty, and the
          Warranty for the charging station is still in effect, a replacement charger will be provided.
        </p>
        <p>
          Greenpal will provide a return shipping label for you to ship the defective unit back to our facilities. The
          defective charging station must be returned in its original shipping box or in another shipping container
          designed to prevent damage to the charging station. Greenpal will verify and inspect the returned unit.
        </p>
        <p>
          After the defective unit has been received, a replacement charger of the same model number will be sent to
          your shipping address. Greenpal will cover shipping expenses for the replacement unit. Warranty claims
          submitted within 60 days from purchase will be replaced with a new unit. Warranty claims submitted after 60
          days will be replaced with a refurbished unit.
        </p>
        <p>
          Alternatively, a replacement unit can be purchased before shipping back the defective unit. The replacement
          unit must be purchased from the Greenpal Web Store and must be the equivalent of the defective unit. The
          customer will pay the MSRP and Shipping costs of the Replacement Charger and ship the defective unit back to
          Greenpal facilities. After the defective unit is received, the cost of the replacement and shipping will be
          fully refunded to the customer. It is the responsibility of the customer to purchase the equivalent unit. If
          the defective unit is over 60 days old, the refund will be for the equivalent of a refurbished unit.
          Greenpal will not refund the difference for new units or upgrades.
        </p>

        <PolicySub title="Replacement Components and Repair Services" />
        <p>
          Replacement components of this product are not available for customer self-installation. For safety reasons
          and to maintain UL/CSA certification, these components can only be serviced or replaced by Greenpal or an
          authorized service provider.
        </p>
        <p>
          By purchasing this product, the customer acknowledges that replacement parts for self-installation will not
          be provided. Customers may contact Greenpal Support for authorized service options
        </p>

        <PolicySub title="One replacement policy" />
        <p>
          Greenpal will not provide multiple replacements to fix a recurring error. If the replacement charger incurs
          the same error as the original that was replaced, Greenpal will provide a shipping label for the second unit
          and issue a refund once the unit is received at our facilities. Greenpal agents will make the final
          determination whether the error is recurring or separate from the original error.
        </p>
      </PolicySection>

      <PolicySection title="Greenpal Post Warranty Service">
        <p>
          Greenpal offers customers Post Warranty Service. If the charger malfunctions after the Warranty has expired
          or is invalid, Greenpal will provide maintenance and repair for the following fees:
        </p>
        <div className="rounded-2xl border line-rule bg-card overflow-hidden">
          {POST_WARRANTY_FEES.map((row, i) => (
            <div
              key={row.model}
              className={`flex items-center justify-between gap-4 px-5 py-3.5 ${i > 0 ? "border-t line-rule" : ""}`}
            >
              <span className="font-semibold text-ink [html[data-theme=dark]_&]:text-sand">{row.model}</span>
              <span className="text-right">{row.fee}</span>
            </div>
          ))}
        </div>
        <p>
          These Fees do not include shipping &amp; customs expenses. The customer is responsible for shipping and
          customs including all fees and documents. A pre-paid shipping label for the return of the unit must be
          included in the box or with the shipment documents. After payment, the customer will be provided with a
          Return Authorization document which must be included with the shipment documents.
        </p>
        <p>
          The Post Warranty Service includes the installation of a new Circuit Board and complete station testing. Any
          additional repairs required for the full function of the charger will be at an additional cost. Greenpal
          will advise the customer, and an additional fee will be added. The repaired Charging Station will have a
          1-year warranty.
        </p>
        <p>
          As an alternative to the Post Warranty Service, the customer may purchase a Refurbished unit at a 20%
          discount. The customer will be responsible for the disposal of the malfunctioning unit. The Refurbished unit
          will have free shipping and has our standard 3-year warranty vs the 1-year Warranty for the repaired unit.
        </p>
        <p>
          Fill out the Technical Support form. A dedicated Greenpal technical support agent will determine your
          options and guide you through the process.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
