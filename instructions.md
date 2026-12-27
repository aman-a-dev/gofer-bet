# first scan understand and study the entire project structure including all 3rd party api and teck stack for this project and there implementation and most importantly read and understood the db schema prisma/schema.prisma

- read .agents/* and AGENTS.md to understand the project teck stack api and get its official docs links

# Do those/ implement those 

important apis
- https://my.nexusggr.com/app/docs
- https://nexusggr.games/
- .srccunts/external-api/nexusggrgames/SKILL.md
- https://links.et/docs/verify
- .agents/external-api/SKILL.md
  
## task 1

- create a top nav bar in /src/components/common/top-nav.tsx with logo on left public/logo.png (link to home)  and on the right if user authenticated display there balance (link to wallet) and src/components/common/animated-theme-toggler.tsx
- while the main page is loading put a layer with left to right linke progresss and slides up
- for authentication create a reusable dialog with "continue with Telegram" it open for authentication required pages and activates
 - authentication requires for play games,  Deposit,  Withdrawal and profile and etc ....

- src/components/common/bottom-nav.tsx create a shared bottom nav bar for navigation  to home profile wallet deposit
- for games do what you suggest like src/app/(app)/page.tsx then dynamic router to launch the game (while launch put fixed top nav with logo left and back byn on right )
- for game display them in the game card with bottom to top fadeUp layer and provide muted bold small text at bottom and game name next to it with it's image
- in 
- src/app/(app)/wallet/ page put quick link to src/app/(app)/wallet/deposit/ src/app/(app)/wallet/withdraw/ src/app/(app)/wallet/history/ then
- in those pages display the appropriate and necessary data with refresh and filter for necessary data
- in profile page src/app/(app)/profile/ make the ui/ux look like this
  - with big bold avatar on left and on right there name and username and at bottom there personal dara ans session etc
  - allowe accounts switche (between  different accounts max 3 account)
- in the deposit src/lib/constants.ts min deposit is 50 etb use links.et api to verify its reciver account and the amount is equal or greater then 50
  - user make deposit by pasta the full sms from the send from banking app
  - then extract the url then verify it if it is valid (name amount  account not fake send with in the last 30 minutes) save it to db
- withdrawal is min 500 birr
  - user enter receiver name account then chosen from listed pay out method
  - then enter amount (if there balance is < the amount they enter give error ) else confirmation from them the submitte
- in admin panel src/app/(admin)/* put full dashboard to monitor every thing
  - profite provider ggr src/lib/constants.ts 10%
  - in the admin panel use sidebar for navigation (close admin side bar on mobile when a link is clicked and make sure its bg is not glasse)
  
    - the ui/ux of the for example
in the user model

```prisma 
model User {
  id            String    @id
  name          String
  email         String
  emailVerified Boolean   @default(false)
  image         String?
  telegramId          String? @unique
  telegramUsername    String?
  telegramPhoneNumber String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  /// Live wallet balance. Authoritative for Nexus Seamless `user_balance`
  /// and `transaction` site-endpoint responses — update it atomically
  /// inside the same DB transaction that writes the GameTransaction row.
  balance       Decimal   @default(0) @db.Decimal(18, 2)
  /// "user" | "admin" — admins can review/pay Withdrawals.
  role String?
	banned Boolean?
	banReason String?
	banExpires DateTime? @db.Timestamptz(3)

  sessions      Session[]
  accounts      Account[]

  deposits            Deposit[]
  withdrawals         Withdrawal[]          @relation("WithdrawalUser")
  withdrawalsReviewed Withdrawal[]          @relation("WithdrawalReviewer")
  gameSessions        GameSession[]
  gameTransactions    GameTransaction[]

  @@unique([email])
  @@map("user")
}
```

- here as you see display the data as you see in the like id name email.... so on
- then in relationships put a count and icon with button to open a dialog to display the data accordingly

```
deposit | withdrawal | end so on .....
5 💵    | 1 💰       | 


- open dialog with correct data 
- for the rest understand the db schema and add the appropriate actions that admin can perform 

- for the ui/ux use src/components/ui/* for necessary components and ui parts also use src/app/globals.css for style 


- for pages inside src/app/* if necessary and you suggest add more pages 
- for type definition src/generated/* for necessary parts
- for ui main font use 

```ts font.ts
import {
  Sora,
  Manrope,
} from "next/font/google";

export const sora = Sora({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});
```
- bold font headings in the pages
- the application main amd only currently is ETB (create a utility in src/lib/utils.ts for ETB formatting )
- always change tyoe Decimal frim prisma to number (sentesize)
- in src/lib/linkset.ts only use receipt verification (do not never use image verification )
- in the prisma/seed.ts give me script to seed random 100 games (mini games priority )


## File folder organization

- make the file folder structure and organization clear easy and follow the standard


## important notes 

- follow best practices
- read official docs
- make the ui/ux minimulistic

# supported payment methods
- Telebirr
- coopay
- Kaafi
- Boa (Bank of Abiyssinia)
- CBE (Commercial bank of Ethiopia )
- M - pesa

currently i put Telebirr only in src/lib/constants.ts for nowuse only tele birr also in src/lib/constants.ts  PAYMENTMETHOD put the rest if banks and for ui use there logi from public/banks/
also in ui disabled them in the src/components/ui/select.tsx go to https://links.et/docs/providers to understand how the verification wirk