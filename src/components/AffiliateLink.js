import React from 'react'
import PropTypes from 'prop-types'
import { isApprovedReferral } from '../lib/referrals'
import { withUtm } from '../lib/utm'
import { getDictionary } from '../i18n'

/**
 * Outbound CTA. When `referral` is an approved programme, the link is marked
 * as sponsored and labelled as an affiliate link (LSSI art. 20).
 */
const AffiliateLink = ({
  href,
  referral,
  sector,
  locale,
  page = 'sector',
  className = 'button',
  children,
}) => {
  const t = getDictionary(locale)
  const isAffiliate = isApprovedReferral(referral)
  const url = isAffiliate
    ? referral.url
    : withUtm(href, { campaign: sector, page, placement: 'cta', locale })
  return (
    <>
      <a
        href={url}
        className={className}
        target="_blank"
        rel={
          isAffiliate ? 'sponsored nofollow noopener' : 'noopener noreferrer'
        }
        title={isAffiliate ? t.sector.affiliateTitle : undefined}
      >
        {children}
      </a>
      {isAffiliate && (
        <span className="affiliate-note" title={t.sector.affiliateTitle}>
          {t.sector.affiliate}
        </span>
      )}
    </>
  )
}

AffiliateLink.propTypes = {
  href: PropTypes.string.isRequired,
  referral: PropTypes.shape({
    key: PropTypes.string,
    status: PropTypes.string,
    url: PropTypes.string,
  }),
  sector: PropTypes.string,
  locale: PropTypes.string.isRequired,
  page: PropTypes.oneOf(['sector', 'directory']),
  className: PropTypes.string,
  children: PropTypes.node,
}

export default AffiliateLink
