export default function UseFacebookPostType() {
  const types = [
    { key: '0', value: '-' },
    { key: '1', value: 'รูปภาพ' },
    { key: '2', value: 'อัลบั้ม' },
    { key: '3', value: 'วีดีโอ' },
    { key: '4', value: 'แชร์' },
  ]

  const typeJson = {
    0: '-',
    1: 'รูปภาพ',
    2: 'อัลบั้ม',
    3: 'วีดีโอ',
    4: 'แชร์',
  }

  const getTypeLabel = (key) => {
    const label = types.find((type) => key === type.key)
    return label?.value
  }

  return {
    types,
    typeJson,
    getTypeLabel,
  }
}
