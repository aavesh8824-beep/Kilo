from unittest.mock import patch

from app.workers.tasks import process_workflow_task


def test_process_workflow_task_requires_workflow_id():
    result = process_workflow_task.run("", "org-1")

    assert result["success"] is False
    assert result["status"] == "invalid_parameters"
    assert result["workflow_id"] == ""


def test_process_workflow_task_requires_org_id():
    result = process_workflow_task.run("workflow-1", "")

    assert result["success"] is False
    assert result["status"] == "invalid_execution_context"
    assert result["workflow_id"] == "workflow-1"


def test_process_workflow_task_passes_trusted_org_context():
    expected = {
        "success": True,
        "status": "executed",
        "workflow_id": "workflow-1",
        "org_id": "org-1",
    }

    async def fake_execute(workflow_id, context):
        assert workflow_id == "workflow-1"
        assert context == {"org_id": "org-1"}
        return expected

    with patch(
        "app.services.workflow_execution_service.WorkflowExecutionService.execute",
        new=fake_execute,
    ):
        result = process_workflow_task.run(" workflow-1 ", " org-1 ")

    assert result == expected


def test_process_lead_task_rejects_empty_id():
    from app.workers.tasks import process_lead_task

    result = process_lead_task.run("")
    assert result["success"] is False
    assert result["status"] == "invalid_parameters"


def test_process_appointment_task_rejects_empty_id():
    from app.workers.tasks import process_appointment_task

    result = process_appointment_task.run("")
    assert result["success"] is False
    assert result["status"] == "invalid_parameters"


def test_run_agent_task_requires_org_id():
    from app.workers.tasks import run_agent_task

    result = run_agent_task.run("ai-email", {"task_id": "t1", "context": {}})
    assert result["success"] is False
    assert result["status"] == "invalid_execution_context"


def test_generate_analytics_task_requires_org_id():
    from app.workers.tasks import generate_analytics_task

    result = generate_analytics_task.run("")
    assert result["success"] is False
    assert result["status"] == "invalid_parameters"


def test_generate_analytics_task_calls_service():
    from app.workers.tasks import generate_analytics_task

    async def fake_snapshot(org_id):
        assert org_id == "org-1"
        return {
            "org_id": "org-1",
            "stats": {"total_leads": 3},
            "metrics_recorded": 1,
        }

    with patch(
        "app.services.analytics_service.AnalyticsService.generate_org_snapshot",
        new=fake_snapshot,
    ):
        result = generate_analytics_task.run(" org-1 ")

    assert result["success"] is True
    assert result["status"] == "generated"
    assert result["org_id"] == "org-1"
