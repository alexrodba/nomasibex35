import { expect, test } from '@playwright/test'
import { findContentProblems } from '../../gatsby/validate-content'

const now = Date.UTC(2026, 0, 1)

function buildContent({ company = {}, ibexCompany = {} } = {}) {
  return {
    sectors: [{ key: 'bicicletas' }, { key: 'panaderias' }],
    referrals: [{ key: 'pedal-amigos' }],
    ibexCompanies: [
      { name: 'Granbanco', sector: 'bicicletas', ...ibexCompany },
    ],
    companies: [
      {
        slug: 'pedal-cooperativa',
        sector: 'bicicletas',
        owner: 'Sus socias',
        cta: { url: 'https://pedal.example/', referral: 'pedal-amigos' },
        lastVerified: '2025-06-15',
        ...company,
      },
    ],
  }
}

test.describe('findContentProblems', () => {
  test('finds nothing wrong in valid content', () => {
    const content = buildContent()

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([])
  })

  test('accepts a company without an owner or a referral', () => {
    const content = buildContent({
      company: { owner: undefined, cta: { url: 'https://pedal.example/' } },
    })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([])
  })

  test('accepts a company verified exactly 365 days ago', () => {
    const content = buildContent({ company: { lastVerified: '2025-01-01' } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([])
  })

  test('rejects a company verified 366 days ago', () => {
    const content = buildContent({ company: { lastVerified: '2024-12-31' } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: lastVerified 2024-12-31 is older than 365 days; re-check the company and bump the date',
    ])
  })

  test('rejects a verification date that cannot be read', () => {
    const content = buildContent({ company: { lastVerified: 'ayer' } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: lastVerified ayer is older than 365 days; re-check the company and bump the date',
    ])
  })

  test('rejects a company without a verification date', () => {
    const content = buildContent({ company: { lastVerified: undefined } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: lastVerified undefined is older than 365 days; re-check the company and bump the date',
    ])
  })

  test('rejects an owner whose name contains an IBEX 35 company', () => {
    const content = buildContent({
      company: { owner: 'Grupo Granbanco Participaciones' },
    })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: parent "Grupo Granbanco Participaciones" is an IBEX 35 company (granbanco); it cannot be listed',
    ])
  })

  test('rejects an IBEX 35 owner written in another case', () => {
    const content = buildContent({
      company: { owner: 'GRANBANCO, S.A.' },
      ibexCompany: { name: 'GranBanco' },
    })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: parent "GRANBANCO, S.A." is an IBEX 35 company (granbanco); it cannot be listed',
    ])
  })

  test('rejects a company in an unknown sector', () => {
    const content = buildContent({ company: { sector: 'zapaterias' } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual(['pedal-cooperativa: unknown sector "zapaterias"'])
  })

  test('rejects an IBEX 35 company in an unknown sector', () => {
    const content = buildContent({ ibexCompany: { sector: 'zapaterias' } })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'ibex35.yaml: Granbanco has unknown sector "zapaterias"',
    ])
  })

  test('rejects a referral key that is not in the list', () => {
    const content = buildContent({
      company: {
        cta: { url: 'https://pedal.example/', referral: 'pedal-socios' },
      },
    })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'pedal-cooperativa: referral key "pedal-socios" not found in referrals.yaml',
    ])
  })

  test('reports every problem at once', () => {
    const content = buildContent({
      company: {
        sector: 'zapaterias',
        owner: 'Granbanco',
        cta: { referral: 'pedal-socios' },
        lastVerified: '2024-12-31',
      },
      ibexCompany: { sector: 'ferreterias' },
    })

    const problems = findContentProblems(content, now)

    expect(problems).toEqual([
      'ibex35.yaml: Granbanco has unknown sector "ferreterias"',
      'pedal-cooperativa: unknown sector "zapaterias"',
      'pedal-cooperativa: parent "Granbanco" is an IBEX 35 company (granbanco); it cannot be listed',
      'pedal-cooperativa: referral key "pedal-socios" not found in referrals.yaml',
      'pedal-cooperativa: lastVerified 2024-12-31 is older than 365 days; re-check the company and bump the date',
    ])
  })
})
