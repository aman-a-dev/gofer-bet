export const APP_NAME = "Gofer bet"
export const PAYMENTMETHOD = [
  {
    bank: "TELEBIRR",
    reciver: "AMANUEL ANTENEH GASHU",
    Account: "0902991919",
    isActive: true

  }
]

export const MIN_DEPOSIT_AMOUNT = 50
export const MIN_WITHDRAWAL_AMOUNT = 500
export const SUPPORTLINK = "https://t.me/Aman_a_dev"
export const GGR = 10 / 100


export const PAYMENT_GUIDE_HTML = `
<ol>
  <li>
    <strong>የቴሌብር ቁጥሩን Copy ያድርጉ እና ገንዘብ ይላኩ</strong><br/>
    ቁጥሩ፡ <strong>${PAYMENTNUMBER}</strong><br/>
    የተቀባይ ስም፡ <strong>${PAYMENTNAME.join(" or ")}</strong><br/>
    ዝቅተኛው ${MIN_DEPOSIT_AMOUNT} ብር ነው።<br/>
    ቁጥሩን Copy ያድርጉ → በቴሌብር ይላኩ
  </li>
  <br/>
  <li>
    <strong>ከ 127 የመጣውን ሙሉ መልእክት (SMS) ኮፒ ያድርጉ</strong><br/>
    ገንዘቡን እንደላኩ ከ 127 (ቴሌብር) የማረጋገጫ መልእክት ይደርስዎታል። ወደ ስልክዎ መልእክቶች (Messages) ሂደው 127 የሚለውን ይክፈቱ። መልእክቱን ተጭነው ይያዙ፣ ከዚያ Copy የሚለውን ይምረጡ። ሙሉውን መልእክት ኮፒ ያድርጉ።<br/>
    ተጭነው ይያዙ → Copy
  </li>
  <br/>
  <li>
    <strong>መልእክቱን ይለጥፉ እና Verify Deposit ይጫኑ</strong><br/>
    ወደ ድረ-ገጻችን ይመለሱ። <i>Paste your confirmation SMS here</i> በሚለው ሳጥን ውስጥ ተጭነው ይያዙ፤ Paste የሚለው ሲወጣ ይጫኑት። መልእክቱ ከተለጠፈ በኋላ <strong>Verify Deposit</strong> ይጫኑ። ገንዘብዎ በሰከንዶች ውስጥ ወደ ሂሳብዎ ይገባል።
  </li>
</ol>
<p><strong>ማሳሰቢያ:</strong> መልእክቱ ካልደረሰዎት ወይም ገንዘቡ ካልገባ፣ <strong><a href="${SUPPORTLINK}">Support</a></strong> የሚለውን ይጫኑ፤ በቴሌግራም እንረዳዎታለን።</p>
`

