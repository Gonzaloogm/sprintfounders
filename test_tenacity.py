from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception
from pydantic import ValidationError

def is_retryable(e):
    if isinstance(e, (ValueError, ValidationError)):
        return False
    return True

@retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=2), retry=retry_if_exception(is_retryable))
def fail_fn(exception_cls):
    print(f"Trying with {exception_cls}")
    raise exception_cls("Fail")

try:
    fail_fn(ValueError)
except Exception as e:
    print(f"Caught {type(e)}")
