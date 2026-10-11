from app.services.chunking import TextChunker


def test_chunking_splits_long_text():
    chunker = TextChunker()
    text = "word " * 500
    chunks = chunker.split(text)
    assert len(chunks) > 1
    assert chunks[0].chunk_index == 0
    assert all(c.text.strip() for c in chunks)
