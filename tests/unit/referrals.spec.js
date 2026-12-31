import { expect, test } from '@playwright/test'
import { findReferral, isApprovedReferral } from '../../src/lib/referrals'

test.describe('isApprovedReferral', () => {
  test('accepts an approved programme that has a link', () => {
    const referral = {
      key: 'cooperativa-luz',
      status: 'approved',
      url: 'https://cooperativa.example/amigos?id=123',
    }

    const approved = isApprovedReferral(referral)

    expect(approved).toBe(true)
  })

  test('rejects an approved programme without a link', () => {
    const referral = { key: 'cooperativa-luz', status: 'approved', url: '' }

    const approved = isApprovedReferral(referral)

    expect(approved).toBe(false)
  })

  test('rejects a programme that is still being researched', () => {
    const referral = {
      key: 'cooperativa-luz',
      status: 'researching',
      url: 'https://cooperativa.example/amigos?id=123',
    }

    const approved = isApprovedReferral(referral)

    expect(approved).toBe(false)
  })

  test('rejects a missing programme', () => {
    const referral = undefined

    const approved = isApprovedReferral(referral)

    expect(approved).toBe(false)
  })
})

test.describe('findReferral', () => {
  test('finds the programme the company points to', () => {
    const referrals = [
      { key: 'cooperativa-luz', status: 'approved' },
      { key: 'banca-clara', status: 'researching' },
    ]
    const company = { name: 'Banca Clara', cta: { referral: 'banca-clara' } }

    const referral = findReferral(referrals, company)

    expect(referral).toEqual({ key: 'banca-clara', status: 'researching' })
  })

  test('finds nothing when the company has no programme', () => {
    const referrals = [{ key: 'cooperativa-luz', status: 'approved' }]
    const company = {
      name: 'Banca Clara',
      cta: { url: 'https://bancaclara.example/' },
    }

    const referral = findReferral(referrals, company)

    expect(referral).toBeUndefined()
  })

  test('finds nothing when the programme is not in the list', () => {
    const referrals = [{ key: 'cooperativa-luz', status: 'approved' }]
    const company = { name: 'Banca Clara', cta: { referral: 'banca-clara' } }

    const referral = findReferral(referrals, company)

    expect(referral).toBeUndefined()
  })
})
