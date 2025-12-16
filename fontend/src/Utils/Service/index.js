export default function Service() {
  const prepareData = async (data) => {
    const dataJson = await data.json()
    if (data.status == 200 || data.status == 201) {
      dataJson.statusCode = data.status
      return dataJson
    } else if (dataJson.code == 498) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/signin'
    }
  }
  return {
    prepareData,
  }
}
