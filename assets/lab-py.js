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
`;var t=null,o=(s,e,i,n)=>self.postMessage({id:s,ok:e,out:i,err:n});async function _(s){let e=await fetch(s);if(!e.ok)throw new Error(s.split("/").pop()+" y\xFCkl\u0259nm\u0259di (HTTP "+e.status+")");return e.text()}self.onmessage=async s=>{let{id:e,cmd:i}=s.data,n=s.data;try{if(i==="init"){let r=performance.now();t=await(await import(n.mjs)).loadPyodide({indexURL:n.indexURL}),await t.runPythonAsync(u);let a={};for(let l of n.datasets)a[l.split("/").pop()]=await _(l);t.globals.set("_a",JSON.stringify({files:a,raw:!0,dataset:!0})),await t.runPythonAsync("_bb_write(_a)"),o(e,!0,{version:t.version,ms:Math.round(performance.now()-r)})}else i==="write"?(t.globals.set("_a",JSON.stringify({files:n.files})),await t.runPythonAsync("_bb_write(_a)"),o(e,!0,"ok")):i==="reset"?(await t.runPythonAsync("_bb_reset()"),o(e,!0,"ok")):i==="run"?(t.globals.set("_a",JSON.stringify({code:n.code,inputs:n.inputs})),o(e,!0,JSON.parse(await t.runPythonAsync("_bb_run(_a)")))):i==="ls"&&(t.globals.set("_a","{}"),o(e,!0,JSON.parse(await t.runPythonAsync(`import json as _j, os as _o
_j.dumps(sorted(_o.listdir('/work')))`))))}catch(r){o(e,!1,void 0,String(r&&r.message||r).slice(0,600))}};
