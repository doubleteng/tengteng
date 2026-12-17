#!/usr/bin/env python3
"""Read-only origin measurement. No credentials, writes or publishing requests."""
import concurrent.futures
import datetime
import gzip
import hashlib
import json
import pathlib
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORIGIN = 'https://teng-teng.org/tourltu/'
FILES = [f'campus-40-{i:02}.bin' for i in range(14)]


def measure(name):
    expected = (ROOT / 'tourltu' / name).read_bytes()
    started = time.perf_counter()
    try:
        request = urllib.request.Request(ORIGIN + name, headers={'Accept-Encoding': 'gzip'})
        with urllib.request.urlopen(request, timeout=30) as response:
            headers_at = time.perf_counter()
            encoded = response.read()
            finished = time.perf_counter()
            encoding = response.headers.get('Content-Encoding', 'identity')
            decoded = gzip.decompress(encoded) if encoding == 'gzip' else encoded
            return {
                'file': name, 'status': response.status, 'encoding': encoding,
                'encodedBodyBytes': len(encoded), 'decodedBodyBytes': len(decoded),
                'expectedBytes': len(expected),
                'sha256': hashlib.sha256(decoded).hexdigest(),
                'matchesRepository': decoded == expected,
                'headersMs': round((headers_at - started) * 1000, 3),
                'totalMs': round((finished - started) * 1000, 3),
                'headers': {key: value for key, value in response.headers.items() if key.lower() in (
                    'content-type', 'content-length', 'content-encoding', 'cache-control', 'etag',
                    'last-modified', 'age', 'vary')},
            }
    except Exception as error:
        return {'file': name, 'error': f'{type(error).__name__}: {error}',
                'totalMs': round((time.perf_counter() - started) * 1000, 3)}


if __name__ == '__main__':
    started = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(measure, FILES))
    report = {
        'generatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'origin': ORIGIN, 'commit': 'b2a8347fd9ffb62cd017ec52aa75d75cf4fa8516',
        'method': '4 concurrent real HTTPS GET requests from the execution host. Body bytes exclude HTTP/TLS headers. Timings include this host/proxy path and are not user-device timings.',
        'totalMs': round((time.perf_counter() - started) * 1000, 3),
        'encodedBodyBytes': sum(item.get('encodedBodyBytes', 0) for item in results),
        'decodedBodyBytes': sum(item.get('decodedBodyBytes', 0) for item in results),
        'allMatched': all(item.get('matchesRepository', False) for item in results),
        'results': results,
    }
    destination = ROOT / 'tests' / 'results' / 'campus-origin-audit.json'
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({key: value for key, value in report.items() if key != 'results'}, indent=2))
