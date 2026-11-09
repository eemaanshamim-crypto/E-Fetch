from app.services.crawler.discovery import parse_sitemap_locs
from app.services.crawler.url_utils import normalize_url, resolve_href, same_host


def test_parse_sitemap_urlset():
    xml = """<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url><loc>https://example.com/a</loc></url>
      <url><loc>https://example.com/b</loc></url>
    </urlset>"""
    locs = parse_sitemap_locs(xml)
    assert locs == ["https://example.com/a", "https://example.com/b"]


def test_normalize_url_strips_fragment_and_trailing_slash():
    assert (
        normalize_url("https://Example.com/foo/")
        == "https://example.com/foo"
    )


def test_same_host():
    assert same_host("https://example.com/", "https://example.com/page")
    assert not same_host("https://example.com/", "https://other.com/page")


def test_resolve_href_skips_non_http():
    assert resolve_href("https://example.com", "mailto:x@y.com") is None
    assert resolve_href("https://example.com", "/about") == "https://example.com/about"
