from dataclasses import dataclass

from app.config import settings
from app.services.chroma_store import ChromaStore
from app.services.exceptions import CollectionNotFoundError, NoContextError


@dataclass
class RetrievedChunk:
    text: str
    chunk_index: int
    source_url: str
    distance: float | None


@dataclass
class RetrievalResult:
    context_text: str
    chunks: list[RetrievedChunk]


class RetrieverService:
    def __init__(self, store: ChromaStore | None = None) -> None:
        self._store = store or ChromaStore()

    def retrieve(self, chatbot_id: str, query: str, top_k: int | None = None) -> RetrievalResult:
        k = top_k if top_k is not None else settings.rag_top_k
        try:
            raw = self._store.query(chatbot_id, query.strip(), n_results=k)
        except CollectionNotFoundError:
            raise NoContextError("No ingested content for this chatbot") from None

        documents = raw.get("documents") or [[]]
        metadatas = raw.get("metadatas") or [[]]
        distances = raw.get("distances") or [[]]

        docs = documents[0] if documents else []
        metas = metadatas[0] if metadatas else []
        dists = distances[0] if distances else []

        chunks: list[RetrievedChunk] = []
        for idx, text in enumerate(docs):
            if not text or not str(text).strip():
                continue
            meta = metas[idx] if idx < len(metas) else {}
            distance = dists[idx] if idx < len(dists) else None
            if (
                settings.rag_min_score is not None
                and distance is not None
                and distance > settings.rag_min_score
            ):
                continue
            chunk_index = _meta_int(meta, "chunk_index", idx)
            source_url = str(meta.get("source_url", ""))
            chunks.append(
                RetrievedChunk(
                    text=str(text),
                    chunk_index=chunk_index,
                    source_url=source_url,
                    distance=distance,
                )
            )

        if not chunks:
            raise NoContextError("No ingested content for this chatbot")

        context_parts: list[str] = []
        for i, chunk in enumerate(chunks, start=1):
            source = chunk.source_url or "unknown"
            context_parts.append(f"[{i}] (source: {source})\n{chunk.text}\n")
        context_text = "\n".join(context_parts)

        return RetrievalResult(context_text=context_text, chunks=chunks)


def _meta_int(meta: dict, key: str, default: int) -> int:
    value = meta.get(key, default)
    try:
        return int(value)
    except (TypeError, ValueError):
        return default
