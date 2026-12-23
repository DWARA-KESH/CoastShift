"""Build the offline source preview. Run with --watch to follow further edits."""
import json
import sys
import time
from pathlib import Path

folder = Path(__file__).resolve().parent
project = folder.parent
# File, starting line marker and a brief description for the first view.
sections = {
    'race.js': ('function slide', 'Lane changes, speed and nitro'),
    'game.js': ('function frame', 'Animation loop and scoring'),
    'art.js': ('function positionCamera', 'Chase camera and coastal highway'),
    'vehicles.js': ('function makeRenderer', '3D car models and WebGL'),
    'index.html': ('<section id="instruments"', 'Speedometer and touch controls'),
    'style.css': ('#instruments {', 'Dashboard layout and screen sizes'),
    'tests/race.test.js': ('// Drive at full speed', 'Maximum-speed simulation'),
    'README.md': ('# Coast Shift', 'Controls and file guide'),
}
output = folder / 'changes.js'


def read_source():
    return {name: (project / name).read_text(encoding='utf-8').splitlines()
            for name in sections}


def write(source, previous, watching):
    files = []
    for name, lines in source.items():
        marker, description = sections[name]
        start = next((i for i, line in enumerate(lines) if marker in line), 0)
        if name in previous and previous[name] != lines:
            before = previous[name]
            first = next((i for i, pair in enumerate(zip(lines, before))
                          if pair[0] != pair[1]), min(len(lines), len(before)))
            start = max(0, first - 3)
            description = f'Edited near line {first + 1}'
        excerpt = '\n'.join(f'{i+1:3}  {line}' for i, line in enumerate(lines)
                             if start <= i < start + 34)
        files.append(dict(name=name, description=description, code=excerpt))
    latest = next((name for name in source if previous and source[name] != previous[name]), None)
    data = dict(revision=time.time_ns() // 1_000_000, files=files, latest=latest, watching=watching)
    temp = output.with_suffix('.tmp')
    temp.write_text('changed(' + json.dumps(data) + ');\n', encoding='utf-8')
    temp.replace(output)


def main():
    watching = '--watch' in sys.argv
    source = read_source()
    write(source, {}, watching)
    if not watching:
        return
    print('Following changes in', project, flush=True)
    try:
        while True:
            time.sleep(.6)
            try:
                current = read_source()
            except FileNotFoundError:
                continue  # The editor may be replacing a file on save.
            if current != source:
                write(current, source, True)
                source = current
    except KeyboardInterrupt:
        write(source, {}, False)


if __name__ == '__main__':
    main()
