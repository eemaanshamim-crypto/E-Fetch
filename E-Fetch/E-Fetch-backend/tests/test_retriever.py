from unittest.mock import MagicMock

import pytest

from app.services.exceptions import NoContextError
from app.services.retriever import RetrieverService


def test_retriever_builds_context_from_chroma_results():
    store = MagicMock()
    store.query.return_value = {
        "documents": [["Returns accepted within 30 days.", "Shipping is free."]],
        "metadatas": [
            [
                {"chunk_index": 0, "source_url": "https://example.com/returns"},
                {"chunk_index": 1, "source_url": "https://example.com/shipping"},
            ]
        ],
        "distances": [[0.1, 0.4]],
    }
    result = RetrieverService(store=store).retrieve("bot-id", "return policy", top_k=4)
    assert len(result.chunks) == 2
    assert "Returns accepted" in result.context_text
    assert "(source: https://example.com/returns)" in result.context_text
    store.query.assert_called_once_with("bot-id", "return policy", n_results=4)


def test_retriever_raises_when_no_chunks():
    store = MagicMock()
    store.query.return_value = {
        "documents": [[]],
        "metadatas": [[]],
        "distances": [[]],
    }
    with pytest.raises(NoContextError):
        RetrieverService(store=store).retrieve("bot-id", "hello", top_k=4)
