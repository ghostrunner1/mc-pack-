"""Сервер новой сборки (ветка main) на exaroton. Сервер JJK этот скрипт не трогает: свой ищет по описанию (MOTD) и NeoForge.
Репозиторий публичный, логи видят все: имя, адрес и id маскируются, IP и UUID вырезаются, баланс кредитов не печатается."""
import hashlib, json, os, re, sys, time, tomllib
os.environ.setdefault("EXAROTON_SERVER", "-")
sys.path.insert(0, os.path.dirname(__file__))
import deploy  # noqa: E402
from deploy import req, q, server, upload, delete, wait_status, STATUS  # noqa: E402

NAME = "CreateAeronautics"
MOTD = "Create Aeronautics"
RAM = 12
ACTION = os.environ.get("ACTION", "status")
LOCAL = os.environ.get("SERVER_FILES", "server-files")
MANIFEST = ".mc-pack-managed.json"
ROOTS = ("mods", "config", "defaultconfigs", "kubejs", "tacz")
PROPS = {
    "motd": MOTD, "difficulty": "normal", "max-players": "6", "white-list": "false", "enforce-whitelist": "false",
    "online-mode": "false", "enforce-secure-profile": "false", "allow-flight": "true", "enable-command-block": "true",
    "view-distance": "8", "simulation-distance": "5", "spawn-protection": "0", "max-tick-time": "600000",
    "sync-chunk-writes": "false", "pvp": "true",
}
UUID = re.compile(r"\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b", re.I)
IP = re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b")
COORDS = re.compile(r"-?\d+\.\d+, -?\d+\.\d+, -?\d+\.\d+")
CHAT = re.compile(r"(<[^>]+> |joined the game|left the game|logged in with|lost connection|issued server command|UUID of player)")
COMMANDS = re.compile(r"^(list|neoforge tps|epoch|base|ftbquests reload|kubejs errors.*|datapack list.*|difficulty|execute if .*|"
                      r"locate structure [#\w:/]+|gamerule \w+|forceload (add|remove) [-\d ]+|advancement .*|save-all|sleep \d+)$")


def pack():
    return tomllib.load(open("pack.toml", "rb"))


def mask(s):
    for v in (s.get("id"), s.get("name"), s.get("address"), s.get("host"), str(s.get("port") or "")):
        if v:
            print(f"::add-mask::{v}")
    return s


def own():
    return [s for s in req("GET", "/servers/")["data"] if not s.get("shared") and MOTD.lower() in s["motd"].lower() and (s.get("software") or {}).get("type", (s.get("software") or {}).get("name", "")).lower().startswith("neoforge")]


def find():
    found = own()
    if len(found) != 1:
        sys.exit(f"нужен ровно один сервер NeoForge с описанием {MOTD}, найдено {len(found)}")
    return mask(found[0])["id"]


def neoforge(show=False):
    want = pack()["versions"]
    # у exaroton версии вида "1.21.1 (268)" и только последние сборки: берём свою или новее
    exact = []
    for s in req("GET", "/software/")["data"]:
        m = re.fullmatch(r"([\d.]+) \((\d+)\)", s["version"])
        if s["type"] == "neoforge" and m and m[1] == want["minecraft"] and int(m[2]) >= int(want["neoforge"].split(".")[-1]):
            exact.append(s)
    if show:
        print("в сборке", want["neoforge"], "- подходит:", [(s["name"], s["version"], s.get("launcher")) for s in exact])
    return exact


def line(s):
    p = s.get("players") or {}
    return f"сервер: {STATUS.get(s['status'], s['status'])}, игроков {p.get('count', 0)}/{p.get('max', '?')}, {(s.get('software') or {}).get('name')} {(s.get('software') or {}).get('version')}"


def probe():
    neoforge(True)
    acc = req("GET", "/account/")["data"]
    print("кредитов хватает на 2 часа по 12 ГБ:", (acc.get("credits") or 0) >= 24)
    print("наших серверов:", len(own()))


def create():
    if own():
        sys.exit("такой сервер уже есть, второй не создаю")
    exact = neoforge(True)
    if not exact:
        sys.exit("нужной версии NeoForge нет, ничего не создано")
    s = mask(req("POST", "/servers/", json.dumps({"name": NAME, "software": exact[0]["id"], "motd": MOTD, "timezone": "Europe/Moscow", "region": "eu"}).encode(), "application/json")["data"])
    print("создан", line(s))
    print("память", req("POST", f"/servers/{s['id']}/options/ram/", json.dumps({"ram": RAM}).encode(), "application/json")["data"])


