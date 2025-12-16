import './index.css'
import { useState, useEffect } from 'react'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs'
import { faPlus, faRefresh } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import Breadcrumb from 'react-bootstrap/Breadcrumb'
import BootstrapTable from 'react-bootstrap-table-next'
import UseToken from '@utils/Token'
import CloneContentService from '@services/cloneContentService'
import FacebookPageTargetService from '@services/facebookPageTargetService'
import FacebookService from '@services/facebookService'
import CloneContentTable from '@components/CloneContent/CloneContentTable'
import UseContent from '@utils/Content'
import CreateContent from '@components/Content/CreateContent'
import FacebookPageTargetEditModal from '@components/Facebook/FacebookPageTargetEditModal'
import FacebookPageTargetCreateModal from '@components/Facebook/FacebookPageTargetCreateModal'

const facebookService = new FacebookService()
const cloneContentService = new CloneContentService()
const facebookPageTargetService = new FacebookPageTargetService()
let token

export default function CloneContentManage() {
  const { getToken } = UseToken()
  const { getTypeLabel, typeJson } = UseContent()

  const [content, setContent] = useState([])
  const [contentOrg, setContentOrg] = useState([])
  const [pageTargets, setPageTargets] = useState([])
  const [pageChange, setPageChange] = useState()
  const [count, setCount] = useState()
  const [accounts, setAccounts] = useState([])
  const [pageTargetActive, setPageTargetActive] = useState(true)
  const [showAddPageTargetModal, setShowAddPageTargetModal] = useState(false)
  const [showEditPageModal, setShowEditPageModal] = useState(false)

  useEffect(() => {
    token = getToken()
    listContent()
    getAccount()
    getFacebookPageTarget()
  }, [])

  const relodeData = async () => {
    listContent()
    getAccount()
    getFacebookPageTarget()
  }

  const listContent = async () => {
    const res = await cloneContentService.listContent(token)
    setContent(res)
    setContentOrg(res)
  }
  function handlePageTargetTabClick() {
    setPageTargetActive(true)
  }
  function handleOnCreateContentTabClick() {
    setPageTargetActive(false)
  }
  const getAccount = async () => {
    const res = await facebookService.getAccounts(token)
    setAccounts(res)
  }

  const getFacebookPageTarget = async () => {
    const res = await facebookPageTargetService.getFacebookPage(token)
    setPageTargets(res)
    setCount(res.length)
  }
  function handlePageEditmModalShow(data) {
    setPageChange(data)
    setShowEditPageModal(true)
  }
  const rowEvents = {
    onClick: (e, row, rowIndex) => {
      handlePageEditmModalShow({ ...row })
    },
  }

  const afterFilter = (newResult) => {
    setCount(newResult.length)
  }
  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : ''
    return classes
  }

  const columnPageTargets = [
    {
      dataField: 'index',
      headerClasses: 'th-index',
      text: '#',
      sort: true,
      formatter: (cell, row, rowIndex) => {
        return rowIndex + 1
      },
    },
    {
      dataField: 'active',
      headerClasses: 'th-status',
      text: 'สถานะ',
      filter: selectFilter({
        options: { true: 'เปิด', false: 'ปิด' },
        defaultValue: 'true',
      }),
      formatter: (cell) => {
        return cell ? 'เปิด' : 'ปิด'
      },
    },
    {
      dataField: 'name',
      headerClasses: 'th-name',
      text: 'ชื่อเพจ',
      filter: textFilter({}),
    },
    {
      dataField: 'type',
      headerClasses: 'th-type',
      text: 'ประเภท',
      filter: selectFilter({ options: typeJson }),
      formatter: (cell) => {
        return getTypeLabel(cell)
      },
    },
    {
      dataField: 'countContent',
      headerClasses: 'countContent',
      text: 'คอนเทนต์',
      sort: true,
    },
    {
      dataField: 'platform',
      headerClasses: 'th-platform',
      text: 'แพลตฟอร์ม',
      filter: selectFilter({
        // defaultValue: 'Facebook',
        options: {
          Facebook: 'Facebook',
          TikTok: 'TikTok',
          X: 'X',
          Youtube: 'Youtube',
          IG: 'IG',
          Pinterest: 'Pinterest',
        },
      }),
    },
  ]

  return (
    <>
      <Breadcrumb>
        <Breadcrumb.Item href='/dashboard'>Home</Breadcrumb.Item>
        <Breadcrumb.Item active href='#'>
          Clone Content
        </Breadcrumb.Item>
      </Breadcrumb>

      <FacebookPageTargetCreateModal
        token={token}
        showAddPageModal={showAddPageTargetModal}
        setShowAddPageModal={setShowAddPageTargetModal}
        getFacebookPage={getFacebookPageTarget}
        accounts={accounts}
      />
      <FacebookPageTargetEditModal
        token={token}
        showEditPageModal={showEditPageModal}
        setShowEditPageModal={setShowEditPageModal}
        getFacebookPage={getFacebookPageTarget}
        getContent={listContent}
        accounts={accounts}
        pageChange={pageChange}
      />

      <Tabs className='user-manage-react-tabs'>
        <TabList>
          <Tab key='page-target' onClick={() => handlePageTargetTabClick()}>
            <span>เพจเป้าหมาย</span>
          </Tab>
          {/* <Tab key='content' onClick={() => handleOnCreateContentTabClick()}>
            <span>คอนเท้นต์</span>
          </Tab> */}
        </TabList>
        <TabPanel key='page-target'>
          {pageTargetActive && (
            <div className='page-container'>
              <div className='page'>จำนวน: {count} เพจ</div>
              <a
                className='btn btn-outline-success btn-sm'
                onClick={() => relodeData()}>
                <FontAwesomeIcon icon={faRefresh} /> Refresh
              </a>
              <a
                className='btn btn-outline-success btn-sm'
                onClick={() => setShowAddPageTargetModal(true)}>
                <FontAwesomeIcon icon={faPlus} /> เพิ่มเพจเป้าหมาย
              </a>
            </div>
          )}
          <div className='facebook-page-target-table'>
            <BootstrapTable
              rowEvents={rowEvents}
              rowClasses={rowClasses}
              striped
              hover
              bordered={false}
              keyField='id'
              data={pageTargets}
              columns={columnPageTargets}
              filter={filterFactory({ afterFilter })}
              noDataIndication='-----ไม่พบข้อมูล-----'
              bootstrap4
              classes='table-dark'
            />
          </div>
        </TabPanel>
        <TabPanel key='content'>
          <CreateContent
            token={token}
            content={content}
            listContent={listContent}
          />
        </TabPanel>
      </Tabs>
      <hr />
      <CloneContentTable
        token={token}
        content={content}
        contentOrg={contentOrg}
        setContent={setContent}
        listContent={listContent}
      />
    </>
  )
}
