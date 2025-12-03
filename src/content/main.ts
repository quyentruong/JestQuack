import { createApp } from 'vue'
import App from './views/App.vue'

/**
 * Mount the Vue app to the DOM.
 */
function mountApp() {
  const container = document.createElement('div')
  container.id = 'jest-quack-container'
  document.body.appendChild(container)
  const app = createApp(App)
  app.mount(container)
}


mountApp()

// Listen for messages from background script to show alert

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'INSERT_QUERY' && request.query) {
    if (window.location.hostname.includes('duckduckgo.com')) {
      const input = document.getElementById('searchbox_input') as HTMLInputElement
        || document.getElementById('search_form_input') as HTMLInputElement;
      if (input) {
        input.value = request.query;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        // Try to submit the form
        const form = input.form;
        if (form) {
          form.dispatchEvent(new Event('submit', { bubbles: true }));
          // If the form has a submit button, click it as a fallback
          const submitBtn = form.querySelector('[type="submit"]');
          if (submitBtn) {
            (submitBtn as HTMLElement).click();
          }
        }
      }
    }
  }
});
