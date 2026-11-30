"""Profiles for several children (``app/js/family.js``): each child has its own progress and settings;
music, volume and sound mode are shared. Existing single-child data becomes the first child."""

SETUP = """
const store = m.storage.memoryStorage();
const P = m.config.PROFILES;
const keys = () => ['zahnputz-tanz', 'zahnputz-tanz-k2', 'zahnputz-tanz-k3']
    .map(k => store.getItem(k) !== null);
"""


def test_fresh_and_legacy_data(js):
    res = js(SETUP + """
        const fresh = m.family.createFamily(store);
        const first = [fresh.ids(), fresh.activeId(), fresh.state().name, fresh.state().character];
        const legacy = m.storage.memoryStorage();
        legacy.setItem(m.config.STORAGE_KEY, JSON.stringify({ name: 'Testkind', sessions: 4 }));
        const fam = m.family.createFamily(legacy);
        return [first, fam.ids(), fam.state().name, fam.state().sessions, P, m.config.CHARACTERS.map(c => c.id)];
    """)
    first, ids, name, sessions, p, characters = res
    assert first == [["k1"], "k1", "", "taenzerin"]
    assert ids == ["k1"] and name == "Testkind" and sessions == 4, "old data is kept as the first child"
    assert p["firstId"] == "k1" and p["maxChildren"] >= 4 and set(p["shared"]) == {"music", "volume", "audioMode"}
    assert characters == ["taenzerin", "taenzer"]


def test_add_switch_and_shared_settings(js):
    res = js(SETUP + """
        const fam = m.family.createFamily(store);
        fam.save({ ...fam.state(), name: 'Testkind', sessions: 3 });
        const k2 = fam.add();
        const added = [k2, fam.ids(), fam.activeId(), fam.state().sessions, fam.state().name];
        const avatars = [fam.children()[0].state.avatar, fam.state().avatar];
        const s = fam.state();
        fam.save({ ...s, name: 'Zweites', character: 'taenzer',
                   settings: { ...s.settings, music: false, volume: 0.2, totalSec: 90, playMinutes: 3 } });
        const k1 = fam.children()[0].state;
        const shared = [k1.settings.music, k1.settings.volume, k1.settings.totalSec, k1.settings.playMinutes];
        fam.switchTo('k1');
        const reloaded = m.family.createFamily(store);
        return [added, avatars, shared, fam.state().name, reloaded.activeId(), reloaded.state().name,
                reloaded.children().map(c => [c.id, c.state.name, c.state.character]), keys()];
    """)
    added, avatars, shared, now, active, active_name, children, stored = res
    assert added == ["k2", ["k1", "k2"], "k2", 0, ""], "a new child starts fresh and becomes active"
    assert avatars[0] != avatars[1], "every child gets its own picture"
    m_music, m_volume, total, play = shared
    assert m_music is False and m_volume == 0.2, "music and volume are shared"
    assert total != 90 and play != 3, "brushing time and play time are per child"
    assert now == "Testkind" and active == "k1" and active_name == "Testkind", "the active child is remembered"
    assert children == [["k1", "Testkind", "taenzerin"], ["k2", "Zweites", "taenzer"]]
    assert stored == [True, True, False], "first child keeps the old key, the others get their own"


def test_remove_and_limits(js):
    res = js(SETUP + """
        const fam = m.family.createFamily(store);
        fam.add();
        const removed = fam.remove('k1');
        const after = [fam.ids(), fam.activeId(), keys()];
        const last = fam.remove('k2');
        const k3 = fam.add();
        while (fam.add() !== null) { /* fill up */ }
        return [removed, after, last, k3, fam.ids().length];
    """)
    removed, after, last, k3, count = res
    assert removed is True and after == [["k2"], "k2", [False, True, False]]
    assert last is False, "the last child cannot be removed"
    assert k3 == "k3", "ids are never reused (paintings of a removed child must not reappear)"
    assert count == js("return m.config.PROFILES.maxChildren;")


