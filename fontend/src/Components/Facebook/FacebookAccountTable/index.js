import './index.css'
import { useState } from 'react'
import UseGroup from '@utils/Group'
import UseGender from '@utils/Gender'
import UsePlatform from '@utils/Platform'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import FacebookAccountEditModal from '@components/Facebook/FacebookAccountEditModal'

export default function FacebookAccountTable({ token, accounts, getAccount }) {
  const { getGenderLabel, gendersJson } = UseGender()
  const { getGroupLabel, groupsJson } = UseGroup()
  const { getPlatformLabel, platformJson } = UsePlatform()

  const [count, setCount] = useState()
  const [showAccountEditModal, setShowAccountEditModal] = useState(false)
  const [accountChange, setAccountChange] = useState()
  function handleUserEditmModalShow(user) {
    setAccountChange(user)
    setShowAccountEditModal(true)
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
      handleUserEditmModalShow({ ...row })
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
      dataField: 'status',
      headerClasses: 'status',
      text: 'สถานะ',
      filter: selectFilter({
        options: { true: 'เปิด', false: 'ปิด' },
        defaultValue: 'true',
      }),
      formatter: (cell) => {
        return cell === 'true' ? 'เปิด' : 'ปิด'
      },
    },
    {
      dataField: 'platform',
      headerClasses: 'platform',
      text: 'Platform',
      filter: selectFilter({ options: platformJson }),
      formatter: (cell) => {
        return getPlatformLabel(cell)
      },
    },
    {
      dataField: 'fullName',
      headerClasses: 'full-name',
      text: 'ชื่อบัญชี',
      filter: textFilter({}),
    },
    {
      dataField: 'userName',
      headerClasses: 'user-name',
      text: 'ชื่อผู้ใช้งาน',
      filter: textFilter({}),
    },
    {
      dataField: 'password',
      headerClasses: 'password',
      text: 'รหัสผ่าน',
      filter: textFilter({}),
      formatter: (cell) => {
        const blindPassword = cell?.substring(0, 4) + '****' + cell?.slice(-2)
        return blindPassword
      },
    },
    // {
    //   dataField: 'facebookId',
    //   headerClasses: 'facebook-id',
    //   text: 'Link',
    //   filter: textFilter({}),
    //   formatter: (cell) => {
    //     const facebookId = `https://www.facebook.com/profile.php?id=${cell}`
    //     return facebookId
    //   },
    // },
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
      dataField: 'gender',
      headerClasses: 'gender',
      text: 'เพศ',
      filter: selectFilter({ options: gendersJson }),
      formatter: (cell) => {
        return getGenderLabel(cell)
      },
    },
    // {
    //   dataField: 'age',
    //   headerClasses: 'age',
    //   text: 'อายุ',
    //   filter: textFilter({}),
    // },
  ]
  return (
    <>
      <FacebookAccountEditModal
        token={token}
        account={accountChange}
        showAccountEditModal={showAccountEditModal}
        setShowAccountEditModal={setShowAccountEditModal}
        getAccount={getAccount}
      />
      จำนวน: {count} บัญชี
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={accounts}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
