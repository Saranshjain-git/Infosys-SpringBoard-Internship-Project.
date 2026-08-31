const nodemailer = require('nodemailer');

const createTransporter = () => {
  // If we are in development and SMTP user/pass is empty or has default placeholders,
  // we will return a mock transporter to avoid crashing or hanging on connection attempts.
  const isDummyUser = !process.env.SMTP_USER || process.env.SMTP_USER.includes('dummy') || process.env.SMTP_USER === 'your_email@gmail.com';
  
  if (isDummyUser) {
    console.warn('SMTP credentials not configured. Email service will run in Console Log Mock Mode.');
    return {
      sendMail: async (mailOptions) => {
        console.log('\n--- MOCK EMAIL SENT ---');
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log(`Body (HTML):\n${mailOptions.html}`);
        console.log('-----------------------\n');
        return { messageId: `mock-email-id-${Date.now()}` };
      }
    };
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const transporter = createTransporter();

const sendMail = async (options) => {
  const mailOptions = {
    from: process.env.SMTP_FROM || '"PolicyGPT" <noreply@policygpt.gov.in>',
    to: options.email,
    subject: options.subject,
    html: options.html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error(`Actual SMTP Email delivery failed: ${error.message}`);
    // Development fallback
    if (process.env.NODE_ENV === 'development') {
      console.log('\n--- DEVELOPMENT EMAIL DELIVERY FALLBACK ---');
      console.log(`Failed to send to: ${options.email}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`HTML content: ${options.html}`);
      console.log('-------------------------------------------\n');
      return { messageId: `fallback-email-id-${Date.now()}` };
    }
    throw error;
  }
};

module.exports = {
  sendMail
};
