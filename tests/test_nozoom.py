"""Zoom stays off on touch devices: viewport tag (Android), double-tap and pinch on iOS (``app/js/nozoom.js``)."""
import pytest


def test_zoom_is_blocked(app_page):
    page = app_page
    viewport = page.get_attribute("meta[name=viewport]", "content")
    assert "maximum-scale=1" in viewport and "user-scalable=no" in viewport
    actions = page.evaluate("""() => ['body', '#btn-start', '.stage', '#greeting']
        .map(s => getComputedStyle(document.querySelector(s)).touchAction)""")
    assert actions == ["manipulation"] * 4, "every element (not only body) opts out of double-tap zoom on iOS"
    cancelled = page.evaluate("""() => ['gesturestart', 'gesturechange', 'gestureend']
        .map(type => !document.dispatchEvent(new Event(type, { cancelable: true, bubbles: true })))""")
    assert cancelled == [True, True, True], "pinch gestures are cancelled (iOS ignores user-scalable=no)"
    assert not page.evaluate("""() => {
        const e = new Event('gesturestart', { cancelable: true, bubbles: true });
        document.querySelector('#btn-start').dispatchEvent(e);
        return !e.defaultPrevented;
    }"""), "also cancelled when the pinch starts on an element"
    assert page.evaluate("getComputedStyle(document.querySelector('.piano-keys')).touchAction") == "none", \
        "sliding over the piano keys keeps its own setting"
    assert not page.console_errors, page.console_errors


def test_double_tap_rule(js):
    """A quick second tap (same finger, barely moved) is a zoom gesture; slow taps and swipes are not."""
    res = js("""
        const N = m.config.NOZOOM;
        const b = m.nozoom.isZoomTap;
        return [N.doubleTapMs, N.maxMovePx,
            b(100, 0, 1), b(N.doubleTapMs - 1, 3, 1), b(N.doubleTapMs + 1, 0, 1), b(100, N.maxMovePx + 1, 1), b(100, 0, 2)];
    """)
    ms, px, *cases = res
    assert 250 <= ms <= 500 and px >= 8
    assert cases == [True, True, False, False, False]


@pytest.fixture()
def touch_app(chromium_page, base_url):
    """The app in Chromium with a touchscreen (real time, real touch events)."""
    page = chromium_page
    page.goto(f"{base_url}/index.html?schnell=1")
    page.wait_for_selector("#screen-start.active")
    page.evaluate("""() => {
        window.__ends = [];
        window.addEventListener('touchend', (e) => window.__ends.push(e.defaultPrevented));
        const b = document.createElement('button');
        b.id = 'test-btn'; b.textContent = 'x'; b.style.cssText = 'position:fixed;left:400px;top:600px;width:120px;height:80px;z-index:99';
        window.__clicks = 0; b.addEventListener('click', () => { window.__clicks += 1; });
        document.body.append(b);
    }""")
    return page


def test_double_tap_is_cancelled_but_buttons_still_count(touch_app):
    page = touch_app
    page.touchscreen.tap(300, 700)   # background, e.g. between sugar monsters
    page.touchscreen.tap(300, 700)
    page.wait_for_timeout(600)
    page.touchscreen.tap(300, 700)   # slow tap: normal
    assert page.evaluate("window.__ends") == [False, True, False], "only the quick second tap is cancelled"
    page.wait_for_timeout(600)
    page.touchscreen.tap(460, 640)   # fast double tap on a button (dance game poses)
    page.touchscreen.tap(460, 640)
    page.wait_for_timeout(100)
    assert page.evaluate("window.__clicks") == 2, "both taps still reach the button"
