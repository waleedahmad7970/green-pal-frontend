import type { Metadata } from "next";
import {
  PolicyPage,
  PolicySection,
  PolicyList,
  PolicyEmail,
  PolicyBlocks,
  POLICY_EMAIL,
  type PolicySectionData,
} from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Greenpal collects, uses and protects your personal information.",
  alternates: { canonical: "https://thegreenpal.ca/privacy-policy" },
};

const PHONE = "780-719-5725";
const WEBSITE = "www.thegreenpal.ca";

const CPRA_ROWS = [
  {
    category: "A. Personal Identifiers",
    data: "Name, email address, phone number, postal address, IP address, account username, device identifiers",
    purpose: "Account creation and management; platform operation; personalized marketing; targeted advertising; identity resolution; data collaboration with third-party partners",
    sold: "Shared with advertising and marketing partners for targeted advertising and audience building.",
  },
  {
    category: "B. Customer Records (Cal. Civ. Code § 1798.80)",
    data: "Payment and transaction records, purchase history, loyalty program data, account history",
    purpose: "Transaction processing; account management; personalized offers; marketing; data intelligence and analytics; data collaboration",
    sold: "Transaction and behavioral data shared with advertising and commercial partners for marketing, audience targeting, and analytics",
  },
  {
    category: "C. Protected Classification Characteristics",
    data: "Inferred demographic attributes (e.g., age range, gender) derived from behavioral and transactional data; no direct collection of protected class information stated",
    purpose: "Audience segmentation; building lookalike and modeled audiences; targeted advertising",
    sold: "Audience segment and inferred attribute data shared with media and marketing partners for campaign planning and activation",
  },
  {
    category: "D. Commercial Information",
    data: "Purchase and transaction history, products or services obtained, loyalty and promotional interactions, behavioral transaction data across all Platform products",
    purpose: "Platform operation; personalized content and offers; marketing and advertising; analytics; data intelligence; data collaboration with partners",
    sold: "Shared with advertising, marketing, and data partners for audience targeting, attribution, and campaign execution",
  },
  {
    category: "E. Internet / Network Activity",
    data: "Browsing and interaction history on the Platform; clickstream data; cookie and digital tracking data (retained up to 13 months); device identifiers",
    purpose: "Platform analytics; personalization; targeted advertising; retargeting across third-party digital channels; algorithm and model development",
    sold: "Device identifiers and behavioral data shared with advertising platforms and marketing technology providers for targeted advertising and retargeting",
  },
  {
    category: "F. Geolocation Data",
    data: "Transaction-point location, IP-based approximate location, device GPS (precise; session only, not stored persistently), proximity signals, venue-level and city/region location (retained as part of transaction record)",
    purpose: "Location-relevant features; contextual marketing triggered by proximity; venue and point-of-interest performance analytics; advertising and media functions",
    sold: "Location and proximity data used for contextual advertising and shared with commercial partners; precise GPS not stored beyond active session",
  },
  {
    category: "G. Inferences / Profiling Data",
    data: "Audience segments, modeled attributes, inferred interests, behavioral profiles, and lookalike/modeled audiences derived from Platform data",
    purpose: "Personalized content and advertising; audience activation; data collaboration; marketing automation; sharing with commercial partners for campaign planning",
    sold: "Audience segments and modeled attributes shared with media, marketing, and data partners; explicitly described as a commercial function of the Platform",
  },
];

