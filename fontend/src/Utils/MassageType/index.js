export default function UseMassageType() {
  const massageType = [
    { key: 'comment', value: 'ความคิดเห็น' },
    { key: 'post', value: 'โพสต์' },
  ]
  const massageTypeJson = {
    comment: 'ความคิดเห็น',
    post: 'โพสต์',
  }
  const mapMassageType = massageType.reduce((acc, { key, value }) => {
    acc[key] = value
    return acc
  }, {})
  const getMassageTypeLabel = (key) => {
    const label = massageType.find((type) => key === type.key)
    return label?.value
  }

  return {
    massageType,
    getMassageTypeLabel,
    massageTypeJson,
    mapMassageType,
  }
}
