from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, get_current_user
from app.models.models import User, Organization, OrganizationMember, UserRole
from app.schemas.schemas import UserCreate, UserResponse, Token, LoginRequest
from app.services.audit_service import audit_service

router = APIRouter()

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email is already registered")

    # Get or create default organization
    org = db.query(Organization).first()
    if not org:
        org = Organization(name="Enterprise Global Inc.", domain="enterprise.com", industry="Technology")
        db.add(org)
        db.commit()
        db.refresh(org)

    hashed_pwd = get_password_hash(user_in.password)
    new_user = User(
        email=user_in.email,
        hashed_password=hashed_pwd,
        full_name=user_in.full_name,
        role=user_in.role.value if isinstance(user_in.role, UserRole) else user_in.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Link user to organization
    member = OrganizationMember(
        organization_id=org.id,
        user_id=new_user.id,
        role=new_user.role
    )
    db.add(member)
    db.commit()

    token = create_access_token(new_user.id)
    audit_service.log(db, action="USER_REGISTERED", entity_type="User", user_id=new_user.id, user_email=new_user.email)
    
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(new_user)
    )

@router.post("/login", response_model=Token)
def login_user(login_in: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(user.id)
    audit_service.log(db, action="USER_LOGIN", entity_type="User", user_id=user.id, user_email=user.email)
    
    return Token(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    audit_service.log(db, action="USER_LOGOUT", entity_type="User", user_id=current_user.id, user_email=current_user.email)
    return {"message": "Successfully logged out"}
