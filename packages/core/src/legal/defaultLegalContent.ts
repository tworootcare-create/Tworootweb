// Starting text for the Privacy Policy, Terms, Warranty and Refunds pages. Staff edit every
// point from the admin (Content > Legal pages), this is only what gets
// created the first time. Text in [square brackets] is a placeholder that
// must be replaced before launch. Have a lawyer review all of it.

export type LegalSlug = "privacy" | "terms" | "warranty" | "refunds";

export interface DefaultLegalSection {
  heading: string;
  body: string;
}

export interface DefaultLegalPage {
  slug: LegalSlug;
  title: string;
  intro: string;
  sections: DefaultLegalSection[];
}

export const LEGAL_SLUGS: readonly LegalSlug[] = [
  "privacy",
  "terms",
  "warranty",
  "refunds",
];

// Written for what the site does today: the coming soon page and its launch
// list. Extend it before the shop opens (orders, payments, delivery, sign-in).
const PRIVACY: DefaultLegalPage = {
  slug: "privacy",
  title: "Privacy Policy",
  intro:
    "This policy explains what personal information Palm & Pocket collects on this site, why, and the choices you have.",
  sections: [
    {
      heading: "Who we are",
      body: 'Palm & Pocket is a brand of Tworoot Care, A-5, Agra Road, Krishna Vatika, Jaipur, Rajasthan 302031. In this policy, "we" and "us" mean Tworoot Care.',
    },
    {
      heading: "What we collect",
      body: "- Your mobile number, when you join the launch list.\n- Where you would use our products most, if you choose to answer.\n- Your approximate city, worked out from your internet connection when you join. We do not save your IP address with your signup.\n- Which ad or link brought you here.\n- Basic usage information, such as pages visited and taps, to keep the site working and understand what is popular.",
    },
    {
      heading: "Why we use it",
      body: "- To tell you by SMS or WhatsApp when our products are out, and about launch offers.\n- To decide which products to make next.\n- To measure our ads and keep the site secure.\nWe do not sell your personal information.",
    },
    {
      heading: "Your consent",
      body: "By joining the launch list you agree to get launch news from us by SMS or WhatsApp. You can stop at any time by emailing info@palmandpocket.com with your mobile number, and we will take you off the list.",
    },
    {
      heading: "Cookies and ads",
      body: "- We keep a cookie that remembers your cookie choice.\n- Advertising cookies from Meta (Facebook and Instagram) help us measure our ads. They are on unless you choose Decline in the cookie bar.\nUnless you decline, Meta learns that you visited, whether you opened the sachet and whether you joined, along with a scrambled (hashed) copy of your mobile number when you join. We send this from your browser and from our own servers.\nOur visitor statistics (PostHog) do not use cookies.\nYou can change your choice at any time with the link at the end of this page.",
    },
    {
      heading: "Who we share it with",
      body: "Only services that help us run the site, and only what they need: hosting and database providers, SMS and WhatsApp providers that deliver our messages, visitor statistics, and Meta unless you decline. We may also share information if the law requires it. Some of these providers process data outside India.",
    },
    {
      heading: "How long we keep it",
      body: "Until you ask us to remove you, or until we no longer need it for the purposes above. After that we delete it or make it anonymous.",
    },
    {
      heading: "Your rights",
      body: "Under the Digital Personal Data Protection Act, 2023, you can:\n- Ask what personal information we hold about you.\n- Ask us to correct, complete or erase it.\n- Nominate someone to exercise these rights for you.\n- Raise a complaint about how we handle your data.\nTo do any of this, email info@palmandpocket.com.",
    },
    {
      heading: "Children",
      body: "The launch list is for people aged 18 and over. If you think a child has given us their information, email info@palmandpocket.com and we will delete it.",
    },
    {
      heading: "Changes to this policy",
      body: "When we change this policy we update the date at the top of this page.",
    },
  ],
};

