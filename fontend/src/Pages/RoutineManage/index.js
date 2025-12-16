import './index.css'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import UseToken from '@utils/Token'
import RoutineService from '@services/routineService'
import RoutineTable from '@components/RoutineManagement/RoutineTable'
import RoutineCreateModal from '@components/RoutineManagement/RoutineCreateModal'

const routineService = new RoutineService()
let token

export default function RoutineManage() {
  const { getToken } = UseToken()

  const [routine, setRoutine] = useState([])
  const [showAddRoutineModal, setShowAddRoutinModal] = useState(false)

  useEffect(() => {
    token = getToken()
    listRoutine()
  }, [])

  const listRoutine = async () => {
    const listRoutine = await routineService.listRoutine(token)
    setRoutine(listRoutine)
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Routine
        </Breadcrumb.Item>
      </Breadcrumb>
      <RoutineCreateModal
        token={token}
        showAddRoutineModal={showAddRoutineModal}
        setShowAddRoutinModal={setShowAddRoutinModal}
        listRoutine={listRoutine}
      />

      <div className='management-container'>
        <div className='add-user-container'>
          <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddRoutinModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่ม
          </a>
        </div>
      </div>
      <RoutineTable token={token} routine={routine} listRoutine={listRoutine} />
    </>
  )
}
