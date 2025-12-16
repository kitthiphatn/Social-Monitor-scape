export default function UseFacebookAction() {
  const actions = [
    {
      key: '0',
      value: 'สุ่ม',
    },
    {
      key: '1',
      value: 'ถูกใจ',
    },
    {
      key: '2',
      value: 'รักเลย',
    },
    {
      key: '3',
      value: 'ห่วงใย',
    },
    {
      key: '4',
      value: 'ฮ่าๆ',
    },
    {
      key: '5',
      value: 'ว้าว',
    },
    {
      key: '6',
      value: 'เศร้า',
    },
    {
      key: '7',
      value: 'โกรธ',
    },
  ]

  const getFacebookActionLabel = (key) => {
    const label = actions.find((group) => key === group.key)
    return label?.value
  }

  return {
    actions,
    getFacebookActionLabel,
  }
}
