"""Extract original state-based algorithms from pinned upstream source files."""
from pathlib import Path
from hashlib import sha1
root = Path(__file__).resolve().parent
upstream = root / "upstream"
expected = {
    "connect4.cpp": "848250645f92ae19066f883f1be2fb928a0999d0",
}
def git_blob(data):
    return sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
def source(name):
    data = (upstream / name).read_bytes()
    # Git may check out CRLF on Windows. Normalize only if that restores the pinned blob.
    if git_blob(data) != expected[name]:
        data = data.replace(b"\r\n", b"\n")
    if git_blob(data) != expected[name]:
        raise ValueError(f"Upstream checksum mismatch: {name}")
    return data.decode("utf-8")
def between(text, first, last):
    start = text.index(first)
    return text[start:text.index(last, start)]
c4 = source("connect4.cpp")
connect = between(c4, "static inline int sidx", "void Connect4::updateAI()")
old = """int Connect4::chooseAIMove()
{
    // Which side is AI?
    int aiPN = detectAIPlayerNumber(this);
    if (aiPN < 0) return -1; // no AI in 2P mode

    // Get a copy of the board
    std::string state = stateString();"""
new = """int Connect4::chooseAIMove(const std::string& input, int aiPN)
{
    std::string state = input;"""
assert connect.count(old) == 1
connect = connect.replace(old, new)
out = root / "generated"
out.mkdir(exist_ok=True)
(out / "connect4.inc").write_text(connect, encoding="utf-8")
print("Verified original Connect Four Git blob and extracted state algorithms")
