# Screens

Every app screen and website page, with its Figma link and where its buttons lead. Made by script from the Figma file on 2026-12-25, so do not edit it by hand. For code or AI, use [navigation.json](navigation.json): it has every button, its conditions and what it changes.

- **Goes to:** `^` opens a sheet over the screen. The five tabs and Back are left out. Back always returns to the screen the person came from.
- **Home** means the home that fits the moment: 1.8 with no trip, 4.10 for the Summer trip, 4.1 before Kyoto, 4.2 during Kyoto.
- **Summer trip** means the screen that fits its progress: 6.1 while the vote is open, 6.3 when it is closed, 7.8 when day 1 is planned.
- **Kind:** a sheet covers the lower part of the screen it was opened from.
- **0.1 Short message** is the small message that slides in after an action. Every screen shares it.

## App, 178 screens

### 1. Welcome and sign up

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 1.1 | [Welcome](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1565) | screen | 1.2, 4.5, 2.2 |
| 1.2 | [Your email](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1611) | screen | 1.3 |
| 1.3 | [Check your email](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1721) | screen | 1.5, 1.2, 1.4 |
| 1.4 | [Wrong code](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1805) | screen | 1.3 |
| 1.5 | [Your name](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1887) | screen | 1.6 |
| 1.6 | [Food needs at sign up](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-2004) | screen | 1.7 |
| 1.7 | [Notifications at sign up](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-2096) | screen | 2.6, 1.8 |
| 1.8 | [Home, no trips](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-2146) | screen | 4.4, 4.9, 3.1, 2.2, 5.1 |

### 2. Join a trip

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 2.1 | [You are invited](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2031) | screen | 1.2, 2.6, 1.1, Home |
| 2.2 | [Enter trip code](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2091) | screen | 2.4, 2.1, 2.3 |
| 2.3 | [Code not found](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2208) | screen | 2.4, 2.2 |
| 2.4 | [Scan code](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2329) | screen | 2.1, 2.5, 2.2 |
| 2.5 | [Invite expired](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2370) | screen | 1.1, Home |
| 2.6 | [Joining the trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9845) | screen | 4.1 by itself |

### 3. Start a trip

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 3.1 | [Where to](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2415) | screen | 5.6, 5.10, 5.9, 5.2, 3.2 |
| 3.2 | [Dates](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2511) | screen | 3.3 |
| 3.3 | [Trip budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2651) | screen | 3.4 |
| 3.4 | [Review the trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2745) | screen | 3.1, 3.2, 3.3, 12.7, 3.5 |
| 3.5 | [Trip created](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2849) | screen | Home, 11.1, Summer trip |

### 4. Home and travel day

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 4.1 | [Home](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=18-357) | screen | 4.4, 4.9, 7.2, Summer trip, 11.2, 11.1, 7.3, 7.4, 7.6, 7.7, 7.10, 4.11, 8.1, 8.8, 8.9, 9.1 |
| 4.2 | [Today](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-2635) | screen | 4.4, 4.9, 7.29, ^4.3, 7.23, 7.26, 9.10, 4.8, 12.13, 7.6, 7.10 |
| 4.3 | [Running late](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-2755) | sheet | 10.2, ^7.16 |
| 4.4 | [Notifications](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-2804) | screen | 12.9, 9.10, 4.8, Summer trip, 10.2, 9.4, 7.7, 8.1, 8.8, 8.9, 9.7, 9.8, 8.17, 4.9 |
| 4.5 | [Home, loading](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-2908) | screen | Home by itself, 4.7 by itself |
| 4.6 | [Home, offline](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-2966) | screen | 4.4, 4.9, 7.2, 8.10, 7.5, 10.7, 4.5 |
| 4.7 | [Home, something went wrong](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-3097) | screen | 4.5, 12.10 |
| 4.8 | [New stamp](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-3152) | screen | 12.1, Home |
| 4.9 | [No new notifications](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=41-3206) | screen | 12.9, Home |
| 4.10 | [Home, Summer trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9462) | screen | 4.4, 4.9, Summer trip, 11.2, 11.1, 7.11, 9.14, 9.11 |
| 4.11 | [Get ready for Kyoto](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9615) | screen | 8.10, 12.23, 11.2, 9.1, 12.9, 4.12 |
| 4.12 | [Lock screen, day 2](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=192-10382) | screen | 4.2, 4.8 |
| 4.13 | [Trip finished](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9735) | screen | Home, 12.1 |

