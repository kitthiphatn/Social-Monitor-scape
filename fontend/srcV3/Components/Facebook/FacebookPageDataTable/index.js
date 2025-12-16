import './index.css'
import { useState, useEffect } from 'react'
import UseDimension from '@utils/Dimension'
import FacebookPostCategory from '@utils/FacebookPostCategory'
import BootstrapTable from 'react-bootstrap-table-next'
import filterFactory, {
  textFilter,
  selectFilter,
} from 'react-bootstrap-table2-filter'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import FacebookDataEditModal from '@components/Facebook/FacebookDataEditModal'
import FacebookDataCreateModal from '@components/Facebook/FacebookDataCreateModal'
import FacebookSummaryModal from '@components/Facebook/FacebookSummaryModal'
import FacebookDataJsonCreateModal from '@components/Facebook/FacebookDataJsonCreateModal'
import UseToken from '@utils/Token'
import FacebookPageService from '@services/facebookPageService'

let token
const facebookPageService = new FacebookPageService()
export default function FacebookPageDataTable({ page }) {
  const { getToken } = UseToken()
  const [pageDatas, setPageDatas] = useState([])
  const { getDimensionsLabel, dimensionsJson } = UseDimension()
  const { getCategoryLabel, categoryJson } = FacebookPostCategory()

  const [count, setCount] = useState()
  const [showDataEditModal, setShowDataEditModal] = useState(false)
  const [showSumModal, setShowSumModal] = useState(false)
  const [showAddFacebookDataModal, setShowAddFacebookDataModal] =
    useState(false)
  const [showAddJsonFacebookDataModal, setShowAddJsonFacebookDataModal] =
    useState(false)
  const [dataChange, setDataChange] = useState()
  function handleUserEditmModalShow(data) {
    setDataChange(data)
    setShowDataEditModal(true)
  }

  useEffect(() => {
    token = getToken()
    getFacebookPageData()
  }, [])

  const getFacebookPageData = async () => {
    const res = await facebookPageService.getFacebookPageData(token, page._id)
    setPageDatas(res)
  }

  const afterFilter = (newResult, newFilters) => {
    setCount(newResult.length)
  }
  const rowClasses = (row) => {
    let classes = row.isInvalid ? 'invalid-account' : 'tr-row'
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
      dataField: 'title',
      headerClasses: 'title',
      text: 'เรื่อง',
      filter: textFilter({}),
    },
    {
      dataField: 'detail',
      classes: 'td-detail',
      headerClasses: 'detail',
      text: 'เนื้อหา',
      filter: textFilter({}),
    },
    {
      dataField: 'category',
      classes: 'td-category',
      headerClasses: 'category',
      text: 'ประเภท',
      filter: selectFilter({ options: categoryJson }),
      formatter: (cell) => {
        return getCategoryLabel(cell)
      },
    },
    {
      dataField: 'dimension',
      headerClasses: 'dimension',
      text: 'มิติ',
      filter: selectFilter({ options: dimensionsJson }),
      formatter: (cell) => {
        return getDimensionsLabel(cell)
      },
    },
    {
      dataField: 'hashtag',
      headerClasses: 'hashtag',
      text: 'แฮชแท็ก',
      filter: textFilter({}),
    },
    {
      dataField: 'date',
      headerClasses: 'td-date',
      text: 'วันที่',
      sort: true,
      formatter: (cell) => {
        const d = new Date(cell)
        return cell
          ? d.toLocaleDateString('th-TH', {
              day: 'numeric',
              month: 'short',
            })
          : '-'
      },
    },
  ]
  return (
    <>
      <FacebookDataEditModal
        token={token}
        dataChange={dataChange}
        showDataEditModal={showDataEditModal}
        setShowDataEditModal={setShowDataEditModal}
        getFacebookPageData={getFacebookPageData}
      />
      <FacebookSummaryModal
        token={token}
        showSumModal={showSumModal}
        setShowSumModal={setShowSumModal}
        shortName={page.shortName}
      />
      <FacebookDataCreateModal
        token={token}
        showAddFacebookDataModal={showAddFacebookDataModal}
        setShowAddFacebookDataModal={setShowAddFacebookDataModal}
        shortName={page.shortName}
        getFacebookPageData={getFacebookPageData}
      />
      <FacebookDataJsonCreateModal
        token={token}
        showAddJsonFacebookDataModal={showAddJsonFacebookDataModal}
        setShowAddJsonFacebookDataModal={setShowAddJsonFacebookDataModal}
        shortName={page.shortName}
        getFacebookPageData={getFacebookPageData}
      />
      <div className='fb-data-manage'>
        จำนวน: {count}
        <div>
          <a
            className='btn btn-outline-success btn-sm add-fb-btn'
            style={{ marginRight: '3px' }}
            onClick={() => setShowSumModal(true)}>
            สรุปรายงาน
          </a>
          <a
            className='btn btn-outline-success btn-sm add-fb-btn'
            style={{ marginRight: '3px' }}
            onClick={() => setShowAddFacebookDataModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มข้อมูล
          </a>
          <a
            className='btn btn-outline-success btn-sm add-fb-btn'
            onClick={() => setShowAddJsonFacebookDataModal(true)}>
            <FontAwesomeIcon icon={faPlus} /> เพิ่มข้อมูลJson
          </a>
        </div>
      </div>
      <BootstrapTable
        rowEvents={rowEvents}
        rowClasses={rowClasses}
        striped
        hover
        bordered={false}
        keyField='id'
        data={pageDatas}
        columns={columns}
        filter={filterFactory({ afterFilter })}
        noDataIndication='-----ไม่พบข้อมูล-----'
        bootstrap4
        classes='facebook-accoun-table table-dark'
      />
    </>
  )
}
