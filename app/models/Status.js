'use strict';
//var imports       = require('soop').imports();

var async     = require('async');
var bitcore   = require('darkcore');
var RpcClient = bitcore.RpcClient;
var config    = require('../../config/config');
var rpc       = new RpcClient(config.bitcoind);
var bDb       = require('../../lib/BlockDb').default();

function Status() {}

Status.prototype.getInfo = function(next) {
  var that = this;
  async.series([
    function (cb) {
      rpc.getInfo(function(err, info){
        if (!err && info && info.result) {
          that.info = info.result;
          return cb();
        }

        if (err && err.code !== -32601) return cb(err);

        var safeRpcCall = function(fn, done) {
          fn(function(safeErr, safeInfo) {
            if (safeErr && safeErr.code === -32601) return done(null, null);
            if (safeErr) return done(safeErr);
            return done(null, safeInfo);
          });
        };

        async.parallel({
          network: function(done) { safeRpcCall(rpc.getNetworkInfo.bind(rpc), done); },
          chain: function(done) { safeRpcCall(rpc.getBlockchainInfo.bind(rpc), done); },
          wallet: function(done) { safeRpcCall(rpc.getWalletInfo.bind(rpc), done); },
        }, function(parErr, results) {
          if (parErr) return cb(parErr);

          var merged = {};
          if (results.network && results.network.result) {
            merged.version = results.network.result.version;
            merged.protocolversion = results.network.result.protocolversion;
            merged.timeoffset = results.network.result.timeoffset;
            merged.connections = results.network.result.connections;
            merged.relayfee = results.network.result.relayfee;
            merged.errors = results.network.result.warnings;
          }
          if (results.chain && results.chain.result) {
            merged.blocks = results.chain.result.blocks;
            merged.difficulty = results.chain.result.difficulty;
            merged.testnet = results.chain.result.chain !== 'main';
            merged.errors = results.chain.result.warnings || merged.errors;
          }
          if (results.wallet && results.wallet.result) {
            merged.walletversion = results.wallet.result.walletversion;
            merged.balance = results.wallet.result.balance;
            merged.paytxfee = results.wallet.result.paytxfee;
            merged.keypoololdest = results.wallet.result.keypoololdest;
            merged.keypoolsize = results.wallet.result.keypoolsize;
          }

          that.info = merged;
          return cb();
        });
      });
    },
  ], function (err) {
    return next(err);
  });
};

Status.prototype.getDifficulty = function(next) {
  var that = this;
  async.series([
    function (cb) {
      rpc.getDifficulty(function(err, df){
        if (err) return cb(err);

        that.difficulty = df.result;
        return cb();
      });
    }
  ], function (err) {
    return next(err);
  });
};

Status.prototype.getTxOutSetInfo = function(next) {
  var that = this;
  async.series([
    function (cb) {
      rpc.getTxOutSetInfo(function(err, txout){
        if (err) return cb(err);

        that.txoutsetinfo = txout.result;
        return cb();
      });
    }
  ], function (err) {
    return next(err);
  });
};

Status.prototype.getBestBlockHash = function(next) {
  var that = this;
  async.series([
    function (cb) {
      rpc.getBestBlockHash(function(err, bbh){
        if (err) return cb(err);

        that.bestblockhash = bbh.result;
        return cb();
      });
    },

  ], function (err) {
    return next(err);
  });
};

Status.prototype.getLastBlockHash = function(next) {
  var that = this;
  bDb.getTip(function(err,tip) {
    that.syncTipHash = tip;
    async.waterfall(
      [
        function(callback){
          rpc.getBlockCount(function(err, bc){
            if (err) return callback(err);
            callback(null, bc.result);
          });
        },
        function(bc, callback){
          rpc.getBlockHash(bc, function(err, bh){
            if (err) return callback(err);
            callback(null, bh.result);
          });
        }
      ],
        function (err, result) {
          that.lastblockhash = result;
          return next();
        }
    );
  });
};

module.exports = require('soop')(Status);
