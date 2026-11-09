from __future__ import annotations

import chromadb
from chromadb.api.models.Collection import Collection

from app.config import settings
from app.services.embeddings import get_embedding_function
from app.services.exceptions import CollectionNotFoundError

_chroma_client: chromadb.PersistentClient | None = None


def get_chroma_client() -> chromadb.PersistentClient:
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    return _chroma_client


def reset_chroma_client() -> None:
    """Clear cached client (tests)."""
    global _chroma_client
    _chroma_client = None


def collection_name(chatbot_id: str) -> str:
    safe_id = chatbot_id.replace("-", "_")
    return f"efetch_bot_{safe_id}"


class ChromaStore:
    def __init__(self) -> None:
        self._client = get_chroma_client()
        self._embedding_fn = get_embedding_function()

    def get_or_create_collection(self, chatbot_id: str) -> Collection:
        return self._client.get_or_create_collection(
            name=collection_name(chatbot_id),
            embedding_function=self._embedding_fn,
            metadata={"chatbot_id": chatbot_id},
        )

    def delete_chatbot_collection(self, chatbot_id: str) -> None:
        name = collection_name(chatbot_id)
        try:
            self._client.delete_collection(name)
        except (ValueError, chromadb.errors.NotFoundError):
            pass

    def upsert_chunks(
        self,
        chatbot_id: str,
        ids: list[str],
        documents: list[str],
        metadatas: list[dict],
    ) -> None:
        collection = self.get_or_create_collection(chatbot_id)
        collection.upsert(ids=ids, documents=documents, metadatas=metadatas)

    def delete_ids(self, chatbot_id: str, ids: list[str]) -> None:
        if not ids:
            return
        try:
            collection = self._client.get_collection(
                name=collection_name(chatbot_id),
                embedding_function=self._embedding_fn,
            )
        except (ValueError, chromadb.errors.NotFoundError):
            return
        collection.delete(ids=ids)

    def list_ids_for_source_url(self, chatbot_id: str, source_url: str) -> list[str]:
        try:
            collection = self._client.get_collection(
                name=collection_name(chatbot_id),
                embedding_function=self._embedding_fn,
            )
        except (ValueError, chromadb.errors.NotFoundError):
            return []
        result = collection.get(where={"source_url": source_url}, include=[])
        ids = result.get("ids") or []
        return list(ids)

    def count(self, chatbot_id: str) -> int:
        try:
            collection = self._client.get_collection(
                name=collection_name(chatbot_id),
                embedding_function=self._embedding_fn,
            )
            return collection.count()
        except (ValueError, chromadb.errors.NotFoundError):
            return 0

    def query(self, chatbot_id: str, query_text: str, n_results: int) -> dict:
        name = collection_name(chatbot_id)
        try:
            collection = self._client.get_collection(
                name=name,
                embedding_function=self._embedding_fn,
            )
        except (ValueError, chromadb.errors.NotFoundError) as exc:
            raise CollectionNotFoundError(
                f"No vector collection for chatbot {chatbot_id}"
            ) from exc

        count = collection.count()
        if count == 0:
            return {"documents": [[]], "metadatas": [[]], "distances": [[]]}

        n_results = min(n_results, count)
        return collection.query(
            query_texts=[query_text],
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )
