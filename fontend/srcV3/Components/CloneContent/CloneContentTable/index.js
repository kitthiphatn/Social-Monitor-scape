import './index.css'
import { useEffect, useState } from 'react'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import FacebookPageTargetService from '@services/facebookPageTargetService'
import UseToken from '@utils/Token'
import UseContent from '@utils/Content'
import CloneContentEditModal from '@components/CloneContent/CloneContentEditModal'
import paginationFactory from 'react-bootstrap-table2-paginator'

const facebookPageTargetService = new FacebookPageTargetService()
let token
export default function CloneContentTable({
  content,
  setContent,
  contentOrg,
  listContent,
}) {
  const { getToken } = UseToken()
  const { maptypes, getTypeLabel, typeJson } = UseContent()
  const [count, setCount] = useState(0)
  const [showEditModal, setShowEditModal] = useState(false)
  const [dataChange, setAccountChange] = useState()
  const [pageNameFilter, setPageNameFilter] = useState()
  const [pages, setPages] = useState([])
  function handleUserEditmModalShow(user) {
    setAccountChange(user)
    setShowEditModal(true)
  }
  const getFacebookPage = async () => {
    const res = await facebookPageTargetService.getFacebookPage(token)
    setPages(res.filter((page) => page.active))
  }
  useEffect(() => {
    token = getToken()
    getFacebookPage()
  }, [])

  const filterFacebookPage = async (pageName) => {
    let contentTemp = []
    if (pageName === '-') {
      setPageNameFilter()
      setContent(contentOrg)
    } else {
      setPageNameFilter(pageName)
      contentTemp = contentOrg.filter((content) => content.pageName == pageName)
      setContent(contentTemp)
    }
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
      dataField: 'contentType',
      headerClasses: 'contentType',
      text: 'ประเภท',
      filter: selectFilter({
        options: {
          img: 'รูป',
          video: 'วีดีโอ',
          reel: 'Reels',
          album: 'อัลบั้ม',
        },
      }),
      formatter: (cell) => {
        switch (cell) {
          case 'img':
            return 'รูป'
          case 'video':
            return 'วีดีโอ'
          case 'album':
            return 'อัลบั้ม'
          case 'reel':
            return 'reel'
          default:
            return '-'
        }
      },
    },
    {
      dataField: 'finished',
      headerClasses: 'finished',
      text: 'สมบูรณ์',
      default: true,
      filter: selectFilter({
        options: { true: 'ใช่', false: 'ไม่ใช่' },
        defaultValue: 'true',
      }),
      formatter: (cell) => {
        if (cell) {
          return 'ใช่'
        } else {
          return 'ไม่ใช่'
        }
      },
    },
    {
      dataField: 'pageName',
      headerClasses: 'pageName',
      text: 'เพจ',
      filter: textFilter({
        defaultValue: pageNameFilter,
      }),
      formatter: (cell) => {
        return <div className='msg-table-content'>{cell}</div>
      },
    },
    {
      dataField: 'msg',
      headerClasses: 'msg',
      text: 'ข้อความ',
      filter: textFilter({}),
      formatter: (cell) => {
        return <div className='msg-table-content'>{cell}</div>
      },
    },
    {
      dataField: 'type',
      headerClasses: 'type',
      text: 'ชนิด',
      filter: selectFilter({ options: typeJson }),
      formatter: (cell) => {
        return getTypeLabel(cell)
      },
    },
    {
      dataField: 'like',
      headerClasses: 'like',
      text: 'Like',
      sort: true,
      formatter: (cell) => {
        return new Intl.NumberFormat().format(cell)
      },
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
  const options = {
    paginationSize: 5,
    pageStartIndex: 1,
    firstPageText: 'First',
    prePageText: 'Back',
    nextPageText: 'Next',
    lastPageText: 'Last',
    nextPageTitle: 'First page',
    prePageTitle: 'Pre page',
    firstPageTitle: 'Next page',
    lastPageTitle: 'Last page',
    showTotal: true,
    hideSizePerPage: true,
    disablePageTitle: true,
  }
  return (
    <>
      <CloneContentEditModal
        token={token}
        dataChange={dataChange}
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        listContent={listContent}
      />
      จำนวน: {new Intl.NumberFormat().format(count)} คอนเทนต์
      <select
        class='form-select'
        onChange={(e) => filterFacebookPage(e.target.value)}>
        <option value='-' selected>
          -
        </option>
        {pages.map((page) => (
          <option value={page.name}>{page.name}</option>
        ))}
      </select>
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={content}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
        pagination={paginationFactory({
          ...options,
          sizePerPageList: [
            {
              text: '30',
              value: 30,
            },
            {
              text: '50',
              value: 50,
            },
            {
              text: 'All',
              value: content.length,
            },
          ],
        })}
      />
    </>
  )
}
