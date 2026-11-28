#!/usr/bin/env python3
"""Acquire the exact digital witness for the independent Farid comparison.

No npm scripts run and no archive paths are extracted. Modern commentary text is
for local comparison only; this command does not add it to the app or repository.
"""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import tarfile
import tempfile
import urllib.request

URL = 'https://registry.npmjs.org/@shabados/database/-/database-5.0.0-next.0.tgz'
INTEGRITY = '+kURhYFREghaksJ9lsGXmYStV8KkcU/5C4A+gHWoBD2RaDIYL2NsqP0N6YrRg6MuBaIzgnrtOiJUOC5lbP26YA=='
DATABASE_SHA = '517890c7e7c2f3dcef7f21b51d074a581b8eded4ebe14c504b84ea075ff16aeb'
DATABASE_BYTES = 151965696
DATABASE_MEMBER = 'package/dist/master.sqlite'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest_file(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    requested_output = parser.parse_args().output
    require(not requested_output.is_symlink(), 'Existing destination is a symlink; it was not changed')
    output = requested_output.resolve()
    if output.exists():
        require(output.is_file() and output.stat().st_size == DATABASE_BYTES and digest_file(output) == DATABASE_SHA,
                'Existing destination is not the pinned witness; it was not changed')
    else:
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryFile() as download:
            archive_digest = hashlib.sha512()
            with urllib.request.urlopen(URL, timeout=30) as response:
                for chunk in iter(lambda: response.read(1024 * 1024), b''):
                    archive_digest.update(chunk)
                    download.write(chunk)
            require(archive_digest.digest() == base64.b64decode(INTEGRITY), 'Package integrity mismatch')
            download.seek(0)
            with tarfile.open(fileobj=download, mode='r:gz') as archive:
                candidates = [member for member in archive.getmembers() if member.name == DATABASE_MEMBER]
                require(len(candidates) == 1, 'Package must contain exactly one ' + DATABASE_MEMBER)
                require(candidates[0].isfile() and candidates[0].size == DATABASE_BYTES,
                        'Pinned database member must be a regular file of the expected size')
                with archive.extractfile(candidates[0]) as source, tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as temporary:
                    temporary_path = Path(temporary.name)
                    try:
                        for chunk in iter(lambda: source.read(1024 * 1024), b''):
                            temporary.write(chunk)
                        temporary.flush()
                        require(temporary_path.stat().st_size == DATABASE_BYTES and digest_file(temporary_path) == DATABASE_SHA,
                                'Database integrity mismatch')
                        # A same-filesystem hard link installs the verified file
                        # atomically and refuses any destination created meanwhile.
                        os.link(temporary_path, output)
                    finally:
                        temporary_path.unlink(missing_ok=True)
    print(json.dumps({'status': 'PASS', 'package': '@shabados/database@5.0.0-next.0', 'databaseSha256': DATABASE_SHA, 'bytes': DATABASE_BYTES, 'output': str(output)}))


if __name__ == '__main__':
    main()
