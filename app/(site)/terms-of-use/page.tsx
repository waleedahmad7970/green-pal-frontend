import type { Metadata } from "next";
import { PolicyPage, PolicySection, PolicySub, PolicyBlocks, type PolicySectionData } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that govern your use of Greenpal products and services.",
  alternates: { canonical: "https://thegreenpal.ca/terms-of-use" },
};

const INTRO: string[] = [
  "By using the Services, you affirm that you are of legal age to enter into this agreement, and you accept and are bound by these terms. You may not submit any information or use the services if you (a) do not agree to these terms, (b) are not at least 18 years of age or of legal age to form a binding contract, or (c) are prohibited from accessing or using the services by applicable law.",
  'These Terms of Service ("Terms") constitute a legally binding agreement between you and Greenpal ("Greenpal," "we," "our," or "us") and govern your access to and use of all current and future products, services, platforms, and offerings provided by Greenpal (collectively, the "Services" or "Platform"). These Terms incorporate our Privacy Policy by reference. In the event of a conflict between these Terms and the Privacy Policy with respect to a non-privacy-related matters, these Terms control.',
];

const SECTIONS: PolicySectionData[] = [
  {
    title: "1. The Greenpal Platform and Services",
    blocks: [
      { sub: "1.1 Scope." },
      '"Services" means all products, services, platforms, applications, hardware, software, kiosks, point-of-sale terminals, digital media, advertising and marketing solutions, payment and commerce services, loyalty and subscription programs, data intelligence products, and any other current or future offering made available by Greenpal under the Greenpal brand, whether accessed digitally, physically, or otherwise. Products and services launched after the Effective Date are automatically incorporated into these Terms from their launch date, unless a separate agreement is expressly provided.',
      { sub: "1.2 Eligibility." },
      "To form a binding contract under these Terms, you must have the legal capacity to do so under applicable law, which in most jurisdictions requires you to be at least eighteen (18) years of age. If you are below the age of majority in your jurisdiction, you must have the consent of a parent or legal guardian who agrees to be bound by these Terms on your behalf. Greenpal reserves the right to verify eligibility and to deny, suspend, or restrict access to any user at its sole discretion.",
      { sub: "1.3 Accounts." },
      'Certain Services require account registration ("Account"). You must provide accurate, current, and complete information and keep it updated. You are responsible for all activity under your Account and for the confidentiality of your credentials. You may not create multiple Accounts, use another person\'s Account, or re-register following termination. Greenpal may suspend, restrict, or terminate your Account at any time, with or without cause, and with or without notice, in its sole discretion. Upon termination, your license to use the Services is immediately revoked and Greenpal may retain or delete your data in accordance with our Privacy Policy and applicable law.',
      { sub: "1.4 Electronic Communications Consent." },
      "By creating an Account or using any Service, you consent to receive communications from Greenpal electronically, including by email, in-app notification, push notification, SMS (subject to separate consent where required), and through notices posted on our website. You agree that all communications we provide electronically satisfy any legal requirement that such communications be in writing. This consent applies to notices, disclosures, agreements, and other communications relating to your Account, the Services, and these Terms, including modifications to these Terms.",
    ],
  },
  {
    title: "2. Device Rentals",
    blocks: [
      { sub: "2.1 Service Description." },
      'Through the Greenpal service, Greenpal offers temporary rentals of portable charging devices ("Chargers") from physical stations deployed at various locations ("Stations"). Greenpal is not a common carrier. Chargers are provided as a convenience only. All Rental terms — including pricing, availability, duration, eligible locations, maximum rental periods, and loss or damage policies — are determined by Greenpal in its sole discretion and may vary at any time.',
      { sub: "2.2 Initiating a Rental." },
      "You may initiate a Rental through the App, text-to-rent, card-present/POS, or any other method Greenpal makes available. By initiating a Rental through any method, you agree to the pricing and terms displayed at the time of initiation. By texting to initiate a Rental, you consent to receive transactional text messages necessary to complete the Rental. Standard message and data rates may apply.",
      { sub: "2.3 SMS." },
      "By providing your phone number in connection with any Service, you agree to receive informational text messages, including transactional notifications, account alerts, and customer support messages. Message frequency varies. Message and data rates may apply. Reply HELP for help. Reply STOP to opt out of promotional messages at any time. Separate express consent is required for promotional SMS, solicited at the relevant time. Opting out of transactional SMS may limit certain Services.",
      { sub: "2.4 User Obligations." },
      "By initiating a Rental, you represent and agree that: (a) you accept the pricing and terms displayed; (b) you will inspect the Charger before use and return any defective unit immediately; (c) you will use the Charger solely for its intended purpose; (d) you are solely responsible for device compatibility; (e) you will return the Charger within the applicable period; (f) you will promptly report any damage, loss, theft, or incident; and (g) you assume all risks associated with use.",
      { sub: "2.5 Charger Functionality." },
      "Chargers are battery-powered devices subject to natural depletion. Greenpal makes no guarantee regarding charge level, charging rate, compatibility, or duration of power supply. These characteristics are inherent to battery-powered devices and do not constitute defects.",
      { sub: "2.6 Assumption of Risk." },
      "USE OF CHARGERS AND STATIONS INVOLVES INHERENT RISKS. YOU ASSUME FULL AND COMPLETE RESPONSIBILITY FOR ALL RISKS, DAMAGES, AND HAZARDS — WHETHER FORESEEABLE OR UNFORESEEABLE — ASSOCIATED WITH YOUR USE OF CHARGERS AND STATIONS, INCLUDING RISKS ARISING FROM MALFUNCTION, ENVIRONMENTAL CONDITIONS, DEVICE INCOMPATIBILITY, AND ACTS OR OMISSIONS OF ANY PARTY.",
    ],
  },
  {
    title: "3. Pricing, Payments, and Fees",
    blocks: [
      { sub: "3.1 Pricing." },
      "All pricing for Rentals and other paid Services is set by Greenpal in its sole and absolute discretion and is subject to change at any time without prior notice, except as may be required by applicable law. Pricing will be displayed at the time you initiate a transaction. By proceeding, you agree to the pricing as displayed. Greenpal may use time-based, flat-fee, dynamic, surge, tiered, subscription, promotional, event-specific, personalized, or any other pricing methodology, and may modify pricing structures at any time.",
      { sub: "3.2 Currency." },
      "Prices may be quoted in United States Dollars or local currency. Greenpal does not charge an additional currency conversion fee; however, your financial institution may apply conversion, foreign transaction, or other fees, which are solely your responsibility.",
      { sub: "3.3 Fees." },
      "Greenpal may establish and modify, at any time and in its sole discretion, any fees associated with the Services, including but not limited to: rental fees, loss fees, damage fees, late-return fees, service fees, convenience fees, subscription fees, membership fees, and any other fees Greenpal deems appropriate. The applicable fee schedule will be presented to you at or before the time of the relevant transaction. If no specific fee is presented, the default fee schedule published on our website applies. Loss and damage fees may be assessed at any time after the relevant Rental or event giving rise to the fee.",
      { sub: "3.4 Preauthorization." },
      "Greenpal may preauthorize a charge to your payment method at the time you begin a transaction, in an amount determined by Greenpal. This preauthorization will be voided and replaced with the actual charge upon completion of the transaction.",
      { sub: "3.5 Taxes." },
      "Pricing is exclusive of applicable sales, use, VAT, GST, and other government-imposed taxes and charges, which will be added where required by law. You are responsible for all applicable taxes.",
      { sub: "3.6 Subscriptions and Recurring Billing." },
      "Certain current or future Services may be offered on a subscription, membership, or recurring-payment basis. By enrolling in any recurring-payment Service: (a) you authorize Greenpal to charge your Payment Method at the applicable interval (monthly, annually, or as otherwise specified) at the then-current rate; (b) to the extent permitted by the applicable law, your subscription will automatically renew at the end of each billing period unless you cancel before the renewal date through the method specified in the applicable Service; (c) Greenpal may change subscription pricing upon reasonable notice (or such notice as required by applicable law), and your continued subscription after the price change takes effect constitutes acceptance of the new pricing; and (d) refund policies for subscription fees will be specified in the applicable Service's terms.",
      { sub: "3.7 Promotional Codes." },
      'Greenpal may issue promotional codes ("Promo Codes") subject to additional terms. Promo Codes must be used lawfully for their intended purpose, may not be duplicated or transferred, may be revoked at any time without liability, are not redeemable for cash, and are void if obtained or used fraudulently. Greenpal may reclaim discounts associated with improperly used Promo Codes.',
      { sub: "3.8 Payment Methods." },
      'You must provide a valid payment method ("Payment Method") for paid Services. By providing a Payment Method, you represent you are authorized to use it, authorize Greenpal to charge it for all applicable amounts, and agree to keep it current. Payment processing is handled by third-party processors. Greenpal does not store full payment card numbers.',
      { sub: "3.9 Disputed Charges." },
      "If you believe a charge is incorrect, you must notify Greenpal within ten (10) business days from the end of the calendar month in which the charge appeared, with sufficient information to identify the transaction. Failure to notify within this period constitutes acceptance of the charge.",
    ],
  },
  {
    title: "4. License, Data Ownership, and Acceptable Use",
    blocks: [
      { sub: "4.1 Limited License." },
      "Subject to your compliance with these Terms, Greenpal grants you a limited, revocable, non-exclusive, non-transferable, non-sublicensable license to access and use the Services solely for your personal, non-commercial use. This license does not include any right to resell, commercially exploit, create derivative works from, or extract data from the Services.",
      { sub: "4.2 Prohibited Uses." },
      "You may not: (a) violate any applicable law, regulation, or third-party right; (b) use automated tools, bots, scrapers, or similar technologies to access, monitor, or extract data from the Services; (c) introduce malicious code, viruses, worms, Trojan horses, ransomware, or any other harmful material or disruptive technology that may damage, interfere with, or compromise the integrity or security of the Services or any third-party systems; (d) use the Services or Greenpal's content to train, develop, evaluate, fine-tune, improve, or otherwise incorporate into any machine learning, artificial intelligence, or generative AI system without Greenpal's express prior written consent; (e) reproduce, sell, resell, sublicense, distribute, publicly display, publicly perform, or exploit the Services or Greenpal's content for any commercial purpose; (f) circumvent, disable, or interfere with any security, technical, or access-control feature of the Services, including through the use of VPNs, proxies, location spoofing, or similar tools to access Services or features not available in your jurisdiction; (g) access the Services from a jurisdiction where your use is prohibited by applicable law; or (h) use the Services in any manner inconsistent with the spirit or letter of these Terms; (i) remove, obscure, or alter any proprietary notices, labels, trademarks, or copyright notices displayed on or through the Services; (j) engage in any conduct that could damage, disable, overburden, or impair the Services or servers or networks connected to the Services, or interfere with any other user's ability to use and enjoy the Services.",
      { sub: "4.3 Greenpal's Data Rights." },
      "As between you and Greenpal, Greenpal exclusively owns all rights, title, and interest in and to: (a) all aggregated, de-identified, anonymized, or pseudonymized data derived from or generated through the Platform, regardless of the source of the underlying data; (b) all audience segments, behavioral models, interest profiles, analytics outputs, and other insights or derivative data products created by Greenpal using Platform data; (c) all algorithms, machine learning models, and data intelligence systems developed by Greenpal; and (d) all usage data, metadata, and operational data generated by the Platform. You hereby irrevocably assign to Greenpal any and all rights, title, and interest you may have or acquire in any of the foregoing, and agree to execute any documents reasonably requested by Greenpal to perfect or record such assignment. You acknowledge that the foregoing data, models, and outputs constitute valuable proprietary assets of Greenpal, and agree not to reverse engineer, attempt to reconstruct, or otherwise seek to derive any proprietary information from such assets. You have no ownership interest in any such data, and these rights are irrevocable and survive termination of your Account and these Terms.",
      { sub: "4.4 Intellectual Property." },
      "All Content on the Services — including text, graphics, images, video, software, and code — is owned by or licensed to Greenpal and protected by applicable intellectual property laws. All trademarks, service marks, and logos, including Greenpal, are owned by or licensed to Greenpal. Other than the limited license granted to you under Section 4.1 above, nothing in these Terms grants you any right in Greenpal's intellectual property. Greenpal reserves the right to seek injunctive or equitable relief in any court of competent jurisdiction, without the requirement to post a bond or other security, without prejudice to any other rights or remedies available to Greenpal at law or in equity, and without the necessity of proving actual damages, for any actual or threatened violation of its intellectual property rights. Your use of the Services does not grant you any rights in the Services beyond the limited license expressly set forth in these Terms. All rights not expressly granted herein are reserved by Greenpal.",
    ],
  },
  {
    title: "5. User Content, Feedback, and Copyright",
    blocks: [
      { sub: "5.1 Feedback." },
      'By providing feedback, suggestions, ideas, or other submissions ("User Submissions"), you grant Greenpal a non-exclusive, perpetual, irrevocable, royalty-free, fully paid-up, worldwide, sublicensable right to use, reproduce, modify, distribute, and exploit your User Submissions for any purpose. User Submissions are not confidential.',
      { sub: "5.2 User Content." },
      'You retain ownership of content you submit that is visible to other users ("User Content"), but you grant Greenpal an unconditional, non-exclusive, royalty-free, transferable, sublicensable, worldwide, perpetual, irrevocable license to use, display, reproduce, adapt, modify, distribute, and create derivative works from your User Content for any purpose. Greenpal may remove User Content at its sole discretion.',
      { sub: "5.3 Your Representations." },
      "You represent and warrant that (a) you own or have all necessary rights, licenses, consents, and permissions to submit, post, or otherwise make available your User Submissions and User Content through the Services, and to grant the licenses and rights described in these Terms; (b) Greenpal's and its affiliates', subsidiaries', licensors', assignees', and successors' use of your User Submissions and User Content as described herein will not infringe, misappropriate, or violate any intellectual property right, privacy right, publicity right, moral right, or any other proprietary or personal right of any third party, or violate any applicable law, regulation, or contractual obligation; (c) your User Submissions and User Content do not and will not contain any material that is false, defamatory, obscene, harassing, threatening, or otherwise unlawful; and (d) you acknowledge and agree that as between you and Greenpal, Greenpal owns all right, title, and interest in and to the Services, including all underlying technology, software, algorithms, interfaces, designs, and all intellectual property rights embodied therein, and nothing in these Terms shall be construed as transferring or granting to you any ownership interest in or to the Services or any component thereof.",
    ],
  },
  {
    title: "6. Advertising, Media, and Data Services",
    blocks: [
      { sub: "6.1 Advertising." },
      "Greenpal operates advertising and media services as a core function of the Platform. You may be presented with advertisements, sponsored content, and promotional materials from Greenpal and third-party advertisers. The manner, frequency, format, placement, and targeting of advertising is determined by Greenpal in its sole discretion and may change at any time.",
      { sub: "6.2 Data-Driven Personalization." },
      "Greenpal uses information collected through the Platform to personalize advertising, content, and experiences, and to retarget you across third-party channels, as described in our Privacy Policy. By using the Services, you acknowledge these practices.",
      { sub: "6.3 Location-Based Services." },
      "To the extent you have consented to location sharing, Greenpal may use your location data to deliver contextual advertising and promotions in real time. You may withdraw consent through your device settings.",
      { sub: "6.4 No Endorsement." },
      "Display of third-party advertising does not constitute endorsement by Greenpal. You engage with advertised products at your own risk and Greenpal has no liability for any third-party product, service, or claim.",
    ],
  },
  {
    title: "7. Third-Party Platforms",
    blocks: [
      { sub: "7.1 Third-Party Services." },
      'The Services may integrate with or link to third-party websites or platforms ("Third-Party Platforms"). Greenpal is not responsible for any Third-Party Platform\'s functionality, content, data practices, or availability. Your use of Third-Party Platforms is subject to their terms. Any separate charges or obligations that you may incur in your dealings with these third parties are your sole responsibility. We are not responsible for any such third-party websites, services or content and do not have control over any materials made available by them. Our inclusion of a link to a third-party website, services or content in the Services does not in any way imply our endorsement, advertising, or promotion of such websites, services or content or any materials made available by them. By accessing a third-party website, services or content, you accept that we do not exercise any control over such websites, services or content and have no responsibility for them. The third-party sites may collect data or solicit personal information from you. We are not responsible for the privacy policies of third-party sites, or for the collection, use or disclosure of any information these sites may collect. We encourage you to familiarize yourself with the terms of service and privacy policy applicable to any third-party website, services or content you may access. We do not warrant or endorse, do not assume, and will not have any liability or responsibility to you or any other person for any third-party products, services, content, materials or websites. Please note that the applicable third party is fully responsible for all goods and services it provides to you and for any and all damages, claims, liabilities, and costs it may cause you to suffer, directly or indirectly, in full or in part.',
      { sub: "7.2 Payment Processors." },
      "Greenpal uses third-party payment processors. By submitting payment information through the Services, you authorize Greenpal and its designated payment processor(s) to charge your selected payment method for all applicable fees. You agree to be bound by the terms of service and privacy policies of the applicable payment processor(s), which are incorporated herein by reference. Greenpal does not store, access, or control your payment credentials, which are handled directly by the payment processor(s) in accordance with their respective security and compliance standards, including PCI-DSS compliance where applicable. Greenpal is not responsible for their acts or omissions, including without limitation any failure to process a transaction, unauthorized charges, data breaches, or service interruptions attributable to such processors. Any disputes regarding payment processing should be directed to the applicable payment processor directly.",
      { sub: "7.3 Venue Partners." },
      "Stations may be deployed at third-party venues. Those venues are independent of Greenpal. Greenpal does not own, operate, manage, or control any third-party venue, and makes no representation or warranty regarding the condition, safety, accessibility, or suitability of any venue. Your interactions with venue operators, their employees, agents, or premises are solely between you and the applicable venue operator. You release Greenpal and its affiliates, officers, directors, employees, and agents from claims arising from or related to your interaction with venue operators or their premises.",
      { sub: "7.4 Partner Offers." },
      "Partner offers or co-branded services made available through the Platform may be governed by additional partner terms. Where these Terms conflict with partner terms on Greenpal-related matters, these Terms control.",
    ],
  },
  {
    title: "8. International Use and Compliance",
    blocks: [
      { sub: "8.1 Availability." },
      "The Services are available in Canada. Your use is subject to all applicable local laws. OUR SERVICES ARE NOT INTENDED FOR DISTRIBUTION TO OR USE BY ANY PERSON OR ENTITY IN ANY JURISDICTION OR COUNTRY WHERE SUCH DISTRIBUTION OR USE WOULD BE CONTRARY TO LAW OR REGULATION OR WHICH WOULD SUBJECT GREENPAL TO ANY REGISTRATION REQUIREMENT WITHIN SUCH JURISDICTION OR COUNTRY, AND THE USE OF THE SERVICE IS UNAUTHORIZED IN ANY SUCH JURISDICTION OR COUNTRY. YOU AGREE NOT TO ACCESS OR USE THE SERVICES IN ANY SUCH JURISDICTION OR COUNTRY. YOU AGREE THAT IT IS YOUR RESPONSIBILITY TO ENSURE THAT THE USE OF THE SERVICES IS LAWFUL IN THE JURISDICTION OR COUNTRY WHERE YOU ARE LOCATED.",
      { sub: "8.2 Privacy." },
      "The collection, use, and disclosure of personal information is governed by our Privacy Policy. By using the Services, you consent to the transfer of your information to the United States and other jurisdictions as described in the Privacy Policy.",
      { sub: "8.3 Export and Sanctions Compliance." },
      "You may not access or use the Services if you are located in, or a national or resident of, any country subject to comprehensive sanctions by the United States, or if you are on any applicable restricted party list. You will not export or re-export any Platform data, technology, or technical information in violation of applicable export control laws.",
    ],
  },
  {
    title: "9. Consumer Rights",
    blocks: [
      { sub: "9.1 Canada." },
      "If you are a consumer residing in Canada, your rights under applicable provincial or federal consumer protection legislation, including but not limited to the Consumer Protection Act (Quebec) and equivalent provincial statutes, are not limited by these Terms to the extent such rights cannot be waived or limited by contract.",
      { sub: "9.2 General." },
      "The carve-outs in this Section 9 override any contrary provision in these Terms as applied to residents of the identified jurisdictions. In the event of a conflict between this Section and any other Section of these Terms, this Section controls for the affected users.",
    ],
  },
  {
    title: "10. Representations, Warranties, and Disclaimers",
    blocks: [
      { sub: "10.1 Your Representations." },
      "You represent and warrant that: (a) you have legal capacity and authority to enter into these Terms; (b) your use of the Services will comply with all applicable laws; (c) all information you provide to Greenpal in connection with your registration, account, or use of the Services is and will remain accurate, current, and complete, and you will promptly update such information as necessary to maintain its accuracy; and (d) you have read, understood, and agree to be bound by these Terms and any other policies or guidelines incorporated herein by reference, including Greenpal's Privacy Policy; and (e) if you are entering into these Terms on behalf of a company or other legal entity, you represent and warrant that you have the authority to bind such entity to these Terms, and in such case \"you\" and \"your\" shall refer to such entity.",
      { sub: "10.2 Disclaimer." },
      'YOU USE THE SERVICES AT YOUR SOLE RISK. TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, THE SERVICES, CONTENT, CHARGERS, AND STATIONS ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, SECURITY, ACCURACY, OR NON-INFRINGEMENT. GREENPAL DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE, OR THAT ANY DEFECTS WILL BE CORRECTED. NO ADVICE OR INFORMATION OBTAINED FROM GREENPAL CREATES ANY WARRANTY NOT EXPRESSLY STATED HEREIN. WE MAKE NO WARRANTY REGARDING THE QUALITY, ACCURACY, TIMELINESS, TRUTHFULNESS, COMPLETENESS OR RELIABILITY OF ANY CONTENT. WE ALSO ASSUME NO RESPONSIBILITY, AND SHALL NOT BE LIABLE, FOR ANY DAMAGES TO OR VIRUS(ES) THAT MAY INFECT YOUR DEVICE (COMPUTER EQUIPMENT, CELLULAR/MOBILE PHONE OR OTHER PROPERTY). YOU ARE SOLELY RESPONSIBLE FOR IMPLEMENTING SUFFICIENT SAFEGUARD PROCEDURES AND VIRUS CHECKS. NO ADVICE, RESULTS OR INFORMATION, WHETHER ORAL OR WRITTEN, OBTAINED BY YOU FROM US OR THROUGH THE SERVICES SHALL CREATE ANY WARRANTY NOT EXPRESSLY MADE HEREIN. THESE EXCLUSIONS DO NOT APPLY TO THE EXTENT PROHIBITED BY APPLICABLE LAW, INCLUDING THE MANDATORY CONSUMER GUARANTEES REFERENCED IN SECTION 9.',
      { sub: "10.3 Service Availability." },
      "Greenpal does not guarantee continuous or uninterrupted access to the Services. Greenpal reserves the right to modify, suspend, or discontinue any Service, feature, or pricing at any time, with or without notice, and without liability except as required by applicable law.",
    ],
  },
  {
    title: "11. Limitations of Liability",
    blocks: [
      { sub: "11.1 Released Parties." },
      'You have no rights or remedies against venue operators, property owners, or other entities that control the location of any Station ("Released Parties") in connection with these Terms. You release Released Parties from all related claims.',
      { sub: "11.2 Device Damage." },
      "Greenpal is not responsible for damage to your devices or property arising from your use of the Services, Chargers, or Stations. You assume all risk associated with connecting your device to any Charger or Station, including without limitation any risk of data loss, data corruption, unauthorized access to your device, electrical damage, or other harm to your device or its contents. Greenpal makes no representation or warranty that the Chargers or Stations are free from defects, malware, or electrical irregularities that could damage your device. You are solely responsible for taking appropriate precautions before connecting your device to any Charger or Station, including backing up your data and using appropriate protective accessories. To the fullest extent permitted by applicable law, Greenpal hereby disclaims all liability for any direct, indirect, incidental, consequential, or punitive damages arising from or related to any damage to your devices or property in connection with your use of the Services, Chargers, or Stations.",
      { sub: "11.3 Exclusion of Indirect Damages." },
      'TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, GREENPAL AND ITS OFFICERS, DIRECTORS, EMPLOYEES, SHAREHOLDERS, AFFILIATES, AGENTS, LICENSEES, SUCCESSORS, ASSIGNS, AND ANY PARTY INVOLVED IN THE CREATION OR DELIVERY OF THE SERVICES ("RELEASEES") WILL NOT BE LIABLE FOR ANY INDIRECT, SPECIAL, PUNITIVE, INCIDENTAL, OR CONSEQUENTIAL DAMAGES — INCLUDING LOST PROFITS, LOST DATA, LOSS OF GOODWILL, OR BUSINESS INTERRUPTION — ARISING FROM THE SERVICES, REGARDLESS OF THE LEGAL THEORY AND WHETHER GREENPAL WAS ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.',
      { sub: "11.4 Liability Cap." },
      "TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, GREENPAL'S TOTAL AGGREGATE LIABILITY FOR ALL CLAIMS ARISING UNDER OR RELATED TO THESE TERMS WILL NOT EXCEED THE GREATER OF: (A) FIVE HUNDRED DOLLARS (USD $500.00); OR (B) THE TOTAL FEES PAID BY YOU TO GREENPAL IN THE SIX (6) MONTHS PRECEDING THE EVENT GIVING RISE TO THE CLAIM.",
      "THE LIMITATIONS OF THIS SUBSECTION SHALL APPLY TO ANY THEORY OF LIABILITY, WHETHER BASED ON WARRANTY, CONTRACT, STATUTE, TORT (INCLUDING NEGLIGENCE) OR OTHERWISE, AND WHETHER OR NOT COMPANY HAS BEEN INFORMED OF THE POSSIBILITY OF ANY SUCH DAMAGE, AND EVEN IF A REMEDY SET FORTH HEREIN IS FOUND TO HAVE FAILED OF ITS ESSENTIAL PURPOSE. YOU SPECIFICALLY ACKNOWLEDGE AND AGREE THAT YOU MAY NOT RECOVER FROM GREENPAL ANY LOSS OR DAMAGE ATTRIBUTED TO, OR AMOUNT PAID BY, ANY USER, USER'S REPRESENTATIVE, OR OTHER.",
      { sub: "11.5 Mandatory Consumer Law." },
      "The limitations in this Section 11 do not apply to the extent prohibited by applicable law, including the mandatory consumer protections referenced in Section 9. Nothing in these Terms excludes or limits Greenpal's liability for death or personal injury caused by Greenpal's negligence, for fraud or fraudulent misrepresentation, or for any other liability that cannot be excluded or limited under applicable law.",
    ],
  },
  {
    title: "12. Indemnification",
    blocks: [
      "To the fullest extent permitted by applicable law, you agree to defend, indemnify, and hold harmless Greenpal and the Releasees from all liabilities, claims, damages, losses, costs, and expenses — including damage awards, settlement amounts, and reasonable legal fees, reasonable attorneys' fees — arising from: (a) your use of the Services, including but not limited to any dispute with one or more other users of the Services; (b) your violation of these Terms; (c) your violation of any law; (d) your violation of any third-party right; (e) your User Submissions or User Content; (f) your use of Third-Party Platforms; or (g) another person's use of a Charger rented through your Account. This Section 12 does not apply to consumers in jurisdictions where consumer indemnification obligations are prohibited by applicable law (see Section 9).",
      "You acknowledge and agree that each of the Releasees has the right to assert and enforce its rights under this Section directly on its own behalf as a third party beneficiary.",
    ],
  },
  {
    title: "13. Limitation on Claims",
    blocks: [
      "To the fullest extent permitted by applicable law, any claim or cause of action arising out of or related to these Terms or the Services must be filed within one (1) year after the claim or cause of action arose, regardless of any statute of limitations to the contrary. Claims filed after this period are permanently barred. This limitation does not apply where a shorter or longer limitations period is mandated by applicable law that cannot be contractually modified.",
    ],
  },
  {
    title: "14. General Provisions",
    blocks: [
      { sub: "14.1 Modifications." },
      "Greenpal reserves the right to modify these Terms at any time and for any reason, in its sole discretion. When we make changes, we will post the revised Terms on our website and update the Effective Date. Posting on our website constitutes sufficient notice of any modification. Where required by applicable law, we will provide additional notice through one or more methods determined by Greenpal in its discretion, including website banners, in-app notifications, or communications to your Account contact information. Your continued use of the Services after the effective date of a revised version constitutes your acceptance. Where applicable law requires affirmative consent rather than continued-use acceptance, we will obtain such consent as required. Changes to pricing and payment terms will not apply retroactively to transactions already initiated.",
      { sub: "14.2 Governing Law." },
      "The UN Convention on Contracts for the International Sale of Goods does not apply. For users outside the United States, mandatory consumer protection laws of your jurisdiction of residence apply to the extent they cannot be contractually limited (see Section 9).",
      { sub: "14.3 Force Majeure." },
      "Neither party is liable for delays or failures in performance resulting from causes beyond reasonable control, including natural disasters, acts of government, pandemics, wars, civil unrest, power failures, telecommunications disruptions, cyberattacks, or acts of third parties.",
      { sub: "14.4 Entire Agreement." },
      "These Terms, together with the Privacy Policy and any additional terms applicable to specific Services, constitute the entire agreement between you and Greenpal and supersede all prior agreements, representations, and understandings.",
      { sub: "14.5 Severability." },
      "If any provision is held invalid or unenforceable, it will be modified to the minimum extent necessary or severed, and the remaining provisions continue in full force. If any provision is deemed unenforceable in a particular jurisdiction, it is modified or severed only with respect to that jurisdiction and remains in effect elsewhere.",
      { sub: "14.6 Waiver." },
      "Greenpal's failure to enforce any provision does not waive its right to do so in the future. No waiver is effective unless in writing signed by an authorized Greenpal representative.",
      { sub: "14.7 Assignment." },
      "Greenpal may assign these Terms or any rights hereunder at any time without notice, including in connection with a merger, acquisition, reorganization, or asset sale. You may not assign without Greenpal's prior written consent.",
      { sub: "14.8 Interpretation." },
      'Section headings are for reference only. "Including" and similar expressions are illustrative and non-exhaustive. These Terms will be construed without presumption against either party as drafter.',
      { sub: "14.9 Survival." },
      "All provisions that by their nature should survive termination will survive, including Sections 4.3 (Data Rights), 5 (User Content), 10 (Disclaimers), 11 (Liability), 12 (Indemnification), 13 (Limitation on Claims), and 14 (General Provisions).",
    ],
  },
];

export default function TermsOfUsePage() {
  return (
    <PolicyPage title="Terms of Use" updated="December 31, 2026">
      <section className="py-9 border-b line-rule space-y-4 font-body text-[15px] md:text-base leading-relaxed text-muted">
        {INTRO.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
      {SECTIONS.map((s, i) => (
        <PolicySection key={s.title} title={s.title}>
          <PolicyBlocks blocks={s.blocks} />
          {i === SECTIONS.length - 1 && (
            <>
              <PolicySub title="14.10 Contact." />
              <p>
                Questions about these Terms may be submitted through the{" "}
                <a href="/contact" className="font-semibold text-signal-dim hover:underline">
                  contact form on our website
                </a>
                .
              </p>
              <PolicySub title="14.11 Copyright." />
              <p>All content is Copyright © 2026, Greenpal and/or its licensors. ALL RIGHTS RESERVED.</p>
            </>
          )}
        </PolicySection>
      ))}
      <section className="py-9 space-y-2 font-body text-[15px] md:text-base text-muted">
        <p className="font-semibold">Greenpal</p>
        <p>These Terms govern all current and future Greenpal products and services.</p>
      </section>
    </PolicyPage>
  );
}
