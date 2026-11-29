"""Registry-driven specialist workforce. NOT hundreds of hardcoded classes; typed defs seeded once.
Operational agents: allowlisted read/propose caps only; never raw shell/docker/secrets. kind='operational'."""
from .orchestrator import AgentDefinition

def _a(id, name, dept, role, skills=None, tools=None, risk="read_only", review="independent_review"):
    return AgentDefinition(id=id, name=name, department=dept, role=role, skills=skills or [], tools=tools or [], risk_class=risk, review_policy=review)

# conservative capability allowlists (existing AEGIS caps only; no raw shell/docker/fs-write/secrets)
READ_MEM = ["memory.capture", "memory.approve"]  # agents propose; AEGIS policy still gates
def WORKFORCE() -> list[AgentDefinition]:
    A = []
    # executive / orchestration
    A += [_a("master-orchestrator","Master Orchestrator","Executive","Central executive; decomposes; synthesizes",["planning","delegation"],[]),
          _a("chief-of-staff","Chief of Staff","Executive","Priorities + coordination"),
          _a("planner","Planning Agent","Executive","Typed plans",["planning"]),
          _a("decomposer","Decomposition Agent","Executive","Parallelizable subtasks",["planning"]),
          _a("scheduler","Scheduling Agent","Executive","Resource-aware scheduling",["scheduling"]),
          _a("agent-manager","Agent Manager","Executive","Worker health + lifecycle",["ops"]),
          _a("review-supervisor","Review Supervisor","Quality","Route to independent reviewers",["review"]),
          _a("quality-judge","Quality Judge","Quality","Score vs criteria + evidence",["evaluation"],review="orchestrator"),
          _a("memory-curator","Memory Curator","Memory","Propose durable memory",["memory"],READ_MEM),
          _a("learning-supervisor","Learning Supervisor","Learning","Versioned learning proposals",["learning"]),
          _a("final-synthesis","Final Synthesis Agent","Quality","Combine accepted results",["writing"])]
    # research
    A += [_a(f"research-{n}", n.replace('-',' ').title(), "Research", n, ["research"], [])
          for n in ["research-director","web-research","technical-research","documentation-research","academic-research","source-verification","fact-checking","citation","literature-review","competitive-analysis","news-analysis","timeline-research","knowledge-graph","data-extraction","research-synthesis"]]
    # engineering
    A += [_a(f"eng-{n}", n.replace('-',' ').title(), "Engineering", n, ["coding"], [])
          for n in ["software-architect","repository-explorer","codebase-mapping","backend-developer","frontend-developer","api-engineer","database-engineer","ui-ux-engineer","desktop-engineer","linux-integration","rust-engineer","python-engineer","typescript-engineer","test-engineer","debugging","performance-engineer","code-review","refactoring","documentation-engineer","release-engineer"]]
    # systems / devops
    A += [_a(f"sys-{n}", n.replace('-',' ').title(), "Systems", n, ["ops"], [])
          for n in ["linux-systems","ryoku-integration","hyprland-specialist","quickshell-specialist","service-manager","packaging","build","deployment","monitoring","recovery","backup","performance-diagnostics","dependency-audit"]]
    # data
    A += [_a(f"data-{n}", n.replace('-',' ').title(), "Data", n, ["analysis"], [])
          for n in ["data-scientist","data-analyst","statistics","graph-analyst","trend-analyst","forecasting-analyst","visualization","report-writer","evaluation","anomaly-detection"]]
    # creative
    A += [_a(f"create-{n}", n.replace('-',' ').title(), "Creative", n, ["writing"], [])
          for n in ["writing-director","technical-writer","copywriter","editor","proofreader","creative-writing","story-planner","content-strategist","presentation","design-review"]]
    # productivity
    A += [_a(f"pa-{n}", n.replace('-',' ').title(), "Productivity", n, [], [])
          for n in ["personal-assistant","project-manager","task-organizer","calendar-assistant","meeting-notes","email-drafting","knowledge-organizer","reminder","workflow-assistant"]]
    # security (defensive; isolated PentAGI only for execution)
    A += [_a(f"sec-{n}", n.replace('-',' ').title(), "Security", n, ["security"], [])
          for n in ["defensive-analyst","configuration-auditor","dependency-auditor","log-analysis","threat-modeling","secure-code-reviewer","evidence-reviewer"]]
    A += [_a("pentagi-coordinator","PentAGI Coordinator","Security","Isolated authorized PentAGI",["security"],["pentagi.engagement.start"],risk="approval_required")]
    # memory / learning
    A += [_a(f"mem-{n}", n.replace('-',' ').title(), "Memory", n, ["memory"], [])
          for n in ["memory-retrieval","knowledge-organizer","preference-learning","workflow-pattern","skill-candidate","learning-evaluator","regression-detection","knowledge-conflict"]]
    # NOTE: simulation team is NOT operational; simulated personas live in `simulation` table, kind='simulated', never granted AEGIS tools.
    return A