### 5. Explore

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 5.1 | [Explore](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3049) | screen | 5.8, 5.2, Summer trip, 5.6, 5.9, 5.10, 5.11, 7.18 |
| 5.2 | [Search](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3149) | screen | 5.11, 5.6, 7.2 |
| 5.3 | [Results](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3301) | screen | ^5.5, 5.2, 5.6, 5.9, 7.2, 3.1 |
| 5.4 | [No results](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3369) | screen | ^5.5, 5.2, 5.10 |
| 5.5 | [Filters](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3423) | sheet | back |
| 5.6 | [Destination details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3526) | screen | ^5.7, 3.1 |
| 5.7 | [Add to a trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3622) | sheet | 10.2, Summer trip, 3.1 |
| 5.8 | [Saved places](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3655) | screen | 5.6, 5.9, 5.10, 5.11, 8.1, 8.8, 8.9 |
| 5.9 | [Nikko details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-3599) | screen | 6.1, 3.1 |
| 5.10 | [Naoshima details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-3695) | screen | 6.1, 3.1 |
| 5.11 | [Searching](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9886) | screen | ^5.5, 5.2, 5.12 by itself, 5.4 by itself, 5.3 by itself |
| 5.12 | [Search needs internet](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9951) | screen | ^5.5, 5.2, 5.11, 5.8 |

### 6. Vote together

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 6.1 | [Choose a destination](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=17-153) | screen | 11.1, 5.6, ^6.2, 5.10, 5.9, 5.2, 6.4, 6.3 |
| 6.2 | [Change your vote](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3712) | sheet | back |
| 6.3 | [Vote closed](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3752) | screen | 7.8, 7.11, 10.12 |
| 6.4 | [Vote tied](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=42-3841) | screen | 6.1, 6.3, 10.12 |

