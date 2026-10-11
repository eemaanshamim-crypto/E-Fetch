import httpx

from app.services.scraper import ScrapeEmptyContentError, WebsiteScraper


def test_scraper_extracts_text(monkeypatch):
    html = """
    <html><head><title>Test</title></head>
    <body><main><h1>Hello E-Fetch</h1><p>Support content here.</p></main></body></html>
    """

    class MockResponse:
        status_code = 200
        url = "https://example.com/"
        encoding = "utf-8"
        content = html.encode("utf-8")

    def mock_get(self, url):
        return MockResponse()

    monkeypatch.setattr(httpx.Client, "get", mock_get)
    text, final_url = WebsiteScraper().fetch_text("https://example.com")
    assert "Hello E-Fetch" in text
    assert final_url == "https://example.com/"


def test_scraper_empty_content(monkeypatch):
    class MockResponse:
        status_code = 200
        url = "https://example.com/"
        encoding = "utf-8"
        content = b"<html></html>"

    def mock_get(self, url):
        return MockResponse()

    monkeypatch.setattr(httpx.Client, "get", mock_get)
    try:
        WebsiteScraper().fetch_text("https://example.com")
        assert False, "expected ScrapeEmptyContentError"
    except ScrapeEmptyContentError:
        pass
