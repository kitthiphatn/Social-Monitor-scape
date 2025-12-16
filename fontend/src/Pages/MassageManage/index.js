import './index.css'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import filterFactory from 'react-bootstrap-table2-filter'
import UseToken from '@utils/Token'
import MassageListService from '@services/massageListService'
import MassageTable from '@components/MassageManagement/MassageTable'
import MassageCreateModal from '@components/MassageManagement/MassageCreateModal'

const massageListService = new MassageListService()
let token

export default function MassageManage() {
  const { getToken } = UseToken()

  const [massageList, setMassageList] = useState([])
  const [showAddMassageListModal, setShowAddMassageListModal] = useState(false)

  useEffect(() => {
    token = getToken()
    listMassage()
  }, [])

  const listMassage = async () => {
    const listMassage = await massageListService.listMassage(token)
    setMassageList(listMassage)
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Massage
        </Breadcrumb.Item>
      </Breadcrumb>
      <MassageCreateModal
        token={token}
        showAddMassageListModal={showAddMassageListModal}
        setShowAddMassageListModal={setShowAddMassageListModal}
        listMassage={listMassage}
      />

      <div className='management-container'>
        <div className='add-user-container'>
          <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddMassageListModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่ม
          </a>
        </div>
      </div>
      <MassageTable
        token={token}
        massageList={massageList}
        listMassage={listMassage}
      />
    </>
  )
}
