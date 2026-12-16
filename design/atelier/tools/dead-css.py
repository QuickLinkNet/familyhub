"""Findet CSS-Regeln, deren fh-Klassen nirgends in src/**/*.ts(x) mehr vorkommen.
Aufruf: python design/atelier/tools/dead-css.py [--fix]   (ohne --fix nur Bericht)"""
import pathlib
import re
import sys

src = '\n'.join(p.read_text('utf8') for p in pathlib.Path('src').rglob('*.ts*'))
used = set(re.findall(r'fh-[\w-]+', src))
dynamic = {m for m in re.findall(r'(fh-[\w-]*-)\$\{', src)}


def dead_class(name):
    return name not in used and not any(name.startswith(d) for d in dynamic)


def split_top(selector):
    parts, depth, start = [], 0, 0
    for i, char in enumerate(selector):
        depth += (char == '(') - (char == ')')
        if char == ',' and depth == 0:
            parts.append(selector[start:i])
            start = i + 1
    return parts + [selector[start:]]


def dead_part(part):
    for group in re.findall(r':is\(([^()]*)\)', part):
        options = split_top(group)
        if all(any(map(dead_class, re.findall(r'\.(fh-[\w-]+)', o))) for o in options):
            return True
    plain = re.sub(r':(is|not|has|where)\([^()]*\)', '', part)
    return any(map(dead_class, re.findall(r'\.(fh-[\w-]+)', plain)))


def clean(css, log):
    out, pos = '', 0
    while True:
        brace = css.find('{', pos)
        if brace < 0:
            return out + css[pos:]
        depth, end = 1, brace + 1
        while depth:
            depth += (css[end] == '{') - (css[end] == '}')
            end += 1
        head, body = css[pos:brace], css[brace + 1:end - 1]
        lead = re.match(r'(?:\s|/\*.*?\*/)*', head, re.S).group()
        selector = head[len(lead):]
        if '{' in body:
            inner = clean(body, log)
            if inner.strip():
                out += head + '{' + inner + '}'
        else:
            parts = split_top(selector)
            alive = [p for p in parts if selector.startswith('@') or not dead_part(p)]
            if len(alive) < len(parts):
                log.append(' '.join(selector.split())[:150])
            if alive:
                out += lead + ','.join(alive).lstrip() + '{' + body + '}'
            elif '/*' in lead:
                out += lead.rstrip()
        pos = end


total = 0
for path in sorted(pathlib.Path('src/styles').glob('*.css')):
    log = []
    text = path.read_text('utf8')
    result = clean(text, log)
    total += len(log)
    print(f'{path.name}: {len(log)} tote Regeln')
    if '--fix' in sys.argv:
        path.write_text(result, 'utf8', newline='\n')
    else:
        print('\n'.join('   ' + line for line in log))
sys.exit(1 if total and '--fix' not in sys.argv else 0)
