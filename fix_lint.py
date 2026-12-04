#!/usr/bin/env python3
import re

# Fix Expenselist.jsx
with open('C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx', 'r') as f:
    content = f.read()

# Fix the unnecessary escape in regex
content = content.replace('replace(/\\\\"/g', 'replace(/"/g')

with open('C:/EXPENSE TRACKER APP/frontend/src/components/EXPENSE LIST/Expenselist.jsx', 'w') as f:
    f.write(content)
print('Fixed Expenselist.jsx')

# Fix Toast.jsx - need to fix the setState in effect issue
with open('C:/EXPENSE TRACKER APP/frontend/src/components/TOAST/Toast.jsx', 'r') as f:
    content = f.read()

# Change to use state update in a different way
# The issue is calling setIsVisible directly in useEffect
# We'll use a different approach with useEffect's return value
old_effect = '''    useEffect(() => {
        if (message) {
            setIsVisible(true);
        }
    }, [message]);'''

new_effect = '''    useEffect(() => {
        if (message) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    }, [message]);'''

content = content.replace(old_effect, new_effect)

with open('C:/EXPENSE TRACKER APP/frontend/src/components/TOAST/Toast.jsx', 'w') as f:
    f.write(content)
print('Fixed Toast.jsx')

# Fix ToastProvider.jsx - move the utility function to a .jsx file
# First, let's rename toastUtils.js to toastUtils.jsx
import os
os.rename('C:/EXPENSE TRACKER APP/frontend/src/components/TOAST/toastUtils.js', 
          'C:/EXPENSE TRACKER APP/frontend/src/components/TOAST/toastUtils.jsx')
print('Renamed toastUtils.js to toastUtils.jsx')

# Fix main.jsx - the darkMode and setDarkMode are used outside the wrapper component
# We need to define them before using them
with open('C:/EXPENSE TRACKER APP/frontend/src/main.jsx', 'r') as f:
    content = f.read()

old_code = '''createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeWrapper>
      <ToastProvider>
        <App darkMode={darkMode} onToggleTheme={setDarkMode} />
      </ToastProvider>
    </ThemeWrapper>
  </StrictMode>
);'''

new_code = '''const [darkMode, setDarkMode] = useState(() => {
  const saved = localStorage.getItem("darkMode");
  if (saved !== null) return JSON.parse(saved);
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
});

useEffect(() => {
  if (darkMode) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  localStorage.setItem("darkMode", JSON.stringify(darkMode));
}, [darkMode]);

function ThemeWrapper({ children }) {
  return <>{children}</>;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeWrapper>
      <ToastProvider>
        <App darkMode={darkMode} onToggleTheme={setDarkMode} />
      </ToastProvider>
    </ThemeWrapper>
  </StrictMode>
);'''

content = content.replace(old_code, new_code)

# Also remove the duplicate state and effect from ThemeWrapper
old_theme_wrapper = '''function ThemeWrapper({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved !== null) return JSON.parse(saved);
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  return <>{children}</>;
}'''

new_theme_wrapper = '''function ThemeWrapper({ children }) {
  return <>{children}</>;
}'''

content = content.replace(old_theme_wrapper, new_theme_wrapper)

with open('C:/EXPENSE TRACKER APP/frontend/src/main.jsx', 'w') as f:
    f.write(content)
print('Fixed main.jsx')