def props(sid):
    """Через настройки exaroton: сам файл он при старте переписывает своими значениями."""
    path = f"/servers/{sid}/files/config/server.properties/"
    opts = {o["key"]: o for o in req("GET", path)["data"]}
    new, skip = {}, []
    for k, v in PROPS.items():
        o = opts.get(k)
        if not o:
            skip.append(k)
            continue
        new[k] = v == "true" if o["type"] == "boolean" else int(v) if o["type"] == "integer" else v
    req("POST", path, json.dumps(new).encode(), "application/json")
    back = {o["key"]: o["value"] for o in req("GET", path)["data"]}
    print("настройки:", {k: back.get(k) for k in new if k != "motd"})
    print("не совпало:", [k for k in new if str(back.get(k)).lower() != str(new[k]).lower()], "нет в настройках exaroton:", skip)
    if skip:
        f = f"/servers/{sid}/files/data/server.properties"
        cur = dict(l.split("=", 1) for l in (req("GET", f, raw=True) or b"").decode().splitlines() if "=" in l and not l.startswith("#"))
        cur.update({k: PROPS[k] for k in skip})
        req("PUT", f, ("\n".join(f"{k}={v}" for k, v in cur.items()) + "\n").encode(), "application/octet-stream")


def check():
    raw = (req("GET", f"/servers/{find()}/files/data/server.properties", raw=True) or b"").decode().splitlines()
    print("в файле не так:", [l for l in raw if l.split("=")[0] in PROPS and l.split("=")[0] != "motd" and l != f"{l.split('=')[0]}={PROPS[l.split('=')[0]]}"])


def put_pack():
    sid = find()
    s = server(sid)
    print(line(s))
    if s["status"] not in (0, 7):
        if (s.get("players") or {}).get("count") and os.environ.get("ARG") != "force":
            sys.exit("на сервере игроки, обновление отменено (arg=force — всё равно)")
        req("GET", f"/servers/{sid}/stop/")
        wait_status(sid, {0, 7})
    if not (s.get("software") or {}).get("name", "").lower().startswith("neoforge"):
        sys.exit("на сервере не NeoForge, ничего не заливаю")
    target = {}
    for root, _, files in os.walk(LOCAL):
        for f in files:
            full = os.path.join(root, f)
            rel = os.path.relpath(full, LOCAL).replace(os.sep, "/")
            if rel.split("/")[0] in ROOTS:
                target[rel] = full
    sums = {r: hashlib.sha1(open(f, "rb").read()).hexdigest() for r, f in target.items()}
    raw = req("GET", f"/servers/{sid}/files/data/{q(MANIFEST)}", raw=True)
    old = json.loads(raw) if raw else {}
    # в mods лежит только сборка; в остальных папках удаляем лишь то, что сами когда-то залили
    gone = {p for p in deploy.walk(sid, "mods") if p not in target} | {p for p in old if p not in target}
    for p in sorted(gone):
        print("удаляю", p)
        try:
            delete(sid, p)
        except Exception as e:  # noqa: BLE001
            print("  не удалилось:", e)
        old.pop(p, None)
    n = 0
    try:
        for r, f in sorted(target.items()):
            if old.get(r) == sums[r]:
                continue
            upload(sid, r, f)
            old[r] = sums[r]
            n += 1
    finally:
        req("PUT", f"/servers/{sid}/files/data/{q(MANIFEST)}", json.dumps(old, indent=1).encode(), "application/octet-stream")
    have = set(deploy.walk(sid, "mods"))
    miss = [r for r in target if r.startswith("mods/") and r not in have]
    print(f"залито {n}, удалено {len(gone)}, без изменений {len(target) - n}, модов {sum(r.startswith('mods/') for r in target)}, не доехало: {miss}")
    props(sid)


def settings():
    """server.properties перечитывается только при старте, поэтому сервер должен быть выключен."""
    sid = find()
    if server(sid)["status"] not in (0, 7):
        sys.exit("сначала выключить сервер")
    props(sid)


def text(sid):
    return ((req("GET", f"/servers/{sid}/logs/").get("data") or {}).get("content") or "")


def show(lines):
    for l in lines:
        print(COORDS.sub("<координаты>", UUID.sub("<uuid>", IP.sub("<ip>", l)))[:1500])


def start():
    sid = find()
    if server(sid)["status"] in (0, 7):
        req("GET", f"/servers/{sid}/start/")
    t = time.time()
    while time.time() - t < 1200:
        st = server(sid)["status"]
        if st == 1 or (st in (0, 7) and time.time() - t > 60):
            break
        time.sleep(10)
    print(line(server(sid)), f"за {int(time.time() - t)} с")
    log()


