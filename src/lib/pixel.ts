/**
 * Helper utility for safely firing Facebook Pixel events.
 * It checks if `window.fbq` is available so that it doesn't crash 
 * if adblockers block the Facebook Pixel script.
 */

// Declare fbq on the window object
declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

export const pixel = {
  /**
   * Track a page view.
   */
  pageView: () => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'PageView');
    }
  },

  /**
   * Track when a user views a product or course.
   */
  viewContent: (data: { content_name: string; content_type: string; content_ids?: string[]; value?: number; currency?: string }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'ViewContent', {
        currency: 'BDT',
        ...data
      });
    }
  },

  /**
   * Track when a user adds a product or course to cart.
   */
  addToCart: (data: { content_name: string; content_type: string; content_ids?: string[]; value?: number; currency?: string }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'AddToCart', {
        currency: 'BDT',
        ...data
      });
    }
  },

  /**
   * Track when a user initiates checkout.
   */
  initiateCheckout: (data: { value?: number; currency?: string; num_items?: number }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'InitiateCheckout', {
        currency: 'BDT',
        ...data
      });
    }
  },

  /**
   * Track when a user successfully completes a purchase.
   */
  purchase: (data: { value: number; currency?: string; content_name?: string; content_type?: string; contents?: any[] }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'Purchase', {
        currency: 'BDT',
        ...data
      });
    }
  },

  /**
   * Track when a user subscribes to newsletter or submits a lead form.
   */
  lead: (data?: { content_name?: string }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'Lead', data);
    }
  },

  /**
   * Track when a user submits a contact form.
   */
  contact: () => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'Contact');
    }
  },

  /**
   * Track when a user completes registration.
   */
  completeRegistration: (data?: { content_name?: string; status?: string }) => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'CompleteRegistration', data);
    }
  }
};
