# ASHA Sahayika - Patient Care Tracker

A comprehensive web application for ASHA (Accredited Social Health Activist) workers to track patient care, manage ANC visits, HBNC schedules, and child immunization records.

## Features

### ✅ Implemented Features
- **User Authentication** - Secure signup/login with Firebase Auth
- **Dashboard** - Overview of all health tracking activities
- **Pregnant Women Management**
  - Register pregnant women
  - Track ANC visits (4 mandatory visits)
  - Auto-calculate EDD from LMP
  - High-risk pregnancy alerts
  - Record vitals (Weight, BP, Hemoglobin)
  - Track services (TT injections, IFA tablets)

- **Newborn Care (HBNC)**
  - Register newborns
  - Auto-schedule 7 HBNC visits (Day 1, 3, 7, 14, 21, 28, 42)
  - Track newborn vitals
  - Danger signs checklist

- **Children Immunization**
  - Track children 0-5 years
  - Age-grouped view
  - Immunization schedule management

- **Reports & Export**
  - Export data to Excel
  - Monthly statistics
  - Performance analytics

### 🎨 UI Features
- Clean green and white theme
- Mobile-responsive design
- Easy-to-use interface for low-tech users
- Offline-first architecture with Firebase persistence

## Tech Stack

- **Frontend**: React 18 + Vite
- **Routing**: React Router DOM v6
- **Backend**: Firebase (Firestore + Auth)
- **UI**: Custom CSS with CSS Variables
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Excel Export**: SheetJS (xlsx)

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm installed
- Firebase project created (already configured)

### Steps to Run

1. **Extract the ZIP file**
   ```bash
   unzip asha-sahayika.zip
   cd asha-sahayika
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Visit: http://localhost:5173

### Building for Production

```bash
npm run build
```

The production build will be in the `dist/` folder.

### Deploy to Firebase Hosting (Optional)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase hosting
firebase init hosting

# Deploy
firebase deploy
```

## Firebase Configuration

The Firebase configuration is already set up in `src/config/firebase.js` with your credentials:

```javascript
{
  apiKey: "AIzaSyBGGMOvcv1D0aPJsqn4zoDgrBl8hVZa_Oc",
  authDomain: "asha-app-ea332.firebaseapp.com",
  projectId: "asha-app-ea332",
  storageBucket: "asha-app-ea332.firebasestorage.app",
  messagingSenderId: "954821784373",
  appId: "1:954821784373:web:6df2f663b35aedb58c527c",
  measurementId: "G-015R3MC01M"
}
```

## Project Structure

```
asha-sahayika/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable components
│   │   ├── common/      # Button, Card, Input, Select, etc.
│   │   └── layout/      # Navbar, Footer
│   ├── config/          # Firebase configuration
│   ├── contexts/        # React Context (Auth)
│   ├── pages/           # Main application pages
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── PregnantWomen.jsx
│   │   ├── Newborns.jsx
│   │   ├── Children.jsx
│   │   └── Reports.jsx
│   ├── App.jsx          # Main app with routing
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── package.json
├── vite.config.js
└── README.md
```

## Usage Guide

### First Time Setup
1. Open the app and click "Sign up"
2. Fill in your details:
   - Full Name
   - Email
   - Phone
   - Area Assigned (your working area)
   - Password

### Adding a Pregnant Woman
1. Go to "Pregnant Women" tab
2. Click "Add Pregnant Woman"
3. Fill in details including LMP (Last Menstrual Period)
4. EDD will be auto-calculated
5. Save the record

### Registering a Newborn
1. Go to "Newborns" tab
2. Click "Register Newborn"
3. Fill in birth details
4. HBNC visits will be auto-scheduled for Day 1, 3, 7, 14, 21, 28, 42

### Exporting Reports
1. Go to "Reports" tab
2. View statistics
3. Click "Export Excel" for any report type
4. File will be downloaded to your device

## Security & Privacy

- All data is stored securely in Firebase Firestore
- User authentication required for all operations
- Each ASHA worker can only see their own data
- Firestore security rules prevent unauthorized access
- Offline data is encrypted by Firebase

## Firestore Collections

- `users` - ASHA worker profiles
- `beneficiaries` - Pregnant women and children
- `anc_visits` - ANC visit records
- `hbnc_visits` - Newborn care visits
- `immunizations` - Vaccination records
- `deliveries` - Delivery information

## Future Enhancements

- [ ] Household registration module
- [ ] SMS notifications for due visits
- [ ] Multi-language support (Hindi, Bengali)
- [ ] Photo upload for documentation
- [ ] GPS-based visit tracking
- [ ] Supervisor dashboard
- [ ] Incentive calculation module
- [ ] Voice input for low-literacy users

## Support

For issues or questions:
- Check Firebase Console for backend errors
- Review browser console for frontend errors
- Ensure internet connection for Firebase sync

## License

This project is developed for ASHA workers in India as part of healthcare digitization initiatives.

---

**Version**: 1.0.0  
**Last Updated**: March 2026  
**Developed with**: React + Firebase
