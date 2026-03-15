# 🍄 Palan Project - Level 1-1 🍄

Welcome to the **Palan Project**! 🌟 This is a full-stack adventure featuring a **Django Backend** 🐍 and a **React Native Frontend** ⚛️. Our mission? To build a seamless vehicle app experience! 🏎️💨

---

## 🗺️ World Map Overview
*   **Backend Castle:** Django + PostgreSQL/SQLite 🏰
*   **Frontend Kingdom:** React Native (Mobile App) 📱
*   **Final Boss:** Bowser (Bugs & Unorganized Code) 🐉

---

## 🎮 How to Start Your Quest (Setup)

Follow these steps to get the game running on your local machine! 🕹️

### **Step 1: Get Your Mushrooms (Backend Setup)** 🍄
1.  **Activate Your Power-up:** Open your terminal in the root folder and run:
    ```bash
    source venv/bin/activate
    ```
2.  **Gather Supplies:** Install all Python libraries:
    ```bash
    pip install -r requirements.txt
    ```
3.  **Unlock the Secret Door:** Create a `.env` file from the example:
    ```bash
    cp .env.example .env
    ```
4.  **Save Your Progress:** Run the migrations to set up the database:
    ```bash
    python myproject/vehicle_app/manage.py migrate
    ```
5.  **Start the Engine:** Fire up the Django server:
    ```bash
    python myproject/vehicle_app/manage.py runserver
    ```

### **Step 2: Enter the Warp Pipe (Frontend Setup)** 🌀
1.  **Travel to the UI Kingdom:**
    ```bash
    cd ui
    ```
2.  **Hire Your Toads (Dependencies):**
    ```bash
    npm install
    ```
3.  **Bridge the Gap:** If using a physical Android device, run this command to connect to the backend castle:
    ```bash
    adb reverse tcp:8000 tcp:8000
    ```
4.  **Play the Game:** Start the Metro Bundler and launch the app:
    ```bash
    npm start
    # Then in another terminal:
    npx react-native run-android
    ```

---

## 🛠️ Tools of the Trade
*   **Python 3.x** - The magic wand 🪄
*   **React Native** - The legendary sword ⚔️
*   **PostgreSQL/SQLite** - The treasure chest 💎
*   **GitHub** - Our shared map 🗺️

---

## 🏁 Goal Pole
Successfully launch the app, log in, and see your vehicles! If you see the "Game Over" screen (errors), check the logs and try again! 🚩

---

### **Happy Coding, Mario!** 👨‍🔧🧱🧱🐢