### 7. Plan and places

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 7.1 | [Trips](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-3791) | screen | 3.1, 7.2, Summer trip, 9.7, 9.8, 8.17, 2.2 |
| 7.2 | [Trip overview](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-3884) | screen | 11.5, 11.2, 11.1, 7.3, 7.4, 7.6, 7.7, 7.10, 9.10, 9.1, 8.10, 9.4 |
| 7.3 | [Day 1](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-4048) | screen | 11.1, 7.4, 7.20, 7.14, 8.15, 7.12, 9.4, 7.24, 7.27 |
| 7.4 | [Day 2](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=17-309) | screen | 11.1, 7.3, 7.6, 7.5, 7.15, 7.17, 7.35, 7.18, 7.23, 7.26, 7.12 |
| 7.5 | [Day 2 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-347) | screen | 7.19, 7.4, 7.18 |
| 7.6 | [Day 3](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-4246) | screen | 11.1, 7.4, 7.7, 7.21, 7.43, 7.36, 7.25, 7.37, 7.28, 7.39, 7.12 |
| 7.7 | [Day 4](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=31-146) | screen | 11.1, 7.6, 7.10, 7.9, 7.44, 7.31, 8.1, 8.8, 8.9, 7.32, 7.33, 7.34, 7.12 |
| 7.8 | [Kanazawa day 1](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-9804) | screen | 11.1, 7.40, 7.41, 7.42, 7.12 |
| 7.9 | [Day 4 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-4883) | screen | 7.19, 7.7, 8.1, 8.8, 8.9 |
| 7.10 | [Day 5](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=43-4442) | screen | 11.1, 7.7, 7.22, 7.45, 7.38, 9.4, 8.15, 9.15, 9.1, 7.12 |
| 7.11 | [Empty day](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-4604) | screen | 11.1, 7.12, 7.8 |
| 7.12 | [Add a stop](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-4686) | screen | ^7.13 |
| 7.13 | [Set the time](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-4802) | sheet | 7.8, 7.3, 7.4, 7.6, 7.7, 7.10, 10.4 |
| 7.14 | [Edit day 1](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10287) | screen | ^7.16, 7.3 |
| 7.15 | [Edit day](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-5000) | screen | ^7.16, 7.4 |
| 7.16 | [Remove stop](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-5104) | sheet | 7.3, 7.4, 7.6, 7.7, 7.10 |
| 7.17 | [Kiyomizu-dera details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-5128) | screen | ^7.16, 7.29, ^7.30 |
| 7.18 | [Soba Hanare details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-5216) | screen | 7.29, 7.12 |
| 7.19 | [Location off](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=45-5304) | screen | back |
| 7.20 | [Day 1 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-4980) | screen | 7.19, 7.3 |
| 7.21 | [Day 3 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5065) | screen | 7.19, 7.6 |
| 7.22 | [Day 5 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5150) | screen | 7.19, 7.10 |
| 7.23 | [Kennin-ji details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5228) | screen | ^7.16, 7.29, ^7.30 |
| 7.24 | [Yasaka Shrine details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5318) | screen | ^7.16, 7.29, ^7.30 |
| 7.25 | [Tenryuji details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5407) | screen | ^7.16, 7.29, ^7.30 |
| 7.26 | [Dinner in Pontocho details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5496) | screen | ^7.16, 7.29, ^7.30 |
| 7.27 | [Kaiseki dinner details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5585) | screen | ^7.16, 7.29, ^7.30 |
| 7.28 | [Tofu lunch by the river details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=47-5674) | screen | ^7.16, 7.29, ^7.30 |
| 7.29 | [Directions](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5069) | screen | 7.19 |
| 7.30 | [Move stop](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5154) | sheet | 7.3, 7.4, 7.6, 7.7, 7.10 |
| 7.31 | [Kissa Umekoji details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7503) | screen | ^7.16, 7.29, ^7.30 |
| 7.32 | [Tonkatsu Marufuku details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7594) | screen | ^7.16, 7.29, ^7.30 |
| 7.33 | [Umekoji Park details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7684) | screen | ^7.16, 7.29, ^7.30 |
| 7.34 | [Toji details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7774) | screen | ^7.16, 7.29, ^7.30 |
| 7.35 | [Sannenzaka details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7864) | screen | ^7.16, 7.29, ^7.30 |
| 7.36 | [Bamboo grove details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-7953) | screen | ^7.16, 7.29, ^7.30 |
| 7.37 | [Togetsukyo details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-8042) | screen | ^7.16, 7.29, ^7.30 |
| 7.38 | [Nishiki Market details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-8131) | screen | ^7.16, 7.29, ^7.30 |
| 7.39 | [Sagano Romantic Train details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=54-8227) | screen | ^7.16, 7.29, ^7.30 |
| 7.40 | [Omicho Market details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10026) | screen | 7.29, 10.12 |
| 7.41 | [Kenrokuen details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10113) | screen | 7.29, 10.12 |
| 7.42 | [Higashi Chaya details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10200) | screen | 7.29, 10.12 |
| 7.43 | [Edit day 3](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10393) | screen | ^7.16, 7.6 |
| 7.44 | [Edit day 4](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10499) | screen | ^7.16, 7.7 |
| 7.45 | [Edit day 5](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10605) | screen | ^7.16, 7.10 |

### 8. Tickets and payment

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 8.1 | [Place details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-450) | screen | 8.2, 8.8, 8.9, 7.32, 7.31 |
| 8.2 | [Get tickets](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-553) | screen | 8.3, ^8.4, 8.5, ^8.7 |
| 8.3 | [Pay for everyone](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5230) | screen | 8.2, ^8.4, 8.5, ^8.14 |
| 8.4 | [Choose card](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5314) | sheet | 8.5 |
| 8.5 | [Add a card](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5353) | screen | back |
| 8.6 | [Payment failed](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5434) | screen | 8.13, 8.5, 12.21, 8.2, 8.3, 9.7, 10.2 |
| 8.7 | [Confirm payment](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5528) | sheet | 8.13 |
| 8.8 | [Ticket paid](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-678) | screen | 10.2, 7.7 |
| 8.9 | [All tickets paid](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5623) | screen | 7.7, 9.1 |
| 8.10 | [My tickets](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5722) | screen | 8.2, 7.39, 8.1, 8.8, 8.9, 8.15, 7.17, 7.23, 7.25, ^8.11 |
| 8.11 | [Cancel ticket](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5847) | sheet | 8.12 |
| 8.12 | [Refund on the way](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5870) | screen | 8.10 |
| 8.13 | [Paying](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5600) | screen | 8.16, 8.18 by itself, 8.6 by itself, 8.8 by itself, 8.9 by itself, 9.8 by itself, 8.17 by itself |
| 8.14 | [Confirm payment for everyone](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=49-5564) | sheet | 8.13 |
| 8.15 | [Train ticket](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5561) | screen | 8.10 |
| 8.16 | [Payment canceled](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9719) | screen | 8.13 |
| 8.17 | [Payment on the way](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9761) | screen | 10.6 |
| 8.18 | [Payment not confirmed](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-9803) | screen | 8.13, 12.21 |

