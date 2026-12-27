// Loads Stripe.js from Stripe (required: card details must never touch our own code).
let loading
export function loadStripe() {
  if (window.Stripe) return Promise.resolve(window.Stripe)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://js.stripe.com/v3/'
      s.async = true
      s.onload = () => (window.Stripe ? resolve(window.Stripe) : reject(new Error('stripe')))
      s.onerror = () => { loading = null; reject(new Error('stripe')) }
      document.head.appendChild(s)
    })
  }
  return loading
}
