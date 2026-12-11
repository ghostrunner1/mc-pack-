import json, os, re, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(__file__))
from deploy import req, q, find_server, server, list_dir, STATUS  # noqa: E402

ACTION = os.environ.get("ACTION", "status")
WAIT = int(os.environ.get("WAIT_MINUTES", "15"))

KEEP = re.compile(r"(ERROR|FATAL|Exception|Caused by|\bat [\w.$]+\(|Crash|crash-report|Failed|failed to|Mod loading|Done \(|"
                  r"Starting minecraft server|Stopping server|Loading \d+ mods|safezone|creativecrafts|datapack|"
                  r"Missing|Invalid|Couldn't|configuration file for Lithium)", re.I)
DROP = re.compile(r"(Couldn't parse element ResourceKey\[minecraft:root / minecraft:loot_table\]|Could not decode GlobalLootModifier|"
                  r"Failed to apply tag physics properties|joined the game|left the game|lost connection|logged in with|<[^>]+>|\[Server\]|issued server command|UUID of player)", re.I)
UUID = re.compile(r"\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b", re.I)
IP = re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b|\[?[0-9a-f]{1,4}(?::[0-9a-f]{0,4}){3,7}\]?", re.I)


def status_line(s):
    p = s.get("players", {})
    return f"status={STATUS.get(s['status'], s['status'])} players={p.get('count', 0)}/{p.get('max', '?')} software={s.get('software', {}).get('version', '?')}"


def print_log(sid):
    body = req("GET", f"/servers/{sid}/logs/")
    text = (body.get("data") or {}).get("content") or ""
    lines = [l for l in text.splitlines() if KEEP.search(l) and not DROP.search(l)]
    print(f"--- log: {len(text.splitlines())} lines total, {len(lines)} shown (filtered, IPs/UUIDs redacted) ---")
    for l in lines[-250:]:
        print(UUID.sub("<uuid>", IP.sub("<ip>", l))[:400])


CHECK_CMDS = ["datapack list enabled", "datapack list available", "forge tps", "list"]
CHECK_KEEP = re.compile(r"(data pack|datapack|TPS|Mean tick|players online|There are)", re.I)


MOB_CMDS = ["difficulty", "gamerule doMobSpawning", "gamerule spawnChunkRadius", "gamerule doDaylightCycle", "time query daytime",
            "execute if entity @e[type=minecraft:zombie]", "execute if entity @e[type=minecraft:skeleton]",
            "execute if entity @e[type=minecraft:creeper]", "execute if entity @e[type=minecraft:spider]",
            "execute if entity @e[type=#minecraft:undead]", "execute if entity @e", "list"]
MOB_KEEP = re.compile(r"(difficulty|Gamerule|time is|Test (passed|failed)|players online|Unknown|Incorrect|error)", re.I)


def run_check(sid, cmds=None, keep=None):
    cmds = cmds or CHECK_CMDS
    keep = keep or CHECK_KEEP
    def live():
        return (req("GET", f"/servers/{sid}/logs/").get("data") or {}).get("content") or ""
    before = len(live().splitlines())
    for c in cmds:
        req("POST", f"/servers/{sid}/command/", json.dumps({"command": c}).encode(), "application/json")
        time.sleep(2)
    text = ""
    for _ in range(12):  # /logs/ is cached by exaroton, wait until the command output shows up
        time.sleep(20)
        text = live()
        if any(k in text[-20000:] for k in ("data pack", "Mean tick", "players online")):
            break
    print("--- check output ---")
    for l in text.splitlines()[max(0, before - 5):]:
        if keep.search(l) and not re.search(r"joined|left|<", l):
            print(UUID.sub("<uuid>", IP.sub("<ip>", l))[:3000])


