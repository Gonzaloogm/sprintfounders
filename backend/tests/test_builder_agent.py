import pytest
from services.builder_agent import _parse_llm_xml

def test_parse_llm_xml_single_file():
    raw_text = '<file path="app/main.py">\nprint("hello")\n</file>'
    files = _parse_llm_xml(raw_text)
    assert "app/main.py" in files
    assert files["app/main.py"] == 'print("hello")'

def test_parse_llm_xml_multiple_files():
    raw_text = '''
    Some text
    <file path="app/a.py">
    a = 1
    </file>
    More text
    <file path="app/b.py">
    b = 2
    </file>
    '''
    files = _parse_llm_xml(raw_text)
    assert len(files) == 2
    assert files["app/a.py"] == 'a = 1'
    assert files["app/b.py"] == 'b = 2'

def test_parse_llm_xml_main_anchor():
    raw_text = '<file path="app/api.py">\napp = FastAPI()\n</file>'
    files = _parse_llm_xml(raw_text)
    assert "main.py" in files
    assert "app/api.py" not in files
    assert files["main.py"] == 'app = FastAPI()'

def test_parse_llm_xml_replacements():
    raw_text = '''<file path="models.py">
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.dialects.sqlite import UUID
UUID(as_uuid=True)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import JSON
def my_func(session: Depends = Depends(get_db)):
    pass
    </file>'''

    files = _parse_llm_xml(raw_text)
    code = files["models.py"]

    assert "from sqlalchemy import Uuid" in code
    assert "from sqlalchemy.dialects.postgresql import UUID" not in code
    assert "from sqlalchemy.dialects.sqlite import UUID" not in code
    assert "Uuid" in code
    assert "UUID(as_uuid=True)" not in code
    assert "from sqlalchemy import JSON" in code
    assert "from sqlalchemy.dialects.postgresql import JSONB" not in code
    assert "session = Depends(get_db)" in code
    assert "session: Depends =" not in code

def test_parse_llm_xml_indentation_guard():
    raw_text = '''<file path="schemas.py">
class MyModel(BaseModel):
model_config = ConfigDict(strict=True)
    </file>'''

    files = _parse_llm_xml(raw_text)
    assert "    model_config = ConfigDict(" in files["schemas.py"]
    assert "model_config = ConfigDict(" in files["schemas.py"]

def test_parse_llm_xml_strip_fences():
    raw_text = '''<file path="test.py">
```python
print("hello")
```
    </file>'''

    files = _parse_llm_xml(raw_text)
    assert files["test.py"] == 'print("hello")'

def test_parse_llm_xml_no_files():
    raw_text = 'Just some text, no file tags'
    with pytest.raises(ValueError, match='No <file path="\\.\\.\\."> tags found'):
        _parse_llm_xml(raw_text)
