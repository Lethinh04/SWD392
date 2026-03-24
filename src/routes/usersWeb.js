var express = require('express');
var router = express.Router();

/* GET users listing page. */
router.get('/', function(req, res, next) {
  res.send('Users web route - Use /api/users for API');
});

module.exports = router;
