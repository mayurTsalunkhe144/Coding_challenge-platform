#!/usr/bin/env python3
import os
import shutil
import tempfile
import subprocess
import signal
import time
import resource
import glob

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Universal Code Runner")

BASE_WORKSPACE = "/app/workspaces"
os.makedirs(BASE_WORKSPACE, exist_ok=True)

# -----------------------------------------------------
# Detect binaries for Java, C#, Node, Go, C, C++
# -----------------------------------------------------
def detect_bins():
    def pick(paths):
        for p in paths:
            if os.path.exists(p):
                return p
        return None

    bins = {
        "java": pick(glob.glob("/usr/lib/jvm/*/bin/java") + glob.glob("/usr/bin/java")),
        "javac": pick(glob.glob("/usr/lib/jvm/*/bin/javac") + glob.glob("/usr/bin/javac")),
        "node": pick(["/usr/bin/node", "/usr/bin/nodejs"]),
        "gcc": pick(["/usr/bin/gcc"]),
        "g++": pick(["/usr/bin/g++"]),
        "go": pick(["/usr/bin/go"]),
        "mcs": pick(["/usr/bin/mcs"]),
        "mono": pick(["/usr/bin/mono"])
    }
    return bins

BINS = detect_bins()
print("=== DETECTED BINARIES ===")
for k,v in BINS.items():
    print(f"{k}: {v}")
print("==========================")

# -----------------------------------------------------
# Models
# -----------------------------------------------------
class TestCase(BaseModel):
    input: str
    expected: str

class RunRequest(BaseModel):
    language: str
    code: str
    tests: List[TestCase]
    timeout: float = 3.0
    memory_mb: int = 128

# -----------------------------------------------------
# Apply memory & cpu limits
# -----------------------------------------------------
def set_limits(memory_mb, cpu_time):
    mem_bytes = memory_mb * 1024 * 1024
    try:
        resource.setrlimit(resource.RLIMIT_AS, (mem_bytes, mem_bytes))
    except:
        pass
    try:
        resource.setrlimit(resource.RLIMIT_CPU, (cpu_time, cpu_time + 1))
    except:
        pass

# -----------------------------------------------------
# Subprocess helper
# -----------------------------------------------------
def run_sub(cmd, cwd, input_data, timeout, mem):
    def pre():
        os.setpgrp()
        set_limits(mem, int(timeout))

    try:
        p = subprocess.Popen(
            cmd,
            cwd=cwd,
            stdin=subprocess.PIPE if input_data else subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            preexec_fn=pre
        )
        try:
            out, err = p.communicate(input=input_data, timeout=timeout)
            timed_out = False
        except subprocess.TimeoutExpired:
            os.killpg(p.pid, signal.SIGKILL)
            out, err = p.communicate()
            timed_out = True

        return {
            "stdout": out or "",
            "stderr": err or "",
            "exit_code": p.returncode,
            "timed_out": timed_out
        }
    except Exception as e:
        return {"stdout": "", "stderr": str(e), "exit_code": -1, "timed_out": False}

# -----------------------------------------------------
# Workspace
# -----------------------------------------------------
def make_ws():
    return tempfile.mkdtemp(prefix="ws_", dir=BASE_WORKSPACE)

# -----------------------------------------------------
# Compile step
# -----------------------------------------------------
def compile_code(lang, ws, mem, timeout):

    if lang == "java":
        java_file = os.path.join(ws, "Main.java")
        if not os.path.exists(java_file):
            return False, "Main.java missing\n"

        cmd = [BINS["javac"], "Main.java"]
        res = run_sub(cmd, ws, None, timeout, mem)
        return (res["exit_code"] == 0), res["stdout"] + res["stderr"]

    if lang == "c":
        cmd = [BINS["gcc"], "main.c", "-O2", "-std=c11", "-o", "a.out"]
    elif lang == "cpp":
        cmd = [BINS["g++"], "main.cpp", "-O2", "-std=c++17", "-o", "a.out"]
    elif lang == "go":
        cmd = [BINS["go"], "build", "-o", "a.out", "main.go"]
    elif lang == "csharp":
        cmd = [BINS["mcs"], "-out:program.exe", "Program.cs"]
    else:
        return True, ""

    res = run_sub(cmd, ws, None, timeout, mem)
    return (res["exit_code"] == 0), res["stdout"] + res["stderr"]

# -----------------------------------------------------
# Run step
# -----------------------------------------------------
def run_test(lang, ws, inp, timeout, mem):
    # fix for languages that block on readLine()
    if lang in ("java", "csharp") and not inp.endswith("\n"):
        inp += "\n"

    if lang == "python":
        cmd = ["python3", "main.py"]
    elif lang == "javascript":
        cmd = [BINS["node"], "main.js"]
    elif lang in ("c", "cpp", "go"):
        cmd = ["./a.out"]
    elif lang == "java":
        cmd = [BINS["java"], "-cp", ".", "Main"]
    elif lang == "csharp":
        cmd = [BINS["mono"], "program.exe"]
    else:
        return {"stdout":"", "stderr":"Unsupported", "exit_code": -1, "timed_out": False}

    return run_sub(cmd, ws, inp, timeout, mem)

# -----------------------------------------------------
# Main API
# -----------------------------------------------------
@app.post("/run")
async def run_code(req: RunRequest):
    lang = req.language.lower()

    if lang == "c#" or lang == "cs":
        lang = "csharp"

    supported = ["python","java","javascript","c","cpp","go","csharp"]

    if lang not in supported:
        raise HTTPException(400, f"Unsupported language {lang}")

    ws = make_ws()

    try:
        file_map = {
            "python":"main.py",
            "java":"Main.java",
            "javascript":"main.js",
            "c":"main.c",
            "cpp":"main.cpp",
            "go":"main.go",
            "csharp":"Program.cs"
        }

        with open(os.path.join(ws, file_map[lang]), "w") as f:
            f.write(req.code)

        comp_ok, comp_out = compile_code(lang, ws, req.memory_mb, req.timeout)

        if not comp_ok:
            return {"compile_output": comp_out, "results": [], "summary":{"total":len(req.tests),"passed":0,"failed":len(req.tests)}}

        results = []
        passed = 0

        for t in req.tests:
            r = run_test(lang, ws, t.input, req.timeout, req.memory_mb)
            ok = (r["stdout"] == t.expected and not r["timed_out"] and r["exit_code"] == 0)

            results.append({
                "input": t.input,
                "expected": t.expected,
                "stdout": r["stdout"],
                "stderr": r["stderr"],
                "exit_code": r["exit_code"],
                "timed_out": r["timed_out"],
                "passed": ok
            })

            if ok:
                passed += 1

        return {
            "compile_output": comp_out,
            "results": results,
            "summary": {"total":len(req.tests),"passed":passed,"failed":len(req.tests)-passed}
        }

    finally:
        shutil.rmtree(ws, ignore_errors=True)

@app.get("/")
def root():
    return {"msg":"Runner OK"}

@app.get("/health")
def health():
    return {"status": "healthy", "service": "code-runner"}

# -----------------------------------------------------
# Prevent container exit
# -----------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    print("Starting Code Runner...")
    uvicorn.run("server:app", host="0.0.0.0", port=8000)