const TERMS: DefaultLegalPage = {
  slug: "terms",
  title: "Terms and Conditions",
  intro:
    "These terms apply when you visit palmandpocket.com or buy from Palm & Pocket. By using the site you agree to them, so please read them.",
  sections: [
    {
      heading: "About these terms",
      body: "The website is run by Palm & Pocket (Tworoot Care), Bangalore, India. If you do not agree with these terms, please do not use the site.",
    },
    {
      heading: "Your account",
      body: "You log in with a one-time password sent to your phone or email. Keep your login details to yourself and tell us straight away at info@palmandpocket.com if you think someone else has used your account. You must give accurate information and be at least 18 years old, or use the site with a parent or guardian.",
    },
    {
      heading: "Products and prices",
      body: "We try to show our products, photos and prices accurately. Colours may look slightly different on your screen. Prices are in Indian rupees. If we spot a pricing or stock error, we may correct it or cancel an affected order and refund you in full.",
    },
    {
      heading: "Orders and payment",
      body: "An order is confirmed only when we accept it and send you a confirmation. We may decline or cancel an order, for example if an item is out of stock or we suspect misuse. Accepted payment methods and any taxes are shown at checkout.",
    },
    {
      heading: "Pre-orders",
      body: "- The first pre-order lap (Insider week) is open to Palm & Pocket Insiders only; the laps after it are open to everyone, and Insiders get their extra discount on top. A pre-order is paid in full when you order (or, when offered at checkout, by cash on delivery or part payment), and the price, discount and any gifts are shown in your bag and at checkout before you pay.\n- The pre-order discount and gifts live when you pay are locked in for that order.\n- We ship your pre-order as soon as it is ready. The expected date shown is an estimate.\n- You can cancel a pre-order any time before it ships, from My Account or by writing to us at info@palmandpocket.com. We refund the amount you paid online to your original payment method.",
    },
    {
      heading: "Shipping and delivery",
      body: "Delivery times shown at checkout are estimates, not guarantees. Delays caused by couriers, weather or other things outside our control are not our fault. Risk in the product passes to you when it is delivered.",
    },
    {
      heading: "Returns and refunds",
      body: "If something is wrong with your order, tell us at info@palmandpocket.com within 10 days of delivery. To be eligible for a return, the item must be unused and in its original packaging. Once we approve a return, we refund the amount you paid to your original payment method.",
    },
    {
      heading: "Coupons and offers",
      body: "Coupons and offers have their own conditions, such as an expiry date or minimum order value. Each coupon can be used only as described, cannot be exchanged for cash, and we may withdraw an offer at any time.",
    },
    {
      heading: "Insider codes",
      body: "If you joined the Insiders list, you get a personal Insider code. It is yours alone: it only works when you are signed in with the email or phone number you joined with, and it cannot be shared, sold or exchanged for cash. The code does not expire, but the discount it gives may change over time, and some offers may not combine with it. We may withdraw a code if it is misused.",
    },
    {
      heading: "Reviews",
      body: "If you post a review, it must be honest and about a product you actually used. Do not post anything abusive, misleading or unlawful. We may remove reviews that break these rules, and by posting you let us display your review on our site.",
    },
    {
      heading: "Our content",
      body: "Everything on this site, including the Palm & Pocket name, logo, photos, text and designs, belongs to Palm & Pocket or its licensors. You may not copy or use it for commercial purposes without our written permission.",
    },
    {
      heading: "What you must not do",
      body: "Do not:\n- Use the site for anything unlawful.\n- Try to break into the site or interfere with how it works.\n- Use automated tools to collect information from it.\n- Pretend to be someone else.",
    },
    {
      heading: "Our responsibility",
      body: "We take care to keep the site available and accurate, but we provide it as it is. To the extent the law allows, Palm & Pocket is not responsible for indirect or consequential losses, and our total responsibility for any order is limited to the amount you paid for it. Nothing here limits rights you have under Indian consumer law.",
    },
    {
      heading: "Governing law",
      body: "These terms are governed by the laws of India. Courts in Bangalore will have jurisdiction over any dispute, subject to any consumer rights that allow you to bring a claim elsewhere.",
    },
    {
      heading: "Changes to these terms",
      body: "We may update these terms from time to time. The version on this page is the one that applies when you use the site.",
    },
    {
      heading: "Contact us",
      body: "Questions about these terms? Email info@palmandpocket.com.",
    },
  ],
};

