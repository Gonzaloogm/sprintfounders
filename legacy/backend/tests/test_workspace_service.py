import asyncio
import pytest
from unittest.mock import MagicMock, patch

# We need to mock sqlalchemy and other modules BEFORE importing WorkspaceService
# because WorkspaceService has top-level imports of these modules.
# Since we cannot easily install dependencies in this environment,
# and we want to avoid polluting sys.modules globally in a hacky way,
# we use a context manager or a fixture if possible, but for top-level imports
# in the module under test, it's tricky.

# Given the environment constraints, we will keep the mocks but try to make them cleaner.

with patch.dict("sys.modules", {
    "sqlalchemy": MagicMock(),
    "sqlalchemy.ext.asyncio": MagicMock(),
    "sqlalchemy.orm": MagicMock(),
    "sqlalchemy.exc": MagicMock(),
    "models.workspace": MagicMock(),
    "schemas.workspace": MagicMock(),
    "services.strategist": MagicMock(),
}):
    from backend.services.workspace_service import WorkspaceService

class MockWorkspace:
    """Mock Workspace model with only the fields needed for validate_phase_access."""
    def __init__(self, **kwargs):
        self.is_research_validated = kwargs.get("is_research_validated", False)
        self.is_cfo_validated = kwargs.get("is_cfo_validated", False)
        self.is_vc_validated = kwargs.get("is_vc_validated", False)
        self.is_architect_validated = kwargs.get("is_architect_validated", False)
        self.is_uiux_validated = kwargs.get("is_uiux_validated", False)

@pytest.mark.parametrize("phase", ["RESEARCH", "research", "Research"])
def test_validate_phase_access_research_always_allowed(phase):
    workspace = MockWorkspace()
    # Using asyncio.run because pytest-asyncio is not available in the environment
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, phase))
    assert allowed is True
    assert error is None

def test_validate_phase_access_cfo():
    # Blocked
    workspace = MockWorkspace(is_research_validated=False)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "CFO"))
    assert allowed is False
    assert "Complete and Validate Research first" in error

    # Allowed
    workspace = MockWorkspace(is_research_validated=True)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "CFO"))
    assert allowed is True
    assert error is None

def test_validate_phase_access_vc():
    # Blocked
    workspace = MockWorkspace(is_cfo_validated=False)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "VC"))
    assert allowed is False
    assert "CFO Audit must be validated" in error

    # Allowed
    workspace = MockWorkspace(is_cfo_validated=True)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "VC"))
    assert allowed is True
    assert error is None

def test_validate_phase_access_architect():
    # Blocked
    workspace = MockWorkspace(is_vc_validated=False)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "ARCHITECT"))
    assert allowed is False
    assert "VC Simulator must be validated" in error

    # Allowed
    workspace = MockWorkspace(is_vc_validated=True)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "ARCHITECT"))
    assert allowed is True
    assert error is None

def test_validate_phase_access_uiux():
    # Blocked
    workspace = MockWorkspace(is_architect_validated=False)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "UIUX"))
    assert allowed is False
    assert "Technical Architecture must be validated" in error

    # Allowed
    workspace = MockWorkspace(is_architect_validated=True)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "UIUX"))
    assert allowed is True
    assert error is None

@pytest.mark.parametrize("phase", ["BUILDER", "VISUALIZER"])
def test_validate_phase_access_builder_visualizer(phase):
    # Blocked
    workspace = MockWorkspace(is_uiux_validated=False)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, phase))
    assert allowed is False
    assert "UI/UX Blueprint must be validated" in error

    # Allowed
    workspace = MockWorkspace(is_uiux_validated=True)
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, phase))
    assert allowed is True
    assert error is None

def test_validate_phase_access_unknown_phase():
    workspace = MockWorkspace()
    allowed, error = asyncio.run(WorkspaceService.validate_phase_access(workspace, "UNKNOWN"))
    assert allowed is True
    assert error is None