def test_broken_index_and_child_fields_are_repaired(js):
    res = js(SETUP + """
        store.setItem(P.familyKey, JSON.stringify({ active: 'k9', ids: ['k1', 'k1', 'quatsch', 'k2'], nextId: -1 }));
        const fam = m.family.createFamily(store);
        const bad = m.storage.validateState({ character: 'drache', avatar: 'x' });
        const good = m.storage.validateState({ character: 'taenzer', avatar: m.config.AVATARS[3] });
        return [fam.ids(), fam.activeId(), fam.add(), bad.character, bad.avatar, good.character, good.avatar, m.config.AVATARS];
    """)
    ids, active, new_id, bad_char, bad_avatar, good_char, good_avatar, avatars = res
    assert ids == ["k1", "k2"] and active == "k1" and new_id == "k3"
    assert bad_char == "taenzerin" and bad_avatar == avatars[0]
    assert good_char == "taenzer" and good_avatar == avatars[3]


def test_replace_all_for_backup(js):
    res = js(SETUP + """
        const fam = m.family.createFamily(store);
        fam.add(); fam.add();
        fam.replaceAll([{ name: 'A', sessions: 2 }, { name: 'B', character: 'taenzer' }], 1);
        return [fam.ids(), fam.activeId(), fam.children().map(c => c.state.name), fam.totalSessions(), keys()];
    """)
    assert res == [["k1", "k2"], "k2", ["A", "B"], 2, [True, True, False]]


# ---------- Boy dancer ----------


def test_outfits_per_character(js):
    res = js("""
        const girl = m.outfits.outfitsFor('taenzerin'), boy = m.outfits.outfitsFor('taenzer');
        const fresh = (character) => ({ ...m.storage.defaultState(), character,
            sessions: m.config.REWARDS.outfitEverySessions - 1 });
        const d = new Date(2026, 10, 24, 9);
        const gift = (c) => m.rewards.completeSession(fresh(c), { date: d, completed: true, rng: () => 0 }).reward.outfit;
        const worn = m.storage.validateState({ character: 'taenzer', outfits: ['tutu', 'kappe'], wearing: ['tutu', 'kappe'] });
        return [girl.map(o => o.id), boy.map(o => [o.id, o.slot, o.sequin]), gift('taenzerin'), gift('taenzer'), worn.wearing,
                m.config.OUTFITS.map(o => o.who)];
    """)
    girl, boy, girl_gift, boy_gift, worn, who = res
    assert girl[:2] == ["tutu", "haarschleife"] and len(girl) >= 8, "the girl's catalogue is unchanged"
    assert len(boy) >= 8 and any(sequin for _, _, sequin in boy), "the boy has his own sequin piece"
    assert {slot for _, slot, _ in boy} >= {"kopf", "oberteil", "rock", "schuhe"}
    assert not {"tutu", "pailletten-rock", "ballettschuhe"} & {i for i, _, _ in boy}
    assert girl_gift == "tutu" and boy_gift == boy[0][0], "gifts come from the child's own catalogue"
    assert worn == ["kappe"], "only pieces of the own character are worn"
    assert set(who) <= {"taenzerin", "taenzer", "alle"}


def test_boy_dancer_is_drawn(app_page):
    page = app_page
    page.evaluate("""localStorage.setItem('zahnputz-tanz', JSON.stringify(
        { character: 'taenzer', outfits: ['kappe', 'pailletten-jacke'], wearing: ['kappe', 'pailletten-jacke'] }))""")
    page.reload()
    page.wait_for_selector("#screen-start.active")
    dancer = "#screen-start svg.dancer"
    assert page.get_attribute(dancer, "data-character") == "taenzer"
    assert page.locator(f"{dancer} .slot-kopf[data-item='kappe']").count() == 1
    assert page.locator(f"{dancer} .slot-oberteil[data-item='pailletten-jacke'] .sq").count() >= 12
    page.click("#btn-dress")
    items = page.eval_on_selector_all(".wardrobe-item", "els => els.map(e => e.dataset.outfit || e.dataset.id || '')")
    assert len(items) == 2, items
    assert not page.console_errors, page.console_errors


# ---------- Screens ----------

TWO_CHILDREN = """() => {
    localStorage.setItem('zahnputz-tanz-kinder', JSON.stringify({ active: 'k1', ids: ['k1', 'k2'], nextId: 3 }));
    localStorage.setItem('zahnputz-tanz', JSON.stringify({ name: 'Testkind', avatar: '🦊', sessions: 2 }));
    localStorage.setItem('zahnputz-tanz-k2', JSON.stringify({ name: 'Testkind B', avatar: '🚀', character: 'taenzer' }));
}"""