function CpraTable() {
  const cols = [
    ["Data Collected", "data"],
    ["Purpose", "purpose"],
    ["Sold / Used for Targeted Ads", "sold"],
  ] as const;
  return (
    <div className="space-y-4 pt-2">
      {CPRA_ROWS.map((row) => (
        <div key={row.category} className="rounded-2xl border line-rule p-5">
          <p className="font-display font-semibold text-ink [html[data-theme=dark]_&]:text-sand">{row.category}</p>
          <dl className="mt-3 grid gap-3 md:grid-cols-3 text-sm">
            {cols.map(([label, key]) => (
              <div key={key}>
                <dt className="font-semibold text-signal-dim">{label}</dt>
                <dd className="mt-1">{row[key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

const SECTIONS_BEFORE_TABLE: PolicySectionData[] = [
  {
    title: "1. About This Policy",
    blocks: [
      { sub: "1.1 Who We Are." },
      'Greenpal ("Greenpal," "we," "our," or "us") is a technology and media company.',
      'This Privacy Policy ("Policy") applies to our connected portfolio of consumer products, hardware platforms, advertising and media solutions, data intelligence services, and related consumer and business offerings, all under the Greenpal brand, and other websites and services that direct to this Policy. References to "Greenpal," "we," "our," or "us" in this Policy refer to Greenpal, its affiliates and subsidiaries.',
      { sub: "1.2 The Greenpal Platform." },
      'The "Platform" means every service, application, website, hardware device, kiosk, point-of-sale terminal, digital media channel, data service, advertising solution, and any other product or service that Greenpal operates or that references this Policy, including products and services launched after the Effective Date of this Policy that direct to this Policy.',
      { sub: "1.3 Scope and Acceptance." },
      'This Policy applies to all individuals who use, access, or interact with any part of the Platform. By using any part of the Platform, you acknowledge that you have read and understood this Policy. This Policy along with the Terms of Service constitute a binding "Agreement" established by and between you and Greenpal. Your continued use of any part of the Platform following any modification to this Policy constitutes your acceptance of the Policy as modified. The most current version of this Policy is always available on our website and is identified by its Effective Date.',
      "New products, services, and business lines launched under the Greenpal brand after the Effective Date of this Policy are automatically covered by this Policy from the date they launch, unless we provide a separate supplemental notice at launch.",
      { sub: "1.4 Contact." },
      `For any privacy questions, rights requests, or concerns, please submit a request to ${POLICY_EMAIL}. Jurisdiction-specific contact instructions are set forth in Section 10 of this Policy.`,
    ],
  },
  {
    title: "2. Information We Collect",
    blocks: [
      'When you visit or use our Platform, we collect any information that identifies, relates to, describes, references, is reasonably capable of being associated with, or could reasonably be linked, directly or indirectly, with a particular consumer, household, or device ("personal information"). You may also voluntarily provide your personal information in the course of interacting with our Platform.',
      { sub: "2.1 Information You Provide." },
      "When you register, transact, communicate with us, enter a promotion, or otherwise engage with any part of the Platform, you may provide the following categories of information:",
      {
        list: [
          "(a) Contact and identity information, including name, phone number, and email address;",
          "(b) Account credentials and authentication information;",
          "(c) Payment and billing information, which is processed by our third-party payment service providers — we do not store full payment card numbers or equivalent sensitive payment credentials;",
          "(d) Communications, correspondence, survey responses, and user-generated content; and",
          "(e) Any other information you choose to provide through any Platform interaction.",
        ],
      },
      { sub: "2.2 Information Collected Automatically." },
      "When you interact with any part of the Platform — across any of our digital, physical, or transactional touchpoints — we and our technology partners automatically collect the following categories of information:",
      {
        list: [
          "(a) Transaction and Usage Data. Records of all transactions, interactions, and events occurring through the Platform, including date, time, duration, frequency, transaction identifiers, device or terminal used, location of the transaction, amounts, promotional codes or incentives applied, and any other operational metadata associated with a Platform interaction. This includes all transactions made through any current or future Greenpal product or service.",
          "(b) Location Information. We collect location data at multiple levels of precision: (i) general location derived from IP address or network signals, indicating your approximate city or region; (ii) transaction-point location associated with any device, kiosk, terminal, or installation through which you interact with the Platform; (iii) precise device location, where you have granted location permission through your device settings; and (iv) proximity signals, where you have consented, derived from geofencing, beacons, or other proximity technologies that indicate your presence near a location of interest.",
          "(c) Behavioral, Interest, and Inference Data. We observe, record, and derive information about your behavior, preferences, habits, and likely interests based on how you interact with the Platform over time. This includes engagement patterns, content interactions, responses to promotions and offers, product usage patterns, and attributes inferred from the combination of your transaction, location, and usage data. We may derive segments, scores, or modeled attributes based on this data.",
          "(d) Device and Technical Information. Information about the devices and technologies you use to access the Platform, including IP address, advertising identifiers (such as mobile ad IDs), device type and model, operating system, browser type, network provider, and related technical parameters.",
          "(e) Communications and Engagement Data. Information about your interactions with our communications, including whether you opened a message, engaged with content, or responded to an offer or advertisement.",
        ],
      },
      { sub: "2.3 Information From Third Parties." },
      "We may receive information about you from third-party sources — including data providers, analytics companies, advertising technology partners, platform partners, and other service providers — and combine it with information we already hold about you. We use this combined data for all purposes described in this Policy.",
      { sub: "2.4 Cookies and Tracking Technologies." },
      "We and our technology partners use cookies, pixel tags, software development kits (SDKs), and similar tracking technologies across our digital properties to collect device and activity information for the purposes described in this Policy. Upon accessing our digital properties, you will be presented with choices regarding non-essential tracking technologies where required by applicable law. You may also manage preferences through your browser and device settings.",
      { sub: "2.5 Information We Do Not Collect." },
      "We do not collect full payment card numbers or equivalent sensitive payment credentials, government-issued identification numbers, or health or medical information.",
      { sub: "2.6 The California Privacy Rights Act (CPRA) Categories of Personal Information." },
      "The following table identifies the categories of personal information we have collected in the preceding twelve (12) months. For each category, we identify the purpose for which such information is collected and whether it has been disclosed to third parties for a business purpose or sold or shared for cross-context behavioral advertising purposes.",
    ],
  },
];

const SECTIONS_AFTER_TABLE: PolicySectionData[] = [
  {
    title: "3. How We Use Your Information",
    blocks: [
      "We may use the personal information for one or more of the purposes set forth below. We will use information for additional purposes that are compatible with those described herein, to the extent permitted by applicable law.",
      { sub: "3.1 Providing and Operating the Platform." },
      "We use information to enable, process, and fulfill transactions and interactions across all parts of the Platform; to create, verify, and manage accounts; to send transactional and service-related communications; to provide customer support; and to maintain the security, reliability, and integrity of the Platform.",
      { sub: "3.2 Personalization, Marketing, and Advertising." },
      "Marketing and advertising are core functions of the Greenpal Platform. We use information to:",
      {
        list: [
          "(a) Deliver personalized content, offers, and promotions across the Platform and through our communications channels, based on your profile, behavior, transaction history, and inferred interests;",
          "(b) Serve and optimize advertising to you within and beyond the Platform, including through third-party digital media channels and programmatic advertising technology;",
          "(c) Trigger contextual marketing and promotional communications based on your location, proximity to points of interest, or your behavior at the time of a Platform interaction;",
          "(d) Retarget you with relevant messaging across digital channels, including through the use of your contact information and device identifiers on third-party advertising and marketing platforms;",
          "(e) Build and activate audience segments based on behavioral, transactional, locational, and interest data derived from your use of the Platform;",
          "(f) Develop lookalike or modeled audiences for marketing activation;",
          "(g) Measure, attribute, and report on the performance of marketing and advertising campaigns; and",
          "(h) Operate advertising, media, and data intelligence services as commercial functions of the Platform.",
        ],
      },
      { sub: "3.3 Data Intelligence and Analytics." },
      "We use information to analyze patterns of use, behavior, and engagement across the Platform; to develop, train, and improve algorithms, models, and machine learning systems; to generate aggregated, de-identified, or pseudonymized insights about audience behavior and market trends; and to support business intelligence, product development, and strategic planning.",
      { sub: "3.4 Data Collaboration and Platform Integrations." },
      "As a technology and media company, we leverage a range of data collaboration techniques and platform integrations. This includes, without limitation:",
      {
        list: [
          "(a) Uploading and synchronizing Platform data with third-party software platforms, data management systems, customer data platforms, marketing automation systems, and advertising technology infrastructure;",
          "(b) Participating in privacy-compliant data collaboration programs — including clean room environments, data co-ops, and identity resolution frameworks — in which information is processed in controlled environments to generate marketing and analytical outputs;",
          "(c) Enabling data matching, enrichment, and identity resolution through industry-standard techniques and technology providers;",
          "(d) Integrating Platform data with partner or vendor systems for joint analysis, campaign execution, or product development purposes; and",
          "(e) Leveraging Platform data through any other collaboration methodology that achieves a lawful business purpose consistent with this Policy.",
        ],
      },
      { sub: "3.5 Product Development and Innovation." },
      "We use information to research and develop new products, services, features, and business lines; to conduct user research, surveys, and testing programs; and to integrate data from new Greenpal products into the Platform data ecosystem as those products launch.",
      { sub: "3.6 Communications." },
      "We use information to send promotional and marketing communications by email, SMS (where separately consented), push notification, in-app message, and other channels; to administer contests, loyalty programs, incentives, and special offers; and to personalize communications based on your profile, behavior, and inferred interests.",
      { sub: "3.7 Safety, Security, and Legal Compliance." },
      "We use information to prevent, detect, and address fraud, abuse, and violations of our Terms of Service; to enforce our agreements and exercise our legal rights; and to comply with applicable laws, regulations, and legal process in all markets where we operate.",
      { sub: "3.8 Legal Bases for Processing." },
      "We process your information on the following legal bases: (a) performance of our contract with you, to the extent processing is necessary to provide Platform services and manage your account; (b) our legitimate interests as a technology and media company, including in developing and monetizing our data intelligence capabilities, subject to your applicable rights; (c) your consent, for processing that requires it under applicable law, including precise location collection, certain advertising uses, and SMS marketing — consent may be withdrawn at any time without affecting the lawfulness of prior processing; and (d) compliance with legal obligations.",
    ],
  },
  {
    title: "4. How We Share and Disclose Information",
    blocks: [
      "We may share de-identified, aggregated, or pseudonymized information without restriction, as such information does not constitute personal information. We share identifiable personal information in the following circumstances.",
      { sub: "4.1 Within the Greenpal Platform." },
      "Greenpal operates the Platform as a single, integrated business. Information collected through any part of the Platform is accessible to and usable across all current and future Greenpal business functions — including technology, media, advertising, and data intelligence — for all purposes described in this Policy.",
      { sub: "4.2 Service Providers and Technology Partners." },
      "We share information with companies that perform services for or on our behalf, including cloud computing, data storage and processing, payment processing, messaging, analytics, advertising technology, identity resolution, marketing automation, and customer data platform operations. Service providers are authorized to use information only as directed by Greenpal.",
      { sub: "4.3 Advertising, Marketing, and Data Partners." },
      "We share information — including contact information, device identifiers, behavioral data, audience segment data, and inferred interest data — with advertising platforms, media companies, marketing technology providers, data intelligence firms, and other commercial partners for the purposes of executing advertising campaigns, audience targeting, audience extension, data enrichment, measurement, attribution, and related commercial activities. Such sharing may include, without limitation:",
      {
        list: [
          "(a) Uploading contact information or device identifiers to third-party advertising and marketing platforms for targeted advertising and campaign measurement;",
          "(b) Making audience segments or modeled attributes available to media and marketing partners for campaign planning and activation;",
          "(c) Participating in data matching and identity resolution programs operated by third-party technology providers;",
          "(d) Contributing Platform data to collaborative analytical environments; and",
          "(e) Sharing aggregated or de-identified audience insights with commercial partners.",
        ],
      },
      'Where such sharing constitutes "selling" or "sharing" personal information for cross-context behavioral advertising under applicable law, the opt-out rights described in Section 9 of this Policy apply.',
      { sub: "4.4 Business Partners and Venue Operators." },
      "We may share information with partners, venue operators, retailers, and other third parties with which we have a commercial relationship, for purposes including joint marketing, co-branded programs, audience analytics, and operational coordination.",
      { sub: "4.5 Legal and Safety Disclosures." },
      "We may disclose information where required by law or legal process; to protect the rights, property, or safety of Greenpal, our users, or the public; to detect and prevent fraud; or to enforce our agreements.",
      { sub: "4.6 Corporate Transactions." },
      "In connection with a merger, acquisition, financing, reorganization, asset sale, or similar transaction, information may be transferred as a business asset. We will provide notice of any such transfer as required by applicable law.",
      { sub: "4.7 With Your Consent." },
      "We may share your information with additional parties where you have provided consent. Consent may be withdrawn at any time, though withdrawal does not affect prior disclosures made in reliance on that consent.",
    ],
  },
  {
    title: "5. Consent",
    blocks: [
      { sub: "5.1 How We Obtain Consent." },
      "Where consent is required under applicable law for a particular use or disclosure, we collect it through a clear and affirmative mechanism — such as a checkbox, toggle, or other consent interface — presented at the relevant point of interaction. Consent to advertising, marketing, and data collaboration uses is entirely voluntary and separate from any consent required to receive the core service. Declining these consents does not affect your ability to use the Platform's primary features.",
      { sub: "5.2 SMS and Telemarketing." },
      "We send promotional SMS messages only where we have obtained your prior express written consent in compliance with the Telephone Consumer Protection Act (TCPA) in the United States, the Canadian Anti-Spam Legislation (CASL) in Canada, and equivalent requirements in other markets. SMS consent is obtained through a standalone opt-in, separate from all other consent mechanisms. You may opt out of promotional SMS at any time by replying STOP to any promotional message.",
      { sub: "5.3 Location-Based Features." },
      "Precise location and proximity-based features require consent through your device's operating system permissions. You may grant or revoke location permission at any time through your device settings without affecting your ability to use other parts of the Platform.",
      { sub: "5.4 Withdrawing Consent." },
      "You may withdraw consent for any consent-based use at any time by contacting us or using the controls described in Section 9. Withdrawal of consent does not affect the lawfulness of any processing that occurred prior to withdrawal.",
    ],
  },
  {
    title: "6. Location Data and Proximity Features",
    blocks: [
      "Location information — including transaction-point data, IP-based approximate location, device GPS, and proximity signals — is a core data type within the Platform. We use location data to provide location-relevant features and experiences, to deliver contextual marketing and promotions, to analyze venue and point-of-interest performance, to support our advertising and media functions, and for any other purpose described in this Policy.",
      "Precise GPS coordinates are used for real-time feature delivery and are not stored persistently beyond the active session. Venue-level and city or region location data associated with transactions is retained as part of the transaction record in accordance with Section 8.",
    ],
  },
  {
    title: "7. Integrated Platform Ecosystem",
    blocks: [
      "The Platform is designed to grow. New products, services, and business lines launched under the Greenpal brand after the Effective Date of this Policy are automatically incorporated into this Policy from the date they launch, unless we provide a separate supplemental notice. Transaction data, usage data, behavioral signals, and other information collected through any new Greenpal product will be integrated into our unified data environment and used for all purposes described in this Policy — including advertising, marketing, data intelligence, and data collaboration — without requiring a separate policy update.",
      "This design reflects our intent to operate the Platform as a unified ecosystem. Your acceptance of this Policy covers all current and future Greenpal products and services to the fullest extent permitted by applicable law.",
    ],
  },
  {
    title: "8. Data Retention",
    blocks: [
      "We retain personal information only for so long as necessary to fulfill the purposes described in this Policy, to comply with our legal obligations, and to resolve disputes and enforce our agreements. Retention periods by category are as follows:",
      {
        list: [
          "(a) Account and identity data: for the duration of your account plus seven (7) years;",
          "(b) Transaction and usage data across all Platform products: for the duration of your account plus seven (7) years;",
          "(c) Behavioral, interest, and audience data: up to twenty-four (24) months from your last Platform interaction, after which such data is deleted or de-identified;",
          "(d) Precise GPS location data: not stored persistently; deleted upon session end;",
          "(e) Venue-level and city-level location data: retained as part of the transaction record per subsection (b) above;",
          "(f) Marketing consent records: for the duration of your account plus three (3) years;",
          "(g) SMS marketing consent records: four (4) years from the date of opt-in;",
          "(h) Cookie and digital tracking data: up to thirteen (13) months from collection; and",
          "(i) Legal hold and compliance records: as required by applicable law or litigation hold.",
        ],
      },
      "We apply data minimization principles and periodically review our retention practices to ensure information is not held longer than necessary.",
    ],
  },
  {
    title: "9. Your Controls and Choices",
    blocks: [
      "The following controls are available to all users regardless of location, in addition to any jurisdiction-specific rights described in Section 10.",
      { sub: "9.1 Marketing Communications." },
      "You may opt out of marketing communications at any time by: (a) using the unsubscribe link in any marketing email; (b) replying STOP to any promotional text message; (c) adjusting push notification settings in your device's operating system; or (d) adjusting in-app notification preferences within the Platform application.",
      { sub: "9.2 Opt Out of Sale or Sharing for Targeted Advertising." },
      "To opt out of the sale or sharing of your personal information for cross-context behavioral or targeted advertising purposes:",
      {
        list: [
          `(a) Submit a request to ${POLICY_EMAIL}; or`,
          "(b) Where applicable, we honor the Global Privacy Control (GPC) browser signal as a valid opt-out from sale and sharing for users in applicable jurisdictions.",
        ],
      },
      { sub: "9.3 Location Controls." },
      `You may withdraw precise location permission at any time through your device operating system settings. To opt out of proximity or geofencing-based communications, submit a request to ${POLICY_EMAIL}.`,
      { sub: "9.4 Industry Opt-Out Tools." },
      "Additional opt-out tools are available through the following industry resources: the Digital Advertising Alliance at aboutads.info/choices (and the AppChoices mobile app at youradchoices.com/appchoices); the Network Advertising Initiative at networkadvertising.org/choices; and the European Interactive Digital Advertising Alliance at youronlinechoices.eu.",
      { sub: "9.5 Your Privacy Rights." },
      "You have the following privacy rights:",
      {
        list: [
          "Right to Confirm. You may confirm whether we are processing your personal information and, in some states, obtain additional information about our processing practices.",
          "Right to Access. You may request access to the specific pieces and categories of personal information we have collected about you, the sources from which it was collected, the purposes for which it is used, and the categories of third parties with whom it has been shared.",
          "Right to Delete. You may request that we delete personal information we have collected about you. Please note that this right is subject to certain exceptions under applicable law — for example, we may be required to retain certain information to comply with legal obligations (such as TCPA consent records), complete transactions, or fulfill other permitted purposes.",
          "Right to Correct. You may request that we correct inaccurate personal information we hold about you, taking into account the nature of the information and the purposes for which it is processed.",
          "Right to Data Portability. You may request a copy of the personal information you have provided to us in a portable, readily usable format that allows you to transmit the information to another entity without hindrance, where technically feasible.",
          "Right to Opt-Out of Sale or Sharing / Targeted Advertising. Please see subsection 9.2 above.",
          "Right to Opt-Out of Profiling. You may request to stop processing your personal information for profiling purposes in furtherance of decisions that produce legal or similarly significant effects concerning you — such as decisions affecting your access to financial services, housing, employment, or insurance. Please note that we do engage in profiling and audience segmentation for advertising and marketing purposes; however, we do not use profiling to make decisions that produce legal or similarly significant effects on individuals within the meaning of applicable law.",
          "Right to Limit Use of Sensitive Personal Information. Depending on your state, you may have the right to either opt out of, or require us to obtain your consent before, processing sensitive personal information — such as precise geolocation, health data, or biometric information. Where we collect sensitive personal information (including precise geolocation data), we obtain required consent and process it only for the purposes described in this Policy.",
          `Right to Appeal. This right provides you with the opportunity to appeal a decision made by us in connection with a rights request. To submit an appeal, please contact us at ${POLICY_EMAIL} with the subject line "Privacy Rights Appeal."`,
        ],
      },
    ],
  },
  {
    title: "10. Jurisdiction-Specific Rights",
    blocks: [
      "Depending on where you live, you may have additional rights under local law. The following provisions apply to residents of the identified jurisdictions.",
      { sub: "10.1 United States." },
      "(a) California — CCPA / CPRA. If you are a California resident, you have the following rights:",
      {
        list: [
          "Right to Know: You may request that we disclose the categories and specific pieces of personal information we have collected about you, the sources, purposes, and categories of third parties with whom it has been shared.",
          "Right to Correct: You may request that we correct inaccurate personal information we hold about you.",
          "Right to Delete: You may request that we delete personal information we have collected about you, subject to certain exceptions under applicable law.",
          `Right to Opt Out of Sale or Sharing: We sell and share personal information as described in Section 4 of this Policy, including contact information, device identifiers, behavioral data, and audience segment data shared with advertising platforms, media companies, and data intelligence partners for targeted advertising and cross-context behavioral advertising purposes. You have the right to opt out of such sale or sharing. To exercise this right, please contact us at ${POLICY_EMAIL} or use the opt-out mechanism described in Section 9 of this Policy.`,
          "Right to Limit Use of Sensitive Personal Information: To the extent we process sensitive personal information as defined under the CPRA — including precise geolocation data — you have the right to limit such processing to purposes permitted by law.",
          "Right to Non-Discrimination: We will not discriminate against you for exercising your privacy rights.",
        ],
      },
      { sub: "California Do Not Track Disclosures" },
      '"Do Not Track" is a browser setting that can send a signal indicating that you do not wish your online activity to be tracked. As there are currently no agreed-upon standards for DNT signals or how to respond to them, our system does not support and cannot act on DNT signal headers that we may receive.',
      { sub: 'California\'s "Shine the Light" Law' },
      `California Civil Code Section 1798.83 permits California resident users to request certain information regarding our disclosure of personal information to third parties for their direct marketing purposes. To make such a request, please contact us at ${POLICY_EMAIL}.`,
      "We honor the Global Privacy Control (GPC) browser signal as a valid opt-out from sale and sharing for California residents. We sell and share the following categories of personal information for cross-context behavioral advertising: identifiers, device information, internet or electronic network activity, geolocation data, and inferences derived from such data. We will acknowledge requests within ten (10) business days and respond within forty-five (45) days, extendable by an additional forty-five (45) days with notice. Authorized agents may submit requests with appropriate proof of authorization.",
      "(b) Other U.S. States. Residents of Colorado, Connecticut, Virginia, Texas, Oregon, Montana, Nebraska, New Hampshire, New Jersey, Delaware, Iowa, Minnesota, Maryland, Indiana, Kentucky, Rhode Island, Tennessee, and any other U.S. state with a comprehensive consumer privacy law in effect have rights under their respective state laws, including rights to access, correct, delete, and opt out of targeted advertising and profiling. We will respond to requests within the timeframes required by applicable state law and honor all available appeal rights.",
      { sub: "10.2 Canada." },
      "Our processing of personal information about Canadian residents is governed by the Personal Information Protection and Electronic Documents Act (PIPEDA) and applicable provincial privacy legislation, including Quebec's Act respecting the protection of personal information in the private sector (Law 25). We collect, use, and disclose personal information with knowledge and appropriate consent, and only for purposes a reasonable person would consider appropriate in the circumstances. You have the right to access and request correction of your personal information, to withdraw consent for non-essential uses, and to file a complaint with the Office of the Privacy Commissioner of Canada at priv.gc.ca. Quebec residents have additional rights including rights related to automated decision-making and de-indexing. In the event of a breach posing a real risk of significant harm, we will notify affected individuals and applicable authorities as required by law.",
      { sub: "10.3 United Kingdom." },
      "Our processing of personal data about UK residents is governed by the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. UK residents have rights of: access; rectification; erasure; restriction of processing; data portability; objection (including to direct marketing and profiling); rights in relation to automated decision-making; and the right to withdraw consent at any time without affecting the lawfulness of prior processing. You may lodge a complaint with the Information Commissioner's Office at ico.org.uk. International transfers from the UK use UK-approved Standard Contractual Clauses or another lawful transfer mechanism recognized under UK law.",
      { sub: "10.4 European Union and EEA." },
      "EU and EEA residents have all rights described for UK residents in Section 10.3, exercisable under EU GDPR.",
      {
        list: [
          "Access. You may ask Greenpal to provide you with a copy of the personal information it maintains about you, including a machine-readable copy of the personal information that you have directly provided to Greenpal, and request certain information about its processing.",
          "Rectification. You may ask Greenpal to update and correct inaccuracies in your personal information. You may also ask Greenpal to complete information you believe is incomplete.",
          "Erasure. You may ask Greenpal to anonymize or delete your personal information, under certain conditions.",
          "Restrict Processing. You may request that Greenpal restrict the processing of your personal information, under certain conditions.",
          "Object to Processing. You may object to Greenpal's processing of your personal information, under certain conditions.",
          "Data Portability. You may request that Greenpal transfer the personal information it has collected to another organization, or directly to you, under certain conditions.",
          "Consent Withdrawal. You may withdraw any consent you previously provided to Greenpal regarding the processing of your personal information at any time and free of charge. Greenpal will apply your preferences going forward. This will not affect the lawfulness of any processing carried out prior to your withdrawal of consent.",
          "Right Not to Be Subject to Automated Individual Decision-Making. You have the right not to be subject to a decision based solely on automated processing (including profiling) that produces legal effects concerning you or similarly significantly affects you.",
        ],
      },
      `If you would like to exercise any of these rights, please contact Greenpal at ${POLICY_EMAIL} or using the contact details at the end of this Policy.`,
      "You may lodge a complaint with your national supervisory authority. We hope that we can resolve any query or concern you raise about our use of your personal information. If you are an EEA or EU resident and wish to report a complaint or if you feel that Greenpal has not addressed your concern in a satisfactory manner, you have the right under the GDPR to lodge a complaint with a supervisory authority, including in your country of residence, place of work, or where you believe an incident took place.",
      "The EU Commission has a list of supervisory authorities here: http://ec.europa.eu/justice/article-29/structure/data-protection-authorities/index_en.htm.",
      "Greenpal relies on various legal bases to process your personal information, including:",
      {
        list: [
          "Consent. You may have consented to the use of your personal information, for example to receive electronic marketing communications from Greenpal or for the use of certain cookies. Consent can be withdrawn at any time. Withdrawal of consent will not affect the lawfulness of any processing carried out prior to such withdrawal.",
          "Contract. Greenpal needs your personal information to provide you with its Services, to complete your requested transactions, and to respond to your inquiries.",
          "Legal obligation. Greenpal may also process your personal information when necessary to protect your vital interests or those of another individual. Greenpal may use your personal information as reasonably necessary to assess and ensure compliance with applicable laws, legal requirements, and company policies; to protect its assets or to investigate or defend against any claims of illegality or wrongdoing (including to obtain legal advice or to establish, exercise, or defend legal rights); and in response to a court order or judicial or other government subpoena or warrant.",
          "Legitimate interests. Greenpal or a third party may have a legitimate interest in using your personal information, such as preventing fraud or promoting Greenpal's events and programs. Greenpal only relies on this legal basis where such legitimate interests are not overridden by your interests or your fundamental rights and freedoms. Processing for advertising and audience profiling purposes is conducted on the basis of consent under Article 6(1)(a) of the GDPR.",
        ],
      },
    ],
  },
  {
    title: "11. International Data Transfers",
    blocks: [
      "Greenpal operates globally. Your information may be transferred to, stored in, and processed in the United States and in any other country where we or our service providers and partners maintain operations. Data protection standards in those jurisdictions may differ from those applicable in your home jurisdiction. By using the Platform, you acknowledge this transfer. Where required by applicable law, International transfers from the EU and EEA are made using European Commission Standard Contractual Clauses (SCCs) or another lawful transfer mechanism recognized under EU law.",
    ],
  },
  {
    title: "12. Data Security",
    blocks: [
      "We implement administrative, technical, and physical security measures proportionate to the sensitivity of the information we process, including access controls, authentication requirements, encryption in transit, and security monitoring. Access to personal information is limited to personnel and systems that require it to fulfill the purposes described in this Policy. In the event of a personal data breach, we will notify affected individuals and applicable regulatory authorities as required by law.",
    ],
  },
  {
    title: "13. Minors",
    blocks: [
      "We do not knowingly collect, use for advertising purposes, sell, or share the personal information of individuals we know to be under the age of thirteen (13), or under the age of sixteen (16) for advertising and profiling purposes in jurisdictions where that higher threshold applies. If we become aware that we have inadvertently collected personal information from an individual below the applicable minimum age, we will delete such information promptly. We do not sell or share the personal information of individuals below the applicable minimum age for any advertising purpose under any circumstances.",
    ],
  },
  {
    title: "14. Third-Party Links and Services",
    blocks: [
      "The Platform may link to or integrate with third-party websites, applications, and services that are not operated by Greenpal. This Policy does not apply to those third-party services, and we are not responsible for their privacy practices. We encourage you to review the privacy notices of any third-party services you access through the Platform.",
    ],
  },
  {
    title: "15. Submitting a Privacy Request",
    blocks: [
      `To exercise any right described in this Policy — including rights of access, correction, deletion, opt-out, or data portability — please submit a request via email to ${POLICY_EMAIL}.`,
      "Your request should include sufficient information to identify you, such as the name and phone number or email address associated with your account, and should specify the jurisdiction whose law you are relying on. Please do not include payment card numbers, government identification numbers, or other sensitive credentials in your request.",
      "We will verify your identity before processing any request and will respond within the timeframe required by applicable law — generally thirty (30) to forty-five (45) days from the date of receipt, with extensions available upon notice where permitted by law.",
      "If you wish to submit a verifiable consumer request on behalf of another individual, we will also need sufficient information to verify that the individual is the person about whom we collected personal information and that you are authorized to submit the request on their behalf. For requests to know, access, correct or delete personal information, we may ask you to provide sufficient evidence to show that you have provided the authorized agent signed permission to act on your behalf, verified your own identity directly with us pursuant to the instructions set forth in this Privacy Policy, and directly confirmed with us that you provided the authorized agent permission to submit the request on your behalf.",
    ],
  },
  {
    title: "16. Modifications to This Policy",
    blocks: [
      "Greenpal reserves the right to modify, amend, or replace this Policy at any time and for any reason, in its sole discretion. When we make changes, we will post the revised Policy on our website and update the Updated Date at the top of this document. The most current version of this Policy is always available on our website, and posting constitutes sufficient notice of any modification.",
      "Where required by applicable law, we will provide additional notice of material changes through one or more of the following methods, as determined by Greenpal in its discretion: a notice posted on our website; a notification within the Platform or App; a communication to the contact information associated with your account; or any other means we deem appropriate under the circumstances. The timing, format, and method of any such additional notice will be determined by Greenpal in compliance with the minimum requirements of applicable law in the relevant jurisdiction.",
      "Your continued use of any part of the Platform after the effective date of a revised Policy constitutes your acceptance of the Policy as modified. If you do not agree to the revised Policy, you should discontinue your use of the Platform. Where applicable law requires affirmative consent to material changes rather than continued-use acceptance, we will obtain such consent as required.",
      "You are responsible for reviewing this Policy periodically to remain informed of any changes. Your continued use of the Platform following any modification confirms your acknowledgment of and agreement to the modified Policy.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy" updated="December 31, 2026">
      {SECTIONS_BEFORE_TABLE.map((s, i) => (
        <PolicySection key={s.title} title={s.title}>
          <PolicyBlocks blocks={s.blocks} />
          {i === SECTIONS_BEFORE_TABLE.length - 1 && <CpraTable />}
        </PolicySection>
      ))}
      {SECTIONS_AFTER_TABLE.map((s) => (
        <PolicySection key={s.title} title={s.title}>
          <PolicyBlocks blocks={s.blocks} />
        </PolicySection>
      ))}
      <PolicySection title="17. Contact Information">
        <p>
          If you have any questions or comments about this Privacy Policy, the ways in which we collect and use your
          information, your choices and rights regarding such use, or wish to exercise your rights, please do not
          hesitate to contact us at:
        </p>
        <PolicyList
          items={[
            <>Phone: <a href={`tel:+1${PHONE.replace(/-/g, "")}`} className="font-semibold text-signal-dim hover:underline">{PHONE}</a></>,
            <>Website: <a href="https://www.thegreenpal.ca" className="font-semibold text-signal-dim hover:underline">{WEBSITE}</a></>,
            <>Email: <PolicyEmail /></>,
          ]}
        />
        <p>Greenpal</p>
        <p>This Policy governs all current and future Greenpal products and services.</p>
      </PolicySection>
    </PolicyPage>
  );
}
