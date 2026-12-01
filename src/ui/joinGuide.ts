export function initJoinGuide(): void {
  document.querySelectorAll<HTMLButtonElement>('#join .copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const original = btn.textContent ?? 'Copy';
      try {
        await navigator.clipboard.writeText(btn.dataset.copy ?? '');
        btn.textContent = 'Copied!';
      } catch {
        btn.textContent = 'Press Ctrl+C';
      }
      btn.classList.add('is-copied');
      window.setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 5000);
    });
  });
}