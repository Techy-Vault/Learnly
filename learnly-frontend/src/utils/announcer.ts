// ══════════════════════════════════════════════════════════
// ARIA LIVE ANNOUNCER
// Handles screen reader announcements for status changes,
// errors, and completions across Learnly.
// ══════════════════════════════════════════════════════════

type Politeness = 'polite' | 'assertive';

class Announcer {
  private static instance: Announcer;
  private region: HTMLElement | null = null;

  public static getInstance(): Announcer {
    if (!Announcer.instance) {
      Announcer.instance = new Announcer();
    }
    return Announcer.instance;
  }

  private constructor() {
    if (typeof document !== 'undefined') {
      this.region = document.getElementById('a11y-live-region');
    }
  }

  public announce(message: string, politeness: Politeness = 'polite') {
    if (!this.region) {
      this.region = document.getElementById('a11y-live-region');
    }
    if (!this.region) return;

    // Set politeness
    this.region.setAttribute('aria-live', politeness);
    
    // Clear and set message to trigger announcement
    this.region.textContent = '';
    setTimeout(() => {
      this.region!.textContent = message;
    }, 100);
  }
}

export const announcer = Announcer.getInstance();
