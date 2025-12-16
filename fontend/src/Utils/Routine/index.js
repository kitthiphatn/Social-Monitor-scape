export default function UseRoutine() {
  const routineType = [
    { key: 'like', value: 'ไลค์' },
    { key: 'share', value: 'แชร์' },
    { key: 'comment', value: 'คอมเม้นท์' },
    { key: 'requestFriend', value: 'เพิ่มเพื่อน' },
    { key: 'post', value: 'โพสต์' },
  ]
  const routineTypeJson = {
    like: 'ไลค์',
    share: 'แชร์',
    comment: 'ความคิดเห็น',
    requestFriend: 'เพิ่มเพื่อน',
    post: 'โพสต์',
  }
  const mapRoutineType = routineType.reduce((acc, { key, value }) => {
    acc[key] = value
    return acc
  }, {})
  const getRoutineTypeLabel = (key) => {
    const label = routineType.find((type) => key === type.key)
    return label?.value
  }

  return {
    routineType,
    getRoutineTypeLabel,
    routineTypeJson,
    mapRoutineType,
  }
}
