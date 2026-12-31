const MAX_AGE_DAYS = 365
const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Returns one message per broken content rule. An empty list means valid content. */
function findContentProblems(
  { sectors, companies, ibexCompanies, referrals },
  now = Date.now()
) {
  const sectorKeys = new Set(sectors.map((sector) => sector.key))
  const referralKeys = new Set(referrals.map((referral) => referral.key))
  const ibexNames = ibexCompanies.map((company) => company.name.toLowerCase())

  const ibexProblems = ibexCompanies
    .filter((company) => !sectorKeys.has(company.sector))
    .map(
      (company) =>
        `ibex35.yaml: ${company.name} has unknown sector "${company.sector}"`
    )

  return ibexProblems.concat(
    companies.flatMap((company) =>
      findCompanyProblems(company, { sectorKeys, referralKeys, ibexNames, now })
    )
  )
}

function findCompanyProblems(
  { slug, sector, owner, cta, lastVerified },
  { sectorKeys, referralKeys, ibexNames, now }
) {
  const problems = []

  if (!sectorKeys.has(sector)) {
    problems.push(`${slug}: unknown sector "${sector}"`)
  }

  const ibexOwner =
    owner && ibexNames.find((name) => owner.toLowerCase().includes(name))
  if (ibexOwner) {
    problems.push(
      `${slug}: parent "${owner}" is an IBEX 35 company (${ibexOwner}); it cannot be listed`
    )
  }

  if (cta.referral && !referralKeys.has(cta.referral)) {
    problems.push(
      `${slug}: referral key "${cta.referral}" not found in referrals.yaml`
    )
  }

  const ageDays = (now - new Date(lastVerified).getTime()) / MS_PER_DAY
  // Negated so that a date that cannot be read counts as a problem too.
  if (!(ageDays <= MAX_AGE_DAYS)) {
    problems.push(
      `${slug}: lastVerified ${lastVerified} is older than ${MAX_AGE_DAYS} days; re-check the company and bump the date`
    )
  }

  return problems
}

module.exports = { findContentProblems }