def test_who_brushes_picker(app_page):
    """With two or more children the app opens on 'Wer putzt?' with a picture tile per child."""
    from test_ui import active_screen
    page = app_page
    assert active_screen(page) == "screen-start" and not page.is_visible("#btn-switch-child"), "one child: no picker"
    page.evaluate(TWO_CHILDREN)
    page.reload()
    page.wait_for_selector("#screen-profiles.active")
    assert "🦊" in page.inner_text("#btn-profile-k1") and "🚀" in page.inner_text("#btn-profile-k2")
    assert page.get_attribute("#btn-profile-k2 svg.dancer", "data-character") == "taenzer"
    page.click("#btn-profile-k2")
    assert active_screen(page) == "screen-start"
    assert page.get_attribute("#screen-start svg.dancer", "data-character") == "taenzer"
    assert "Testkind B" in page.inner_text("#greeting")
    assert "🚀" in page.inner_text("#btn-switch-child")
    page.click("#btn-switch-child")
    assert active_screen(page) == "screen-profiles"
    page.click("#btn-profile-k1")
    assert "Testkind" in page.inner_text("#greeting") and page.get_attribute("#screen-start svg.dancer", "data-character") == "taenzerin"
    page.reload()
    page.wait_for_selector("#screen-profiles.active")
    assert not page.console_errors, page.console_errors


def test_parents_add_edit_and_remove_child(app_page):
    from test_ui import active_screen, open_parents
    page = app_page
    page.on("dialog", lambda d: d.accept())
    open_parents(page)
    assert page.locator(".child-chip").count() == 1
    page.click("#btn-child-add")
    assert page.locator(".child-chip").count() == 2
    assert page.get_attribute(".child-chip.active", "data-child") == "k2", "the new child is selected for editing"
    page.fill("#input-name", "Testkind B")
    page.select_option("#select-character", "taenzer")
    page.click(".avatar-btn[data-avatar='🚀']")
    assert "🚀" in page.inner_text(".child-chip.active")
    page.click("#btn-parents-close")
    assert active_screen(page) == "screen-start"
    assert page.get_attribute("#screen-start svg.dancer", "data-character") == "taenzer"
    assert page.is_visible("#btn-switch-child")
    open_parents(page)
    page.click(".child-chip[data-child='k1']")
    assert page.input_value("#input-name") == "" and page.input_value("#select-character") == "taenzerin"
    page.click(".child-chip[data-child='k2']")
    page.click("#btn-child-remove")
    assert page.locator(".child-chip").count() == 1
    assert not page.is_visible("#btn-child-remove"), "the last child cannot be removed"
    assert not page.console_errors, page.console_errors


def test_progress_is_per_child(app_page):
    """Brushing as one child gives gifts only to that child."""
    from test_ui import brush_through
    page = app_page
    page.evaluate(TWO_CHILDREN)
    page.reload()
    page.click("#btn-profile-k2")
    brush_through(page)
    saved = page.evaluate("""[JSON.parse(localStorage.getItem('zahnputz-tanz')).sessions,
                              JSON.parse(localStorage.getItem('zahnputz-tanz-k2')).sessions]""")
    assert saved == [2, 1]


def test_backup_holds_all_children(js):
    res = js("""
        const a = { ...m.storage.defaultState(), name: 'A', sessions: 3 };
        const b = { ...m.storage.defaultState(), name: 'B', character: 'taenzer' };
        const text = m.backup.serializeBackup([a, b], new Date(2026, 10, 24, 9), 1);
        const parsed = m.backup.parseBackup(text);
        const old = m.backup.parseBackup(JSON.stringify({ kind: m.config.BACKUP.kind, state: { name: 'Alt' } }));
        return [parsed.ok, parsed.states.map(s => s.name), parsed.active, parsed.state.name, JSON.parse(text).state.name,
                old.states.map(s => s.name), old.active];
    """)
    assert res == [True, ["A", "B"], 1, "B", "B", ["Alt"], 0], "older app versions still find 'state'; old files are one child"
