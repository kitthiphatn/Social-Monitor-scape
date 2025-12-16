import './index.css'
import { useState } from 'react'
import UseContent from '@utils/Content'
import UseGroup from '@utils/Group'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import RoutineEditModal from '@components/RoutineManagement/RoutineEditModal'

export default function RoutineTable({ token, routine, listRoutine }) {
  const { getTypeLabel, typeJson } = UseContent()
  const { getGroupLabel, groupsJson } = UseGroup()

  const [count, setCount] = useState()
  const [showEditRoutineModal, setShowEditRoutineModal] = useState(false)
  const [routineChange, setRoutineChange] = useState()
  function handleEditRoutineListModal(massage) {
    setRoutineChange(massage)
    setShowEditRoutineModal(true)
  }

  const afterFilter = (newResult) => {
    setCount(newResult.length)
  }
  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : ''
    return classes
  }
  const rowEvents = {
    onClick: (e, row) => {
      handleEditRoutineListModal({ ...row })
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
      dataField: 'group',
      headerClasses: 'group',
      text: 'Group',
      filter: selectFilter({ options: groupsJson }),
      formatter: (cell) => {
        return getGroupLabel(cell)
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'หัวข้อ',
      filter: textFilter({}),
    },
    {
      dataField: 'action',
      headerClasses: 'data-table-action',
      text: 'งาน',
      formatter: (cell, row) => {
        console.log('row :>> ', row)
        let msg = ''
        if (row.isLikeActive) msg += 'ไลค์\n'
        if (row.isRequestFriendActive) msg += 'เพิ่มเพื่อน\n'
        if (row.isShareActive) msg += 'แชร์\n'
        if (row.isCommentActive) msg += 'ความคิดเห็น\n'
        return <div className='data-table-content'>{msg}</div>
      },
    },
  ]
  return (
    <>
      <RoutineEditModal
        token={token}
        routine={routineChange}
        showEditRoutineModal={showEditRoutineModal}
        setShowEditRoutineModal={setShowEditRoutineModal}
        listRoutine={listRoutine}
      />
      จำนวน: {count || 0} ชุด
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={routine}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
