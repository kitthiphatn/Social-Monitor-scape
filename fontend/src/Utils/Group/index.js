export default function UseGroup() {
  const groups = [
    { key: 'A', value: 'ทั้งหมด' },
    { key: 'W', value: 'สายขาว' },
    { key: 'B', value: 'สายดำ' },
    { key: 'G', value: 'สายเทา' },
    { key: 'N', value: 'บัญชีใหม่' },
    { key: 'WA', value: 'วอร์มบัญชี' },
    { key: 'SC', value: 'Scraper' },
    { key: 'PD', value: 'ตรวจสอบ' },
    { key: 'BC', value: 'สายดำC' },
  ]

  const groupsJson = {
    A: 'ทั้งหมด',
    W: 'สายขาว',
    B: 'สายดำ',
    G: 'สายเทา',
    N: 'บัญชีใหม่',
    WA: 'วอร์มบัญชี',
    SC: 'Scraper',
    PD: 'ตรวจสอบ',
    BC: 'สายดำC',
  }

  const getGroupLabel = (key) => {
    const label = groups.find((group) => key === group.key)
    return label?.value
  }

  return {
    groups,
    groupsJson,
    getGroupLabel,
  }
}
