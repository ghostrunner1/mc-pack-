"""Text summary of a spark .sparkprofile (SamplerData protobuf) without protobuf deps.

Usage: python3 sparkreport.py FILE [top_n]
Schema: https://github.com/lucko/spark/blob/master/spark-common/src/main/proto/spark/spark_sampler.proto
"""
import gzip, struct, sys
from collections import defaultdict

IDLE = ("park", "wait", "sleep", "take", "poll", "awaitWork", "epollWait", "accept", "read0", "select", "doSelect", "parkNanos")


def fields(buf):
    i, n = 0, len(buf)
    while i < n:
        key, i = varint(buf, i)
        fn, wt = key >> 3, key & 7
        if wt == 0:
            v, i = varint(buf, i)
        elif wt == 1:
            v = buf[i:i + 8]; i += 8
        elif wt == 2:
            ln, i = varint(buf, i)
            v = buf[i:i + ln]; i += ln
        elif wt == 5:
            v = buf[i:i + 4]; i += 4
        else:
            raise ValueError(f"wire type {wt}")
        yield fn, wt, v


def varint(buf, i):
    r = s = 0
    while True:
        b = buf[i]; i += 1
        r |= (b & 0x7f) << s
        if b < 0x80:
            return r, i
        s += 7


def doubles(wt, v):
    if wt == 1:
        return [struct.unpack("<d", v)[0]]
    return list(struct.unpack(f"<{len(v) // 8}d", v))


def ints(wt, v):
    if wt == 0:
        return [v]
    out, i = [], 0
    while i < len(v):
        x, i = varint(v, i); out.append(x)
    return out


def parse_node(buf):
    d = {"cls": "", "m": "", "t": 0.0, "refs": []}
    for fn, wt, v in fields(buf):
        if fn == 3: d["cls"] = v.decode(errors="replace")
        elif fn == 4: d["m"] = v.decode(errors="replace")
        elif fn == 8: d["t"] += sum(doubles(wt, v))
        elif fn == 9: d["refs"] += ints(wt, v)
    return d


def parse_thread(buf):
    t = {"name": "", "nodes": [], "t": 0.0, "refs": []}
    for fn, wt, v in fields(buf):
        if fn == 1: t["name"] = v.decode(errors="replace")
        elif fn == 3: t["nodes"].append(parse_node(v))
        elif fn == 4: t["t"] += sum(doubles(wt, v))
        elif fn == 5: t["refs"] += ints(wt, v)
    return t


def parse(data):
    if data[:2] == b"\x1f\x8b":
        data = gzip.decompress(data)
    threads, sources, meta = [], {}, {}
    for fn, wt, v in fields(data):
        if fn == 2:
            threads.append(parse_thread(v))
        elif fn == 3:
            k = val = ""
            for f2, _, v2 in fields(v):
                if f2 == 1: k = v2.decode(errors="replace")
                elif f2 == 2: val = v2.decode(errors="replace")
            sources[k] = val
        elif fn == 1:
            for f2, w2, v2 in fields(v):
                if f2 in (2, 11, 3, 12) and w2 == 0:
                    meta[{2: "start", 11: "end", 3: "interval", 12: "ticks"}[f2]] = v2
    return threads, sources, meta


def group(name):
    for p in ("Worker-Main", "C2ME", "ForkJoinPool", "pool-", "spark-", "Netty", "DH-", "Distant"):
        if name.startswith(p):
            return p.rstrip("-") + "*"
    return name


def analyse(threads, sources):
    blame = defaultdict(lambda: defaultdict(float))      # group -> mod -> self ms (deepest mod frame)
    incl = defaultdict(lambda: defaultdict(float))       # group -> mod -> ms with mod anywhere in stack
    hot = defaultdict(float)                             # (mod, class.method) -> self ms
    busy = defaultdict(float)
    for th in threads:
        g = group(th["name"])
        nodes = th["nodes"]
        stack = [(r, None, ()) for r in th["refs"]]
        while stack:
            idx, mod, mods = stack.pop()
            n = nodes[idx]
            src = sources.get(n["cls"])
            if src:
                mod = src
                if src not in mods:
                    mods = mods + (src,)
            child = sum(nodes[c]["t"] for c in n["refs"])
            self_t = max(0.0, n["t"] - child)
            idle = n["m"].startswith(IDLE) or (n["cls"].startswith("native") and any(x in n["cls"] + n["m"] for x in ("libc.so", "libpthread", "vdso", "syscall", "clock_gettime")))
            if self_t and not idle:
                who = mod or "vanilla/java"
                blame[g][who] += self_t
                for m in mods or ("vanilla/java",):
                    incl[g][m] += self_t
                hot[(who, n["cls"].rsplit(".", 1)[-1] + "." + n["m"])] += self_t
                busy[g] += self_t
            for c in n["refs"]:
                stack.append((c, mod, mods))
    return blame, incl, hot, busy


def main():
    path = sys.argv[1]
    top = int(sys.argv[2]) if len(sys.argv) > 2 else 15
    threads, sources, meta = parse(open(path, "rb").read())
    blame, incl, hot, busy = analyse(threads, sources)
    dur = (meta.get("end", 0) - meta.get("start", 0)) / 1000
    print(f"=== spark report: {len(threads)} threads, {len(sources)} class sources, duration {dur:.0f}s, interval {meta.get('interval')} ===")
    print("busy (non-idle) sampled time by thread group, s:")
    for g, t in sorted(busy.items(), key=lambda x: -x[1])[:12]:
        print(f"  {t / 1000:8.1f}  {g}")
    shown = [g for g in ("Server thread", "Worker-Main*") if g in busy]
    shown += [g for g, _ in sorted(busy.items(), key=lambda x: -x[1]) if g not in shown][:3]
    for g in shown:
        tot = busy[g] or 1
        print(f"\n--- {g}: blame (deepest mod frame), % of busy ---")
        for m, t in sorted(blame[g].items(), key=lambda x: -x[1])[:top]:
            print(f"  {100 * t / tot:5.1f}%  {t / 1000:7.1f}s  {m}")
        print(f"--- {g}: inclusive (mod anywhere in stack), % of busy ---")
        for m, t in sorted(incl[g].items(), key=lambda x: -x[1])[:top]:
            print(f"  {100 * t / tot:5.1f}%  {t / 1000:7.1f}s  {m}")
    print("\n--- hottest methods (all threads), self s ---")
    for (m, meth), t in sorted(hot.items(), key=lambda x: -x[1])[:top * 2]:
        print(f"  {t / 1000:7.2f}s  [{m}] {meth}")


if __name__ == "__main__":
    main()
