import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import UseToken from '@utils/Token'
import FacebookService from '@services/facebookService'
import UserFacebookAccountTableTable from '@components/Facebook/FacebookAccountTable'
import FacebookAccountCreateModal from '@components/Facebook/FacebookAccountCreateModal'
import FacebookLike from '@components/Facebook/FacebookLike'
import FacebookScrollLike from '@components/Facebook/FacebookScrollLike'
import FacebookComment from '@components/Facebook/FacebookComment'
import FacebookLikePage from '@components/Facebook/FacebookLikePage'
import FacebookShare from '@components/Facebook/FacebookShare'
import FacebookPost from '@components/Facebook/FacebookPost'
import FacebookActionTable from '@components/Facebook/FacebookActionTable'

const facebookService = new FacebookService()
let token

export default function FacebookManage() {
  const { getToken } = UseToken()

  const [accounts, setAccounts] = useState([])
  const [actions, setActions] = useState([])
  const [showAddAccountModal, setShowAddAccountModal] = useState(false)

  useEffect(() => {
    token = getToken()
    getAccount()
    getAction()
  }, [])

  const getAccount = async () => {
    const res = await facebookService.getAccounts(token)
    setAccounts(res)
  }
  const getAction = async () => {
    const res = await facebookService.getActions(token, 10)
    setActions(res)
  }

  const clearInvalidAccount = async () => {
    const res = await facebookService.clearInvalidAccount(token)
    if (res.length > 0) {
      getAccount()
    }
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook
        </Breadcrumb.Item>
      </Breadcrumb>
      <FacebookAccountCreateModal
        token={token}
        showAddAccountModal={showAddAccountModal}
        setShowAddAccountModal={setShowAddAccountModal}
        getAccount={getAccount}
      />

      <Tabs className='user-manage-react-tabs'>
        <TabList>
          <Tab key='like'>
            <span>ไลค์</span>
          </Tab>
          <Tab key='comment'>
            <span>คอมเม้นท์</span>
          </Tab>
          <Tab key='scroll-like'>
            <span>Scroll Like</span>
          </Tab>
          <Tab key='share'>
            <span>แชร์</span>
          </Tab>
          <Tab key='like-page'>
            <span>ไลค์เพจ</span>
          </Tab>
          <Tab key='post'>
            <span>โพสต์</span>
          </Tab>
          <Tab key='action'>
            <span>Actions</span>
          </Tab>
        </TabList>
        <TabPanel key='like'>
          <FacebookLike token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='comment'>
          <FacebookComment token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='scroll-like'>
          <FacebookScrollLike token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='share'>
          <FacebookShare token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='like-page'>
          <FacebookLikePage token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='post'>
          <FacebookPost token={token} getAction={getAction} />
        </TabPanel>
        <TabPanel key='action'>
          <FacebookActionTable token={token} actions={actions} />
          <div className='action-link-container'>
            <a href='/facebook/actions' target='_blank'>
              เพิ่มเติม
            </a>
          </div>
        </TabPanel>
      </Tabs>
      <hr />
      <div className='management-container'>
        <div className='add-user-container'>
          <a
            className='btn btn-outline-danger btn-sm clear-invalid-btn'
            onClick={() => clearInvalidAccount()}>
            <FontAwesomeIcon icon={faPlus} /> เคลียร์ Invalid
          </a>
        </div>{' '}
        <div className='add-user-container'>
          <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddAccountModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มบัญชี
          </a>
        </div>
      </div>
      <UserFacebookAccountTableTable
        token={token}
        accounts={accounts}
        getAccount={getAccount}
      />
    </>
  )
}