// Linked from "See what's covered" on product pages. The client's policy
// (owner, 2026-12-10); the claim form sits under it on /warranty.
const WARRANTY: DefaultLegalPage = {
  slug: "warranty",
  title: "Warranty Policy",
  intro:
    "At Palm & Pocket, we are dedicated to providing our customers with premium quality equipment and exceptional service. Our products come with a comprehensive warranty to ensure your peace of mind and satisfaction.",
  sections: [
    {
      heading: "Warranty Coverage",
      body: "We offer a standard warranty for 6 months, beginning from the date of purchase. Within this period, we cover all manufacturing defects in materials and workmanship related to the paddle's life.",
    },
    {
      heading: "What is Covered",
      body: "- Manufacturing defects in the material\n- Workmanship flaws\n- Any issues emerging from the creation process that affect the product's performance",
    },
    {
      heading: "What is Not Covered",
      body: "Our warranty does not cover damages arising from:\n- Normal wear and tear\n- Abuse or neglect\n- User modifications or unauthorized repairs\n- Natural fading of graphics over time\n- Surface texture changes due to extended use",
    },
    {
      heading: "Warranty Terms",
      body: "Palm & Pocket reserves the right to assess the condition of the paddle and determine whether the issue falls under our warranty policy.\n\nIn cases covered under our warranty, Palm & Pocket holds the discretion to either repair or replace the product.\n\nProducts that have already undergone a warranty replacement are no longer eligible for further warranty coverage.",
    },
    {
      heading: "Claim Process",
      body: "To initiate a warranty claim, please fill the form below. Our team will guide you through the steps to evaluate your claim and provide appropriate solutions.\n\nAt Palm & Pocket, your satisfaction is paramount. We are committed to ensuring that Palm & Pocket upholds its excellence. Thank you for choosing Palm & Pocket, where quality and performance go hand in hand.",
    },
  ],
};

// Consumer Protection (E-Commerce) Rules 2020: a clear cancellation, return
// and refund policy, linked from the footer (owner, 2026-12-10). Text in
// [square brackets] must be confirmed before launch.
const REFUNDS: DefaultLegalPage = {
  slug: "refunds",
  title: "Shipping, Cancellation and Refunds",
  intro:
    "How we deliver your order, how to cancel or return it, and how refunds work. Prices on the site include all taxes.",
  sections: [
    {
      heading: "Shipping and delivery",
      body: "- We deliver across India through our courier partner. Delivery charges, if any, are shown in your bag and at checkout before you pay.\n- In-stock orders are usually dispatched within 2 working days and delivered within 3 to 7 working days of dispatch, depending on your PIN code.\n- Pre-orders show their expected delivery date on the product page and at checkout. We keep you posted by email at every step.\n- You get a tracking link by email once your order ships.",
    },
    {
      heading: "Payment",
      body: "Orders are paid online at checkout (cards, UPI, net banking and wallets through Razorpay). When cash on delivery is offered, it is shown at checkout with any fee. Part payment, when offered, means you pay a small advance online to confirm the order and the rest in cash or UPI when it arrives. If the order is cancelled, or the parcel is refused at delivery and comes back to us, the advance is refunded in full to your original payment method.",
    },
    {
      heading: "Cancelling an order",
      body: "- You can cancel an order before it ships. Write to us with your order number and we cancel it and refund you in full.\n- Pre-orders can be cancelled any time before they ship, with a full refund of the amount you paid.\n- Once an order has shipped it can't be cancelled, but you can return it as described below.",
    },
    {
      heading: "Returns",
      body: "- Arrived damaged or defective? Tell us within 10 days of delivery, with your order number and a few photos, and we replace it or refund you.\n- Other returns: products marked returnable can be returned within 7 days of delivery, unused, with tags and in the original packaging. Start a return from your account, or write to us.\n- We arrange the pickup from your address.",
    },
    {
      heading: "Refunds",
      body: "Once we receive and check a returned item, or cancel an order, we refund the amount you paid to your original payment method within 5 to 7 working days. Your bank may take a few more days to show it. Free gifts that came with an order are returned with it.",
    },
    {
      heading: "Complaints",
      body: "Not happy with something? Write to us at info@palmandpocket.com or to our Grievance Officer (details below). We acknowledge every complaint within 48 hours and resolve it within one month of receiving it.",
    },
  ],
};

export const DEFAULT_LEGAL_PAGES: readonly DefaultLegalPage[] = [
  PRIVACY,
  TERMS,
  WARRANTY,
  REFUNDS,
];
