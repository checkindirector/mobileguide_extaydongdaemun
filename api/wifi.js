'use strict';

// Guest-facing information, fetched only when the Wi-Fi page is opened.
module.exports = function wifi(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') {
    return res.status(403).end();
  }
  const password = process.env.DONGDAEMUN_GUEST_WIFI_PASSWORD;
  if (!password) return res.status(503).json({code: 'unavailable'});
  return res.status(200).json({password});
};
