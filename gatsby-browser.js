import {
  getStoredConsent,
  GRANTED,
  loadAnalytics,
  removeGoogleAnalyticsLeftovers,
} from './src/lib/analytics'

const SITE_TOKEN = process.env.GATSBY_CLOUDFLARE_TOKEN || ''

export const onClientEntry = () => {
  removeGoogleAnalyticsLeftovers()
  if (SITE_TOKEN && getStoredConsent() === GRANTED) {
    loadAnalytics(SITE_TOKEN)
  }
}
