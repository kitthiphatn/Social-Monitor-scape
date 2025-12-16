import './index.css'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus, faTable } from '@fortawesome/free-solid-svg-icons'
import { CSVLink } from 'react-csv'
import filterFactory from 'react-bootstrap-table2-filter'
import UseToken from '@utils/Token'
import FacebookGroupService from '@services/facebookGroupService'
import FacebookGroupTable from '@components/FacebookGroup/FacebookGroupTable'
import FacebookGroupCreateModal from '@components/FacebookGroup/FacebookGroupCreateModal'
import FacebookGroupDataListModal from '@components/FacebookGroup/FacebookGroupDataListModal'
import FacebookGroupJoinModal from '@components/FacebookGroup/FacebookGroupJoinModal'

const facebookGroupService = new FacebookGroupService()
let token
let dataExport = []

export default function FacebookGroupManage() {
  const { getToken } = UseToken()
  const requestheaders = [
    { label: 'ชื่อ', key: 'name' },
    { label: 'ประเภท', key: 'type' },
    { label: 'ยอดสมาชิก', key: 'member' },
    { label: 'รายละเอียด ', key: 'detail' },
    { label: 'link ', key: 'link' },
  ]

  const [groups, setGroups] = useState([])
  const [showAddGroupModal, setShowAddGroupModal] = useState(false)
  const [showDataListModal, setShowDataListModal] = useState(false)
  const [showJoinGroupModal, setShowJoinGroupModal] = useState(false)

  useEffect(() => {
    token = getToken()
    listGroup()
  }, [])

  const listGroup = async () => {
    const listGroup = await facebookGroupService.listGroup(token)
    dataExport = listGroup
    setGroups(listGroup)
  }
  const handleOnExport = () => {
    document.getElementById('requesExportFile').click()
  }
  const afterFilter = (newResult) => {
    dataExport = newResult
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook
        </Breadcrumb.Item>
      </Breadcrumb>
      <FacebookGroupCreateModal
        token={token}
        showAddGroupModal={showAddGroupModal}
        setShowAddGroupModal={setShowAddGroupModal}
        listGroup={listGroup}
      />
      <FacebookGroupDataListModal
        token={token}
        showDataListModal={showDataListModal}
        setShowDataListModal={setShowDataListModal}
      />
      <FacebookGroupJoinModal
        token={token}
        showJoinGroupModal={showJoinGroupModal}
        setShowJoinGroupModal={setShowJoinGroupModal}
        listGroup={listGroup}
      />

      <div className='management-container'>
        <div className='add-user-container'>
          <a
            className='btn btn-outline-success btn-sm data-list-btn'
            onClick={() => setShowDataListModal(true)}>
            <FontAwesomeIcon icon={faTable} /> Data List
          </a>
          <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddGroupModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มกลุ่ม
          </a>
          <a
            className='btn btn-outline-success btn-sm join-btn'
            onClick={() => setShowJoinGroupModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> Auto Join
          </a>
          <a
            className='btn btn-outline-success btn-export btn-sm'
            onClick={() => handleOnExport()}>
            Export
          </a>
          <CSVLink
            id='requesExportFile'
            data={dataExport}
            headers={requestheaders}
            filename={'สรุปกลุ่ม'}
          />
        </div>
      </div>
      <FacebookGroupTable
        filter={filterFactory({ afterFilter })}
        token={token}
        groups={groups}
        listGroup={listGroup}
      />
    </>
  )
}
