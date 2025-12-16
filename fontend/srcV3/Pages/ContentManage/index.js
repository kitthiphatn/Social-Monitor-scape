import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import UseToken from '@utils/Token'
import ContentService from '@services/contentService'
import ContentTable from '@components/Content/ContentTable'
import CreateContent from '@components/Content/CreateContent'

const contentService = new ContentService()
let token

export default function ContentManage() {
  const { getToken } = UseToken()

  const [content, setContent] = useState([])
  const [contentOrg, setContentOrg] = useState([])

  useEffect(() => {
    token = getToken()
    listContent()
  }, [])

  const listContent = async () => {
    const res = await contentService.listContent(token)
    setContent(res)
    setContentOrg(res)
  }

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Facebook
        </Breadcrumb.Item>
      </Breadcrumb>

      <Tabs className='user-manage-react-tabs'>
        <TabList>
          <Tab key='content'>
            <span>คอนเท้นต์</span>
          </Tab>
        </TabList>
        <TabPanel key='content'>
          <CreateContent
            token={token}
            content={content}
            listContent={listContent}
          />
        </TabPanel>
      </Tabs>
      <hr />
      <div className='management-container'>
        <div className='add-user-container'>
          {/* <a
            className='btn btn-outline-success btn-sm add-user-btn'
            onClick={() => setShowAddAccountModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มบัญชี
          </a> */}
        </div>
      </div>
      <ContentTable token={token} content={content} contentOrg={contentOrg} setContent={setContent} listContent={listContent} />
    </>
  )
}
