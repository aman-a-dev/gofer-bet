"# Welcome

We're excited to have you here! In this documentation, you'll get a complete overview of all the incredible features that we offer to help you integrate our API into your casino platform effortlessly.

Start exploring now and unlock the full potential of your gaming platform with **NexusGGR**!

### Jump right in

<table data-view="cards"><thead><tr><th></th><th></th><th data-hidden data-card-cover data-type="files"></th><th data-hidden></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td><strong>Getting Started</strong></td><td>Quickstart</td><td></td><td></td><td><a href="https://my.nexusggr.com/app/docs/getting-started/quickstart">Quickstart</a></td></tr><tr><td>IP <strong>Whitelist</strong></td><td>WAF Restriction</td><td></td><td></td><td><a href="https://my.nexusggr.com/app/docs/getting-started/back-office/ip-whitelist">IP Whitelist</a></td></tr><tr><td><strong>Languages</strong></td><td>Provider Languages</td><td></td><td></td><td><a href="https://my.nexusggr.com/app/docs/appendix/languages">Languages</a></td></tr></tbody></table>"


# Quickstart

## Introduction

Our NexusGGR API delivers a comprehensive and scalable gaming solution with seamless integration across a diverse portfolio of premium casino content. Operators gain instant access to **Live Casino**, **Slot Games**, **Aviator**, **Mini Games**, **Fish Games**, **Lottery** and a fully featured **Sportsbook**, enabling a complete entertainment ecosystem through a single integration. New providers are added all the time, with no new integration on your side.

### Supported Game Types

* Live Casino
* Slot Games
* Aviator
* Mini Games
* Fish Games
* Lottery
* Sportsbook (FeedConstruct-style platform)

### Game Library

