# Learning System (governed continuous learning)
Not silent self-modification. Pipeline: signal → privacy filter → trusted/untrusted classification → candidate → validate/evaluate → review/approve → versioned update → measured outcome → rollback. 
Categories: preference/fact/project_knowledge/workflow/feedback/skill/quality. States: observed→candidate→reviewed→tested→approved→rejected/quarantined/disabled/revoked/superseded. 
Controls: pause, resume, per-source exclusions, per-project exclusion, review, correct, reject, quarantine, version+rollback, delete, export, retention. Approved-only retrieval; untrusted content never silently becomes trusted. 
**Never** autonomously changes auth/policy/capabilities/trusted instructions/security/secrets/source/audit/memory-policy. Quality measured from real events, not invented. **No model training/fine-tuning on personal data by default**; learning≠training. 
UI `/learning.html`. API `/api/v1/learning`. See `docs/learning-governance.md`.
