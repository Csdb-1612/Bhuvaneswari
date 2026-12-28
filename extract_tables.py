"""Preserve every cell of the original four engineering tables as text."""
import json
import pathlib
import sys
import xml.etree.ElementTree as ET
import zipfile

with zipfile.ZipFile(sys.argv[1]) as doc:
    root = ET.fromstring(doc.read("word/document.xml"))
tables = [
    [
        ["".join(cell.itertext()) for cell in row.findall("{*}tc")]
        for row in table.findall("{*}tr")
    ] for table in root.findall(".//{*}tbl")
]
assert list(map(len, tables)) == [3, 24, 27, 21]
output = pathlib.Path(__file__).parent / "app" / "tables.json"
if "--check" in sys.argv:
    assert json.loads(output.read_text(encoding="utf8")) == tables
    print("All", sum(len(row) for t in tables for row in t), "source cells match.")
else:
    output.write_text(json.dumps(tables, indent=1), encoding="utf8")
