export const copyToClipboard = async (text) => {
  if (!text) return { ok: false, error: 'Nothing to copy.' };

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // Fall through to legacy textarea fallback for restricted contexts.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (copied) {
      return { ok: true };
    }
  } catch {
    // Handled below.
  }

  return {
    ok: false,
    error: 'Clipboard access blocked. Please copy the link manually.',
  };
};
