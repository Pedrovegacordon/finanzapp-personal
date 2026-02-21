# FinanzApp - Personal Finance Tracker

A professional personal finance tracking app built with Expo/React Native for Android.

## Features

- 💰 Track expenses and income in CHF
- 📊 Categories with visual charts
- 🔒 6-digit PIN security
- 📷 Receipt photo attachments
- 📤 Export to CSV/PDF
- 🌐 Multi-language support (ES/DE)
- 💾 Backup & Restore functionality
- 📅 Year-based organization

---

## Build APK (Windows)

### Prerequisites

1. **Node.js** (v18 or higher): https://nodejs.org/
2. **Expo CLI**: Installed automatically via npx
3. **EAS CLI**: Installed automatically via npx
4. **Expo Account**: Create free account at https://expo.dev/signup

### Step-by-Step Instructions

Open **Command Prompt** or **PowerShell** and run these commands:

```bash
# 1. Navigate to the frontend folder
cd frontend

# 2. Install dependencies
npm install

# 3. Login to your Expo account
npx expo login

# 4. Initialize EAS project (creates project ID)
npx eas init

# 5. Build the APK for Android
npx eas build -p android --profile production
```

### What Happens

- `eas init` will link this project to your Expo account and generate a valid `projectId`
- `eas build` will upload your code to Expo's cloud build servers
- After ~10-15 minutes, you'll receive a **download link** for your APK
- Install the APK directly on any Android device

### Build Profiles

| Profile | Command | Output |
|---------|---------|--------|
| Production APK | `npx eas build -p android --profile production` | `.apk` file |
| Production AAB | `npx eas build -p android --profile production-aab` | `.aab` for Play Store |
| Preview APK | `npx eas build -p android --profile preview` | `.apk` for testing |

### Important Notes

- ⚠️ **Expo Go is NOT required** to build the APK
- ⚠️ The build happens in the cloud, not on your local machine
- ⚠️ First build may take longer as it sets up the environment
- ✅ APK can be installed on any Android device (enable "Unknown Sources")

---

## Development

### Run locally with Expo Go

```bash
cd frontend
npm install
npx expo start
```

Scan the QR code with Expo Go app on your phone.

### Project Structure

```
frontend/
├── app/                 # Screens (file-based routing)
│   ├── (app)/          # Main app screens
│   └── _layout.tsx     # Root layout with PIN gate
├── src/
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React contexts (AppContext)
│   ├── i18n/           # Translations (ES/DE)
│   ├── services/       # Data services
│   └── theme/          # Design system
├── app.json            # Expo configuration
└── eas.json            # EAS Build configuration
```

---

## Configuration

### Android Package

- **Package ID**: `com.pedrovegacordon.finanzapp`
- **Version**: 1.0.0
- **Version Code**: 1

### Permissions

- Camera (receipt scanning)
- Storage (photo attachments)

---

## Troubleshooting

### "Invalid UUID appId" Error

Run `npx eas init` to generate a valid project ID.

### Build Fails

1. Ensure you're logged in: `npx expo whoami`
2. Check Expo status: https://status.expo.dev/
3. Try clearing cache: `npx expo start -c`

### Dependencies Issues

```bash
npx expo install --fix
```

---

## License

MIT License - Free for personal and commercial use.
