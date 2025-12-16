export default function UseGender() {
  const genders = [
    { key: 'M', value: 'ชาย' },
    { key: 'W', value: 'หญิง' },
    { key: 'L', value: 'L' },
    { key: 'G', value: 'G' },
    { key: 'B', value: 'B' },
    { key: 'T', value: 'T' },
    { key: 'Q', value: 'Q' },
  ]
  const gendersJson = {
    M: 'ชาย',
    W: 'หญิง',
    L: 'L',
    G: 'G',
    B: 'B',
    T: 'T',
    Q: 'Q',
  }

  const getGenderLabel = (key) => {
    const label = genders.find((gender) => key === gender.key)
    return label?.value
  }

  return {
    genders,
    gendersJson,
    getGenderLabel,
  }
}
