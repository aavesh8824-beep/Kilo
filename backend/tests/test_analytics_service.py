from datetime import datetime, timezone
from decimal import Decimal
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent))
from conftest import TestingSessionFactory
from app.models import Company, Contact, Customer, Deal, Lead, Organization, Task, Workflow
from app.services.analytics_service import AnalyticsService


@pytest.mark.asyncio
async def test_analytics_dashboard_stats_are_tenant_scoped(test_org):
    async with TestingSessionFactory() as db:
        other_org = Organization(name="Other Org", slug="other-org", plan="standard")
        db.add(other_org)
        await db.flush()

        lead_1 = Lead(
            org_id=test_org.id,
            first_name="Asha",
            last_name="Verma",
            email="asha@org1.example.com",
            status="new",
        )
        lead_2 = Lead(
            org_id=test_org.id,
            first_name="Vikram",
            last_name="Rao",
            email="vikram@org1.example.com",
            status="qualified",
        )
        other_lead = Lead(
            org_id=other_org.id,
            first_name="Other",
            last_name="Tenant",
            email="other@org2.example.com",
            status="new",
        )
        contact = Contact(
            org_id=test_org.id,
            first_name="Asha",
            last_name="Verma",
            email="asha@org1.example.com",
        )
        company = Company(org_id=test_org.id, name="Acme India")
        db.add_all([lead_1, lead_2, other_lead, contact, company])
        await db.flush()

        db.add(Customer(org_id=test_org.id, contact_id=contact.id, company_id=company.id))
        db.add(
            Deal(
                org_id=test_org.id,
                title="Annual Contract",
                company_id=company.id,
                contact_id=contact.id,
                value=Decimal("25000.00"),
                stage="closed_won",
            )
        )
        db.add(
            Workflow(
                org_id=test_org.id,
                name="Welcome",
                trigger_type="lead_created",
                actions=[],
                is_active=True,
            )
        )
        db.add(Task(org_id=test_org.id, title="Follow up", status="pending"))
        await db.commit()

        stats = await AnalyticsService.get_dashboard_stats(org_id=test_org.id, db=db)

    assert stats["total_leads"] == 2
    assert stats["total_customers"] == 1
    assert stats["total_deals"] == 1
    assert stats["total_revenue"] == 25000.0
    assert stats["conversion_rate"] == 50.0
    assert stats["active_workflows"] == 1
    assert stats["pending_tasks"] == 1


@pytest.mark.asyncio
async def test_analytics_record_metric_and_latest_lookup(test_org):
    now = datetime.now(timezone.utc)
    async with TestingSessionFactory() as db:
        recorded = await AnalyticsService.record_metric(
            org_id=test_org.id,
            metric="total_revenue",
            value=12345.5,
            period_start=now,
            period_end=now,
            db=db,
        )
        await db.commit()

        latest = await AnalyticsService.get_latest_metric(
            org_id=test_org.id,
            metric="total_revenue",
            db=db,
        )

    assert recorded["metric"] == "total_revenue"
    assert latest is not None
    assert latest["value"] == 12345.5
