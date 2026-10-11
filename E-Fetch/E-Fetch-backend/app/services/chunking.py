from dataclasses import dataclass

from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings


@dataclass
class DocumentChunk:
    text: str
    chunk_index: int


class TextChunker:
    def __init__(self) -> None:
        self._splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.chunk_size,
            chunk_overlap=settings.chunk_overlap,
            separators=["\n\n", "\n", " ", ""],
        )

    def split(self, text: str) -> list[DocumentChunk]:
        parts = self._splitter.split_text(text)
        return [
            DocumentChunk(text=part, chunk_index=index)
            for index, part in enumerate(parts)
            if part.strip()
        ]
