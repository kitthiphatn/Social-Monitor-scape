import './index.css'
import { useState } from 'react'
import Table from 'react-bootstrap/Table'
import UseGroup from '@utils/Group'

export default function FacebookActionTable({ token, actions }) {
  const { getGroupLabel } = UseGroup()

  const onActionClick = (id) => {
    window.location = `/facebook/action/${id}`
  }
  const getType = (type) => {
    if (type === 'reaction') {
      return 'ไลค์'
    } else if (type === 'share') {
      return 'แชร์'
    } else if (type === 'page_like') {
      return 'ไลค์เพจ'
    } else {
      return 'โพสต์'
    }
  }

  return (
    <>
      <Table striped hover className='facebook-action-table'>
        <thead className='bgvi'>
          <tr>
            <th className='th-index'>#</th>
            <th className='th-type'>ประเภท</th>
            <th className='th-group'>เป้าหมาย</th>
            <th className='th-sum'>จำนวน(บัญชี)</th>
            <th className='th-msg'>ข้อความ</th>
            <th className='th-link'>Link</th>
          </tr>
        </thead>
        <tbody>
          {actions.map((action, index) => (
            <tr
              key={index}
              onClick={() => {
                onActionClick(action._id)
              }}>
              <td className='index'> {index + 1} </td>
              <td className='type'>{getType(action?.type)}</td>
              <td className='group'>{getGroupLabel(action?.group)}</td>
              <td className='sum'>
                <span className='sum-text'>{action?.accounts?.length}</span>
              </td>
              <td className='msg'>{action?.msg}</td>
              <td className='link'>{action?.link}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  )
}
