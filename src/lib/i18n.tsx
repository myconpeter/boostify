"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";

export type Lang = "en" | "ja";
import { LANG_COOKIE } from "@/lib/lang-cookie";
export { LANG_COOKIE };

/**
 * UI strings. Covers the site chrome (header, menu, footer, chat, cookie
 * banner, hour-update popup) and the landing page. Long-form product page
 * copy is still English-only.
 */
const DICT = {
  en: {
    "nav.legion": "Join the Legion Race",
    "nav.main": "Main",
    "nav.products": "Products",
    "nav.media": "Media",
    "nav.login": "Login",
    "nav.signup": "Sign up",
    "nav.explore": "Explore {name}",
    "lang.en": "English",
    "lang.ja": "Japanese",
    "footer.resources": "Resources",
    "footer.socials": "Socials",
    "footer.language": "Language",
    "footer.privacy": "Privacy Policy",
    "footer.cookie": "Cookie Policy",
    "footer.terms": "Terms of Use",
    "footer.rights": "© 2026 Atom Quantum Vault. All rights reserved.",
    "contact.us": "Contact Us",
    "contact.welcome": "Welcome to Atom Quantum Vault 👋",
    "contact.body": "We’re the team behind the ATOM ecosystem. Ask us anything — a real person is always nearby.",
    "contact.online": "We are online",
    "contact.replies": "Typically replies in a few minutes",
    "contact.start": "Start Conversation",
    "cookie.a": "We use cookies to provide, improve, protect and promote our services. Visit our",
    "cookie.and": "and",
    "cookie.privacy": "Privacy Policy",
    "cookie.faq": "Privacy Policy FAQs",
    "cookie.b": "to learn more. You can manage your personal preferences, including your ‘Do not sell or share my personal data to third parties’ setting using the “Customize cookies” button below.",
    "cookie.customize": "Customize cookies",
    "cookie.decline": "Decline",
    "cookie.accept": "Accept All",
    "sticky.buy": "Buy the EXPO Pack",
    "hour.title": "The Legion Race: hour update",
    "hour.window": "Here's how the Legion Race moved between {from} and {to} ET.",
    "hour.votes": "votes",
    "hour.states": "States with the most votes this hour:",
    "hour.for": "for",
    "hour.rules": "Read the rules",
    "hero.l1": "ATQM for a",
    "hero.l2": "post-quantum",
    "hero.l3": "ecosystem",
    "hero.sub": "ATQM is designed for transactions on Atom Quantum,\na network being built around post-quantum cryptography.",
    "hero.cta": "Explore ATQM",
    "round.pill": "The round has been extended",
    "round.title": "The final window.",
    "round.body": "This is the final round. Join the ecosystem or increase your ATQM position before the round closes.",
    "pack.until": "Available until",
    "pack.raised": "Total raised (USDT)",
    "pack.price": "Price per ATQM",
    "pack.next": "Next price per ATQM",
    "pack.min": "Minimum price per ATQM",
    "pack.entry": "Minimum entry",
    "pack.ends": "The collective purchase will end in:",
    "pack.login": "Log in to buy",
    "pack.buy": "Buy",
    "pack.holders": "S3 holders",
    "pack.position": "Your position",
    "pack.positionHint": "Log in to your Atom Quantum Vault account to view your position.",
    "pack.username": "Username",
    "expo.eyebrow": "ATOM Global AI Expo / 16–18.10",
    "expo.title": "ATOM projects at",
    "expo.word": "Expo",
    "expo.lead": "The event brought the community together around ATOM projects. Watch highlights from Expo.",
    "eco.eyebrow": "ATOM ECOSYSTEM",
    "eco.title": "ATOM brings together projects in AI, medicine, agricultural technology and digital products.",
    "eco.cta": "View the EXPO Pack",
    "ventures.t1": "From personal AI to a place",
    "ventures.t2": "for technology teams",
    "ventures.lead": "Explore the products and infrastructure being developed within ATOM. Each project’s current stage is shown below.",
    "how.how": "How",
    "how.rest": "it works",
    "dash.pill": "Your dashboard",
    "dash.t1": "Take Control",
    "dash.t2": "of Your Portfolio",
    "dash.body": "Stay on top of your token holdings, staking positions, collective purchases, and portfolio activity with real-time insights in one place.",
    "dash.cta": "Check dashboard",
    "ai.pill": "AI Assistant",
    "ai.t1": "Everything you need.",
    "ai.t2": "Just ask.",
    "ai.body": "Your Atom Quantum Vault AI Assistant helps you understand products, discover opportunities, navigate the platform, and complete actions — directly from the chat.",
    "ai.cta": "Ask Atom Quantum Vault AI",
    "faq.t1": "We've got",
    "faq.t2": "answers",
    "faq.help": "Need help?",
    "faq.ask": "Ask a manager",
    "faq.manager": "Your personal manager",
    "faq.connect": "Connect",
    "q.eyebrow": "ATOM QUANTUM",
    "q.t1": "Post-quantum protection",
    "q.t2": "for your digital assets",
    "q.p1": "Before a transfer can go through, Atom Quantum verifies a digital signature. The network uses signatures designed to resist forgery even by attackers using quantum computers.",
    "q.p2": "ATQM is the network’s native token, designed to pay transaction fees.",
  },
  ja: {
    "nav.legion": "レギオンレースに参加",
    "nav.main": "メイン",
    "nav.products": "プロダクト",
    "nav.media": "メディア",
    "nav.login": "ログイン",
    "nav.signup": "新規登録",
    "nav.explore": "{name}を見る",
    "lang.en": "英語",
    "lang.ja": "日本語",
    "footer.resources": "リソース",
    "footer.socials": "ソーシャル",
    "footer.language": "言語",
    "footer.privacy": "プライバシーポリシー",
    "footer.cookie": "クッキーポリシー",
    "footer.terms": "利用規約",
    "footer.rights": "© 2026 Atom Quantum Vault. All rights reserved.",
    "contact.us": "お問い合わせ",
    "contact.welcome": "Atom Quantum Vaultへようこそ 👋",
    "contact.body": "私たちはATOMエコシステムを支えるチームです。何でもお気軽にご質問ください。いつでも担当者が対応します。",
    "contact.online": "オンライン中",
    "contact.replies": "通常数分以内に返信します",
    "contact.start": "会話を始める",
    "cookie.a": "当社は、サービスの提供・改善・保護・宣伝のためにクッキーを使用しています。詳しくは",
    "cookie.and": "および",
    "cookie.privacy": "プライバシーポリシー",
    "cookie.faq": "プライバシーポリシーFAQ",
    "cookie.b": "をご覧ください。「第三者に個人データを販売・共有しない」設定を含む個人設定は、下の「クッキーをカスタマイズ」ボタンから管理できます。",
    "cookie.customize": "クッキーをカスタマイズ",
    "cookie.decline": "拒否",
    "cookie.accept": "すべて許可",
    "sticky.buy": "EXPOパックを購入",
    "hour.title": "レギオンレース：1時間のアップデート",
    "hour.window": "米国東部時間 {from}〜{to} のレギオンレースの動きです。",
    "hour.votes": "票",
    "hour.states": "この1時間で最も票を集めた州：",
    "hour.for": "→",
    "hour.rules": "ルールを読む",
    "hero.l1": "ポスト量子",
    "hero.l2": "エコシステムのための",
    "hero.l3": "ATQM",
    "hero.sub": "ATQMは、ポスト量子暗号を基盤に構築中のネットワーク「Atom Quantum」での取引のために設計されています。",
    "hero.cta": "ATQMを見る",
    "round.pill": "ラウンドが延長されました",
    "round.title": "最後のチャンス。",
    "round.body": "これが最終ラウンドです。ラウンド終了までに、エコシステムに参加するか、ATQMのポジションを増やしましょう。",
    "pack.until": "販売期限",
    "pack.raised": "調達総額（USDT）",
    "pack.price": "ATQMあたりの価格",
    "pack.next": "ATQMあたりの次の価格",
    "pack.min": "ATQMあたりの最低価格",
    "pack.entry": "最低参加額",
    "pack.ends": "共同購入の終了まで：",
    "pack.login": "ログインして購入",
    "pack.buy": "購入",
    "pack.holders": "S3 保有者",
    "pack.position": "あなたのポジション",
    "pack.positionHint": "ポジションを確認するにはAtom Quantum Vaultアカウントにログインしてください。",
    "pack.username": "ユーザー名",
    "expo.eyebrow": "ATOM Global AI Expo / 16–18.10",
    "expo.title": "Expoで紹介された",
    "expo.word": "ATOMプロジェクト",
    "expo.lead": "このイベントはATOMプロジェクトを中心にコミュニティを結びつけました。Expoのハイライトをご覧ください。",
    "eco.eyebrow": "ATOMエコシステム",
    "eco.title": "ATOMは、AI・医療・農業技術・デジタルプロダクトのプロジェクトをひとつにまとめます。",
    "eco.cta": "EXPOパックを見る",
    "ventures.t1": "パーソナルAIから",
    "ventures.t2": "テクノロジーチームの拠点まで",
    "ventures.lead": "ATOM内で開発中のプロダクトとインフラをご覧ください。各プロジェクトの現在のステージを下に示しています。",
    "how.how": "仕組み",
    "how.rest": "",
    "dash.pill": "ダッシュボード",
    "dash.t1": "ポートフォリオを",
    "dash.t2": "自在に管理",
    "dash.body": "保有トークン、ステーキング、共同購入、ポートフォリオの動きをリアルタイムでひとつの場所から把握できます。",
    "dash.cta": "ダッシュボードを見る",
    "ai.pill": "AIアシスタント",
    "ai.t1": "必要なことは何でも。",
    "ai.t2": "聞くだけ。",
    "ai.body": "Atom Quantum Vault AIアシスタントは、プロダクトの理解、機会の発見、プラットフォームの操作、各種手続きをチャットから直接サポートします。",
    "ai.cta": "Atom Quantum Vault AIに質問",
    "faq.t1": "よくある",
    "faq.t2": "質問",
    "faq.help": "お困りですか？",
    "faq.ask": "担当者に相談",
    "faq.manager": "専任マネージャー",
    "faq.connect": "つながる",
    "q.eyebrow": "ATOM QUANTUM",
    "q.t1": "デジタル資産のための",
    "q.t2": "ポスト量子保護",
    "q.p1": "送金が処理される前に、Atom Quantumはデジタル署名を検証します。このネットワークは、量子コンピューターを使う攻撃者でも偽造できないよう設計された署名を使用しています。",
    "q.p2": "ATQMはネットワークのネイティブトークンで、取引手数料の支払いに使われます。",
  },
} as const;

export type TKey = keyof (typeof DICT)["en"];

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ initial, children }: { initial: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const router = useRouter();
  const setLang = useCallback(
    (l: Lang) => {
      setLangState(l);
      document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = l;
      // Server components (e.g. page data) re-render in the new language.
      router.refresh();
    },
    [router],
  );
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}

export function useT() {
  const { lang } = useContext(Ctx);
  return useCallback(
    (key: TKey, vars?: Record<string, string>) => {
      let s: string = DICT[lang][key] ?? DICT.en[key];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
      return s;
    },
    [lang],
  );
}
