export default function UseDimension() {
  const dimensions = [
    { key: '0', value: '-' },
    { key: '1', value: 'ข้อมูลข่าวสาร' },
    { key: '2', value: 'ผู้นำทางความคิด' },
    { key: '3', value: 'กายภาพ' },
  ]

  const dimensionsJson = {
    0: '-',
    1: 'ข้อมูลข่าวสาร',
    2: 'ผู้นำทางความคิด',
    3: 'กายภาพ',
  }

  const getDimensionsLabel = (key) => {
    const label = dimensions.find((dimension) => key === dimension.key)
    return label?.value
  }

  return {
    dimensions,
    dimensionsJson,
    getDimensionsLabel,
  }
}
