from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer

from sqlalchemy.orm import Session

import jwt

from app.db import get_db

from app.models.user import User

from app.security import decode_token


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")



def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_error = HTTPException(
        status_code=401,
        detail="Не удалось проверить токен",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = decode_token(token)
    except jwt.InvalidTokenError:
        raise credentials_error
    
    user_id = int(payload["sub"])
    user = db.get(User, user_id)

    if user is None or not user.is_active:
        raise credentials_error
    
    return user




def require_role(*roles):
    def checker(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(
                status_code=403,
                detail="Недостаточно прав"
            )
        
        return user
    return checker

