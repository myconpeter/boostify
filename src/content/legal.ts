/**
 * Legal documents shown in the PDF-style viewer.
 *
 * The layout and section structure follow the reference. The operator's
 * identity is deliberately a placeholder: these documents state who controls
 * users' data and who is bound by the terms, so they must name the real
 * operator of THIS platform. Replace LEGAL_ENTITY before any public launch and
 * have counsel review every section.
 */
export const LEGAL_ENTITY = {
  name: "[Operator legal name]",
  short: "Atom Quantum Vault",
  address: "[Registered address]",
  privacyEmail: "[privacy contact email]",
  legalEmail: "[legal contact email]",
  jurisdiction: "[governing jurisdiction]",
};

export type LegalBlock = { h?: string; p?: string; list?: string[] };
export type LegalDoc = {
  slug: string;
  title: string;
  heading: string;
  effective: string;
  intro: string[];
  pages: LegalBlock[][];
};

const E = LEGAL_ENTITY;

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    heading: "ATOM QUANTUM VAULT PRIVACY POLICY",
    effective: "Effective Date: 4 November 2025",
    intro: [`${E.name} (operator of the Atom Quantum Vault platform)`, `Registered address: ${E.address}`, `Data Protection Office: ${E.privacyEmail}`, `Legal and Compliance: ${E.legalEmail}`],
    pages: [
      [
        { h: "I. INTRODUCTION" },
        { p: `This Privacy Policy (“Policy”) explains how ${E.name} (“Atom Quantum Vault”, the “Company”, “we”, “us”, or “our”) collects, uses, shares and protects personal data when you use the Atom Quantum Vault website, applications and related services (the “Platform”).` },
        { p: "Atom Quantum Vault is a digital interface for discovering projects, joining collective purchases, and following community campaigns. It does not act as a bank or financial intermediary." },
        { p: "By using the Platform you confirm that you have read this Policy. If you do not agree with it, please stop using the Platform." },
        { h: "II. DATA CONTROLLER AND CONTACT INFORMATION" },
        { p: `${E.name}, with its registered office at ${E.address}, is the data controller for personal data processed through the Platform.` },
      ],
      [
        { p: `Questions about privacy can be sent to ${E.privacyEmail}. Legal and compliance questions can be sent to ${E.legalEmail}.` },
        { p: "We may use service providers (“processors”) for hosting, analytics, wallet connectivity and security. Each processor works under a written agreement that requires confidentiality and appropriate safeguards." },
        { h: "III. INFORMATION WE COLLECT" },
        { p: "We collect only the data we need to run the Platform." },
        { p: "Information you give us may include:" },
        {
          list: [
            "email address, a hash of your password, language preference, and referral or promo codes;",
            "a connected blockchain wallet address;",
            "identity verification data where the law requires it;",
            "transaction details such as amounts, references and timestamps;",
            "messages you send to support.",
          ],
        },
        { p: "We also collect technical data automatically, such as IP address, browser and device type, time zone and usage statistics from cookies and logs." },
      ],
      [
        { h: "IV. PURPOSES AND LEGAL BASES OF PROCESSING" },
        { p: "We process personal data on the following bases:" },
        {
          list: [
            "1. Contract – to give you access to your account and the features you use.",
            "2. Legal obligation – to meet anti-money-laundering, sanctions, tax and other legal requirements.",
            "3. Legitimate interests – to keep the Platform secure, prevent fraud and improve the service.",
            "4. Consent – for optional activities such as marketing emails and non-essential cookies. You can withdraw consent at any time.",
          ],
        },
        { h: "V. COOKIES AND TRACKING" },
        { p: "Essential cookies keep the Platform working and are always on. Analytics and marketing cookies are used only if you allow them. See the Cookie Policy for details and controls." },
        { h: "VI. DATA SHARING AND DISCLOSURE" },
        {
          list: [
            "Service providers who host, secure or analyse the Platform for us, under confidentiality terms.",
            "Authorities, where the law requires disclosure.",
            "A successor business, if the Platform is merged or sold, under equivalent protections.",
            "We do not sell personal data.",
          ],
        },
      ],
      [
        { h: "VII. INTERNATIONAL DATA TRANSFERS" },
        { p: "Your data may be processed in other countries. Where that happens we rely on recognised transfer safeguards, such as standard contractual clauses." },
        { h: "VIII. DATA RETENTION" },
        { p: "We keep personal data only for as long as we need it for the purposes above or as the law requires. Account data is kept while your account is open and for a limited period afterwards. When data is no longer needed it is deleted or anonymised." },
        { h: "IX. SECURITY" },
        { p: "We use technical and organisational measures to protect personal data, including encryption in transit, access controls and monitoring. No system is completely secure, so please keep your password and wallet credentials private." },
        { h: "X. YOUR RIGHTS" },
        { p: `Depending on where you live, you may have the right to access, correct, delete or export your data, to object to or restrict processing, and to withdraw consent. To use these rights, contact ${E.privacyEmail}.` },
        { h: "XI. CHANGES TO THIS POLICY" },
        { p: "We may update this Policy. The effective date above shows when it last changed." },
      ],
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    heading: "ATOM QUANTUM VAULT COOKIES POLICY",
    effective: "",
    intro: [`${E.name} (operator of the Atom Quantum Vault platform)`, `Registered address: ${E.address}`, `Data Protection Office: ${E.privacyEmail}`, `Legal and Compliance: ${E.legalEmail}`],
    pages: [
      [
        { h: "I. INTRODUCTION" },
        { p: `This Cookie Policy (“Policy”) explains how ${E.name} uses cookies and similar technologies on the Atom Quantum Vault website and applications (the “Platform”), what they do, and how you can control them.` },
        { p: "By continuing to use the Platform you agree to cookies being used as described here. You can change your settings at any time." },
        { h: "II. WHAT ARE COOKIES" },
        { p: "Cookies are small text files stored on your device when you visit a website. They let the site remember your device, your preferences and your session." },
        { p: "Session cookies are deleted when you close your browser. Persistent cookies stay on your device for a set period or until you delete them." },
        { p: "Cookies can also be grouped by who sets them:" },
        { list: ["First-party cookies are set directly by Atom Quantum Vault."] },
      ],
      [
        { list: ["Third-party cookies are set by partners or service providers working for us, for example for analytics."] },
        { h: "III. TYPES OF COOKIES WE USE" },
        { p: "We use only the categories of cookies that are needed or useful for security, performance and usability." },
        {
          list: [
            "Strictly necessary – sign-in, security and load balancing. These cannot be switched off.",
            "Preferences – language and display settings.",
            "Analytics – anonymous statistics about how pages are used, only with your consent.",
            "Marketing – measuring campaigns, only with your consent.",
          ],
        },
        { h: "IV. MANAGING COOKIES" },
        { p: "Use “Customize cookies” in the cookie banner, or your browser settings, to accept or refuse non-essential cookies. Blocking essential cookies may stop parts of the Platform from working." },
        { h: "V. CHANGES" },
        { p: `We may update this Policy from time to time. Questions can be sent to ${E.privacyEmail}.` },
      ],
    ],
  },
  {
    slug: "terms-of-use",
    title: "Terms of Use",
    heading: "ATOM QUANTUM VAULT — TERMS OF USE",
    effective: "Effective Date: August 13, 2026",
    intro: [],
    pages: [
      [
        { h: "PREAMBLE" },
        { p: `These Terms of Use (“Terms”) are a binding agreement between you (“you”, “your”) and ${E.name} (“Atom Quantum Vault”, “we”, “us”, “our”), with its registered office at ${E.address}. They govern your use of the Atom Quantum Vault website, applications, interfaces and related services (the “Platform”).` },
        { p: "Please read these Terms carefully. By creating an account or using the Platform you accept them. If you do not accept them, do not use the Platform." },
        { h: "1. THE PLATFORM" },
        { p: "The Platform lets you discover independent third-party projects, read about their products and progress, join collective purchases, and follow community campaigns such as the Legion Race." },
        { h: "2. OUR ROLE" },
        { p: "Atom Quantum Vault provides the interface and supporting tools. Unless a separate written agreement says otherwise, Atom Quantum Vault does not issue, sell, underwrite, endorse or guarantee any token, digital asset, product or project shown on the Platform." },
      ],
      [
        { h: "3. INDEPENDENCE OF LISTED PROJECTS" },
        { p: "Each listed project is run by its own team and is responsible for its own statements, products and obligations. A listing on the Platform is not an endorsement or a recommendation." },
        { h: "4. ELIGIBILITY AND ACCOUNTS" },
        { p: "You must be of legal age where you live and allowed by local law to use the Platform. You are responsible for keeping your account credentials and connected wallets secure, and for all activity under your account." },
        { h: "5. COLLECTIVE PURCHASES" },
        { p: "Prices, thresholds and timelines for each collective purchase are shown on its page. Conditional prices apply only if the stated conditions are met. Allocations are final once a round closes, except where these Terms or the law require otherwise." },
        { h: "6. RISK" },
        { p: "Digital assets are volatile and you can lose the full amount you spend. Past performance and targets shown on the Platform are not guarantees. Only take part with money you can afford to lose." },
      ],
      [
        { h: "7. PROHIBITED USE" },
        { p: "You must not use the Platform for unlawful purposes, to manipulate campaigns or scores, to access other people’s accounts, or to interfere with the Platform’s security or operation." },
        { h: "8. INTELLECTUAL PROPERTY" },
        { p: "The Platform and its content are protected by intellectual-property laws. Project names and materials belong to their respective owners." },
        { h: "9. LIMITATION OF LIABILITY" },
        { p: "To the extent the law allows, Atom Quantum Vault is not liable for indirect or consequential losses, or for losses caused by third-party projects, networks or wallets." },
        { h: "10. CHANGES AND TERMINATION" },
        { p: "We may update these Terms or suspend accounts that breach them. Continued use after an update means you accept the new Terms." },
        { h: "11. GOVERNING LAW" },
        { p: `These Terms are governed by the laws of ${E.jurisdiction}. Questions can be sent to ${E.legalEmail}.` },
      ],
    ],
  },
];

export function getLegalDoc(slug: string) {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}
