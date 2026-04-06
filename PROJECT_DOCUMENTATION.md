# Outbreak Sentinel - Project Documentation

## 1. System Overview
This is a **Multi-Tenant Hospital System** designed for early outbreak detection of infectious diseases using climate data and Machine Learning. It provides hospital administrators and doctors with real-time risk assessments (as Outbreak Sentinel) to improve resource planning.

## 2. Technical Stack
- **Frontend**: React (Vite), Tailwind CSS, Chart.js, Axios, Lucide React.
- **Backend**: FastAPI (Python), Uvicorn, SQLAlchemy ORM, Loguru.
- **Database**: SQLite (File-based: `dengue_app.db`).
- **Machine Learning**: Random Forest Classifier (`scikit-learn`), Joblib.
- **External APIs**: Open-Meteo (Real-time weather data).

## 3. Core Architecture

### Authentication & Multi-Tenancy
- **JWT (JSON Web Tokens)**: Used for stateless, secure session management.
- **RBAC (Role-Based Access Control)**:
  - `Super Admin`: System-wide management.
  - `Hospital Admin`: Manages hospital staff and inventory.
  - `Doctor / Staff`: Views dashboard and generates predictions.
- **Data Isolation**: Each hospital is an independent entity in the database. Users are restricted to data belonging to their designated `hospital_id`.

### Real-Time Data Flow
1. **Live Weather Fetching**: When the dashboard loads, the backend calls the **Open-Meteo API** asynchronously for multiple regions simultaneously.
2. **Deterministic Risk Calculation**: The system processes current temperature and rainfall data:
   - **Temperature**: Favors 26°C - 34°C.
   - **Rainfall**: Favors recent rain events.
3. **ML Predictions**: The dedicated `Predictions` tool uses a trained Random Forest model to analyze provided climate inputs and return a calculated risk probability (0-100%).

## 4. Key Components

### Backend Structure
- `backend/main.py`: Main entry point and router configuration.
- `backend/auth.py`: Authentication logic, token creation, and RBAC.
- `backend/models.py`: Database schema definitions (Hospital, User, Inventory).
- `backend/services/weather.py`: Service for communicating with Open-Meteo.
- `backend/routes/dashboard.py`: Logic for the main dashboard and regional risk summaries.
- `backend/inference.py`: Interface for the Machine Learning model.

### Frontend Structure
- `frontend/src/context/AuthContext.jsx`: Handles global login state and token persistence.
- `frontend/src/pages/DashboardPage.jsx`: The primary monitoring interface.
- `frontend/src/services/api.js`: Centralized Axios instance with request/response interceptors.

## 5. Security Features
- **Passwords**: Never stored in plain text; hashed using **PBKDF2-SHA256**.
- **Secure Headers**: Axios interceptors automatically inject the `Authorization: Bearer <token>` header into all protected API requests.
- **CORS**: Configured to restrict access only to the recognized frontend origin.

## 6. System Workflow (Step-by-Step)

The following diagram illustrates how a user interacts with the system and how data flows through the application:

```mermaid
graph TD
    A[User / Hospital Staff] -->|1. Login| B(Auth Service)
    B -->|2. Verify Token| C[App Interface]
    
    subgraph Dashboard Workflow
        C -->|3. Get Dashboard| D(Regional Risk API)
        D -->|4. Request Weather| E[Open-Meteo API]
        E -->|5. Temp/Rain Data| D
        D -->|6. Calculate Risk| F[ML Heuristics]
        F -->|7. Display Data| C
    end
    
    subgraph Prediction Workflow
        C -->|8. Input Custom Params| G(Predict API)
        G -->|9. Load Model| H[Random Forest Model]
        H -->|10. Probability Score| G
        G -->|11. Display Risk| C
    end
```

### Process Breakdown:
1.  **Identity Verification**: The user logs in. The backend validates credentials and returns a **JWT**. The frontend stores this token and includes it in the header of every subsequent request.
2.  **Dashboard Initialization**: When the Dashboard is opened, the frontend makes parallel requests to the `/regional-risk`, `/trends`, and `/alerts` endpoints.
3.  **Live Environment Check**: The `/regional-risk` endpoint triggers an asynchronous weather fetch. It reaches out to **Open-Meteo** using the stored Latitude/Longitude for each city.
4.  **Risk Synthesis**: The backend receives the weather data, feeds it into the **ML/Heuristic engine**, and calculates the risk score.
5.  **User Visualization**: The frontend receives the formatted JSON data and renders it using **Chart.js** (for trends) and **Tailwind CSS** (for the risk tables and badges).

---
*Documentation updated on 2026-02-11*