def set_config(sid):
    # CONFIG_KEY / CONFIG_VALUE may hold several pairs separated by "|".
    # Keys may contain spaces and ? (quoted TOML keys like "Should a calamity load chunks?").
    path = os.environ.get("CONFIG_PATH", "").strip()
    keys = [k.strip() for k in os.environ.get("CONFIG_KEY", "").split("|")]
    values = [v.strip() for v in os.environ.get("CONFIG_VALUE", "").split("|")]
    props = (path.endswith(".properties") and path.startswith("config/") and path.count("/") == 1) or path == "server.properties"
    if not ((path.endswith(".toml") and (path.startswith("world/serverconfig/") or path.startswith("config/"))) or props) or ".." in path:
        sys.exit(f"refusing path {path!r}: only *.toml under world/serverconfig/ or config/, or config/*.properties, or server.properties")
    if len(keys) != len(values):
        sys.exit("CONFIG_KEY and CONFIG_VALUE must have the same number of |-separated items")
    # A key may be prefixed with a TOML section, "[stamina]enabled": then it is looked up only
    # between that section header and the next header (for keys like "enabled" repeated per section).
    def split_key(key):
        m = re.fullmatch(r"\[([A-Za-z0-9_.\-]+)\](.+)", key)
        return (m.group(1), m.group(2)) if m else (None, key)

    def section_span(text, section):
        if section is None:
            return 0, len(text)
        h = re.search(rf'^\s*\[{re.escape(section)}\]\s*$', text, re.M)
        if not h:
            sys.exit(f"section [{section}] not found in {path} - nothing written")
        nxt = re.compile(r'^\s*\[[^\]]+\]\s*$', re.M).search(text, h.end())
        return h.end(), (nxt.start() if nxt else len(text))

    for key, value in zip(keys, values):
        _, bare = split_key(key)
        if not re.fullmatch(r"[A-Za-z0-9_.\- ?',:()]+", bare) or not re.fullmatch(r"[A-Za-z0-9_.\-\":\\]+", value):
            sys.exit(f"bad key/value: {key!r} = {value!r}")
    text = (req("GET", f"/servers/{sid}/files/data/{q(path)}", raw=True) or b"").decode()
    if not text and not props:
        sys.exit(f"{path} not found")
    for key, value in zip(keys, values):
        section, bare = split_key(key)
        a, b = section_span(text, section)
        pat = re.compile(rf'^(\s*"?{re.escape(bare)}"?\s*=\s*)([^\s#]+)(.*)$', re.M)
        block = text[a:b]
        hits = pat.findall(block)
        if props and not hits and section is None:
            print(f"{path}: {key} not set -> adding {key}={value}")
            text = text + ("" if not text or text.endswith("\n") else "\n") + f"{key}={value}\n"
            continue
        if len(hits) != 1:
            sys.exit(f"key {key!r} found {len(hits)} times in {path} - nothing written")
        print(f"{path}: {key} = {hits[0][1]} -> {value}")
        text = text[:a] + pat.sub(lambda m: m.group(1) + value + m.group(3), block) + text[b:]
    req("PUT", f"/servers/{sid}/files/data/{q(path)}", text.encode(), "application/octet-stream")
    check = (req("GET", f"/servers/{sid}/files/data/{q(path)}", raw=True) or b"").decode()
    for key in keys:
        section, bare = split_key(key)
        a, b = section_span(check, section)
        print("verify:", key, [l.strip() for l in check[a:b].splitlines() if re.match(rf'\s*"?{re.escape(bare)}"?\s*=', l)])


# console: CONFIG_KEY holds commands separated by "|"; only these prefixes are sent to the server.
# "sleep N" waits N seconds between commands. CONFIG_VALUE = seconds to wait before reading the log (default 30).
CONSOLE_ALLOWED = ("spark ", "forceload ", "forge tps", "list")


def console(sid):
    cmds = [c.strip() for c in os.environ.get("CONFIG_KEY", "").split("|") if c.strip()]
    for c in cmds:
        if not (c.startswith("sleep ") or c == "list" or c.startswith(CONSOLE_ALLOWED)):
            sys.exit(f"command not allowed: {c!r}")
    wait = int(os.environ.get("CONFIG_VALUE", "").strip() or 30)
    log = lambda: ((req("GET", f"/servers/{sid}/logs/").get("data") or {}).get("content") or "").splitlines()
    start = len(log())
    for c in cmds:
        if c.startswith("sleep "):
            print(f"> {c}")
            time.sleep(int(c.split()[1]))
            continue
        print(f"> {c}")
        req("POST", f"/servers/{sid}/command/", json.dumps({"command": c}).encode(), "application/json")
        time.sleep(2)
    time.sleep(wait)
    print("--- console output ---")
    for l in log()[max(0, start - 2):]:
        if not DROP.search(l) or "spark" in l.lower():
            print(UUID.sub("<uuid>", IP.sub("<ip>", l))[:3000])


# fetch: copy one server file (config/spark/... only) into out/ so the workflow uploads it as an artifact
def fetch(sid):
    path = os.environ.get("CONFIG_PATH", "").strip().strip("/")
    if not path.startswith("config/spark/") or ".." in path:
        sys.exit("fetch only under config/spark/")
    data = req("GET", f"/servers/{sid}/files/data/{q(path)}", raw=True)
    if data is None:
        sys.exit(f"{path} not found")
    os.makedirs("out", exist_ok=True)
    with open(os.path.join("out", os.path.basename(path)), "wb") as f:
        f.write(data)
    print(f"fetched {path}: {len(data)} bytes -> artifact")
    if path.endswith(".sparkprofile"):
        import subprocess
        subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "sparkreport.py"),
                        os.path.join("out", os.path.basename(path)), os.environ.get("CONFIG_VALUE", "").strip() or "15"])


