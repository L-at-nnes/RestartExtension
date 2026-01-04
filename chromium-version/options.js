/** Load and display current settings */
document.addEventListener('DOMContentLoaded', async () => {
  const delayInput = document.getElementById('delay');
  
  try {
    const data = await new Promise((resolve) => chrome.storage.local.get(['delayMs'], resolve));
    delayInput.value = data.delayMs ?? 300;
  } catch (e) {
    delayInput.value = 300;
  }
  
  document.getElementById('save').addEventListener('click', async () => {
    const value = parseInt(delayInput.value, 10) || 300;
    await new Promise((resolve) => chrome.storage.local.set({ delayMs: value }, resolve));
    
    const message = document.getElementById('message');
    message.classList.add('show');
    setTimeout(() => message.classList.remove('show'), 2000);
  });
});
