"""
Authentication routes for user login/signup
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Optional
import hashlib
import os

router = APIRouter()


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    email: str
    password: str
    name: str


class WalletLoginRequest(BaseModel):
    address: str


class UserResponse(BaseModel):
    id: int
    email: str
    name: Optional[str]
    address: Optional[str]
    token: str
    isAgent: bool


def hash_password(password: str) -> str:
    """Hash password with salt"""
    salt = os.urandom(32)
    pwd_hash = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
    return f"{salt.hex()}${pwd_hash.hex()}"


def verify_password(stored_hash: str, password: str) -> bool:
    """Verify password against stored hash"""
    try:
        salt_hex, pwd_hash = stored_hash.split('$')
        salt = bytes.fromhex(salt_hex)
        pwd_hash_computed = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
        return pwd_hash_computed.hex() == pwd_hash
    except:
        return False


def generate_token(email: str) -> str:
    """Generate a simple JWT-like token"""
    import base64
    import json
    
    payload = {
        'email': email,
        'iat': __import__('time').time(),
    }
    token = base64.urlsafe_b64encode(
        json.dumps(payload).encode()
    ).decode().rstrip('=')
    return token


# In-memory user storage (replace with database queries)
users_db = {
    'test@example.com': {
        'id': 1,
        'email': 'test@example.com',
        'name': 'Test User',
        'password_hash': hash_password('password123'),
        'address': None,
        'is_agent': False,
    }
}

user_id_counter = 2


@router.post("/login", response_model=UserResponse)
async def login(request: LoginRequest):
    """Login with email and password"""
    
    # Look up user
    user = users_db.get(request.email)
    if not user or not verify_password(user['password_hash'], request.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = generate_token(request.email)
    
    return UserResponse(
        id=user['id'],
        email=user['email'],
        name=user['name'],
        address=user.get('address'),
        token=token,
        isAgent=user['is_agent'],
    )


@router.post("/signup", response_model=UserResponse)
async def signup(request: SignupRequest):
    """Create new user account"""
    
    # Check if email already exists
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    global user_id_counter
    
    # Create new user
    new_user = {
        'id': user_id_counter,
        'email': request.email,
        'name': request.name,
        'password_hash': hash_password(request.password),
        'address': None,
        'is_agent': False,
    }
    
    users_db[request.email] = new_user
    user_id_counter += 1
    
    token = generate_token(request.email)
    
    return UserResponse(
        id=new_user['id'],
        email=new_user['email'],
        name=new_user['name'],
        address=None,
        token=token,
        isAgent=False,
    )


@router.post("/wallet-login", response_model=UserResponse)
async def wallet_login(request: WalletLoginRequest):
    """Login or create account with Algorand wallet address"""
    
    global user_id_counter
    
    # Check if wallet already registered
    for email, user in users_db.items():
        if user.get('address') == request.address:
            token = generate_token(email)
            return UserResponse(
                id=user['id'],
                email=user['email'],
                name=user['name'],
                address=user['address'],
                token=token,
                isAgent=user['is_agent'],
            )
    
    # Create new account for wallet
    wallet_email = f"wallet_{request.address[:8].lower()}@algoagents.local"
    
    new_user = {
        'id': user_id_counter,
        'email': wallet_email,
        'name': f"User {user_id_counter}",
        'password_hash': None,
        'address': request.address,
        'is_agent': False,
    }
    
    users_db[wallet_email] = new_user
    user_id_counter += 1
    
    token = generate_token(wallet_email)
    
    return UserResponse(
        id=new_user['id'],
        email=new_user['email'],
        name=new_user['name'],
        address=new_user['address'],
        token=token,
        isAgent=False,
    )