sid = find_server()
s = server(sid)
print("before:", status_line(s))

if ACTION == "console":
    if s["status"] != 1:
        sys.exit("server is not online")
    console(sid)

if ACTION == "fetch":
    fetch(sid)

if ACTION == "stop":
    if s["status"] != 1:
        print("server is not online, nothing to stop")
    elif s.get("players", {}).get("count", 0) > 0:
        sys.exit("players online - not stopping")
    else:
        req("GET", f"/servers/{sid}/stop/")
        t = time.time()
        while time.time() - t < 300:
            time.sleep(10)
            s = server(sid)
            if s["status"] in (0, 7):
                break
        print("after:", status_line(s))

if ACTION == "ls":
    path = os.environ.get("CONFIG_PATH", "").strip().strip("/")
    if path.split("/")[0] not in ("world", "config") or ".." in path:
        sys.exit("ls only under world/ or config/")
    print(path, "->", list_dir(sid, path))

if ACTION == "grep":
    # print lines of a config file that contain CONFIG_KEY (case-insensitive); only *.toml under config/
    path = os.environ.get("CONFIG_PATH", "").strip()
    needle = os.environ.get("CONFIG_KEY", "").strip().lower()
    if not (path == "server.properties" or (path.startswith("config/") and path.endswith((".toml", ".yml", ".yaml", ".json", ".json5")))) or ".." in path:
        sys.exit("grep only for server.properties or config/*.toml|yml|json")
    text = (req("GET", f"/servers/{sid}/files/data/{q(path)}", raw=True) or b"").decode()
    for i, l in enumerate(text.splitlines(), 1):
        if needle in l.lower():
            print(f"{i}: {l.rstrip()}")

if ACTION == "logsearch":
    # unfiltered search in the current server log: lines matching CONFIG_KEY (regex, case-insensitive),
    # plus CONFIG_VALUE lines of context after each match (default 0)
    pat = re.compile(os.environ.get("CONFIG_KEY", "").strip() or "$^", re.I)
    after = int(os.environ.get("CONFIG_VALUE", "").strip() or 0)
    text = (req("GET", f"/servers/{sid}/logs/").get("data") or {}).get("content") or ""
    lines = text.splitlines()
    shown = set()
    for i, l in enumerate(lines):
        if pat.search(l):
            for j in range(i, min(i + after + 1, len(lines))):
                if j not in shown:
                    shown.add(j)
                    print(UUID.sub("<uuid>", IP.sub("<ip>", lines[j]))[:500])
    print(f"--- {len(shown)} of {len(lines)} lines ---")

if ACTION == "setconfig":
    if s["status"] not in (0, 7):
        print("warning: server is not offline; the change applies after the next restart")
    set_config(sid)

if ACTION == "start":
    if s["status"] in (0, 7):
        req("GET", f"/servers/{sid}/start/")
        print("start requested")
    t = time.time()
    while time.time() - t < WAIT * 60:
        time.sleep(15)
        s = server(sid)
        if s["status"] in (1, 0, 7):
            break
    print("after:", status_line(s), f"({int(time.time() - t)}s)")

if ACTION == "crash":
    files = [c for c in (list_dir(sid, "crash-reports") or []) if c.get("name", "").endswith(".txt")]
    files.sort(key=lambda c: c["name"])
    print("crash-reports:", [c["name"] for c in files[-5:]])
    if files:
        name = files[-1]["name"]
        text = (req("GET", f"/servers/{sid}/files/data/{q('crash-reports/' + name)}", raw=True) or b"").decode(errors="replace")
        print(f"--- {name} ({len(text.splitlines())} lines, IPs/UUIDs redacted) ---")
        for l in text.splitlines()[:400]:
            print(UUID.sub("<uuid>", IP.sub("<ip>", l))[:400])

if ACTION in ("start", "logs") or s["status"] == 7:
    print_log(sid)

if ACTION == "mobs":
    if s["status"] != 1:
        sys.exit("server is not online")
    run_check(sid, MOB_CMDS, MOB_KEEP)

if ACTION == "check" or (ACTION == "start" and s["status"] == 1):
    if s["status"] == 1:
        run_check(sid)
    else:
        print("check skipped: server is not online")

if ACTION == "start" and s["status"] != 1:
    sys.exit(f"server did not come online: {STATUS.get(s['status'], s['status'])}")