**Game List:**\
[View Complete Game Library](https://bit.ly/casinogamelist?utm_source=chatgpt.com)

Our extensive slot portfolio includes thousands of popular and high-performing titles from globally recognized providers. Players can enjoy premium graphics, innovative game mechanics, engaging bonus features, and optimized performance across desktop and mobile devices.

The live casino portfolio combines industry-leading providers to deliver a realistic casino environment with professional dealers, real-time video streaming, and interactive gameplay. From classic table games to modern game-show experiences, operators can offer a world-class live gaming experience to their players.

### Key Features

#### Comprehensive Content Portfolio

* Live Casino Games
* Slot Games
* Aviator
* Mini Games
* Fish Games
* Lottery
* Full Sportsbook Integration
* Single API Integration

#### High Performance Infrastructure

* Low-latency game delivery
* Stable and scalable architecture
* High availability infrastructure
* Global accessibility
* Real-time transaction processing

#### Easy Integration

* Simple REST API implementation
* Unified wallet support
* Seamless user authentication
* Fast onboarding process
* Comprehensive developer documentation

#### Security & Reliability

* Secure transaction handling
* Reliable balance management
* Stable gameplay experience
* Enterprise-grade infrastructure
* Continuous monitoring and support

### Why Choose Our NexusGGR API

Our platform is designed to help operators launch and scale their gaming business efficiently. With a single integration, partners gain access to a broad range of casino products, premium game content, and a reliable backend infrastructure. Whether you are launching a new gaming platform or expanding an existing operation, our NexusGGR API provides the flexibility, stability, and content diversity required to deliver an exceptional player experience.

By combining premium live casino content, a vast slot game library, fish games, engaging mini games, and a complete sportsbook solution, our API enables operators to build a competitive and feature-rich gaming platform with minimal development effort.

> **Tip:** Unfamiliar with the NexusGGR API? Start by understanding the [GGR percentage](#explaining-ggr).

## Explaining GGR %

An **agent** (which can be an API reseller or an online casino operator) is required to purchase an **API balance** from us to facilitate game operations.

For example, if **Agent A** has a revenue share of **10%**, they can purchase an API balance of **$1,000** by paying only **$100** in real cash. This allows Agent A to generate up to **$1,000** in revenue from user gameplay using our games.

> At a 10% GGR rate, if an agent deposits 100 USDT and their currency is <kbd>IDR</kbd>, with the USD to IDR exchange rate set at 16,000, the calculation for the API balance in IDR would be:
>
> **API Balance (IDR) = (Deposit Amount / GGR Rate) \* 100 \* (USD to IDR Rate)**
>
> Using the given values:
>
> **API Balance (IDR) = (100 / 10) \* 100 \* 16,000 = 16,000,000 IDR.**
>
> Thus, the agent would receive a balance of 16 million IDR in the API.

Agents also have the ability to create **sub-agents** for their clients. Sub-agents will purchase API balance directly from the agent, and their **GGR (Gross Gaming Revenue) percentage** will typically be higher than the agent's percentage, creating an additional profit margin.

The **GGR percentage** can be adjusted dynamically based on ongoing performance and business needs, allowing for flexible revenue management and strategic growth.

### **API Balance Calculation**

As users engage with the games, the API balance will decrease based on the formula:\
**User Total Bet – User Total Win = Agent Win**

For example:

* If the total bet from users is 1000 BRL and the total win is 800 BRL, the API balance will be decreased by 200 BRL.
* This means you earned 200 BRL from the users.

### **GGR Share**

Based on the 200 BRL earned, the GGR share percentage will apply. If the share is 8%, you will pay 8% for API usage.

## Agent Jackpot Mechanism

The Agent Jackpot is designed to regulate and balance the agent’s Return to Player (**Agent RTP**) by distributing winnings to randomly selected players. This system helps ensure that the agent's overall RTP target is maintained, even if individual player outcomes vary.

### **How It Works:**

1. **Current RTP Logic Issue**: In the standard RTP model, if all users lose consistently, the site retains the balance, and no players are able to withdraw their winnings.
2. **Agent Jackpot Adjustment**: The Agent Jackpot System ensures that the agent's overall RTP (based on total user bets and total user wins) is balanced.
3. **Reward Distribution**:
   * If individual user wins are too low to meet the agent’s RTP target, selected users may receive large rewards drawn from the total pool of user bets.
   * This mechanism increases the agent's RTP by ensuring that some players win substantial amounts, thereby balancing the overall payout rate.

> **Note:** <mark>**The higher**</mark> the [agent RTP](#user-content-fn-1)[^1] relative to the [user RTP](#user-content-fn-1)[^1], <mark>**the more frequently**</mark> users will receive jackpot winnings.

### Dynamic RTP Range: 1 \~ 999%

Agent-oriented RTP means that the system strictly maintains the agent RTP as a fixed benchmark.
\
Accordingly, the total turnover generated from users is aligned with the agent RTP value.
\
For example, if the agent RTP is set to 95% and the total user betting volume reaches 1M USD, the expected turnover would be approximately 5% (i.e., 50K USD).

After this, user RTP can be configured within a range of 1 to 999, allowing certain users to have higher RTP values, which enables them to achieve withdrawals after gameplay.
\
However, if all user RTP values are set above 100, it will not produce the intended operational effect.

> **Tip:** ***The optimal strategy is to maintain most user RTP values below the agent RTP***, while selectively assigning higher RTP values (above 100) to specific users.
> \
> The global user RTP setting can be managed via the top bar in the API panel.

### Standard Configuration:

* **Agent RTP:** 95%
* **Default RTP for All Users:** Up to 90%
* **Custom RTP for Selected Users:** Can be configured to exceed 100%, based on your requirements.

[^1]: This parameter can be adjusted directly through the top bar in the agent panel.

# Onboarding Sub-Agents

## Sub-Agent Registration

You are allowed to create one sub-agent per site.

To initiate the process, click the <kbd>+ Create</kbd> button located in the top-right corner of the page:

[`https://my.nexusggr.com/app/agents`](https://my.nexusggr.com/app/agents)

<table><thead><tr><th width="175">Field</th><th>Overview</th></tr></thead><tbody><tr><td>Parent Agent</td><td>The agent the new sub-agent belongs to: your own account or one of the agents under you.</td></tr><tr><td>Agent Code</td><td>A unique identifier used by the agent to log into the API panel. Letters and numbers only; click <kbd>Check</kbd> to make sure it is not taken.</td></tr><tr><td>Agent Name</td><td>The agent’s display name.</td></tr><tr><td>Password</td><td>The agent’s login credentials.</td></tr><tr><td>Percent</td><td>Displays the revenue share for the parent agent’s account.</td></tr><tr><td>Memo</td><td>A note about the agent, shown as Agent Memo in the agent list.</td></tr><tr><td><a href="#agent-type">Agent Type</a></td><td>The dropdown menu provides various options.</td></tr><tr><td><a href="#api-type">API Type</a></td><td>Specifies the method used for handling player funds and game sessions. </td></tr><tr><td><a href="#site-endpoint">Site Endpoint</a></td><td>Defines the agent's backend callback URL used to handle requests from the <code>/gold_api</code> endpoint</td></tr></tbody></table>

### Agent Type

* **Point Manager**:\
  The <kbd>Point Manager</kbd> role is responsible for creating sub-agents and allocating API points to their downline. However, this role does not have access to operate or manage the casino site.
* **Both Manager**:\
  The <kbd>Both Manager</kbd> role combines the responsibilities of both the Point Manager and Site Manager. This role can create sub-agents, allocate API points to the downline, and manage casino site operations, offering full access to both agent network management and casino operations.
* **Site Manager**:\
  The <kbd>Site Manager</kbd> role is focused solely on operating the casino site. While this role can manage site operations, it does not have the ability to create sub-agents or manage the agent network.

### API Type

* &#x20;[<kbd>**Seamless**</kbd>](https://my.nexusggr.com/app/docs/getting-started/api-types/seamless)\
  The player’s balance remains in the casino wallet. The system communicates directly with the game provider during gameplay to update the balance in real-time without requiring manual transfers.
  * Example: When a player starts a game, the balance is checked and updated directly from the casino wallet without moving funds.
* &#x20;[<kbd>**Transfer**</kbd>](https://my.nexusggr.com/app/docs/getting-started/api-types/transfer)\
  The player’s balance is transferred from the casino wallet to the game provider's wallet when the game starts, and any winnings or remaining balance are transferred back when the session ends.
  * Example: When a player launches a slot game, 100 USDT is deducted from the casino wallet and moved to the game wallet. After the session, the remaining balance and winnings are transferred back to the casino wallet.

### Site Endpoint

The Site Endpoint is used exclusively for the <kbd>Seamless API</kbd>. \
This allows the system to communicate with the agent’s platform for tasks such as balance updates, game results, and transaction handling.

* Example: When a player completes a bet, the system sends a `/gold_api` request to the specified Site Endpoint to update the player’s balance and record the game outcome.

> **Important:** When entering the Site Endpoint on the API Settings page, ensure that it is an `https` domain and does not include `/gold_api` at the end, as `/gold_api` will be appended automatically when sending API requests.

Please note that the API panel is limited to creating sub-agents only.

To create user accounts in Transfer mode, please utilize the `user_create` API request.

## Deposit & Withdrawal

To deposit or withdraw API balance to a sub-agent, click the sub-agent’s row in the agent list and choose <kbd>Exchange</kbd> in the menu that opens. In the **Agent Exchange** dialog, enter the amount in **Balance**, choose **Deposit** or **Withdraw** in **Type**, and click <kbd>Confirm</kbd>.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/agents-menu-exchange.png" alt="The menu of a sub-agent’s row on the Agent Manage page, with Exchange marked" width="776" height="488"><figcaption><p>Agent Manage</p></figcaption></figure>

## **Agent Jackpot Config**

To set the Agent Jackpot, click the agent’s row and choose <kbd>Jackpot</kbd> in the menu. The settings open in the **Agent Jackpot Config** dialog.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/agents-menu-jackpot.png" alt="The menu of a sub-agent’s row on the Agent Manage page, with Jackpot marked" width="776" height="488"><figcaption><p>Agent Manage</p></figcaption></figure>

## **Deleting an Agent**

To delete an agent, click its row, choose <kbd>Delete</kbd>, the last item in the menu, and confirm.

> **Warning:** Before deleting a sub-agent, ensure that all their balance is transferred to your main account, *as any remaining balance will be **lost upon deletion**.*


# Onboarding Sub-Agents

## Sub-Agent Registration

You are allowed to create one sub-agent per site.

To initiate the process, click the <kbd>+ Create</kbd> button located in the top-right corner of the page:

[`https://my.nexusggr.com/app/agents`](https://my.nexusggr.com/app/agents)

<table><thead><tr><th width="175">Field</th><th>Overview</th></tr></thead><tbody><tr><td>Parent Agent</td><td>The agent the new sub-agent belongs to: your own account or one of the agents under you.</td></tr><tr><td>Agent Code</td><td>A unique identifier used by the agent to log into the API panel. Letters and numbers only; click <kbd>Check</kbd> to make sure it is not taken.</td></tr><tr><td>Agent Name</td><td>The agent’s display name.</td></tr><tr><td>Password</td><td>The agent’s login credentials.</td></tr><tr><td>Percent</td><td>Displays the revenue share for the parent agent’s account.</td></tr><tr><td>Memo</td><td>A note about the agent, shown as Agent Memo in the agent list.</td></tr><tr><td><a href="#agent-type">Agent Type</a></td><td>The dropdown menu provides various options.</td></tr><tr><td><a href="#api-type">API Type</a></td><td>Specifies the method used for handling player funds and game sessions. </td></tr><tr><td><a href="#site-endpoint">Site Endpoint</a></td><td>Defines the agent's backend callback URL used to handle requests from the <code>/gold_api</code> endpoint</td></tr></tbody></table>

### Agent Type

* **Point Manager**:\
  The <kbd>Point Manager</kbd> role is responsible for creating sub-agents and allocating API points to their downline. However, this role does not have access to operate or manage the casino site.
* **Both Manager**:\
  The <kbd>Both Manager</kbd> role combines the responsibilities of both the Point Manager and Site Manager. This role can create sub-agents, allocate API points to the downline, and manage casino site operations, offering full access to both agent network management and casino operations.
* **Site Manager**:\
  The <kbd>Site Manager</kbd> role is focused solely on operating the casino site. While this role can manage site operations, it does not have the ability to create sub-agents or manage the agent network.

### API Type

* &#x20;[<kbd>**Seamless**</kbd>](https://my.nexusggr.com/app/docs/getting-started/api-types/seamless)\
  The player’s balance remains in the casino wallet. The system communicates directly with the game provider during gameplay to update the balance in real-time without requiring manual transfers.
  * Example: When a player starts a game, the balance is checked and updated directly from the casino wallet without moving funds.
* &#x20;[<kbd>**Transfer**</kbd>](https://my.nexusggr.com/app/docs/getting-started/api-types/transfer)\
  The player’s balance is transferred from the casino wallet to the game provider's wallet when the game starts, and any winnings or remaining balance are transferred back when the session ends.
  * Example: When a player launches a slot game, 100 USDT is deducted from the casino wallet and moved to the game wallet. After the session, the remaining balance and winnings are transferred back to the casino wallet.

### Site Endpoint

The Site Endpoint is used exclusively for the <kbd>Seamless API</kbd>. \
This allows the system to communicate with the agent’s platform for tasks such as balance updates, game results, and transaction handling.

* Example: When a player completes a bet, the system sends a `/gold_api` request to the specified Site Endpoint to update the player’s balance and record the game outcome.

> **Important:** When entering the Site Endpoint on the API Settings page, ensure that it is an `https` domain and does not include `/gold_api` at the end, as `/gold_api` will be appended automatically when sending API requests.

Please note that the API panel is limited to creating sub-agents only.

To create user accounts in Transfer mode, please utilize the `user_create` API request.

## Deposit & Withdrawal

To deposit or withdraw API balance to a sub-agent, click the sub-agent’s row in the agent list and choose <kbd>Exchange</kbd> in the menu that opens. In the **Agent Exchange** dialog, enter the amount in **Balance**, choose **Deposit** or **Withdraw** in **Type**, and click <kbd>Confirm</kbd>.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/agents-menu-exchange.png" alt="The menu of a sub-agent’s row on the Agent Manage page, with Exchange marked" width="776" height="488"><figcaption><p>Agent Manage</p></figcaption></figure>

## **Agent Jackpot Config**

To set the Agent Jackpot, click the agent’s row and choose <kbd>Jackpot</kbd> in the menu. The settings open in the **Agent Jackpot Config** dialog.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/agents-menu-jackpot.png" alt="The menu of a sub-agent’s row on the Agent Manage page, with Jackpot marked" width="776" height="488"><figcaption><p>Agent Manage</p></figcaption></figure>

## **Deleting an Agent**

To delete an agent, click its row, choose <kbd>Delete</kbd>, the last item in the menu, and confirm.

> **Warning:** Before deleting a sub-agent, ensure that all their balance is transferred to your main account, *as any remaining balance will be **lost upon deletion**.*

# Statistics

## Agent Statistics

On the <kbd>Agent Statistics</kbd> page, you can view the API balance consumption of direct sub-agents on an hourly or daily basis within a specified date range in chart format.

[`https://my.nexusggr.com/app/agent_statistics`](https://my.nexusggr.com/app/agent_statistics)

## User Staticstics

On the <kbd>User Statistics</kbd> page, you can view the bet summary of users from selected agents within a specified date range. \
[`https://my.nexusggr.com/app/user_statistics`](https://my.nexusggr.com/app/user_statistics)

To export the data in Excel format, click the buttons located at the top left of the table.


# Free Spins

## Overview

The **Free Spins** page lets you reward users who are playing slot games right now. Two rewards can be given from it:

* **Bonus**: one winning round worth up to an amount you choose. Bonuses work on all slot games of supported providers.
* **Free Tour**: a set of free base spins at a fixed bet level that together pay close to an amount you choose. Free tours work on `PRAGMATIC` games only for now.

You can also cancel a bonus or a free tour that has not paid out yet.

The same actions are available from your site backend through the API: see [Bonus API](https://my.nexusggr.com/app/docs/integration/bonus-api) and [FreeSpin Tour API](https://my.nexusggr.com/app/docs/integration/freespin-tour-api). The page's tables are there too: [Player List](https://my.nexusggr.com/app/docs/integration/game-api/player-list), [Bonus History](https://my.nexusggr.com/app/docs/integration/bonus-api/bonus-history) and [Tour History](https://my.nexusggr.com/app/docs/integration/freespin-tour-api/tour-history).

## Opening the page

In the back office, open **Games → Free Spins**, or go to:\
[`https://my.nexusggr.com/app/free_spins`](https://my.nexusggr.com/app/free_spins)

If you do not see the menu item, the page has not been enabled for your agent. Ask your upline or support.

## Playing Users

The **Playing Users** table lists the users who are playing a slot game under your agent right now, with their game, balance, bet, total debit and credit, and RTP. It refreshes every 5 seconds. Admins choose the agent at the top of the table.

Each row has these buttons:

* **Bonus**: give the user a bonus on the game they are playing.
* **Free Tour**: give the user a free tour on that game. Shown only for games that support free tours.
* **Control RTP**: set the user's target RTP. See [Control RTP](https://my.nexusggr.com/app/docs/getting-started/back-office/control-rtp).

## Giving a Bonus

Click **Bonus** and fill in:

| Field       | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| **Max Bet** | The highest total bet per spin, in your currency, at which the bonus round is given |
| **Amount**  | The most the bonus round pays, in your currency, with at most 2 decimals    |

How it works:

* **Amount** is taken from your agent balance as soon as you click **Give**.
* The bonus is given on the user's next round on that game at a total bet of **Max Bet** or less. That round pays between 70% and 100% of **Amount**.
* The user pays that round's bet as usual and gets its win like any other win.
* When the round ends, what it did not pay comes back to your agent balance.
* If the user already has a bonus on the game, the new one waits until the earlier ones are given.

## Giving a Free Tour

Click **Free Tour** and fill in:

| Field                  | Description                                                              |
| ---------------------- | ------------------------------------------------------------------------ |
| **Bet Level**          | The bet of each free spin: `1` is the game's minimum bet, `2` the next one, and so on |
| **Spins**              | Number of free spins, `1` – `1000`                                       |
| **Amount**             | Target payout of the whole tour, in your currency. The tour pays close to it, never more |
| **Expires in (hours)** | How long the tour stays playable, `1` – `720` hours                      |

How it works:

* What the tour will really pay is worked out when it is created. A Transfer agent pays it from the agent balance, which must cover the full **Amount**. A Seamless agent's balance is not touched: the site pays the player what the rounds win.
* The user plays the free spins in that game without paying for them.
* If a Transfer agent's tour expires or is canceled, what it has not paid comes back to the agent balance.
* A user can have only one tour on a game at a time.

## Bonuses and Free Tours tables

Below the users, the **Bonuses** and **Free Tours** tables show what was given, with its amount, what it has paid, and its status. Filter them by agent (admins only), user, game and date, then click **Search**.

**Bonus status**

| Status       | Meaning                                                        |
| ------------ | -------------------------------------------------------------- |
| **Creating** | Being sent to the game server                                  |
| **Waiting**  | Given, waiting for the user's next round within **Max Bet**    |
| **Running**  | The user is in the bonus round                                 |
| **Finished** | The bonus round is over                                        |
| **Refused**  | The game server refused it. All of the amount came back        |
| **Canceled** | Canceled. What it had not paid came back                       |

**Free tour status**

| Status       | Meaning                                                        |
| ------------ | -------------------------------------------------------------- |
| **Active**   | Can be played. **Spins Left** shows how many spins remain      |
| **Finished** | All of its spins were played                                   |
| **Expired**  | Its time ran out. What it had not paid came back               |
| **Canceled** | Canceled. What it had not paid came back                       |
| **Failed**   | It could not be created                                        |

## Canceling

Click **Cancel** on a row of either table.

* **Bonus**: a waiting bonus is canceled at once, and all of its amount comes back. A running bonus can be canceled only once the user has left its round alone for a day.
* **Free Tour**: an active tour is canceled at once, and what it has not paid comes back.

**Cancel** is not shown for a bonus or tour that is already over.


# IP Whitelist

## **Overview**

The **IP Whitelist** is a security feature that ensures only authorized backend IP addresses are allowed to access the casino API. To ensure secure communication, agents must register their backend IP addresses into the IP Whitelist on the API Settings page. This process allows the **Web Application Firewall (WAF)** rule to validate and approve access to the API server from those specific IP addresses.

[`https://my.nexusggr.com/app/settings`](https://my.nexusggr.com/app/settings)

## **How it Works:**

1. **Agent IP Registration**:\
   Agents need to register their backend IP (either **IPv4** or **IPv6**) in the IP Whitelist on the API Settings page of the API panel to enable access to the casino API.
2. **WAF Validation**:\
   The **Web Application Firewall (WAF)** will verify the registered IP address. Once validated, the agent's backend can successfully communicate with the API server.
3. **Duplicate IP Handling**:\
   If an agent tries to register an IP address that is already whitelisted, an error message will appear indicating the IP is duplicated. In this case, no further registration is necessary.
4. **IPv4/IPv6 Requirement**:\
   It is mandatory that the agent's backend IP is either **IPv4** or **IPv6**. \
   Agents can obtain their server’s IP by running one the following commands in the CLI of their server system:<br>

   ```bash
   curl ifconfig.me
   curl ipinfo.io/ip
   curl api.ipify.org
   curl icanhazip.com
   ```

   \
   This command will return the server’s **IPv4** or **IPv6** address, which should then be registered on the whitelist.


   # Control RTP

Available for Slot Games Only

Agents can view and update the RTP (Return to Player) for users on the following page:

[`https://my.nexusggr.com/app/users`](https://my.nexusggr.com/app/users)

## **What is RTP?**

RTP is the percentage of the total bet that a player is expected to win back over time. For example, if the RTP is set at 90% and the user bets 100, the user can win a maximum of 90.

* **Note:** RTP is not related to the GGR (Gross Gaming Revenue) share percentage.

Even if the RTP is set to 90%, the user's **real RTP** may fluctuate and will attempt to reach the target RTP while the game is played.

# Sportsbook

This section explains how to configure the sportsbook behavior and integration points from the Backoffice. These settings control the visual appearance, user redirection, and betting logic of the sportsbook.

[`https://my.nexusggr.com/app/config_sport`](https://my.nexusggr.com/app/config_sport)

To configure the sportsbook, open **Configuration** › **Sportsbook** in the back office menu.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/config-sportsbook-menu.png" alt="The Configuration group of the back office menu, with Sportsbook marked" width="248" height="182"><figcaption></figcaption></figure>

Pick the agent in **Agent**: your own account is selected first, and the list holds every agent under you. Change the settings and click <kbd>Save</kbd>.

<figure><img src="https://my.nexusggr.com/app/docs/_assets/docs/img/config-sportsbook.png" alt="The Sportsbook Configuration page with an agent selected" width="776" height="685"><figcaption><p>Sportsbook Configuration</p></figcaption></figure>

> **Note:** <kbd>Apply to downline</kbd> copies the sportsbook settings of the selected agent to every agent under it. <kbd>Save as</kbd> saves the agent’s whole game configuration (bets, live casino, sportsbook, RTP and jackpot) to a file, and <kbd>Load from</kbd> loads such a file into the selected agent.

***

#### **Theme**

The **Theme** setting controls the visual appearance of the sportsbook interface.

**Purpose**

* Match the sportsbook UI with your brand identity
* Ensure consistent styling when embedded via iframe or opened directly

**What it affects**

* Color scheme (primary / secondary colors)
* Buttons, backgrounds, and UI accents
* Overall look & feel of the sportsbook

**Usage**

* Select a predefined theme from the dropdown
* Themes are managed by the system and cannot be edited by partners.\
  (Theme editor will be added soon.)

**Recommendation**

* Choose the same theme used by your main website for a seamless user experience

***

#### Cashout RTP

The **Cashout RTP** defines the return-to-player percentage applied when users request a **cashout before the event is settled**.

**Purpose**

* Control cashout profitability
* Manage risk and exposure on early settlements

**How it works**

* Higher RTP → better cashout value for players
* Lower RTP → more conservative cashout offers

**Example**

* Cashout RTP: `92%`
* If the calculated fair value is `100.00`, the offered cashout will be `92.00`

**Notes**

* Accepted values: `5` to `95`
* This setting applies only to **cashout bets**
* It does not affect normal bet settlement RTP

***

#### Min Stake and Max Stake

The smallest and the largest stake a player can place on one bet, in the agent’s currency (shown next to the field names).

**Notes**

* The bet slip refuses a stake outside this range
* Max Stake cannot be lower than Min Stake

***

#### Default Stake Amounts

The quick stake buttons of the bet slip, separated by commas.

**Example**

```
5,25,50,100
```

**Notes**

* Up to four amounts are shown, from the smallest
* Amounts outside the Min Stake to Max Stake range are left out when you save
* Players can change their own quick stakes in the bet slip settings

***

#### Login URL

The **Login URL** defines where users are redirected when authentication is required.

**Purpose**

* Integrate the sportsbook with your existing user system
* Redirect unauthenticated users to your platform login page

**Usage**

* Enter the full URL of your login page
* The sportsbook will redirect users automatically if they are not logged in

**Example**

```
https://partner-website.com/login || sendPostMessage
```

**Best Practices**

* Ensure the login page supports redirect-back after successful login
* Use HTTPS only

***

#### Deposit URL

The **Deposit URL** specifies where users are redirected when they attempt to place a bet without sufficient balance.

**Purpose**

* Seamless redirection to your payment or wallet system
* Improve conversion by guiding users directly to deposit

**Usage**

* Enter the full URL of your deposit or cashier page

**Example**

```
https://partner-website.com/deposit
```

**When it is triggered**

* User clicks “Place Bet” with insufficient balance
* User explicitly selects a deposit action inside the sportsbook

***

#### Integration

Sportsbook is available through the "game\_launch" API using the provider\_code and game\_code parameters.

"provider\_code": "SPORTSBOOK"\
"game\_code": ""


# Seamless

Our API offers a **seamless integration solution**, enabling direct management of user balances with enhanced flexibility and security.

With **Seamless Mode**, each time a user initiates a spin, the API retrieves the user's balance from your platform and transmits the spin results accordingly. This ensures real-time synchronization between your system and the API, requiring your backend to handle **user balance requests and transaction processing** efficiently.

## **Key Advantages**

* ✅ **Full Control Over User Balances** – Your platform manages deposits, withdrawals, transaction logs, and statistical data independently.
* ✅ **Enhanced Security** – User balances remain within your system, mitigating risks associated with potential malicious activities from third-party API providers.
* ✅ **Multi-API Compatibility** – Integrate multiple APIs without conflicts, ensuring smooth operation across different providers.
* ✅ **Real-Time Transaction Processing** – The API communicates directly with your backend to retrieve user balances, verify authority, and update transactions based on betting outcomes.

By leveraging this **Seamless Integration**, your casino can efficiently manage user balances across various gaming providers, ensuring a **secure, flexible, and uninterrupted gaming experience**.


# Transfer

## **What is Transfer API?**

**Transfer API** is a streamlined integration method where player funds are transferred to our system, and we manage their balances directly. It simplifies transaction handling by offloading balance management to our API, making the process more efficient and reducing backend complexity.

***

## 🚀 **How It Works:**

1. **API User Creation:**
   * You create an **API user** linked to the player’s account on your platform.
   * This API user acts as the player’s wallet within our system.
2. **Balance Transfer:**
   * Before starting a game, the player transfers a portion of their site balance to their **API user account**.
   * When a user transfers **X** balance to their API account, the agent supplies **X** from their **remaining API balance** to the player’s API account.
   * This means:\
     ➔ **Agent balance** = Agent’s own balance + Total user balances
3. **Game Play:**
   * Once the player starts a game, your platform **does not track** the balance changes from the player’s spins — we handle that directly.
   * All in-game balance adjustments happen within the API environment.
4. **Settlement:**
   * After the game session ends, the updated balance can be retrieved from the API and settled accordingly.

***

## 🆚 **How is it Different from Seamless Integration?**

| **Feature**                     | **Transfer API**                                             | **Seamless Integration**                                          |
| ------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------- |
| **Funds Management**            | Funds are transferred to our API and managed by us.          | Funds remain in your system and are managed through your backend. |
| **Deposits/Withdrawals**        | Funds are stored in our database.                            | Funds are stored in your database.                                |
| **Balance Changes During Play** | No need to track balance changes during play — we handle it. | Balance changes are reported back to your system for processing.  |
| **API Complexity**              | Direct API call — quick and simple.                          | API call + backend interaction — more complex.                    |

***

## ✅ **Why Use Transfer API?**

✔️ **Simplified Setup:** Just create an API user and transfer funds — no complex backend tracking needed.\
✔️ **Fast Transactions:** Direct communication with our system ensures quicker response times.\
✔️ **Reduced Backend Load:** Offloads balance management to our system, reducing server stress.\
✔️ **Accurate Balancing:** Agent balances are automatically adjusted based on user transfers.

***

**Transfer API** makes managing player funds easier, faster, and more secure — giving you a hassle-free way to handle game balances!

# Game API

## API access

[`https://my.nexusggr.com/app/settings`](https://my.nexusggr.com/app/settings)

All agent information can be retrieved from the API Settings page, including the following details:

* API Endpoint
* Agent Token
* Agent Secret
* Site Endpoint

Please refer to the API Settings page whenever you need to review or verify your integration settings.

> **Important:** Ensure that these credentials are stored securely and are not shared with unauthorized parties.



# Game API

## API access

[`https://my.nexusggr.com/app/settings`](https://my.nexusggr.com/app/settings)

All agent information can be retrieved from the API Settings page, including the following details:

* API Endpoint
* Agent Token
* Agent Secret
* Site Endpoint

Please refer to the API Settings page whenever you need to review or verify your integration settings.

> **Important:** Ensure that these credentials are stored securely and are not shared with unauthorized parties.
>
> # Provider List

This is an API endpoint for retrieving the list of game providers.

## **Endpoint**

```
POST https://api.nexusggr.com
```

## **Request Body**
```json
{
    "method": "provider_list",
    "agent_code": "testAgent",
    "agent_token": "41f5cc794aef2b138c715cf25f767cc1"
}
```
<table><thead><tr><th width="183">Key</th><th width="145">Type</th><th>Description</th></tr></thead><tbody><tr><td>method</td><td>string</td><td>The method type ( <code>provider_list</code>)</td></tr><tr><td>agent_code</td><td>string</td><td>The agent's code</td></tr><tr><td>agent_token</td><td>string</td><td>The agent's authentication token</td></tr></tbody></table>

## **Success Response Example**

```json
{
  "status": 1,
  "code": 7777777,
  "msg": "SUCCESS",
  "providers": [
    {
      "code": "PRAGMATIC",
      "name": "Pragmatic Play",
      "type": "slot",
      "status": 1
    }
  ]
}
```

| Key       | Type            | Description                   |
| --------- | --------------- | ----------------------------- |
| status    | integer (32bit) | `1` – Success, `0` – Failure  |
| code      | integer (32bit) | `7777777` – Success           |
| msg       | string          | Response message              |
| providers | array           | List of available providers   |
| code      | string          | Provider code                 |
| name      | string          | Provider name                 |
| type      | string          | Provider type, e.g. `slot`    |
| status    | integer (32bit) | `1` – Open, `0` – Maintenance |

***

## **Failure Response Example**

```json
{
  "status": 0,
  "code": 7770500,
  "msg": "Internal Error"
}
```

| Key    | Type            | Description   |
| ------ | --------------- | ------------- |
| status | integer (32bit) | `0` – Failure |
| code   | integer (32bit) | Error code    |
| msg    | string          | Error message |

# Game List

This is an API endpoint for retrieving a list of games associated with a specific provider.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

#### game\_list (v1)

**Method:** `game_list`

```json
{
    "method": "game_list",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "provider_code": "PRAGMATIC"
}
```

**Supported providers for `game_list`:**

```
All providers
```

#### game\_list\_v2 (v2)

**Method:** `game_list_v2`

```json
{
    "method": "game_list_v2",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "provider_code": "PRAGMATIC"
}
```

**Supported providers for `game_list_v2`:**

```
PRAGMATIC, PGSOFT, REELKINGDOM, FATPANDA, HABANERO, CQ9
```

| Field           | Type   | Required | Description                   |
| --------------- | ------ | -------- | ----------------------------- |
| `method`        | string | Yes      | `game_list` or `game_list_v2` |
| `agent_code`    | string | Yes      | Your agent code               |
| `agent_token`   | string | Yes      | Your agent API token          |
| `provider_code` | string | Yes      | Provider code                 |

### Response

#### Success — v1

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "games": [
        {
            "id": 1,
            "game_code": "vs243mwarrior",
            "game_name": "Monkey Warrior",
            "banner": "https://.../600x800/vs243mwarrior.webp",
            "banners": {
                "portrait": "https://.../600x800/vs243mwarrior.webp",
                "landscape": "https://.../800x600/vs243mwarrior.webp"
            },
            "status": 1,
            "bet_levels": {
                "1": 0.25,
                "2": 0.5,
                "3": 0.75,
                "4": 1,
                "5": 2.5,
                "6": 5,
                "7": 12.5,
                "8": 25,
                "9": 50,
                "10": 125
            }
        }
    ]
}
```

#### Success — v2

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "games": [
        {
            "id": 1,
            "game_code": "vs243mwarrior",
            "game_name": {
                "en": "Monkey Warrior",
                "hi": "मंकी वारियर™",
                "vi": "Chiến Binh Khỉ",
                "ko": "몽키 워리어",
                "th": "นักรบลิง",
                "zh-hant": "酷猴戰士",
                "zh-hans": "酷猴战士"
            },
            "banner": "https://.../600x800/vs243mwarrior.webp",
            "banners": {
                "portrait": "https://.../600x800/vs243mwarrior.webp",
                "landscape": "https://.../800x600/vs243mwarrior.webp"
            },
            "status": 1,
            "bet_levels": {
                "1": 0.25,
                "2": 0.5,
                "3": 0.75,
                "4": 1,
                "5": 2.5,
                "6": 5,
                "7": 12.5,
                "8": 25,
                "9": 50,
                "10": 125
            }
        }
    ]
}
```

#### `banners`

The game's artwork in two shapes, for whichever layout your lobby uses.

| Key         | Meaning                                         |
| ----------- | ----------------------------------------------- |
| `portrait`  | 600×800 image, the same URL as `banner`         |
| `landscape` | 800×600 image                                   |

`banner` is still sent and still holds the portrait image, so an integration that reads only `banner` keeps working.

> **Optional.** `banners` is left out of the game object when the game has no banner or its provider does not send one yet. Fall back to `banner` when it is missing.

#### `SPORTSBOOK` and `LOTTERY`

These two providers have no game catalogue. Each returns one fixed entry that stands for the whole product, with an empty `game_code`:

| `provider_code` | `game_name`  |
| --------------- | ------------ |
| `SPORTSBOOK`    | `Nexustrike` |
| `LOTTERY`       | `NEXUSLOTO`  |

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "games": [
        {
            "id": 1,
            "game_code": "",
            "game_name": "NEXUSLOTO",
            "banner": "https://.../nexusloto.webp",
            "status": 1
        }
    ]
}
```

`banner` is the provider's banner, or `""` if none is set. The entry has no `banners` or `bet_levels`, and `game_name` is a plain string on `game_list_v2` as well.

#### `bet_levels`

The bets the game offers, as `level number` → `stake of one spin`. Level `1` is always the smallest bet, and the levels go up from there.

| Part  | Meaning                                                 |
| ----- | ------------------------------------------------------- |
| Key   | The bet level, counting from `1`                        |
| Value | What one spin at that level costs, in **your** currency |

The values are worked out for the agent making the request, from your currency and your bet range, so two agents can get different numbers for the same game. How many levels a game has differs per game as well — read the list, don't assume a fixed length.

Use the key as the `bet_level` of [Create Tour](https://my.nexusggr.com/app/docs/integration/freespin-tour-api/create-tour). With `"bet_levels": { "3": 0.75 }`, sending `"bet_level": 3` stakes each of that tour's free rounds at 0.75.

> **`PRAGMATIC` only for now.** `bet_levels` is the one provider that exposes its bet range so far. Every other provider leaves the field out of the game object entirely, so treat it as optional and do not build a UI that expects it everywhere. More providers are planned.

#### Failure

```json
{
    "status": 0,
    "code": 7770500,
    "msg": "Internal Error"
}
```

# Game Launch

This is an API used to retrieve the launch link for a casino player.

## Launch Game

Launches a slot or live game and returns a URL for the player.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

**Method:** `game_launch`

#### Slot game

```json
{
    "method": "game_launch",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "user_code": "test",
    "provider_code": "PRAGMATIC",
    "game_code": "vs20doghouse",
    "lang": "en",
    "rtp": 92,
    "lobby_url": "https://your-site.com/lobby"
}
```

#### Live game

```json
{
    "method": "game_launch",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "user_code": "test",
    "provider_code": "EVOLUTION",
    "game_code": "nxpkul2hgclallno",
    "lang": "en",
    "lobby_url": "https://your-site.com/lobby"
}
```

> For live games, `game_code` is optional. When empty, a lobby URL is returned.

<table><thead><tr><th width="140">Field</th><th width="86">Type</th><th width="116">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Must be <code>game_launch</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Your agent code</td></tr><tr><td><code>agent_token</code></td><td>string</td><td>Yes</td><td>Your agent API token</td></tr><tr><td><code>user_code</code></td><td>string</td><td>Yes</td><td>Player identifier, no whitespace</td></tr><tr><td><code>provider_code</code></td><td>string</td><td>Yes</td><td>Provider code</td></tr><tr><td><code>game_code</code></td><td>string</td><td>Optional</td><td>Game code (optional for live lobby)</td></tr><tr><td><code>lang</code></td><td>string</td><td>Yes</td><td>Language code (e.g. <code>en</code>)</td></tr><tr><td><code>rtp</code></td><td>number</td><td>No</td><td>Target RTP for this launch, <code>0</code> or more; a value above <code>999</code> is treated as <code>999</code>. Not used for live or sports games. If omitted or <code>0</code>, the user's configured RTP is used</td></tr><tr><td><code>lobby_url</code></td><td>string</td><td>No</td><td>URL to redirect the player when they exit the game. Omit it if there is none: an empty string is rejected</td></tr></tbody></table>

### Response

#### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "fc_code": "fc1024",
    "launch_url": "http://pragmaticplay.oaxznmnojw.net/...",
    "token": "9f2b6c1e7a4d3f8b0c5e2a1d6b7f4c3e"
}
```

#### Failure

```json
{
    "status": 0,
    "code": 7770407,
    "msg": "provider_code EVOLUTION is currently disabled"
}
```

# Agent & User Info

This is an API endpoint used to retrieve the balance information for a specific agent.

## **Endpoint**

```
POST https://api.nexusggr.com
```

## **Agent Info**

### **Request Body**
```json
{
  "method": "money_info",
  "agent_code": "testAgent",
  "agent_token": "41f5cc794aef2b138c715cf25f767cc1"
}
```
<table><thead><tr><th width="183">Key</th><th width="145">Type</th><th>Description</th></tr></thead><tbody><tr><td>method</td><td>string</td><td>The method type (<code>money_info</code>)</td></tr><tr><td>agent_code</td><td>string</td><td>The agent's code</td></tr><tr><td>agent_token</td><td>string</td><td>The agent's authentication token</td></tr></tbody></table>

### **Success Response Example**

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "agent": {
        "agent_code": "testAgent",
        "balance": 1000000
    }
}
```

### **Failure Response Example**

```json
{
  "status": 0,
  "code": 7770404,
  "msg": "Invalid Agent."
}
```

***

## **User Info**

### **Request Body**
```json
{
  "method": "money_info",
  "agent_code": "testAgent",
  "agent_token": "41f5cc794aef2b138c715cf25f767cc1",
  "user_code": "testUser"
}
```
<table><thead><tr><th width="183">Key</th><th width="145">Type</th><th>Description</th></tr></thead><tbody><tr><td>method</td><td>string</td><td>The method type (<code>money_info</code>)</td></tr><tr><td>agent_code</td><td>string</td><td>The agent's code</td></tr><tr><td>agent_token</td><td>string</td><td>The agent's authentication token</td></tr><tr><td>user_code</td><td>string</td><td>The user's code</td></tr></tbody></table>

### **Success Response Example**

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "agent": {
        "agent_code": "testAgent",
        "balance": 1000000
    },
    "user": {
        "user_code": "testUser",
        "balance": 100000
    }
}
```

### **Failure Response Example**

```json
{
  "status": 0,
  "code": 7770003,
  "msg": "Invalid User"
}
```

***

## **All Users Info**

### **Request Body**
```json
{
  "method": "money_info",
  "agent_code": "testAgent",
  "agent_token": "41f5cc794aef2b138c715cf25f767cc1",
  "all_users": true
}
```
<table><thead><tr><th width="183">Key</th><th width="145">Type</th><th>Description</th></tr></thead><tbody><tr><td>method</td><td>string</td><td>The method type (<code>money_info</code>)</td></tr><tr><td>agent_code</td><td>string</td><td>The agent's code</td></tr><tr><td>agent_token</td><td>string</td><td>The agent's authentication token</td></tr><tr><td>all_users</td><td>boolean</td><td><code>true</code></td></tr></tbody></table>

### **Success Response Example**

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "agent": {
        "agent_code": "testAgent",
        "balance": 99550000
    },
    "user_list": [
        {
            "user_code": "testUser1",
            "balance": 450000
        },
        {
            "user_code": "testUser2",
            "balance": 20000
        }
    ]
}
```

### **Failure Response Example**

```json
{
  "status": 0,
  "code": 7770400,
  "msg": "all_users must be a boolean"
}
```

# Player List

Lists the users of your agent who are playing a slot game right now, with their game, bet, balance and RTP. This is the list the **Playing Users** table of the [Free Spins](https://my.nexusggr.com/app/docs/getting-started/back-office/free-spins) page shows.

A user is listed once they send a slot transaction, and drops off when they leave the game or stop playing for a short while. A user playing two games shows up once for each game. Only your own users are listed, not those of your sub-agents.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

**Method:** `player_list`

```json
{
    "method": "player_list",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token"
}
```

| Field         | Type   | Required | Description             |
| ------------- | ------ | -------- | ----------------------- |
| `method`      | string | Yes      | Must be `player_list`   |
| `agent_code`  | string | Yes      | Your agent code         |
| `agent_token` | string | Yes      | Your agent API token    |

### Response

#### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "data": [
        {
            "user_code": "test",
            "provider_code": "PRAGMATIC",
            "game_code": "vs20doghouse",
            "bet": 2000,
            "balance": 228500,
            "total_debit": 1520000,
            "total_credit": 1398000,
            "target_rtp": 92,
            "real_rtp": 91.97,
            "updated_at": 1792022400000
        }
    ]
}
```

| Field           | Type    | Description                                                                          |
| --------------- | ------- | ------------------------------------------------------------------------------------ |
| `data`          | array   | One entry per user and game. Empty when nobody is playing                            |
| `user_code`     | string  | The user                                                                             |
| `provider_code` | string  | The provider of the game the user is playing                                         |
| `game_code`     | string  | The game the user is playing                                                         |
| `bet`           | number  | The user's total bet per spin in that game, as of their last transaction             |
| `balance`       | number  | The user's balance. In Seamless mode, the balance your site last returned            |
| `total_debit`   | number  | Everything the user has bet                                                          |
| `total_credit`  | number  | Everything the user has won                                                          |
| `target_rtp`    | number  | The user's target RTP, in percent (see [Control RTP](https://my.nexusggr.com/app/docs/getting-started/back-office/control-rtp)) |
| `real_rtp`      | number  | The user's RTP so far, in percent: `total_credit` ÷ `total_debit` × 100               |
| `updated_at`    | integer | Time of the user's last transaction in that game, in milliseconds since 1970-01-01 (UTC) |

#### Failure

```json
{
    "status": 0,
    "code": 7770500,
    "msg": "Internal Error"
}
```

See [Response Codes](https://my.nexusggr.com/app/docs/integration/response-codes) for the codes every method can return.


# Game Log

This is an API used to retrieve the game log for a specific user or agent, including transaction details for a specified time range.

## End**point**

```
POST https://api.nexusggr.com
```

## **Request Body**

```json
{
  "method": "get_game_log",
  "agent_code": "testAgent",
  "agent_token": "41f5cc794aef2b138c715cf25f767cc1",
  "user_code": "tsetAgent",
  "game_type": "slot",
  "start": "2021-09-17 00:00:00",
  "end": "2021-09-17 23:59:00",
  "page": 0,
  "perPage": 1000
}
```

<table><thead><tr><th width="128">Key</th><th width="89">Type</th><th>Description</th></tr></thead><tbody><tr><td><strong>method</strong></td><td>string</td><td>The method type(<code>get_game_log</code>) </td></tr><tr><td><strong>agent_code</strong></td><td>string</td><td>The agent's code</td></tr><tr><td><strong>agent_token</strong></td><td>string</td><td>The agent's authentication token</td></tr><tr><td><a data-footnote-ref href="#user-content-fn-1"><strong>user_code</strong></a></td><td>string</td><td>The user's code</td></tr><tr><td><a data-footnote-ref href="#user-content-fn-2"><strong>game_type</strong></a></td><td>string</td><td>The type of game for which the log is being retrieved.</td></tr><tr><td><strong>start</strong></td><td>string</td><td>The start date and time for the search in the format <code>yyyy-MM-dd HH:mm:ss</code>.</td></tr><tr><td><strong>end</strong></td><td>string</td><td>The end date and time for the search in the format <code>yyyy-MM-dd HH:mm:ss</code>.</td></tr><tr><td><strong>page</strong></td><td>integer</td><td>The page number for pagination (used for multiple results). Starts at <code>0</code>.</td></tr><tr><td><strong>perPage</strong></td><td>integer</td><td>The number of records to return per page (maximum 1,000,000).</td></tr></tbody></table>

## **Success Response**

<table><thead><tr><th width="132">Key</th><th width="139">Type</th><th>Description</th></tr></thead><tbody><tr><td><strong>status</strong></td><td>integer (32-bit)</td><td>The response status. <code>1</code> means success.</td></tr><tr><td><strong>code</strong></td><td>integer (32-bit)</td><td>The response code. <code>7777777</code> means success.</td></tr><tr><td><strong>msg</strong></td><td>string</td><td>The response message. <code>SUCCESS</code> on success.</td></tr><tr><td><strong>total_count</strong></td><td>integer (32-bit)</td><td>The total number of logs that match the query criteria.</td></tr><tr><td><strong>page</strong></td><td>integer (32-bit)</td><td>The current page number of the results.</td></tr><tr><td><strong>perPage</strong></td><td>integer (32-bit)</td><td>The number of records returned per page (as per the request).</td></tr><tr><td><strong>slot</strong></td><td>array</td><td>A list of game transaction logs matching the request, with each log entry containing transaction details. The key is the <code>game_type</code> sent in the request.</td></tr></tbody></table>

**Transaction Log Details (Inside `slot` array):**

<table><thead><tr><th width="185">Key</th><th width="144">Type</th><th>Description</th></tr></thead><tbody><tr><td><strong>history_id</strong></td><td>integer (64-bit)</td><td>The unique ID of the transaction history entry. It does not change, except once: at a one-time change of the history IDs, announced to you in advance, the entries made before it get new <code>history_id</code> values. To match an entry with one you already have, for example when you fetch a time range again, use <code>provider_code</code> + <code>txn_id</code> + <code>txn_type</code>, not <code>history_id</code>.</td></tr><tr><td><strong>agent_code</strong></td><td>string</td><td>The code of the agent who processed the transaction.</td></tr><tr><td><strong>user_code</strong></td><td>string</td><td>The code of the user who made the transaction.</td></tr><tr><td><strong>provider_code</strong></td><td>string</td><td>The code of the game provider.</td></tr><tr><td><strong>game_code</strong></td><td>string</td><td>The unique game identifier (e.g., <code>vs20doghouse</code>).</td></tr><tr><td><strong>type</strong></td><td>string</td><td>The type of transaction (e.g., <code>BASE</code>, <code>FREE</code>).</td></tr><tr><td><strong>bet_money</strong></td><td>double</td><td>The amount of money bet by the user.</td></tr><tr><td><strong>win_money</strong></td><td>double</td><td>The amount of money won by the user.</td></tr><tr><td><strong>txn_id</strong></td><td>string</td><td>The unique transaction ID. In Seamless mode, the <code>txn_id</code> your site endpoint received for this transaction (<code>txn_id_v2</code> for a transaction before October 15, 2026) (see <a href="https://my.nexusggr.com/app/docs/integration/seamless-api/transaction-site-endpoint">Transaction (Site Endpoint)</a>).</td></tr><tr><td><strong>txn_type</strong></td><td>string</td><td>The type of transaction (e.g., <code>debit_credit</code>)</td></tr><tr><td><strong>user_start_balance</strong></td><td>double</td><td>The user's balance before the transaction.</td></tr><tr><td><strong>user_end_balance</strong></td><td>double</td><td>The user's balance after the transaction.</td></tr><tr><td><strong>agent_start_balance</strong></td><td>double</td><td>The agent's balance before the transaction.</td></tr><tr><td><strong>agent_end_balance</strong></td><td>double</td><td>The agent's balance after the transaction.</td></tr><tr><td><strong>created_at</strong></td><td>string</td><td>The date and time when the transaction was created.</td></tr></tbody></table>

### **Example Success Response**

```json
{
  "status": 1,
  "code": 7777777,
  "msg": "SUCCESS",
  "total_count": 340,
  "page": 0,
  "perPage": 1000,
  "slot": [
    {
      "history_id": 777,
      "agent_code": "admin",
      "user_code": "test",
      "provider_code": "PRAGMATIC",
      "game_code": "vs20doghouse",
      "type": "BASE",
      "bet_money": 2000,
      "win_money": 0,
      "txn_id": "64a83f2fc597acc9004eec52c3f84c30",
      "txn_type": "debit_credit",
      "user_start_balance": 230500,
      "user_end_balance": 228500,
      "agent_start_balance": 22092000,
      "agent_end_balance": 22092000,
      "created_at": "2021-09-17T12:50:42.000Z"
    },
    ...
  ]
}
```

### **Failure Response Example**

```json
{
    "status": 0,
    "code": 7770400,
    "msg": "perPage must be less than or equal to 1000000"
}
```

#### **Explanation:**

<table><thead><tr><th width="97">Key</th><th width="141">Type</th><th>Description</th></tr></thead><tbody><tr><td><strong>status</strong></td><td>integer (32-bit)</td><td>Indicates the response status. A value of <code>0</code> indicates a failure.</td></tr><tr><td><strong>code</strong></td><td>integer (32-bit)</td><td>The response code. In this case, <code>7770400</code> indicates an invalid parameter was provided.</td></tr><tr><td><strong>msg</strong></td><td>string</td><td>A brief message describing the error. In this case, it names the invalid parameter and the specific issue.</td></tr></tbody></table>

[^1]: If not specified, the API will return the entire transaction history for the agent.

[^2]: `slot` for slot games, `live` for live casino; any other value returns sports transactions


# In-Game History

Returns a provider-hosted URL where you can view a player's game history for a specific game.

Unlike `get_game_log`, this does not return transaction records directly — it returns a link to the provider's history page.

> **Availability:** Currently supported for **Pragmatic Play Slot** only (`provider_code`: `PRAGMATIC`). Other providers will return code `7770407`.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

**Method:** `get_game_history`

```json
{
    "method": "get_game_history",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "user_code": "test",
    "provider_code": "PRAGMATIC",
    "game_code": "vs20doghouse"
}
```

<table><thead><tr><th width="145">Field</th><th width="89">Type</th><th width="117">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Must be <code>get_game_history</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Your agent code</td></tr><tr><td><code>agent_token</code></td><td>string</td><td>Yes</td><td>Your agent API token</td></tr><tr><td><code>user_code</code></td><td>string</td><td>Yes</td><td>Player identifier</td></tr><tr><td><code>provider_code</code></td><td>string</td><td>Yes</td><td>Must be <code>PRAGMATIC</code> (Pragmatic Play Slot only)</td></tr><tr><td><code>game_code</code></td><td>string</td><td>Yes</td><td>Pragmatic Play slot game code (e.g. <code>vs20doghouse</code>)</td></tr></tbody></table>

### Response

#### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "history_url": "https://game-server.example.com/gs2c/lastGameHistory.do?symbol=vs20doghouse&mgckey=..."
}
```

| Field         | Description                                                 |
| ------------- | ----------------------------------------------------------- |
| `history_url` | URL to open the provider's game history page for the player |

#### Failure

**Invalid provider (not Pragmatic Play Slot):**

```json
{
    "status": 0,
    "code": 7770407,
    "msg": "provider_code PGSOFT does not support game history"
}
```

**External provider error:**

```json
{
    "status": 0,
    "code": 7770502,
    "msg": "External Error : INVALID_GAME"
}
```

**Internal error:**

```json
{
    "status": 0,
    "code": 7770500,
    "msg": "Internal Error"
}
```


# User Balance (Site Endpoint)

Called to retrieve the current balance for a user before or during gameplay.

### Endpoint

```
POST https://{YOUR_SITE}/gold_api
```

**Content-Type:** `application/json`

**Method:** `user_balance`

### Request

```json
{
    "method": "user_balance",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "game_code": "vs20olympgate"
}
```

<table><thead><tr><th width="132">Field</th><th width="104">Type</th><th width="110">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Must be <code>user_balance</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Agent code</td></tr><tr><td><code>agent_secret</code></td><td>string</td><td>Yes</td><td>Agent secret key</td></tr><tr><td><code>user_code</code></td><td>string</td><td>Yes</td><td>User identifier</td></tr><tr><td><code>user_token</code></td><td>string</td><td>Yes</td><td>User session token</td></tr><tr><td><code>game_code</code></td><td>string</td><td>No</td><td>Game being played. Can be missing or empty (e.g. for sportsbook)</td></tr></tbody></table>

### Response

#### Success

Return balance even if it is `0`:

```json
{
    "status": 1,
    "user_balance": 0
}
```

#### Failure

```json
{
    "status": 0,
    "user_balance": 0,
    "msg": "INTERNAL_ERROR"
}
```

Any `status` other than `1` is a failure, and so is no answer within 5 seconds, a network error or an HTTP status other than 2xx: the balance request then fails. The `user_balance` and `msg` of a failure answer are not used (`msg` is only logged).

# Transaction (Site Endpoint)

Called when a bet or win occurs. Your backend must update the user balance and return the updated value.

## Endpoint

```
POST https://{YOUR_SITE}/gold_api
```

**Content-Type:** `application/json`

**Method:** `transaction`

## Request

### Slot transaction

```json
{
    "method": "transaction",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "agent_balance": 10000000,
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "user_balance": 99200,
    "game_type": "slot",
    "slot": {
        "provider_code": "PRAGMATIC",
        "game_code": "vs20midas",
        "type": "BASE",
        "bet_money": 1000,
        "win_money": 200,
        "round_id": 63792613432127,
        "txn_id": "64a83f2fc597acc9004eec52c3f84c30",
        "txn_id_v2": "64a83f2fc597acc9004eec52c3f84c30",
        "txn_type": "debit_credit",
        "is_end": true
    }
}
```

### Free tour transaction

A round of a free tour (see [Create Tour](https://my.nexusggr.com/app/docs/integration/freespin-tour-api/create-tour)) is a slot transaction with four `tour_*` fields added to `slot`. Here the win of the tour's 4th round of 10; see [Free tour rounds](#free-tour-rounds) for the whole sequence.

```json
{
    "method": "transaction",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "agent_balance": 9930000,
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "user_balance": 104000,
    "game_type": "slot",
    "slot": {
        "provider_code": "PRAGMATIC",
        "game_code": "vs20doghouse",
        "type": "BASE",
        "bet_money": 0,
        "win_money": 3500,
        "round_id": 63792613432140,
        "txn_id": "9d2f4b7e1a3c48d6b05e7f21c8a9d3e4",
        "txn_id_v2": "9d2f4b7e1a3c48d6b05e7f21c8a9d3e4",
        "txn_type": "credit",
        "is_end": true,
        "tour_id": "free_tour_777",
        "tour_rest_count": 6,
        "tour_total_win": 15500,
        "tour_end": false
    }
}
```

### Live transaction

```json
{
    "method": "transaction",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "agent_balance": 10000000,
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "user_balance": 102000,
    "game_type": "live",
    "info": "{\"gameresult\":{\"pp\":\"0.0\",\"bb\":\"0.0\",\"gameType\":\"baccarat\",\"perfectPair\":\"false\",\"banker_pair\":\"false\",\"code\":\"0\",\"bighand\":\"false\",\"bg\":\"0.0\",\"player_pair\":\"false\",\"bp\":\"0.0\",\"result\":\"player\",\"score\":\"8\",\"bnc\":\"0.0\",\"sm\":\"2.5\",\"id\":\"15676627318\",\"table\":\"pwnhicogrzeodk79\",\"eitherPair\":\"false\",\"gameId\":\"15676627318\",\"b\":\"0.0\",\"s6\":\"0.0\",\"natural\":\"true\",\"playerBonus\":\"true\",\"pnc\":\"2.0\",\"ep\":\"0.0\",\"bankerBonus\":\"false\",\"prp\":\"0.0\",\"p\":\"2.0\",\"pb\":\"2.0\",\"t\":\"0.0\",\"super6\":\"false\",\"time\":\"00:40:15\",\"smallhand\":\"true\",\"seq\":2304,\"value\":\"player\"}}",
    "live": {
        "provider_code": "EVOLUTION",
        "game_code": "100",
        "type": "baccarat",
        "bet_money": 2000,
        "win_money": 4000,
        "round_id": 15676627318,
        "txn_id": "b7e12d4a8f0c4519a2d6e3b81f5c9047",
        "txn_id_v2": "b7e12d4a8f0c4519a2d6e3b81f5c9047",
        "txn_type": "debit_credit"
    }
}
```

### Sportsbook transaction

```json
{
    "method": "transaction",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "agent_balance": 10000000,
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "user_balance": 102000,
    "game_type": "SB",
    "info": "{\"couponCode\":\"000000561435\",\"status\":\"pending\",\"totalOdds\":3.73,\"potentialWin\":18.64,\"stake\":5,\"payout\":0,\"betslips\":[{\"id\":120,\"sportName\":\"Football\",\"countryName\":\"World\",\"leagueName\":\"Club Friendlies\",\"matchName\":\"Odds - Stromsgodset\",\"homeTeam\":\"Odds\",\"awayTeam\":\"Stromsgodset\",\"marketName\":\"1X2\",\"oddName\":\"W1\",\"oddRate\":1.46,\"oddPoint\":\"696729566|1|1|0\"}],\"settlementData\":{}}",
    "SB": {
        "provider_code": "SPORTSBOOK",
        "game_code": "SPORTSBOOK",
        "type": "accumulator",
        "bet_money": 5,
        "win_money": 0,
        "round_id": 561435,
        "txn_id": "44097c196a8b59b7371ee2ca6fe83999",
        "txn_id_v2": "44097c196a8b59b7371ee2ca6fe83999",
        "txn_type": "debit"
    }
}
```

### Mini game (MN) transaction

```json
{
    "method": "transaction",
    "agent_code": "your_agent_code",
    "agent_secret": "your_agent_secret",
    "agent_balance": 10000000,
    "user_code": "test",
    "user_token": "c3041c6d9146a164387fa454eff7b432",
    "user_balance": 99200,
    "game_type": "MN",
    "MN": {
        "provider_code": "SPRIBE",
        "game_code": "minigame_01",
        "type": "BASE",
        "bet_money": 1000,
        "win_money": 200,
        "round_id": 123456789,
        "txn_id": "3f0a6c1de95b47829c04a7be2d18f635",
        "txn_id_v2": "3f0a6c1de95b47829c04a7be2d18f635",
        "txn_type": "debit_credit"
    }
}
```

### Request fields

<table><thead><tr><th width="144">Field</th><th width="90">Type</th><th width="90">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Always <code>transaction</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Agent code</td></tr><tr><td><code>agent_secret</code></td><td>string</td><td>Yes</td><td>Agent secret key</td></tr><tr><td><code>agent_balance</code></td><td>number</td><td>Yes</td><td>Your agent balance on the platform, with this transaction already applied</td></tr><tr><td><code>user_code</code></td><td>string</td><td>Yes</td><td>User identifier</td></tr><tr><td><code>user_token</code></td><td>string</td><td>No</td><td>User session token. Can be missing or empty, e.g. on a transaction that is sent again</td></tr><tr><td><code>user_balance</code></td><td>number</td><td>Yes</td><td>User balance as your site last returned it, before this transaction</td></tr><tr><td><code>game_type</code></td><td>string</td><td>Yes</td><td>Provider type (see the table below)</td></tr><tr><td><code>slot</code> / <code>live</code> / <code>SB</code> / <code>MN</code> / <code>FH</code></td><td>object</td><td>Yes</td><td>Game object, under the key named by <code>game_type</code></td></tr><tr><td><code>info</code></td><td>string</td><td>Conditional</td><td>Live and sportsbook only: stringified JSON with bet/result details (see below)</td></tr></tbody></table>

### Game object fields

**Important:** The game detail object key **must match** the `game_type` value.

> Example: if `"game_type": "slot"`, the payload must include a `"slot": { ... }` object. If `"game_type": "SB"`, use `"SB": { ... }`.

| game\_type | Provider Type |
| ---------- | ------------- |
| `slot`     | Slot          |
| `live`     | Live Casino   |
| `SB`       | Sportsbook    |
| `MN`       | Mini Game     |
| `FH`       | Fish          |

Fields inside the game object (`slot` / `live` / `SB` / `MN` / `FH`):

<table><thead><tr><th width="144">Field</th><th width="90">Type</th><th width="90">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>provider_code</code></td><td>string</td><td>Yes</td><td>Game provider code</td></tr><tr><td><code>game_code</code></td><td>string</td><td>Yes</td><td>Game identifier</td></tr><tr><td><code>type</code></td><td>string</td><td>Yes</td><td>Bet/round type (e.g. <code>BASE</code>, <code>baccarat</code>)</td></tr><tr><td><code>bet_money</code></td><td>number</td><td>Yes</td><td>Bet amount</td></tr><tr><td><code>win_money</code></td><td>number</td><td>Yes</td><td>Win amount</td></tr><tr><td><code>round_id</code></td><td>integer</td><td>Yes</td><td>Unique ID for one bet. Every transaction the bet produces shares it</td></tr><tr><td><code>txn_id</code></td><td>string</td><td>Yes</td><td>Unique per transaction: every inner spin of a bet has its own. Deduplicate on this field.<br>Since October 15, 2026 (UTC). Before that date it was the <code>round_id</code> as a string, the same on every transaction of one bet.</td></tr><tr><td><code>txn_id_v2</code></td><td>string</td><td>Yes</td><td>The same value as <code>txn_id</code>.<br><strong>Deprecated on October 31, 2026 (UTC):</strong> use <code>txn_id</code> instead.</td></tr><tr><td><code>txn_type</code></td><td>string</td><td>Yes</td><td><code>debit</code>, <code>credit</code>, or <code>debit_credit</code></td></tr><tr><td><code>is_end</code></td><td>boolean</td><td>Conditional</td><td>Sent only when <code>provider_code</code> is <code>PRAGMATIC</code> or <code>PGSOFT</code>. <code>true</code> on the transaction that ends the bet</td></tr><tr><td><code>tour_id</code></td><td>string</td><td>Conditional</td><td>Free tour rounds only: the <code>tour_id</code> given in <code>tour_create</code></td></tr><tr><td><code>tour_rest_count</code></td><td>integer</td><td>Conditional</td><td>Free tour rounds only: rounds left in the tour after this transaction</td></tr><tr><td><code>tour_total_win</code></td><td>number</td><td>Conditional</td><td>Free tour rounds only: what the tour has won so far, this transaction included</td></tr><tr><td><code>tour_end</code></td><td>boolean</td><td>Conditional</td><td>Free tour rounds only: <code>true</code> when the tour ends with this transaction: its last round is over, or its time ran out</td></tr><tr><td><code>bonus_id</code></td><td>string</td><td>Conditional</td><td>Bonus rounds only: the <code>bonus_id</code> given in <code>bonus_create</code></td></tr><tr><td><code>bonus_total_win</code></td><td>number</td><td>Conditional</td><td>Bonus rounds only: what the bonus has won so far, this transaction included</td></tr><tr><td><code>bonus_end</code></td><td>boolean</td><td>Conditional</td><td>Bonus rounds only: <code>true</code> on the transaction that ends the bonus round</td></tr></tbody></table>

The four `tour_*` fields are sent together, and only on free tour rounds (free tours run on `PRAGMATIC` games for now): paid rounds carry none of them. See [Free tour rounds](#free-tour-rounds).

The three `bonus_*` fields are sent together, and only on the transactions of a bonus round (see [Create Bonus](https://my.nexusggr.com/app/docs/integration/bonus-api/create-bonus)). The bonus round's bet is taken from your agent balance as any bet, but its win is not added to it: your site pays it to the player, as the bonus took nothing from your agent balance (bonuses created before this rule took effect in December 2026: the win is added, and after `bonus_end` what the bonus did not pay comes back).

> **`round_id` and `txn_id`**
>
> One bet is not always one payout. A bet can play out over several **inner spins** — tumbling wins, free game rounds, the closing collect — and every one of them is sent as its own transaction.
>
> * `round_id` — one bet (integer). Every transaction that bet produces carries the same value.
> * `txn_id` — unique per inner spin (string). No two transactions ever share it.
>
> **Deduplicate on `txn_id`.** `round_id` is unique per *bet*, not per transaction, so treating it as an idempotency key makes your site drop the win of a round it already booked the bet for.

> **Warning:** **`txn_id` changed on October 15, 2026 (UTC).** Before that date it was the `round_id` as a string, shared by every transaction of one bet. Since then it carries the `txn_id_v2` value, unique per transaction. `txn_id_v2` is deprecated on October 31, 2026 (UTC): if you deduplicate on `txn_id_v2`, move to `txn_id` before then. Both carry the same value until then, so the move needs no change to the IDs you stored from October 15 on. A transaction first sent before October 15 and sent again later arrives with its `txn_id_v2` value in `txn_id`, so match it against the `txn_id_v2` you stored for it.

### Live / Sportsbook `info` field

The `info` field (top-level, for live and sportsbook) is a **stringified JSON** object with bet/result details.

**Sportsbook `info` fields:**

| Field            | Description                                                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `couponCode`     | Bet coupon code                                                                                                              |
| `status`         | `pending`, `won`, `lost`, `cashedout`, or `canceled`                                                                         |
| `totalOdds`      | Combined odds                                                                                                                |
| `potentialWin`   | Potential payout                                                                                                             |
| `stake`          | Bet stake                                                                                                                    |
| `payout`         | Actual payout                                                                                                                |
| `betslips`       | Array of `{ id, sportName, countryName, leagueName, matchName, homeTeam, awayTeam, marketName, oddName, oddRate, oddPoint }` |
| `settlementData` | Settlement details object                                                                                                    |

## Transaction Type Reference

`txn_type` values: `debit`, `credit`, `debit_credit`

| Type           | Description             | `bet_money`         | `win_money`         |
| -------------- | ----------------------- | ------------------- | ------------------- |
| `debit`        | Only send bet amount    | Valid               | Invalid (don't use) |
| `credit`       | Only send win amount    | Invalid (don't use) | Valid               |
| `debit_credit` | Send bet and win amount | Valid               | Valid               |

### Txn examples

One bet (`round_id`) can produce several transactions, each with its own `txn_id`.

```json
// debit — bet only
{ "txn_type": "debit", "bet_money": 2000, "win_money": 0, "round_id": 123456789, "txn_id": "64a83f2fc597acc9004eec52c3f84c30", "txn_id_v2": "64a83f2fc597acc9004eec52c3f84c30" }

// credit — win of an inner spin (same round_id, new txn_id)
{ "txn_type": "credit", "bet_money": 0, "win_money": 1500, "round_id": 123456789, "txn_id": "5c81b0af73e2496db1fa08c6d437e9a2", "txn_id_v2": "5c81b0af73e2496db1fa08c6d437e9a2" }

// credit — win of the next inner spin of that same bet
{ "txn_type": "credit", "bet_money": 0, "win_money": 400, "round_id": 123456789, "txn_id": "e04fd920a1b74c8fb2c3576ad8e1490f", "txn_id_v2": "e04fd920a1b74c8fb2c3576ad8e1490f" }

// debit_credit — the next bet, settled in one transaction
{ "txn_type": "debit_credit", "bet_money": 2000, "win_money": 1500, "round_id": 123456790, "txn_id": "a1b2c3d4e5f6789012345678abcdef01", "txn_id_v2": "a1b2c3d4e5f6789012345678abcdef01" }
```

### Free tour rounds

A free tour is played like any slot session: each of its rounds reaches your site as ordinary transactions, with `tour_id`, `tour_rest_count`, `tour_total_win` and `tour_end` added to `slot`.

* **No bet.** The tour pays its rounds, not the player: a tour round starts with `bet_money` `0`, so there is nothing to take from the player's balance. Its win comes like any other (`credit`), and you add `win_money` to the player's balance and answer with the new balance as usual. Your agent balance does not move for it (`agent_balance` stays as it was): the tour took nothing from it either (tours created before this rule took effect in December 2026: their prize was taken from your agent balance when the tour was created, and each round's win is added back).
* **Where the tour stands.** `tour_rest_count` and `tour_total_win` describe the tour once this transaction is applied: the rounds still to play, and what the tour has paid out so far.
* **The end.** `tour_end` is `true` on the tour's last transaction: its last round is over, or its time ran out during a round. A tour that expires between rounds, or that you cancel, sends no further transaction (for a tour created before this rule took effect in December 2026, what it did not pay out comes back to your agent balance then: see [Create Tour](https://my.nexusggr.com/app/docs/integration/freespin-tour-api/create-tour) and [Cancel Tour](https://my.nexusggr.com/app/docs/integration/freespin-tour-api/cancel-tour)).
* **Handled like any transaction.** Deduplicate on `txn_id`. A transaction sent again carries the same tour fields.

The `slot` part of a tour of 10 rounds, `tour_id` `free_tour_777`:

```json
// round 4 starts: the tour pays it, so no bet; 6 rounds are left after it, 12,000 paid so far
{ "txn_type": "debit", "bet_money": 0, "win_money": 0,
  "round_id": 63792613432140, "txn_id": "1f6c0e9a4b2d47c3a8e5d9b07f3a6c21", "txn_id_v2": "1f6c0e9a4b2d47c3a8e5d9b07f3a6c21",
  "tour_id": "free_tour_777", "tour_rest_count": 6, "tour_total_win": 12000, "tour_end": false }

// round 4 pays 3,500 (same round_id, new txn_id): the tour has paid 15,500 now
{ "txn_type": "credit", "bet_money": 0, "win_money": 3500,
  "round_id": 63792613432140, "txn_id": "9d2f4b7e1a3c48d6b05e7f21c8a9d3e4", "txn_id_v2": "9d2f4b7e1a3c48d6b05e7f21c8a9d3e4",
  "tour_id": "free_tour_777", "tour_rest_count": 6, "tour_total_win": 15500, "tour_end": false }

// round 10, the last, wins nothing: a single transaction, and the tour ends with it
{ "txn_type": "debit_credit", "bet_money": 0, "win_money": 0,
  "round_id": 63792613432171, "txn_id": "c47e2a9f05b84d1e93a6f8b2d0e5c719", "txn_id_v2": "c47e2a9f05b84d1e93a6f8b2d0e5c719",
  "tour_id": "free_tour_777", "tour_rest_count": 0, "tour_total_win": 69960, "tour_end": true }
```

## Response

### Success

Must return the updated user balance:

```json
{
    "status": 1,
    "user_balance": 1000
}
```

The server stores `user_balance` as the user's balance (a missing or non-numeric value is stored as `0`).

### Failure

```json
{
    "status": 0,
    "msg": "INSUFFICIENT_USER_FUNDS"
}
```

`status: 0` refuses a transaction that carries a bet (`bet_money` greater than `0`): the server rolls it back on its side, and later transactions of the same `round_id` that carry no bet are refused without being sent to your site. A transaction without a bet is not refused by `status: 0`: it stays settled and is not sent again. `msg` is only logged.

No answer within 5 seconds, a network error or an HTTP status other than 2xx leaves the result unknown: the server keeps the transaction settled on its side, flags it for reconciliation, and the transaction may be sent to your site again with the same `txn_id`.


# Control Users RTP

Sets the target RTP for multiple users in one request.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

**Method:** `control_users_rtp`

```json
{
    "method": "control_users_rtp",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "user_codes": "[\"test1\",\"test2\"]",
    "rtp": 92
}
```

<table><thead><tr><th width="127">Field</th><th width="121">Type</th><th width="114">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Must be <code>control_users_rtp</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Your agent code</td></tr><tr><td><code>agent_token</code></td><td>string</td><td>Yes</td><td>Your agent API token</td></tr><tr><td><code>user_codes</code></td><td>string</td><td>Yes</td><td>Stringified JSON array of user codes. Codes of users that do not exist are skipped</td></tr><tr><td><code>rtp</code></td><td>number</td><td>Yes</td><td>Target RTP value (0 ~ 999), sent as a JSON number. Unless your agent is a promo agent, it must also be at most <code>99</code>, or at least <code>120</code> for a test agent</td></tr></tbody></table>

> `user_codes` must be a **stringified JSON array**, not a native JSON array.

### Response

#### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "changed_rtp": 92
}
```

#### Failure

```json
{
    "status": 0,
    "code": 7770410,
    "msg": "user_codes must be a JSON array of user codes"
}
```

# Control User RTP

Sets the target RTP for a specific user on a provider.

### Endpoint

```
POST https://api.nexusggr.com
```

**Content-Type:** `application/json`

### Request

**Method:** `control_rtp`

```json
{
    "method": "control_rtp",
    "agent_code": "your_agent_code",
    "agent_token": "your_agent_token",
    "provider_code": "PRAGMATIC",
    "user_code": "test",
    "rtp": 92
}
```

<table><thead><tr><th width="151">Field</th><th width="116">Type</th><th width="117">Required</th><th>Description</th></tr></thead><tbody><tr><td><code>method</code></td><td>string</td><td>Yes</td><td>Must be <code>control_rtp</code></td></tr><tr><td><code>agent_code</code></td><td>string</td><td>Yes</td><td>Your agent code</td></tr><tr><td><code>agent_token</code></td><td>string</td><td>Yes</td><td>Your agent API token</td></tr><tr><td><code>provider_code</code></td><td>string</td><td>Yes</td><td>Game provider code</td></tr><tr><td><code>user_code</code></td><td>string</td><td>Yes</td><td>Target user</td></tr><tr><td><code>rtp</code></td><td>number</td><td>Yes</td><td>Target RTP value (0 ~ 999), sent as a JSON number. Unless your agent is a promo agent, it must also be at most <code>99</code>, or at least <code>120</code> for a test agent</td></tr></tbody></table>

### Response

#### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS",
    "changed_rtp": 92
}
```

#### Failure

```json
{
    "status": 0,
    "code": 7770400,
    "msg": "rtp must be less than or equal to 999"
}
```

# Rate Limit

The following APIs are subject to usage limits:

* **user\_withdraw\_reset** (when "all\_users" is set to true): Once per minute
* **get\_game\_log**: Once per minute
* **game\_list**: Once per second
* **provider\_list**: Once per second
* **agent\_statistics**: Once every 5 seconds

# Response Codes

Every answer of the API carries a numeric `code` next to `status` and `msg`: `7777777` when the call succeeded, a `7770xxx` code when it failed.

## Response format

### Success

```json
{
    "status": 1,
    "code": 7777777,
    "msg": "SUCCESS"
}
```

The method's own fields follow `msg`. `transfer_status` answers `"msg": "Completed"` for a completed transfer.

### Failure

```json
{
    "status": 0,
    "code": 7770405,
    "msg": "user_code is required"
}
```

> **Note:** Decide on `status` or `code`, not on `msg`. The `msg` text is written for people and logs: it often names the exact field or value at fault (for example `provider_code PGSOFT does not support game history`), so its wording varies.

* Every JSON answer comes with HTTP status `200`. Two failures are not JSON: a request body that is not valid JSON is refused with HTTP `400`, and a request from a blocked IP address gets no answer at all.
* A request that fails validation reports its first problem only: `7770405` for a missing field, `7770006` for an invalid `amount`, and `7770400` for anything else, with the reason in `msg`.

## Codes

### Success

| Code      | msg                                          | Meaning           |
| --------- | -------------------------------------------- | ----------------- |
| `7777777` | `SUCCESS` (`Completed` for `transfer_status`) | The call succeeded |

### Request and agent

| Code      | msg                                                                                                                                                                                                         | Meaning                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `7770400` | The reason, for example `perPage must be less than or equal to 1000000`, `lobby_url is not allowed to be empty`, `foo is not allowed`                                                                        | A parameter is invalid: wrong type, out of range, empty, not accepted by the method, or an invalid combination |
| `7770404` | `Invalid Agent.`                                                                                                                                                                                            | Unknown `agent_code`, or a wrong `agent_token`                                                              |
| `7770405` | `<field> is required`, for example `user_code is required`                                                                                                                                                 | A required parameter is missing                                                                             |
| `7770406` | `method is required`, or `Unknown method: <method>`                                                                                                                                                         | The `method` is missing or does not exist                                                                   |
| `7770407` | The reason, for example `provider_code <code> was not found`, `provider_code <code> is currently disabled`, `provider_code <code> is not enabled for this agent`, `provider_code <code> does not support game history` | The provider cannot be used for this request                                                                |
| `7770410` | `user_codes must be a JSON array of user codes`                                                                                                                                                             | `control_users_rtp`: `user_codes` is not a JSON array                                                       |
| `7770412` | `rtp must be less than or equal to 99 when isTest=0 and isPromo=0`, or `rtp must be greater than or equal to 120 when isTest=1 and isPromo=0`                                                               | The RTP is outside the range your agent account allows                                                     |
| `7770414` | `This agent can't use this API.`                                                                                                                                                                            | Your agent type cannot call this method                                                                     |
| `7770415` | `Seamless agent can't use this API.`                                                                                                                                                                        | A Transfer API method was called by a Seamless agent                                                        |
| `7770416` | `Blocked Agent`                                                                                                                                                                                             | The agent is blocked                                                                                        |
| `7770417` | `Deleted Agent`                                                                                                                                                                                             | The agent is deleted                                                                                        |
| `7770429` | `Rate Limit Error`                                                                                                                                                                                          | The method was called again within its [rate limit](https://my.nexusggr.com/app/docs/integration/rate-limit)                      |

### Users, balances, bonuses and tours

| Code      | msg                                                                                                                                   | Meaning                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `7770003` | `Invalid User`                                                                                                                        | The user does not exist                                                                                                                  |
| `7770006` | The reason, for example `amount must be greater than 0`, `amount must have no more than 2 decimal places`                             | The `amount` is invalid                                                                                                                  |
| `7770012` | `Duplicated Agent Sign.`                                                                                                              | `user_deposit` / `user_withdraw`: the `agent_sign` was already used for this user                                                       |
| `7770013` | `agent_sign <agent_sign> was not found for user_code <user_code>`                                                                     | `transfer_status`: there is no transfer with this `agent_sign`                                                                           |
| `7770014` | `Insufficient agent funds.` (`bonus_create` and `tour_create` add the amounts, for example `Insufficient agent funds. (tour: 7000, agent balance: 5000)`) | Your agent balance does not cover the request: `user_deposit`, `bonus_create` and `tour_create` by a Transfer agent, or `game_launch` by a Seamless agent without balance |
| `7770015` | `Insufficient user funds.`                                                                                                            | `user_withdraw`: the user's balance is lower than the `amount`                                                                           |
| `7770017` | `Influencer count exceed.`                                                                                                            | The agent has reached its limit of users                                                                                                 |
| `7770018` | `Processing`                                                                                                                          | `transfer_status`: the transfer has not completed                                                                                        |
| `7770024` | `Duplicated Tour Id.`                                                                                                                 | `tour_create`: the `tour_id` is already used                                                                                             |
| `7770025` | `There is no running tour.`                                                                                                           | `tour_cancel`: no running tour with this `tour_id`                                                                                       |
| `7770026` | `Duplicated Bonus Id.`                                                                                                                | `bonus_create`: the `bonus_id` is already used                                                                                           |
| `7770027` | `There is no such bonus.` (with the reason when the bonus is over, for example `(bonus_id bonus_777 is finished)`)                   | `bonus_cancel`: no open bonus with this `bonus_id` for this user and game                                                                |

### Server

| Code      | msg                                                                                                                                                                   | Meaning                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `7770500` | `Internal Error`                                                                                                                                                      | The request failed on our side. Retry later, and contact support if it keeps happening        |
| `7770502` | `External Error : <reason>`. The reason is the game server's code, or a sentence, for example `External Error : the request to the PRAGMATIC game server failed` | The game server refused the request or did not answer. Each method's page lists its reasons |


# Providers

<table><thead><tr><th width="71">No</th><th width="195">Provider Code</th><th width="187">Provider Name</th><th width="84">Type</th><th>Status</th></tr></thead><tbody><tr><td>1</td><td>EVOLUTION</td><td>Evolution Live</td><td>live</td><td>Maintenance</td></tr><tr><td>2</td><td><strong>PP_LIVE_PRO</strong></td><td>Pragmatic Play Live</td><td>live</td><td>Online</td></tr><tr><td>3</td><td>SPORTSBOOK</td><td>Nexustrike</td><td>SB</td><td>Online</td></tr><tr><td>4</td><td><strong>PRAGMATIC</strong></td><td>Pragmatic Slot</td><td>slot</td><td>Online</td></tr><tr><td>5</td><td><strong>PGSOFT</strong></td><td>PGSoft</td><td>slot</td><td>Online</td></tr><tr><td>6</td><td><strong>HABANERO</strong></td><td>Habanero</td><td>slot</td><td>Online</td></tr><tr><td>7</td><td><strong>BOOONGO</strong></td><td>Booongo</td><td>slot</td><td>Online</td></tr><tr><td>8</td><td><strong>PLAYSON</strong></td><td>Playson</td><td>slot</td><td>Online</td></tr><tr><td>9</td><td><strong>CQ9</strong></td><td>CQ9</td><td>slot</td><td>Online</td></tr><tr><td>10</td><td><strong>EVOPLAY</strong></td><td>Evoplay</td><td>slot</td><td>Online</td></tr><tr><td>11</td><td><strong>TOPTREND</strong></td><td>TopTrend</td><td>slot</td><td>Online</td></tr><tr><td>12</td><td><strong>DREAMTECH</strong></td><td>DreamTech</td><td>slot</td><td>Online</td></tr><tr><td>13</td><td><strong>SPRIBE</strong></td><td>Spribe</td><td>MN</td><td>Online</td></tr><tr><td>14</td><td><strong>HACKSAW</strong></td><td>Hacksaw</td><td>slot</td><td>Online</td></tr><tr><td>15</td><td>FACHAI</td><td>FaChai</td><td>slot</td><td>Online</td></tr><tr><td>16</td><td>PLAYNGO</td><td>Play'n Go</td><td>slot</td><td>Online</td></tr><tr><td>17</td><td>AMUSNET</td><td>Amusnet</td><td>slot</td><td>Online</td></tr><tr><td>18</td><td>EGT</td><td>EGT Digital</td><td>slot</td><td>Online</td></tr><tr><td>19</td><td>SPADEGAMING</td><td>Spadegaming</td><td>slot</td><td>Online</td></tr><tr><td>20</td><td>FASTSPIN</td><td>FastSpin</td><td>slot</td><td>Online</td></tr><tr><td>21</td><td>JOKERGAMING</td><td>Joker Gaming</td><td>slot</td><td>Online</td></tr><tr><td>22</td><td>RUBYPLAY</td><td>RubyPlay</td><td>slot</td><td>Online</td></tr><tr><td>23</td><td>AMATIC</td><td>Amatic</td><td>slot</td><td>Online</td></tr><tr><td>24</td><td>FISHHUNTER</td><td>Fish Hunter</td><td>FH</td><td>Online</td></tr><tr><td>25</td><td>NEXTSPIN</td><td>Next Spin</td><td>slot</td><td>Online</td></tr><tr><td>26</td><td>JILI</td><td>Jili Soft</td><td>slot</td><td>Online</td></tr><tr><td>27</td><td>ROYALGAMING</td><td>Royal Slot Gaming</td><td>slot</td><td>Online</td></tr></tbody></table>