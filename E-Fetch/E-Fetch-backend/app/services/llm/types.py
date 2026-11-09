from dataclasses import dataclass


@dataclass(frozen=True)
class TokenUsage:
    total_tokens: int | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None


@dataclass(frozen=True)
class GroundedReplyResult:
    reply: str
    usage: TokenUsage