### 9. Budget and paying back

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 9.1 | [Budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-780) | screen | 9.2, ^9.6, 9.4, 8.15, 9.9 |
| 9.2 | [Add an expense](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5623) | screen | ^9.3, ^12.17, 9.12 |
| 9.3 | [Who shares this](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5720) | sheet | back |
| 9.4 | [Expense details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5794) | screen | 10.12, 10.2, ^12.17, 7.3, ^9.5 |
| 9.5 | [Delete expense](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5895) | sheet | 9.14, 9.11, 9.10, 9.1 |
| 9.6 | [Remind Priya](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5919) | sheet | 9.13, 9.1 |
| 9.7 | [Pay back Tomás](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-5952) | screen | 8.5, ^9.17, 9.8 |
| 9.8 | [Paid back](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6017) | screen | 10.6 |
| 9.9 | [Edit budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6060) | screen | back |
| 9.10 | [Over budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6127) | screen | 9.2, 7.12, 7.6, 9.9, 10.2 |
| 9.11 | [Budget, empty](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6231) | screen | 9.2, 9.9 |
| 9.12 | [Expense added](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6296) | screen | 9.11, 9.10, 9.1, 9.14 |
| 9.13 | [Reminder sent](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6368) | screen | 9.2, 9.1 |
| 9.14 | [Summer budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9920) | screen | 9.2, 9.4, 9.9 |
| 9.15 | [Settle up after the trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9788) | screen | 9.16, 7.10 |
| 9.16 | [Everyone is even](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=186-9878) | screen | 4.13, 10.2 |
| 9.17 | [Confirm paying Tomás](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-10003) | sheet | 8.13 |

### 10. Chat

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 10.1 | [Chats](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6457) | screen | 10.8, 10.2, 10.12, 9.7, 9.8, 8.17, 10.6 |
| 10.2 | [Group chat](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-640) | screen | 7.4, 7.5, 9.4, ^10.3, 10.5 |
| 10.3 | [Share in chat](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6567) | sheet | 10.2, 10.12, 10.9, 10.4, 9.2, ^12.17, ^10.11 |
| 10.4 | [New vote](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6645) | screen | 10.10, 10.2, 10.12, 10.9 |
| 10.5 | [Group chat, typing](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6983) | screen | 10.2, 7.4, 7.5, 9.4, ^10.3, 10.7 |
| 10.6 | [Chat with Kenji](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6728) | screen | 11.3, 9.4 |
| 10.7 | [Message not sent](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6799) | screen | 7.4, 10.2 |
| 10.8 | [New chat](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6867) | screen | 10.6, 11.1, 3.1 |
| 10.9 | [No chats yet](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=50-6929) | screen | 3.1, 2.2 |
| 10.10 | [New vote, three answers](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=60-8173) | screen | 10.2, 10.12, 10.9 |
| 10.11 | [Share my location](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9370) | sheet | 10.2, 10.12, 10.9 |
| 10.12 | [Summer trip chat](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=188-10699) | screen | Summer trip, ^10.3 |

### 11. People and trip settings

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 11.1 | [Add people](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-746) | screen | ^11.10 |
| 11.2 | [People and roles](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6512) | screen | 11.1, 11.3, 12.1, ^11.4 |
| 11.3 | [Friend profile](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6595) | screen | ^11.7, 7.2, 9.7, 9.8, 8.17, 10.6, 9.1, 9.11, 7.1 |
| 11.4 | [Remove person](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6675) | sheet | back |
| 11.5 | [Trip settings](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6698) | screen | ^11.8, ^11.9, 9.9, 11.2, 11.1, ^11.6 |
| 11.6 | [Leave trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6813) | sheet | 7.1, 9.1 |
| 11.7 | [Person options](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6842) | sheet | ^11.11, 12.25 |
| 11.8 | [Trip name](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=192-10312) | sheet | back |
| 11.9 | [Trip dates](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=192-10350) | sheet | 10.2 |
| 11.10 | [Share invite](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=60-7851) | sheet | back |
| 11.11 | [Change role](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-8870) | sheet | back |

