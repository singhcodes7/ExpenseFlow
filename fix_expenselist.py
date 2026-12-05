#!/usr/bin/env python3
with open(r'C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Fix line 50 (index 49)
# The regex pattern has an extra backslash before the quote
# Change '/""/g' to just '"/g' within the replace call
lines[49] = lines[49].replace('/\\\\\\"/g', '/"/g')

with open(r'C:\EXPENSE TRACKER APP\frontend\src\components\EXPENSE LIST\Expenselist.jsx', 'w', encoding='utf-8') as f:
    f.writelines(lines)

print('File updated successfully')