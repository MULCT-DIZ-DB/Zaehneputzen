"""Zoom stays off on touch devices: viewport tag (Android), double-tap (CSS), pinch on iOS (``app/js/nozoom.js``)."""


def test_zoom_is_blocked(app_page):
    page = app_page
    viewport = page.get_attribute("meta[name=viewport]", "content")
    assert "maximum-scale=1" in viewport and "user-scalable=no" in viewport
    assert page.evaluate("getComputedStyle(document.body).touchAction") == "manipulation", "no double-tap zoom"
    cancelled = page.evaluate("""() => ['gesturestart', 'gesturechange', 'gestureend']
        .map(type => !document.dispatchEvent(new Event(type, { cancelable: true, bubbles: true })))""")
    assert cancelled == [True, True, True], "pinch gestures are cancelled (iOS ignores user-scalable=no)"
    start = page.locator("#btn-start")
    assert not page.evaluate("""() => {
        const e = new Event('gesturestart', { cancelable: true, bubbles: true });
        document.querySelector('#btn-start').dispatchEvent(e);
        return !e.defaultPrevented;
    }"""), "also cancelled when the pinch starts on an element"
    assert start.is_visible()
    assert not page.console_errors, page.console_errors