def log():
    rows = text(find()).splitlines()
    pat = re.compile(os.environ.get("ARG") or r"(ERROR|FATAL|Done \(|KubeJS server scripts|KubeJS startup scripts|Loaded \d+ chapter|Missing or|crash|Failed to start)", re.I)
    hit = [l for l in rows if pat.search(l) and not CHAT.search(l)]
    print(f"строк {len(rows)}, подходит {len(hit)}")
    show(hit[-120:])


def session():
    """Ход игры без ников: входы, выходы и причины, смерти, лаги, крашлоги."""
    sid = find()
    rows = text(sid).splitlines()
    names = {}
    for l in rows:
        m = re.search(r"\]: (?:\[[^\]]*\] )?(\S+?)(?:\[/?[^\]]*\])? (?:logged in with|joined the game)", l)
        if m:
            names.setdefault(m[1], f"<игрок {len(names) + 1}>")
    print("строк", len(rows), "разных игроков", len(names))
    skip = re.compile(r"\]: (\[Not Secure\] )?<[^>]+> |issued server command|UUID of player")
    out = []
    for l in rows:
        if skip.search(l) or "Saving sub-levels" in l or "Saving chunks" in l:
            continue
        for n, a in sorted(names.items(), key=lambda x: -len(x[0])):
            l = l.replace(n, a)
        out.append(re.sub(r"at \([-\d., E]+\)", "at (…)", l))
    show(out[-260:])
    for d in ("logs", "crash-reports"):
        try:
            kids = req("GET", f"/servers/{sid}/files/info/{d}")["data"].get("children") or []
            print(d, [(k["name"], k.get("size")) for k in kids])
        except Exception as e:  # noqa: BLE001
            print(d, "нет:", type(e).__name__)


def backups():
    """Только чтение: куда и как делаются бэкапы. Почта и id прикрыты."""
    sid = find()
    email = re.compile(r"([\w.+-]{1,3})[\w.+-]*@([\w.-]+)")

    def clean(v):
        if isinstance(v, dict):
            return {k: clean(x) for k, x in v.items() if k not in ("id", "token", "url")}
        if isinstance(v, list):
            return [clean(x) for x in v]
        return email.sub(r"\1***@\2", v) if isinstance(v, str) else v

    acc = {a["id"]: clean(a["name"]) for a in req("GET", f"/servers/{sid}/backup-accounts/")["data"]}
    for b in req("GET", f"/servers/{sid}/backups/")["data"]["items"]:
        print("бэкап", time.strftime("%d.%m %H:%M МСК", time.gmtime(b["created"] + 10800)), b["type"], b["status"], f"{b['size'] / 1e6:.0f} МБ", "->", acc.get(b["backupAccount"], "?"))
    for name in ("backup-accounts", "backup-settings", "backups"):
        try:
            print(name, json.dumps(clean(req("GET", f"/servers/{sid}/{name}/")["data"]), ensure_ascii=False)[:1500])
        except Exception as e:  # noqa: BLE001
            print(name, "не прочиталось:", type(e).__name__, getattr(e, "code", ""))


def console():
    sid = find()
    if server(sid)["status"] != 1:
        sys.exit("сервер выключен")
    cmds = [c.strip() for c in os.environ.get("ARG", "").split("|") if c.strip()]
    bad = [c for c in cmds if not COMMANDS.match(c)]
    if bad:
        sys.exit(f"команды не разрешены: {bad}")
    before = len(text(sid).splitlines())
    for c in cmds:
        if c.startswith("sleep "):
            time.sleep(min(int(c[6:]), 300))
        else:
            req("POST", f"/servers/{sid}/command/", json.dumps({"command": c}).encode(), "application/json")
            time.sleep(2)
    time.sleep(5)
    show([l for l in text(sid).splitlines()[before:] if not CHAT.search(l)][-150:])


def stop():
    sid = find()
    s = server(sid)
    if (s.get("players") or {}).get("count"):
        sys.exit("на сервере игроки, не выключаю")
    if s["status"] not in (0, 7):
        req("GET", f"/servers/{sid}/stop/")
        wait_status(sid, {0, 7})
    print(line(server(sid)))


if __name__ == "__main__":
    {"probe": probe, "create": create, "deploy": put_pack, "settings": settings, "check": check, "start": start, "log": log, "session": session, "backups": backups, "console": console, "stop": stop,
     "status": lambda: print(line(server(find())))}[ACTION]()
