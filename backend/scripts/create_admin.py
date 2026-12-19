import sys

from sqlalchemy import select

from app.db import SessionLocal

from app.models.user import User

from app.security import hash_password



def main():
    if len(sys.argv) != 4:
        print("Использование: uv run python -m scripts.create_admin <email> <пароль> '<ФИО>'")
        sys.exit()
    db = SessionLocal()
    try:
        admin_email, admin_password, admin_name = sys.argv[1], sys.argv[2], sys.argv[3]
        existing = db.scalar(select(User).where(User.email == admin_email))
        if existing:
            print("Такой email уже есть")
            sys.exit()
            
        user = User(
            email = admin_email,
            password_hash = hash_password(admin_password),
            role = "admin",
            full_name = admin_name,
            phone = ""
        )

        db.add(user)
        db.commit()

        print("Админ создан")

    finally:
        db.close()



if __name__ == "__main__":
    main()