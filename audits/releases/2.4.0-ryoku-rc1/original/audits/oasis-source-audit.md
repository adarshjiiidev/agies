# CAMEL-AI OASIS Source & Runtime Audit (`camel-ai/oasis@2ebf95c`, `v0.2.6`)

## 1. Upstream Repository Provenance
- **Repository**: `https://github.com/camel-ai/oasis`
- **Audited Commit SHA**: `2ebf95c` (`camel-oasis v0.2.6`)
- **License**: `Apache-2.0`
- **Core Modules Audited**:
  - `oasis/environment/env.py` & `oasis/environment/env_action.py`
  - `oasis/social_agent/{agent.py,agent_action.py,agent_environment.py,agent_graph.py}`
  - `oasis/social_platform/{platform.py,channel.py,database.py,typing.py}`
  - `oasis/social_platform/recsys.py` & `oasis/clock/clock.py`

## 2. OASIS Social Platform Capabilities Mapped to AEGIS
- **Simulated Channels**: `TWITTER_X_SIM` (rapid feed & repost dynamics) and `REDDIT_FORUM_SIM` (threaded subreddit discussions & upvotes).
- **Supported Social Actions (`OasisSocialActionType`)**:
  - `CREATE_POST`, `CREATE_COMMENT`, `LIKE_POST`, `DISLIKE_POST`, `REPOST`, `FOLLOW`, `MUTE`, `GROUP_MESSAGE`.
- **Resource-Aware Desktop Scaling**:
  - While OASIS supports large-scale research runs on cluster hardware, AEGIS constrains local desktop runs by round count, persona cohort size, and `tokenBudget` so laptop RAM/VRAM remain stable.
