const crypto = require('crypto');

const generateOTP = () => {
  // Generate a secure 6-digit numeric OTP
  const val = crypto.randomInt(100000, 999999);
  return val.toString();
};

module.exports = {
  generateOTP
};
