"""Pictograms on the child's buttons: she cannot read yet, so every text button she uses carries an emoji."""
from test_games_ui import open_hub
from test_ui import active_screen

# Text keys of buttons the child taps (parent-only buttons stay plain text).
CHILD_BUTTON_TEXTS = ["start", "next", "playTime", "toStart", "pianoAgain", "pianoOther", "pianoFree",
                      "sugarStart", "sugarAgain", "paintYes", "paintNo", "flipAll", "resetSequins"]


def test_every_child_button_has_an_emoji(js):
    emoji, text, songs, tempos, moves = js(
        "return [m.config.EMOJI, m.config.TEXT, m.songs.SONGS, m.config.PIANO.tempos, m.config.MOVES];")
    assert set(emoji) <= set(text), "emojis are keyed by TEXT keys"
    for key in CHILD_BUTTON_TEXTS:
        assert emoji.get(key), key
    for item in [*songs, *tempos, *moves]:
        assert item.get("emoji"), item["id"]
    assert len({s["emoji"] for s in songs}) == len(songs), "every song is recognisable by its picture"
    assert len({t["emoji"] for t in tempos}) == len(tempos)


def test_emojis_are_shown(app_page):
    page = app_page
    assert page.inner_text("#btn-start .btn-emoji").strip(), "start button"
    open_hub(page)
    page.click("#btn-game-piano")
    for sel in (".song-btn", ".tempo-btn"):
        n = page.locator(f"#screen-game-piano {sel}").count()
        assert n > 0 and page.locator(f"#screen-game-piano {sel} .btn-emoji").count() == n, sel
    page.click("#screen-game-piano .btn-back")
    page.click("#btn-game-sugar")
    assert active_screen(page) == "screen-game-sugar"
    assert page.inner_text("#btn-sugar-start .btn-emoji").strip()
    emoji_hidden = page.get_attribute("#btn-sugar-start .btn-emoji", "aria-hidden")
    assert emoji_hidden == "true", "screen readers read the word, not the picture"
    assert not page.console_errors, page.console_errors
