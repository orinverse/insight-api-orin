'use strict';

var Put = require('bufferput');
var buffertools = require('buffertools');
var hex = function(hex) {
  return new Buffer(hex, 'hex');
};
var hexReverse = function(hex) {
  return buffertools.reverse(new Buffer(hex, 'hex'));
};

exports.livenet = {
  name: 'livenet',
  magic: hex('a351c29b'),
  addressVersion: 0x4c,
  privKeyVersion: 204,
  P2SHVersion: 16,
  hkeyPublicVersion: 0x0488b21e,
  hkeyPrivateVersion: 0x0488ade4,
  genesisBlock: {
    hash: hexReverse('0000051d7164dcf04199cbcca818867b4b047c8f6420e9c5068bd397a93bbf26'),
    merkle_root: hexReverse('19994691c9930e0517df9bd9a067a320c8a31647fcd0bced20ee8b13f03aae84'),
    height: 0,
    nonce: 746716,
    version: 1,
    prev_hash: buffertools.fill(new Buffer(32), 0),
    timestamp: 1390009218,
    bits: 0x1e0ffff0,
  },
  dnsSeeds: [
    'node1.orinverse.nexus',
    'node2.orinverse.nexus'
  ],
  defaultClientPort: 18444
};

exports.mainnet = exports.livenet;

exports.testnet = {
  name: 'testnet',
  magic: hex('b42f8c71'),
  addressVersion: 0x8c,
  privKeyVersion: 239,
  P2SHVersion: 19,
  hkeyPublicVersion: 0x043587cf,
  hkeyPrivateVersion: 0x04358394,
  genesisBlock: {
    hash: hexReverse('00000d50f94be7be83facbd9904c557cf407825604a4147c76244328ef2a2092'),
    merkle_root: hexReverse('19994691c9930e0517df9bd9a067a320c8a31647fcd0bced20ee8b13f03aae84'),
    height: 0,
    nonce: 1946223,
    version: 1,
    prev_hash: buffertools.fill(new Buffer(32), 0),
    timestamp: 1390579806,
    bits: 0x1e0ffff0,
  },
  dnsSeeds: [
    'node1.orinverse.nexus',
    'node2.orinverse.nexus'
  ],
  defaultClientPort: 28444
};