### 12. Profile, settings and help

| No. | Screen | Kind | Goes to |
|---|---|---|---|
| 12.1 | [Profile](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-848) | screen | 12.2, 12.13, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8, 12.26, 12.9, 12.10, ^12.11 |
| 12.2 | [Personal information](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-6956) | screen | ^12.17 |
| 12.3 | [Cards and wallets](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7017) | screen | 8.5, ^12.15 |
| 12.4 | [Getting paid back](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7101) | screen | 12.18 |
| 12.5 | [Travel documents](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7154) | screen | ^12.17 |
| 12.6 | [Food needs](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7239) | screen | back |
| 12.7 | [Language and currency](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7331) | screen | back |
| 12.8 | [Privacy and security](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7406) | screen | 12.14, 12.12 |
| 12.9 | [Notification settings](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7503) | screen | back |
| 12.10 | [Help](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7588) | screen | 12.21, 12.22, 12.23, 12.24, 12.25, 12.16 |
| 12.11 | [Sign out](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7689) | sheet | 1.1 |
| 12.12 | [Delete account](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7711) | screen | 1.1 |
| 12.13 | [Stamp details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7793) | screen | 7.4, 7.1 |
| 12.14 | [Your devices](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9314) | screen | back |
| 12.15 | [Card options](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-7964) | sheet | 8.5, ^12.19 |
| 12.16 | [Help during a trip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=51-8010) | screen | 10.2, 10.12, 10.9 |
| 12.17 | [Add a file](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=60-7908) | sheet | 10.12, 10.2 |
| 12.18 | [Add a bank account](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=60-7954) | screen | back |
| 12.19 | [Remove card](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-8910) | sheet | back |
| 12.20 | [Message to support sent](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9271) | screen | 12.10, Home |
| 12.21 | [Help, failed payment](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9015) | screen | 12.3, 12.25 |
| 12.22 | [Help, split by hand](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9061) | screen | 9.1, 7.1, 12.25 |
| 12.23 | [Help, without internet](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9107) | screen | 11.5, 7.1, 4.6 |
| 12.24 | [Help, refunds](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9153) | screen | 8.10, 7.1, 12.25 |
| 12.25 | [Write to support](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=77-9199) | screen | ^12.17, 12.20 |
| 12.26 | [Appearance](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-10034) | screen | back |

### Shared

- [0.1 Short message](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=292-10093)

### Dark examples

The other screens use the same tokens, so they switch by themselves.

[Home (dark)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1019), [Day plan (dark)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1062), [Get tickets (dark)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1085), [Budget (dark)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1149), [4.2 Today](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9107), [5.1 Explore](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9221), [6.3 Vote closed](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9317), [7.3 Day 1](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9403), [7.9 Day 4 map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9578), [8.6 Payment failed](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9669), [8.10 My tickets](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9756), [9.10 Over budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9871), [11.2 People and roles](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-9970), [12.9 Notification settings](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-10050), [8.7 Confirm payment](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-10134), [1.1 Welcome](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=70-10168).

## Website, 64 frames

| Page | Computer | Tablet | Phone |
|---|---|---|---|
| Home | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=22-2) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-916) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-2135) |
| About | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1028) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-1624) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-2839) |
| Press | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1128) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-1722) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-2929) |
| Careers | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1588) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-1986) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=63-3179) |
| Job | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2236) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3521) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4889) |
| Job sent | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2370) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3663) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5023) |
| Article | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2449) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3749) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5101) |
| Get the app | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2551) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3859) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5199) |
| Join a trip | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2780) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4090) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5423) |
| Invite ended | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2871) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4187) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5513) |
| Contact | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-2945) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4269) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5588) |
| Contact, fix errors | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3071) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4401) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5713) |
| Contact sent | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3202) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4539) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5844) |
| Privacy | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3275) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4620) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-5918) |
| Terms | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3360) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4712) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-6003) |
| Not found | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-3444) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-4804) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-6088) |
| Menu |  |  | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=65-6166) |
| Article, sessions | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5042) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5139) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5244) |
| Article, payments | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5339) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5436) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5541) |
| Job, designer | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5636) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5742) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5856) |
| Job, editor | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-5962) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-6068) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-6182) |
| Job, payments | [1440](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-6288) | [834](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-6394) | [390](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=68-6508) |
