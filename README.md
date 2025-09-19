# Luqma 🍴

A modern **food ordering app** built with **React Native (Expo)** and **Appwrite**.  
Luqma allows users to explore and customize meals, add them to a shopping cart, manage delivery addresses with map integration, and place orders with ease.

---

## 🚀 Features

- 📱 Cross-platform app (iOS + Android) using Expo
- 🛒 Shopping cart with add/remove/update functionality
- 📍 Delivery address and location management with maps & labels
- 🔑 Secure authentication with Appwrite
- 👤 Profile management (edit name, avatar)

---

## 🛠 Tech Stack

- **Frontend:** React Native (Expo), Tailwind (NativeWind)
- **Backend:** Appwrite (Auth, DB, Storage)
- **Maps:** react-native-maps, Expo Location
- **State Management & Storage:** Zustand (auth, cart) state management, AsyncStorage (persistent local storage for default address)
- **API Handling:** TanStack React Query

---

## 🛠 Additional Technologies Used

- **TypeScript** – type safety
- **Expo Router** – Stack & Tabs navigation

---

## 📱 Screenshots

<p align="left">
  <img src="./assets/screenshots/sign-in.png" alt="Sign-In Screen" width="200" />
  <img src="./assets/screenshots/sign-up.png" alt="Sign-Up Screen" width="200" />
  <img src="./assets/screenshots/home.png" alt="Home Screen" width="200" />
  <img src="./assets/screenshots/search.png" alt="Search Screen" width="200" />
  <img src="./assets/screenshots/details.png" alt="Details Screen" width="200" />
  <img src="./assets/screenshots/cart.png" alt="Cart Screen" width="200" />
  <img src="./assets/screenshots/addresses.png" alt="Addresses Screen" width="200" />
  <img src="./assets/screenshots/map.png" alt="Map Screen" width="200" />
  <img src="./assets/screenshots/save-address.png" alt="Save-Address Screen" width="200" />
  <img src="./assets/screenshots/profile.png" alt="Profile Screen" width="200" />
</p>

---

## 📦 Installation & Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/abdullah12q/Luqma-mobile-app.git
   cd Luqma-mobile-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**  
   Create a `.env` file in the root directory:

   ```env
   EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   EXPO_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_APPWRITE_DATABASE_ID=your_db_id
   EXPO_PUBLIC_APPWRITE_BUCKET_ID=your_bucket_id
   EXPO_PUBLIC_APPWRITE_USER_TABLE_ID=your_user_table_id
   EXPO_PUBLIC_APPWRITE_CATEGORIES_TABLE_ID=your_cat_table_id
   EXPO_PUBLIC_APPWRITE_MENU_TABLE_ID=your_menu_table_id
   EXPO_PUBLIC_APPWRITE_CUSTOMIZATIONS_TABLE_ID=your_customizations_table_id
   EXPO_PUBLIC_APPWRITE_MENU_CUSTOMIZATIONS_TABLE_ID=your_menu_customizations_table_id
   EXPO_PUBLIC_APPWRITE_ADDRESSES_TABLE_ID=your_addresses_table_id
   ```

4. **Run the development server**
   ```bash
   npx expo start
   ```

---

## 📂 Project Structure

```
Luqma/
│── app/               # Expo Router pages
│── components/        # Shared UI components
│── store/             # Zustand state management
│── lib/               # Appwrite configs & helpers
│── constants/         # Images, icons, static data
│── assets/            # Fonts, images
│── .env               # Environment variables
│── package.json
```

---

## 📖 Usage

1. Sign up / Sign in with Appwrite auth
2. Browse menu items and add them to your cart
3. Add a delivery address (map picker + label) or locate current location
4. Place your favorite order from Luqma
5. Edit your profile
