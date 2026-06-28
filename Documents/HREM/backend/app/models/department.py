from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    code = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    manager_id = Column(Integer, ForeignKey("employees.id", use_alter=True, name="fk_dept_manager"), nullable=True)

    # Relationships
    # Note: Circular dependency between Employee and Department is resolved via post_update
    employees = relationship(
        "Employee",
        back_populates="department",
        foreign_keys="Employee.department_id"
    )
    manager = relationship(
        "Employee",
        foreign_keys=[manager_id],
        post_update=True
    )
