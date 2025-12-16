const router = require('express').Router()

router.use('/users', require('./usersRouter'))
router.use('/facebook', require('./facebookRouter'))
router.use('/facebookGroup', require('./facebookGroupRouter'))
router.use('/twitter', require('./twitterRouter'))
router.use('/file', require('./fileRouter'))
router.use('/tiktok', require('./tiktokRouter'))
router.use('/facebookPage', require('./facebookPageRouter'))
router.use('/facebookPageData', require('./facebookPageDataRouter'))
router.use('/facebookPageLike', require('./facebookPageLikeRouter'))
router.use('/engagementBarChart', require('./engagementBarChartRouter'))
router.use('/content', require('./contentRouter'))
router.use('/massageList', require('./massageListRouter'))
router.use('/routine', require('./routineRouter'))
router.use('/contentCalendar', require('./contentCalendarRouter'))
router.use(
  '/facebookPageCloneTarget',
  require('./facebookPageCloneTargetRouter'),
)
router.use('/cloneContent', require('./cloneContentRouter'))

module.exports = router
