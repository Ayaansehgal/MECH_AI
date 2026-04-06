import requests

BASE_URL = "http://localhost:8000"

def test_api():
    # 1. Login
    print("Testing Login...")
    payload = {
        "username": "admin@cityhospital.com",
        "password": "admin123"
    }
    # Note: OAuth2 request is form data, not JSON
    resp = requests.post(f"{BASE_URL}/auth/token", data=payload)
    if resp.status_code != 200:
        print(f"Login Failed: {resp.status_code} {resp.text}")
        return
    
    data = resp.json()
    token = data["access_token"]
    print(f"Login Success. Token: {token[:20]}...")

    # 2. Access Protected Endpoint
    print("\nTesting /trends (Protected)...")
    headers = {"Authorization": f"Bearer {token}"}
    resp = requests.get(f"{BASE_URL}/trends", headers=headers)
    
    if resp.status_code == 200:
        print("Success! /trends returned data:")
        print(str(resp.json())[:100] + "...")
    else:
        print(f"Failed: {resp.status_code} {resp.text}")

    # 3. Access /regional-risk
    print("\nTesting /regional-risk (Protected)...")
    resp = requests.get(f"{BASE_URL}/regional-risk", headers=headers)
    if resp.status_code == 200:
        print("Success! /regional-risk returned data.")
    else:
        print(f"Failed: {resp.status_code} {resp.text}")

if __name__ == "__main__":
    test_api()
