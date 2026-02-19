# FinanzApp - Personal Finance Tracker for Switzerland

A personal finance/tax tracking application built with Expo/React Native for managing expenses and income in CHF (Swiss Francs).

## Features

### Core Functionality
- ✅ **Offline-first local storage** using SQLite (expo-sqlite)
- ✅ **Currency**: CHF with 2 decimals display
- ✅ **Calendar year selector** (Jan-Dec) with dropdown
- ✅ **Tabs**: Separate views for Expenses and Income
- ✅ **VAT support** from day 1: gross, vatRate %, vatAmount, net (auto-calculated)
- ✅ **Date picker only** - no manual date typing
- ✅ **Add/Edit/Delete records** with long-press actions

### Security
- ✅ **6-digit PIN lock** required only on app launch
- ✅ **Secure PIN storage** - only salted SHA-256 hash stored (never plain PIN)
- ✅ Uses expo-secure-store for PIN hash storage

### Internationalization (i18n)
- ✅ **In-app language switcher** (Spanish 🇪🇸 / German 🇩🇪)
- ✅ **Persisted language preference** - does NOT rely on device locale
- ✅ All UI strings translated

### Receipt Photos
- ✅ **Capture photos** using camera
- ✅ **Select from gallery**
- ✅ **Private storage** in app document directory
- ✅ **Thumbnail preview** in record details
- ✅ **OCR placeholders** ready for future implementation

### Export
- ✅ **CSV export** (Excel compatible with BOM for UTF-8)
- ✅ **PDF export** with title, totals summary, and records table
- ✅ **Android share sheet** integration via expo-sharing
- ✅ Export by selected year

## Project Structure

```
frontend/
├── app/
│   ├── _layout.tsx              # Root layout with providers
│   ├── index.tsx                # PIN lock screen (entry point)
│   └── (app)/
│       ├── _layout.tsx          # Tab navigation layout
│       ├── home.tsx             # Main screen with year/tabs/records
│       ├── add-record.tsx       # Add new record form
│       ├── settings.tsx         # Language & PIN settings
│       └── record/
│           └── [id].tsx         # Edit record screen
├── src/
│   ├── components/
│   │   ├── PinInput.tsx         # PIN input component
│   │   ├── RecordItem.tsx       # Record list item
│   │   ├── TotalsSummaryCard.tsx # Totals display card
│   │   └── YearSelector.tsx     # Year dropdown selector
│   ├── contexts/
│   │   └── AppContext.tsx       # Global app context (language, auth)
│   ├── i18n/
│   │   ├── index.ts             # Translation utilities
│   │   └── translations.ts      # ES/DE translations
│   ├── services/
│   │   ├── auth.ts              # PIN authentication service
│   │   ├── database.ts          # SQLite database operations
│   │   ├── export.ts            # CSV/PDF export service
│   │   └── imageStorage.ts      # Receipt image handling
│   ├── types/
│   │   └── index.ts             # TypeScript type definitions
│   └── utils/
│       ├── calculations.ts      # VAT calculations
│       └── formatting.ts        # Currency/date formatting
└── app.json                     # Expo configuration
```

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- Yarn or npm
- Expo CLI (`npm install -g expo-cli`)
- Android device with Expo Go app installed
- Windows: Enable Developer Mode for symlinks support

### Installation

1. **Install dependencies**:
```bash
cd frontend
yarn install
# or
npm install
```

2. **Start the development server**:
```bash
npx expo start
# or
yarn start
```

3. **Run on Android device**:
   - Open Expo Go app on your Android device
   - Scan the QR code shown in terminal
   - Or use: `npx expo start --android` if you have an emulator

### Run Commands

```bash
# Start Expo development server
npx expo start

# Start with tunnel (for remote access)
npx expo start --tunnel

# Run on Android emulator
npx expo start --android

# Clear cache and restart
npx expo start --clear
```

## Database Schema

### Records Table
```sql
CREATE TABLE records (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,           -- YYYY-MM-DD format
  type TEXT NOT NULL,           -- 'expense' or 'income'
  merchant TEXT NOT NULL,
  gross REAL NOT NULL,          -- Gross amount in CHF
  vatRate REAL NOT NULL,        -- VAT percentage (e.g., 7.7, 8.1)
  vatAmount REAL NOT NULL,      -- Calculated VAT amount
  net REAL NOT NULL,            -- Net amount
  note TEXT,
  receiptImagePath TEXT,        -- Path to stored image
  receiptImageBase64 TEXT,      -- Base64 for display
  ocrText TEXT,                 -- Future: OCR extracted text
  ocrExtractedData TEXT,        -- Future: OCR extracted fields (JSON)
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
```

### Settings Table
```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

## VAT Calculation

The app uses the formula for calculating VAT from gross amount:

```
VAT Amount = Gross × (VAT Rate / (100 + VAT Rate))
Net Amount = Gross - VAT Amount
```

Example with 7.7% VAT on CHF 100.00 gross:
- VAT Amount = 100 × (7.7 / 107.7) = CHF 7.15
- Net Amount = 100 - 7.15 = CHF 92.85

## Export Formats

### CSV Export
- Excel compatible (UTF-8 with BOM)
- Columns: Date, Type, Merchant, Gross, VATRate, VATAmount, Net, Note, ReceiptImagePath, OCRText
- Date format: YYYY-MM-DD

### PDF Export
- Professional layout with company branding
- Summary totals for expenses and income
- Full records table
- Generated using expo-print

## Security Implementation

### PIN Storage
- PIN is never stored in plain text
- Uses SHA-256 hashing with random 16-byte salt
- Both hash and salt stored in expo-secure-store
- PIN only required on app launch (not when returning from background)

## Dependencies

Key packages used:
- `expo-sqlite` - Local SQLite database
- `expo-secure-store` - Secure PIN storage
- `expo-image-picker` - Camera and gallery access
- `expo-file-system` - File operations
- `expo-sharing` - Share sheet integration
- `expo-print` - PDF generation
- `expo-crypto` - SHA-256 hashing
- `@react-native-community/datetimepicker` - Date picker
- `uuid` - Unique ID generation

## Future Enhancements (Prepared)

1. **OCR Integration**: Data model already includes `ocrText` and `ocrExtractedData` fields
2. **XLSX Export**: Structure ready for xlsx library integration
3. **Cloud Backup**: Database can be exported/imported
4. **Multi-currency**: Model can be extended for currency support

## License

Personal use only.
