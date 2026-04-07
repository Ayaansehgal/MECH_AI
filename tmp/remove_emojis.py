import os
import re
import sys

# Regex for emojis
# This covers most common emojis and symbols
emoji_pattern = re.compile(
    "["
    "\U0001f600-\U0001f64f"  # emoticons
    "\U0001f300-\U0001f5ff"  # symbols & pictographs
    "\U0001f680-\U0001f6ff"  # transport & map symbols
    "\U0001f1e0-\U0001f1ff"  # flags (iOS)
    "\U00002702-\U000027b0"  # dingbats
    "\U000024c2-\U0001f251"  # enclosure
    "\U0001f900-\U0001f9ff"  # supplemental symbols and pictographs
    "\U0001fa70-\U0001faff"  # symbols and pictographs extended-A
    "]+", flags=re.UNICODE
)

def remove_emojis(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = emoji_pattern.sub('', content)
        
        if content != new_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Removed emojis from: {file_path}")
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
                if remove_emojis(file_path):
                    files_cleaned += 1
    print(f"Total files cleaned: {files_cleaned}")

if __name__ == "__main__":
    workspace = sys.argv[1] if len(sys.argv) > 1 else "."
    walk_and_clean(workspace)
