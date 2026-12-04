#!/usr/bin/env python3
import re

# Read the file
with open(r'C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the incorrect regex pattern: /\\" should become /"
# In the file, we have: replace(/\\"/g, '""')
# We want: replace(/"/g, '""')
content = content.replace(r'replace(/\\"/g', 'replace(/"/g')

# Write the file back
with open(r'C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print('CSV regex fixed in Expenselist.jsx')