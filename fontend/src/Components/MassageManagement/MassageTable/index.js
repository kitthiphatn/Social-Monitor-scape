import './index.css'
import { useState } from 'react'
import UseContent from '@utils/Content'
import MassageType from '@utils/MassageType'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import MassageEditModal from '@components/MassageManagement/MassageEditModal'

export default function MassageTable({ token, massageList, listMassage }) {
  const { getTypeLabel, typeJson } = UseContent()
  const { getMassageTypeLabel, massageTypeJson } = MassageType()

  const [count, setCount] = useState()
  const [showEditMassageModal, setShowEditMassageModal] = useState(false)
  const [massageChange, setMassageChange] = useState()
  function handleEditMassageListModal(massage) {
    setMassageChange(massage)
    setShowEditMassageModal(true)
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
      handleEditMassageListModal({ ...row })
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
      dataField: 'massageType',
      headerClasses: 'massageType',
      text: 'ชนิด',
      filter: selectFilter({ options: massageTypeJson }),
      formatter: (cell) => {
        return getMassageTypeLabel(cell)
      },
    },
    {
      dataField: 'name',
      headerClasses: 'name',
      text: 'หัวข้อ',
      filter: textFilter({}),
    },
    {
      dataField: 'data',
      headerClasses: 'data-table-content',
      text: 'ข้อความ',
      filter: textFilter({}),
      formatter: (cell) => {
        return <div className='data-table-content'>{cell}</div>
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
      <MassageEditModal
        token={token}
        massage={massageChange}
        showEditMassageModal={showEditMassageModal}
        setShowEditMassageModal={setShowEditMassageModal}
        listMassage={listMassage}
      />
      จำนวน: {count || 0} ชุด
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={massageList}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
