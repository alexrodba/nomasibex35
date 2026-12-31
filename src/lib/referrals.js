/** Only an approved programme with a link is shown as an affiliate link. */
export function isApprovedReferral(referral) {
  return Boolean(referral && referral.status === 'approved' && referral.url)
}

/** The referral of a company, out of the list of all of them. */
export function findReferral(referrals, company) {
  return referrals.find((referral) => referral.key === company.cta.referral)
}
