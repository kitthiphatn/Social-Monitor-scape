import './index.css'
import { useState } from 'react'
import UseTier from '@utils/Tier'
import UseContent from '@utils/Content'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
  numberFilter,
} from 'react-bootstrap-table2-filter'
import FacebookGroupEditModal from '@components/FacebookGroup/FacebookGroupEditModal'

export default function FacebookGroupTable({ token, groups, listGroup }) {
  const { getTierLabel, tierJson } = UseTier()
  const { getTypeLabel, typeJson } = UseContent()

  const [count, setCount] = useState()
  const [showEditGroupModal, setShowEditGroupModal] = useState(false)
  const [groupChange, setGroupChange] = useState()
  function handleEditGroupModal(group) {
    setGroupChange(group)
    setShowEditGroupModal(true)
  }

  const afterFilter = (newResult, newFilters) => {
    setCount(newResult.length)
  }
  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : ''
    return classes
  }
  const rowEvents = {
    onClick: (e, row, rowIndex) => {
      handleEditGroupModal({ ...row })
    },
  }
  const columns = [
    {
      dataField: 'index',
      headerClasses: 'index',
      text: '#',
      sort: true,
      formatter: (cell, row, rowIndex) => {
        return rowIndex + 1
      },
    },
    {
      dataField: 'active',
      headerClasses: 'row-active',
      text: 'สถานะ',
      filter: selectFilter({
        options: { true: 'เปิด', false: 'ปิด' },
        defaultValue: true,
      }),
      formatter: (cell) => {
        return cell === true ? 'เปิด' : 'ปิด'
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'ชื่อกลุ่ม',
      filter: textFilter({}),
    },
    {
      dataField: 'member',
      headerClasses: 'member',
      text: 'สมาชิก',
      filter: numberFilter({}),
      formatter: (cell) => {
        return new Intl.NumberFormat().format(cell)
      },
      sort: true,
    },
    {
      dataField: 'tier',
      headerClasses: 'tier',
      text: 'คุณภาพ',
      filter: selectFilter({ options: tierJson }),
      formatter: (cell) => {
        return getTierLabel(cell)
      },
    },
    {
      dataField: 'type',
      headerClasses: 'type',
      text: 'ประเภท',
      filter: selectFilter({ options: typeJson }),
      formatter: (cell) => {
        return getTypeLabel(cell)
      },
    },
  ]
  return (
    <>
      <FacebookGroupEditModal
        token={token}
        group={groupChange}
        showEditGroupModal={showEditGroupModal}
        setShowEditGroupModal={setShowEditGroupModal}
        listGroup={listGroup}
      />
      จำนวน: {count} บัญชี
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={groups}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
