import os
from datetime import datetime, timezone
from typing import List, Optional, Tuple
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.payroll import Payroll
from app.models.employee import Employee
from app.models.notification import Notification
from app.repositories.payroll import PayrollRepository
from app.repositories.audit import AuditLogRepository
from app.core.config import settings

# PDF generation imports
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

class PayrollService:
    def __init__(self):
        self.payroll_repo = PayrollRepository()
        self.audit_repo = AuditLogRepository()

    def _generate_payslip_pdf(self, payroll: Payroll, employee: Employee) -> str:
        """Helper to render a styled PDF payslip on disk and return the path."""
        payslip_dir = os.path.join(settings.UPLOAD_DIR, "payslips")
        os.makedirs(payslip_dir, exist_ok=True)
        
        filename = f"payslip_{employee.employee_id}_{payroll.year}_{payroll.month}.pdf"
        filepath = os.path.join(payslip_dir, filename)

        # Initialize PDF Document
        doc = SimpleDocTemplate(
            filepath,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()
        
        # Color definitions matching our SaaS layout
        brand_color = colors.HexColor("#1e3a8a")  # Dark blue
        text_color = colors.HexColor("#334155")
        light_bg = colors.HexColor("#f8fafc")

        title_style = ParagraphStyle(
            "Title",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=22,
            textColor=brand_color,
            spaceAfter=6
        )
        
        subtitle_style = ParagraphStyle(
            "Sub",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=10,
            textColor=colors.HexColor("#64748b"),
            spaceAfter=20
        )

        section_heading = ParagraphStyle(
            "SecHead",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=12,
            textColor=brand_color,
            spaceBefore=10,
            spaceAfter=8
        )

        text_style = ParagraphStyle(
            "Text",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=10,
            textColor=text_color
        )

        bold_text = ParagraphStyle(
            "BoldText",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=10,
            textColor=text_color
        )

        story = []

        # Header Block
        story.append(Paragraph("ENTERPRISE HRMS PORTAL", title_style))
        story.append(Paragraph(f"Official Payslip • Period: {payroll.month:02d}/{payroll.year}", subtitle_style))

        # Details Table
        details_data = [
            [Paragraph("Employee ID", bold_text), Paragraph(employee.employee_id, text_style),
             Paragraph("Department", bold_text), Paragraph(employee.department.name if employee.department else "Unassigned", text_style)],
            [Paragraph("Full Name", bold_text), Paragraph(f"{employee.first_name} {employee.last_name}", text_style),
             Paragraph("Job Title", bold_text), Paragraph(employee.job_title, text_style)],
            [Paragraph("Statement Date", bold_text), Paragraph(datetime.now().strftime("%Y-%m-%d"), text_style),
             Paragraph("Status", bold_text), Paragraph(payroll.status, text_style)]
        ]

        details_table = Table(details_data, colWidths=[100, 160, 100, 160])
        details_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), light_bg),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
            ('PADDING', (0,0), (-1,-1), 8),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ]))
        story.append(details_table)
        story.append(Spacer(1, 20))

        # Earnings & Deductions Breakdowns
        story.append(Paragraph("Salary breakdown", section_heading))
        
        breakdown_data = [
            [Paragraph("Item Description", bold_text), Paragraph("Earnings (+)", bold_text), Paragraph("Deductions (-)", bold_text)],
            [Paragraph("Basic Salary", text_style), Paragraph(f"${payroll.basic_salary:,.2f}", text_style), Paragraph("$0.00", text_style)],
            [Paragraph("Performance Bonus", text_style), Paragraph(f"${payroll.bonus:,.2f}", text_style), Paragraph("$0.00", text_style)],
            [Paragraph("Deductions / Penalties", text_style), Paragraph("$0.00", text_style), Paragraph(f"${payroll.deductions:,.2f}", text_style)],
            [Paragraph("Net Salary Paid", bold_text), Paragraph(f"${payroll.net_salary:,.2f}", bold_text), Paragraph("", text_style)]
        ]

        breakdown_table = Table(breakdown_data, colWidths=[240, 140, 140])
        breakdown_table.setStyle(TableStyle([
            ('LINEBELOW', (0,0), (-1,0), 1.5, brand_color),
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
            ('PADDING', (0,0), (-1,-1), 8),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
            ('BACKGROUND', (0,-1), (-1,-1), colors.HexColor("#f1f5f9")),
            ('LINEABOVE', (0,-1), (-1,-1), 1.5, brand_color),
        ]))
        story.append(breakdown_table)
        story.append(Spacer(1, 40))

        # Footer Signature area
        footer_data = [
            [Paragraph("Prepared by: HR Department", text_style), Paragraph("Employee Signature: __________________", text_style)]
        ]
        footer_table = Table(footer_data, colWidths=[270, 270])
        footer_table.setStyle(TableStyle([
            ('VALIGN', (0,0), (-1,-1), 'BOTTOM'),
        ]))
        story.append(footer_table)

        doc.build(story)
        
        # Return path relative to the workspace, ensuring frontend can access it
        relative_path = f"/uploads/payslips/{filename}"
        return relative_path

    async def generate_payroll(
        self, db: AsyncSession, *, employee_id: int, month: int, year: int, bonus: float = 0.0, deductions: float = 0.0, processor_id: int
    ) -> Payroll:
        """Process payroll record and generate the PDF invoice payslip file."""
        # Check if payroll already exists
        existing = await self.payroll_repo.get_by_employee_month_year(db, employee_id, month, year)
        if existing:
            if existing.status == "PAID":
                raise ValueError("Payroll already processed and PAID for this month")
            
            # Fetch employee details
            q = select(Employee).filter(Employee.id == employee_id, Employee.is_deleted == False)
            res = await db.execute(q)
            employee = res.scalars().first()
            if not employee:
                raise ValueError("Employee not found or soft-deleted")
                
            existing.bonus = bonus
            existing.deductions = deductions
            existing.net_salary = existing.basic_salary + bonus - deductions
            
            # Regenerate PDF
            pdf_path = self._generate_payslip_pdf(existing, employee)
            existing.payslip_path = pdf_path
            
            db.add(existing)
            await db.commit()
            await db.refresh(existing)
            return existing

        # Fetch employee details
        q = select(Employee).filter(Employee.id == employee_id, Employee.is_deleted == False)
        res = await db.execute(q)
        employee = res.scalars().first()
        if not employee:
            raise ValueError("Employee not found or soft-deleted")

        basic_salary = employee.salary
        net_salary = basic_salary + bonus - deductions

        db_payroll = Payroll(
            employee_id=employee_id,
            month=month,
            year=year,
            basic_salary=basic_salary,
            bonus=bonus,
            deductions=deductions,
            net_salary=net_salary,
            status="PENDING"
        )
        
        # We need to save the payroll first to pass it to PDF renderer
        db.add(db_payroll)
        await db.commit()
        await db.refresh(db_payroll)

        # Generate PDF slip
        pdf_path = self._generate_payslip_pdf(db_payroll, employee)
        db_payroll.payslip_path = pdf_path
        db.add(db_payroll)

        # Add Notification to user
        if employee.user_id:
            notif = Notification(
                user_id=employee.user_id,
                title="Payroll Generated",
                message=f"Your payroll payslip for {month:02d}/{year} is generated and ready to download. Net pay: ${net_salary:,.2f}."
            )
            db.add(notif)

        await db.commit()
        await db.refresh(db_payroll)

        # Audit
        await self.audit_repo.log_activity(
            db,
            user_id=processor_id,
            action="GENERATE_PAYROLL",
            details=f"Generated payroll for Employee ID {employee_id} for period {month}/{year}"
        )

        return db_payroll

    async def bulk_generate_payroll(
        self, db: AsyncSession, *, month: int, year: int, processor_id: int
    ) -> int:
        """Process payroll for all active, non-deleted employees for a given cycle."""
        q = select(Employee).filter(Employee.is_deleted == False)
        res = await db.execute(q)
        employees = res.scalars().all()

        count = 0
        for emp in employees:
            try:
                await self.generate_payroll(
                    db,
                    employee_id=emp.id,
                    month=month,
                    year=year,
                    bonus=0.0,
                    deductions=0.0,
                    processor_id=processor_id
                )
                count += 1
            except ValueError:
                # Silently skip if already generated for this month
                pass
        return count

    async def pay_salary(self, db: AsyncSession, *, payroll_id: int, processor_id: int) -> Payroll:
        """Mark salary slip as paid, auditing payment completion."""
        payroll = await self.payroll_repo.get(db, payroll_id)
        if not payroll:
            raise ValueError("Payroll record not found")
        if payroll.status == "PAID":
            raise ValueError("Payroll already marked as paid")

        payroll.status = "PAID"
        payroll.processed_at = datetime.now(timezone.utc)
        db.add(payroll)
        await db.commit()
        await db.refresh(payroll)

        await self.audit_repo.log_activity(
            db,
            user_id=processor_id,
            action="PAY_PAYROLL",
            details=f"Paid salary slip ID {payroll_id} for period {payroll.month}/{payroll.year}"
        )
        return payroll

    async def get_history(self, db: AsyncSession, *, employee_id: int) -> List[Payroll]:
        """Fetch salary history entries of an employee."""
        return await self.payroll_repo.get_employee_payroll_history(db, employee_id)

    async def list_payrolls(
        self, db: AsyncSession, *, month: Optional[int] = None, year: Optional[int] = None, status: Optional[str] = None
    ) -> List[Payroll]:
        """Fetch all salary entries filterable by date and status."""
        return await self.payroll_repo.get_all_with_filters(db, month=month, year=year, status=status)

    async def get_stats(self, db: AsyncSession, *, month: int, year: int) -> dict:
        """Fetch payroll monthly expenditure stats."""
        return await self.payroll_repo.get_monthly_expense_stats(db, month, year)
