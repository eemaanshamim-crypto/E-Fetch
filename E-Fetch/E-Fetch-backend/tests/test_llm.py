from unittest.mock import MagicMock, patch

from app.services.llm import OpenAIChatClient, build_user_message


def test_build_user_message_includes_context_markers():
    msg = build_user_message("How do I return?", "[1] (source: x)\nPolicy text\n")
    assert "### Context ###" in msg
    assert "### End Context ###" in msg
    assert "How do I return?" in msg


def test_generate_grounded_reply_calls_openai():
    mock_completion = MagicMock()
    mock_completion.choices = [MagicMock(message=MagicMock(content="  Here is the answer.  "))]
    mock_completion.usage = MagicMock(
        total_tokens=42, prompt_tokens=30, completion_tokens=12
    )

    with patch("app.services.llm.base.OpenAI") as mock_openai_cls:
        mock_client = MagicMock()
        mock_client.chat.completions.create.return_value = mock_completion
        mock_openai_cls.return_value = mock_client

        client = OpenAIChatClient(api_key="test-key")
        result = client.generate_grounded_reply(
            business_type="ecommerce",
            chatbot_name="Shop Bot",
            user_message="Returns?",
            context="[1] (source: u)\n30 day returns",
        )

    assert result.reply == "Here is the answer."
    assert result.usage.total_tokens == 42
    call_kwargs = mock_client.chat.completions.create.call_args.kwargs
    system = call_kwargs["messages"][0]["content"]
    user = call_kwargs["messages"][1]["content"]
    assert "Shop Bot" in system
    assert "ONLY" in system
    assert "### Context ###" in user
