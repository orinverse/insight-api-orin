'use strict';

var config = require('../../config/config');

// Set the initial vars
var timestamp = Date.now(),
    delay = config.currencyRefresh * 60000,
    exmoRate = 0,
    coincapRate = 0,coincapFront;

exports.index = function(req, res) {
  if (!config.enableCurrencyRates) {
    return res.jsonp({
      status: 200,
      data: {
        exmo: 0,
        coincap: 0
      }
    });
  }

  var _xhr = function() {
    if (typeof XMLHttpRequest !== 'undefined' && XMLHttpRequest !== null) {
      return new XMLHttpRequest();
    } else if (typeof require !== 'undefined' && require !== null) {
      var XMLhttprequest = require('xmlhttprequest').XMLHttpRequest;
      return new XMLhttprequest();
    }
  };

  var _request = function(url, cb) {
    var request;
    request = _xhr();
    request.open('GET', url, true);
    request.onreadystatechange = function() {
      if (request.readyState === 4) {
        if (request.status === 200) {
          return cb(false, request.responseText);
        }

        return cb(true, {
          status: request.status,
          message: 'Request error'
        });
      }
    };

    return request.send(null);
  };

  // Init
  var currentTime = Date.now();

  if (exmoRate === 0 ||  currentTime >= (timestamp + delay)) {
    timestamp = currentTime;

    _request('https://api.exmo.com/v1/ticker/', function(err, data) {
      if (!err) {
        var parsed;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          return;
        }
        if (parsed && parsed.result === false) return;
        if (parsed && parsed.DASH_USD && parsed.DASH_USD.avg !== undefined) {
          exmoRate = parseFloat(parsed.DASH_USD.avg) || exmoRate;
        }
      }
    });
  }

  if (coincapRate === 0 ||  currentTime >= (timestamp + delay)) {
    timestamp = currentTime;

    _request('http://www.coincap.io/front', function(err, data) {
      if (!err) {
        try {
          coincapFront = JSON.parse(data);
        } catch (e) {
          return;
        }
      }
      if (!coincapFront || !coincapFront.length) return;
      for (var i = 0; i < coincapFront.length; i++) {
        if (coincapFront[i].short == 'DASH') {
          coincapRate = parseFloat(coincapFront[i].price) || coincapRate;
        }
      }
    });
  }

  res.jsonp({
    status: 200,
    data: { 
      exmo: exmoRate,
      coincap: coincapRate
    }
  });
};
