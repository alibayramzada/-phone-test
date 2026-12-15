var u=`
import sys, io, os, json, builtins, contextlib, traceback, shutil
os.makedirs("/work", exist_ok=True)
os.chdir("/work")
_DATASET = set()
_ns = {"__name__": "__main__"}
def _bb_write(a):
    d = json.loads(a)
    for name, text in d["files"].items():
        p = os.path.join("/work", name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8", newline=("" if d.get("raw") else "\\n")) as f:
            f.write(text)
        if d.get("dataset"):
            _DATASET.add(name)
    return "ok"
def _bb_reset():
    global _ns
    _ns = {"__name__": "__main__"}
    for n in os.listdir("/work"):
        if n not in _DATASET:
            p = os.path.join("/work", n)
            if os.path.isdir(p): shutil.rmtree(p, ignore_errors=True)
            else: os.remove(p)
    return "ok"
def _bb_run(a):
    d = json.loads(a)
    buf = io.StringIO()
    lines = list(d.get("inputs") or [])
    def fake_input(prompt=""):
        if not lines: raise EOFError("EOF when reading a line")
        v = lines.pop(0)
        buf.write(str(prompt) + v + "\\n")
        return v
    old = builtins.input
    builtins.input = fake_input
    exc = None
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            exec(compile(d["code"] + "\\n", "<lab>", "exec"), _ns)
    except BaseException as e:
        exc = traceback.format_exception_only(type(e), e)[-1].strip()
    finally:
        builtins.input = old
    out = buf.getvalue().rstrip("\\n")
    if len(out) > 20000: out = out[:20000] + "\\n\u2026 (\xE7\u0131x\u0131\u015F 20 000 simvoldan sonra k\u0259sildi)"
    return json.dumps({"out": out, "exc": exc})
`;var t=null,r=(n,e,i,s)=>self.postMessage({id:n,ok:e,out:i,err:s});async function d(n){let e=await fetch(n);if(!e.ok)throw new Error(n.split("/").pop()+" y\xFCkl\u0259nm\u0259di (HTTP "+e.status+")");return e.text()}self.onmessage=async n=>{let{id:e,cmd:i}=n.data,s=n.data;try{if(i==="init"){let o=performance.now();t=await(await import(s.mjs)).loadPyodide({indexURL:s.indexURL}),await t.runPythonAsync(u);let a={};for(let l of s.datasets)a[l.split("/").pop()]=await d(l);t.globals.set("_a",JSON.stringify({files:a,raw:!0,dataset:!0})),await t.runPythonAsync("_bb_write(_a)"),r(e,!0,{version:t.version,ms:Math.round(performance.now()-o)})}else if(i==="write")t.globals.set("_a",JSON.stringify({files:s.files})),await t.runPythonAsync("_bb_write(_a)"),r(e,!0,"ok");else if(i==="reset")await t.runPythonAsync("_bb_reset()"),r(e,!0,"ok");else if(i==="run"){try{/^\s*(import|from)\s+(numpy|pandas|matplotlib|scipy)/m.test(String(s.code))&&await t.loadPackagesFromImports(String(s.code))}catch{}t.globals.set("_a",JSON.stringify({code:s.code,inputs:s.inputs})),r(e,!0,JSON.parse(await t.runPythonAsync("_bb_run(_a)")))}else i==="ls"&&(t.globals.set("_a","{}"),r(e,!0,JSON.parse(await t.runPythonAsync(`import json as _j, os as _o
_j.dumps(sorted(_o.listdir('/work')))`))))}catch(o){r(e,!1,void 0,String(o&&o.message||o).slice(0,600))}};
