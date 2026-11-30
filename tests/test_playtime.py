"""Play time after brushing (``app/js/playtime.js``): a budget that only runs down while a game is played."""

MIN = 60000


def test_defaults_and_grant(js):
    res = js("""
        const s = m.storage.defaultState();
        const granted = m.playtime.grantPlayTime(s);
        const none = m.playtime.grantPlayTime({ ...s, settings: { ...s.settings, playMinutes: 0 } });
        return [s.playLeftMs, s.gameStats, s.settings.playMinutes, m.config.GAMES, granted.playLeftMs, s.playLeftMs,
                none.playLeftMs, m.playtime.isPlayOpen(none, false)];
    """)
    left, stats, minutes, games, granted, unchanged, none_left, none_open = res
    assert left == 0 and stats == {"danceBest": 0, "sugarBest": 0}
    assert minutes == games["defaultMinutes"] and games["minMinutes"] == 0 and games["maxMinutes"] == 15
    assert granted == minutes * MIN and unchanged == 0, "a completed brushing grants the full budget (input not mutated)"
    assert none_left == 0 and none_open is False, "0 minutes = games off"


def test_spend_and_format(js):
    res = js("""
        let s = m.playtime.grantPlayTime(m.storage.defaultState());
        const steps = [];
        for (const ms of [1000, 59000, 4 * 60000 - 1, 1, 5000]) {
            s = m.playtime.spendPlayTime(s, ms);
            steps.push([s.playLeftMs, m.playtime.isPlayOpen(s, false), m.playtime.formatPlayTime(m.playtime.playMsLeft(s, false))]);
        }
        const fmt = [0, 999, 1000, 59999, 60000, 272000, Infinity].map(ms => m.playtime.formatPlayTime(ms));
        return [steps, fmt, m.playtime.isPlayOpen(m.storage.defaultState(), true)];
    """)
    steps, fmt, dev_open = res
    assert steps == [[299000, True, "4:59"], [240000, True, "4:00"], [1, True, "0:01"], [0, False, "0:00"], [0, False, "0:00"]]
    assert fmt == ["0:00", "0:01", "0:01", "1:00", "1:00", "4:32", "∞"], "rounded up to whole seconds"
    assert dev_open is True, "developer mode is always open"


def test_lower_setting_caps_the_budget(js):
    res = js("""
        const s = m.playtime.grantPlayTime(m.storage.defaultState());        // 5 minutes granted
        const lower = { ...s, settings: { ...s.settings, playMinutes: 2 } };   // parents lower it afterwards
        return m.playtime.playMsLeft(lower, false);
    """)
    assert res == 2 * MIN


def test_storage_repairs_play_values(js):
    res = js("""
        const v = m.storage.validateState({ playLeftMs: -5, playUntil: 99999999, gameStats: { danceBest: 3.5, sugarBest: 'x' },
            settings: { playMinutes: 99 } });
        const w = m.storage.validateState({ playLeftMs: 'bald', gameStats: [], settings: { playMinutes: -1 } });
        const big = m.storage.validateState({ playLeftMs: 1e12 });
        const ok = m.storage.validateState({ playLeftMs: 123, gameStats: { danceBest: 4, sugarBest: 17 }, settings: { playMinutes: 7 } });
        return [v, w, big.playLeftMs, ok, m.config.GAMES.maxMinutes];
    """)
    v, w, big, ok, max_minutes = res
    assert v["playLeftMs"] == 0 and "playUntil" not in v and v["gameStats"] == {"danceBest": 0, "sugarBest": 0}
    assert v["settings"]["playMinutes"] == 15 and w["playLeftMs"] == 0 and w["settings"]["playMinutes"] == 0
    assert big == max_minutes * MIN, "never more than the largest possible budget"
    assert ok["playLeftMs"] == 123 and ok["gameStats"] == {"danceBest": 4, "sugarBest": 17} and ok["settings"]["playMinutes"] == 7


def test_dev_mode_keeps_play_fields(js):
    res = js("""
        const real = m.storage.defaultState();
        const kept = m.devmode.persistable(real, { ...m.devmode.unlockAll(real), playLeftMs: 99, gameStats: { danceBest: 2, sugarBest: 3 } });
        return [kept.playLeftMs, kept.gameStats, kept.stickers];
    """)
    assert res == [99, {"danceBest": 2, "sugarBest": 3}, []]