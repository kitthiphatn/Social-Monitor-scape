import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import UseToken from '@utils/Token'
import FacebookService from '@services/facebookService'
import FacebookActionTable from '@components/Facebook/FacebookActionTable'

const facebookService = new FacebookService()
let token

export default function FacebookActions() {
  const { getToken } = UseToken()

  const [actions, setActions] = useState([])

  useEffect(() => {
    token = getToken()
    getAction()
  }, [])

  const getAction = async () => {
    const res = await facebookService.getActions(token)
    setActions(res)
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item href='/facebook'>Account Management</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook Actions
        </Breadcrumb.Item>
      </Breadcrumb>

      <Tabs className='user-manage-react-tabs'>
        <TabList>
          <Tab key='action'>
            <span>Actions</span>
          </Tab>
        </TabList>
        <TabPanel key='action'>
          <FacebookActionTable token={token} actions={actions} />
        </TabPanel>
      </Tabs>
    </>
  )
}
