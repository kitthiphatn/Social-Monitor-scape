export default function UseTier() {
  const tier = [
    { key: 'Height', value: 'สูง' },
    { key: 'Medium', value: 'กลาง' },
    { key: 'Low', value: 'ต่ำ' },
  ]
  const tierJson = {
    Height: 'สูง',
    Medium: 'กลาง',
    Low: 'ต่ำ',
  }

  const getTierLabel = (key) => {
    const label = tier.find((t) => key === t.key)
    return label?.value
  }

  return {
    tier,
    tierJson,
    getTierLabel,
  }
}
