# Tomotabi mobile app

Expo SDK 58, React Native, TypeScript. How it is built: [../ARCHITECTURE.md](../ARCHITECTURE.md).

## See it on your phone

You need Node 22 or newer, and the app **Expo Go** on the phone.

```bash
npm ci
```

```bash
npx expo start
```

Scan the QR code with the iPhone camera, or inside Expo Go on Android. Phone and computer have to be in the same Wi-Fi. If that does not work, sign in once and use the tunnel:

```bash
npx expo login
```

```bash
npm run phone
```

On the welcome screen tap **Continue with Google** (or Apple). In a build without a server this opens the sample trips, and nobody signs in anywhere. **Continue with email** shows how a new person starts, with an empty home. The code is on the screen. To see an ended card fail, choose the Mastercard. To see the app without internet: Profile, Help, "What works without internet?".

## Checks

```bash
npm run check
```

This needs `npm ci` in `../supabase` once, because the sync tests use its database. The journeys in a browser:

```bash
npm run export:web
```

```bash
npm run e2e
```

## Where to change what

| I want to change | Go to |
|---|---|
| A color, size or font | Figma, export `../tokens.json`, then `npm run tokens` |
| A button or a card | `src/components` |
| A screen | `src/app` |
| How money, votes or routes work | `src/domain`, and `../supabase/migrations` for the server |
| Sample trips and places | `src/data/sample` |
