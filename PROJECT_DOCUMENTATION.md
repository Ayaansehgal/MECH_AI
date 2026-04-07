# Outbreak Sentinel - Detailed Project Documentation

## 1. System Overview
Outbreak Sentinel is a robust, multi-tenant public health platform designed for the early detection and prediction of infectious disease outbreaks (specifically Dengue and Malaria) using regional climate data. The system provides a centralized dashboard for hospital administrators and health officials to monitor real-time risk, manage medical inventories, and generate AI-driven forecasts to ensure hospital readiness.

## 2. Technical Stack
The platform is built using a modern, high-performance stack:
- **Frontend**: 
  - **Framework**: React 18+ (Vite)
  - **Styling**: Tailwind CSS
  - **Visualizations**: Chart.js (Trends) and Lucide React (Icons)
  - **State Management**: React Context API (Authentication & Global State)
  - **Data Fetching**: Axios with interceptors for JWT injection
- **Backend**: 
  - **Framework**: FastAPI (Python 3.10+)
  - **Server**: Uvicorn
  - **Logging**: Loguru
  - **Asynchronous Processing**: Native Python `async/await`
- **Database & ORM**: 
  - **Database**: SQLite (Local development/demo)
  - **ORM**: SQLAlchemy
- **Machine Learning**: 
  - **Models**: Random Forest and XGBoost ensembles
  - **Processing**: Scikit-learn, Pandas, NumPy
  - **Serialization**: Joblib for efficient model loading
- **External Integration**: Open-Meteo API for real-time global weather data.

## 3. Core Architecture & Data Flow

### Multi-Tenancy & Security
- **Authentication**: JWT (JSON Web Tokens) for secure, stateless session management.
- **RBAC (Role-Based Access Control)**:
  - `Super Admin`: Full system access, management of global hospitals and users.
  - `Hospital Admin`: Management of hospital-specific staff, inventory, and local reporting.
  - `Doctor / Staff`: Access to prediction tools, dashboard monitoring, and patient summary views.
- **Data Isolation**: Multi-tenancy is enforced at the database level. Every user and inventory item is associated with a `hospital_id`. API endpoints automatically filter data based on the authenticated user's hospital affiliation.

### Database Schema (SQLAlchemy Models)
The system uses three primary entities:
1. **Hospital**: Stores metadata about health facilities (Name, Location, Subscription Tier).
2. **User**: Handles authentication (Email, Hashed Password, Full Name, Role) and links to a Hospital.
3. **Inventory**: Manages critical medical supplies (Item Name, Quantity, Category) linked to a Hospital.

### Predictive Intelligence Logic
The system's "brain" is the inference engine located in `backend/inference.py`.
1. **Feature Engineering**: The models use six primary features for prediction:
   - `rainfall_mm`: Total precipitation (key for mosquito breeding sites).
   - `temperature_c`: Average ambient temperature (affects incubation periods).
   - `humidity_percent`: Relative humidity.
   - `ndvi_index`: Normalized Difference Vegetation Index (measures vegetation greenness via satellite).
   - `population_density`: People per square kilometer.
   - `prior_cases`: Historical case load for the specific region and disease.
2. **The Prediction Pipeline**:
   - **Data Resolution**: If specific features like NDVI or Population Density are missing, the system uses internal lookups (`REGION_NDVI`, `REGION_DENSITY`) based on the city/state.
   - **Inference**: The engine loads specialized `.joblib` model files for either "Dengue" or "Malaria". It passes the processed features through a scaler (if applicable) and into a `RandomForestClassifier`.
   - **Scoring**: A probability score (0-100) is generated.
   - **Categorization**: 
     - `< 30%`: Low Risk (6-week lead time warning).
     - `30% - 65%`: Medium Risk (4-week lead time warning).
     - `> 65%`: High Risk (2-week lead time warning).
   - **Dynamic Contributors**: The system analyzes the input features to explain *why* the risk is high (e.g., "Heavy Rainfall" or "Rising Case Count").

## 4. System Workflow (End-to-End)

```mermaid
graph TD
    A[Public Health Official / Admin] -->|1. Login| B(Authentication Service)
    B -->|2. Generate JWT| C[Frontend SPA]
    
    subgraph Monitoring Workflow
        C -->|3. Fetch Dashboard| D(Dashboard API)
        D -->|4. Async Weather Fetch| E[Open-Meteo API]
        E -->|5. Real-time Climate Data| D
        D -->|6. Calculate Synthetic Risk| F[ML Heuristic Engine]
        F -->|7. Return JSON Dashboard| C
    end
    
    subgraph Forecasting Workflow
        C -->|8. Request Deep Prediction| G(Inference API)
        G -->|9. Load Disease Model| H[Random Forest Model]
        H -->|10. Calculate Outbreak Prob| G
        G -->|11. Return Risk Analysis| C
    end
```

## 5. Deployment & Scalability
- **Containerization**: The project includes a `docker-compose.yml` and specialized Dockerfiles for both frontend and backend, enabling easy deployment to cloud providers (AWS, GCP, Azure).
- **Persistence**: While SQLite is used for development, the SQLAlchemy ORM allows for a seamless transition to PostgreSQL or MySQL for production environments.

---
*Documentation updated: 2026-04-07*

