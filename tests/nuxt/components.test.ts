import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import InfoCards from '~/components/InfoCards.vue'
import SectionHeader from '~/components/SectionHeader.vue'

describe('InfoCards', () => {
  it('renders a card per item with tag and note', async () => {
    const wrapper = await mountSuspended(InfoCards, {
      props: {
        items: [
          { label: 'Lola', tag: 'Dog', icon: 'fa6-solid:dog', note: 'Fluffy' },
          { label: 'Bruno', icon: 'fa6-solid:cat' },
        ],
        variant: 'row',
      },
    })
    const cards = wrapper.findAll('li')
    expect(cards).toHaveLength(2)
    expect(cards[0]!.text()).toContain('Lola')
    expect(cards[0]!.find('.tag').text()).toBe('Dog')
    expect(cards[1]!.find('.note').exists()).toBe(false)
  })
})

describe('SectionHeader', () => {
  it('links the heading id for aria-labelledby', async () => {
    const wrapper = await mountSuspended(SectionHeader, {
      props: { eyebrow: 'Family', title: 'My crew', icon: 'fa6-solid:heart', headingId: 'family-title' },
    })
    expect(wrapper.find('h2#family-title').text()).toBe('My crew')
  })
})
