export const APP_NAME = "Gofer Bet";

export type PaymentProviderKey = "TELEBIRR" | "CBE" | "BOA" | "COOPAY" | "KAAFI" | "MPESA";

export interface PaymentMethod {
  bank: PaymentProviderKey;
  providerKey: string;
  label: string;
  receiverName: string | null;
  receiverAccount: string | null;
  reciver: string | null;
  Account: string | null;
  logo: string;
  isActive: boolean;
}

export const PAYMENTMETHOD: PaymentMethod[] = [
  { bank: "TELEBIRR", providerKey: "telebirr", label: "Telebirr", receiverName: "AMANUEL ANTENEH GASHU", receiverAccount: "0902991919", reciver: "AMANUEL ANTENEH GASHU", Account: "0902991919", logo: "/banks/telebirr.png", isActive: true },
  { bank: "CBE", providerKey: "cbe", label: "CBE", receiverName: null, receiverAccount: null, reciver: null, Account: null, logo: "/banks/cbe.png", isActive: false },
  { bank: "BOA", providerKey: "boa", label: "Bank of Abyssinia", receiverName: null, receiverAccount: null, reciver: null, Account: null, logo: "/banks/boa.png", isActive: false },
  { bank: "COOPAY", providerKey: "coopay", label: "Coopay", receiverName: null, receiverAccount: null, reciver: null, Account: null, logo: "/banks/coopay.png", isActive: false },
  { bank: "KAAFI", providerKey: "kaafi", label: "Kaafi", receiverName: null, receiverAccount: null, reciver: null, Account: null, logo: "/banks/kaafi.png", isActive: false },
  { bank: "MPESA", providerKey: "mpesa", label: "M-Pesa", receiverName: null, receiverAccount: null, reciver: null, Account: null, logo: "/banks/mpesa.png", isActive: false },
];

export const ACTIVE_PAYMENT_METHOD: PaymentMethod = PAYMENTMETHOD.find((m) => m.isActive) ?? PAYMENTMETHOD[0];
export const PAYMENTNUMBER = ACTIVE_PAYMENT_METHOD.receiverAccount ?? "";
export const PAYMENTNAME = ACTIVE_PAYMENT_METHOD.receiverName ? [ACTIVE_PAYMENT_METHOD.receiverName] : [];

export const MIN_DEPOSIT_AMOUNT = 50;
export const MIN_WITHDRAWAL_AMOUNT = 500;
export const RECEIPT_MAX_AGE_MINUTES = 30;
export const SUPPORTLINK = "https://t.me/Aman_a_dev";
export const GGR = 10 / 100;

export const PAYMENT_GUIDE_HTML = `
<ol>
  <li><strong>የቴሌብር ቁጥሩን Copy ያድርጉ እና ገንዘብ ይላኩ</strong><br/>ቁጥሩ፡ <strong>${PAYMENTNUMBER}</strong><br/>የተቀባይ ስም፡ <strong>${PAYMENTNAME.join(" or ")}</strong><br/>ዝቅተኛው ${MIN_DEPOSIT_AMOUNT} ብር ነው።<br/>ቁጥሩን Copy ያድርጉ → በቴሌብር ይላኩ</li><br/>
  <li><strong>ከ 127 የመጣውን ሙሉ መልእክት (SMS) ኮፒ ያድርጉ</strong><br/>ገንዘቡን እንደላኩ ከ 127 (ቴሌብር) የማረጋገጫ መልእክት ይደርስዎታል። ወደ ስልክዎ መልእክቶች (Messages) ሂደው 127 የሚለውን ይክፈቱ። መልእክቱን ተጭነው ይያዙ፣ ከዚያ Copy የሚለውን ይምረጡ። ሙሉውን መልእክት ኮፒ ያድርጉ።<br/>ተጭነው ይያዙ → Copy</li><br/>
  <li><strong>መልእክቱን ይለጥፉ እና Verify Deposit ይጫኑ</strong><br/>ወደ ድረ-ገጻችን ይመለሱ። <i>Paste your confirmation SMS here</i> በሚለው ሳጥን ውስጥ ተጭነው ይያዙ፤ Paste የሚለው ሲወጣ ይጫኑት። መልእክቱ ከተለጠፈ በኋላ <strong>Verify Deposit</strong> ይጫኑ። ገንዘብዎ በሰከንዶች ውስጥ ወደ ሂሳብዎ ይገባል።</li>
</ol>
<p><strong>ማሳሰቢያ:</strong> መልእክቱ ካልደረሰዎት ወይም ገንዘቡ ካልገባ፣ <strong><a href="${SUPPORTLINK}">Support</a></strong> የሚለውን ይጫኑ፤ በቴሌግራም እንረዳዎታለን።</p>
`;
