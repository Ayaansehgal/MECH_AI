import os
import re
import sys

# Regex for non-ASCII characters that we want to remove/replace
# This time we are being more aggressive to catch arrows, special dashes, etc.
# We'll replace them with standard ASCII equivalents where possible.
REPLACEMENTS = {
    '\u2013': '-', # en dash
    '\u2014': '--', # em dash
    '\u2190': '<-', # left arrow
    '\u2192': '->', # right arrow
    '\u2191': '^', # up arrow
    '\u2193': 'v', # down arrow
    '\u2022': '*', # bullet
    '\u2018': "'", # smart single quote
    '\u2019': "'", # smart single quote
    '\u201c': '"', # smart double quote
    '\u201d': '"', # smart double quote
    '\u2026': '...', # ellipsis
}

# General emoji/pictograph regex
emoji_pattern = re.compile(
    "["
    "\U0001f300-\U0001f9ff" # common emojis
    "\U00002600-\U000026ff" # miscellaneous symbols
    "\U00002700-\U000027bf" # dingbats
    "]+", flags=re.UNICODE
)

def clean_content(content):
    # 1. Replace known non-ASCII with equivalents
    for old, new in REPLACEMENTS.items():
        content = content.replace(old, new)
    
    # 2. Remove any remaining emojis
    content = emoji_pattern.sub('', content)
    
    # 3. Final safety: remove anything else non-ASCII if it's still there
    # This is a bit aggressive but usually what users want when they say "remove all emojis"
    # We will only keep range 0-127 plus maybe some others if we really need to.
    # We'll stick to 0-127 for now to be strictly ASCII as requested by the spirit of "no emojis".
    cleaned = "".join(c if ord(c) < 128 else "" for c in content)
    
    return cleaned

def process_file(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = clean_content(content)
        
        if content != new_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Cleaned non-ASCII from: {file_path}")
            return True
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
    return False

def walk_and_clean(root_dir):
    extensions = ('.py', '.js', '.jsx', '.html', '.css', '.md', '.ipynb')
    files_cleaned = 0
    for root, dirs, files in os.walk(root_dir):
        if '.git' in dirs:
            dirs.remove('.git')
        if 'node_modules' in dirs:
            dirs.remove('node_modules')
        if 'venv' in dirs:
            dirs.remove('venv')
            
        for file in files:
            if file.endswith(extensions):
                file_path = os.path.join(root, file)
                if process_file(file_path):
                    files_cleaned += 1
    print(f"Total files cleaned in this pass: {files_cleaned}")

if __name__ == "__main__":
    workspace = sys.argv[1] if len(sys.argv) > 1 else "."
    walk_and_clean(workspace)
