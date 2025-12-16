export default function UseFacebookPostCategory() {
  const categories = [
    { key: '0', value: '-' },
    { key: '1', value: 'ลงซ้ำ' },
    { key: '2', value: 'เรื่องประจำ' },
    { key: '3', value: 'ตามเหตุการณ์' },
    { key: '4', value: 'เผยแพร่ความจริง' },
  ]

  const categoryJson = {
    0: '-',
    1: 'ลงซ้ำ',
    2: 'เรื่องประจำ',
    3: 'ตามเหตุการณ์',
    4: 'เผยแพร่ความจริง',
  }

  const getCategoryLabel = (key) => {
    const label = categories.find((category) => key === category.key)
    return label?.value
  }

  return {
    categories,
    categoryJson,
    getCategoryLabel,
  }
}
